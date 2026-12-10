// F9 demo poses: each exercise is data (a start pose, an end pose, props), drawn by src/engine/rig.js.
// Side view, facing right, on a 220 × 200 stage, floor at y = 185.
// Pose keys: hip [x,y], trunk (angle), head (angle, optional), hand/hand2, foot/foot2 (targets),
// elbow/knee bends ('front' | 'back' | 'up' | 'down'). ['s', dx, dy] = relative to the shoulder, ['h', dx, dy] = to the hip.
// Props: { type, ...place } or attached to a joint with at: 'hand' | 'shoulder' | 'hip' | 'foot'.

const STAND = { hip: [110, 105], trunk: 180, hand: ['s', 2, 58], foot: [112, 185] };
const s = (o) => ({ ...STAND, ...o });

const P = {
  squat: { a: s({ hand: ['s', 26, 8] }), b: s({ hip: [86, 148], trunk: 140, hand: ['s', 34, 14] }) },
  back_squat: { a: s({ hand: ['s', 6, 6], elbow: 'down' }), b: s({ hip: [86, 148], trunk: 140, hand: ['s', 6, 6], elbow: 'down' }), props: [{ type: 'bar', at: 'shoulder' }] },
  goblet: { a: s({ hand: ['s', 16, 22], elbow: 'down' }), b: s({ hip: [86, 148], trunk: 145, hand: ['s', 16, 22], elbow: 'down' }), props: [{ type: 'dumbbell', at: 'hand' }] },
  leg_press: {
    a: { hip: [92, 150], trunk: -128, hand: ['h', 8, 6], foot: [168, 98], knee: 'up' },
    b: { hip: [92, 150], trunk: -128, hand: ['h', 8, 6], foot: [130, 120], knee: 'up' },
    props: [{ type: 'seat', x: 40, y: 152, w: 70, angle: -38 }, { type: 'plate', at: 'foot' }],
  },
  split: { a: s({ foot: [140, 185], foot2: [80, 185] }), b: s({ hip: [106, 142], foot: [140, 185], foot2: [80, 185], knee2: 'down' }) },
  bulgarian: { a: s({ hip: [116, 110], foot: [148, 185], foot2: [64, 150], knee2: 'down' }), b: s({ hip: [110, 140], foot: [148, 185], foot2: [64, 150], knee2: 'down' }), props: [{ type: 'chair', x: 40, y: 152 }] },
  shrimp: { a: s({ foot2: [84, 140], knee2: 'down', hand: ['s', 30, 10] }), b: s({ hip: [94, 148], trunk: 140, foot2: [70, 182], knee2: 'down', hand: ['s', 34, 16] }) },
  pistol: { a: s({ foot2: [150, 140], hand: ['s', 34, 10] }), b: s({ hip: [88, 150], trunk: 132, foot2: [182, 140], knee2: 'up', hand: ['s', 40, 6] }) },
  // Hinges: hips go back, shoulders stay over the bar, and the bar stays over mid-foot, close to the legs.
  rdl: { a: s({ hand: ['s', 2, 58] }), b: s({ hip: [66, 120], trunk: 110, hand: ['s', 0, 58] }), props: [{ type: 'bar', at: 'hand' }] },
  deadlift: { a: s({ hip: [72, 146], trunk: 125, hand: ['s', 0, 58] }), b: s({ hand: ['s', 2, 58] }), props: [{ type: 'bar', at: 'hand' }] },
  bridge: {
    a: { hip: [100, 178], trunk: -90, head: -90, hand: [134, 183], foot: [150, 185], knee: 'up' },
    b: { hip: [100, 150], trunk: -55, head: -90, hand: [134, 183], foot: [150, 185], knee: 'up' },
  },
  single_bridge: {
    a: { hip: [100, 178], trunk: -90, head: -90, hand: [134, 183], foot: [150, 185], foot2: [160, 110], knee: 'up' },
    b: { hip: [100, 150], trunk: -55, head: -90, hand: [134, 183], foot: [150, 185], foot2: [176, 118], knee: 'up' },
  },
  hip_thrust: {
    a: { hip: [96, 168], trunk: -120, head: -100, hand: ['h', 2, -4], foot: [150, 185], knee: 'up' },
    b: { hip: [96, 145], trunk: -85, head: -90, hand: ['h', 2, -4], foot: [150, 185], knee: 'up' },
    props: [{ type: 'bench', x: 10, y: 152, w: 46 }, { type: 'bar', at: 'hip' }],
  },
  leg_curl: {
    a: { hip: [110, 140], trunk: -90, head: -90, hand: [62, 150], foot: [188, 146], knee: 'down' },
    b: { hip: [110, 140], trunk: -90, head: -90, hand: [62, 150], foot: [140, 98], knee: 'down' },
    props: [{ type: 'bench', x: 40, y: 146, w: 120 }],
  },
  heel_raise: { a: s({ hand: [150, 96] }), b: s({ hip: [110, 96], foot: [112, 176], hand: [150, 92] }), props: [{ type: 'wall', x: 156 }] },
  single_heel_raise: { a: s({ hand: [150, 96], foot2: [96, 160] }), b: s({ hip: [110, 96], foot: [112, 176], foot2: [96, 152], hand: [150, 92] }), props: [{ type: 'wall', x: 156 }, { type: 'step', x: 92, y: 185, w: 40 }] },
  sit_to_stand: { a: { hip: [94, 146], trunk: 168, hand: ['h', 22, 4], foot: [128, 185] }, b: s({ foot: [128, 185], hand: ['s', 2, 58] }), props: [{ type: 'chair', x: 70, y: 148 }] },
  pushup: {
    a: { hip: [103, 150], trunk: 116, hand: [150, 185], foot: [31, 185], elbow: 'up' },
    b: { hip: [110, 172], trunk: 99, hand: [150, 185], foot: [31, 185], elbow: 'up' },
  },
  knee_pushup: {
    a: { hip: [106, 158], trunk: 112, hand: [152, 185], foot: [44, 160], knee: 'down', elbow: 'up' },
    b: { hip: [110, 174], trunk: 98, hand: [152, 185], foot: [44, 166], knee: 'down', elbow: 'up' },
  },
  incline_pushup: {
    a: { hip: [96, 130], trunk: 118, hand: [150, 140], foot: [26, 185], elbow: 'up' },
    b: { hip: [104, 146], trunk: 104, hand: [150, 140], foot: [26, 185], elbow: 'up' },
    props: [{ type: 'table', x: 140, y: 140, w: 70 }],
  },
  wall_pushup: {
    a: { hip: [106, 108], trunk: 158, hand: [168, 70], foot: [92, 185], elbow: 'down' },
    b: { hip: [118, 106], trunk: 146, hand: [168, 70], foot: [92, 185], elbow: 'down' },
    props: [{ type: 'wall', x: 172 }],
  },
  bench: {
    a: { hip: [112, 136], trunk: -90, head: -90, hand: ['s', 6, -58], foot: [150, 185], elbow: 'down' },
    b: { hip: [112, 136], trunk: -90, head: -90, hand: ['s', 18, -13], foot: [150, 185], elbow: 'down' },
    props: [{ type: 'bench', x: 34, y: 140, w: 96 }, { type: 'bar', at: 'hand' }],
  },
  db_bench: {
    a: { hip: [112, 136], trunk: -90, head: -90, hand: ['s', 6, -58], foot: [150, 185], elbow: 'down' },
    b: { hip: [112, 136], trunk: -90, head: -90, hand: ['s', 18, -13], foot: [150, 185], elbow: 'down' },
    props: [{ type: 'bench', x: 34, y: 140, w: 96 }, { type: 'dumbbell', at: 'hand' }],
  },
  seated_press: {
    a: { hip: [92, 146], trunk: 178, hand: ['s', 56, 4], foot: [140, 185] },
    b: { hip: [92, 146], trunk: 178, hand: ['s', 22, 6], foot: [140, 185] },
    props: [{ type: 'chair', x: 66, y: 148 }, { type: 'handle', at: 'hand' }],
  },
  band_press: {
    a: s({ hand: ['s', 20, 6] }),
    b: s({ hand: ['s', 56, 4] }),
    props: [{ type: 'band', from: [70, 70], at: 'hand' }],
  },
  // Arms locked at the top: shoulders sit an arm's length above the bars, legs hang.
  dips: {
    a: { hip: [110, 98], trunk: 180, hand: [112, 104], foot: [100, 172], knee: 'back' },
    b: { hip: [104, 128], trunk: 166, hand: [112, 104], foot: [92, 196], knee: 'back', elbow: 'back' },
    props: [{ type: 'dipbars', y: 104 }],
  },
  support: {
    a: { hip: [110, 98], trunk: 180, hand: [112, 104], foot: [104, 176], knee: 'back' },
    b: { hip: [110, 96], trunk: 180, hand: [112, 104], foot: [104, 174], knee: 'back' },
    props: [{ type: 'dipbars', y: 104 }],
  },
  bench_dip: {
    a: { hip: [86, 134], trunk: 176, hand: [70, 140], foot: [158, 185], elbow: 'back' },
    b: { hip: [86, 160], trunk: 172, hand: [70, 140], foot: [158, 185], elbow: 'back' },
    props: [{ type: 'chair', x: 40, y: 142 }],
  },
  bent_row: { a: s({ hip: [70, 118], trunk: 112, hand: ['s', 0, 58] }), b: s({ hip: [70, 118], trunk: 112, hand: ['s', -25, 23], elbow: 'up' }), props: [{ type: 'bar', at: 'hand' }] },
  db_row: {
    a: { hip: [90, 118], trunk: 128, hand: ['s', 0, 58], foot: [56, 185] },
    b: { hip: [90, 118], trunk: 128, hand: ['s', -12, 22], foot: [56, 185], elbow: 'up' },
    props: [{ type: 'incline', x: 96, y: 128 }, { type: 'dumbbell', at: 'hand' }],
  },
  seated_row: {
    a: { hip: [84, 166], trunk: 176, hand: [150, 140], foot: [160, 172] },
    b: { hip: [84, 166], trunk: 182, hand: [112, 130], foot: [160, 172], elbow: 'back' },
    props: [{ type: 'cable', from: [205, 150], at: 'hand' }],
  },
  band_row: {
    a: { hip: [84, 166], trunk: 176, hand: [150, 140], foot: [160, 172] },
    b: { hip: [84, 166], trunk: 182, hand: [112, 130], foot: [160, 172], elbow: 'back' },
    props: [{ type: 'band', from: [166, 170], at: 'hand' }],
  },
  towel_row: {
    a: { hip: [120, 118], trunk: 204, hand: [168, 74], foot: [150, 185] },
    b: { hip: [132, 112], trunk: 188, hand: [168, 74], foot: [150, 185], elbow: 'back' },
    props: [{ type: 'door', x: 172 }],
  },
  inverted_row: {
    a: { hip: [94, 166], trunk: 104, hand: [146, 112], foot: [20, 185] },
    b: { hip: [96, 148], trunk: 106, hand: [146, 112], foot: [20, 185], elbow: 'down' },
    props: [{ type: 'table', x: 120, y: 110, w: 80 }],
  },
  pullup: {
    a: { hip: [108, 147], trunk: 180, hand: [112, 34], foot: [86, 190], knee: 'front' },
    b: { hip: [108, 106], trunk: 180, hand: [112, 34], foot: [86, 150], knee: 'front', elbow: 'down' },
    props: [{ type: 'pullbar', y: 34 }],
  },
  hang: {
    a: { hip: [108, 147], trunk: 180, hand: [112, 34], foot: [86, 190], knee: 'front' },
    b: { hip: [108, 141], trunk: 180, hand: [112, 34], foot: [86, 184], knee: 'front' },
    props: [{ type: 'pullbar', y: 34 }],
  },
  muscle_up: {
    a: { hip: [108, 147], trunk: 180, hand: [112, 34], foot: [86, 190], knee: 'front' },
    b: { hip: [104, 66], trunk: 172, hand: [112, 38], foot: [92, 140], knee: 'front', elbow: 'back' },
    props: [{ type: 'pullbar', y: 38 }],
  },
  pulldown: {
    a: { hip: [104, 150], trunk: 176, hand: [110, 52], foot: [150, 185] },
    b: { hip: [104, 150], trunk: 170, hand: [114, 92], foot: [150, 185], elbow: 'down' },
    props: [{ type: 'seat', x: 70, y: 152, w: 50, angle: 0 }, { type: 'cable', from: [110, 0], at: 'hand' }],
  },
  ohp: { a: s({ hand: ['s', 9, -8], elbow: 'down' }), b: s({ hand: ['s', 0, -58] }), props: [{ type: 'bar', at: 'hand' }] },
  landmine: { a: s({ hand: ['s', 12, 2], elbow: 'down' }), b: s({ hand: ['s', 46, -32] }), props: [{ type: 'landmine', from: [30, 185], at: 'hand' }] },
  raise: { a: s({ hand: ['s', 4, 58], straightArms: true }), b: s({ hand: ['s', 22, 2], straightArms: true }), props: [{ type: 'dumbbell', at: 'hand' }] },
  seated_band_press: {
    a: { hip: [96, 146], trunk: 180, hand: ['s', 10, 0], foot: [140, 185], elbow: 'down' },
    b: { hip: [96, 146], trunk: 180, hand: ['s', 2, -56], foot: [140, 185] },
    props: [{ type: 'chair', x: 70, y: 148 }, { type: 'band', from: [96, 150], at: 'hand' }],
  },
  curl: { a: s({ hand: ['s', 2, 58] }), b: s({ hand: ['s', 24, 12], elbow: 'down' }), props: [{ type: 'dumbbell', at: 'hand' }] },
  pushdown: { a: s({ hand: ['s', 24, 22], elbow: 'down' }), b: s({ hand: ['s', 8, 56] }), props: [{ type: 'cable', from: [150, 0], at: 'hand' }] },
  plank: {
    a: { hip: [104, 166], trunk: 97, hand: [182, 183], foot: [26, 183], elbow: 'down' },
    b: { hip: [104, 164], trunk: 97, hand: [182, 183], foot: [26, 183], elbow: 'down' },
  },
  side_plank: {
    a: { hip: [104, 160], trunk: 100, hand: [168, 183], foot: [26, 183], elbow: 'down' },
    b: { hip: [104, 156], trunk: 100, hand: [168, 183], foot: [26, 183], elbow: 'down' },
  },
  dead_bug: {
    a: { hip: [112, 176], trunk: -90, head: -90, hand: ['s', 2, -56], foot: [150, 140], knee: 'up' },
    b: { hip: [112, 176], trunk: -90, head: -90, hand: ['s', 2, -56], hand2: [8, 176], foot: [150, 140], foot2: [190, 176], knee: 'up' },
  },
  hollow: {
    a: { hip: [112, 174], trunk: -98, head: -105, hand: [14, 160], foot: [190, 166] },
    b: { hip: [112, 172], trunk: -100, head: -108, hand: [14, 156], foot: [190, 162] },
  },
  tuck_l_sit: {
    a: { hip: [108, 166], trunk: 180, hand: [112, 180], foot: [138, 152], knee: 'up' },
    b: { hip: [108, 162], trunk: 180, hand: [112, 180], foot: [138, 148], knee: 'up' },
    props: [{ type: 'blocks', x: 112, y: 180 }],
  },
  l_sit: {
    a: { hip: [108, 166], trunk: 180, hand: [112, 180], foot: [188, 166] },
    b: { hip: [108, 162], trunk: 180, hand: [112, 180], foot: [188, 160] },
    props: [{ type: 'blocks', x: 112, y: 180 }],
  },
  wall_plank: {
    a: { hip: [96, 130], trunk: 98, hand: [150, 183], foot: [20, 150], elbow: 'up', knee: 'down' },
    b: { hip: [94, 124], trunk: 100, hand: [150, 183], foot: [20, 132], elbow: 'up', knee: 'down' },
    props: [{ type: 'wall', x: 16 }],
  },
  wall_walk: {
    a: { hip: [96, 130], trunk: 98, hand: [150, 183], foot: [20, 150], elbow: 'up', knee: 'down' },
    b: { hip: [52, 72], trunk: 24, hand: [80, 183], foot: [20, 10], knee: 'back' },
    props: [{ type: 'wall', x: 16 }],
  },
  handstand: {
    a: { hip: [102, 72], trunk: 2, head: 2, hand: [104, 183], foot: [100, -6] },
    b: { hip: [102, 72], trunk: 0, head: 0, hand: [104, 183], foot: [104, -6] },
    wall: true,
  },
  single_leg_stand: { a: s({ foot2: [126, 150] }), b: s({ hip: [110, 104], foot2: [130, 146] }) },
  carry: {
    a: s({ foot: [128, 185], foot2: [94, 185], hand: ['s', 4, 58] }),
    b: s({ foot: [96, 185], foot2: [128, 185], hand: ['s', 0, 58] }),
    props: [{ type: 'backpack', at: 'shoulder' }],
  },
};

