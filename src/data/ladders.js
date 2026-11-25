// F23 ladders: home basics (pattern ladders) and calisthenics skills.
// A step unlocks after the top of its rep range is hit in every set, 2 sessions in a row.
import { BY_ID } from './exercises.js';

export const HOME_LADDERS = [
  { id: 'home_squat', name: 'Squat', steps: ['chair_sit_to_stand', 'bodyweight_squat', 'split_squat', 'bulgarian_split_squat'] },
  { id: 'home_push', name: 'Push', steps: ['wall_push_up', 'incline_push_up', 'knee_push_up', 'push_up'] },
  { id: 'home_hinge', name: 'Hinge', steps: ['glute_bridge', 'single_leg_glute_bridge', 'backpack_hip_thrust'] },
  { id: 'home_pull', name: 'Pull', steps: ['band_row', 'towel_door_row', 'inverted_row'] },
  { id: 'home_core', name: 'Core', steps: ['dead_bug', 'plank', 'side_plank'] },
  { id: 'home_balance', name: 'Balance and carry', steps: ['single_leg_stand', 'backpack_carry'] },
];

export const CALI_LADDERS = [
  { id: 'cali_push', name: 'Push', steps: ['incline_push_up', 'push_up', 'diamond_push_up', 'archer_push_up', 'one_arm_push_up'] },
  { id: 'cali_pull', name: 'Pull', steps: ['dead_hang', 'scapular_pull', 'negative_pull_up', 'band_assisted_pull_up', 'pull_up', 'chest_to_bar', 'muscle_up'] },
  { id: 'cali_dip', name: 'Dip', steps: ['bench_dip', 'support_hold', 'negative_dip', 'dips'] },
  { id: 'cali_legs', name: 'Legs', steps: ['bodyweight_squat', 'split_squat', 'bulgarian_split_squat', 'shrimp_squat', 'pistol_squat'] },
  { id: 'cali_core', name: 'Core', steps: ['plank', 'hollow_hold', 'tuck_l_sit', 'l_sit'] },
  { id: 'cali_handstand', name: 'Handstand', steps: ['wall_plank', 'wall_walk', 'wall_handstand', 'freestanding_handstand'] },
];

export const LADDERS = [...HOME_LADDERS, ...CALI_LADDERS];

// Easier / harder variant: the ladder neighbours first, then the exercise's own fields.
export function variants(id, ladders = LADDERS) {
  let easier = null, harder = null;
  for (const l of ladders) {
    const i = l.steps.indexOf(id);
    if (i < 0) continue;
    easier ??= l.steps[i - 1] ?? null;
    harder ??= l.steps[i + 1] ?? null;
  }
  const e = BY_ID[id];
  return { easier: easier ?? e?.easier ?? null, harder: harder ?? e?.harder ?? null };
}
