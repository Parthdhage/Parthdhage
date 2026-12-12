import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStreaks } from './streaks.mjs';
const days = counts => counts.map((count, index) => [String(index), count]);
test('active today counts the current run', () => assert.deepEqual(calculateStreaks(days([1,0,2,3])), {current:2,longest:2}));
test('an empty today preserves a run ending yesterday', () => assert.deepEqual(calculateStreaks(days([1,2,0])), {current:2,longest:2}));
test('an empty yesterday ends the run', () => assert.deepEqual(calculateStreaks(days([4,0,0])), {current:0,longest:1}));
test('a full prior-year run is not converted from -1 to zero', () => assert.deepEqual(calculateStreaks(days([...Array(364).fill(1),0])), {current:364,longest:364}));
test('empty input has no streak', () => assert.deepEqual(calculateStreaks([]), {current:0,longest:0}));
