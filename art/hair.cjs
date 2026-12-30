// The drawable plane is attached to the hair pin. Front: (0,0) at the
// hairline, eyes around (7,78), chin near (8,112). Long locks ride the
// headshape layer so they pass BEHIND the cheeks and the eyes.
const { crew, oval, path, at, mirror, pair, star, bow } = require('./costumes.cjs');
const { proportions } = require('./proportions.cjs');
const gold = '#ffcf65',
  cream = '#fffbf2',
  black = '#242036',
  shine = '#ffffff69';
const stroke = (d, c = black, w = 2) =>
  '<path fill="none" d="' + d + '" stroke="' + c + '" stroke-width="' + w + '"/>';
const stretch = (x, y, part) => '<g transform="scale(' + x + ' ' + y + ')">' + part + '</g>';
const bead = (x, y, r, c) => oval(x, y, r, r, c, 1.8);
const hairline = '#37213780';
const mids = [
  '#ece6f9',
  '#dd632e',
  '#184691',
  '#8e72ed',
  '#25213a',
  '#ffcb86',
  '#353f66',
  '#e3e4ff',
  '#ff8551',
  '#6478dc',
  '#805ced',
];
const lengths = [251, 250, 207, 222, 255, 236, 249, 247, 133, 238, 190];
const short = [5, 8, 10]; // short cuts and tied hair have a separate nape
const fill = 'url(#strand)';
function defs(i, rear) {
  const [, , root, end] = crew[i];
  // The hair cap finishes at the ears. The tips of long hair carry most
  // of the dip dye, which would otherwise repeat on the side of the face.
  const tone = rear
    ? '#' + end
    : [
        '#eee7fa',
        '#e6622d',
        '#1e5fbb',
        '#947aff',
        '#242033',
        '#ffca80',
        '#475277',
        '#dbdafa',
        '#f96550',
        '#6578df',
        '#7499fd',
      ][i];
  return (
    '<defs><linearGradient id="' +
    (rear ? 'cascade' : 'strand') +
    '" x2="0" y2="1">' +
    '<stop stop-color="#' +
    root +
    '"/><stop offset=".46" stop-color="' +
    (rear ? mids[i] : '#' + root) +
    '"/>' +
    '<stop offset="1" stop-color="' +
    tone +
    '"/></linearGradient></defs>'
  );
}
// The last third of a lock is the most visible part in profile and when
// climbing. Keep the contrasting colour all the way down to the tip.
function tips(i, base) {
  switch (i) {
    case 0:
      return (
        path('M-83 75C-90 131 -160 125 -153 176C-176 109 -105 128 -83 75Z', base, 2.9) +
        path('M-65 115C-41 173 -111 190 -73 213Q-86 212 -91 198C-100 173 -60 160 -65 115Z', base, 2.6) +
        stroke('M-89 84C-101 126 -165 139 -136 151M-79 110Q-69 139 -97 166', '#c1b3d8', 3.1)
      );
    case 1:
      return (
        path('M-91 22C-135 63 -75 101 -135 128Q-164 141 -154 164C-173 136 -126 112 -122 106C-103 85 -134 57 -91 22Z', base, 2.7) +
        path('M-94 132Q-102 172 -129 181C-155 194 -130 221 -112 201Q-123 221 -144 208C-174 177 -99 169 -94 132Z', base, 2.6) +
        stroke('M-89 74C-100 138 -82 167 -126 193M-73 56Q-60 119 -87 161', '#ffbb68', 2.8)
      );
    case 2:
      return (
        path('M-83 103C-99 151 -142 123 -147 164C-159 131 -107 125 -83 103ZM-118 159Q-138 181 -116 188C-92 181 -99 164 -85 150Q-97 210 -124 200Q-150 191 -118 159Z', '#37c9ff', 2.4) +
        stroke('M-123 105Q-137 110 -141 123M-75 120Q-71 137 -84 154', '#88faff', 3.5)
      );
    case 3:
      return (
        path('M-104 39C-149 76 -86 82 -139 115Q-165 133 -143 157C-192 131 -121 101 -121 88Q-133 55 -104 39Z', base, 2.7) +
        path('M-68 113C-50 160 -122 158 -93 194Q-85 203 -87 183C-55 212 -119 225 -110 181C-105 147 -70 166 -68 113Z', base, 3) +
        stroke('M-93 67Q-83 107 -122 123M-126 139Q-120 155 -137 168', '#ffabf1', 3.6)
      );
    case 4:
      return (
        path('M-88 14C-131 66 -75 92 -144 143Q-112 98 -117 65Q-119 34 -88 14Z', '#282741', 2.8) +
        stroke('M-83 16C-79 75 -101 146 -127 169M-65 148Q-78 186 -104 200', '#52527e', 3.4)
      );
    case 5:
      return (
        path('M-123 27C-85 93 -186 96 -158 146C-198 110 -105 87 -123 27Z', base, 2.8) +
        path('M-97 80C-72 106 -114 132 -121 148C-133 175 -83 186 -93 153Q-73 170 -92 181C-130 202 -147 159 -125 137Q-90 101 -97 80Z', base, 3.1) +
        stroke('M-141 138Q-167 157 -145 166M-89 35Q-83 57 -103 89', '#fff0be', 4)
      );
    case 6:
      return (
        path('M-75 22C-123 42 -72 98 -143 144Q-111 111 -111 75Q-116 45 -75 22Z', base, 2.6) +
        path('M-130 139Q-168 171 -132 207Q-172 198 -151 156Z', base, 2.6) +
        stroke('M-86 84Q-81 127 -124 169M-83 160Q-88 195 -114 211', '#829ad2', 3.5)
      );
    case 7:
      return (
        path('M-91 70C-93 113 -151 92 -141 142C-182 102 -97 97 -91 70Z', base, 2.5) +
        path('M-134 136C-162 166 -124 162 -139 190Q-146 201 -163 195C-135 220 -119 189 -126 167Q-132 151 -117 143Z', base, 3.1) +
        stroke('M-89 86C-74 136 -131 117 -114 148Q-98 166 -112 179', '#aab7f3', 3)
      );
    case 8:
      return (
        path('M-81 27Q-123 44 -104 91C-137 69 -113 35 -81 27Z', base, 2.6) +
        stroke('M-104 83Q-104 113 -126 116M-87 117L-90 128', '#fa5767', 3.5)
      );
    case 9:
      return (
        path('M-87 61C-98 86 -135 78 -137 120C-156 93 -108 74 -87 61Z', base, 2.5) +
        path('M-145 124C-160 160 -87 150 -125 191Q-140 202 -160 182C-125 197 -126 168 -145 164Q-172 148 -145 124Z', base, 2.8) +
        stroke('M-86 98Q-67 142 -94 176M-147 116Q-159 143 -139 146', '#98adff', 4)
      );
    case 10:
      return (
        path('M-115 9Q-164 67 -111 98C-161 63 -135 52 -115 9ZM-113 104C-150 140 -143 179 -112 183Q-160 180 -140 133Z', base, 2.9) +
        path('M-96 95Q-92 132 -131 167Q-97 164 -96 95ZM-137 114Q-154 147 -162 140Q-174 152 -163 163Q-161 148 -137 114Z', '#59dcff', 0) +
        stroke('M-135 27Q-130 51 -102 72', '#cabaff', 4)
      );
    default:
      return '';
  }
}

