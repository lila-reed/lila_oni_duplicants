const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
require('../review/plan.js');

test('all four guides link to local files with the correct case and document the same commands', () => {
  const guides = ['zh', 'en', 'ko', 'ru'].map(locale => 'docs/' + locale + '/README.md');
  const root = fs.readFileSync('README.md', 'utf8');
  for (const file of ['README.md', 'AGENTS.md', 'testing.md', 'stories.md', ...guides]) {
    const body = fs.readFileSync(file, 'utf8');
    for (const [, href] of body.matchAll(/\]\(([^)]+)\)/g)) {
      if (href.startsWith('https://')) continue;
      let dir = path.dirname(file);
      for (const part of href.split('/').filter(Boolean)) {
        if (part !== '..') assert.ok(fs.readdirSync(dir).includes(part), file + ' → ' + href);
        dir = path.join(dir, part);
      }
    }
    if (!guides.includes(file)) continue;
    assert.ok(root.includes('(' + file + ')'));
    for (const cmd of ['npm ci', 'npm run art', 'npm test', 'npm run check:motion', './build.ps1 -Install',
      'npm run review:request', 'npm run review:pack', 'npm run preview', 'Update Data', 'Update Preview Image',
      'Update Details', 'Publish!']) assert.ok(body.includes(cmd), file + ' missing ' + cmd);
  }
});

test('Workshop materials and player guides use the mod title and credit the artist', async () => {
  const manifest = fs.readFileSync('mod.yaml', 'utf8');
  const title = manifest.match(/^title: "(.+)"\r?$/m)[1];
  assert.match(manifest, /^staticID: "Lila\.OniDuplicants"\r?$/m);
  const guides = ['README.md', ...['zh', 'en', 'ko', 'ru'].map(l => 'docs/' + l + '/README.md')];
  for (const file of [...guides, 'workshop/description.txt']) {
    const body = fs.readFileSync(file, 'utf8');
    for (const text of [title, 'ZipZipPipe', 'https://space.bilibili.com/4168597'])
      assert.ok(body.includes(text), file + ' missing ' + text);
  }
  const cover = await sharp('workshop/preview.png').metadata();
  assert.equal(cover.width, cover.height);
  assert.ok(cover.width >= 512 && fs.statSync('workshop/preview.png').size < 1024 * 1024);
});

test('the offline viewer has one complete sheet per clip and no orphan sheets', async () => {
  const clips = globalThis.reviewClips;
  assert.equal(new Set(clips.map(c => c.clip)).size, clips.length);
  assert.deepEqual(fs.readdirSync('review/frames').filter(f => f.endsWith('.webp')).sort(),
    clips.map(c => c.sheet + '.webp').sort());
  for (const { sheet, labels, samples, length } of clips) {
    assert.equal(labels.length, 4);
    assert.ok(labels.every(name => name.trim().length > 0));
    assert.equal(samples.length, 12);
    assert.equal(new Set(samples).size, 12);
    assert.ok(samples.every((n, i) => n >= 0 && n < length && (!i || n > samples[i - 1])));
    const file = 'review/frames/' + sheet + '.webp';
    const meta = await sharp(file).metadata();
    assert.deepEqual([meta.width, meta.height], [3600, 3600], sheet);
    // Twelve poses, each arranged as 4 × 3 tiles. The last tile is intentionally blank.
    const image = await sharp(file).resize(192, 192).removeAlpha().raw().toBuffer();
    for (let frame = 0; frame < 12; frame++) {
      for (let actor = 0; actor < 12; actor++) {
        const x = 64 * (frame % 3) + 16 * (actor % 4);
        const y = 48 * Math.floor(frame / 3) + 16 * Math.floor(actor / 4);
        let contrast = 0;
        for (let row = 1; row < 15; row++) {
          for (let col = 1; col < 15; col++) {
            const at = 3 * ((y + row) * 192 + x + col);
            if (Math.abs(image[at] - image[0]) > 18) contrast++;
          }
        }
        assert.equal(contrast > 8, actor < 11, [sheet, frame, actor].join('/'));
      }
    }
  }
});
