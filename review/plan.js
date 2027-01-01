// Shared by the browser, the recorder's request generator and the sheet packer.
// Each row specifies the output sheet, U60 clip, length at 30 fps, then zh/en/ko/ru.
function clipEntry(sheet, clip, length, ...labels) {
  const samples = Array.from({ length: 12 }, (_, i) => Math.floor(i * length / 12));
  return { sheet, clip, length, labels, samples };
}

globalThis.reviewGroups = [
  {
    labels: ["移动与待机", "Movement", "이동과 대기", "Перемещение"],
    clips: [
      clipEntry('idle', 'anim_idles_default/idle_default', 41, '待机', 'Idle', '대기', 'Ожидание'),
      clipEntry('walk', 'anim_loco_new/floor_floor_1_0_loop', 16, '走路', 'Walk', '걷기', 'Ходьба'),
      clipEntry('ladder', 'anim_loco_new/ladder_ladder_0_1_loop', 16, '爬梯', 'Climb', '사다리 오르기', 'Подъём'),
      clipEntry('descend', 'anim_loco_new/ladder_ladder_0_-1_loop', 16, '下梯', 'Climb down', '사다리 내려가기', 'Спуск'),
      clipEntry('slide', 'anim_loco_firepole/pole_pole_0_-1_loop', 16, '滑竿', 'Fire pole', '소방 폴', 'Шест'),
      clipEntry('swim', 'anim_loco_swim/swim_swim_1_0_loop', 24, '游泳', 'Swim', '수영', 'Плавание'),
    ],
  },
  {
    labels: ["工作与侧身", "Work & profiles", "작업과 옆모습", "Работа и профиль"],
    clips: [
      clipEntry('profile', 'anim_idles_default/ladder_idle', 40, '侧身待机', 'Side view', '옆모습', 'В профиль'),
      clipEntry('dig', 'anim_construction_default/dig_fwd_loop', 19, '向前挖掘', 'Dig ahead', '앞쪽 굴착', 'Рытьё'),
      clipEntry('dig_up', 'anim_construction_default/ladder_dig_up_loop', 19, '梯上仰挖', 'Dig up', '위쪽 굴착', 'Рытьё вверх'),
      clipEntry('dig_down', 'anim_construction_default/ladder_dig_dn_loop', 19, '梯上俯挖', 'Dig down', '아래쪽 굴착', 'Рытьё вниз'),
      clipEntry('build', 'anim_construction_default/build_in_place_loop', 19, '建造', 'Build', '건설', 'Строительство'),
      clipEntry('crusher', 'anim_interacts_rockrefinery/working_loop', 74, '碎石机', 'Rock Crusher', '쇄석기', 'Дробилка'),
      clipEntry('farm', 'anim_interacts_planttender/working_loop', 30, '照料作物', 'Tend plants', '작물 돌보기', 'Уход за растениями'),
      clipEntry('cook', 'anim_interacts_cookstation/working_loop', 120, '烹饪', 'Cook', '요리', 'Готовка'),
      clipEntry('research', 'anim_interacts_research_center/working_loop', 120, '研究', 'Research', '연구', 'Исследование'),
    ],
  },
  {
    labels: ["吃饭与休息", "Meals & sleep", "식사와 수면", "Еда и сон"],
    clips: [
      clipEntry('bite', 'anim_eat_floor/working_pre', 50, '席地进食', 'Eat on the floor', '바닥에서 먹기', 'Еда на полу'),
      clipEntry('chew', 'anim_eat_floor/working_loop', 28, '席地咀嚼', 'Chew on the floor', '바닥에서 씹기', 'Жевание на полу'),
      clipEntry('table', 'anim_eat_table/working_pre', 43, '餐桌进食', 'Bite at the table', '식탁에서 한입', 'Еда за столом'),
      clipEntry('table-chew', 'anim_eat_table/working_loop', 28, '餐桌咀嚼', 'Chew at the table', '식탁에서 씹기', 'Жевание за столом'),
      clipEntry('swallow', 'anim_eat_table/working_pst', 27, '咽下食物', 'Swallow', '삼키기', 'Глотание'),
      clipEntry('bed', 'anim_sleep_bed/working_pre', 22, '上床', 'Lie down', '눕기', 'Отход ко сну'),
      clipEntry('sleep', 'anim_sleep_bed/working_loop', 56, '睡觉', 'Sleep', '수면', 'Сон'),
      clipEntry('wake', 'anim_sleep_bed/working_pst', 22, '起床', 'Get up', '일어나기', 'Пробуждение'),
    ],
  },
  {
    labels: ["表情与手势", "Gestures", "표정과 몸짓", "Эмоции и жесты"],
    clips: [
      clipEntry('breathe', 'anim_emotes_default/breathe_loop', 26, '恢复呼吸', 'Catch breath', '숨 고르기', 'Отдышаться'),
      clipEntry('like', 'anim_react_thumbsup/react', 68, '点赞', 'Thumbs up', '엄지 척', 'Класс!'),
      clipEntry('wave', 'anim_react_wave/react', 63, '挥手', 'Wave', '손 흔들기', 'Приветствие'),
      clipEntry('dance', 'anim_interacts_phonobox_dancetwo/working_loop', 30, '跳舞', 'Dance', '춤추기', 'Танец'),
      clipEntry('cheer', 'anim_clapcheer/clapcheer_loop', 41, '欢呼', 'Cheer', '환호', 'Ликование'),
    ],
  },
];
globalThis.reviewClips = globalThis.reviewGroups.flatMap(group => group.clips);