function curl(i) {
  const base = 'url(#cascade)';
  const a =
    path(
      'M-44 -34C-130 -5 -79 63 -142 126Q-179 166 -146 190Q-166 160 -127 151C-163 202 -127 213 -112 193Q-151 199 -113 162Q-103 154 -101 138C-98 186 -128 196 -108 224Q-102 209 -84 199Q-61 184 -67 132C-67 74 -36 36 -44 -34Z',
      base,
      4,
    ) +
    stroke(
      'M-79 21C-84 98 -102 102 -141 151M-76 105Q-76 163 -95 184M-115 120Q-130 133 -140 163',
      hairline,
      2.5,
    ) +
    path('M-88 113Q-127 161 -116 167Q-90 145 -88 113ZM-144 155Q-163 169 -144 179Z', shine, 0);
  const long =
    path(
      'M-56 -29C-131 13 -70 75 -133 134C-171 170 -146 208 -131 205C-155 182 -105 162 -109 149Q-104 162 -121 185Q-149 216 -109 231C-130 202 -58 195 -67 116L-33 28Z',
      base,
      4,
    ) +
    stroke('M-89 10Q-91 105 -127 145Q-148 165 -139 180M-81 54Q-75 114 -96 156T-114 208', hairline, 2.6) +
    path('M-87 140Q-99 176 -106 195Q-73 171 -87 140Z', shine, 0);
  const wave =
    path(
      'M-56 -26C-121 -11 -77 70 -132 97Q-176 126 -144 154Q-168 175 -136 199C-157 163 -105 162 -117 130C-86 167 -159 181 -110 217C-79 233 -77 196 -91 202Q-119 204 -93 181C-60 152 -58 120 -73 97L-34 16Z',
      base,
      4,
    ) +
    stroke(
      'M-86 16C-86 123 -165 119 -138 149M-89 101Q-72 141 -98 162M-102 169Q-135 206 -109 208',
      hairline,
      2.5,
    ) +
    path('M-132 103Q-154 116 -148 139L-144 129L-138 133L-134 117L-113 106Z', shine, 0);
  const twin =
    path(
      'M-50 4C-82 -72 -147 -62 -142 10C-142 57 -98 71 -137 109C-180 146 -161 171 -145 174Q-155 157 -130 147C-151 193 -123 216 -100 197C-144 189 -88 159 -94 141Q-88 166 -99 176C-62 161 -74 128 -92 102C-109 67 -51 57 -50 4Z',
      base,
      4.3,
    ) +
    stroke(
      'M-75 -15C-148 -85 -146 -5 -114 40Q-95 70 -124 111Q-98 76 -131 34M-103 115Q-106 135 -131 147M-126 158Q-135 186 -114 190M-66 15Q-111 70 -89 93',
      hairline,
      2.8,
    ) +
    path(
      'M-130 -16L-121 -24L-126 -12L-118 -15Q-142 18 -114 49Q-152 18 -130 -16ZM-147 143L-130 124L-132 134L-121 131L-133 143Z',
      shine,
      0,
    );
  const bob =
    path(
      'M-63 -22Q-93 -9 -100 48Q-105 80 -135 61Q-126 89 -107 83Q-124 121 -143 108Q-134 133 -107 118Q-114 144 -78 136Q-98 121 -69 100L-33 25Z',
      base,
      4,
    ) + stroke('M-83 29Q-84 92 -113 105M-77 85Q-101 114 -93 126', hairline, 2.3);
  const pony =
    path(
      'M-57 -19C-65 -76 -150 -66 -143 12C-141 45 -148 63 -169 48Q-160 75 -136 60C-110 106 -210 131 -150 177C-172 147 -132 143 -121 122C-123 151 -168 188 -103 204C-133 179 -81 175 -77 146Q-72 131 -84 112Q-73 124 -61 115C-89 105 -113 47 -57 3Z',
      base,
      4,
    ) +
    stroke(
      'M-79 -29C-114 -59 -143 8 -120 41Q-100 80 -132 109M-112 56C-81 95 -141 117 -154 138M-89 103C-66 145 -125 156 -117 186M-85 -8Q-119 31 -96 77',
      hairline,
      2.7,
    ) +
    path('M-155 126Q-133 103 -128 81Q-120 95 -144 121Q-135 116 -130 110Q-136 126 -155 135Z', shine, 0);
  let lock = [wave, a, wave, wave, long, twin, long, wave, bob, a, pony][i];
  if (i === 1 || i === 4 || i === 6 || i === 7 || i === 9)
    lock += stroke(
      'M-76 -15C-133 40 -80 68 -137 115Q-176 147 -150 171M-74 92Q-48 167 -101 197',
      mids[i],
      3.8,
    );
  return stretch(1, lengths[i] / [220, 223, 220, 220, 232, 204, 232, 220, 137, 223, 205][i], lock + tips(i, base));
}
// The front hair pin is in front of the torso, even when the hand is
// behind it. Put the connecting mass on the lowermost waist layer. The
// outer waves stay on the head and overlap it as the shoulders move.
function mantle(i, pose) {
  if (short.includes(i) || pose >= 20) return '';
  const wide = [114, 111, 104, 106, 111, 0, 117, 114, 0, 105, 0][i];
  const seated = pose === 2 || pose >= 10;
  const w = seated ? wide * 0.76 : wide;
  const low = [20, 11, -23, -12, 17, 0, 19, 24, 0, 9, 0][i];
  const a = seated ? -115 : -157, b = seated ? -24 : low;
  const mass =
    path(`M-54 ${a}Q0 ${a-16} 54 ${a}C67 ${a+61} ${w+19} ${b-80} ${w} ${b-27}
      Q${w-9} ${b-5} ${w-22} ${b-4}L${w-21} ${b-15}
      Q${w-47} ${b+10} 4 ${b-5}Q-32 ${b+4} -64 ${b-6}
      L-58 ${b-1}Q${-w-4} ${b+1} ${-w} ${b-57}Q-65 ${a+49} -54 ${a}Z`, 'url(#cascade)', 3.7) +
    pair(stroke(`M-53 ${a+17}C-40 ${a+60} ${-w-2} ${b-63} ${22-w} ${b-18}M-42 ${a+46}Q-55 ${b-31} -73 ${b-24}`, hairline, 2.5)) +
    pair(stroke(`M${-w+4} ${b-55}Q${-w+6} ${b-29} ${-w+16} ${b-22}`, shine, 3.5));
  const waves = i === 0 && !seated ? at(0, -145, .77, pair(curl(0))) : '';
  return defs(i, true) + mass + waves;
}

function locks(i, pose = 0) {
  if (pose === 1) return '';
  const { y } = proportions(i), side = pose === 2;
  const width = [0.89, 0.86, 0.86, 0.9, 0.89, 0.97, 0.93, 0.92, 0.81, 0.84, 0.86][i];
  let main = stretch(width, i === 8 ? 0.83 : 0.885, curl(i));
  if (i === 0 && !side) main = stretch(0.69, 0.735, curl(i));
  let out = '';
  if (!short.includes(i)) {
    const sweep = path('M-49 13C-91 13 -57 78 -99 141Q-65 135 -55 99L-39 45Z','url(#cascade)',3.1) +
      stroke('M-58 42Q-50 90 -84 128', hairline, 2.6);
    out += side ? at(-18, 0, 1, sweep) : pair(sweep);
  }
  // Doubao's tie and ponytail stay behind her in local space. ONI
  // mirrors the entire dupe when she turns, just as it does for tails.
  if (i === 10) out += side ? at(4, 0, 1, main) : main;
  else if (side) out += at(1, 7, 0.94, main, 2);
  else out += main + at(-5, 0, i === 5 ? 1 : 0.97, mirror(main));
  if (side && i !== 10 && i !== 8) out = at(-26, 0, 0.79, main) + out;
  if (i === 3 && pose === 0)
    out += pair(oval(-81, 10, 23, 27, 'url(#cascade)', 3.4) +
        stroke('M-75 23C-113 3 -78 -29 -70 1Q-67 19 -84 6', hairline, 3));
  return defs(i, true) + at(3, y, 1, out);
}

