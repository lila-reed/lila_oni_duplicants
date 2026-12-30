const { at, oval, path } = require('./costumes.cjs');
const ink = '#36233d',
  blush = '#ff9b9f',
  skin = '#fff0df';
const iris = [
  '#8967d1',
  '#ed8332',
  '#1383e5',
  '#ed3e72',
  '#6c647d',
  '#328cf5',
  '#5285a3',
  '#7462c8',
  '#ef4a36',
  '#6267e9',
  '#9745f2',
];
const dot = (x, y, r, color) => oval(x, y, r, r, color, 0);

function head(i, f) {
  const back = f === 1,
    side = f === 2;
  const tint = [
    '#fff1eb',
    '#ffecda',
    '#ffecdd',
    '#fff1e2',
    '#ffede4',
    '#ffe9d4',
    '#fff0df',
    '#fff1eb',
    '#ffe6d8',
    '#ffeddf',
    '#fff0df',
  ][i];
  const ear = path('M-69 15Q-103 -11 -95 20Q-93 35 -68 34Z', tint, 4) + path('M-87 16L-79 24', 'none', 3);
  let out = ear + (side ? '' : at(158, 0, 1, ear));
  out += path(
    'M-86 -8C-87 -75 -40 -81 3 -81C66 -81 91 -54 89 4Q89 47 55 64Q30 77 12 78Q-15 78 -48 63Q-85 48 -86 -8Z',
    tint,
    5,
  );
  if (!back)
    out +=
      oval(-47, 39, 19, 8, '#ff9a995e', 0) +
      oval(69, 35, 14, 8, '#ff9a995e', 0) +
      path('M-58 41L-54 36M-50 42L-46 37M65 37L68 33M72 37L75 33', 'none', 2).replace(
        'stroke-width',
        'stroke="#ec8e89" stroke-width',
      );
  return out;
}

function eye(color, frame) {
  if ([7, 9, 12, 13, 24, 25, 26, 28, 38, 42].includes(frame)) {
    const happy = [7, 12, 25].includes(frame);
    return (
      path(happy ? 'M-21 6Q-5 -17 17 5Q-3 -6 -21 6Z' : 'M-21 -3Q-6 11 17 1Q-3 17 -21 -3Z', ink, 3) +
      path('M-16 1L-24 -2', 'none', 3)
    );
  }
  const tired = [4, 8, 14, 33, 37].includes(frame);
  const crying = frame === 22 || frame === 43;
  let out = path('M-20 2Q-21 -23 -3 -24Q18 -26 19 -3Q21 23 1 24Q-17 25 -20 2Z', '#fffdfa', 2.2);
  out +=
    oval(0, 0, 16.5, 22, ink, 0) +
    oval(0, 5, 14, 16, color, 0) +
    oval(0, -4, 9, 15, '#251c40', 0) +
    path('M-11 12Q0 21 11 11Q4 25 -11 12Z', '#fff8c599', 0) +
    dot(-7, -9, 6.5, '#ffffff') +
    dot(8, 6, 3.5, '#ffffff') +
    dot(2, -15, 2.4, '#ffffff');
  out += path('M-27 -17L-20 -15L-23 -24L-14 -20Q2 -33 16 -18L21 -7Q4 -32 -18 -8L-21 -2Z', ink, 1.6);
  if (crying) out += oval(0, 21, 17, 5, '#abedff', 1) + oval(-13, 29, 4, 8, '#b6eaff', 1);
  if (tired) out = '<g transform="scale(1 .56)">' + out + '</g>';
  return out;
}

function eyes(i, frame) {
  const side = frame >= 29 && frame !== 40;
  const expr = side ? frame - 29 : frame;
  const left = eye(iris[i], expr),
    right = eye(i === 3 ? '#ffa10e' : iris[i], expr);
  if (side) return at(-35, 0, 0.94, left);
  const brow = path([1, 6, 18, 23].includes(expr) ? 'M-19 -33L12 -26' : 'M-16 -29Q-6 -36 9 -30', 'none', 3);
  return (
    at(-40, 1, 1, left + brow) + '<g transform="translate(40 -1) scale(-.94 .98)">' + right + brow + '</g>'
  );
}
function mouth(frame) {
  if ([0, 19, 22, 31, 36].includes(frame)) return path('M-14 -3Q-2 9 13 -3', 'none', 4);
  if ([1, 10, 18, 26, 30, 37].includes(frame)) return path('M-12 4Q-1 -5 12 3', 'none', 4);
  if ([4, 5, 9, 13, 14, 35, 40, 44, 45, 46, 47, 48, 50].includes(frame))
    return oval(0, 1, 6, 8, '#bd5964', 3);
  if ([8, 7, 11, 12, 21, 24, 25, 27, 28, 29, 41, 53].includes(frame))
    return (
      path('M-19 -8Q-3 -5 19 -9Q14 13 0 14Q-15 13 -19 -8Z', '#b33e58', 3) +
      path('M-11 5Q0 -3 11 5Q1 18 -11 5Z', blush, 0) +
      path('M-15 -6L-10 0L-7 -6Z', '#fff', 0)
    );
  return path('M-14 0Q0 -12 14 0Q11 12 0 12Q-10 12 -14 0Z', '#b35361', 3) + oval(0, 6, 7, 3, blush, 0);
}

function glove(f) {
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
module.exports = { head, eyes, mouth, glove, skin };
