import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hintDirection, shuffleBoard } from '../board-tools.mjs';
import { canMove } from '../game.mjs';

const stuck = [2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];

test('a hint prioritizes legal moves opening more space without mutating the board', () => {
  const start = [2,2,4,4,...Array(12).fill(0)];
  assert.equal(hintDirection(start), 'left');
  assert.deepEqual(start.slice(0,4), [2,2,4,4]);
  assert.equal(hintDirection(stuck), null);
});

test('shuffle preserves the tiles and can restore a playable position', () => {
  const result = shuffleBoard(stuck, () => 0);
  assert.ok(canMove(result));
  assert.notDeepEqual(result, stuck);
  assert.deepEqual(result.slice().sort(), stuck.slice().sort());
});

test('shuffle cannot change identical tiles or loop indefinitely', () => {
  let attempts = 0;
  assert.equal(shuffleBoard(Array(16).fill(2), () => { attempts++; return 0; }), null);
  assert.equal(attempts, 32 * 15);
});
