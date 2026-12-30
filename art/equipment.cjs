// Equipment status marks remain identifiable when their colors are muted.
// All three marks occupy the same 64-unit viewBox in the animation atlas.
const { path, oval, at, pair } = require('./costumes.cjs');
const ink = '#1b1831';
const white = '#fffdf4';
function badge(frame) {
  const color = ['#68efff', '#ff9363', '#ffe05c'][frame];
  const base = oval(0, 0, 29, 29, white, 3.6) + oval(0, 0, 24.5, 24.5, color, 2.1);
  if (frame === 0)
    return base + path('M-5 -19H5V-14H-5Z', ink, 1.8) +
      path('M-10 -6Q-10 -13 -3 -13H3Q10 -13 10 -6V13Q10 17 6 17H-6Q-10 17 -10 13Z', white, 3.2) +
      path('M-10 -3H10V6H-10Z', ink, 1) + oval(0, 1.4, 2.8, 2.8, color, 0);
  if (frame === 1)
    return base + pair(path('M-14 -6L-5 -11V6L-10 11L-17 6Z', ink, 1.8) +
      path('M-13 9L-8 11L-11 16Z', white, 1.1)) +
      path('M-7 7V-6Q-7 -14 0 -20Q7 -14 7 -6V7Z', white, 2.5) +
      oval(0, -6, 3.6, 3.6, ink, 1) + path('M-4 10H4L0 20Z', ink, 1.2);
  if (frame === 2)
    return base + oval(0, 0, 4.3, 4.3, ink, 1) +
      [0, 120, 240].map(r => at(0, 0, 1, path('M-3.7 6.4L-10 17.3Q0 23 10 17.3L3.7 6.4Q0 8.4 -3.7 6.4Z', ink, 1), r)).join('');
  throw new Error('Unexpected suit frame ' + frame);
}
module.exports = { badge };
