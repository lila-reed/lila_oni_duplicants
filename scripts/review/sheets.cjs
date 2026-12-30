// Development only. The game writes isolated character renders to LocalAppData.
// Only the downsampled, reviewed sheets under review/frames belong in Git.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
require('../../review/plan.js');

const clips = globalThis.reviewClips;
const root = path.join(process.env.LOCALAPPDATA, 'Lila.OniDuplicants', 'review');
const request = path.join(root, 'request.txt');
const complete = path.join(root, 'complete.txt');
const forward = clips.flatMap(({ clip, length, samples }) =>
  samples.map(i => [clip, i, length].join(' ')));
const plan = forward.concat(forward.map(line => line + ' left'));

function requestCapture() {
  fs.mkdirSync(root, { recursive: true });
  if (fs.existsSync(request)) throw Error('A capture is already queued in ' + root);
  fs.rmSync(complete, { force: true });
  const pending = path.join(root, 'pending.txt');
  fs.writeFileSync(pending, plan.join('\n') + '\n');
  fs.renameSync(pending, request);
  console.log('Requested', plan.length, 'frames in', root);
}

async function packSheets() {
  const result = fs.readFileSync(complete, 'utf8').trim().split(/\r?\n/);
  assert.deepEqual(result, plan, 'Capture incomplete or out of date');
  const output = path.resolve(__dirname, '../../review/frames');
  fs.mkdirSync(output, { recursive: true });
  const width = 1200, height = 900;
  let index = 0;
  for (const { sheet, samples } of clips) {
    const tiles = [];
    for (let j = 0; j < samples.length; j++) {
      const photoAt = i => sharp(path.join(root, String(i).padStart(4, '0') + '.png'));
      const photo = photoAt(index);
      const meta = await photo.metadata();
      assert.equal(meta.width, 1600);
      assert.equal(meta.height, 1200);
      // Use the spare twelfth tile for GLM facing left. Mirroring a bitmap
      // would reverse her lettering even though the in-game sprite is correct.
      const left = await photoAt(index + forward.length)
        .extract({ left: 0, top: 400, width: 400, height: 400 }).resize(300).png().toBuffer();
      const input = await photo.resize(width).composite([{ input: left, left: 900, top: 600 }]).png().toBuffer();
      index++;
      tiles.push({ input, left: (j % 3) * width, top: Math.floor(j / 3) * height });
    }
    const canvas = sharp({ create: { width: width * 3, height: height * 4, channels: 3, background: '#49445d' } });
    const info = await canvas.composite(tiles).webp({ quality: 90, effort: 5, smartSubsample: true })
      .toFile(path.join(output, sheet + '.webp'));
    console.log(sheet, info.size);
  }
}

if (process.argv[2] === 'request') requestCapture();
else if (process.argv[2] === 'pack') packSheets().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
else throw Error('Expected request or pack');
