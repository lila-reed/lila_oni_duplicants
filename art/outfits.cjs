const { crew, at, oval, path, star, bow, mirror } = require('./costumes.cjs');
const { skin } = require('./faces.cjs');
const white = '#fffaf3',
  gold = '#ffc754',
  navy = '#212040';
const hems = [46, 43, 29, 5, 37, 22, 41, 40, 20, 40, 4];
const widths = [90, 89, 86, 64, 80, 79, 76, 78, 68, 82, 64];
const twins = (p) => p + mirror(p);
const gem = (c, s) => at(0, 0, s, star(c));
function palette(i) {
  const [, , , , top, trim, panel] = crew[i];
  return ['#' + top, '#' + trim, '#' + panel];
}
function skirt(i, back = false) {
  const [c, t, l] = palette(i),
    w = widths[i],
    h = hems[i];
  const body = [white, '#ffe4c4', c, l, white, '#971e44', white, white, '#d39b78', '#99aff5', white][i];
  let out = path(`M-34 -54Q-45 -14 -${w} ${h - 12}Q0 ${h + 15} ${w} ${h - 12}Q45 -14 34 -54Z`, body, 4);
  const pleats = twins(path(`M-22 -39L-${w * 0.66} ${h - 11}L-${w * 0.42} ${h - 9}Z`, '#4b345324', 0));
  out += pleats;
  out += path(`M-${w - 9} ${h - 20}Q0 ${h + 3} ${w - 9} ${h - 20}`, 'none', 3).replace(
    'stroke-width',
    'stroke="' + t + '" stroke-width',
  );
  if (i === 8)
    out += twins(
      path('M-9 -35L-14 16M-25 -37L-41 10M0 -9H-43M0 4H-56', 'none', 3).replace(
        'stroke-width',
        'stroke="#fff1ce" stroke-width',
      ),
    );
  if ([0, 1, 4, 5, 6, 7, 9].includes(i))
    out += twins(
      path(
        `M-32 -54Q-52 -19 -${w + 2} ${h - 12}L-${w * 0.39} ${h - 1}Q-48 ${h * 0.54} -14 -51Z`,
        [0, 1].includes(i) ? l : c,
        3.5,
      ) + at(-w * 0.7, h - 18, 0.27, star(t)),
    );
  if (i === 2 && !back) {
    out +=
      path('M-30 -50L34 -50Q35 -19 51 0Q0 34 -49 0Q-34 -27 -30 -50Z', white, 3) +
      path('M-12 -9Q0 -22 11 -11L19 -16L17 -7Q2 9 -12 -9Z', '#2862b5', 0) +
      oval(-4, -10, 2, 2, white, 0);
  }
  if (i === 3 || i === 10)
    out += twins(
      path('M-30 -49L-67 17L-55 -17L-85 16L-42 -45Z', i === 3 ? c : t, 3) +
        path('M-18 -37L-28 -6', 'none', 3),
    );
  if (i === 5)
    out += twins(path('M-32 -46Q-58 -13 -83 6L-44 1L-33 11L0 -38Z', c, 3) + at(-50, -6, 0.38, star(gold)));
  out += path('M-36 -55Q-3 -50 36 -55L37 -40Q2 -36 -37 -40Z', i === 0 ? '#ded1ff' : i === 2 ? c : l, 3.5);
  if (!back) {
    out += at(3, -46, 0.45, bow(t));
    if (i === 6)
      out += at(
        16,
        -24,
        1,
        oval(0, 0, 10, 13, navy, 2) + oval(0, 4, 7, 7, white, 0) + oval(0, -2, 4, 2, gold, 0),
      );
    if (i === 7 || i === 9)
      out += twins(
        path('M-15 -50Q-25 -21 -49 -28', 'none', 2).replace('stroke-width', 'stroke="#ffe59d" stroke-width') +
          at(-48, -27, 0.32, star(gold)),
      );
    if (i === 10)
      out += path('M-33 -47L-5 -46L-46 14L-60 5Z', t, 3) + path('M16 -45L38 -46L52 -3L29 -11Z', l, 3);
  }
  return out;
}

