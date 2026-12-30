const { crew, at, oval, path, star, bow, mirror } = require('./costumes.cjs');
const { skin } = require('./faces.cjs');
const { mantle } = require('./hair.cjs');
const white = '#fffaf3',
  gold = '#ffc754',
  navy = '#212040';
const twins = (p) => p + mirror(p);
function palette(i) {
  const [, , , , top, trim, panel] = crew[i];
  return ['#' + top, '#' + trim, '#' + panel];
}
const { skirt } = require('./dresses.cjs');

// Keep tails at the waist. Tying them to hair would swing them past the
// hands every time a dupe looks up. They travel with the belt and come
// off with the outfit, including when the game equips a suit.
function tail(i) {
  if (i === 0) {
    const plume = path('M24 -38C79 -65 112 -32 114 -5L123 -16L120 7L127 3Q128 37 82 36Q64 37 44 17Q102 23 91 -8Q87 -29 48 -12Z','#dfd8ee',3.5);
    return at(16, -7, 1.24, plume + path('M54 -34Q96 -50 106 -12L101 -18L99 -10Q98 -33 54 -22Z','#fff8ff',0) +
      path('M79 -42Q101 -34 105 0M87 -39Q108 -27 111 3M94 -22L109 -32M99 -12L114 -22','none',1.8).replace('stroke-width','stroke="#ab97c6" stroke-width')+
      path('M112 1L119 9L125 6Q120 33 86 32Q111 23 112 1Z',white,1.6));
  }
  if (i === 2)
    return (
      path('M29 -34C57 3 107 17 128 -25Q95 -17 94 -55Q120 -64 138 -37Q147 -70 174 -72Q178 -35 148 -21C149 32 72 46 28 4Z', '#182047', 4.4) +
      path('M55 13Q105 40 132 -4Q113 38 62 22Z', '#4167af', 0) +
      path('M98 -52Q115 -46 131 -34Q108 -33 98 -52ZM145 -34Q151 -58 170 -67Q161 -39 145 -34Z', '#274577', 0) +
      oval(134, -12, 4, 6, '#c2defd', 0) + oval(127, -4, 2.5, 3, white, 0)
    );
  if (i === 3)
    return (
      '<defs><linearGradient id="tail" x2="1" y2=".25"><stop stop-color="#7042bb"/><stop offset=".68" stop-color="#5355df"/><stop offset="1" stop-color="#dc79f5"/></linearGradient></defs>' +
      path('M16 -32C60 -37 87 23 116 -4C130 -20 101 -48 120 -69C140 -92 173 -82 168 -57Q153 -67 154 -42Q180 15 121 27C68 38 61 -5 22 -6Z', 'url(#tail)', 4.2) +
      path('M126 -41Q109 -76 151 -76Q127 -71 129 -61L140 -64L127 -52Z', '#ffc7f6', 0) +
      path('M114 17Q158 17 151 -27L145 -17L142 -23Q141 3 114 17Z', '#bf8cff', 0) +
      at(138, -4, 0.37, star('#ffe5ab'))
    );
  if (i === 4)
    return (
      path('M23 -33Q67 -19 82 -35L74 -42L91 -41Q132 -89 158 -40L164 -47L166 -24Q185 4 149 26L152 15Q123 38 96 29L102 23Q45 22 23 -6Z', '#272339', 4.2) +
      path('M131 -60Q148 -59 158 -40L164 -47L166 -24Q185 4 149 26L152 15Q131 31 111 29L124 13L116 14L139 -10L126 -8L137 -26L128 -26L135 -49Z', '#f3edff', 3.1) +
      path('M130 23L152 0L149 12Q164 -2 163 -13Q175 5 147 20L150 12Z', '#cbbde0', 0) +
      path('M79 -12L111 -42L108 -33L122 -44L108 -20L99 -23Z', '#635877', 0)
    );
  return '';
}

function drape(i, pose, attachments) {
  const back = [20, 21, 22, 24].includes(pose), folded = pose === 2 || (pose >= 10 && pose <= 12);
  const cloth = skirt(i, back);
  const plume = attachments ? attachment(i, 'tail', pose) : '';
  // Back poses lift the knees. Fold the hem toward the waist so that the
  // leading boot and the bent leg can still be read on a ladder. Index 2
  // is shared by sitting, curling up in bed and pulling up over a ledge.
  const long = ![3, 8, 10].includes(i);
  const sy = back ? (long ? 0.69 : 0.87) : folded ? (long ? 0.65 : 0.84) : 1;
  const sx = back ? 0.89 : folded ? 0.9 : 1;
  const hem = sy === 1 ? cloth : `<g transform="translate(0 -46) scale(${sx} ${sy}) translate(0 46)">${cloth}</g>`;
  if (!plume) return hem;
  return plume + hem;
}

