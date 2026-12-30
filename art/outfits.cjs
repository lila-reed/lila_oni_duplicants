const { crew, at, oval, path, star, bow, mirror } = require('./costumes.cjs');
const { skin } = require('./faces.cjs');
const { mantle } = require('./hair.cjs');
const white = '#fffaf3',
  gold = '#ffc754',
  navy = '#212040';
const twins = (p) => p + mirror(p);
const isRear = pose => [20, 21, 22, 24].includes(pose);
const isFolded = pose => pose === 2 || (pose >= 10 && pose <= 12);
function palette(i) {
  const [, , , , top, trim, panel] = crew[i];
  return ['#' + top, '#' + trim, '#' + panel];
}
const { skirt } = require('./dresses.cjs');

// Keep tails at the waist. Tying them to hair would swing them past the
// hands every time a dupe looks up. They travel with the belt and come
// off with the outfit, including when the game equips a suit.
function tailDrawing(i) {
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

function drape(i, pose, attachments, reversedZ) {
  const back = isRear(pose), folded = isFolded(pose);
  const cloth = skirt(i, back, reversedZ);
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
  // Lift the tips clear of the forearms while keeping the roots under the hair.
  const spread = twins('<g transform="translate(-22 -64) rotate(6) scale(1.1 1) translate(22 64)">' + wing + '</g>');
  return back ? at(0, -5, .84, spread) : spread;
}

// Attachments use the same local origins as torso (wings) and belt (tail).
function attachment(i, kind, f = 0) {
  const back = isRear(f);
  const folded = isFolded(f);
  if (kind === 'wings') {
    if (i !== 0) return '';
    return folded ? '<g transform="translate(0 -23) scale(.60 .62)">' + wings(false) + '</g>' : wings(back);
  }
  if (kind === 'tail') {
    const drawing = tailDrawing(i);
    if (!drawing) return '';
    // Author the packed symbol pointing behind the right-facing rig.
    // Turning the whole duplicant mirrors it together with the body.
    const plume = mirror(drawing);
    if (back) return at(-4, -6, .87, plume);
    return folded ? '<g transform="translate(2 -10) scale(.58 .68)">' + plume + '</g>' : plume;
  }
  throw Error('Unknown attachment ' + kind);
}

function bodice(i, pose, attachments) {
  const back = isRear(pose);
  const [c, t, l] = palette(i);
  let out = attachments ? attachment(i, 'wings', pose) : '';
  if (i === 10) {
    // The collar and bare shoulders stay with the body. The jacket slips
    // below the shoulder joint and its folded sleeves follow the arms.
    return out + path('M-40 -78C-43 -95 -36 -111 -18 -111Q0 -108 18 -111C36 -111 43 -95 40 -78Q35 -69 31 -60H-31Z',skin,3) +
      path('M-19 -110Q0 -100 19 -110Q21 -86 33 -78Q34 -61 31 -43Q0 -36 -31 -43Q-34 -61 -33 -78Q-21 -86 -19 -110Z','#fffcfa',2.8) +
      path('M-32 -78Q-23 -62 28 -63Q-5 -49 -32 -60Z','#e2ddff',0) +
      path('M-32 -67Q0 -58 32 -66L31 -59Q1 -52 -31 -59Z','#5b50c8',1.7) +
      (back ? '' : oval(-18,-81,9,9,'#8062eb',1.5) + oval(-17,-79,7,6,'#54dcff',0) +
        oval(-18,-81,4.9,4.9,white,0) + path('M17 -97Q22 -88 19 -78','none',2) +
        at(18,-76,1,path('M-7 -9Q1 -11 7 -9V9Q0 11 -7 9Z',white,1.6) +
          oval(0,-2,3.7,3.7,'#8573ff',0) + oval(0,-2,2,2,'#88faff',0) + path('M-3 5H3','none',1.3),-5));
  }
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
        at(0,-88,.55,bow('#88263e'));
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
      // Dark inlay with a warm gold bevel like the X on Grok's axe.
      at(0,-7,1,path('M-14 -11H-5L0 -5L5 -12H14L4 0L14 11H5L0 5L-5 12H-14L-4 0Z','#ffcc74',2) +
        path('M-9 -9L9 9M9 -10L-9 10','none',2.1));
  if (i === 10)
    return path('M-13 -55H13L15 -20Q5 -6 -9 -9L-16 -18Z',skin,2.5) +
      path('M-18 -27Q0 -21 18 -27L19 -20Q0 -13 -19 -20Z','#5147a3',2.3) +
      twins(path('M-2 -19Q-20 -24 -18 -4Q-9 -8 0 -15Z','#5549d7',2.1) +
        path('M-5 -17Q-10 -18 -14 -13Q-9 -15 -5 -14Z','#9ebfff',0)) +
      oval(0,-16,4,4,t,1.6);
  const main = i===3 ? '#3d2765' : i===4 ? '#35354b' : white;
  return stand + path('M-19 -24L0 -13L19 -24L31 -10L16 3L0 -6L-14 2L-30 -10Z',main,2.9) +
    at(0,-6,(i === 4 || i === 7) ? .49 : .36,bow([2,4,7].includes(i)?navy:t)) +
    at(1,-5,.19,star(i===7||i===4?white:gold));
}

function outfit(i, kind, f, options = {}) {
  const [c, t, l] = palette(i);
  if (kind === 'belt') return drape(i, f, options.attachments !== false, options.reversedZ);
  if (kind === 'pelvis' && i === 10) return path('M-31 -24Q0 -16 31 -24L33 -6Q22 3 0 -1Q-24 3 -33 -6Z','#a7abe8',2.1);
  if (kind === 'pelvis') return mantle(i, f) + path('M-31 -18L31 -18L32 10Q0 22 -32 10Z', i === 3 ? navy : c, 3);
  if (kind === 'neck') return neckline(i, f === 1);
  if (kind === 'torso') return bodice(i, f, options.attachments !== false);
  if (kind === 'arm_upper' || kind === 'arm_lower')
    return path('M34 12Q50 -2 66 12L71 83Q49 97 29 83Z', skin, 4);
  if (kind === 'arm_sleeve' || kind === 'arm_lower_sleeve') {
    if (i === 10) {
      if (kind === 'arm_sleeve')
        // Leave the contour open where the skin meets the shoulder.
        return path('M25 50C21 23 23 4 49 3C75 2 79 18 75 46L69 66H28Z',skin,0) +
          path('M25 50Q21 21 30 12M72 12Q80 22 75 46','none',4.4) +
          path('M26 30Q38 42 74 34L72 50Q40 58 28 48Z','#f4c6c4',0) +
          path('M17 37Q44 47 79 31Q97 43 86 57C98 75 82 94 66 94Q26 100 14 80Q5 67 15 54Q8 48 17 37Z','#fffaff',4.2) +
          path('M22 56Q26 77 67 73Q52 86 32 81Q53 94 72 87Q30 106 18 77Q13 69 22 56Z','#d3cafa',0) +
          path('M18 32Q40 40 80 28Q89 30 84 39Q56 49 16 42Q10 36 18 32Z','#8462e4',3.4) +
          path('M14 55Q52 64 86 50Q95 52 90 62Q48 75 12 65Q7 56 14 55Z','#43d5fb',2.2) +
          path('M27 60Q52 62 72 57Q62 63 27 63Z','#bcffff',0);
      return path('M14 40Q18 7 50 7Q83 6 85 40Q99 66 75 88Q43 102 18 82Q4 65 14 40Z','#fffaff',0) +
        path('M11 47Q9 57 39 70Q60 79 84 67Q76 94 38 91Q6 86 11 47Z','#d8d2fa',0) +
        path('M29 13Q8 23 11 60Q9 73 28 88M70 13Q90 21 86 39Q96 63 78 84','none',4) +
        path('M17 27Q26 43 57 40Q33 51 17 34Z','#c5b9ef',0);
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
  if (i === 10 && kind === 'cuff')
    return path('M13 33Q50 24 86 33Q96 48 86 70Q62 83 13 71Q5 55 13 33Z','#fffbff',4.5) +
      path('M12 53Q37 69 87 54L85 68Q50 81 14 68Z','#c8c2f1',0) +
      path('M20 48Q32 40 51 43Q35 46 20 48Z','#e2d9fa',0);
  if (kind === 'cuff')
    return (
      path('M15 27Q50 18 85 27L88 65L69 77L50 69L31 77L12 68Z', i === 5 || i === 3 ? c : white, 6) +
      path('M17 44H82', 'none', 4).replace('stroke-width', 'stroke="' + t + '" stroke-width')
    );
  if (kind === 'leg' || kind === 'leg_skin') {
    if (i === 10)
      return path('M26 12Q50 0 74 12Q82 25 69 83Q45 90 31 83Q20 40 26 12Z',skin,5.2) +
        path('M27 48Q49 55 73 48Q75 74 70 91Q51 97 30 91Q24 70 27 48Z','#faf9ff',4.5) +
        path('M26 49Q52 55 74 49L73 58Q50 64 27 58Z','#6edeff',2.2) +
        path('M30 68Q37 86 69 81L68 89Q50 94 32 89Z','#d7d0fb',0);
    const stockings = [0, 1, 2, 3, 7, 8, 9].includes(i) ? white : '#393047';
    return (
      path('M27 10Q52 2 73 10L70 90Q47 99 30 90Z', i===5?'#3e2133':stockings, 6.5) +
      path('M28 47H72L71 56H29Z', i === 8 ? t : i===5?gold:'#c3afcd', 2.5)
    );
  }
  if (kind === 'foot') {
    if (i === 10)
      return path('M12 22Q13 6 33 10Q57 5 62 23Q61 37 74 43Q95 54 84 76Q68 94 13 82Q5 69 12 56Z','#fffaff',5.7) +
        path('M14 40Q24 58 42 45Q46 63 25 68L12 64Z','#6baaff',2.8) +
        path('M13 24Q37 29 60 19Q69 23 65 35Q40 46 11 39Z','#856aea',3.7) +
        path('M10 67Q33 76 49 66Q67 56 85 69L84 79Q55 96 11 81Z','#6452c6',4.3) +
        path('M43 45Q52 45 68 40M48 55Q58 54 73 49','none',3.2).replace('stroke-width','stroke="#6257ab" stroke-width');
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
