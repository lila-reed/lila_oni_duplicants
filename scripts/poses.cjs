// U60 symbol overrides are copied by physical order. KAnim motion frames
// use source numbers with holes, for example eye pose 29 occupies slot 28.
// Keep the numbers explicit so a gap cannot shift every following pose.
const seq = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const clothes = [0, 1, 2, 3, 4, 10, 11, 12, 20, 21, 22, 23, 24, 26];
const eyes = [...seq(0, 27), ...seq(29, 46)];
// The first 46 physical slots follow the game's order. The additional
// drawings compensate for non-uniform scale in the U60 face transforms.
// In order: chewing, breathing in bed, startled eyes, tears and three
// degrees of compression when a light sleeper sits up and lies down.
const eyeCorrections = [
  [8, 12.01],
  [8, 8.88],
  [2, 19.31],
  [22, 12.19],
  [4, 12],
  [4, 16.5],
  [4, 27.97],
];
const slots = {
  locks: [0, 2, 3],
  torso: [0, 1, 2, 3, 4, 5, 10, 11, 12, 20, 21, 22, 23, 24, 26],
  belt: clothes,
  zbelt: clothes,
  pelvis: clothes,
  hand_paint: [...seq(0, 3), ...seq(10, 16), ...seq(20, 24), ...seq(30, 37), ...seq(40, 63)],
  eyes: [...eyes, ...seq(47, 46 + eyeCorrections.length)],
  blink: eyes,
};
const poseNumber = (part, slot) => slots[part]?.[slot] ?? slot;
// Sampling density only affects the raster. All motion offsets stay in
// KAnim units when the transparent borders are cropped for packing.
const density = {
  eyes: 1.95,
  blink: 1.95,
  mouth: 1.85,
  meal: 2.5,
  profile_mouth: 1.85,
  belt: 1.05,
  zbelt: 1.05,
  torso: 1,
  neck: 1,
  locks: 1.07,
  headshape: 1.07,
  zraised: 1.07,
  hair: 1.18,
  zpin: 1.18,
  hat_hair: 0.84,
};
module.exports = { slots, poseNumber, density, eyeCorrections };