function wings(back) {
  const ivory='#fff9ff', lilac='#d9ceef';
  const wing = path('M-22 -64Q-55 -101 -80 -79Q-102 -65 -132 -12Q-107 -19 -92 -40Q-100 -17 -78 -23Q-60 -34 -52 -47Q-48 -29 -32 -39Z', lilac, 3.4) +
    path('M-32 -68Q-62 -94 -79 -72L-124 -21Q-92 -43 -75 -62Q-66 -75 -50 -67Z',ivory,1.8) +
    path('M-77 -62Q-77 -50 -96 -36M-59 -65Q-58 -54 -71 -34M-44 -63L-54 -48','none',1.8).replace('stroke-width','stroke="#ab97c6" stroke-width') +
    at(-65,-75,.18,star(ivory));
  return back ? '<g transform="translate(0 -5) scale(.84 .84)">' + twins(wing) + '</g>' : at(0, 0, 1, twins(wing));
}

// Attachments use the same local origins as torso (wings) and belt (tail).
function attachment(i, kind, f = 0) {
  const back = [20, 21, 22, 24].includes(f);
  const folded = f === 2 || (f >= 10 && f <= 12);
  if (kind === 'wings') {
    if (i !== 0) return '';
    return folded ? '<g transform="translate(0 -23) scale(.60 .62)">' + wings(false) + '</g>' : wings(back);
  }
  if (kind === 'tail') {
    const plume = tail(i);
    if (!plume) return '';
    if (back) return at(-4, -6, .87, mirror(plume));
    return folded ? '<g transform="translate(2 -10) scale(.58 .68)">' + plume + '</g>' : plume;
  }
  throw Error('Unknown attachment ' + kind);
}

function bodice(i, back, folded, attachments) {
  const [c, t, l] = palette(i);
  let out = '';
  if (i === 0 && attachments)
    out += folded ? '<g transform="translate(0 -23) scale(.60 .62)">'+wings(false)+'</g>' : wings(back);
  const main = [white,'#fff2db',c,'#301e51',white,'#301a2e','#f0faff',white,'#fff6ed','#ecf6ff',white][i];
  out += path('M-47 -87Q-41 -109 -20 -113Q0 -107 20 -113Q41 -109 47 -87L34 -52L33 -26Q0 -19 -33 -26L-35 -51Z',main,3.5);
  if (back)
    return out + path('M-36 -97Q1 -74 36 -97Q21 -70 0 -68Q-21 -70 -36 -97Z',l,3);
  const bib = (tone)=>path('M-26 -100L0 -85L26 -100L18 -56H-18Z',tone,2.9);
  switch(i){
    case 0:
      return out + twins(path('M-39 -91L-25 -109L-17 -96L-25 -61L-34 -58Z','#eee9ff',2.1)) +
        path('M-20 -106Q-5 -96 27 -91L32 -80Q1 -87 -24 -96Z','#e6dcf5',2) +
        [-13,0,13,25].map((x,j)=>oval(x,-97+j*3,3.1,2.2,'#a98fc6',1.2)).join('');
    case 1:
      return out+twins(path('M-29 -63L-44 -95L-34 -104L-7 -91L-15 -69Z',white,2.4))+
        path('M-32 -79Q0 -68 32 -79L34 -57H-33Z','#432b32',2.4)+
        at(0,-87,.49,bow('#ff9b3a')) + at(0,-85,.23,star(gold));
    case 2:
      return out + bib(white) + twins(oval(-17,-76,7,8,white,1.8)) +
        at(0,-81,.43,bow('#213056')) + oval(0,-65,2.7,2.7,gold,0);
    case 3:
      return out + bib('#ffeff8') + twins(path('M-32 -97L7 -75L-19 -64L-39 -92Z','#633d98',2)) +
        at(0,-83,.46,star('#ffce6a'));
    case 4:
      return out+twins(path('M-5 -70L-36 -93L-25 -98L-10 -89Z','#dad7ed',2.1)) +
        path('M-25 -77H25L27 -57H-27Z','#2b2846',2.7) +
        at(0,-88,.66,bow('#413a52')) + at(0,-85,.29,star(white));
    case 5:
      return out + twins(path('M-37 -95Q-16 -99 0 -78L-23 -71L-28 -78L-39 -76Z','#442838',2.6) +
        path('M-36 -73L-29 -84L-8 -76L-23 -75L-29 -80Z',gold,1)) +
        at(0,-88,.55,bow('#a72c41')) + at(0,-84,.38,star('#ffdf80'));
    case 6:
      return out + twins(path('M-30 -105L-47 -93L-28 -56L-14 -56Z','#272747',3.1))+
        path('M-10 -92L-7 -64L0 -65L-6 -94Z','#96bee2',0);
    case 7:
      return out + twins(path('M-32 -104Q-14 -87 -22 -58L-35 -65Z','#4d4982',2.3) +
        oval(-14,-84,8,10,'#f1f1ff',1.9)) + at(0,-93,.46,bow('#272443'))+at(0,-92,.2,star(gold));
    case 8:
      return out + path('M-26 -102L0 -87L27 -101L0 -70Z',white,2.9) +
        path('M-7 -94H6L9 -65L-1 -58L-9 -68Z','#f9534a',2.2) + oval(0,-86,4,4,gold,1.5);
    case 9:
      return out + twins(path('M-8 -107L-36 -89L-25 -73L-3 -88Z',white,2.3)) +
        path('M-18 -79L-3 -72L17 -82L4 -65L-4 -65Z','#8d9bf0',2) + at(0,-87,.43,star(gold));
    case 10:
      return out + twins(path('M-34 -103L-48 -96L-51 -83L-39 -74L-27 -83L-26 -98Z','#ddd9ff',2.8) +
        path('M-46 -92L-36 -97L-30 -91L-40 -84Z','#6860d4',1.8)) +
        path('M-36 -87L-1 -74L34 -89L21 -74L0 -68Z','#44d2fa',1.8)+
        path('M-21 -102H22L1 -88Z','#5147de',2.2) + oval(-22,-76,8,8,'#8065f5',1.9) + oval(-22,-76,4,4,'#79ffff',0);
  }
  return out;
}