// Qwen's plait gathers behind the ear opposite the beret. The clasp is
// worn on the front of her dress. Keep it out of the rear and ladder poses.
function qwenBraid() {
  const ribbon = at(32, 139, .45, bow('#49559d') + at(0, 0, 1.03, qwenBadge), -7);
  return path(
    'M95 55Q99 76 86 86Q87 99 74 106Q72 117 60 120Q55 132 46 132Q39 140 31 139' +
    'Q28 128 37 122Q38 111 49 107Q48 95 59 90Q61 80 73 77Q86 73 95 55Z', fill, 2.65,
  ) +
    path('M90 74Q86 83 76 84Q79 97 71 104Q68 117 58 117Q54 130 43 129L32 138' +
      'Q39 140 46 132Q55 132 60 120Q72 117 74 106Q87 99 86 86Z', '#4556bc', 0) +
    stroke('M86 86Q76 85 68 92Q62 98 63 110M59 90Q62 91 65 96' +
      'M74 106Q64 107 56 115Q50 121 50 130M49 107Q55 107 58 113M60 120Q45 121 39 135M37 122Q42 122 45 126', '#343870', 2.15) +
    stroke('M66 86L73 82M69 100L74 95M54 104L55 101M56 121L63 114M42 119L45 115M37 132L40 129', shine, 2.65) +
    ribbon;
}

// The same twist wraps around the nape and disappears under the side locks.
function qwenTwist() {
  const lowerEdge = 'L-87 123Q-79 111 -64 104Q-52 100 -42 88Q-25 89 -15 77Q-2 78 12 65Q30 67 39 56Q56 57 66 46';
  const twist = 'M49 -19C67 -4 76 21 57 34Q43 31 34 42Q19 38 9 47Q-6 46 -17 58' +
    'Q-34 58 -42 71Q-60 73 -68 87Q-83 93 -93 109' +
    lowerEdge + 'C98 41 85 -6 61 -17';
  return path(twist, fill, 0) +
    path('M80 32Q76 43 56 41Q49 50 28 50Q17 58 -4 60Q-15 71 -33 73' +
      'Q-41 86 -62 91Q-71 101 -88 109' +
      lowerEdge + 'Q77 45 80 32Z', '#475aba89', 0) +
    stroke(twist, '#333569', 2.25) +
    stroke('M66 7Q80 23 75 33M80 9Q83 23 79 29M57 34Q69 35 75 43M66 46Q48 42 39 56' +
      'M34 42Q47 43 52 47M39 56Q22 50 12 65M9 47Q19 48 26 57M12 65Q-3 60 -15 77' +
      'M-17 58Q-6 57 -3 67M-15 77Q-29 71 -42 88M-42 71Q-34 70 -29 78M-42 88Q-52 85 -64 104' +
      'M-68 87Q-61 86 -57 94M-69 105Q-70 99 -79 95', '#393f81', 2.1) +
    stroke('M60 39L65 40M46 42L51 39M18 49L23 46M35 50L41 48M8 58L14 55' +
      'M-9 61L-14 62M-22 71L-15 66M-46 82L-40 77M-69 96L-63 95', shine, 2.7) +
    path('M-80 44C-96 97 -69 111 -81 157Q-94 135 -96 105', fill, 0) +
    stroke('M-80 44C-96 97 -69 111 -84 163M-94 123Q-91 139 -91 148', '#393f81', 2.3);
}

// Side silhouettes use a separate temple and curl. Keep the entire pupil
// clear, even for tool poses where the profile eye moves toward the ear.
function profile(i) {
  const temple = [
    'M20 6C-5 33 14 72 -2 88C-27 113 16 116 7 139Q33 121 9 104Q-1 98 12 86Q21 64 20 6',
    'M20 8Q1 29 6 75Q-11 112 -1 148L3 124L9 136Q6 112 15 83Q17 41 20 8',
    'M17 4Q-2 32 -3 62Q-5 96 -34 95Q-18 119 8 93Q22 81 16 67Q14 43 17 4',
    'M20 5Q-5 32 6 64C27 111 -20 99 1 144Q-2 131 14 119Q29 106 17 81Q10 44 20 5',
    'M17 7Q-2 38 5 83L-1 132L10 113L12 124Q22 94 15 63L22 28',
    'M19 3Q2 31 6 54L-1 80Q-23 113 6 132C-7 104 35 103 12 71Q10 36 19 3',
    'M17 5C-5 24 15 85 -10 93Q-3 95 4 92Q-6 109 -12 124C14 115 17 83 15 68Q12 43 17 5',
    'M20 7Q-5 36 5 73C15 95 -18 110 -9 129Q-2 150 13 137Q-4 140 6 122C28 94 16 65 20 7',
    'M16 4Q-1 31 5 64Q10 103 -25 95Q-11 116 11 96L6 104Q26 96 16 69Q8 33 16 4',
    'M16 6Q-2 37 6 77Q-7 89 -10 108Q1 100 9 91L4 103Q26 86 15 59Q11 29 16 6',
    'M17 8C-3 30 8 80 -19 90L-6 91Q-8 99 -24 103Q12 107 15 79L11 91Q23 71 15 56Q12 30 17 8',
  ];
  const tip = [
    '#dad0ee',
    '#d6501c',
    '#13c3ff',
    '#ee8bf7',
    '#85819e',
    '#ffbe7a',
    '#99bdeb',
    '#c8c8fa',
    '#f74d53',
    '#729afe',
    '#54deff',
  ][i];
  let result = path(temple[i], fill, 3) + stroke('M8 34Q3 53 7 67', hairline, 1.9);
  result += stroke('M-64 65Q-27 60 -16 33M-42 75Q-31 70 -22 60', hairline, 1.9);
  if (i === 9) result += at(-32, 9, 1, stretch(.56, .46, qwenTwist()));
  if (i === 2 || i === 10) result += path('M14 66Q10 96 -13 93Q10 86 14 66Z', tip, 0);
  if (i === 3)
    result += oval(-83, 23, 19, 24, fill, 3.3) + stroke('M-80 35Q-103 20 -82 8Q-71 7 -81 24', hairline, 2.5);
  if (i === 8) result += path('M-80 24Q-127 37 -124 2Q-134 46 -82 41Z', fill, 3.4);
  if (i === 6 || i === 8 || i === 9)
    result += at(-12, 82, 0.85, stroke('M0 0V25', gold, 3) + at(0, 27, 0.72, diamond(tip)));
  return result;
}

