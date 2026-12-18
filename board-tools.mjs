import { canMove, slide } from './game.mjs?v=3';

const directions = ['left', 'down', 'up', 'right'];

export function hintDirection(board) {
  let best = null;
  for (const direction of directions) {
    const result = slide(board, direction);
    if (!result.changed) continue;
    const open = result.board.filter(value => value === 0).length;
    if (!best || open > best.open || (open === best.open && result.points > best.points)) {
      best = { direction, open, points: result.points };
    }
  }
  return best?.direction ?? null;
}

export function shuffleBoard(board, rand = Math.random) {
  for (let attempt = 0; attempt < 32; attempt++) {
    const shuffled = board.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.some((value, i) => value !== board[i]) && canMove(shuffled)) return shuffled;
  }
  return null;
}
