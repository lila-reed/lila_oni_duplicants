// Optional local compatibility check for the Windows Steam U60 data.
// Read the facial animation pins needed for alignment checks. Leave the
// game's animation data on disk and out of the generated mod.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { hash } = require('./atlas.cjs');
const { eyeTilt } = require('../art/faces.cjs');
const { eyeCorrections } = require('./poses.cjs');
const eyeSlot = hash('snapto_eyes');
const headSlot = hash('snapto_headshape');
const mouthSlot = hash('snapto_mouth');
const cheekSlot = hash('snapto_cheek');
const hairSlot = hash('snapto_hair');
const rearHairSlot = hash('snapto_hair_always');
// Names and durations observed in the U60 test colony, including transitions.
const table = {
  working_pre: 43, working_loop: 28, working_pst: 27, hat_pre: 69, hat_pst: 51,
  salt_pre: 124, salt_loop: 28, salt_pst: 27, salt_hat_pre: 155, salt_hat_loop: 28, salt_hat_pst: 51,
};
const clips = {
  anim_emotes_default: {
    breathe_pre: 10, breathe_loop: 26, breathe_pst: 15,
    ladder_breathe_pre: 20, ladder_breathe_loop: 22, ladder_breathe_pst: 15, swim_breathe_loop: 37,
  },
  anim_interacts_rockrefinery: { working_pre: 36, working_loop: 74, working_pst: 36, working_pst_complete: 56 },
  anim_idles_default: { idle_default: 41, ladder_idle: 40 },
  anim_loco_walk: { floor_floor_1_0_pre: 6, floor_floor_1_0_loop: 36 },
  anim_loco_new: {
    floor_floor_1_0_pre: 4,
    floor_floor_1_0_loop: 16,
    floor_floor_1_1: 25,
    'floor_floor_1_-1': 24,
    floor_floor_1_2: 43,
    'floor_floor_1_-2': 40,
    floor_ladder_0_1: 17,
    ladder_ladder_0_1_pre: 6,
    ladder_ladder_0_1_loop: 16,
    ladder_floor_0_1: 27,
    'floor_ladder_0_-1': 17,
    'ladder_ladder_0_-1_pre': 6,
    'ladder_ladder_0_-1_loop': 16,
    'ladder_floor_0_-1': 19,
  },
  anim_construction_default: {
    dig_fwd_pre: 10,
    dig_fwd_loop: 19,
    dig_fwd_pst: 10,
    dig_up_pre: 10,
    dig_up_loop: 19,
    dig_up_pst: 10,
    dig_diag_up_pre: 10,
    dig_diag_up_loop: 19,
    dig_diag_up_pst: 10,
    dig_dn_pre: 10,
    dig_dn_loop: 19,
    dig_dn_pst: 10,
    dig_diag_dn_pre: 10,
    dig_diag_dn_loop: 19,
    dig_diag_dn_pst: 11,
    ladder_dig_up_pre: 10,
    ladder_dig_up_loop: 19,
    ladder_dig_up_pst: 11,
    ladder_dig_dn_pre: 10,
    ladder_dig_dn_loop: 19,
    ladder_dig_dn_pst: 11,
    ladder_dig_diag_dn_pre: 10,
    ladder_dig_loop_diag_dn: 19,
    ladder_dig_diag_dn_pst: 11,
  },
  anim_interacts_outhouse: { working_pre: 37, working_loop: 90, working_pst: 78 },
  anim_eat_floor: { working_pre: 50, working_loop: 28, working_pst: 35, hat_pre: 73, hat_pst: 43 },
  anim_eat_table: table,
  anim_eat_table_l: table,
  anim_eat_table_r: table,
  anim_eat_swim: { working_pre: 37, working_loop: 37, working_pst: 37 },
  anim_sleep_bed: { working_pre: 22, working_loop: 56, interrupt_light: 54, interrupt: 197, working_pst: 22 },
  anim_react_morning_stretch: { react: 190 },
  anim_clapcheer: { clapcheer_pre: 12, clapcheer_loop: 41, clapcheer_pst: 9 },
  anim_react_thumbsup: { react: 68 },
  anim_react_wave: { react: 63 },
  anim_react_fingerguns: { react: 59 },
  anim_generic_convo: {
    idle: 36,
    happy1: 46,
    happy2: 46,
    happy3: 39,
    happy4: 37,
    happy5: 48,
    happy6: 44,
    happy7: 31,
    happy8: 37,
    unhappy1: 48,
  },
};

// A Unity TextAsset has a length-prefixed, 4-byte-aligned name and byte array.
function findAnim(archive, name) {
  const tag = Buffer.from(name + '_anim');
  let pos = -1;
  while ((pos = archive.indexOf(tag, pos + 1)) !== -1) {
    if (pos < 4 || archive.readUInt32LE(pos - 4) !== tag.length) continue;
    const size = (pos + tag.length + 3) & ~3;
    const start = size + 4;
    if (archive.toString('ascii', start, start + 4) !== 'ANIM') continue;
    const end = start + archive.readUInt32LE(size);
    assert.ok(end <= archive.length);
    assert.equal(archive.readInt32LE(start + 4), 5, name + ' format changed');
    return archive.subarray(start, end);
  }
  throw new Error('Missing animation ' + name);
}

