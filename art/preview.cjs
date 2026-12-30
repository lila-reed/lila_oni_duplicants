const { svg, at, hair, crew } = require('./costumes.cjs');
const { head, eyes, mouth, glove } = require('./faces.cjs');
const { outfit } = require('./outfits.cjs');
const box = (x, y, w, h, part) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + w / 100 + ' ' + h / 100 + ')">' + part + '</g>';
function bust(i) {
  return (
    at(-3, 48, 1, head(i, 0)) +
    at(9, 56, 1, eyes(i, 0)) +
    at(14, 94, 1, mouth([0, 2, 5, 8, 10].includes(i) ? 8 : 22)) +
    hair(i, 0)
  );
}
function model(i) {
  const sleeve = at(
    -42,
    143,
    1,
    box(-23, -6, 46, 78, outfit(i, 'arm_sleeve', 0)) +
      box(-22, 53, 44, 42, outfit(i, 'cuff', 0)) +
      at(0, 97, 0.9, glove(15)),
    22,
  );
  const leg = box(-39, 211, 36, 71, outfit(i, 'leg', 0)) + box(-43, 260, 45, 39, outfit(i, 'foot', 0));
  return (
    leg +
    '<g transform="translate(47 0)">' +
    leg +
    '</g>' +
    sleeve +
    at(0, 218, 1, outfit(i, 'torso', 0) + outfit(i, 'belt', 0)) +
    at(0, 132, 1, outfit(i, 'neck', 0)) +
    '<g transform="scale(-1 1)">' +
    sleeve +
    '</g>' +
    bust(i)
  );
}
module.exports = { bust, model };
