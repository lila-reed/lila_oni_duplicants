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
const plan = clips.flatMap(({ clip, length, samples }) =>
  samples.map(i => [clip, i, length].join(' ')));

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
      const file = path.join(root, String(index++).padStart(4, '0') + '.png');
      const photo = sharp(file);
      const meta = await photo.metadata();
      assert.equal(meta.width, 1600);
      assert.equal(meta.height, 1200);
      const input = await photo.resize(width).png().toBuffer();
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
