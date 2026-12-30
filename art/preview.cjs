const { at } = require('./costumes.cjs');
const { proportions, mouthOrigin } = require('./proportions.cjs');
const { head, eyes, mouth, glove } = require('./faces.cjs');
const { outfit } = require('./outfits.cjs');
const box = (x, y, w, h, part) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + w / 100 + ' ' + h / 100 + ')">' + part + '</g>';
const { hair, locks } = require('./hair.cjs');
function bust(i) {
  return (
    locks(i, 0) +
    head(i, 0) +
    at(7.5, proportions(i).eye, 1, eyes(i, 0)) +
    at(7.4, mouthOrigin, 1, mouth(i, 0)) +
    hair(i, 0)
  );
}
function model(i) {
  const sleeve = at(
    -32,
    132,
    1,
    box(-20, -5, 40, 70, outfit(i, 'arm_sleeve', 0)) +
      box(-19, 42, 38, 44, outfit(i, 'arm_lower_sleeve', 0)) +
      box(-22, 52, 44, 42, outfit(i, 'cuff', 0)) +
      at(0, 88, 0.76, glove(15)),
    24,
  );
  const leg = box(-39, 210, 36, 68, outfit(i, 'leg', 0)) + box(-43, 253, 45, 39, outfit(i, 'foot', 0));
  return (
    at(0, 218, 1, outfit(i, 'pelvis', 0)) +
    leg +
    '<g transform="translate(47 0)">' +
    leg +
    '</g>' +
    at(0, 218, 1, outfit(i, 'torso', 0) + outfit(i, 'belt', 0)) +
    at(0, 132, 1, outfit(i, 'neck', 0)) +
    bust(i) +
    sleeve +
    '<g transform="scale(-1 1)">' +
    sleeve +
    '</g>'
  );
}
module.exports = { bust, model };
