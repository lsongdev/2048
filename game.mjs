export const SIDE = 4;
export const blank = () => Array(SIDE ** 2).fill(0);

const lines = Object.fromEntries(['left', 'right', 'up', 'down'].map(direction => [
  direction,
  Array.from({ length: SIDE }, (_, i) => Array.from({ length: SIDE }, (_, j) => {
    if (direction === 'right' || direction === 'down') j = SIDE - 1 - j;
    return direction === 'left' || direction === 'right' ? i * SIDE + j : j * SIDE + i;
  })),
]));

export function slide(board, direction) {
  if (!Object.hasOwn(lines, direction)) throw new RangeError('Invalid direction');
  const next = blank();
  const merged = [];
  let points = 0;
  for (const indices of lines[direction]) {
    const values = indices.map(i => board[i]).filter(Boolean);
    for (let source = 0, target = 0; source < values.length; source++, target++) {
      const index = indices[target];
      let value = values[source];
      if (value === values[source + 1]) {
        value *= 2;
        points += value;
        merged.push(index);
        source++;
      }
      next[index] = value;
    }
  }
  return { board: next, points, merged, changed: next.some((value, i) => value !== board[i]) };
}

export function spawnTile(board, random = Math.random) {
  const empty = board.flatMap((value, i) => value ? [] : [i]);
  if (!empty.length) return { board, index: -1 };
  const next = board.slice();
  const index = empty[Math.floor(random() * empty.length)];
  next[index] = random() < 0.9 ? 2 : 4;
  return { board: next, index };
}

export const canMove = board => board.some((value, i) =>
  !value || (i % SIDE !== SIDE - 1 && value === board[i + 1]) || value === board[i + SIDE]);

export function move(board, direction, random = Math.random) {
  const result = slide(board, direction);
  if (!result.changed) return { ...result, index: -1 };
  return { ...result, ...spawnTile(result.board, random) };
}
