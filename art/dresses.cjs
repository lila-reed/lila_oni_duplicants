// Silhouettes follow the Q references. The waist seam is near y=-50 and
// the soles are near y=62 in the neutral pose. z-order comes from KAnim.
const { at, path, oval, pair, mirror, bow, star } = require('./costumes.cjs');
const snow = '#fffdf7', gold = '#ffcf67', ink = '#222038', plum = '#352238';
const line = (d, c, w = 2.4) => '<path fill="none" d="' + d + '" stroke="' + c + '" stroke-width="' + w + '"/>';
const shine = (x, y, s, c = gold) => at(x, y, s, star(c));
const gem = (x, y, c, s = 1) => at(x, y, s, path('M0 -8L6 -1L0 8L-6 -1Z', c, 2.2));
const dot = (x, y, r, c = gold) => oval(x, y, r, r, c, 0);
function pleat(x, y, color, a = 0) {
  return at(x, y, 1, path('M-6 -12L8 -11L10 5Q4 10 -9 6Z', color, 2.4) + line('M0 -6L-2 5', '#54467366', 1.6), a);
}
function frill(n, dx, y, lift, c) {
  return Array.from({ length: 2*n+1 }, (_, j) => {
    const f = (j - n) / n;
    return pleat(f * dx, y - f*f*lift, c, -26*f);
  }).join('');
}
function sash(c, t = gold) {
  return path('M-36 -63Q0 -57 36 -63L39 -46Q0 -40 -39 -46Z', c, 3.3) +
    pair(dot(-25, -53, 2.6, t) + dot(-15, -52, 2.6, t));
}
function rosette(x, y, radius, c, t) {
  const petals = Array.from({length:6},(_,i)=>at(0,0,1,oval(0,-6,4.2,5.5,c,1.6),i*60)).join('');
  return at(x,y,radius/12,petals + oval(0,0,4,4,t,1.8));
}

function whiteDragon(back) {
  const light = '#f7f3ff', lavender = '#c0b2e2';
  // A fitted, high-slit qipao with narrow trailing panels.
  let out = pair(
    path('M-31 -56Q-39 -24 -56 4L-77 31Q-58 35 -46 25L-47 40Q-27 40 -18 19L-13 -47Z',light,3.2) +
    path('M-29 -44Q-40 -8 -65 25L-49 19L-44 30Q-29 11 -23 -26Z','#e3d7f1',2.1) +
    line('M-32 -36Q-42 -5 -65 23M-48 28Q-32 15 -26 -11','#a78fc5',2.1) +
    rosette(-49,15,7,snow,lavender)
  );
  out += path('M-30 -55Q-29 -19 -38 14L-29 26L-14 30L0 25L14 30L29 26L38 14Q29 -19 30 -55Z',snow,3.3);
  out += pair(path('M-24 -48Q-25 -9 -34 16L-25 22L-13 -15L-10 -48Z','#e8ddf5',1.9) +
    line('M-20 -43Q-21 -15 -29 15','#b49dce',2));
  out += line('M-8 -46L-12 19Q0 26 12 19L8 -46','#c0a6d5',2.1) +
    gem(0,10,light,.65) + sash('#e9dff5','#ad91c8');
  return out + (back ? at(0,-48,.58,bow(snow)) :
    line('M-24 -42Q-11 -31 1 -30L19 -43','#ab8fc1',2) +
    rosette(0,-48,8,snow,lavender) + dot(9,-36,2,lavender));

}

