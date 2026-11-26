// F29 flex poses for progress photos. Shown with the same figure rig as the exercise demos (side view, so each pose
// is a close side-on version, tagged with the camera view to use). 4 core poses; 3 more behind "+ 3 more".
const STAND = { hip: [110, 105], trunk: 180, foot: [112, 185] };
const still = (o) => { const p = { ...STAND, ...o }; return { a: p, b: p }; };

export const FLEX_POSES = [
  { id: 'relaxed', name: 'Relaxed front', view: 'Front', core: true, pose: still({ hand: ['s', 4, 56] }),
    tips: ['Stand tall, feet hip-width.', 'Arms loose at your sides.', 'Same spot, same light, every time.'] },
  { id: 'fdb', name: 'Front double biceps', view: 'Front', core: true, pose: still({ hand: ['s', 10, -40], elbow: 'down' }),
    tips: ['Elbows up to shoulder height.', 'Fists by your ears, squeeze the biceps.', 'Flare your lats, chest up.'] },
  { id: 'bdb', name: 'Back double biceps', view: 'Back', core: true, pose: still({ hand: ['s', -6, -40], elbow: 'down', head: 170 }),
    tips: ['Back to the camera, same arm position.', 'Squeeze your shoulder blades.', 'One heel back, calf tight.'] },
  { id: 'side', name: 'Side chest', view: 'Side', core: true, pose: still({ hand: ['s', 26, 34], elbow: 'down', foot2: [96, 178] }),
    tips: ['Side on, front knee bent a little.', 'Hands clasped in front, push them together.', 'Lift your chest, breathe in.'] },
  { id: 'most', name: 'Most muscular', view: 'Front', pose: still({ hand: ['s', 24, 30], elbow: 'down', trunk: 170 }),
    tips: ['Lean in a little, hands in front.', 'Squeeze traps, chest and arms.', 'Hold 3 seconds, then breathe.'] },
  { id: 'abs', name: 'Abs and thigh', view: 'Front', pose: still({ hand: ['s', -4, -46], elbow: 'up', foot2: [130, 182] }),
    tips: ['Hands behind your head.', 'One leg forward, thigh tight.', 'Breathe out and crunch your abs.'] },
  { id: 'lat', name: 'Front lat spread', view: 'Front', pose: still({ hand: ['h', 14, -6], elbow: 'back' }),
    tips: ['Fists on your waist.', 'Pull elbows forward, spread your back wide.', 'Chest up, shoulders down.'] },
];
export const RESHOOT_DAYS = 28;
