const fs = require('node:fs'),
  sharp = require('sharp'),
  { execFileSync } = require('node:child_process');
const { crew, svg, hair, clothes, at, oval, path } = require('../art/costumes.cjs');
const root = 'obj/spriter',
  output = 'resources/anim/assets/lila_crew';
// Frame geometry [center X, center Y, width, height] in U60 build units.
// The blank entries repeat the previous torso but center the belt and hem.
const torso = [
  [-2, -65, 84, 90],
  [-5, -62, 102, 99],
  [3, -63, 97, 93],
  [-6, -63, 102, 94],
  [7, -62, 105, 92],
  [1, -41, 98, 135],
  ...Array(4).fill(null),
  [0, -63, 88, 95],
  [0, -63, 94, 95],
  [3, -64, 97, 94],
  ...Array(7).fill(null),
  [-1, -65, 90, 89],
  [-1, -62, 90, 91],
  [0, -63, 93, 81],
  [-7, -59, 102, 86],
  [-2, -50, 101, 70],
  null,
  [-4, -62, 103, 99],
];
const poses = {
  neck: [
    [1, -1, 89, 55],
    [1, -2, 83, 58],
  ],
  cuff: [
    [0, 15, 43, 48],
    [0, 0, 45, 46],
    [0, 16, 44, 54],
  ],
  belt: Array.from({ length: 27 }, (_, i) => [torso[i]?.[0] || 0, -34, 90, 54]),
  pelvis: Array.from({ length: 27 }, (_, i) => [torso[i]?.[0] || 0, -11, 112, i === 22 ? 112 : 78]),
  hair: Array(3).fill([0, 24, 344, 288]),
  hat_hair: Array(3).fill([0, 24, 344, 288]),
  torso: Array.from({ length: 27 }, (_, i) => torso[i] || torso[i > 20 ? 24 : i > 10 ? 12 : 5]),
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
const png = (source, file) => sharp(Buffer.from(source)).png().toFile(file);
async function build() {
  for (const dir of [root, output, 'resources/portraits']) fs.mkdirSync(dir, { recursive: true });
  let files = [],
    refs = [],
    keys = [],
    cards = [];
  for (const [i, [name]] of crew.entries()) {
    const code = 817100 + i;
    for (const [part, frames] of Object.entries(poses)) {
      for (const [f, [x, y, w, h]] of frames.entries()) {
        const id = files.length,
          filename = part + '_' + code + '_' + f + '.png';
        const isHair = part.endsWith('hair');
        const drawing = isHair ? hair(i, f, part === 'hat_hair') : clothes(i, part, f);
        const width = Math.round(w / 2),
          height = Math.round(h / 2);
        await png(
          svg(width, height, isHair ? '-172 -120 344 288' : '-2 -2 104 104', drawing),
          root + '/' + filename,
        );
        files.push(
          `<file id="${id}" name="${filename}" width="${width}" height="${height}" pivot_x="${0.5 - x / (2 * width)}" pivot_y="${0.5 + y / (2 * height)}"/>`,
        );
        refs.push(
          `<key id="${id}" time="${id * 100}"><object_ref id="0" timeline="0" key="${id}" z_index="0"/></key>`,
        );
        keys.push(
          `<key id="${id}" time="${id * 100}" spin="0" curve_type="instant"><object folder="0" file="${id}" x="0" y="0"/></key>`,
        );
      }
    }
    // Standalone portraits are original illustrations used for the small dream icons.
    const face =
      oval(-7, 58, 80, 77, '#ffcb98', 7) +
      oval(1, 58, 6, 10, '#211b30', 1) +
      oval(52, 56, 6, 10, '#211b30', 1) +
      path('M8 81Q23 101 43 80', 'none', 6);
    const portrait = svg(256, 256, '-168 -147 336 336', face + hair(i, 0));
    await png(portrait, 'resources/portraits/' + code + '.png');
    const card = svg(
      290,
      340,
      '-173 -128 346 391',
      at(-50, 118, 1, clothes(i, 'torso', 0)) + face + hair(i, 0),
    );
    cards.push({ input: Buffer.from(card), left: 5 + 300 * (i % 4), top: 400 * Math.floor(i / 4) });
  }
  const labels = crew
    .map(
      ([name], i) => `<text x="${150 + 300 * (i % 4)}" y="${368 + 400 * Math.floor(i / 4)}">${name}</text>`,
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
<entity id="0" name="lila_crew"><animation id="0" name="catalog" length="${100 * files.length}" looping="true">
<mainline>${refs.join('\n')}</mainline><timeline id="0" name="parts">${keys.join('\n')}</timeline>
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