function backStrands(i, end) {
  const bias = [2, 17, 0, 16, 0, 0, 12, 6, 0, 9, 0][i];
  const tint = [
    '#d0bfee',
    '#9c301d',
    '#0d3c94',
    '#8f47c6',
    '#8672a4',
    '#da894c',
    '#263356',
    '#a9a1dd',
    '#b8333d',
    '#4049a7',
    '#7431ba',
  ][i];
  let inside = stroke(
    'M-41 -29 Q-87 24 -69 90T-79 ' + (end - 61) + 'M35 -31C40 4 90 71 66 ' + (end - 77),
    hairline,
    2.1,
  );
  inside += path('M-51 55Q-48 127 -64 151L-57 145Q-63 169 -77 177Q-44 172 -51 55Z', shine, 0);
  inside += stroke('M15 -36 Q-8 -2 5 64T' + (12 + bias) + ' ' + (end - 38), tint, 2.3);
  if (i === 0 || i === 7 || i === 2 || i === 3) {
    const wave = path(
      'M-55 67C-32 105 -78 145 -54 166Q-33 190 -62 202Q-43 184 -69 173C-92 146 -44 115 -55 67Z',
      'url(#cascade)',
      2.7,
    );
    inside += at(-4, 1, end / 247, wave) + at(0, 3, end / 233, mirror(wave));
  } else {
    inside += stroke('M27 43Q63 137 28 ' + (end - 26) + 'M-40 94Q-40 171 -55 ' + (end - 44), hairline, 2.3);
    inside += path('M-25 34Q-28 66 -41 83L-38 73L-51 85Q-35 65 -25 34Z', shine, 0);
  }
  return inside;
}
function fringe(i) {
  // These paths run from the crown at (72,-10), around the visible
  // forehead to the left temple. Keep a window for the outer lash fan.
  return [
    'Q88 30 73 54Q68 32 32 -4C38 18 25 42 10 51Q5 55 0 54C10 41 -11 30 -22 4Q-20 23 -13 37Q-30 27 -34 3Q-45 28 -60 57L-76 20',
    'Q87 19 70 53Q66 27 37 -7C43 21 27 46 13 53Q-3 49 -22 5Q-24 34 0 52Q-29 40 -39 10Q-50 36 -64 52L-72 25',
    'Q97 6 86 56Q69 32 44 12Q39 39 20 49Q11 53 1 49Q-13 41 -21 5Q-46 31 -69 53L-74 23',
    'Q94 34 76 54Q65 21 34 -3Q40 21 51 34Q34 28 22 6C28 28 13 46 2 52Q-17 42 -26 5Q-46 25 -62 55L-81 39',
    'Q86 29 70 49Q54 23 27 -2Q21 27 26 51Q14 43 11 27Q12 46 17 52Q1 53 -10 28Q-7 48 1 51Q-17 47 -24 21L-22 40Q-31 27 -35 10Q-49 30 -55 57L-74 25',
    'Q89 26 71 58Q68 30 35 0Q38 26 48 35Q30 29 17 9C25 29 14 46 1 54Q-11 46 -22 9Q-18 30 -10 40Q-32 29 -38 13Q-52 32 -64 55L-73 24',
    'Q95 26 73 57Q64 23 28 -3C30 22 19 44 5 53Q-15 40 -21 11Q-49 29 -64 56L-78 17',
    'Q83 26 72 56Q65 29 30 -6Q34 28 49 35Q35 32 20 9C28 28 13 48 1 54Q-19 41 -26 7Q-35 32 -59 55L-77 23',
    'Q99 20 72 50Q65 24 39 6Q40 23 49 30Q37 27 35 -3Q30 31 -7 53Q9 35 15 11Q-1 38 -37 37Q-11 26 -9 1Q-37 28 -64 49L-79 27',
    'Q89 24 71 59Q65 27 31 -3C37 26 27 43 12 51Q16 35 11 22Q7 43 14 53Q-15 52 -26 13Q-25 32 -16 38Q-41 36 -44 18Q-54 40 -61 53L-78 19',
    'Q92 19 76 51Q66 21 37 -4Q39 26 48 31Q31 28 27 13Q24 33 8 45Q-11 36 -27 2Q-45 23 -66 48L-81 17',
  ][i];
}
const lace =
  Array.from({ length: 13 }, (_, i) => at(-7, 36, 1, oval(0, -96, 13, 15, cream, 2.5), 14 * (i - 6))).join(
    '',
  ) + path('M-108 28Q-96 -70 -7 -64Q75 -63 92 28Q66 -48 -5 -48Q-79 -54 -108 28Z', cream, 3.6);
const laceBand =
  path('M-101 16Q-92 -58 -10 -65Q63 -66 90 14Q58 -49 -9 -45Q-76 -47 -101 16Z', black, 4) +
  stroke('M-95 8Q-73 -61 -5 -54Q55 -54 81 10', cream, 3);
const ribbon = path('M-9 0L-19 54L-9 45L-2 58L7 -1Z', black, 3);
const diamond = (color) => path('M0 -12L9 0L0 13L-9 0Z', color, 2.4);
const bells = stroke('M-4 0L-12 30M5 0L12 31', cream, 2.4) + pair(at(11, 34, .86, oval(0, 0, 12, 12, '#d9d9e2', 2.7) + stroke('M-9 1L10 -1M0 0V11')));
// Small enamel emblems remain readable at the scale of the hair pins.
const knot = Array.from({ length: 6 }, (_, k) => at(0, 0, 1,
  stroke('M-3 -5L-9 -9Q-15 -13 -10 -19Q-5 -25 2 -20L11 -14Q16 -10 12 -5L5 0', '#493d61', 6.3) +
  stroke('M-3 -5L-9 -9Q-15 -13 -10 -19Q-5 -25 2 -20L11 -14Q16 -10 12 -5L5 0', '#f9f3ff', 3.6), 60 * k)).join('');
const prism = path('M0 -33Q4 -7 27 0Q5 4 0 33Q-6 6 -27 0Q-6 -6 0 -33Z', '#ffdb83', 3.8) +
  path('M0 -27L0 0L-21 0Q-5 -6 0 -27Z', '#a9e4ff', 0) +
  path('M0 -27Q4 -6 21 0L0 0Z', '#9774ff', 0) +
  path('M21 0Q5 5 0 27L0 0Z', '#e578ef', 0) +
  path('M0 0L0 27Q-5 6 -21 0Z', '#728bff', 0) + stroke('M0 -24V22M-16 0H17', '#fff1b5', 1.4);
// Three white tabs around a triangular opening. Keep the top edge
// horizontal by counter-rotating the medallion on the slanted cap.
const qwenBadge = pair(path('M-23 2L-16 -4L-14 7Z', gold, 1.6)) +
  path('M-3 -16L0 -25L4 -16L4 16L0 23L-3 16Z', gold, 1.6) +
  oval(0, 0, 18, 18, '#ffce72', 2.4) + oval(0, 0, 14.6, 14.6, '#4053ac', 1.4) +
  Array.from({ length: 3 }, (_, k) => at(0, 0, 1,
    path('M-7 -5Q-9 -8 -6 -11L-4 -12L0 -10L6 -10Q9 -7 6 -5L1 -5L-4 -3Z', cream, 0), k * 120)).join('');
