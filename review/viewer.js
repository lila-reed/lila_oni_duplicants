'use strict';

// Classic scripts let reviewers open index.html directly from a checkout.
const clips = globalThis.reviewClips;
const names = ['ChatGPT', 'Claude', 'DeepSeek', 'Gemini', 'GLM', 'Grok', 'Hunyuan', 'Kimi', 'MiniMax', 'Qwen', 'Doubao'];
const chinese = { Hunyuan: '混元', Qwen: '千问', Doubao: '豆包' };
const strings = {
  title: ['动作检查', 'Animation review', '동작 살펴보기', 'Просмотр анимаций'],
  library: ['动作库', 'Animations', '동작 목록', 'Движения'],
  all: ['全员', 'All 11', '모두 보기', 'Все 11'],
  person: ['选择角色', 'Character', '캐릭터 선택', 'Персонаж'],
  mirror: ['镜像', 'Mirror', '좌우 반전', 'Отразить'],
  zoom: ['放大脸部', 'Face', '얼굴 확대', 'Крупный план'],
  pin: ['固定对照帧', 'Pin frame', '비교할 장면 고정', 'Закрепить кадр'],
  clear: ['结束对照', 'Unpin', '비교 종료', 'Снять закрепление'],
  wipe: ['移动对照分界线', 'Move comparison line', '비교선 이동', 'Сдвинуть границу'],
  frame: ['原帧', 'Source frame', '원본 프레임', 'Исходный кадр'],
  prev: ['上一帧', 'Previous sample', '이전 장면', 'Назад'],
  next: ['下一帧', 'Next sample', '다음 장면', 'Вперёд'],
  play: ['播放', 'Play', '재생', 'Пуск'],
  pause: ['暂停', 'Pause', '일시 정지', 'Пауза'],
  speed: ['速度', 'Speed', '속도', 'Скорость'],
  error: ['找不到动作图集，请保留 frames 文件夹。', 'Cannot load the sheet. Keep the frames folder next to this page.',
    '이미지를 불러올 수 없어요. 이 페이지 옆에 frames 폴더가 있는지 확인해 주세요.', 'Не удалось загрузить кадры. Рядом со страницей нужна папка frames.'],
  hint: [
    '点角色看单人动作，点「固定对照帧」后切换动作，拖动金色滑块对比。空格播放或暂停，方向键 ← → 逐帧查看。',
    'Pick a character for a closer look. Pin a frame, switch clips and drag the gold slider to compare. Space plays or pauses. Use ← and → to step.',
    '캐릭터를 눌러 크게 보세요. 장면을 고정한 뒤 동작을 바꾸고 금색 슬라이더로 비교할 수 있어요. 스페이스바로 재생과 정지를, ← → 키로 장면 이동을 할 수 있어요.',
    'Нажмите на персонажа, чтобы рассмотреть его поближе. Закрепите кадр, смените движение и сдвиньте золотой ползунок. Пробел — пуск и пауза, ← и → — шаг по кадрам.',
  ],
  note: [
    '每段取 12 帧。画面来自暂停时单独绘制的角色，不含场景、设备或寻路。镜像只翻转画面。',
    'Each clip samples 12 poses rendered in a paused game. Scenery, machines and pathfinding are omitted. Mirror only flips the image.',
    '게임을 일시 정지하고 동작마다 캐릭터만 12장씩 담았어요. 배경과 시설, 경로 이동은 빠져 있어요. 좌우 반전은 화면에만 적용돼요.',
    'Для каждого движения снято 12 кадров на паузе. В кадре только персонажи, без окружения, станков и поиска пути. Отражение меняет лишь изображение.',
  ],
};
const $ = id => document.getElementById(id);
const scene = $('scene').getContext('2d');
const reference = $('reference').getContext('2d');
let language = 0;
let selected = -1;
let clip = clips[0];
let sample = 0;
let sheet;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer;
let pinned = null;
const text = key => strings[key][language];
const label = i => i < 0 ? text('all') : (language === 0 && chinese[names[i]]) || names[i];
const pressed = id => $(id).getAttribute('aria-pressed') === 'true';
const press = (id, on) => $(id).setAttribute('aria-pressed', String(on));

function draw() {
  $('current').textContent = label(selected) + ' · ' + clip.labels[language];
  $('counter').textContent = text('frame') + ' ' + clip.samples[sample] + ' / ' + (clip.length - 1);
  $('seek').value = sample;
  $('scene').setAttribute('aria-label', $('current').textContent + ' ' + $('counter').textContent);
  if (!sheet) return;
  // Each 3 × 4 sheet contains twelve 4 × 3 contact sheets. Flip a single
  // cell at a time so the roster and its clickable labels never swap places.
  const x = (sample % 3) * 1200, y = Math.floor(sample / 3) * 900;
  scene.fillStyle = '#49445d';
  scene.fillRect(0, 0, 1200, 900);
  names.forEach((_, i) => {
    if (selected !== -1 && selected !== i) return;
    const col = i % 4, row = Math.floor(i / 4);
    const size = selected === -1 ? 300 : 900;
    const zoom = selected !== -1 && pressed('zoom');
    const crop = zoom ? 162 : 300;
    scene.save();
    scene.translate(selected === -1 ? col * 300 + 150 : 600, selected === -1 ? row * 300 : 0);
    // The twelfth tile contains GLM's real turn, with readable Z emblems.
    const useTurn = pressed('mirror') && i === 4;
    const tile = useTurn ? 11 : i;
    if (pressed('mirror') && !useTurn) scene.scale(-1, 1);
    scene.drawImage(sheet, x + (tile % 4) * 300 + (300 - crop) / 2, y + Math.floor(tile / 4) * 300 + (zoom ? 26 : 0),
      crop, crop, -size / 2, 0, size, size);
    scene.restore();
  });
}

