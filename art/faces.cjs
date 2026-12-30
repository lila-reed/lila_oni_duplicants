// All distances are in the local head plane. ONI rotates the eye socket
// independently of the head. Apply the correction only in the KAnim export.
const { at, oval, path, star } = require('./costumes.cjs');
const ink = '#2b1835',
  skin = '#fff0df',
  blush = '#ff9b9f';
const { proportions, eyeOrigin, mouthOrigin } = require('./proportions.cjs');
const { openEye, brow } = require('./irises.cjs');
const skinTones = [
  '#fff1e3', '#ffebdc', '#ffedd6', '#fff0df', '#ffebe0', '#ffe6cf',
  '#fcebdd', '#fff2e5', '#ffe4d1', '#fff0e1', '#ffeadb',
];
const dot = (x, y, r, c) => oval(x, y, r, r, c, 0);
const line = (d, c, w = 2) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
const scale = (x, y, part) => '<g transform="scale(' + x + ' ' + y + ')">' + part + '</g>';
const eyeTilt = 9.84;

// Face outlines use the hair pin as their origin. A profile has its own
// cheek and chin, so a sideways lip can sit in front of the visible eye.
function head(i, f) {
  const { radius: r, chin, eye, half, jaw } = proportions(i);
  const tint = skinTones[i], side = f === 2, upwards = f === 3;
  const x = side ? 4 : 7, y = upwards ? chin - 3 : chin;
  const cheekY = eye - (upwards ? 8 : 0);
  const ear = path('M-3 -8Q-17 -12 -14 2Q-12 14 2 10Z', tint, 2.9) + line('M-10 -2Q-6 -5 -5 4', '#d49189', 2);
  const left = x - r, right = x + r, bottom = x + (side ? 20 : 0);
  const chinWidth = r * jaw;
  // Pointed ears for ChatGPT and Grok are drawn with the hair ornaments.
  // Avoid a second rounded ear showing through the profile or rear hair.
  let out = i === 0 || i === 5 ? '' : at(left + 4, cheekY, .9, ear) +
    (side ? '' : at(right - 4, cheekY, .9, scale(-1, 1, ear)));
  // Match the two arcs at the chin. The measured jaw controls the width
  // at lip level, independently of face height and the eye sockets.
  const tangent = (y - cheekY) * (i === 2 || i === 10 ? .045 : .068);
  const front =
    `M${left} 54C${left} -12 ${right} -12 ${right} 54` +
    `C${right} ${cheekY + 6} ${x + chinWidth} ${y - tangent} ${bottom} ${y}` +
    `C${x - chinWidth} ${y - tangent} ${left} ${cheekY + 6} ${left} 54Z`;
  const profile =
    `M${left} 53C${left} -4 56 -9 56 57` +
    `Q56 69 61 79Q65 86 57 94Q47 ${y} ${bottom+4} ${y}` +
    `C-14 ${y+1} ${left} ${y-18} ${left} 53Z`;
  const shade =
    '<defs><radialGradient id="complexion" cx=".5" cy=".8" r=".66">' +
    '<stop offset=".27" stop-color="' + tint + '"/>' +
    '<stop offset=".66" stop-color="#ffe4d6"/>' +
    '<stop offset="1" stop-color="#d7a6ac"/></radialGradient></defs>';
  out += shade + path(side ? profile : front, 'url(#complexion)', 1.7)
    .replace('stroke-width=', 'stroke="#5c3640" stroke-width=');
  if (f === 1) return out;
  const flush = '<defs><radialGradient id="flush"><stop stop-color="#ff8491" stop-opacity=".42"/><stop offset="1" stop-color="#ff9694" stop-opacity="0"/></radialGradient></defs>';
  const cheek = oval(0, 0, 18, 11, 'url(#flush)', 0) + dot(-3, 1, .72, '#fffc');
  out += flush;
  if (upwards) {
    // These frames carry neither a separate eye nor a blink symbol.
    const lid = scale(0.61, 0.59, eyelid(i, false));
    const level = eye - 15, gap = half * 0.94;
    out += at(7 - gap, level, 1, lid) + at(7 + gap, level, 1, scale(-1, 1, lid));
    out += at(0 - gap, level + 11, 0.9, cheek) + at(14 + gap, level + 11, 0.9, cheek);
    return out;
  }
  const lip = eye + 11.8;
  out += side ? at(21, lip, .86, cheek) : at(1 - half, lip, .85, cheek) + at(13 + half, lip, .85, cheek);
  if (!side) out += dot(7, eye + 8, 1, '#fff') + dot(7, eye + 9, .7, '#c59689');
  if (i === 2 && !side) out += dot(2 - half, lip, .94, '#fff7eb') + dot(12 + half, lip, .94, '#fff7eb');
  return out;
}

