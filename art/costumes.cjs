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
module.exports = { crew, pair, svg, at, oval, path, star, bow, mirror };
