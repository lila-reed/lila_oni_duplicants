const fs = require('node:fs');
const hash = (s) => [...s].reduce((v, c) => (Math.imul(v, 65599) + c.charCodeAt(0)) | 0, 0);

// A large empty border helps authoring but wastes texture space. Trim only
// fully transparent rows and columns, retaining a gutter for GPU filtering.
// Record the crop as a change of the KAnim rectangle, not a new pivot.
function inkBounds(rgba, width, height) {
  let left = width,
    top = height,
    right = 0,
    bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0, p = 4 * y * width + 3; x < width; x++, p += 4) {
      if (rgba[p] === 0) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  if (right <= left || bottom <= top) throw Error('empty atlas drawing');
  left = Math.max(0, left - 3);
  top = Math.max(0, top - 3);
  return { left, top, width: Math.min(width, right + 3) - left, height: Math.min(height, bottom + 3) - top };
}

function frameBox([x, y, w, h], { width, height }, crop) {
  const sx = w / width,
    sy = h / height;
  return {
    x: x + (crop.left + 0.5 * (crop.width - width)) * sx,
    y: y + (crop.top + 0.5 * (crop.height - height)) * sy,
    w: crop.width * sx,
    h: crop.height * sy,
  };
}

// Kanimal packs each distinct illustration once. The BILD table then maps
// all U60 pose indices to the packed UVs, with pivots in game units rather
// than in raster pixels. FaceGraph indexes contiguous frames directly.
function expandBuild(file, symbols) {
  const src = fs.readFileSync(file),
    n = src.readInt32LE(8);
  if (src.toString('ascii', 0, 4) !== 'BILD' || src.readInt32LE(4) !== 10 || n !== symbols.size)
    throw Error('unexpected KAnim structure');
  let p = 20 + src.readInt32LE(16),
    count = 0;
  const result = [src.subarray(0, p)];
  for (let j = 0; j < n; j++) {
    const header = Buffer.from(src.subarray(p, p + 20)),
      key = header.readInt32LE(0),
      variants = header.readInt32LE(16);
    const frames = symbols.get(key);
    if (!frames) throw Error('Unrecognized symbol ' + key);
    header.writeInt32LE(frames.length, 16);
    result.push(header);
    p += 20;
    for (const [idx, { index, x, y, w, h }] of frames.entries()) {
      const pos = p + 44 * index;
      if (index >= variants || src.readInt32LE(pos) !== index)
        throw Error('Missing illustration ' + key + '/' + index);
      const frame = Buffer.from(src.subarray(pos, pos + 44));
      frame.writeInt32LE(idx, 0);
      [x, y, w, h].forEach((v, j) => frame.writeFloatLE(v, 12 + 4 * j));
      result.push(frame);
      count++;
    }
    p += variants * 44;
  }
  result.push(src.subarray(p));
  console.log('Packed', src.readInt32LE(12), 'drawings in', n, 'symbols for', count, 'KAnim frames');
  result[0].writeInt32LE(count, 12);
  fs.writeFileSync(file, Buffer.concat(result));
}
module.exports = { hash, expandBuild, inkBounds, frameBox };
