const test = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  sharp = require('sharp');
const dir = 'resources/anim/assets/lila_crew/lila_crew';
const hash = (s) => [...s].reduce((v, c) => (Math.imul(v, 65599) + c.charCodeAt(0)) | 0, 0);

test('11 unique identities, each with a readable transparent icon', async () => {
  const crew = require('../resources/crew.json');
  assert.deepEqual(crew, require('../art/crew.json'));
  assert.equal(new Set(crew.map((r) => r[0])).size, 11);
  for (let i = 0; i < 11; i++) {
    const m = await sharp('resources/portraits/' + (817100 + i) + '.png').metadata();
    assert.ok(m.hasAlpha && m.width === 256 && m.height === 256);
  }
});
test('U60 build symbols, frame indices and atlas bounds', async () => {
  const b = fs.readFileSync(dir + '_build.bytes');
  assert.equal(b.toString('ascii', 0, 4), 'BILD');
  assert.equal(b.readInt32LE(4), 10);
  assert.equal(b.readInt32LE(8), 159);
  assert.equal(b.readInt32LE(12), 1935);
  const expected = new Map();
  for (let i = 0; i < 11; i++) {
    for (const [part, n] of Object.entries({
      ...(i ? {} : { hand_paint: 64, mouth: 55, blink: 1, arm_lower: 3, arm_upper: 8 }),
      headshape: 4,
      eyes: 45,
      leg: 4,
      leg_skin: 4,
      foot: 4,
      belt: 27,
      pelvis: 27,
      cuff: 3,
      neck: 2,
      hair: 3,
      hat_hair: 3,
      torso: 27,
      arm_sleeve: 8,
      arm_lower_sleeve: 3,
    })) {
      expected.set(hash(part + '_' + (817100 + i)), n);
    }
  }
  let p = 20 + b.readInt32LE(16);
  for (let j = 0; j < 159; j++) {
    const key = b.readInt32LE(p),
      n = b.readInt32LE(p + 16);
    assert.equal(n, expected.get(key));
    expected.delete(key);
    p += 20;
    for (let f = 0; f < n; f++, p += 44) {
      assert.equal(b.readInt32LE(p), f);
      assert.equal(b.readInt32LE(p + 8), 0);
      for (let k = 28; k <= 40; k += 4) {
        const u = b.readFloatLE(p + k);
        assert.ok(u >= 0 && u <= 1);
      }
      if (n === 3 && b.readFloatLE(p + 20) > 200) {
        assert.equal(b.readFloatLE(p + 20), 360);
        assert.ok(Math.abs(b.readFloatLE(p + 16) - 60) < 0.01);
      }
    }
  }
  assert.equal(expected.size, 0);
  assert.equal(fs.readFileSync(dir + '_anim.bytes').toString('ascii', 0, 4), 'ANIM');
  assert.equal((await sharp(dir + '.png').metadata()).width, 4096);
});
