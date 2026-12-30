const fs = require('node:fs'),
  sharp = require('sharp'),
  { execFileSync } = require('node:child_process');
const { crew, svg, hair } = require('../art/costumes.cjs');
const { head, eyes, mouth, glove } = require('../art/faces.cjs');
const { outfit } = require('../art/outfits.cjs');
const { bust, model } = require('../art/preview.cjs');
const root = 'obj/spriter',
  output = 'resources/anim/assets/lila_crew';
// Frame geometry [center X, center Y, width, height] in U60 build units.
// The torso moves slightly relative to the leg pivot in these poses.
const offsets = [-2, -5, 3, -6, 7, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, -7, -2, 0, -4];
const repeated = (n, ...dims) => Array(n).fill(dims);
const poses = {
  headshape: repeated(4, -3, -73, 208, 172),
  eyes: repeated(45, 2, 18, 146, 80),
  mouth: repeated(55, -4, 13, 48, 36),
  blink: repeated(1, 2, 18, 146, 80),
  hand_paint: repeated(64, 2, 14, 58, 52),
  leg: [
    [5, 26, 38, 82],
    [9, 18, 42, 70],
    [13, 15, 46, 58],
    [2, 28, 37, 86],
  ],
  foot: [
    [9, 51, 50, 40],
    [8, 39, 50, 38],
    [10, 31, 49, 38],
    [5, 54, 49, 40],
  ],
  neck: repeated(2, 0, 10, 104, 84),
  cuff: [
    [0, 15, 43, 48],
    [0, 0, 45, 46],
    [0, 16, 44, 54],
  ],
  belt: offsets.map((x) => [x, -4, 200, 124]),
  pelvis: repeated(27, 0, -6, 86, 54),
  hair: repeated(3, 0, 60, 360, 376),
  hat_hair: repeated(3, 0, 60, 360, 376),
  torso: offsets.map((x) => [x, -60, 104, 96]),
  arm_sleeve: [
    [-4, 29, 41, 92],
    [2, 30, 38, 95],
    [5, 29, 43, 91],
    [-6, 63, 66, 161],
    [-13, 64, 62, 154],
    [-14, 68, 65, 170],
    [-12, 66, 61, 157],
    [-12, 65, 60, 157],
  ],
  arm_lower_sleeve: [
    [0, 15, 40, 47],
    [0, 0, 45, 46],
    [0, 16, 44, 54],
  ],
};
poses.arm_upper = poses.arm_sleeve;
poses.arm_lower = poses.arm_lower_sleeve;
poses.leg_skin = poses.leg;
// These pieces are rendered by the character's own animation controller.
const shared = new Set(['hand_paint', 'mouth', 'blink', 'arm_lower', 'arm_upper']);
const views = {
  hair: '-180 -128 360 376',
  hat_hair: '-180 -128 360 376',
  headshape: '-104 -86 208 172',
  eyes: '-73 -40 146 80',
  blink: '-73 -40 146 80',
  mouth: '-24 -18 48 36',
  hand_paint: '-29 -26 58 52',
  neck: '-52 -32 104 84',
  torso: '-52 -108 104 96',
  belt: '-100 -66 200 124',
  pelvis: '-43 -33 86 54',
};
function render(i, part, f) {
  switch (part) {
    case 'hair':
    case 'hat_hair':
      return hair(i, f, part === 'hat_hair');
    case 'headshape':
      return head(i, f);
    case 'eyes':
      return eyes(i, f);
    case 'blink':
      return eyes(i, 28);
    case 'mouth':
      return mouth(f);
    case 'hand_paint':
      return glove(f);
    default:
      return outfit(i, part, f);
  }
}
const png = (source, file) => sharp(Buffer.from(source)).png().toFile(file);
async function build() {
  for (const dir of [root, output, 'resources/portraits']) fs.mkdirSync(dir, { recursive: true });
  const files = [],
    cards = [];
  for (const [i, [name]] of crew.entries()) {
    const code = 817100 + i;
    for (const [part, frames] of Object.entries(poses)) {
      if (i && shared.has(part)) continue;
      for (const [f, [x, y, w, h]] of frames.entries()) {
        const id = files.length,
          filename = part + '_' + code + '_' + f + '.png';
        const drawing = render(i, part, f);
        const width = Math.round(w / 2),
          height = Math.round(h / 2);
        await png(svg(width, height, views[part] || '-2 -2 104 104', drawing), root + '/' + filename);
        files.push(
          `<file id="${id}" name="${filename}" width="${width}" height="${height}" pivot_x="${0.5 - x / (2 * width)}" pivot_y="${0.5 + y / (2 * height)}"/>`,
        );
      }
    }
    // Standalone portraits are original illustrations used for the small dream icons.
    const portrait = svg(256, 256, '-176 -119 352 352', bust(i));
    await png(portrait, 'resources/portraits/' + code + '.png');
    const card = svg(290, 360, '-180 -124 360 448', model(i));
    cards.push({ input: Buffer.from(card), left: 5 + 300 * (i % 4), top: 400 * Math.floor(i / 4) });
  }
  const labels = crew
    .map(
      ([name], i) => `<text x="${150 + 300 * (i % 4)}" y="${384 + 400 * Math.floor(i / 4)}">${name}</text>`,
    )
    .join('');
  const board =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><g fill="#29213b" font-family="Microsoft YaHei" font-weight="bold" font-size="25" text-anchor="middle">' +
    labels +
    '<text x="1050" y="985" font-size="47">LILA</text><text x="1050" y="1028" font-size="22">AI DUPLICANTS</text></g></svg>';
  await sharp(Buffer.from(board))
    .flatten({ background: '#fff5e4' })
    .composite(cards)
    .png()
    .toFile('art/lineup.png');
  fs.writeFileSync(
    root + '/lila_crew.scml',
    `<?xml version="1.0" encoding="UTF-8"?>
<spriter_data scml_version="1.0" generator="Lila" generator_version="1">
<folder id="0">${files.join('\n')}</folder>
<entity id="0" name="lila_crew"><animation id="0" name="catalog" length="100" looping="true">
<mainline><key id="0" time="0"><object_ref id="0" timeline="0" key="0" z_index="0"/></key></mainline><timeline id="0" name="parts"><key id="0" time="0" spin="0" curve_type="instant"><object folder="0" file="0" x="0" y="0"/></key></timeline>
</animation></entity></spriter_data>`,
  );
  execFileSync(
    '.tools/kanimal-se-1.3.31/kanimal-cli.exe',
    ['kanim', root + '/lila_crew.scml', '-o', output],
    { stdio: 'inherit' },
  );
  fs.copyFileSync('art/crew.json', 'resources/crew.json');
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