function neckline(i, back) {
  const [,t] = palette(i);
  // The original ONI neck is hidden by a longer chin. Extend it inside
  // the new jaw to keep the collar attached during the steepest head turn.
  const top = back ? -32 : -55;
  const stand = path(`M-14 ${top}H14L18 -14L25 -1Q0 17 -25 -1L-16 -18Z`, skin, 3.3);
  if (i === 6) {
    const end = back ? '' :
      path('M-20 -23Q-35 -41 -73 -10Q-97 11 -124 16L-114 36L-124 45C-70 40 -55 -11 -20 -2Z','#cc2a38',3.1) +
      path('M-24 -17Q-52 -35 -81 -1Q-55 -22 -34 -6Z','#f45c52',0);
    return stand + end +
      path('M-32 -26Q-4 -16 26 -27L40 -10L26 0L48 43L22 42L6 6Q-15 9 -40 -10Z','#e63939',3.5) +
      path('M-22 -15Q6 -3 30 -16M23 3L33 29','none',2.4);
  }
  if (back) return stand + path('M-26 -15L0 -8L26 -15L16 -3L0 7L-16 -3Z',i===5?navy:white,3.2);
  if (i === 0)
    return stand + path('M-18 -28L0 -18L18 -28L21 -14L1 -5L-21 -14Z','#faf7ff',2.6) +
      path('M-17 -23L0 -14L17 -23','none',1.9).replace('stroke-width','stroke="#a98fc6" stroke-width') +
      oval(1,-12,4.2,4.8,'#c6b5e9',1.6);
  if (i === 5)
    return stand + path('M-20 -26Q0 -20 20 -26L23 -12L8 -7L0 2L-8 -7L-23 -12Z','#301d33',3.1) +
      at(0,-8,.36,star(gold));
  if (i === 10)
    return stand + path('M-20 -29L21 -29L20 -19L-19 -19Z','#363154',2.8) +
      at(0,-14,.45,bow('#5137b8'))+oval(0,-14,4,4,t,1.5);
  const main = i===3 ? '#3d2765' : i===4 ? '#35354b' : white;
  return stand + path('M-19 -24L0 -13L19 -24L31 -10L16 3L0 -6L-14 2L-30 -10Z',main,2.9) +
    at(0,-6,(i === 4 || i === 7) ? .49 : .36,bow([2,4,7].includes(i)?navy:t)) +
    at(1,-5,.19,star(i===7||i===4?white:gold));
}

