// Render the Workshop cover from the same vector models as the in-game crew.
const sharp = require('sharp');
const { svg, at, crew } = require('../art/costumes.cjs');
const { model } = require('../art/preview.cjs');

// One row per depth, from the back to the front. [Character, x, y, scale, tilt]
// Anchor at the eyes so short hair, ears and horns fit in the same row.
const rows = [
  [[8, 122, 322, .91, -6], [10, 373, 324, .91, 3], [7, 632, 318, .91, -3], [6, 887, 326, .89, 5]],
  [[5, 221, 562, 1.07, -4], [9, 512, 545, 1.1, 0], [4, 812, 555, 1.07, 4]],
  [[3, 180, 774, .96, -6], [1, 406, 785, .98, 3], [2, 644, 785, .98, -3], [0, 878, 774, .96, 5]],
];

function backdrop() {
  const sparkles = [
    [35, 126, 18], [207, 187, 13], [288, 215, 13], [505, 184, 18], [749, 181, 15], [978, 161, 20],
    [102, 403, 12], [954, 413, 13], [408, 494, 16], [682, 509, 13], [55, 605, 16], [974, 622, 19],
    [30, 779, 15], [283, 962, 20], [526, 973, 16], [790, 946, 15], [995, 969, 20],
  ].map(([x, y, size], i) => `<use xlink:href="#spark" transform="translate(${x} ${y}) scale(${size / 20})" fill="${i % 3 ? '#ffe28d' : '#f4ffff'}"/>`).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024">
    <defs>
      <radialGradient id="space" cx=".48" cy=".48" r=".65">
        <stop stop-color="#83e6ed"/><stop offset=".55" stop-color="#368aaa"/>
        <stop offset="1" stop-color="#28264d"/>
      </radialGradient>
      <path id="spark" d="M0 -22Q2 -3 18 0Q2 2 0 22Q-3 3 -18 0Q-2 -3 0 -22Z"/>
    </defs>
    <rect width="1024" height="1024" fill="url(#space)"/>
    <circle cx="512" cy="633" r="452" fill="#42cac4" opacity=".36"/>
    <g fill="none" stroke="#97fbef">
      <circle cx="512" cy="633" r="470" stroke-width="8" opacity=".45"/>
      <circle cx="512" cy="633" r="487" stroke-width="2" opacity=".6"/>
      <circle cx="512" cy="633" r="508" stroke-width="16" stroke-dasharray="4 38" opacity=".22"/>
    </g>
    <path d="M0 876Q520 934 1024 876V1024H0Z" fill="#252442" opacity=".74"/>
    <path d="M0 913Q512 978 1024 913" fill="none" stroke="#a298ff" stroke-width="9" opacity=".4"/>
    ${sparkles}
  </svg>`);
}

function title() {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="200">
    <defs>
      <linearGradient id="light" x2="0" y2="1">
        <stop offset=".48" stop-color="#fffff6"/><stop offset="1" stop-color="#a6edfa"/>
      </linearGradient>
      <linearGradient id="warm" x2="0" y2="1">
        <stop offset=".25" stop-color="#ffe978"/><stop offset="1" stop-color="#ff9f3a"/>
      </linearGradient>
      <g id="letters" font-family="Impact" font-size="152" letter-spacing="3">
        <text x="50" y="142" fill="url(#warm)">AI</text>
        <text x="211" y="142" fill="url(#light)">DUPLICANTS</text>
      </g>
    </defs>
    <g transform="translate(49 26) scale(.925 .87) rotate(-2 512 100) skewX(-7)" stroke-linejoin="round">
      <use xlink:href="#letters" y="10" stroke="#171938" stroke-width="28"/>
      <use xlink:href="#letters" stroke="#5de5da" stroke-width="29"/>
      <use xlink:href="#letters" stroke="#171938" stroke-width="21"/>
      <use xlink:href="#letters"/>
    </g>
  </svg>`);
}

async function render() {
  const roster = rows.flat();
  if (roster.length !== crew.length || !crew.every((_, i) => roster.some(([id]) => id === i)))
    throw Error('Place every recruit once on the Workshop cover.');
  const layers = [];
  for (const [id, x, y, scale, angle] of roster) {
    const drawing = at(x, y, scale, at(-6, -78, 1, model(id)), angle);
    const source = Buffer.from(svg(1024, 1024, '0 0 1024 1024', drawing));
    // On this monochrome mask erode expands the opaque silhouette.
    const rim = await sharp(source).extractChannel(3).erode(3).raw().toBuffer();
    const border = await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#fff4d6' } })
      .joinChannel(rim, { raw: { width: 1024, height: 1024, channels: 1 } }).png().toBuffer();
    layers.push({ input: border }, { input: source });
  }
  layers.push({ input: title(), left: 0, top: 0 });
  const info = await sharp(backdrop()).composite(layers).png({ compressionLevel: 9 }).toFile('workshop/preview.png');
  console.log('Workshop preview', info.width, info.height, info.size, 'bytes');
}
render().catch(e => { console.error(e); process.exitCode = 1; });
