// Landmarks in the local plane of the front hair pin. Positive Y points
// down. The neutral standing pose puts this pin 286.3 units above the floor.
// Measurements use each idle reference cropped to the non-transparent area.
const shapes = [
  // Crown scale X/Y, offset, chin, pupil height, half-spacing, iris radii, lip, cheek radius, jaw taper.
  [0.714, 0.88, 28, 108, 74.5, 23.8, 8.1, 9.0, 95, 52, 0.696], // ChatGPT
  [0.706, 0.87, 29, 112, 80, 23, 8.7, 9.4, 99, 53, 0.63], // Claude
  [0.76, 0.91, 28, 120, 80, 29.2, 10.8, 12, 103, 62, 0.868], // DeepSeek
  [0.703, 0.88, 29, 113, 79, 25, 9.4, 10.2, 96, 55, 0.785], // Gemini
  [0.707, 0.875, 31, 111, 81, 23, 8.4, 9.6, 99, 52, 0.625], // GLM
  [0.697, 0.865, 28, 109, 75.5, 23.5, 8.8, 9.6, 96, 53, 0.73], // Grok
  [0.739, 0.91, 28, 115, 78, 25, 9.4, 10.4, 101, 55, 0.729], // 混元
  [0.703, 0.89, 29, 112, 78, 22.5, 8.5, 9.6, 99, 52.5, 0.69], // Kimi
  [0.732, 0.865, 29, 113, 74, 23.5, 8.2, 10.3, 97, 55, 0.755], // MiniMax
  [0.696, 0.87, 29, 113, 78, 23.7, 8.2, 8.9, 99, 53, 0.691], // 千问
  [0.731, 0.85, 30, 110, 69, 26.7, 9.8, 11.5, 93, 57, 0.79], // 豆包
];
function proportions(i) {
  const [sx, sy, y, chin, eye, half, irisW, irisH, lip, radius, jaw] = shapes[i];
  return { sx, sy, y, chin, eye, half, irisW, irisH, lip, radius, jaw };
}

// The eye and lip sockets are independent of the hair and of each other.
// Keep these offsets in the head's plane, before the per-pose rotation.
const eyeOrigin = 74.48;
const mouthOrigin = 91.6;
const hairOrigin = [6, -121];
module.exports = { proportions, eyeOrigin, mouthOrigin, hairOrigin };