function amber(back) {
  const cocoa = '#412833', orange = '#ef7429';
  let out = frill(6, 84, 42, 16, '#f9ddc4') +
    path('M-35 -58C-42 -23 -76 -5 -94 23Q0 64 94 23Q76 -6 35 -58Z', '#fff0d9', 3.6);
  out += pair(path('M-13 -46L-32 38L-21 38L-8 0Z', '#e6bba0', 0) +
    path('M-36 -54Q-48 -30 -87 3L-94 22L-55 33L-19 -48Z', cocoa, 3) +
    path('M-38 -43L-77 -8L-68 -7L-89 8L-57 20L-30 -31Z', '#633739', 2.7) +
    line('M-27 -35L-53 31M-65 20L-85 15', orange, 3) + shine(-72, 8, .25, gold));
  out += line('M-46 27Q0 42 46 27', '#d47637');
  for(let j=-3;j<=3;j++)out+=at(j*12,24-j*j*.52,.68,rosette(0,0,6,'#ffb463',snow));
  out += sash(cocoa);
  return back ? out + at(0,-46,.9,bow(orange)) : out +
    pair(path('M-28 -47L-54 -23L-42 -24L-44 -7L-20 -33Z', orange,2.6) +
      at(-31,-33,.45,bow('#fff3e1'),-29)) + rosette(0,-50,10,orange,gold);
}

function whale(back) {
  const blue = '#18254f';
  let out = frill(7, 78, 34, 18, '#fffefb') +
    path('M-33 -57Q-54 -16 -89 9Q-7 49 89 9Q53 -15 33 -57Z', blue, 3.5);
  out += line('M-84 7Q0 43 84 7', '#447cc6', 3.2) +
    pair(at(-64,1,.31,bow(gold),-15) + shine(-45, 12, .16));
  if (!back) {
    out += path('M-29 -45L29 -45Q35 -20 55 2Q50 15 39 12Q32 22 20 18Q10 27 0 23Q-9 27 -19 19Q-31 23 -38 13Q-49 16 -54 3Q-33 -25 -29 -45Z',snow,2.9) +
      path('M-23 -42H23Q30 -21 42 1Q28 15 0 13Q-28 15 -42 1Q-29 -21 -23 -42Z','#eef5ff',1.8) +
      line('M-46 4Q0 29 46 4','#b6cbe6',1.7) +
      path('M-14 -10Q-10 -23 4 -17L14 -12L22 -20Q24 -12 19 -8Q13 1 0 -1Q-10 -1 -14 -10Z','#255cb1',0) +
      dot(-7,-10,2,snow) + dot(-15,-20,2,'#3e99fa') +
      pair(path('M-28 -49L-34 -32L-27 -30L-21 -47Z',snow,1.8));
  }
  return out + sash(blue) + (back ? at(0,-45,.73,bow(snow)) : pair(dot(-24,-46,2.2)));
}

function starCat(back) {
  let out = pair(path('M-25 -54L-49 -43Q-59 -9 -88 23L-69 17L-74 32Q-48 18 -31 7L-8 -42Z','#3b296c',3.2) +
    path('M-45 -39L-53 5L-63 -1L-79 23Q-68 -1 -70 -18Z','#825cdc',2.5) +
    line('M-48 -28L-66 22',gold,2) + shine(-71,23,.23));
  out += path('M-31 -52L-42 -18L-35 -9L-10 -6L0 -20L10 -6L35 -9L42 -18L31 -52Z','#493780',3.1) +
    pair(path('M-25 -46L-33 -19L-13 -15L-4 -27L-6 -48Z','#7461ce',2.2) +
      line('M-32 -18L-14 -14',gold,2));
  return out + sash('#2f234c') + (back ? at(0,-44,.57,bow('#b879ff')) :
    path('M-27 -47L0 -34L27 -47L12 -22H-12Z','#503d91',2.8) + shine(0,-34,.34) + gem(0,-15,'#af5cf7',.55));
}

function midnight(back, reversedZ) {
  let out = frill(6, 86, 41, 17, '#564963') +
    path('M-35 -57Q-65 -14 -98 17Q0 65 98 17Q62 -12 35 -57Z','#232034',3.6) +
    pair(path('M-23 -45L-78 21L-61 26L-15 -27Z','#483e55',2.4) + line('M-87 17L-31 -39','#968cb0',2));
  if(!back) out +=
    path('M-21 -52Q-41 -28 -65 23Q-12 40 37 31L18 -49Z',snow,3.1) +
    pair(line('M-17 -37L-31 26','#b8b1c7',2.5) + shine(-21,13,.19,ink)) +
    path('M-4 -40L13 -42L19 37L1 38Z','#2b243f',2.5) + line('M7 -21L11 30','#89859c',1.8) +
    path('M31 -52L58 -18L40 -9L20 -26Z','#dedcee',2.2);
  out += sash('#272236','#c5c3d6');
  return out + (back ? at(0,-46,.87,bow(snow)) :
    at(7,-47,1,path('M-11 -10H11V10H-11Z',ink,2.6)+line(reversedZ ? 'M5 -5H-5L5 5H-5' : 'M-5 -5H5L-5 5H5',snow,2.3)));
}

