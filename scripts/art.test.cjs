const test = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  sharp = require('sharp');
const { eyeCorrections } = require('./poses.cjs');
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
test('shipped portraits match the current hair, ornaments, shoulders and neckline', async () => {
  const { svg } = require('../art/costumes.cjs');
  const { bust } = require('../art/preview.cjs');
  for (const [i, [name]] of require('../art/crew.json').entries()) {
    const source = Buffer.from(svg(256, 256, '-120 -88 252 252', bust(i)));
    const expected = await sharp(source).raw().toBuffer();
    const installed = await sharp('resources/portraits/' + (817100 + i) + '.png').raw().toBuffer();
    assert.ok(installed.equals(expected), name + ' portrait is stale. Run npm run art.');
  }
});
test('four complete locales keep personality order and only translate three names in Chinese', () => {
  const all = require('../resources/languages.json');
  const crew = require('../resources/crew.json');
  const names = ['ChatGPT', 'Claude', 'DeepSeek', 'Gemini', 'GLM', 'Grok', 'Hunyuan', 'Kimi', 'MiniMax', 'Qwen', 'Doubao'];
  const fields = [
    'options', 'appearance', 'hideSuits', 'suitHelp', 'hideClothes', 'clothesHelp', 'chance', 'chanceHelp',
    'automatic', 'defaults', 'nameHelp', 'save', 'cancel', 'reset', 'failed', 'about',
  ];
  assert.deepEqual(Object.keys(all).sort(), ['en', 'ko', 'ru', 'zh']);
  for (const [code, lang] of Object.entries(all)) {
    assert.deepEqual(lang.names, code === 'zh' ? crew.map(row => row[0]) : names);
    assert.equal(lang.descriptions.length, names.length);
    for (const s of [...lang.descriptions, ...fields.map(k => lang[k])]) {
      assert.ok(typeof s === 'string' && s.trim().length > 0, code);
    }
  }
  assert.deepEqual(all.zh.names.filter((s, i) => s !== names[i]), ['混元', '千问', '豆包']);
  assert.deepEqual(all.zh.descriptions, crew.map(row => row[1]));
});

test('each recruit has a distinct in-game story in the chosen language', () => {
  const all = require('../resources/languages.json');
  const terms = {
    zh: [/\p{Script=Han}/u, '碎石机', '好吃哈奇'],
    en: [/\p{Script=Latin}/u, 'Rock Crusher', 'Hatch'],
    ko: [/\p{Script=Hangul}/u, '쇄석기', '주둥가리'],
    ru: [/\p{Script=Cyrillic}/u, 'камнедробитель', 'копател'],
  };
  for (const [code, { descriptions, names }] of Object.entries(all)) {
    const [script, crusher, hatch] = terms[code];
    assert.equal(new Set(descriptions).size, names.length, code);
    for (const [index, story] of descriptions.entries()) {
      assert.match(story, script, names[index]);
      assert.doesNotMatch(story, /[<>{}\r\n]/, names[index]);
    }
    assert.ok(descriptions[names.indexOf('Kimi')].includes(crusher), code);
    assert.ok(descriptions[names.indexOf('MiniMax')].includes(hatch), code);
  }
});