// Hand and foot spacing for the 3D view (half widths, meters): [grip, stance]. Shoulders are 0.17, hips 0.10.
// Defaults are 0.20 and 0.12. Wide grips for bars and push-ups; squats stand shoulder-wide; split stances stay hip-wide.
const WIDTH = {
  squat: [0.2, 0.18], back_squat: [0.3, 0.18], goblet: [0.12, 0.18], leg_press: [0.24, 0.16],
  split: [0.2, 0.09], bulgarian: [0.2, 0.09], shrimp: [0.2, 0.1], pistol: [0.2, 0.1],
  rdl: [0.22, 0.12], deadlift: [0.22, 0.13], bridge: [0.24, 0.14], single_bridge: [0.24, 0.12], hip_thrust: [0.3, 0.16],
  leg_curl: [0.24, 0.1], sit_to_stand: [0.24, 0.15],
  pushup: [0.27, 0.1], knee_pushup: [0.27, 0.1], incline_pushup: [0.27, 0.1], wall_pushup: [0.26, 0.12],
  bench: [0.3, 0.2], db_bench: [0.24, 0.2], seated_press: [0.24, 0.16], band_press: [0.22, 0.14],
  dips: [0.24, 0.08], support: [0.24, 0.08], bench_dip: [0.22, 0.14],
  bent_row: [0.24, 0.14], db_row: [0.2, 0.14], seated_row: [0.12, 0.14], band_row: [0.18, 0.12], towel_row: [0.12, 0.14], inverted_row: [0.27, 0.1],
  pullup: [0.3, 0.08], hang: [0.3, 0.08], muscle_up: [0.27, 0.08], pulldown: [0.34, 0.16],
  ohp: [0.23, 0.14], landmine: [0.08, 0.15], raise: [0.2, 0.12], seated_band_press: [0.22, 0.16], curl: [0.2, 0.13], pushdown: [0.12, 0.13],
  plank: [0.17, 0.1], side_plank: [0.17, 0.08], dead_bug: [0.2, 0.12], hollow: [0.17, 0.08], tuck_l_sit: [0.2, 0.06], l_sit: [0.2, 0.06],
  wall_plank: [0.22, 0.1], wall_walk: [0.22, 0.1], handstand: [0.22, 0.06], single_leg_stand: [0.2, 0.1], carry: [0.2, 0.11],
};
for (const [k, [grip, stance]] of Object.entries(WIDTH)) Object.assign(P[k], { grip, stance });