// Side indices in head_master_swap are not a simple offset after frame 35.
const sideExpression = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 18, 13, 14, 21, 27, 22, 0, 1];

// The same eyelid is visible for most of a meal and during sleep. Give it
// its own curve, lash fan and taper, independent of the open iris.
const lids = [
  // outer corner, arc depth, inner corner, thickness, fan length
  [-5, 9, -2, 3.1, 8],
  [-6, 11, 0, 3.0, 6],
  [-2, 14, -3, 3.4, 3],
  [-8, 11, 0, 3.7, 9],
  [-2, 7, -3, 3.9, 8],
  [-9, 9, 1, 3.5, 7],
  [-4, 8, -1, 2.9, 5],
  [-5, 11, -1, 3.0, 7],
  [-2, 15, -4, 3.7, 4],
  [0, 8, -4, 3.2, 6],
  [-6, 15, -1, 3.6, 5],
];
// A smile changes the silhouette as well as the direction of the eyelid.
// Keep the upper lashes readable even when there is no iris underneath.
const smiles = [
  [3, -12, 1, 3.2, 7],
  [7, -20, 2, 3.3, 8],
  [9, -26, 8, 3.6, 4],
  [0, -24, 6, 3.9, 9],
  [-2, -6, 1, 4.2, 9],
  [-1, -18, 8, 4.3, 7],
  [4, -11, 0, 3.0, 4],
  [2, -17, 5, 3.2, 9],
  [6, -21, 5, 3.5, 3],
  [7, -13, 1, 3.1, 8],
  [8, -23, 6, 3.8, 6],
];
function eyelid(i, happy) {
  const [a, b, c, weight, fan] = (happy ? smiles : lids)[i];
  if (happy && i === 8)
    return line('M-17 -12L15 2L-16 11M-21 -3L-9 -2', ink, 4.6);
  const ridge = 'M-21 ' + a + 'Q-4 ' + b + ' 18 ' + c;
  let out = path(ridge + 'Q-4 ' + (b + weight + 2) + ' -21 ' + a + 'Z', ink, weight);
  out += line(
    'M-16 ' + (a + 1) + 'L' + (-20 - fan) + ' ' + (a - 2) + 'M-14 ' + (a + 3) + 'l-' + fan + ' 3',
    ink,
    2.35,
  );
  if ([0, 3, 4, 5, 7].includes(i)) out += line('M-10 ' + (a + 4) + 'l-3 5', ink, 2);
  if ([2, 8, 10].includes(i) && !happy) out += line('M-6 11Q0 14 5 11', '#e59994', 1.7);
  if (i === 4 || i === 9) out += line('M-15 -7Q-6 -4 4 -5', '#cc9295', 1.6);
  if (happy && (i === 2 || i === 10)) out += line('M-13 15L-11 11M-7 16L-5 12', '#e47e82', 2.5);
  return out;
}
function tears(i) {
  const drops = [6, 4, 9, 3, 0, 0, 3, 5, 7, 4, 8];
  const h = drops[i];
  const pool = [0, 2, 7, 8, 10].includes(i);
  let out = pool
    ? oval(-2, 17, 18, 4, '#abe3ff', 1.2) + line('M-11 16L-4 16', '#fff', 1.8)
    : line('M-18 15Q-13 19 -3 19', '#93d6fc', 3.2);
  if (h) out += oval(-15, 19 + h, 2 + h * 0.35, h, '#bcebff', 1.3) + dot(-16, 18 + h, 1.6, '#fff');
  else out += dot(-18, 16, 3.4, '#cff3ff');
  return out;
}
function eye(i, expr, right) {
  const angry = [6, 10, 18, 23].includes(expr);
  const sad = [1, 3, 5, 19, 20, 22].includes(expr);
  const closed = [7, 8, 9, 12, 13, 24, 25, 26, 28].includes(expr);
  const happy = [7, 12, 25].includes(expr);
  const tired = [4, 14, 17, 20].includes(expr);
  const slope = angry ? 16 : sad ? -14 : 0;
  const arch = expr === 8 ? '' : brow(i, slope);
  if (closed) return scale(.6, .61, eyelid(i, happy)) + arch;
  if (expr === 16) return line('M-8 -7L8 7M-8 7L8 -7', ink, 3);
  const droop = [0.58, 0.63, 0.65, 0.55, 0.38, 0.51, 0.62, 0.59, 0.67, 0.45, 0.64][i];
  const aperture = tired ? droop : angry ? .78 : 1;
  const iris = openEye(i, right, expr, angry ? 13 : sad ? -9 : 0);
  return scale(1, aperture, iris) + arch + (expr === 22 ? scale(.62, .61, tears(i)) : '');
}
function eyes(i, frame) {
  const { half } = proportions(i);
  const side = frame >= 29;
  const expr = side ? sideExpression[frame - 29] : frame;
  if (side) return at(-20, -1, 1, eye(i, expr, false));
  return at(-half, 0, 1, eye(i, expr, false)) + at(half, 0, 1, scale(-1, 1, eye(i, expr, true)));
}
function sockets(i, frame, angle = eyeTilt) {
  return at(0, 0, 1, at(0, proportions(i).eye - eyeOrigin, 1, eyes(i, frame)), angle);
}
function laugh(w, h, fang = false) {
  return scale(
    w,
    h,
    path('M-16 -7Q-3 -4 16 -8Q15 12 0 12Q-13 12 -16 -7Z', '#962f4e', 2.9) +
      path('M-11 4Q-1 -3 11 4Q1 18 -11 4Z', '#ff8984', 0) +
      (fang ? path('M-13 -6L-8 0L-5 -6Z', '#fff', 0) : ''),
  );
}
function cheer(i) {
  const grin = path('M-15 -5Q0 0 16 -7Q8 11 -6 7Z', '#fff', 3);
  const cat = line('M-12 -3Q-11 6 0 0Q9 6 12 -3', ink, 3);
  return [
    laugh(0.76, 0.69),
    line('M-13 -3Q-4 9 12 -4', ink, 3.5) + dot(12, -4, 1.5, ink),
    laugh(1.02, 1.14, true),
    path('M-9 0Q0 21 9 0Z', '#ff7f8b', 2.5) + cat,
    line('M-10 0Q0 5 10 -3', ink, 3.1),
    grin + path('M-12 -4L-6 5L-5 -2', '#fff', 1.6),
    line('M-12 -3Q-5 5 5 2L11 -2', ink, 3.4),
    laugh(0.66, 0.58),
    laugh(1.13, 1.04) + path('M-12 -6Q0 -3 11 -6L8 -2H-9Z', '#fff', 0),
    line('M-11 -1Q-5 7 10 -2', ink, 2.9) + line('M-3 6H2', '#e18690'),
    laugh(1, 0.95) + path('M-15 -7L-10 -1L-7 -6', '#fff', 0),
  ][i];
}
function frown(i) {
  const shapes = [
    'M-9 2Q-1 -5 8 2',
    'M-11 0Q-6 -6 0 -3L10 1',
    'M-12 3L-7 -2L0 1L6 -2L12 3',
    'M-11 2Q-9 -5 0 0Q8 -5 11 2',
    'M-8 0L8 -1',
    'M-13 4Q-1 -5 9 0L13 -3',
    'M-12 2Q-6 -3 10 1',
    'M-6 1Q0 -5 6 1',
    'M-11 3Q0 -8 11 3',
    'M-10 2Q-2 -3 7 -1',
    'M-11 4Q-7 -4 0 -1Q7 -4 11 4',
  ];
  return line(shapes[i], ink, 3.3);
}
// Separate from speech and reactions. U60 uses one compressed, rotating
// symbol throughout the chewing loop. Each drawing compensates for the
// tilt of that pin at the point where it is used (FacePlacement.MealPose).
function mealMouth(i, pose) {
  const width = [7.5, 7.7, 9, 8.2, 7.2, 9.1, 7.4, 6.9, 8.5, 7.6, 8.7][i];
  const [opening, spread, tilt] = [
    [0, 1, 20],       // lips meet
    [2.6, 1, 17],     // release
    [4.9, 1.05, 23],  // half open
    [7.2, 1.07, 28],  // lowered jaw
    [3.5, .99, 11],   // closing after a bite
    [0, .92, 7],      // hold the bite
    [6.5, 1.15, 3],   // just before raising the head
  ][pose];
  const soft = [3, 5].includes(i);
  const lips = opening === 0
    ? line(soft ? 'M-8 -1Q-4 3 0 .6Q4 3 8 -1' : 'M-7 -1Q-2 2.5 2 1.2Q6 .6 7 -1', '#793c4b', 2.1)
    : scale(1, opening / 6,
      path('M-7 -1C-7 -6 -3 -6 1 -6Q8 -6 7 0Q6 6 0 6Q-6 6 -7 -1Z', '#7e374e', 1.65) +
      path('M-5 2Q-1 -1 5 2Q4 5 0 5Q-4 5 -5 2Z', '#f3958e', 0) +
      (opening > 4 && [2, 3, 5].includes(i) ? path('M-5 -4L-3 -1L-1 -5Z', '#fff4d9', 0) : ''));
  return at(0, (proportions(i).lip - mouthOrigin) * .65 + opening * .14, 1,
    scale(width * spread / 7, 1, lips), tilt);
}

