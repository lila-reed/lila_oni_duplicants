// One open eye, in head units, facing inwards to the right. The lower
// contour clips the iris but carries no ink. Only the upper lid is lined.
// Each tuple contains the upper curve, return along the sclera, lash fan,
// fine eyelid crease and the eyebrow. Paired eyes share the same baseline.
const { at, oval, path, star } = require('./costumes.cjs');
const { proportions } = require('./proportions.cjs');
const contours = [
  [ // ChatGPT, a low lid with a wide, straight outer wing
    'M-17 -3C-12 -9 5 -12 10 -2',
    'Q11 9 1 8Q-13 10 -17 -3Z',
    'Q5 -15 -12 -10Q-15 -9 -16 -12L-15 -8Q-18 -6 -23 -5Q-18 -4 -14 3L-15 -3Z',
    'M-11 -12Q1 -17 8 -9', 'M-21 -21Q-9 -25 4 -20',
  ],
  [ // Claude, amber eyes with an upswept double lash
    'M-16 -2C-8 -12 5 -12 11 -1',
    'Q10 7 4 8Q-14 11 -16 -2Z',
    'Q6 -14 -7 -12Q-9 -12 -9 -15L-10 -11Q-14 -10 -16 -13L-15 -9Q-19 -5 -23 -6Q-17 -4 -15 3Z',
    'M-7 -15Q6 -16 10 -9', 'M-19 -23Q-10 -27 6 -22',
  ],
  [ // DeepSeek, round pupils and a crescent of white on the outside
    'M-18 0C-12 -16 5 -19 13 -5',
    'Q14 11 0 12Q-14 12 -18 0Z',
    'C8 -16 0 -18 -8 -17L-10 -20L-10 -16L-15 -15L-18 -17L-17 -12L-22 -6L-25 -4L-17 6Z',
    'M-2 -20Q7 -19 12 -13', 'M-21 -24Q-6 -31 8 -25',
  ],
  [ // Gemini, short inner corner, flared pink and amber eyes
    'M-17 -3C-8 -13 6 -12 11 -3',
    'Q11 11 -1 10Q-14 10 -17 -3Z',
    'Q9 -15 -6 -13Q-8 -13 -9 -16L-9 -12Q-13 -10 -16 -12L-15 -10Q-18 -7 -23 -6Q-17 -4 -13 5Z',
    'M-8 -15Q2 -17 9 -10', 'M-18 -22Q0 -27 7 -22',
  ],
  [ // GLM, dark, gently hooded
    'M-16 -4C-12 -10 3 -13 9 -2',
    'Q10 9 0 9Q-14 9 -16 -4Z',
    'C7 -12 -2 -13 -11 -12Q-13 -11 -15 -15L-14 -11Q-15 -9 -19 -12L-18 -8L-21 -5Q-16 -3 -14 5Z',
    'M-7 -14Q3 -15 8 -9', 'M-21 -19Q-8 -23 4 -20',
  ],
  [ // Grok, sharp canthus and a stronger upward slant
    'M-17 -6Q-3 -15 9 -2',
    'Q10 9 3 9Q-15 11 -17 -6Z',
    'Q0 -14 -8 -13Q-11 -13 -11 -16L-11 -12Q-15 -11 -18 -14L-16 -10Q-20 -8 -24 -9Q-17 -6 -14 4Z',
    'M-8 -17Q1 -15 9 -8', 'M-18 -24Q-5 -25 6 -15',
  ],
  [ // Hunyuan, long quiet arch
    'M-17 -3C-10 -14 4 -14 12 -3',
    'Q13 9 2 10Q-13 10 -17 -3Z',
    'C9 -12 -2 -15 -9 -13Q-11 -12 -11 -16L-11 -12Q-15 -10 -17 -13L-16 -10Q-19 -6 -22 -5Q-19 -3 -16 4Z',
    'M-8 -15Q2 -18 10 -10', 'M-24 -23Q-10 -28 8 -23',
  ],
  [ // Kimi, downturned outer corner
    'M-15 -1C-9 -12 3 -13 10 -3',
    'Q11 8 0 10Q-12 10 -15 -1Z',
    'Q5 -14 -7 -12Q-9 -13 -9 -16L-10 -12Q-14 -10 -17 -11L-15 -9Q-18 -5 -22 -4Q-17 -4 -13 6Z',
    'M-7 -15Q2 -15 8 -10', 'M-19 -21Q-7 -26 6 -21',
  ],
  [ // MiniMax, deep arch with a narrow upright pupil
    'M-16 -1C-13 -13 4 -16 11 -4',
    'Q11 9 0 10Q-14 11 -16 -1Z',
    'C8 -14 -3 -16 -9 -13Q-11 -12 -13 -15L-12 -11Q-14 -9 -16 -11L-16 -8Q-18 -5 -22 -4Q-16 0 -14 6Z',
    'M-10 -15Q3 -20 10 -11', 'M-19 -25Q-8 -30 7 -26',
  ],
  [ // Qwen, a shallow arch and pale lower iris
    'M-16 -2C-12 -11 2 -10 9 -4',
    'Q11 7 0 8Q-11 9 -16 -2Z',
    'Q4 -13 -8 -11Q-10 -10 -11 -14L-11 -10Q-15 -9 -16 -12L-15 -8Q-19 -4 -21 -4Q-16 -2 -14 6Z',
    'M-10 -13Q-2 -16 6 -12', 'M-18 -21Q-7 -23 6 -21',
  ],
  [ // Doubao, long fan and vivid violet iris
    'M-18 -2C-14 -13 4 -16 12 -5',
    'Q14 12 -1 11Q-14 11 -18 -2Z',
    'Q8 -16 -6 -14Q-10 -13 -10 -18L-10 -14Q-14 -13 -16 -15L-15 -11Q-18 -9 -21 -11L-21 -8L-25 -5Q-19 -2 -15 6Z',
    'M-7 -17Q4 -19 11 -13', 'M-20 -25Q-5 -30 9 -24',
  ],
];