function angleFor(file, name, f, eye, socket, head) {
  let id;
  if (file === 'anim_emotes_default' && name.includes('breathe_')) {
    const [a, b, c, d] = socket;
    const slope = (a * head[1] - b * head[0]) / (d * head[0] - c * head[1]);
    const angle = Math.atan(slope) - eyeTilt * Math.PI / 180;
    assert.ok(Math.abs(angle) <= .15, name + ' breathing correction range');
    const cos = Math.cos(angle), sin = Math.sin(angle);
    socket.splice(0, 4, a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin);
    return eyeTilt;
  }
  if (file.startsWith('anim_eat_') && eye === 8) id = 0;
  const biting = file.startsWith('anim_eat_') && name.endsWith('_pre') && eye === 0;
  const sleeping = file === 'anim_sleep_bed' &&
    ((name === 'working_loop' && eye === 8) || (name === 'interrupt_light' && eye === 4));
  if (sleeping || biting) {
    // Solve for the head's horizontal axis in the local eye socket.
    const [a, b, c, d] = socket;
    const slope = (a * head[1] - b * head[0]) / (d * head[0] - c * head[1]);
    const index = biting ? -1 : eye === 8 ? 1 : slope > 0.38 ? 6 : slope > 0.244 ? 5 : slope > 0.192 ? 4 : -1;
    const [slot, angle] = eyeCorrections[index] ?? [biting ? 0 : 4, eyeTilt];
    assert.equal(slot, eye);
    const scale = slope / Math.tan((angle * Math.PI) / 180);
    if (biting) {
      const adjust = scale >= 1.01 && scale <= 1.15;
      if (file === 'anim_eat_floor' && name === 'working_pre')
        assert.equal(adjust, f === 21 || f === 22, name + ' open eye transition ' + f);
      if (!adjust) return eyeTilt;
    } else assert.ok(scale >= 0.8 && scale <= 1.2, name + ' exceeded the eyelid adjustment range');
    socket[2] *= scale;
    socket[3] *= scale;
    return angle;
  }
  if (file === 'anim_sleep_bed') {
    if (name === 'interrupt' && f < 17 && eye === 2) id = 2;
    if (name === 'interrupt' && eye === 22) id = 3;
  }
  if (id === undefined) return eyeTilt;
  assert.equal(eyeCorrections[id][0], eye);
  return eyeCorrections[id][1];
}

// Compare the corrected horizontal axis to the moving head. Using both
// matrix columns accounts for mirrored, stretched and sheared sockets.
function errorDegrees(eye, head, angle) {
  const a = (angle * Math.PI) / 180;
  const u = eye[0] * Math.cos(a) + eye[2] * Math.sin(a);
  const v = eye[1] * Math.cos(a) + eye[3] * Math.sin(a);
  const cross = head[0] * v - head[1] * u;
  const dot = head[0] * u + head[1] * v;
  assert.ok(Math.hypot(cross, dot) > 0);
  return (Math.atan2(Math.abs(cross), Math.abs(dot)) * 180) / Math.PI;
}

// Project a point from one animation pin into the coordinate system of
// the face. Widening the eye spacing must not move the side lip backwards.
function localPoint(base, pin, x, y) {
  const [a, b, c, d, tx, ty] = base;
  const det = a * d - b * c;
  assert.ok(Math.abs(det) > 0.0001);
  const u = pin[0] * x + pin[2] * y + pin[4] - tx;
  const v = pin[1] * x + pin[3] * y + pin[5] - ty;
  return [(u * d - v * c) / det, (v * a - u * b) / det];
}
function inFace(head, pin, x, y) {
  const [u, v] = localPoint(head, pin, x, y);
  return [u - 6, v + 121];
}