const wallHand = { ...P.handstand, props: [{ type: 'wall', x: 116 }] };

// Exercise id → pattern. Every exercise in the library has one (tested).
export const DEMO = {
  back_squat: 'back_squat', leg_press: 'leg_press', lunge: 'split', romanian_deadlift: 'rdl', hip_thrust: 'hip_thrust',
  glute_bridge: 'bridge', single_leg_glute_bridge: 'single_bridge', backpack_hip_thrust: 'hip_thrust', leg_curl: 'leg_curl',
  heel_raise: 'heel_raise', single_leg_heel_raise: 'single_heel_raise', chair_sit_to_stand: 'sit_to_stand',
  bodyweight_squat: 'squat', split_squat: 'split', bulgarian_split_squat: 'bulgarian', shrimp_squat: 'shrimp', pistol_squat: 'pistol',
  deadlift: 'deadlift', barbell_row: 'bent_row', chest_supported_row: 'db_row', lat_pulldown: 'pulldown', seated_cable_row: 'seated_row',
  band_row: 'band_row', towel_door_row: 'towel_row', inverted_row: 'inverted_row', dead_hang: 'hang', scapular_pull: 'hang',
  negative_pull_up: 'pullup', band_assisted_pull_up: 'pullup', pull_up: 'pullup', chest_to_bar: 'pullup', muscle_up: 'muscle_up',
  bench_press: 'bench', db_bench_neutral: 'db_bench', chest_press_machine: 'seated_press', band_chest_press: 'band_press',
  wall_push_up: 'wall_pushup', incline_push_up: 'incline_pushup', knee_push_up: 'knee_pushup', push_up: 'pushup',
  diamond_push_up: 'pushup', archer_push_up: 'pushup', one_arm_push_up: 'pushup', bench_dip: 'bench_dip', support_hold: 'support',
  negative_dip: 'dips', dips: 'dips', overhead_press: 'ohp', landmine_press: 'landmine', lateral_raise: 'raise',
  band_overhead_press: 'seated_band_press', wall_plank: 'wall_plank', wall_walk: 'wall_walk', wall_handstand: 'wall_handstand',
  freestanding_handstand: 'handstand', db_curl: 'curl', triceps_pushdown: 'pushdown', dead_bug: 'dead_bug', plank: 'plank',
  side_plank: 'side_plank', hollow_hold: 'hollow', tuck_l_sit: 'tuck_l_sit', l_sit: 'l_sit', single_leg_stand: 'single_leg_stand',
  backpack_carry: 'carry',
};

