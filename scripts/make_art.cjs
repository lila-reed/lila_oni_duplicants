const { slots, poseNumber, density, eyeCorrections } = require('./poses.cjs');
const fs = require('node:fs'),
  sharp = require('sharp'),
  { execFileSync } = require('node:child_process');
const { hair, locks, raisedFringe, backLocks } = require('../art/hair.cjs');
const { expandBuild, hash, inkBounds, frameBox } = require('./atlas.cjs');
const { crew, svg, at } = require('../art/costumes.cjs');
const { head, sockets, mouth, mealMouth, profileMouth, cheek, glove } = require('../art/faces.cjs');
const { outfit, attachment } = require('../art/outfits.cjs');
const { badge } = require('../art/equipment.cjs');
const { bust, model } = require('../art/preview.cjs');
const root = 'obj/spriter/catalog',
  output = 'resources/anim/assets/lila_crew';
// Frame geometry [center X, center Y, width, height] in U60 build units.
// The torso moves slightly relative to the leg pivot in these poses.
const offsets = [-2, -5, 3, -6, 7, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, -7, -2, 0, -4];
const repeated = (n, ...dims) => Array(n).fill(dims);
const poses = {
  equipment: repeated(3, 0, 0, 64, 64),
  wings: repeated(1, 0, -60, 324, 152),
  tail: repeated(1, 0, -14, 368, 160),
  headshape: repeated(4, 6, -31, 376, 364),
  helmet: repeated(4, 6, -31, 376, 364),
  resting: repeated(4, 6, -31, 376, 364),
  cheek: [
    [-27, 2, 52, 42],
    [20, 2, 52, 42],
  ],
  // Give the steeply rotated eyelids room before trimming the transparent gutter.
  // The closed-eye mount is 15 units higher during chewing. Its final
  // two coordinates are the inverse of that non-uniform eye transform.
  eyes: slots.eyes.map((pose) => pose === 47 ? [-6.4, 53.6, 160, 140] : [-4, 36, 160, 140]),
  mouth: Array.from({ length: 55 }, (_, n) => (n === 17 ? [-19, 51, 48, 56] : [-6, 11, 48, 56])),
  profile_mouth: repeated(55, 15, 5.2, 48, 56),
  meal: repeated(7, -6, 11, 48, 56),
  blink: repeated(slots.blink.length, -4, 36, 160, 104),
  hand_paint: repeated(slots.hand_paint.length, 2, 14, 58, 52),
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
  neck: repeated(2, 0, -2, 264, 124),
  cuff: [
    [0, 15, 43, 48],
    [0, 0, 45, 46],
    [0, 16, 44, 54],
  ],
  belt: slots.belt.map((p) => [offsets[p], -14, 368, 160]),
  pelvis: repeated(slots.pelvis.length, 0, -60, 280, 248),
  hair: repeated(3, 0, 76, 376, 400),
  hat_hair: repeated(3, 0, 76, 376, 400),
  torso: slots.torso.map((p) => [offsets[p], -60, 384, 152]),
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
poses.zpin = poses.hair;
poses.zbelt = poses.belt;
poses.zraised = [poses.headshape[3]];
// These pieces are rendered by the character's own animation controller.
const shared = new Set(['equipment', 'hand_paint', 'arm_lower', 'arm_upper']);
const views = {
  equipment: '-32 -32 64 64',
  wings: '-162 -136 324 152',
  tail: '-184 -94 368 160',
  hair: '-188 -124 376 400',
  zpin: '-188 -124 376 400',
  hat_hair: '-188 -124 376 400',
  headshape: '-188 -92 376 364',
  zraised: '-188 -92 376 364',
  helmet: '-188 -92 376 364',
  resting: '-188 -92 376 364',
  cheek: '-26 -21 52 42',
  eyes: '-80 -70 160 140',
  blink: '-80 -52 160 104',
  mouth: '-24 -28 48 56',
  meal: '-24 -28 48 56',
  profile_mouth: '-24 -28 48 56',
  hand_paint: '-29 -26 58 52',
  neck: '-132 -64 264 124',
  torso: '-192 -136 384 152',
  belt: '-184 -94 368 160',
  zbelt: '-184 -94 368 160',
  pelvis: '-140 -184 280 248',
};
function render(i, part, f) {
  switch (part) {
    case 'equipment':
      return badge(f);
    case 'zbelt':
      return outfit(i, 'belt', f, { attachments: false, reversedZ: true });
    case 'zraised':
      return locks(i, 3) + head(i, 3) + raisedFringe(i, true);
    case 'hair':
    case 'zpin':
    case 'hat_hair':
      return (f === 1 ? backLocks(i) : '') + hair(i, f, part === 'hat_hair', part === 'zpin');
    case 'wings':
    case 'tail':
      return attachment(i, part);
    case 'helmet': {
      // Gather long hair under the transparent helmet. The visor and the
      // animated face remain separate game layers.
      const crown = f === 3 ? raisedFringe(i) : hair(i, f, true);
      const cap = '<clipPath id="liner"><ellipse cx="5" cy="38" rx="84" ry="83"/></clipPath>';
      return cap + '<g clip-path="url(#liner)">' + locks(i, f) + head(i, f) + crown + '</g>';
    }
    case 'headshape':
    case 'resting': {
      const rear = locks(i, f);
      const lengths =
        part === 'resting' ? '<g transform="translate(0 9) scale(1 .73)">' + rear + '</g>' : rear;
      return lengths + head(i, f) + (f === 3 ? raisedFringe(i) : '');
    }
    case 'cheek':
      return cheek();
    case 'eyes':
      return f > 46 ? sockets(i, ...eyeCorrections[f - 47]) : sockets(i, f);
    case 'blink':
      return sockets(i, f < 29 ? 28 : 37);
    case 'mouth':
      return mouth(i, f);
    case 'meal':
      return mealMouth(i, f);
    case 'profile_mouth':
      return profileMouth(i, f);
    case 'hand_paint':
      return at(0, 0, 0.76, glove(f));
    default:
      return outfit(i, part, f, { attachments: false });
  }
}
const png = (source, file) => sharp(Buffer.from(source)).png().toFile(file);
async function build() {
  for (const dir of [root, output, 'resources/portraits']) fs.mkdirSync(dir, { recursive: true });
  const symbols = new Map(),
    files = [],
    cards = [];
  for (const [i, [name]] of crew.entries()) {
    const code = 817100 + i;
    for (const [part, frames] of Object.entries(poses)) {
      if (i && shared.has(part)) continue;
      if (i !== 4 && ['zpin', 'zbelt', 'zraised'].includes(part)) continue;
      if ((part === 'wings' || part === 'tail') && !attachment(i, part)) continue;
      const variants = new Map(),
        references = [];
      symbols.set(hash(part + '_' + code), references);
      for (const [f, box] of frames.entries()) {
        const [, , w, h] = box;
        const drawing = render(i, part, poseNumber(part, f));
        const quality = part === 'equipment' ? 1.5 : density[part] ?? 0.75;
        const width = Math.round(w * quality),
          height = Math.round(h * quality);
        const key = width + 'x' + height + drawing;
        let variant = variants.get(key);
        if (!variant) {
          const index = variants.size;
          const filename = part + '_' + code + '_' + index + '.png';
          const source = svg(width, height, views[part] || '-2 -2 104 104', drawing);
          const rgba = await sharp(Buffer.from(source)).ensureAlpha().raw().toBuffer();
          const crop = inkBounds(rgba, width, height);
          await sharp(rgba, { raw: { width, height, channels: 4 } })
            .extract(crop)
            .png()
            .toFile(root + '/' + filename);
          const rect = frameBox(box, { width, height }, crop);
          files.push(
            `<file id="${files.length}" name="${filename}" width="${crop.width}" height="${crop.height}" pivot_x="${0.5 - rect.x / rect.w}" pivot_y="${0.5 + rect.y / rect.h}"/>`,
          );
          variant = { index, crop };
          variants.set(key, variant);
        }
        references.push({ index: variant.index, ...frameBox(box, { width, height }, variant.crop) });
      }
    }
    // Fixed square crops keep the eyes aligned in assignment lists and small icons.
    const portrait = svg(256, 256, '-120 -88 252 252', bust(i));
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
    '<text x="1050" y="985" font-size="58">AI</text><text x="1050" y="1028" font-size="28">DUPLICANTS</text></g></svg>';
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
  expandBuild(output + '/lila_crew_build.bytes', symbols);
  fs.copyFileSync('art/crew.json', 'resources/crew.json');
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