function empress(back) {
  const wine = '#8d1b39', red = '#c32b43', shadow = '#241827', black = '#352132';
  const train =
    path('M-35 -59Q-65 -27 -91 -17Q-100 0 -116 15L-109 16L-117 32L-107 31L-99 46L-89 41L-72 48L-60 42L-49 45L-30 37L-38 -28Z', shadow, 3.7) +
    path('M-43 -37L-100 -5L-95 6L-113 20L-86 17L-93 31L-73 28L-68 39L-43 34L-33 24Z', wine, 2.6) +
    path('M-37 -44L-76 -21L-64 -12L-95 4L-74 1L-85 12L-57 6L-56 20L-34 5Z', red, 2.4) +
    line('M-99 35L-88 25M-75 42L-72 31M-58 38L-61 24', '#71455a', 3.2);
  let out = pair(train);
  if (back) {
    out += path('M-32 -53L-73 20Q0 60 73 20L32 -53Z', wine, 3.2) +
      pair(path('M-12 -42L-47 23L-31 28L-6 15Z', '#551831', 2));
  } else {
    out += path('M-33 -60L-57 0L-38 -2L-29 6L-19 1L-8 8L1 2L14 7L29 1L40 5L55 -3L31 -60Z', wine,3.2) +
      pair(path('M-19 -49L-32 0L-16 2L-7 -32Z', red,1.9));
  }
  out += pair(
    path('M-34 -62Q-49 -46 -72 -32L-95 -18L-88 -11L-110 6L-87 7L-84 17Q-49 19 -25 -7L-4 -41L-4 -54Z', black,3.4) +
    path('M-31 -51L-20 -28L-49 -13L-76 1L-56 -17L-72 -18Z','#4d3043',2.5) +
    line('M-9 -41Q-35 10 -89 11L-87 4L-102 2M-32 -53L-69 -31L-55 -24','#e9b558',2.6) +
    line('M-19 -48Q-61 -24 -77 -30',gold,2.1) + shine(-53,-28,.27) + gem(-70,-7,gold,.79)
  );
  out += sash(shadow);
  if (back) return out + at(0,-46,.82,bow(wine));
  return out + pair(
    line('M-6 -54Q-24 -31 -46 -46Q-38 -24 -18 -33',gold,2.1) +
    dot(-34,-36,2.7) + dot(-21,-39,2.1)
  ) + at(0,-51,1,oval(0,0,12,12,gold,2.4)+oval(0,0,8,8,plum,1.8)+gem(0,0,'#ffbe49',.79));
}

function scarf(back) {
  let out = path('M-34 -60Q-45 -15 -77 29Q-27 53 8 46Q48 48 77 28Q48 -24 34 -53Z',snow,3.1) +
    pair(path('M-23 -45L-44 37L-30 42L-12 -42Z','#d7e7fa',0) +
      path('M-33 -62Q-45 -29 -69 -18Q-108 3 -98 19Q-92 36 -54 42L-25 -42Z','#26253d',3.4) +
      line('M-29 -43L-58 37Q-94 30 -94 14M-44 -27Q-54 -10 -79 2','#e5f8ff',4) +
      line('M-15 -22L-18 30','#c7d6e5',2.6));
  out += line('M-56 35Q0 47 56 35','#c8dbe9',2.8)+sash('#dfecf1','#fa5249');
  if(back)return out + at(0,-49,.67,bow('#da3840'));
  const mascot = oval(0,0,10,13,ink,2.3) + oval(0,3,7,8,snow,0) +
    oval(-3,-4,2.2,3,snow,0) + oval(3,-4,2.2,3,snow,0) +
    oval(0,-1,4,1.8,gold,0) + line('M-9 3H9','#e53942',3.2) + pair(oval(-5,12,4,2,gold,1.4));
  return out + at(-12,-35,1,path('M-9 -11H9V14H-9Z','#362837',2.7)+line('M-5 -6H5M-5 -1H5M-5 4H5M-5 9H5',gold,1.4),8) +
    at(8,-35,1,mascot)+line('M25 -46L30 -9','#69acea',3)+gem(29,-31,'#75d3ff');
}