// Warm-up moves (F5). Ids start with wu_ and are mapped by name in Warmup.jsx.
const QUAD = { hip: [72, 142], trunk: 92, hand: [150, 185], foot: [40, 184], knee: 'down' };
const WARM = {
  wu_march: { a: s({ hand: ['s', -14, 52] }), b: s({ foot2: [136, 140], knee2: 'up', hand: ['s', 22, 44] }) },
  wu_arm_circles: { a: s({ hand: ['s', -36, -40] }), b: s({ hand: ['s', 40, 36] }) },
  wu_arm_swings: { a: s({ hand: ['s', -34, 46] }), b: s({ hand: ['s', 30, -48] }) },
  wu_shoulder_rolls: { a: s({ hand: ['s', 4, 58] }), b: s({ hand: ['s', -4, 50], head: 186 }) },
  wu_chest_opener: { a: s({ hand: ['s', -30, 14] }), b: s({ hip: [118, 105], trunk: 172, hand: ['s', -52, -4] }), props: [{ type: 'wall', x: 40 }] },
  wu_cat_cow: { a: { ...QUAD, trunk: 100, head: 120 }, b: { ...QUAD, trunk: 84, head: 60 } },
  wu_leg_swings: { a: s({ foot2: [156, 158], hand: ['s', -6, 54] }), b: s({ foot2: [68, 160], hand: ['s', -6, 54] }), props: [{ type: 'wall', x: 30 }] },
  wu_hip_circles: { a: s({ hip: [100, 106], trunk: 172, hand: ['h', 8, -6] }), b: s({ hip: [122, 106], trunk: 188, hand: ['h', 8, -6] }) },
  wu_wrists: { a: s({ hand: ['s', 34, 12], elbow: 'down' }), b: s({ hand: ['s', 40, -6], elbow: 'down' }) },
  wu_knee_circles: { a: s({ hip: [100, 132], trunk: 150, hand: ['s', 30, 38] }), b: s({ hip: [116, 132], trunk: 150, hand: ['s', 30, 38] }) },
  wu_half_squat: { a: s({ hand: ['s', 26, 8] }), b: s({ hip: [96, 128], trunk: 160, hand: ['s', 30, 10] }) },
  wu_pelvic_tilt: { a: { hip: [100, 178], trunk: -90, head: -90, hand: [134, 183], foot: [150, 185], knee: 'up' }, b: { hip: [100, 170], trunk: -80, head: -90, hand: [134, 183], foot: [150, 185], knee: 'up' } },
  wu_wall_slides: { a: s({ hip: [70, 105], hand: ['s', 4, -24], elbow: 'up' }), b: s({ hip: [70, 105], hand: ['s', 4, -58] }), props: [{ type: 'wall', x: 46 }] },
  wu_neck: { a: s({ head: 168 }), b: s({ head: 200 }) },
};
Object.assign(P, WARM);
for (const k of Object.keys(WARM)) DEMO[k] = k;

export const PATTERNS = { ...P, wall_handstand: wallHand };
export const demoFor = (id) => PATTERNS[DEMO[id]] || null;