function ornament(i, back, side, reversedZ) {
  const horn =
    path('M-57 -22C-77 -20 -100 -32 -103 -51C-105 -76 -67 -76 -82 -110Q-45 -87 -64 -67Q-43 -54 -46 -41Z', '#f2e6ff', 3.1) +
    path('M-95 -65L-102 -69L-101 -60L-110 -58L-103 -49L-110 -45L-98 -39L-98 -31L-90 -33', '#f5f1ff', 2.1) +
    path('M-75 -91Q-65 -74 -88 -58Q-103 -48 -84 -34Q-91 -51 -73 -62Q-60 -73 -75 -91Z', '#fffaff', 0) +
    stroke(
      'M-78 -96Q-70 -96 -66 -91M-80 -81Q-71 -84 -64 -78M-88 -71Q-76 -72 -66 -64M-98 -61Q-83 -62 -70 -50M-97 -49Q-87 -50 -78 -40M-87 -36Q-81 -38 -75 -32',
      '#9382aa',
      1.8,
    );
  const rose =
    Array.from({ length: 6 }, (_, k) =>
      at(0, 0, 1, path('M-4 -4Q-15 -11 -5 -17Q5 -25 13 -12L4 0L-4 3Z', cream, 2.4), 60 * k),
    ).join('') + bead(0, 0, 6, '#d1bfdf');
  const flower =
    Array.from({ length: 13 }, (_, k) =>
      at(0, 0, 1, path('M-4 -5Q-10 -18 0 -33Q12 -17 4 -5Z', '#ff8e2a', 2.4), (k * 360) / 13),
    ).join('') + bead(0, 0, 10, gold);
  const cat =
    path('M-49 -40Q-87 -74 -109 -76Q-112 -32 -91 -2Z', fill, 4.3) +
    path('M-62 -36L-101 -67L-91 -21L-87 -30L-84 -16Z', '#ffc3db', 2.4);
  const fin =
    path('M-71 -5L-148 42Q-108 80 -66 42Z', '#182453', 4) +
    path('M-135 42Q-103 55 -78 33L-82 46L-94 46L-96 55L-113 52L-118 55Z', '#cbcce8', 2);
  const wolf =
    path('M-50 -44Q-105 -21 -142 -38Q-130 -10 -112 -4L-120 -3Q-102 11 -81 13Z', '#201d34', 4) +
    path('M-122 -25L-92 -18L-96 -25L-68 -17L-81 3L-100 -5L-96 1L-114 -12L-106 -12Z', '#f6f3ff', 2);
  const ears = (x) => (side ? x : pair(x));
  // The ear root overlaps the temple. Leave its inner contour open where
  // it meets the skin and reflect around the cheek centre, not the hair pin.
  const outline = 'M-59 54Q-76 51 -97 42Q-88 60 -64 69Q-61 70 -58 66';
  const point = path(outline + 'Z', i === 5 ? '#ffe6cf' : '#fff1e3', 0) +
    stroke(outline, black, 2.9) +
    path('M-86 49Q-77 55 -64 56Q-70 58 -67 63Q-78 56 -86 49Z', '#efa49a', 0) +
    stroke('M-78 53Q-69 57 -64 56L-69 59', '#bc726c', 1.4);
  const elf = back ? '' : side ? at(-9, 5, 1, point) : point + at(12, 0, 1, mirror(point));
  const left = back || side ? 1 : -1; // asymmetric pins reverse on the rear drawing
  const pin = (x, y, s, art, rot = 0) => at(-left * x, y, s, back ? mirror(art) : art, back ? -rot : rot);
  const crown =
    path('M-44 7L-50 -27L-26 -11L-6 -37L16 -15L38 -28L36 6Z', '#382232', 4) +
    stroke('M-44 0L34 0M-45 -22L-24 -5L-6 -30L16 -8L34 -21', gold, 2.7) +
    bead(-4, -10, 14, gold) +
    bead(-4, -10, 10, black) +
    at(-4, -10, 0.55, diamond(gold));
  const hat =
    path('M-66 8Q-64 -46 2 -47Q77 -44 86 -4L49 14L-41 19Z', cream, 4) +
    path('M-64 3Q14 -17 84 -7L70 8Q30 -5 -61 16Z', '#e7384b', 3) +
    path('M-51 15Q12 -8 77 0Q73 20 42 18L-34 22Z', '#ff705e', 3) +
    stroke('M0 -27V-19M5 -32V-16M10 -35V-13M15 -30V-18M20 -26V-22', '#d44154', 2.8);
  const ring =
    oval(0, 0, 20, 30, '#24ebfb', 4.1) + oval(4, 0, 9, 19, '#372167', 2.7) + at(-13, -14, 0.39, star(cream));
  switch (i) {
    case 0:
      return (
        ears(horn) + elf +
        pin(83, 10, .86, stroke('M0 5L-1 70', black, 2) + at(-2, 34, .68, diamond('#e9cdfe')) + at(-1, 57, .52, diamond(cream)) + path('M-1 64L-8 89L8 89Z', cream, 2.1) + at(0, 0, .94, knot), -3)
      );
    case 1:
      return pin(
        80,
        -14,
        0.91,
        ribbon +
          at(10, 11, 1.42, bow('#352536'), 22) +
          at(10, 8, 1, stroke('M10 3L21 64M22 16L27 38', cream, 6)) +
          stroke('M20 4L26 74', gold, 2) + at(26, 77, 0.5, diamond('#ffce80')) +
          flower,
        -9,
      );
    case 2:
      return ears(fin) + lace + pin(89, 16, 0.67, bow('#19aaff'), 11);
    case 3:
      return (
        ears(cat) +
        pin(84, -2, 1.1, prism + at(-26, 29, .36, prism), 8) +
        pin(-125, 59, 0.5, prism)
      );
    case 4:
      return (
        ears(wolf) +
        lace +
        laceBand +
        (back
          ? ''
          : path('M-69 -17Q-60 -53 -9 -46Q37 -53 55 -25L49 -1Q28 7 -9 -13Q-46 7 -69 -17Z', '#2a2138', 4) +
            stroke('M-50 -24Q-42 -12 -25 -24M7 -24Q27 -12 33 -24', cream, 2.4)) +
        pin(
          81,
          4,
          0.92,
          ribbon +
            bow('#4e425c') +
            bells +
            path('M-14 -18H12V9H-14Z', black, 3) +
            // pin() also mirrors the rear ornament. Only counter-flip the
            // letter, leaving the ribbon, angle and clasp on the same side.
            stroke(back !== reversedZ ? 'M6 -13H-7L5 3H-8' : 'M-8 -13H5L-7 3H6', cream, 3),
          -12,
        )
      );
    case 5: {
      const wing =
        path('M-85 -23L-111 -50L-108 -21Q-129 0 -146 -25Q-144 -15 -171 7Q-152 -2 -144 14Q-126 3 -119 19L-96 6Z', '#352338', 3.2) +
        stroke('M-100 -7Q-121 4 -142 -12L-140 -3', '#92516b', 2.3) +
        at(-80, -11, 0.98, bow('#301e31'), -49);
      return (
        elf + (side ? wing : pair(wing)) +
        path('M-16 -71Q-40 -118 -4 -113Q-26 -96 -5 -75Z', '#ffe09b', 3.2) +
        at(-4, -59, 0.91, crown, 5)
      );
    }
    case 6:
      return pin(
        77,
        -18,
        0.93,
        stroke('M-38 6L33 -11', '#6a4435', 7) +
          stroke('M-38 4L33 -13', gold, 3) +
          bead(11, -7, 8, gold) +
          stroke('M13 0V43', cream, 3) +
          bead(13, 9, 4, cream) +
          bead(13, 20, 4, cream) +
          bead(13, 32, 5, '#54d6fc') +
          path('M12 35L0 76L26 74Z', '#8ae6ff', 2.4) +
          stroke('M12 44V71', cream, 4),
      );
    case 7:
      return (
        lace +
        pin(
          75,
          -11,
          1,
          ribbon +
            pair(path('M0 0Q-43 -42 -33 15Q-31 25 0 6Z', '#302c57', 5)) +
            stroke('M4 -23L34 -33', '#fa6591', 4) +
            stroke('M5 -19L35 -29', gold, 4) +
            stroke('M6 -15L36 -25', '#5affef', 4) +
            path('M-16 -5L-2 -38L15 -5Z', '#28243e', 4) +
            stroke('M-12 -8L-2 -31L11 -8Z', '#e8cb84', 2.3) +
            oval(0, 4, 11, 12, '#26223f', 0) +
            stroke('M-5 -1V15M-4 8L5 0M-3 7L6 15', '#fff4ca', 3.8) +
            stroke('M13 29V39L25 35V26Z', cream, 2.6),
          -8,
        )
      );
    case 8:
      return at(-6, -40, 1, hat, -9) + pin(-76, -21, 0.7, bow('#f06b6c'), -21);
    case 9:
      return pin(
        -42,
        -49,
        1,
        path('M-57 1C-63 -31 -6 -55 37 -30L57 -3Q18 24 -49 16Z', '#33396d', 4) +
          stroke('M-46 9Q-20 11 32 -20', cream, 11) +
          stroke('M-47 0Q6 0 28 -32', gold, 2) +
          stroke('M-48 11L-68 39', '#ffe5b0', 4) +
          at(-69, 43, 0.72, diamond('#6071ec')) +
          at(-49, 17, .63, bow(cream), 48) +
          at(-35, 3, 1.4, qwenBadge, 21),
        -21,
      );
    case 10:
      return pin(back || side ? 87 : -87, -24, 1.03, ring, -22);
  }
}
// Locks crossing the hairline have separate paths from the crown. The
// shortest strand ends above the pupil, longer strands stay between eyes.
function parting(i) {
  const wisps = [
    'M-11 -41Q-18 -4 7 29M23 -26Q27 -8 46 10M-46 -7L-50 25',
    'M-2 -41Q-24 0 6 33M9 -41Q30 -28 26 -3M-31 -24Q-26 4 -46 19',
    'M6 -43Q30 -12 13 26M0 -35Q-12 -3 -4 30M39 -18Q43 5 58 22',
    'M-21 -34Q-13 3 14 24M11 -36Q16 -8 28 2M-54 -15L-58 12',
    'M-1 -14Q1 11 13 24M-16 -6Q-13 16 -7 26M-45 -8L-54 18',
    'M-16 -42Q-3 8 12 26M17 -39Q26 -17 48 -2M-32 -21Q-46 4 -51 16',
    'M-8 -41Q-21 9 9 34M7 -30Q23 -6 16 24M37 -18Q40 3 56 15',
    'M-19 -35Q-19 3 7 28M19 -29Q21 3 32 13M-41 -14Q-42 7 -53 20',
    'M37 -15Q42 4 20 13M15 -20Q5 13 -3 29M-21 -23Q-22 10 -41 17',
    'M6 -32Q26 16 12 31M-17 -29Q-24 7 -9 25M-57 -9L-55 14',
    'M-14 -34Q-20 5 -1 30M-6 -18Q6 2 2 27M31 -19Q33 -2 50 12',
  ];
  // Translucent tips break up the centre lock without a second opaque outline.
  const tips = [
    'M-5 1Q3 32 25 50Q7 45 -5 1ZM18 2Q22 29 7 51Q23 36 18 2Z',
    'M-16 -7Q-14 35 12 51Q-6 33 -16 -7ZM33 -9Q31 22 16 37Q27 23 33 -9Z',
    'M-18 -2Q-10 36 11 46Q-3 37 -18 -2ZM20 0Q20 31 10 44Q28 29 20 0Z',
    'M-25 12Q-8 48 19 48Q-6 44 -25 12ZM18 -8Q17 28 -2 49Q21 33 18 -8Z',
    'M-17 3Q-14 43 6 51Q-5 40 -17 3ZM5 10Q5 37 10 49Q-1 37 5 10ZM13 21L23 48L15 42Z',
    'M-17 10Q4 45 22 50Q1 49 -17 10ZM22 -9Q23 20 5 45Q24 26 22 -9Z',
    'M-16 -5Q-21 34 8 50Q-9 34 -16 -5ZM15 -9Q22 25 6 51Q25 36 15 -9Z',
    'M-21 2Q-12 41 17 52Q-8 38 -21 2ZM22 2Q20 33 0 54Q23 36 22 2Z',
    'M-31 32Q-5 28 8 10Q-1 26 -31 32ZM27 -6Q34 27 3 48Q25 24 27 -6Z',
    'M-15 -1Q-13 39 11 51Q-4 42 -15 -1ZM-1 9Q-3 42 6 49Q-5 41 -1 9Z',
    'M-29 3Q-5 37 20 41Q-8 33 -29 3ZM22 -6Q26 18 2 42Q27 26 22 -6Z',
  ];
  const glimmer = [0, 5, 7].includes(i) ? '#a989c25c' : '#fff5e94b';
  let out = stroke(wisps[i], hairline, 1.48) + path(tips[i], glimmer, 0);
  out += path(
    'M-48 -19L-31 -22L-38 -14L-39 -18L-47 -13ZM-18 -22L-11 -21L-13 -17L-19 -15ZM9 -22L23 -17L15 -12L17 -16L10 -16Z',
    shine,
    0,
  );
  if (i === 0 || i === 7) out += stroke('M-19 -39Q-31 -14 -21 7M18 -5L27 10', '#beb1d7', 1.8);
  if (i === 2) out += stroke('M-66 -17L-69 -4M-57 -19L-61 -9M28 -18L35 -10', '#3c74cc', 3.7);
  if (i === 3 || i === 10) out += stroke('M-72 -1L-80 27M52 -10L62 9', '#63dcffad', 4);
  return out;
}
function front(i) {
  const contour = ['#92819d', '#8b351e', '#132654', '#332363', '#272337',
    '#885241', '#202238', '#8982ac', '#a23537', '#37396d', '#573274'][i];
  const cap = path(
    'M-102 57C-121 -63 -6 -81 43 -44Q66 -33 72 -10' + fringe(i) + 'L-79 55L-83 73Z',
    fill,
    2.1,
  ).replace('stroke-width=', 'stroke="' + contour + '" stroke-width=') +
    stroke('M-102 57C-121 -63 -6 -81 43 -44Q66 -33 72 -10', black, 3.7);
  const shineColor = [0, 7].includes(i) ? '#ffffffda' : '#ffffff65';
  const highlight = path(
    'M-87 2Q-56 -43 -18 -40L-42 -26L-40 -31L-62 -17L-60 -24ZM-11 -45Q27 -51 56 -20L32 -30L36 -22L16 -31L11 -27Z',
    shineColor,
    0,
  );
  const strands = stroke(
    'M-18 -43Q-47 -29 -48 4M-16 -44Q-8 -20 -7 -11M6 -42Q27 -37 35 -16M-80 -12L-86 6',
    hairline,
    2.2,
  );
  const shine2 = stroke('M-44 -37L-39 -40M-29 -35L-20 -39M13 -36L17 -33', cream, 2.4);
  // Anchor the two tapered side locks to the exposed cheek, in head
  // units. The outer tip grazes the blush, the lower one meets the jaw.
  const [upper, lower] = [
    [34, 32], [34, 30], [45, 46], [41, 35], [30, 27], [36, 35],
    [37, 35], [34, 33], [39, 37], [35, 29], [41, 35],
  ][i];
  const { eye, chin, half, sx, sy, y } = proportions(i);
  const middle = 4.5 / sx;
  const lock = (offset, level, tucked = false) => {
    const u = middle - upper / sx + offset, v = middle - lower / sx;
    const eyeY = (eye - y) / sy, gap = (chin - eye) / sy;
    const t = eyeY + gap * .405 + level, b = eyeY + gap * .564 - level * .46;
    const edge = middle - (half + 22.6) / sx;
    const shape =
      (tucked ? 'M-63 -18C-87 -5 -96 62 -73 94L-75 83' : 'M-98 -1C-108 52 -96 82 -78 99L-80 88') +
      `Q-69 ${b + 13} ${v} ${b}` +
      `Q${v - 12} ${b - 1} ${u - 16} ${t - 3}` +
      `Q${u - 10} ${t + 3} ${u} ${t}` +
      `C${u - 13} ${t - 2} ${edge - 1} ${eyeY + 4} ${edge} ${eyeY - 5}` +
      `Q${edge - 9} 32 -70 8`;
    return path(shape, fill, 1.95).replace('stroke-width=', 'stroke="' + contour + '" stroke-width=') +
      stroke(`M${tucked ? -74 : -85} 16Q${tucked ? -80 : -93} ${t - 8} -67 ${b + 1}`, hairline, 1.45);
  };
  const left = lock(0, 0);
  const right = at(middle * 2, 0, 1, mirror(lock(-1, -1.5, i === 10)));
  let ends = '';
  const temple = {
    0: 'M-72 49C-111 94 -35 122 -67 145Q-40 140 -45 119Q-52 100 -68 91Q-78 76 -72 49Z',
    1: 'M-76 48C-89 84 -59 93 -59 151L-55 134L-49 144C-44 102 -78 95 -76 48Z',
    3: 'M-77 57C-82 97 -51 96 -64 124Q-80 145 -60 158C-75 137 -41 132 -55 104Q-68 88 -77 57Z',
    5: 'M-75 66C-95 122 -50 97 -68 134Q-38 109 -68 99Q-83 88 -75 66Z',
    7: 'M-73 61C-101 93 -53 103 -75 126C-96 149 -61 160 -65 136Q-81 144 -72 131C-43 105 -79 93 -73 61Z',
    9: 'M-72 58Q-97 80 -77 98Q-60 112 -75 121Q-53 118 -64 95Q-80 69 -72 58Z',
  }[i];
  if (temple) {
    const tendril = path(temple, fill, 3.1);
    ends += tendril + (i === 9 ? qwenBraid() : at(5, 4, 0.87, mirror(tendril)));
  }
  if (i === 3) ends += pair(at(-61, 115, 0.32, star('#ffe397')));
  if (i === 4) ends += pair(stroke('M-86 79Q-107 100 -96 128', '#676193', 3.2));
  if (i === 6) ends += stroke('M-89 64Q-83 102 -66 102M72 69Q71 85 61 89', '#788cc4', 3);
  if (i === 6 || i === 9 || i === 8)
    ends += pair(
      at(
        i === 9 ? -86 : -73,
        i === 9 ? 82 : 89,
        0.86,
        stroke('M0 0L2 22', gold, 3) + at(2, 26, 0.7, diamond(i === 8 ? '#f86955' : '#7ac8ff')),
      ),
    );
  if (i === 8) ends += pair(
    path('M-87 24Q-143 48 -121 12Q-135 57 -86 40Z', fill, 3.7) +
    at(-71, 110, 0.67, path('M-10 2L-1 -7L9 2L-1 25Z', '#ef4d53', 2.9) +
      stroke('M-6 3L6 6M-4 9L3 11', '#fff0e1', 2.8))
  );
  // The chibi references have cool tips at the temples and warm reflected
  // light on the rounded crown. Avoid a hard second line across the eyes.
  if (i === 10 || i === 3 || i === 2) {
    const dye = i === 3 ? '#d595ff' : '#52dfff';
    ends += path('M-95 58Q-90 75 -76 77L-84 64Q-70 85 -63 90Q-83 84 -95 58Z', dye, 0);
    ends += path('M84 51Q79 70 72 79Q88 65 84 51Z', dye, 0);
    if (i === 10) ends += path('M-98 10Q-99 62 -76 81L-83 64L-76 71Q-93 45 -91 15Z' +
      'M78 25Q84 50 70 82L78 72L72 83Q91 61 78 25Z', '#59eaff', 0);
  }
  if (i === 0 || i === 7 || i === 5)
    ends += stroke('M-23 -9Q-8 19 10 27M26 -11Q44 16 57 20', i === 5 ? '#fff7b8' : '#d9cceb', 1.65);
  if (i === 0) {
    const flyaway =
      path('M-87 -8Q-119 16 -107 49Q-102 79 -135 77Q-116 90 -101 68Q-95 59 -104 38Q-110 20 -87 -8Z', fill, 2.2) +
      path('M-81 74C-117 114 -84 112 -122 133C-90 129 -107 105 -81 74Z', fill, 2.2) +
      stroke('M-71 78C-84 108 -35 120 -61 140M-99 139Q-82 129 -85 112', '#b5a2c8', 2.4);
    ends += flyaway + at(-5, -2, .95, mirror(flyaway));
    ends += path('M-7 -25Q-8 12 14 36Q-8 22 -7 -25ZM-34 9Q-39 35 -55 55L-48 40ZM41 3Q57 24 60 43L59 30Z', '#daceea', 0);
  }
  if (i === 6 || i === 4) ends += stroke('M-72 20Q-84 6 -70 -14M52 8Q50 -2 44 -9', '#9582ac75', 2);
  const crown = cap + highlight + strands + shine2 + parting(i) + left + right;
  return crown + ends;
}