function music(back) {
  const navy = '#29274c';
  let out = frill(5,76,35,14,'#cfc6ef') +
    path('M-35 -61L-87 18Q0 52 85 18L34 -59Z',navy,3.3) +
    path('M-28 -51Q-43 -10 -61 8Q5 26 57 22Q35 -13 29 -53Z',snow,2.5);
  out += pair(
    path('M-37 -56Q-56 -26 -89 -5L-83 6L-94 26L-52 45L-30 0L-7 -54Z', navy,3.5) +
    path('M-39 -32L-72 16L-55 29L-49 3L-58 14Z','#4a4979',0) +
    line('M-12 -44L-50 40M-28 -41L-76 29','#7d79a7',2.5) +
    shine(-64,8,.24,'#ffe7a6')+shine(-52,-10,.18,snow)+dot(-51,17,2.2,snow)
  );
  if(!back)out +=
    path('M-8 -51L17 -46L53 35Q27 16 -29 10Z',snow,2.8) +
    line('M9 -27L20 16M-1 -26L2 10','#c7bde2',2.6) +
    path('M29 -42L48 1L54 -8L65 -6L39 -49Z','#16172f',2.4) +
    at(-39,-13,1,line('M0 3V-11L11 -15V0','#ffdf94',2.5) + oval(-4,3,5,3,gold,1.3) + oval(7,0,5,3,gold,1.3),-14);
  return out + sash(navy) + at(0,-47,back ? .9 : .48,bow('#48446f')) + gem(0,-47,gold,.73);
}

function plaid(back) {
  let out=path('M-35 -59Q-45 -26 -78 12Q-1 35 77 12Q42 -27 35 -59Z','#bc8761',3.5);
  out+=pair(
    line('M-10 -39L-14 20M-24 -42L-43 16M-31 -44L-65 13M0 -8Q39 -7 57 -14M0 11Q43 9 69 5','#ffecc6',3.8) +
    line('M-15 -39L-23 18M-31 -32L-48 16M0 -22Q40 -23 47 -27M0 3Q38 4 66 -2','#965647',1.9) +
    path('M-32 -54L-73 -27L-58 -22L-83 -1L-53 -7L-30 -40Z','#fff5e9',2.5)
  );
  out+=line('M-73 8Q0 30 73 8','#ec5152',3)+sash('#6c433a');
  if(back)return out + at(0,-47,.77,bow('#f06055'));
  return out+path('M24 -54L45 -53L70 22L56 19L50 26Z','#ee4b51',2.7)+
    line('M33 -44L56 18',snow,2)+
    at(-48,-14,1,path('M-25 -18H23L20 20H-22Z','#fff4dc',3.3) + line('M-12 -18Q-8 -43 9 -18','#b64840',3.5)+
      line('M-17 -8H17M-13 -3H10','#d54e50',2.3) + dot(0,7,6,'#f67358'),12) +
    at(-4,-51,1,path('M-13 -11H13V15H-13Z',snow,2.6)+path('M-8 -7H8V3H-8Z','#ee5254',1.5));
}