function mouth(i, frame) {
  const dy = (proportions(i).lip - mouthOrigin) * (frame === 17 ? 0.5 : 1);
  const size = [0.62, 0.67, 0.72, 0.63, 0.62, 0.68, 0.62, 0.64, 0.72, 0.68, 0.77][i];
  return at(0, dy, size, lips(i, frame));
}

function lips(i, frame) {
  if (frame === 17) {
    const width = [14, 15, 17, 15, 14, 17, 15, 14, 16, 15, 17][i];
    return scale(
      width / 16,
      1,
      path('M-16 1Q-15 -13 1 -12Q17 -12 16 0Q15 13 0 13Q-15 13 -16 1Z', '#772648', 2.8) +
        path('M-12 5Q-3 -2 12 4Q8 12 0 11Q-8 11 -12 5Z', blush, 0) +
        ([2, 3, 5].includes(i) ? path('M-12 -7L-7 -2L-5 -10Z', '#fff', 0) : ''),
    );
  }
  if (frame === 14) {
    // ONI compresses and turns this mouth while a dupe is chewing.
    const [w, h] = [
      [6, 5],
      [7, 4],
      [9, 8],
      [8, 4],
      [5, 4],
      [10, 6],
      [6, 4],
      [6, 6],
      [9, 7],
      [7, 5],
      [8, 7],
    ][i];
    if (i === 3 || i === 4) return line(i === 3 ? 'M-9 -2Q-6 4 0 0Q5 5 9 -2' : 'M-7 0Q-1 3 7 -1', ink, 3.1);
    if (i === 5) return laugh(0.63, 0.53, true);
    return oval(0, 0, w, h, '#9d3d54', 2.6) + oval(0, h * 0.39, w * 0.6, h * 0.4, '#ff9396', 0);
  }
  if (frame === 9) {
    if ([1, 4, 6].includes(i)) return line('M-6 0Q-1 3 6 -1', ink, 2.8);
    if ([3, 5].includes(i)) return line('M-9 -1Q-4 4 0 0Q4 5 9 -1', ink, 2.8);
    return oval(0, 0, i === 7 ? 3.3 : 5, i === 2 ? 6 : 4, '#dc7583', 2.4);
  }
  if (frame === 0 || frame === 22 || frame === 31) {
    const smile = (d) => line(d, '#874643', 1.58);
    const teeth = {
      twins: 'M-10 -6L-8 -3L-6 -6ZM6 -6L8 -3L10 -6Z',
      fang: 'M-14 -5L-12 -2L-10 -6Z',
      edge: 'M-10 -6Q0 -7 10 -6L8 -4.4H-8Z',
    };
    const parted = (w, h, tooth) => scale(w, h,
      path('M-15 -5Q-14 -9 12 -6C17 -4 12 10 1 11Q-14 10 -15 -5Z', '#ff9c8a', 1.32)
        .replace('stroke-width=', 'stroke="#a45152" stroke-width=') +
      path('M-15 -5Q-8 -8 13 -6L13 0Q10 -6 -6 -5Q-12 -5 -14 0Z', '#942530', 0) +
      path('M-10 5Q-1 0 10 5Q0 15 -10 5Z', '#ffb3a2', 0) +
      (tooth ? path(teeth[tooth], '#fff9e5', .52).replace('stroke-width=', 'stroke="#a95757" stroke-width=') : ''));
    const calm = [
      parted(.56, .5),
      smile('M-7 -1Q-2 3 7 -1'),
      parted(1.01, 1.04, 'twins'),
      smile('M-11 -1Q-7 4 0 0Q6 4 11 -2'),
      smile('M-7 0Q0 3 8 -2'),
      parted(.96, 1, 'fang'),
      smile('M-9 -1Q-3 4 8 -2') + dot(8, -2, .78, '#a7745e'),
      smile('M-5 -1Q0 3 5 -1'),
      parted(1, 1.12, 'edge'),
      parted(.56, .52),
      parted(.85, 1, 'edge'),
    ];
    if (frame === 22 && i === 7) return line('M-8.6 -1.5Q-1 6 8.6 -1.5', ink, 2.4);
    return frame === 22 && [1, 4, 6].includes(i) ? line('M-12 -2Q-1 9 12 -2', ink, 3.1) : calm[i];
  }
  if ([1, 10, 18, 26, 30, 37].includes(frame)) return frown(i);
  if (frame === 8 || frame === 29) return cheer(i);
  if ([4, 5, 13, 35, 40, 44, 45, 46, 47, 48, 50].includes(frame)) return oval(0, 0, 5.6, 7, '#b55461', 2.6);
  if ([2, 24, 25].includes(frame))
    return path('M-15 -4Q-2 -8 15 -3L15 4Q4 1 -14 5Z', '#fff', 3) + line('M-12 0L12 0', '#8e606d', 1.6);
  if ([7, 11, 12, 21, 27, 28, 41, 53].includes(frame))
    return laugh([0, 4, 6, 7].includes(i) ? 0.82 : 1.14, 1, [2, 3, 5].includes(i));
  return path('M-12 0Q0 -12 12 0Q11 10 0 10Q-9 10 -12 0Z', '#b35361', 3) + oval(0, 5, 6, 3, blush, 0);
}

