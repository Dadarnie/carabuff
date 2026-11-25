// F6 mini missions (approved list, core-features.md Decisions #8). About 5 minutes each.
// stresses = joints it loads (dimmed when sore), gentle = allowed in gentle mode.
export const MISSIONS = [
  { id: 'walk', name: 'Walk', dose: '5 min', seconds: 300, stresses: [], gentle: true,
    steps: ['Walk at an easy pace.', 'Swing your arms, breathe through your nose.', 'Outside or around the house both count.'] },
  { id: 'stretch', name: 'Stretch and mobility', dose: '5 min', seconds: 300, stresses: [], gentle: true,
    steps: ['Neck and shoulder rolls, 1 min.', 'Hip circles and leg swings, 2 min.', 'Easy reach to the toes and a chest opener, 2 min.'] },
  { id: 'glute_bridges', name: 'Glute bridges', dose: '3 × 12', exerciseId: 'glute_bridge', stresses: [], gentle: true,
    steps: ['Lie on your back, knees bent.', 'Squeeze and lift your hips, 12 times.', 'Rest 30 s, do 3 rounds.'] },
  { id: 'dead_bug', name: 'Dead bug', dose: '3 × 10', exerciseId: 'dead_bug', stresses: [], gentle: false, backFriendly: true,
    steps: ['Lie on your back, arms and knees up.', 'Lower the opposite arm and leg, 10 per side.', 'Rest 30 s, do 3 rounds.'] },
  { id: 'chair_squats', name: 'Chair squats', dose: '3 × 8', exerciseId: 'chair_sit_to_stand', stresses: ['knee'], gentle: true,
    steps: ['Sit on the front of a chair.', 'Stand up and sit down slowly, 8 times.', 'Rest 30 s, do 3 rounds.'] },
  { id: 'wall_sit', name: 'Wall sit', dose: '2 min', seconds: 120, stresses: ['knee'], gentle: false,
    steps: ['Back flat on a wall, slide down.', 'Knees at about 90°, hold.', 'Stand up and shake out when you need to, then finish the 2 min.'] },
  { id: 'plank', name: 'Plank', dose: '3 × 30 s', exerciseId: 'plank', stresses: ['wrist', 'shoulder', 'back'], gentle: false,
    steps: ['Forearms down, body in a line.', 'Hold 30 s.', 'Rest 30 s, do 3 rounds.'] },
  { id: 'incline_push_ups', name: 'Incline push-ups', dose: '3 × 10', exerciseId: 'incline_push_up', stresses: ['wrist', 'shoulder'], gentle: false,
    steps: ['Hands on a table edge.', 'Lower your chest and push up, 10 times.', 'Rest 30 s, do 3 rounds.'] },
  { id: 'shadow_boxing', name: 'Shadow boxing', dose: '3 min', seconds: 180, stresses: ['shoulder'], gentle: false,
    steps: ['Stand in a boxing stance.', 'Throw easy jabs and crosses, keep moving.', 'Go 3 rounds of 1 min.'] },
  { id: 'buddy', name: 'Tell a buddy why', dose: '1 min', stresses: [], gentle: true, isReason: true,
    steps: ['Write why you are skipping today.', 'It goes in your log (shared with family in Phase 3).', 'Be honest, Kara won’t judge.'] },
];

// Sorted for the Skip screen: the best fits first, then dimmed ones (sore joint or not for gentle mode).
// The default pick never loads a sore joint. "Tell a buddy why" is a reason, so it is never the default.
export function pickMissions(checkin = {}, profile = {}) {
  const pain = checkin.pain || {};
  const sore = Object.keys(pain).filter((j) => pain[j]);
  const rated = MISSIONS.map((m) => {
    const hurts = m.stresses.filter((j) => sore.includes(j));
    const blocked = profile.gentleMode && !m.gentle;
    const dim = hurts.length > 0 || blocked;
    const why = hurts.length ? `Loads your ${hurts.join(', ')}` : blocked ? 'Not in gentle mode' : null;
    // Low energy: easiest first (walk, stretch). Sore back: back-friendly core work moves up.
    let score = 0;
    if (checkin.energy === 'low' && m.seconds) score += 2;
    if (sore.includes('back') && m.backFriendly) score += 1;
    if (m.isReason) score -= 10;
    return { ...m, dim, why, score };
  });
  const list = [...rated.filter((m) => !m.dim).sort((a, b) => b.score - a.score), ...rated.filter((m) => m.dim)];
  return { list, defaultId: list.find((m) => !m.dim && !m.isReason)?.id ?? null };
}