function constellation(back) {
  let out = frill(5,75,44,13,'#b9c6ff') +
    path('M-36 -58Q-51 -14 -88 24Q0 65 88 24Q46 -23 36 -58Z','#8696ea',3.7);
  out += pair(path('M-32 -48Q-63 -26 -95 -2L-89 16L-96 29L-56 40L-11 -47Z','#383c7b',3.2) +
    line('M-20 -41L-60 36L-88 27M-29 -43L-82 21','#ffdc87',2.5) +
    shine(-64,4,.28,'#ffdd97') + gem(-75,22,'#81a2ff',.69));
  if(!back)out += path('M-19 -52L30 -50L6 39Q-25 39 -48 32Z',snow,2.9) +
    line('M15 -42L-4 38M-6 -35L-28 36','#d8daf7',2.8) +
    line('M-15 -44Q9 -28 -1 -10Q-34 1 -27 25','#d5ad5c',2.1) +
    gem(-5,-13,gold,.74)+shine(-25,8,.25,gold)+
    at(67,4,1,oval(0,0,18,18,snow,2.6)+oval(0,0,12,12,'#4961b5',2.4)+shine(0,0,.36,gold)+
      line('M0 18V32',gold,3)+gem(0,33,'#6273d8',.8));
  return out + sash('#3e4e98') + at(0,-49,.57,bow('#6381dc')) + gem(0,-48,gold);
}

function streamer(back) {
  // Loose jacket tails sweep out from under the short, overlapping pleats.
  let out = path('M-26 -55C-60 -51 -93 -6 -90 35Q-86 19 -53 9Q-29 -1 -26 -55Z','#76defb',2.8) +
    path('M-30 -44Q-63 -17 -69 27Q-35 13 -27 -11Z','#608deb',2.3) +
    path('M27 -52C42 -54 91 -15 89 32C75 11 41 22 27 -52Z','#9b81f3',2.8) +
    path('M50 -28Q85 -6 87 25Q82 15 58 7Z','#d2bcff',0) +
    line('M-43 -32Q-76 -7 -85 20M50 -27Q68 -10 76 5','#eefaff',2.5) +
    oval(70,4,6,6,'#624ed5',0) + dot(71,5,4,'#45e6ff') + dot(70,4,2.5,snow);
  out += path('M-35 -54Q-45 -27 -59 -11Q-37 -1 -20 -3Q-5 5 14 -2Q37 -1 58 -11Q41 -30 37 -54Z','#c2c3fa',2.9);
  for (const x of [-2,-1,0,1,2]) {
    out += at(x*17,-23,1,
      path('M-7 -27Q-6 -4 -12 18Q-3 23 12 19Q7 -9 7 -27Z',snow,1.9) +
      path('M-6 -16L-9 17Q0 22 9 18Q-7 18 -6 -16Z','#c9ddfd',0) +
      line('M-9 15Q-3 18 10 15','#73dfff',1.7), -x*10);
  }
  out += path('M-33 -59Q-41 -41 -58 -20Q-12 -28 16 -53Z','#fdfaff',2.1) +
    line('M-46 -26Q-21 -32 4 -50','#56d8ff',2.4) +
    path('M-36 -62Q0 -56 36 -62L38 -51Q5 -45 -38 -51Z','#544cca',2.6) +
    path('M-16 -60Q-11 -58 -5 -59L-5 -50H-16Z',gold,1.2);
  if (!back) out += at(18,-28,1,
    path('M-2 -22Q-6 -12 -2 -4M2 -22Q6 -12 3 -4','none',2) +
    path('M-4 7L1 30Q4 32 9 29L4 5Z','#6179ed',1.7) +
    path('M-10 -10Q-9 -15 9 -12Q13 -10 11 12Q7 16 -9 14Q-13 11 -10 -10Z',ink,2.1) +
    path('M-7 -8Q0 -10 7 -8V3H-7Z','#59c1fc',1.6) + dot(1,9,2,snow),-11);
  return out;
}

const cuts = [whiteDragon, amber, whale, starCat, midnight, empress, scarf, music, plaid, constellation, streamer];
function skirt(i, back, reversedZ = false) {
  // The standing hip pin slopes down about nine degrees at rest.
  return '<g transform="skewY(' + (back ? 0 : -3) + ')">' + cuts[i](back, reversedZ) + '</g>';
}
module.exports = { skirt };