// The unmirrored face looks right. Keep the near corner (including its
// teeth and tongue) and let the outline turn away at the centre of the lip.
function profileMouth(i, frame) {
  const mask = '<clipPath id="nearLip"><path d="M-24 -28H-4Q0 -14 0 0V14Q0 21 -4 28H-24Z"/></clipPath>';
  return mask + '<g clip-path="url(#nearLip)">' + mouth(i, frame) + '</g>';
}

// A soft tint over the existing skin follows the two chewing pins. Opaque
// discs or a second jaw outline would show across the bangs and eyes.
function cheek() {
  return '<defs><radialGradient id="warmth">' +
    '<stop stop-color="#f28082" stop-opacity=".28"/>' +
    '<stop offset="1" stop-color="#ff9995" stop-opacity="0"/>' +
    '</radialGradient></defs>' + oval(0, 0, 11, 5.6, 'url(#warmth)', 0);
}

function glove(f) {
  // U60 rotates the far wrist into a thumbs-up on frame 54.
  if (f === 54)
    return path('M-11 -14L-28 -23Q-36 -25 -35 -16L-16 -3L-17 10Q-15 19 -6 17L9 18Q21 18 17 10Q23 6 19 -1L16 -12Q12 -19 4 -17Z', skin, 3.6) +
      line('M15 9L6 9M17 2L7 2M15 -5L7 -5', '#c78e86', 2);
  if ([0, 20, 21, 24, 45, 48, 53, 55, 62].includes(f))
    return path(
      'M-14 -18L12 -18L18 -8Q30 6 18 5L14 2L14 14Q11 22 6 14Q3 25 -3 15Q-10 20 -11 11Q-19 15 -18 6Z',
      skin,
      4,
    );
  if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 31, 32, 60].includes(f))
    return (
      path('M-14 -15L10 -18Q23 -11 15 8Q11 19 -8 16Q-21 12 -14 -15Z', skin, 4) +
      path('M13 -6Q-4 -10 2 1L10 5', 'none', 2)
    );
  return path(
    'M-12 -15L11 -15L15 -8Q27 -1 20 6L14 5Q14 19 6 16Q0 22 -4 16Q-16 20 -16 7Q-20 -6 -12 -15Z',
    skin,
    4,
  );
}
module.exports = { head, eyes, sockets, eyeTilt, mouth, mealMouth, profileMouth, cheek, glove, skin };
