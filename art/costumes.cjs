// Hair coordinates are relative to snapTo_hair. +Y points down.
// The second pose faces away, the third shows the side of the head.
const crew = require('./crew.json');
const ink = '#231d36',
  white = '#fffdf7',
  gold = '#ffd45d';
const path = (d, fill, width = 6) => '<path d="' + d + '" fill="' + fill + '" stroke-width="' + width + '"/>';
const oval = (x, y, rx, ry, fill, width = 5) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  rx +
  '" ry="' +
  ry +
  '" fill="' +
  fill +
  '" stroke-width="' +
  width +
  '"/>';
const at = (x, y, s, art, angle = 0) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + s + ')">' + art + '</g>';
const mirror = (art) => '<g transform="scale(-1 1)">' + art + '</g>';
const pair = (art) => art + mirror(art);
const star = (color = gold) => path('M0 -33Q4 -7 27 0Q5 4 0 33Q-6 6 -27 0Q-6 -6 0 -33Z', color, 4);
const bow = (color) => pair(path('M0 0Q-43 -42 -33 15Q-31 25 0 6Z', color, 5)) + oval(0, 2, 8, 9, gold, 4);
const flower =
  Array.from({ length: 10 }, (_, j) => at(0, 0, 1, oval(0, -18, 7, 17, '#ff8a31', 3), j * 36)).join('') +
  oval(0, 0, 12, 12, gold);
const lace =
  Array.from({ length: 9 }, (_, j) => at(-8, 26, 1, oval(0, -78, 17, 16, white, 3), (j - 4) * 13)).join('') +
  path('M-91 4Q-15 -98 69 0Q-7 -69 -91 4Z', white, 4);