function outfit(i, kind, f) {
  const [c, t, l] = palette(i);
  const back = [1, 4, 11, 21].includes(f);
  if (kind === 'belt') return skirt(i, back);
  if (kind === 'pelvis') return path('M-31 -18L31 -18L32 10Q0 22 -32 10Z', i === 3 || i === 10 ? navy : c, 3);
  if (kind === 'neck') {
    if (i === 6)
      return (
        path('M-33 -12Q-13 -3 35 -15L44 7L21 11L41 48L14 43L5 15Q-13 19 -39 3Z', '#e93637', 4) +
        path('M-21 0L12 9L32 -2', 'none', 2)
      );
    return (
      path('M-30 -12L1 -7L30 -12L20 11L0 17L-20 11Z', i === 2 || i === 7 ? white : l, 4) +
      at(0, 15, 0.45, bow(t))
    );
  }
  if (kind === 'torso') {
    let top = path('M-45 -83Q-34 -102 0 -100Q34 -102 45 -83L33 -51L35 -24Q0 -15 -35 -24L-33 -51Z', c, 4);
    if (!back)
      top +=
        path('M-27 -93Q-6 -79 27 -93L15 -50L-14 -50Z', i === 3 || i === 5 ? l : white, 3) +
        path('M-32 -90L-18 -63L0 -79L20 -63L33 -90Q0 -72 -32 -90Z', l, 3) +
        at(1, -70, 0.53, [0, 3, 5, 9].includes(i) ? star(t) : bow(i === 2 || i === 7 ? navy : t));
    return top;
  }
  if (kind === 'arm_upper' || kind === 'arm_lower')
    return path('M34 12Q50 -2 66 12L71 83Q49 97 29 83Z', skin, 4);
  if (kind === 'arm_sleeve' || kind === 'arm_lower_sleeve') {
    const puff = kind === 'arm_sleeve' && [0, 1, 2, 5, 7, 8].includes(i);
    const color = i === 6 ? l : i === 1 ? white : c;
    return (
      path(
        puff ? 'M31 93L25 57Q-8 28 15 12Q47 -4 80 11Q110 25 78 57L69 93Z' : 'M12 91L23 14Q48 -2 77 14L88 91Z',
        color,
        6,
      ) +
      path('M15 70L85 70L85 91Q50 98 15 91Z', i === 2 ? white : l, 5) +
      path('M23 60H76', 'none', 3)
    );
  }
  if (kind === 'cuff')
    return (
      path('M7 27Q50 18 93 27L91 66L71 79L50 70L26 79L9 68Z', i === 5 || i === 3 ? c : white, 6) +
      path('M12 44H89', 'none', 4).replace('stroke-width', 'stroke="' + t + '" stroke-width')
    );
  if (kind === 'leg' || kind === 'leg_skin') {
    const stockings = [0, 1, 2, 3, 7, 8, 9, 10].includes(i) ? white : '#393047';
    return (
      path('M23 9Q52 1 79 8L76 90Q47 99 21 90Z', stockings, 7) +
      path('M23 45H77L77 60H23Z', i === 8 || i === 10 ? t : '#c3afcd', 3)
    );
  }
  if (kind === 'foot') {
    const shoe = [white, '#71352b', navy, '#563fa2', navy, '#341f30', navy, navy, '#eb5961', navy, '#6750e8'][
      i
    ];
    return (
      path('M11 13H66L71 37Q103 46 94 81Q68 96 7 83Z', shoe, 8) +
      path('M9 71Q43 79 94 68L94 84Q55 96 8 85Z', i === 5 ? gold : white, 5) +
      path('M18 28L65 42M62 27L19 44', 'none', 5).replace('stroke-width', 'stroke="' + t + '" stroke-width')
    );
  }
  throw Error('Unknown garment ' + kind);
}
module.exports = { outfit, skirt };