// Keep one complete crown and its ornaments pinned to the raised face.
// The rear lengths are drawn separately, just as in the front pose.
function raisedFringe(i, reversedZ = false) {
  return at(0, -9, 1, stretch(1, .91, hair(i, 0, false, reversedZ)));
}
// Retain the crown silhouette in all three views. The broad wave, narrow
// tuft and loose curl each have a different point of attachment.
function tuft(i) {
  const shape = {
    0: 'M-11 -46Q-27 -110 31 -87Q-10 -91 -4 -47Z',
    2: 'M-11 -43C-5 -88 -53 -77 -29 -102C-5 -124 46 -102 18 -64Q20 -90 -11 -84Q4 -75 -11 -43Z',
    3: 'M-10 -45C-29 -84 14 -116 41 -91Q1 -97 -1 -49Z',
    10: 'M-13 -46Q-35 -86 -9 -104Q14 -121 33 -89Q-7 -103 -4 -46Z',
  }[i];
  if (!shape) return '';
  let out = path(shape, '#' + crew[i][2], 3.5);
  if (i === 2) out += stroke('M-23 -99Q-7 -110 13 -98', '#458fea', 4.4);
  if (i === 3 || i === 10) out += stroke(i === 3 ? 'M-7 -70Q4 -92 23 -92' : 'M-14 -86Q-9 -101 10 -98', '#8beaff', 3.3);
  return out;
}
function hair(i, pose, hat = false, reversedZ = false) {
  const { sx, sy, y } = proportions(i);
  const back = pose === 1,
    side = pose >= 2;
  let out;
  if (back)
    out =
      path(
        'M-101 46C-112 -85 83 -98 89 20Q107 107 59 124L63 109Q31 143 -25 134L-21 124Q-98 131 -101 46Z',
        fill,
        4,
      ) +
      stroke(
        'M-2 -47Q-71 -25 -74 74M-9 -38Q-19 -10 -42 23M3 -32Q41 8 34 96M22 -41Q68 -6 68 60M-49 69L-38 104M0 74L-8 117',
        hairline,
        2.6,
      ) +
      path(
        'M-94 21Q-28 -40 77 10L66 16L64 8L56 13L38 7L35 10L14 4L8 12L-17 4L-36 18L-37 11L-62 22L-61 15Z',
        shine,
        0,
      );
  else if (side)
    out =
      path(
        'M-99 56C-126 -57 -15 -77 44 -38Q84 -11 77 32Q57 20 55 4Q58 32 42 36Q34 17 22 12Q4 44 11 78L-5 65L3 95Q-56 118 -89 86L-87 74Z',
        fill,
        4,
      ) +
      stroke(
        'M6 -44Q-36 -28 -46 32Q-51 77 -75 79M19 -36Q-9 -22 -11 48M-25 43Q-27 80 -45 90M52 -14L61 4',
        hairline,
        2.8,
      ) +
      path('M-86 -6Q-46 -45 19 -35L-13 -30L-15 -22L-34 -24L-46 -13L-50 -19L-74 3L-75 -4Z', shine, 0);
  else out = front(i);
  if (side) out += profile(i);
  if (back) {
    const tail = stretch((i === 5 ? 0.97 : 0.88) / sx, (i === 8 ? 0.83 : 0.885) / sy, curl(i));
    if (!short.includes(i)) {
      // A single uninterrupted crown-to-hem gradient, even when climbing.
      const len = (lengths[i] - y) / sy;
      out = path(
        'M-96 29C-108 -77 78 -90 91 16Q108 113 93 ' +
          (len - 56) +
          'Q82 ' +
          (len - 19) +
          ' 62 ' +
          (len - 30) +
          'Q56 ' +
          (len - 8) +
          ' 25 ' +
          (len - 16) +
          'Q7 ' +
          (len + 14) +
          ' -36 ' +
          (len - 9) +
          'L-35 ' +
          (len - 23) +
          'Q-81 ' +
          len +
          ' -100 ' +
          (len - 72) +
          'Q-92 78 -96 29Z',
        'url(#cascade)',
        4,
      );
      out += stroke(
        'M-6 -45Q-56 -24 -67 54T-76 ' +
          (len - 65) +
          'M-8 -35C-18 11 -36 80 -27 ' +
          (len - 46) +
          'M28 -26Q65 13 61 74T48 ' +
          (len - 55) +
          'M14 39C2 82 33 154 13 ' +
          (len - 18),
        hairline,
        2.7,
      );
      out += path('M-88 10Q-19 -27 82 6L56 4L61 11L43 7L34 13L28 4L-1 9L-20 4L-51 16L-50 10Z', shine, 0);
      out += stroke('M-77 47Q-80 94 -79 104M-3 83Q6 123 3 146M77 48Q86 91 79 118', shine, 3.3);
      out += backStrands(i, len);
    } else if (i === 10) {
      out += stroke('M62 28Q7 25 -52 6M69 44Q11 40 -68 14M57 83Q-36 69 -75 25', hairline, 2.5);
      out += path('M-82 88Q-52 120 16 117Q-37 134 -82 88Z', '#6edbff', 0);
    } else if (i === 5) {
      out += stroke('M-70 40Q-18 32 -5 -6Q-4 22 61 43M-2 -36V-11', hairline, 2.2);
    }
    out = defs(i, true) + (i === 10 ? tail : tail + at(-8, 0, i === 5 ? 1 : 0.95, mirror(tail))) + out;
  }
  if (back && i === 3)
    out += pair(
      oval(-93, -3, 23, 29, fill, 3.6) +
        stroke('M-94 15C-121 -4 -86 -39 -81 -12Q-82 9 -97 -1', hairline, 3.6),
    );
  if (back && i === 9) out += qwenTwist();
  if (back && i === 6)
    out += at(-4, 128, 1.12, path('M-64 -12Q-44 7 -15 6L-36 21Q-69 16 -64 -12Z', '#c92636', 2.6));
  if (!hat) {
    out += tuft(i);
    out += ornament(i, back, side, reversedZ);
  }
  return defs(i, false) + at(3, y, 1, stretch(sx, sy, out));
}
// The rear hair lies over the shoulders and clothing. Its upper edge is
// tucked under hair(i, 1), and never includes a face or head ornaments.
// Coordinates, scaling and gradient match that rear drawing exactly.
function backLocks(i) {
  const { sx, sy, y } = proportions(i);
  const len = (lengths[i] - y) / sy;
  let out = '';
  if (i === 8) return ''; // short bob ends at the head
  if (i === 5 || i === 10) {
    const tail = path('M-64 49C-94 59 -86 89 -119 113Q-166 146 -144 172Q-155 154 -131 146C-152 185 -126 207 -99 190Q-119 196 -105 177C-77 160 -72 131 -78 108Q-86 81 -64 49Z', 'url(#cascade)', 3.7) +
      stroke('M-78 70Q-86 112 -117 132Q-137 150 -133 168M-91 116Q-89 143 -111 165', hairline, 2.6) +
      path('M-112 123Q-139 141 -139 155L-129 144L-126 146Z', shine, 0);
    out = i === 5 ? pair(tail) : at(-2, 0, 1, tail);
  } else {
    out = path(`M-99 57Q-4 37 97 55Q106 116 93 ${len - 56}
      Q82 ${len - 19} 62 ${len - 30}Q56 ${len - 8} 25 ${len - 16}
      Q7 ${len + 14} -36 ${len - 9}L-35 ${len - 23}
      Q-81 ${len} -100 ${len - 72}Q-92 78 -99 57Z`, 'url(#cascade)', 0).replace('<path ', '<path stroke="none" ');
    out += stroke(`M97 55Q106 116 93 ${len - 56}
      Q82 ${len - 19} 62 ${len - 30}Q56 ${len - 8} 25 ${len - 16}
      Q7 ${len + 14} -36 ${len - 9}L-35 ${len - 23}
      Q-81 ${len} -100 ${len - 72}Q-92 78 -99 57`, black, 3.7);
    out += stroke(`M-70 65Q-67 122 -79 ${len - 66}
      M-42 65C-51 111 -45 155 -56 ${len - 39}
      M-12 61C-30 112 -3 148 -22 ${len - 21}
      M19 59Q39 107 18 ${len - 31}M60 63Q79 111 53 ${len - 48}`, hairline, 2.5);
    out += path('M-71 79Q-69 108 -78 126L-71 119L-73 133Q-61 116 -71 79Z', shine, 0);
    out += stroke(`M-33 99Q-27 125 -32 143M37 89Q51 123 39 ${len - 57}`, shine, 3.2);
    if ([0, 1, 2, 3, 7, 9].includes(i)) {
      const wave = path('M-70 108C-46 144 -91 157 -73 183Q-61 198 -49 186Q-62 211 -81 192C-105 169 -61 147 -70 108Z', 'url(#cascade)', 2.7);
      out += at(0, 0, 1, wave) + at(1, -3, .96, mirror(wave));
    }
  }
  // Match the crown's full-height gradient so the overlap has no colour seam.
  const [, , root, end] = crew[i];
  const gradient = `<defs><linearGradient id="rearLocks" gradientUnits="userSpaceOnUse" x1="0" y1="-70" x2="0" y2="${len}">
    <stop stop-color="#${root}"/><stop offset=".46" stop-color="${mids[i]}"/><stop offset="1" stop-color="#${end}"/>
    </linearGradient></defs>`;
  return gradient + at(3, y, 1, stretch(sx, sy, out.replaceAll('url(#cascade)', 'url(#rearLocks)')));
}
module.exports = { hair, locks, raisedFringe, mantle, backLocks };