function schedule() {
  clearTimeout(timer);
  $('play').textContent = playing ? 'Ⅱ  ' + text('pause') : '▶  ' + text('play');
  if (!playing || !sheet || document.hidden) return;
  const frames = (clip.samples[sample + 1] ?? clip.length) - clip.samples[sample];
  timer = setTimeout(() => {
    sample = (sample + 1) % clip.samples.length;
    draw();
    schedule();
  }, 1000 * frames / (30 * Number($('rate').value)));
}

function chooseClip(next) {
  clip = next;
  sample = 0;
  sheet = null;
  $('pin').disabled = !pinned;
  $('error').hidden = true;
  $('key').textContent = clip.clip;
  document.querySelectorAll('#clips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sheet === clip.sheet));
  scene.clearRect(0, 0, 1200, 900);
  draw();
  schedule();
  const image = new Image();
  image.onload = () => {
    if (next !== clip) return;
    sheet = image;
    $('pin').disabled = false;
    draw();
    schedule();
  };
  image.onerror = () => { if (next === clip) $('error').hidden = false; };
  image.src = 'frames/' + clip.sheet + '.webp';
}

function step(n) {
  playing = false;
  sample = (n + clip.samples.length) % clip.samples.length;
  draw();
  schedule();
}

function selectPerson(index) {
  selected = index;
  $('person').value = index;
  $('people').hidden = index !== -1 || !!pinned;
  $('zoom').disabled = index === -1;
  if (index === -1) press('zoom', false);
  draw();
}

function wipe() {
  const pos = Number($('wipe').value);
  $('reference').style.clipPath = 'inset(0 ' + (100 - pos) + '% 0 0)';
  document.querySelector('#split i').style.left = pos + '%';
}

function showPin() {
  for (const id of ['reference', 'split', 'tag']) $(id).hidden = !pinned;
  $('people').hidden = selected !== -1 || !!pinned;
  $('pin').textContent = pinned ? text('clear') : text('pin');
  $('pin').disabled = !sheet && !pinned;
  press('pin', !!pinned);
  if (pinned) $('tag').textContent = label(pinned.who) + ' · ' + pinned.clip.labels[language] + ' · ' + pinned.frame;
  wipe();
}

function translate() {
  language = $('language').selectedIndex;
  document.documentElement.lang = $('language').value;
  document.title = text('title') + ' · AI Duplicants';
  document.querySelectorAll('[data-ui]').forEach(n => n.textContent = text(n.dataset.ui));
  for (const [id, key] of Object.entries({ person: 'person', wipe: 'wipe', seek: 'frame', prev: 'prev', next: 'next', rate: 'speed' }))
    $(id).setAttribute('aria-label', text(key));
  $('error').textContent = text('error');
  $('person').replaceChildren(new Option(text('all'), -1));
  $('people').replaceChildren();
  names.forEach((_, i) => {
    $('person').add(new Option(label(i), i));
    const button = document.createElement('button');
    button.appendChild(document.createElement('span')).textContent = label(i);
    button.onclick = () => selectPerson(i);
    $('people').append(button);
  });
  $('clips').replaceChildren();
  $('count').textContent = clips.length;
  for (const group of globalThis.reviewGroups) {
    const heading = document.createElement('h3');
    heading.textContent = group.labels[language];
    const options = document.createElement('div');
    options.className = 'options';
    for (const row of group.clips) {
      const button = document.createElement('button');
      button.textContent = row.labels[language];
      button.dataset.sheet = row.sheet;
      button.setAttribute('aria-pressed', row === clip);
      button.onclick = () => chooseClip(row);
      options.append(button);
    }
    $('clips').append(heading, options);
  }
  selectPerson(selected);
  showPin();
  schedule();
}

$('language').onchange = translate;
$('person').onchange = e => selectPerson(Number(e.target.value));
$('prev').onclick = () => step(sample - 1);
$('next').onclick = () => step(sample + 1);
$('play').onclick = () => { playing = !playing; schedule(); };
$('rate').onchange = schedule;
$('seek').oninput = e => step(Number(e.target.value));
$('wipe').oninput = wipe;
for (const id of ['mirror', 'zoom']) $(id).onclick = () => { press(id, !pressed(id)); draw(); };
$('pin').onclick = () => {
  if (pinned) pinned = null;
  else if (sheet) {
    reference.drawImage($('scene'), 0, 0);
    pinned = { who: selected, clip, frame: clip.samples[sample] };
    $('wipe').value = 50;
  }
  showPin();
};
document.addEventListener('visibilitychange', schedule);
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select')) return;
  if (e.key === 'ArrowLeft') step(sample - 1);
  else if (e.key === 'ArrowRight') step(sample + 1);
  else if (e.code === 'Space' && !e.target.matches('button')) $('play').click();
  else return;
  e.preventDefault();
});
$('language').value = ({ zh: 'zh', en: 'en', ko: 'ko', ru: 'ru' })[navigator.language.split('-')[0]] || 'zh';
translate();
chooseClip(clip);