// Upper shadow, body, reflected light, pupil and lash ink. A narrow pupil
// with a single catchlight leaves the lower half of the iris visible.
const colors = [
  ['#423657', '#a08abc', '#f3e1ff', '#655780', '#341a32'],
  ['#55252a', '#b55b29', '#ffde75', '#402026', '#291320'],
  ['#030937', '#0755c4', '#10e6f6', '#06092f', '#151127'],
  ['#5a0428', '#d20f51', '#ffb49a', '#8a0a36', '#320e27'],
  ['#171629', '#7c7989', '#eee9ed', '#191623', '#1d1126'],
  ['#11114a', '#1662e1', '#59f9fd', '#121846', '#281027'],
  ['#0d142b', '#405778', '#d1eef5', '#0d1527', '#211423'],
  ['#26205a', '#7a74bf', '#faf2ff', '#27205a', '#231734'],
  ['#600d21', '#e42b1c', '#ffe28e', '#690e23', '#370f1a'],
  ['#2a297d', '#7385ea', '#f2e6fc', '#394290', '#301e38'],
  ['#22114c', '#8333dd', '#edb9ff', '#270a56', '#210c29'],
];
const line = (d, color, width) => '<path fill="none" stroke="' + color + '" stroke-width="' + width + '" d="' + d + '"/>';
const dot = (x, y, r, color) => oval(x, y, r, r, color, 0);
function brow(i, slope) {
  return at(0, 0, 1, line(contours[i][4], slope ? '#633743' : '#74404eaa', slope ? 1.9 : 1.25), slope);
}
function openEye(i, right, expr, mood) {
  const [rim, bottom, wing, crease] = contours[i];
  const { irisW: w, irisH: h } = proportions(i);
  const [shade, main, light, pupil, ink] = i === 3 && right
    ? ['#8d2a00', '#ffa00c', '#fff88a', '#ce5a04', '#381322'] : colors[i];
  const id = right ? 'R' : 'L';
  const clip = 'white' + id, fill = 'iris' + id;
  const round = i === 2, sparkle = expr === 27 || expr === 21;
  const grad = '<defs><clipPath id="' + clip + '"><path stroke="none" d="' + rim + bottom + '"/></clipPath>' +
    '<linearGradient id="' + fill + '" x1="0" x2="0" y1="0" y2="1">' +
    '<stop stop-color="' + shade + '"/><stop offset=".28" stop-color="' + shade + '"/>' +
    '<stop offset=".64" stop-color="' + main + '"/><stop offset="1" stop-color="' + light + '"/></linearGradient></defs>';
  const width = [2.02, 2.27, 3.82, 1.99, 2.48, 2.1, 3.1, 2.14, 2.12, 2.28, 2.47][i];
  // A short reflected arc is visible through the iris. Keep the darker
  // radial streaks to the sides and the glint just underneath the lid.
  const base = oval(0, .12, w, h, 'url(#' + fill + ')', .97)
    .replace('stroke-width=', 'stroke="' + shade + '92" stroke-width=');
  const reflection = [
    'M-7 4Q-5 0 -2 1L0 4L2 1Q5 2 7 6Q0 12 -7 4Z',
    'M-8 3L-3 0L-2 3L1 1L4 3L7 2Q2 14 -8 3Z',
    'M-7 9L-4 4Q0 2 4 4L7 9Q0 14 -7 9Z',
    'M-9 4Q-6 3 -3 1L0 5L5 0L8 5Q-1 14 -9 4Z',
    'M-7 4L-4 1L-2 3Q2 4 6 0L8 4Q0 13 -7 4Z',
    'M-8 4L-4 2L-1 3L1 6L4 3L7 4Q2 12 -8 4Z',
    'M-7 7L-3 2L0 4L2 3L5 0L8 4Q1 14 -7 7Z',
    'M-8 3L-4 2L-3 -1L0 3L2 0Q6 1 7 5Q0 14 -8 3Z',
    'M-7 5L-4 1L-1 4L1 3L4 1L7 6Q0 14 -7 5Z',
    'M-8 3L-4 1L-2 4L1 1L4 3L7 2Q1 13 -8 3Z',
    'M-9 5Q-5 0 -3 0L-1 3L2 1L4 -1L8 5Q0 16 -9 5Z',
  ][i];
  const iris = base + path(reflection, light + (round ? 'bc' : '99'), 0) +
    oval(.2, -.11 * h, width, h * (round ? .47 : .41), pupil, .44)
      .replace('stroke-width=', 'stroke="' + shade + '" stroke-width=');
  const small = [0, 4, 6, 9].includes(i);
  let shine = dot(1.5, -h * .5, round ? 2.2 : small ? 1.62 : 1.86, '#fff');
  if (sparkle) shine += at(-2, 3, .26, star('#fffbd6').replace('stroke-width="4"', 'stroke-width="0"'));
  else if (!round) shine += dot(-w * .59, h * .42, i === 3 || i === 8 ? .94 : .69, '#fff9');
  const lower = `M${-w + .5} -3Q${-w - 1.1} 2 ${-w + 2.4} ${h * .71}` +
    `M${w * .82} ${-h * .49}Q${w * 1.15} 1 ${w * .75} ${h * .6}`;
  const paint = grad + path(rim + bottom, '#fffdfb', 0) + '<g clip-path="url(#' + clip + ')">' +
    iris + line(lower, shade + 'bb', .92) + line(rim, '#31082836', 6.5) + shine + '</g>';
  const corner = [
    'M-21 -5L-15 -6Q-17 -1 -13 4Z', 'M-22 -6L-15 -7Q-17 -2 -13 5Z',
    'M-23 -4L-16 -7Q-20 2 -14 6Z', 'M-22 -6L-14 -7Q-16 -2 -13 6Z',
    'M-20 -6L-14 -7Q-17 0 -13 4Z', 'M-22 -9L-15 -8Q-17 -3 -13 4Z',
    'M-22 -5L-15 -6Q-18 -1 -14 5Z', 'M-21 -4L-14 -6Q-17 0 -12 6Z',
    'M-22 -4L-14 -7Q-17 0 -12 6Z', 'M-20 -4L-14 -6Q-16 0 -12 5Z',
    'M-24 -5L-16 -7Q-18 -1 -14 6Z',
  ][i];
  const lid = path(rim + wing, ink, .79) +
    path(corner, '#6b1020af', .28) +
    line(crease, '#91424960', .83) +
    line(rim, ink, round ? 1.5 : 1.03);
  return at(0, 0, 1, paint + lid, mood);
}
module.exports = { openEye, brow };
