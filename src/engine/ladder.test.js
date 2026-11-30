import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ladderStep, ladderDay } from './ladder.js';

const L = { id: 'cali_push', steps: ['incline_push_up', 'push_up', 'diamond_push_up'] };

test('ladderStep with no sessions', () => {
  const result = ladderStep(L, []);
  assert.deepStrictEqual(result, { index: 0, exerciseId: 'incline_push_up', streak: 0, unlockedAt: [], toGo: 2 });
});

test('ladderStep with one full session', () => {
  const sessions = [
    {
      date: '2026-11-01',
      exercises: [
        {
          id: 'incline_push_up',
          sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }]
        }
      ]
    }
  ];
  const result = ladderStep(L, sessions);
  assert.deepStrictEqual(result, { index: 0, exerciseId: 'incline_push_up', streak: 1, unlockedAt: [], toGo: 1 });
});

test('ladderStep with two consecutive full sessions', () => {
  const sessions = [
    {
      date: '2026-11-01',
      exercises: [
        {
          id: 'incline_push_up',
          sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }]
        }
      ]
    },
    {
      date: '2026-11-03',
      exercises: [
        {
          id: 'incline_push_up',
          sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }]
        }
      ]
    }
  ];
  const result = ladderStep(L, sessions);
  assert.deepStrictEqual(result, { 
    index: 1, 
    exerciseId: 'push_up', 
    streak: 0, 
    toGo: 2,
    unlockedAt: [{ id: 'push_up', date: '2026-11-03' }] 
  });
});

test('ladderStep with reset streak', () => {
  const sessions = [
    {
      date: '2026-11-01',
      exercises: [
        {
          id: 'incline_push_up',
          sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }]
        }
      ]
    },
    {
      date: '2026-11-02',
      exercises: [
        {
          id: 'incline_push_up',
          sets: [{ reps: 14 }, { reps: 15 }, { reps: 15 }]
        }
      ]
    },
    {
      date: '2026-11-03',
      exercises: [
        {
          id: 'incline_push_up',
          sets: [{ reps: 15 }, { reps: 15 }, { reps: 15 }]
        }
      ]
    }
  ];
  const result = ladderStep(L, sessions);
  assert.deepStrictEqual(result, { index: 0, exerciseId: 'incline_push_up', streak: 1, unlockedAt: [], toGo: 1 });
});

test('ladderDay with empty sessions', () => {
  const result = ladderDay('Day A', [L], [], 4);
  assert.deepStrictEqual(result, { name: 'Day A', items: [{ id: 'incline_push_up', sets: 4, ladderId: 'cali_push' }] });
});