const ribbon = path('M-4 0L-24 67L-6 53L7 67L10 0Z', '#35304b', 4);
function ornament(i, c, t) {
  const ear = path('M-93 8L-112 -63Q-78 -60 -43 -34Z', c) + path('M-89 -14L-100 -48L-66 -32Z', '#ffbad2', 3);
  const horn =
    path('M-57 -18Q-106 -32 -72 -93Q-76 -58 -41 -46Z', '#faf5ff') +
    path('M-80 -52L-63 -57M-78 -38L-54 -46', 'none', 3);
  return [
    pair(horn) +
      at(
        -70,
        8,
        0.8,
        ribbon +
          oval(0, 0, 21, 21, white) +
          path('M-14 0Q-3 -27 12 -6Q24 12 0 14Q-13 12 -6 -3L6 5', 'none', 4),
      ),
    at(-72, -18, 1, ribbon + bow('#442b31') + flower, -18),
    pair(
      path('M-57 -10L-129 32Q-93 56 -59 32Z', '#192b60') +
        path('M-118 32Q-92 42 -73 23L-78 40Z', '#96bae6', 3),
    ) +
      lace +
      at(-86, 5, 0.75, bow('#249cfc')),
    pair(ear) + at(-75, 0, 1, star()) + at(-108, 30, 0.46, star('#9cffff')),
    pair(path('M-40 -41L-129 -34Q-108 9 -67 12Z', c) + path('M-105 -25L-69 -12L-82 0Z', white, 3)) +
      lace +
      path('M-63 -30Q-11 -62 47 -28L39 -7Q23 0 -6 -14Q-48 6 -63 -30Z', '#292332') +
      at(-81, 0, 0.74, ribbon + bow('#58506d')),
    at(
      -8,
      -52,
      1,
      path('M-45 4L-53 -32L-25 -17L-5 -45L17 -18L43 -33L34 2Z', '#3b2335') +
        path('M-43 -4L34 -7', 'none', 4) +
        star(gold),
      -8,
    ),
    at(
      -79,
      -10,
      1,
      path('M0 0L0 31M-30 12L40 -16', 'none', 7) +
        path('M-7 32L-14 71L14 71L6 32Z', '#8adaff', 4) +
        oval(0, 24, 8, 10, gold),
      10,
    ),
    lace +
      at(
        -81,
        -4,
        0.92,
        ribbon +
          bow('#302e55') +
          path('M-12 -5L3 -36L19 -4Z', ink, 4) +
          path('M4 -17L-27 -27', 'none', 4) +
          oval(-8, 54, 8, 6, gold, 3),
      ),
    at(
      -7,
      -40,
      1,
      path('M-71 7Q-54 -64 40 -40Q82 -29 78 4L44 15L-53 24Z', white) +
        path('M-48 16Q43 -11 101 14Q71 36 35 23L-39 29Z', t) +
        path('M-8 -20V-8M2 -29V-4M12 -20V-8', 'none', 4),
      -8,
    ),
    at(
      -47,
      -36,
      1,
      path('M-56 -1Q-35 -58 42 -31L53 -10Q27 14 -40 16Z', '#363c78') +
        path('M-48 7Q-8 11 42 -21', 'none', 4) +
        star(gold),
      -28,
    ),
    at(
      -86,
      -24,
      1,
      oval(0, 0, 20, 32, '#18e7fc') + oval(3, 0, 8, 18, '#332487', 3) + at(-13, -13, 0.4, star(white)),
      -24,
    ),
  ][i];
}
function hair(i, pose, hat = false) {
  const [, , base, end, , accent] = crew[i],
    c = '#' + base,
    t = '#' + end;
  const fill = 'url(#locks)';
  const tail =
    path(
      'M-51 -12Q-103 -10 -107 56Q-109 112 -145 98Q-141 128 -110 123Q-126 151 -91 151Q-58 145 -59 85L-49 23Z',
      fill,
    ) + path('M-91 37Q-88 94 -115 110M-78 80Q-82 128 -104 135', 'none', 3);
  const pony =
    path(
      'M-74 -35Q-153 -69 -133 29Q-121 66 -154 83Q-147 106 -117 98Q-131 124 -103 133Q-73 113 -87 64Q-104 14 -67 1Z',
      fill,
    ) + path('M-120 -14Q-103 20 -115 55M-105 60Q-95 87 -121 96', 'none', 4);
  const fin =
    path('M-69 14Q-146 28 -125 95Q-115 125 -149 129Q-118 158 -86 137Q-51 115 -69 14Z', fill) +
    path('M-103 72Q-78 116 -118 132', 'none', 4);
  const short = path('M-60 -6Q-103 24 -98 76Q-95 97 -121 95Q-110 121 -86 111L-91 122Q-45 116 -55 59Z', fill);
  const braid = Array.from({ length: 4 }, (_, k) =>
    at(
      -82 - 6 * Math.sin(k * 2),
      47 + k * 28,
      1 - k * 0.08,
      oval(0, 0, 20, 24, k % 2 ? t : c, 4),
      k % 2 ? 24 : -24,
    ),
  ).join('');
  const side = [tail, tail, fin, tail, tail, pony, tail, fin, short, braid, pony][i];
  let out = side;
  if (pose === 1 || i === 5) out += at(0, 0, pose === 1 ? 0.91 : 0.82, mirror(side));
  if (i === 3)
    out += pair(oval(-84, -6, 25, 28, t) + path('M-91 5Q-107 -17 -82 -21Q-61 -19 -76 -4', 'none', 3));
  const fringe = [
    'Q76 6 75 32L49 8L46 26Q22 20 3 -4Q10 13 16 26Q-22 22 -32 1',
    'Q81 2 70 27Q53 23 35 3Q36 18 24 31Q1 21 -2 1Q-16 21 -35 22',
    'Q84 8 65 36Q56 13 36 4Q30 24 15 31Q-5 18 -11 3L-35 28',
    'Q73 4 79 23L46 7L50 21Q24 14 9 0L9 29Q-17 19 -24 3',
    'Q80 6 70 22L36 12L39 21L-12 18L-21 4L-24 22L-39 21',
  ][i % 5];
  out += path(
    'M-94 62Q-119 -38 -35 -51Q52 -70 71 -11' + fringe + 'Q-46 14 -47 47L-56 36Q-54 58 -75 77L-81 53Z',
    fill,
  );
  if (pose === 1)
    out +=
      path('M-92 12Q-86 -66 12 -50Q82 -41 83 43L86 104L66 93L72 125Q-5 156 -84 113L-77 98L-96 103Z', fill) +
      path('M-45 39L-40 101M16 68L22 120M54 41L60 75', 'none', 4);
  out +=
    path('M-76 5Q-59 -29 -30 -33L-46 -19L-28 -21Q-58 -10 -76 5Z', '#ffffff88', 0) +
    path('M-13 -44Q-47 -39 -54 -10M-78 24L-73 43', 'none', 3);
  if (!hat) {
    if ([0, 2, 3, 8].includes(i)) out += path('M-10 -47Q-30 -99 13 -93Q35 -91 26 -72Q15 -92 -10 -47Z', c, 4);
    out += ornament(i, c, '#' + accent);
  }
  const defs =
    '<defs><linearGradient id="locks" x2="0" y2="1"><stop stop-color="' +
    c +
    '"/><stop offset=".48" stop-color="' +
    c +
    '"/><stop offset="1" stop-color="' +
    t +
    '"/></linearGradient></defs>';
  return defs + at(pose === 2 ? -18 : 0, 0, pose === 2 ? 0.93 : 1, out);
}
function clothes(i, kind, frame) {
  const [, , , , shirt, accent, lapel] = crew[i],
    c = '#' + shirt,
    t = '#' + accent,
    l = '#' + lapel;
  if (kind === 'neck') {
    return (
      path('M5 23Q52 37 94 16L90 74Q48 97 10 71Z', i === 6 ? t : l, 8) +
      path('M32 34L38 75M64 35L63 76', 'none', 4)
    );
  }
  if (kind === 'belt') {
    return (
      path('M5 18Q50 31 95 16L95 75Q53 91 5 75Z', l, 7) +
      oval(57, 51, 17, 32, t, 5) +
      at(57, 51, 0.49, star(white))
    );
  }
  if (kind === 'pelvis') {
    return (
      path('M17 8L80 8L99 82Q53 100 2 82Z', c, 6) +
      path('M6 69Q54 85 94 69L98 83Q54 100 2 83Z', l, 5) +
      path('M29 35L22 68M73 37L80 68M46 45L46 69', 'none', 3)
    );
  }
  if (kind === 'cuff')
    return (
      path('M9 19L89 12L95 77L9 91Z', l, 9) + path('M12 57L91 46', 'none', 5) + oval(58, 49, 10, 10, t, 4)
    );
  if (kind !== 'torso') {
    return (
      path('M14 86Q5 0 50 3Q97 0 86 87Z', c, 9) +
      path('M13 69L87 69L88 91Q50 102 12 91Z', l, 8) +
      path('M22 60H78', t, 5)
    );
  }
  const button = oval(50, 52, 7, 7, t, 4);
  let out =
    path('M6 85L13 25Q50 -16 87 25L94 85Q54 107 6 85Z', c, 7) +
    path('M7 76Q50 86 92 76L94 89Q50 102 6 89Z', l, 5);
  if (frame === 1 || frame === 4 || frame === 11 || frame === 21) return out + at(50, 43, 0.62, star(t));
  out += path('M16 22L37 10L50 27L64 10L84 22L65 44L50 34L34 44Z', l, 4);
  if (i === 6) return out + path('M11 18Q44 32 86 16L89 30L71 37L87 72L66 68L55 40L10 33Z', t, 4);
  if ([0, 3, 5, 9].includes(i))
    return out + path('M50 30V77', 'none', 4) + at(50, 41, 0.58, star(t)) + oval(50, 69, 4, 4, t, 2);
  return out + at(50, 33, 0.62, bow(t)) + button + oval(50, 69, 5, 5, t, 3);
}
function svg(width, height, view, content) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    width +
    '" height="' +
    height +
    '" viewBox="' +
    view +
    '" preserveAspectRatio="none"><g stroke="' +
    ink +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    content +
    '</g></svg>'
  );
}
module.exports = { crew, hair, clothes, svg, at, oval, path };