const checks = { profile: 0, raised: 0, bite: 0, chew: 0, cheeks: 0 };
function checkFace(label, head, face, eye, mouth, shape, cheeks, hair) {
  if (face === 2) {
    const [x, y] = inFace(head, mouth, 15, 5.2);
    const a = (eyeTilt * Math.PI) / 180;
    const [u, v] = inFace(head, eye, -4 - 20 * Math.cos(a) + Math.sin(a), 36 - 20 * Math.sin(a) - Math.cos(a));
    if (label.startsWith('anim_emotes_default/ladder_breathe') && shape === 3) {
      assert.ok(Math.abs(x - u - 15.81) < .1 && Math.abs(y - v - 11.92) < .1, label + ' open lips');
    } else {
      assert.equal(shape, 0);
      assert.ok(x - u > 12 && x - u < 15 && y - v > 13 && y - v < 17, label + ' side lip');
    }
    checks.profile++;
  }
  if (face === 3) {
    assert.equal(shape, 17);
    assert.equal(eye, undefined);
    assert.equal(hair, 0, label + ' raised hair layer');
    checks.raised++;
  }
  if (!label.startsWith('anim_eat_')) return;
  const near = (pin, x, y, targetX, targetY, weight, dx, dy) => {
    const [a, b] = inFace(head, pin, x, y);
    // Re-evaluate the allowed residual motion after anchoring in the
    // moving head plane. Check that the runtime displacement guard holds.
    const [u, v] = localPoint(pin, head, 6 + targetX, targetY - 121);
    assert.ok(Math.hypot(u - x, v - y) * weight < 40, label + ' shift');
    assert.ok(Math.abs(a - targetX) * (1 - weight) < dx, label + ' horizontal motion');
    assert.ok(Math.abs(b - targetY) * (1 - weight) < dy, label + ' vertical motion');
  };
  if (face === 3) {
    near(mouth, -19, 51, 7.5, 78, .8, .6, 2);
    checks.bite++;
  } else if (shape === 14) {
    near(mouth, -6, 11, 7.5, 90, .93, 1.6, 1.3);
    near(cheeks[15], -27, 2, -26, 89, .88, 2.3, 2.7);
    near(cheeks[16], 20, 2, 40, 89, .88, 2.8, 1.9);
    checks.chew++;
    checks.cheeks += 2;
  } else if (shape === 11) {
    near(mouth, -6, 11, 7.5, 91.6, .8, 1.4, 1.1);
  }
}

function checkFile(file, wanted, b) {
  const rows = [];
  const count = b.readUInt32LE(16);
  let p = 20;
  for (let clip = 0; clip < count; clip++) {
    const len = b.readUInt32LE(p);
    const name = b.toString('utf8', p + 4, p + 4 + len);
    p += 12 + len;
    const frames = b.readUInt32LE(p);
    p += 4;
    const selected = Object.hasOwn(wanted, name);
    if (selected) assert.equal(frames, wanted[name], file + '/' + name);
    const errors = [];
    let raised = 0;
    for (let f = 0; f < frames; f++) {
      const n = b.readUInt32LE(p + 16);
      p += 20;
      assert.ok(p + n * 60 <= b.length, name);
      if (!selected) {
        p += n * 60;
        continue;
      }
      let eye, head, pose, face, mouth, shape, hair;
      const cheeks = {};
      for (let j = 0; j < n; j++, p += 60) {
        const key = b.readInt32LE(p);
        const frame = b.readInt32LE(p + 4);
        if (key === hairSlot || key === rearHairSlot) hair = frame;
        if (key !== eyeSlot && key !== headSlot && key !== mouthSlot && key !== cheekSlot) continue;
        const matrix = [32, 36, 40, 44, 48, 52].map((off) => b.readFloatLE(p + off));
        if (key === eyeSlot) {
          eye = matrix;
          pose = frame;
        } else if (key === headSlot) {
          head = matrix;
          face = frame;
        } else if (key === mouthSlot) {
          mouth = matrix;
          shape = frame;
        } else cheeks[frame] = matrix;
      }
      assert.ok(head, file + '/' + name + ' head missing');
      checkFace(file + '/' + name + '#' + f, head, face, eye, mouth, shape, cheeks, hair);
      if (file === 'anim_eat_floor' && name === 'working_pre' && face === 3) {
        assert.ok(!eye, 'raised face now has separate eyes');
        raised++;
      }
      if (!eye || pose >= 28) continue;
      const angle = angleFor(file, name, f, pose, eye, head);
      errors.push(errorDegrees(eye, head, angle));
    }
    if (!selected) continue;
    if (file === 'anim_eat_floor' && name === 'working_pre') assert.equal(raised, 21);
    const max = Math.max(0, ...errors);
    const label = file + '/' + name;
    assert.ok(max < 0.01, label + ' eye alignment changed: ' + max);
    rows.push({ animation: label, frames, binocular: errors.length, maxDegrees: errors.length ? +max.toFixed(3) : null });
  }
  assert.equal(rows.length, Object.keys(wanted).length, file);
  return rows;
}

const root = process.argv[2] || process.env.ONI_GAME_DIR;
if (!root) throw new Error('Pass the OxygenNotIncluded directory or set ONI_GAME_DIR');
const data = fs.readFileSync(path.join(root, 'OxygenNotIncluded_Data', 'sharedassets0.assets'));
const rows = Object.entries(clips).flatMap(([file, wanted]) => checkFile(file, wanted, findAnim(data, file)));
console.table(rows);
const sum = (key) => rows.reduce((n, row) => n + row[key], 0);
assert.equal(sum('frames'), 4705);
assert.equal(sum('binocular'), 4106);
assert.deepEqual(checks, { profile: 250, raised: 263, bite: 231, chew: 479, cheeks: 958 });
console.log(checks);
console.log(rows.length, 'clips,', sum('frames'), 'frames,', sum('binocular'), 'paired-eye transforms');