function outfit(i, kind, f, options = {}) {
  const [c, t, l] = palette(i);
  const back = [20, 21, 22, 24].includes(f);
  if (kind === 'belt') return drape(i, f, options.attachments !== false);
  if (kind === 'pelvis') return mantle(i, f) + path('M-31 -18L31 -18L32 10Q0 22 -32 10Z', i === 3 || i === 10 ? navy : c, 3);
  if (kind === 'neck') return neckline(i, f === 1);
  if (kind === 'torso') return bodice(i, back, f === 2 || (f >= 10 && f <= 12), options.attachments !== false);
  if (kind === 'arm_upper' || kind === 'arm_lower')
    return path('M34 12Q50 -2 66 12L71 83Q49 97 29 83Z', skin, 4);
  if (kind === 'arm_sleeve' || kind === 'arm_lower_sleeve') {
    if (i === 10) {
      if (kind === 'arm_sleeve') return (
        path('M27 12Q50 -5 73 12L83 31L76 83L61 95H39L23 82L17 32Z','#e9e6ff',5) +
        path('M24 20L40 9L59 9L77 22L70 39L30 39Z','#6561d9',4) +
        oval(50,24,13,13,'#373786',3) + oval(50,24,7,7,'#55e7ff',2) +
        path('M29 43L39 49L39 78L28 71ZM71 43L61 49L61 78L72 71Z','#63dfff',2.4) +
        path('M34 81Q50 71 66 81L61 93H39Z','#5147ad',3)
      );
      return path('M31 6Q50 -1 69 6L79 29L73 90H27L21 29Z','#ddd9ff',5) +
        path('M26 27L38 35V74L26 80ZM74 27L62 35V74L74 80Z','#5f55c8',3) +
        path('M39 18H61V72H39Z','#4c48a3',3) +
        path('M45 26H55V61H45Z','#55e7ff',2);
    }
    const puff = kind === 'arm_sleeve' && [1, 2, 5, 7, 8].includes(i);
    const color = i === 6 ? l : i === 1 ? white : c;
    return (
      path(
        puff ? 'M31 93L25 57Q-8 30 15 10Q47 -8 80 9Q110 25 78 57L69 93Z' : 'M12 91L23 12Q48 -5 77 12L88 91Z',
        color,
        6,
      ) +
      path('M15 70L85 70L85 91Q50 98 15 91Z', i === 2 ? white : l, 5) +
      path('M23 60H76', 'none', 3) +
      (kind === 'arm_sleeve' ? path('M24 19Q49 6 76 19','none',2.2).replace('stroke-width','stroke="'+t+'" stroke-width') : '')
    );
  }
  if (kind === 'cuff')
    return (
      path('M15 27Q50 18 85 27L88 65L69 77L50 69L31 77L12 68Z', i === 5 || i === 3 ? c : white, 6) +
      path('M17 44H82', 'none', 4).replace('stroke-width', 'stroke="' + t + '" stroke-width')
    );
  if (kind === 'leg' || kind === 'leg_skin') {
    const stockings = [0, 1, 2, 3, 7, 8, 9, 10].includes(i) ? white : '#393047';
    return (
      path('M27 10Q52 2 73 10L70 90Q47 99 30 90Z', i===5?'#3e2133':stockings, 6.5) +
      path('M28 47H72L71 56H29Z', i === 8 || i === 10 ? t : i===5?gold:'#c3afcd', 2.5)
    );
  }
  if (kind === 'foot') {
    const shoe = [white, '#71352b', navy, '#563fa2', navy, '#341f30', navy, navy, '#eb5961', navy, '#6750e8'][
      i
    ];
    return (
      path('M16 12H60L62 36Q87 44 79 77Q63 96 16 82Z', shoe, 7.2) +
      path('M15 72Q51 79 80 65L80 79Q60 94 15 84Z', i === 5 ? gold : white, 5.3) +
      ([0,3,5,7,9].includes(i) ?
        at(41,42,.46,star(i===0?'#cbb2df':gold)) :
        path('M20 26L58 42M57 26L21 43', 'none', 5).replace('stroke-width', 'stroke="' + t + '" stroke-width'))
    );
  }
  throw Error('Unknown garment ' + kind);
}
module.exports = { outfit, skirt, attachment };
