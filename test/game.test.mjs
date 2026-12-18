import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blank, canMove, move, slide, spawnTile } from '../game.mjs';
const row = (...values) => [...values, ...Array(16 - values.length).fill(0)];
const column = (...values) => blank().map((_, i) => i % 4 ? 0 : values[i / 4]);

test('pairs merge only once per swipe, with score credited exactly once', () => {
  const start = row(2, 2, 4, 4);
  const result = slide(start, 'left');
  assert.deepEqual(result.board, row(4, 8));
  assert.deepEqual(result.merged, [0, 1]);
  assert.equal(result.points, 12);
  assert.deepEqual(start, row(2, 2, 4, 4));
});

test('three equal tiles pair from the leading end', () => {
  assert.deepEqual(slide(row(2, 2, 2, 0), 'left').board, row(4, 2));
  assert.deepEqual(slide(row(2, 2, 2, 0), 'right').board, row(0, 0, 2, 4));
  assert.deepEqual(slide(column(2, 2, 2, 0), 'up').board, column(4, 2, 0, 0));
  assert.deepEqual(slide(column(2, 2, 2, 0), 'down').board, column(0, 0, 2, 4));
});

test('rows do not merge across the edge', () => {
  const start = row(2, 4, 8, 16, 16, 8, 4, 2);
  assert.equal(slide(start, 'left').changed, false);
  assert.equal(slide(start, 'right').changed, false);
});

test('a no-op never draws or adds a tile', () => {
  const start = row(2, 4);
  const result = move(start, 'left', () => assert.fail('spawned during invalid move'));
  assert.equal(result.index, -1);
  assert.deepEqual(result.board, start);
});

test('valid slide spawns exactly one tile, 2 or 4, only in an empty cell', () => {
  let calls = 0;
  const result = move(row(0, 2, 2), 'left', () => ++calls === 1 ? 0 : 0.99);
  assert.deepEqual(result.board, row(4, 4));
  assert.equal(result.points, 4);
  assert.equal(result.index, 1);
  assert.equal(spawnTile(blank(), () => 0).board[0], 2);
});

test('full board is playable if and only if an adjacent legal pair exists', () => {
  const stuck = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
  assert.equal(canMove(stuck), false);
  const pair = stuck.slice();
  pair[4] = 2;
  assert.equal(canMove(pair), true);
  assert.equal(spawnTile(stuck).index, -1);
});