test('three suit markers have distinct shapes even without color', () => {
  const { badge } = require('../art/equipment.cjs');
  const shapes = [0, 1, 2].map(n => badge(n).replace(/#[0-9a-f]{6}/gi, '#ccc'));
  assert.equal(new Set(shapes).size, 3);
  assert.throws(() => badge(3), /Unexpected suit frame/);
});

test('detached wings and tails reproduce each pose without duplicating the art on clothes', () => {
  const { outfit, attachment } = require('../art/outfits.cjs');
  for (let i = 0; i < 11; i++) {
    for (const f of [0, 2, 10, 20, 24]) {
      for (const [part, kind, present] of [
        ['belt', 'tail', [0, 2, 3, 4].includes(i)],
        ['torso', 'wings', i === 0],
      ]) {
        const extra = attachment(i, kind, f);
        assert.equal(Boolean(extra), present, i + '/' + kind);
        const clothes = outfit(i, part, f, { attachments: false });
        if (present) assert.ok(!clothes.includes(extra));
        assert.equal(extra + clothes, outfit(i, part, f));
      }
    }
  }
});

test('U60 build symbols, frame indices and atlas bounds', async () => {
  const b = fs.readFileSync(dir + '_build.bytes');
  assert.equal(b.toString('ascii', 0, 4), 'BILD');
  assert.equal(b.readInt32LE(4), 10);
  assert.equal(b.readInt32LE(8), 243);
  assert.equal(b.readInt32LE(12), 3451);
  const expected = new Map();
  for (let i = 0; i < 11; i++) {
    for (const [part, n] of Object.entries({
      ...(i ? {} : { hand_paint: 48, arm_lower: 3, arm_upper: 8, equipment: 3 }),
      ...(i === 0 ? { wings: 1 } : {}),
      ...(i === 4 ? { zpin: 3, zbelt: 14, zraised: 1 } : {}),
      ...([0, 2, 3, 4].includes(i) ? { tail: 1 } : {}),
      headshape: 4,
      helmet: 4,
      locks: 3,
      cheek: 2,
      mouth: 55,
      meal: 7,
      profile_mouth: 55,
      blink: 46,
      eyes: 53,
      leg: 4,
      leg_skin: 4,
      foot: 4,
      belt: 14,
      pelvis: 14,
      cuff: 3,
      neck: 2,
      hair: 3,
      hat_hair: 3,
      torso: 15,
      arm_sleeve: 8,
      arm_lower_sleeve: 3,
    })) {
      expected.set(hash(part + '_' + (817100 + i)), n);
    }
  }
  let p = 20 + b.readInt32LE(16);
  for (let j = 0; j < 243; j++) {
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
      for (let k = 12; k <= 24; k += 4) assert.ok(Number.isFinite(b.readFloatLE(p + k)));
      assert.ok(b.readFloatLE(p + 20) > 0 && b.readFloatLE(p + 24) > 0);
    }
  }
  assert.equal(expected.size, 0);
  assert.equal(fs.readFileSync(dir + '_anim.bytes').toString('ascii', 0, 4), 'ANIM');
  assert.equal((await sharp(dir + '.png').metadata()).width, 4096);
});

// BodyComp uses sequential GPU slots even when the original pose numbers
// have gaps. A front blink in slot 28 used to replace the open profile eye.
test('U60 side-eye, hand, back and torso slots stay in order', () => {
  const { poseNumber, slots } = require('./poses.cjs');
  assert.equal(poseNumber('eyes', 27), 27);
  assert.equal(poseNumber('eyes', 28), 29);
  assert.equal(poseNumber('blink', 28), 29);
  assert.equal(poseNumber('eyes', 45), 46);
  assert.equal(poseNumber('hand_paint', 4), 10);
  assert.equal(poseNumber('hand_paint', 23), 37);
  assert.equal(poseNumber('torso', 11), 22);
  assert.equal(poseNumber('belt', 10), 22);
  assert.deepEqual(slots.belt, slots.pelvis);
});
test('each dupe has seven meal poses and GLM can turn both emblems independently', () => {
  const { mealMouth } = require('../art/faces.cjs');
  const { hair, raisedFringe } = require('../art/hair.cjs');
  const { outfit } = require('../art/outfits.cjs');
  for (let i = 0; i < 11; i++) {
    const poses = Array.from({ length: 7 }, (_, pose) => mealMouth(i, pose));
    assert.equal(new Set(poses).size, 7);
    assert.doesNotMatch(poses[0], /#f3958e/);
    for (const p of [1, 2, 3, 4, 6]) assert.match(poses[p], /#f3958e/);
    const differs = i === 4;
    assert.equal(hair(i, 0) !== hair(i, 0, false, true), differs);
    assert.equal(raisedFringe(i) !== raisedFringe(i, true), differs);
    assert.equal(outfit(i, 'belt', 0) !== outfit(i, 'belt', 0, { reversedZ: true }), differs);
  }
});
test('11 distinct neutral faces, profile views and closed-eye poses', async () => {
  const { svg, at } = require('../art/costumes.cjs');
  const { sockets, eyes, mouth } = require('../art/faces.cjs');
  const { hair } = require('../art/hair.cjs');
  const uniqueEyes = new Set(),
    sleeping = new Set(),
    chewing = new Set(),
    profiles = new Set(),
    uniqueMouths = new Set(),
    silhouettes = new Set();
  for (let i = 0; i < 11; i++) {
    uniqueEyes.add(eyes(i, 0));
    sleeping.add(eyes(i, 8));
    chewing.add(mouth(i, 14));
    profiles.add(hair(i, 2));
    uniqueMouths.add(mouth(i, 0));
    silhouettes.add(hair(i, 1));
    assert.notEqual(hair(i, 0), hair(i, 1));
    assert.notEqual(hair(i, 1), hair(i, 2));
    assert.notEqual(eyes(i, 29), eyes(i, 37));
    assert.notEqual(eyes(i, 0), eyes(i, 8));
    assert.notEqual(eyes(i, 6), eyes(i, 0));
    // Undo the measured U60 eye socket transform, then locate the painted
    // catchlights in the two halves of the raster, in local head coordinates.
    const raw = await sharp(Buffer.from(svg(480, 312, '-80 -52 160 104', at(0, 0, 1, sockets(i, 0), -9.84))))
      .ensureAlpha()
      .raw()
      .toBuffer();
    const peak = [[], []];
    const lineY = 156 + (require('../art/proportions.cjs').proportions(i).eye - 74.48) * 3;
    for (let j = 0; j < raw.length; j += 4) {
      const x = (j / 4) % 480,
        y = Math.floor(j / 4 / 480);
      if (raw[j] === 255 && raw[j + 1] === 255 && raw[j + 2] === 255 && raw[j + 3] === 255 && y < lineY)
        peak[x < 240 ? 0 : 1].push(y);
    }
    assert.ok(peak.every((a) => a.length > 30));
    assert.ok(Math.abs(Math.min(...peak[0]) - Math.min(...peak[1])) <= 1, 'different eye heights for ' + i);
  }
  assert.equal(uniqueEyes.size, 11);
  assert.equal(sleeping.size, 11);
  assert.equal(chewing.size, 11);
  assert.equal(profiles.size, 11);
  assert.equal(uniqueMouths.size, 11);
  assert.equal(silhouettes.size, 11);
});
test('Qwen\'s braid reaches the front shoulder and leaves no clasp on her back or profile', async () => {
  const { svg } = require('../art/costumes.cjs');
  const { hair } = require('../art/hair.cjs');
  // Local hair pin coordinates. Sample below the earrings to isolate the ribbon.
  for (const hat of [false, true]) {
    for (const pose of [0, 1, 2]) {
      const image = Buffer.from(svg(160, 50, '-80 130 160 50', hair(9, pose, hat)));
      const pixels = await sharp(image).raw().toBuffer();
      const clasp = [];
      let belowCollar = false;
      for (let p = 0; p < pixels.length; p += 4) {
        if (pixels[p + 3] < 160) continue;
        belowCollar = true;
        if (pixels[p] > pixels[p + 2] + 32) {
          const px = p / 4;
          clasp.push({ x: px % 160 - 80, y: 130 + Math.floor(px / 160) });
        }
      }
      if (pose === 2) assert.ok(!belowCollar, 'dangling strand below the profile collar');
      if (pose === 1) assert.equal(clasp.length, 0, 'front clasp visible through the rear hair');
      if (pose === 0) {
        assert.ok(clasp.length > 0, 'missing clasp');
        assert.ok(clasp.every(({ x, y }) => x >= 12 && x <= 38 && y >= 136 && y <= 160), 'clasp off shoulder');
      }
    }
  }
});

test('neutral eyes, fringe and jaw follow the eleven upright chibi references', async () => {
  const { proportions } = require('../art/proportions.cjs');
  const { hair, mantle } = require('../art/hair.cjs');
  const { svg } = require('../art/costumes.cjs');
  const { eyes } = require('../art/faces.cjs');
  // Pupil span and distance down to the chin, measured in a 300-high
  // standing drawing with the head straightened. This is independent of
  // the in-game scale. No source pictures are loaded by the tests or mod.
  const anchors = [
    [361, 39.5, 27.9], [317, 43.5, 29.9], [366, 48, 33], [352, 42.5, 28.8],
    [327, 42.1, 27.5], [363, 38.8, 27.6], [321, 46.8, 34.4], [330, 40.9, 30.8],
    [340, 41.4, 34.7], [343, 41.3, 30.6], [356, 45, 34.9],
  ];
  const raster = async (view, drawing) => sharp(Buffer.from(svg(560, 400, view, drawing)))
    .ensureAlpha().raw().toBuffer();
  for (const [i, [height, span, toChin]] of anchors.entries()) {
    const { half, eye, chin, lip, radius } = proportions(i);
    const view = '-62.5 ' + (eye - 50) + ' 140 100';
    const fringe = await raster(view, hair(i, 0));
    const pupils = await raster('-70 -50 140 100', eyes(i, 0));
    const light = [[], []];
    for (let p = 0; p < pupils.length; p += 4) {
      if (pupils[p] !== 255 || pupils[p + 1] !== 255 || pupils[p + 2] !== 255 || pupils[p + 3] !== 255) continue;
      const x = (p / 4) % 560;
      light[Number(x >= 280)].push(x);
      assert.ok(fringe[p + 3] < 16, 'hidden catchlight ' + i);
    }
    const avg = (v) => v.reduce((x, y) => x + y, 0) / v.length;
    const measured = (avg(light[1]) - avg(light[0])) / 4 + 3; // each light is 1.5 units inwards
    assert.ok(Math.abs(measured - 2 * half) < .7, 'iris centre ' + i);
    assert.ok(Math.abs(measured * 300 / height - span) < 1, 'pupil spacing ' + i);
    assert.ok(Math.abs((chin - eye) * 300 / height - toChin) < 1, 'chin height ' + i);
    assert.ok(lip > eye + 13 && lip < chin - 9 && radius * 2 < height * .35, 'face proportions ' + i);
    if (![5, 8, 10].includes(i)) {
      const back = await raster('-70 -110 140 100', mantle(i, 0));
      // DeepSeek's blue tips finish above the apron. Check the entire
      // shared region, from the shoulders down to 30 units above the belt.
      for (let y = 50; y < 320; y += 5) {
        for (let x = 110; x < 450; x += 5)
          assert.ok(back[(y * 560 + x) * 4 + 3] >= 250, 'unfilled rear hair ' + i);
      }
    }
  }
});

test('open eyes retain the lid arch, iris and outer lash for each character', async () => {
  const { openEye } = require('../art/irises.cjs');
  const { svg } = require('../art/costumes.cjs');
  // Local units from the centre of the left pupil. The first two columns
  // bracket the iris vertically. The other three pin the upper lid on the
  // nose side, outer lash tip and outer edge of the coloured iris.
  const landmarks = [
    [-11, 8, -8, -23, -9], [-13, 8, -9, -24, -9], [-18, 12, -14, -25, -11],
    [-13, 10, -11, -23, -10], [-12, 9, -8, -21, -9], [-12, 9, -6, -24, -9],
    [-14, 10, -10, -22, -10], [-11, 10, -8, -22, -9], [-14, 10, -11, -22, -9],
    [-12, 8, -8, -21, -9], [-14, 11, -12, -25, -10],
  ];
  for (const [i, expected] of landmarks.entries()) {
    const picture = svg(240, 200, '-30 -25 60 50', openEye(i, false, 0, 0));
    const rgba = await sharp(Buffer.from(picture)).ensureAlpha().raw().toBuffer();
    const pixel = (x, y) => ((y + 100) * 240 + x + 120) * 4;
    const painted = (x, y) => rgba[pixel(x, y) + 3] >= 128;
    // Follow only the contiguous part of the eye so a detached eyelid
    // crease cannot move the upper boundary.
    const edge = (x, step) => {
      let y = 0;
      assert.ok(painted(x, y), 'hole in eye ' + i);
      while (Math.abs(y) < 92 && painted(x, y + step)) y += step;
      return (y + (step > 0 ? 1 : 0)) / 4;
    };
    let wing = 0, iris = 0;
    for (let y = -58; y < 14; y++) {
      for (let x = -120; x < wing; x++) {
        if (painted(x, y)) wing = x;
      }
    }
    for (let x = -1; x >= -60 && painted(x, 0); x--) {
      const j = pixel(x, 0);
      if (Math.min(rgba[j], rgba[j + 1], rgba[j + 2]) >= 230) break;
      iris = x;
    }
    const bounds = [edge(0, -1), edge(0, 1), edge(28, -1), wing / 4, iris / 4];
    for (const [k, value] of bounds.entries())
      assert.ok(Math.abs(value - expected[k]) <= 1.5, 'eye ' + i + ', landmark ' + k + ', got ' + value);
  }
});

test('exposed cheeks and lower jaw track the upright chibi silhouettes', async () => {
  const { head } = require('../art/faces.cjs');
  const { hair } = require('../art/hair.cjs');
  const { proportions } = require('../art/proportions.cjs');
  const { svg } = require('../art/costumes.cjs');
  // Half-width inside the ink, in head units. Sample at 38%, 55%, 70%
  // and 82% of the eye-to-chin span. The first two rows include side locks.
  const widths = [
    [35, 32, 30, 21], [34, 31, 27, 21], [45, 46, 41, 33], [40, 36, 34, 25],
    [30, 28, 27, 20], [36, 36, 31, 24], [37, 35, 32, 24], [34, 33, 29, 23],
    [39, 37, 33, 25], [35, 30, 30, 22], [41, 36, 36, 29],
  ];
  for (const [i, target] of widths.entries()) {
    const { eye, chin } = proportions(i);
    const render = (art) => sharp(Buffer.from(svg(560, 196, '-62.5 ' + eye + ' 140 49', art)))
      .ensureAlpha().raw().toBuffer();
    const [face, hairLayer] = await Promise.all([render(head(i, 0)), render(hair(i, 0))]);
    for (const [j, y] of [0.38, 0.55, 0.7, 0.82].entries()) {
      const row = 560 * Math.floor((chin - eye) * 4 * y);
      const edge = (x, direction) => {
        while (x >= 0 && x < 560) {
          const p = 4 * (row + x);
          // The outline is darker than any of the eleven skin tones.
          if (face[p] <= 190 || face[p + 3] < 150 || hairLayer[p + 3] >= 128) break;
          x += direction;
        }
        return x;
      };
      const radius = (edge(280, 1) - edge(279, -1) - 1) / 8;
      assert.ok(Math.abs(radius - target[j]) < 2, 'cheek ' + i + ' at ' + y + ' measured ' + radius);
    }
  }
});

test('cheering, waking and crying use character-specific expressions', () => {
  const { eyes, mouth } = require('../art/faces.cjs');
  const people = Array.from({ length: 11 }, (_, i) => i);
  for (const pose of [4, 7, 22]) {
    assert.equal(new Set(people.map((i) => eyes(i, pose))).size, 11, 'eye pose ' + pose);
  }
  for (const pose of [8, 29, 37]) {
    assert.equal(new Set(people.map((i) => mouth(i, pose))).size, 11, 'mouth pose ' + pose);
  }
});
// Read the actual sprite coordinates after UV packing, including trimmed margins.
async function readAtlas() {
  const b = fs.readFileSync(dir + '_build.bytes');
  const { data, info } = await sharp(dir + '.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const frames = new Map();
  let offset = 20 + b.readInt32LE(16);
  for (let n = 0; n < b.readInt32LE(8); n++) {
    const key = b.readInt32LE(offset), count = b.readInt32LE(offset + 16);
    offset += 20;
    const group = [];
    for (let f = 0; f < count; f++, offset += 44) {
      const [cx, cy, w, h, u0, v0, u1, v1] = [12, 16, 20, 24, 28, 32, 36, 40]
        .map(at => b.readFloatLE(offset + at));
      const x = Math.round(u0 * info.width), y = Math.round(v0 * info.height);
      const width = Math.round(u1 * info.width) - x, height = Math.round(v1 * info.height) - y;
      group.push({ cx, cy, w, h, x, y, width, height });
    }
    frames.set(key, group);
  }
  return (part, code, pose = 0) => {
    const f = frames.get(hash(part + '_' + code))[pose];
    let left = Infinity, right = -Infinity, peak = 0, ink = 0;
    for (let j = 0; j < f.height; j++) {
      for (let i = 0; i < f.width; i++) {
        const alpha = data[((f.y + j) * info.width + f.x + i) * 4 + 3];
        if (alpha < 8) continue;
        const x = f.cx + ((i + .5) / f.width - .5) * f.w;
        left = Math.min(left, x);
        right = Math.max(right, x);
        ink += alpha;
        peak = Math.max(peak, alpha);
      }
    }
    return { left, right, peak, ink };
  };
}

test('profiles keep just the near half of all 55 mouths and cheeks are translucent', async () => {
  const bounds = await readAtlas();
  for (let code = 817100; code <= 817110; code++) {
    for (let f = 0; f < 55; f++) {
      const front = bounds('mouth', code, f), side = bounds('profile_mouth', code, f);
      const centre = f === 17 ? -19 : -6;
      // Same near corner on both pins, with no paint beyond the profile seam.
      assert.ok(Math.abs((side.left - 15) - (front.left - centre)) < .6, code + '/' + f);
      assert.ok(side.right <= 15.3 && side.ink > 0 && side.ink < front.ink * .75, code + '/' + f);
    }
    for (const f of [0, 1]) {
      const tint = bounds('cheek', code, f);
      assert.ok(tint.peak > 20 && tint.peak < 80 && tint.right - tint.left < 24);
    }
  }
});

test('tails point back in the unmirrored rig and both wing tips clear the hair', async () => {
  const bounds = await readAtlas();
  for (const code of [817100, 817102, 817103, 817104]) {
    const tail = bounds('tail', code);
    assert.ok(tail.left < -150 && tail.right < 0, String(code));
  }
  const wings = bounds('wings', 817100);
  assert.ok(wings.left < -144 && wings.right > 144 && wings.right < 160);
});

test('transparent margins preserve the centre and aspect ratio', () => {
  const { inkBounds, frameBox } = require('./atlas.cjs');
  const rgba = Buffer.alloc(4 * 100 * 50);
  rgba[4 * (12 * 100 + 13) + 3] = 1;
  rgba[4 * (30 * 100 + 48) + 3] = 255;
  const crop = inkBounds(rgba, 100, 50);
  assert.deepEqual(crop, { left: 10, top: 9, width: 42, height: 25 });
  assert.deepEqual(frameBox([5, -3, 200, 150], { width: 100, height: 50 }, crop), {
    x: -33,
    y: -13.5,
    w: 84,
    h: 75,
  });
});

test('packed head layers retain every painted pixel at the correct pivot', async () => {
  const b = fs.readFileSync(dir + '_build.bytes');
  const { data, info } = await sharp(dir + '.png')
    .ensureAlpha()
    .extractChannel(3)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const art = new Map();
  for (let i = 0; i < 11; i++)
    for (let part of ['eyes', 'blink', 'mouth', 'profile_mouth', 'headshape', 'hair', 'hat_hair', 'locks', 'helmet', 'cheek'])
      art.set(hash(part + '_' + (i + 817100)), part);
  const { density } = require('./poses.cjs');
  const { svg, at } = require('../art/costumes.cjs');
  const { sockets, head } = require('../art/faces.cjs');
  const { hair, locks, raisedFringe, backLocks } = require('../art/hair.cjs');
  let p = 20 + b.readInt32LE(16),
    checked = 0;
  const boundsSeen = new Set();
  for (let j = 0; j < b.readInt32LE(8); j++) {
    const key = b.readInt32LE(p),
      part = art.get(key),
      n = b.readInt32LE(p + 16);
    p += 20;
    for (let i = 0; i < n; i++, p += 44) {
      if (!part) continue;
      const [x, y, r, t] = [28, 32, 36, 40].map((k, n) =>
        Math.round(b.readFloatLE(p + k) * (n % 2 === 0 ? info.width : info.height)),
      );
      const rect = [x, y, r, t].join(',');
      const expectedPose =
        (part === 'eyes' && ([0, 28].includes(i) || i >= 46)) ||
        part === 'hair' || part === 'locks' || part === 'headshape';
      if (boundsSeen.has(rect) && !expectedPose) continue;
      boundsSeen.add(rect);
      let pixels = 0,
        border = 0;
      for (let row = y; row < t; row++) {
        for (let col = x; col < r; col++) {
          if (data[row * info.width + col] < 40) continue;
          pixels++;
          if (row === y || row === t - 1 || col === x || col === r - 1) border++;
        }
      }
      assert.ok(pixels > 12, part + ' empty ' + i);
      assert.equal(border, 0, part + ' clipped ' + key + ' ' + i);
      if (expectedPose) {
        const character = Array.from({ length: 11 }, (_, i) => i).find(
          (i) => hash(part + '_' + (817100 + i)) === key,
        );
        // Recreate the uncropped drawing independently of the atlas code.
        // Physical eye slot 28 must carry the open profile (motion pose 29).
        const [cx, cy, w, h, view, drawing] =
          part === 'eyes'
            ? [i === 46 ? -6.4 : -4, i === 46 ? 53.6 : 36, 160, 140, '-80 -70 160 140',
              i >= 46 ? sockets(character, ...eyeCorrections[i - 46]) : sockets(character, i === 28 ? 29 : 0)]
            : part === 'hair'
              ? [0, 76, 376, 400, '-188 -124 376 400', (i === 1 ? backLocks(character) : '') + hair(character, i)]
              : [
                  6,
                  -31,
                  376,
                  364,
                  '-188 -92 376 364',
                  part === 'locks' ? locks(character, [0, 2, 3][i]) : head(character, i) + (i === 3 ? raisedFringe(character) : ''),
                ];
        const W = Math.round(w * density[part]),
          H = Math.round(h * density[part]);
        const expected = await sharp(Buffer.from(svg(W, H, view, drawing)))
          .ensureAlpha()
          .extractChannel(3)
          .raw()
          .toBuffer();
        const actual = Buffer.alloc(W * H);
        const [x0, y0, ww, hh] = [12, 16, 20, 24].map((off) => b.readFloatLE(p + off));
        const left = Math.round(((x0 - ww / 2 - cx + w / 2) * W) / w),
          top = Math.round(((y0 - hh / 2 - cy + h / 2) * H) / h);
        assert.ok(Math.abs((ww * W) / w - (r - x)) < 0.001 && Math.abs((hh * H) / h - (t - y)) < 0.001);
        assert.ok(left >= 0 && left + r - x <= W && top >= 0 && top + t - y <= H);
        for (let q = 0; q < t - y; q++) {
          const start = (y + q) * info.width + x;
          data.copy(actual, (top + q) * W + left, start, start + r - x);
        }
        assert.ok(actual.equals(expected), 'misaligned ' + part + ' ' + character + ' pose ' + i);
        checked++;
      }
    }
  }
  assert.equal(checked, 11 * (12 + eyeCorrections.length));
});

test('front eyes and blinks stay level in the U60 head plane', async () => {
  // The socket rotates by -9.84 degrees relative to the head in neutral
  // poses. Recover the two painted centres from the actual packed atlas,
  // independently of the exporter and of each character's iris colours.
  const b = fs.readFileSync(dir + '_build.bytes');
  const { data, info } = await sharp(dir + '.png')
    .extractChannel(3)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const names = new Map();
  for (let i = 817100; i <= 817110; i++) {
    for (const part of ['eyes', 'blink']) {
      const name = part + '_' + i;
      names.set(hash(name), name);
    }
  }
  const a = (-9.84 * Math.PI) / 180;
  let p = 20 + b.readInt32LE(16);
  let count = 0;
  for (let j = 0; j < b.readInt32LE(8); j++) {
    const name = names.get(b.readInt32LE(p));
    const n = b.readInt32LE(p + 16);
    p += 20;
    for (let pose = 0; pose < n; pose++, p += 44) {
      if (!name || (pose >= 28 && pose < 46)) continue; // Side view has one visible eye.
      const angle = pose < 46 ? a : (-eyeCorrections[pose - 46][1] * Math.PI) / 180;
      const [cx, cy, width, height] = [12, 16, 20, 24].map((off) => b.readFloatLE(p + off));
      const x = (off) => Math.round(b.readFloatLE(p + off) * info.width);
      const y = (off) => Math.round(b.readFloatLE(p + off) * info.height);
      const [left, top, right, bottom] = [x(28), y(32), x(36), y(40)];
      const weight = [0, 0];
      const moment = [0, 0];
      for (let row = top; row < bottom; row++) {
        const dy = cy + height * ((row - top + 0.5) / (bottom - top) - 0.5);
        for (let col = left; col < right; col++) {
          const alpha = data[row * info.width + col];
          if (!alpha) continue;
          const dx = cx + width * ((col - left + 0.5) / (right - left) - 0.5);
          const mid = pose === 46 ? [-6.4, 53.6] : [-4, 36];
          const k = (dx - mid[0]) * Math.cos(angle) - (dy - mid[1]) * Math.sin(angle) < 0 ? 0 : 1;
          moment[k] += (dx * Math.sin(angle) + dy * Math.cos(angle)) * alpha;
          weight[k] += alpha;
        }
      }
      const error = Math.abs(moment[0] / weight[0] - moment[1] / weight[1]);
      assert.ok(error < 0.2, name + ' pose ' + pose + ' eye height difference ' + error);
      count++;
    }
  }
  assert.equal(count, 11 * (2 * 28 + eyeCorrections.length));
});
