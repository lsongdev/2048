import { blank, canMove, move, spawnTile } from './game.mjs?v=3';
import { hintDirection, shuffleBoard } from './board-tools.mjs';
import { isSoundEnabled, setSoundEnabled, playSound } from './sound.mjs';

const key = '2048-save-v1';
const boardNode = document.querySelector('#board');
const scoreNode = document.querySelector('#score');
const bestNode = document.querySelector('#best');
const status = document.querySelector('#status');
const undo = document.querySelector('#undo');
const sound = document.querySelector('#sound');
const shuffle = document.querySelector('#shuffle');
const hint = document.querySelector('#hint');
function renderSound() {
  const enabled = isSoundEnabled();
  sound.setAttribute('aria-pressed', String(enabled));
  sound.title = enabled ? '关闭音效' : '开启音效';
}
sound.addEventListener('click', () => {
  setSoundEnabled(!isSoundEnabled());
  renderSound();
  if (isSoundEnabled()) playSound('move');
});
const restartClick = document.querySelector('#new-game');
const restart = document.querySelector('#restart');
const cells = Array.from({ length: 16 }, () => {
  const cell = document.createElement('span');
  cell.className = 'cell';
  boardNode.append(cell);
  return cell;
});

function newBoard() {
  return spawnTile(spawnTile(blank()).board).board;
}

const validBoard = value => Array.isArray(value) && value.length === 16 && value.every(
  tile => tile === 0 || (Number.isSafeInteger(tile) && tile >= 2 && Number.isInteger(Math.log2(tile))),
) && value.some(Boolean);
const validScore = value => Number.isSafeInteger(value) && value >= 0;
function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    if (!validBoard(parsed?.board) || !validScore(parsed.score)) return null;
    const previous = validBoard(parsed.previous?.board) && validScore(parsed.previous.score) ? parsed.previous : null;
    return { board: parsed.board, score: parsed.score, best: Math.max(parsed.score, validScore(parsed.best) ? parsed.best : 0), previous };
  } catch {
    return null;
  }
}
let state = load() ?? { board: newBoard(), score: 0, best: 0, previous: null };

function render(merged = [], spawned = -1, message) {
  const { board, score, best, previous } = state;
  scoreNode.value = score;
  bestNode.value = best;
  undo.disabled = !previous;
  const terminal = !canMove(board);
  hint.disabled = terminal;
  status.textContent = message ?? (terminal ? '没有可用的移动了 · 可打乱、撤销或开新局' : '滑动棋盘，或按方向键');
  cells.forEach((cell, i) => {
    const tile = board[i];
    cell.textContent = tile || '';
    cell.dataset.tile = tile;
    // A fresh class transition replays the animation even for consecutive merges in one cell.
    cell.className = tile > 2048 ? 'cell big' : 'cell';
  });
  if (merged.length || spawned !== -1) {
    // The small fixed-size board only forces layout once per input.
    void boardNode.offsetWidth;
    for (const i of merged) cells[i].classList.add('appeared');
    if (spawned !== -1) cells[spawned].classList.add('appeared');
  }
  try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Private mode or storage limit. */ }
}

function play(direction) {
  if (restart.open) return;
  const { board, score, best } = state;
  const result = move(board, direction);
  if (!result.changed) return;
  const total = score + result.points;
  state = { board: result.board, score: total, best: Math.max(total, best), previous: { board, score } };
  const reached = !board.some(tile => tile >= 2048) && state.board.includes(2048);
  playSound(reached ? 'win' : !canMove(state.board) ? 'end' : result.points ? 'merge' : 'move');
  render(result.merged, result.index, reached ? '合成了 2048！还可以继续挑战。' : undefined);
}
function freshGame() {
  state = { board: newBoard(), score: 0, best: state.best, previous: null };
  render();
}
undo.onclick = () => {
  if (!state.previous) return;
  state = { ...state.previous, best: state.best, previous: null };
  playSound('undo');
  render([], -1, '已撤销上一步');
};
shuffle.addEventListener('click', () => {
  const { board, score } = state;
  const next = shuffleBoard(board);
  if (!next) {
    render([], -1, '这次没找到可移动的排法，再试一次');
    return;
  }
  state = { ...state, board: next, previous: { board, score } };
  playSound('undo');
  render([], -1, '已打乱 · 数字和积分不变');
});
const directionNames = { left: '← 左', right: '右 →', up: '↑ 上', down: '↓ 下' };
hint.addEventListener('click', () => {
  const direction = hintDirection(state.board);
  if (direction) status.textContent = '建议往' + directionNames[direction] + '滑';
});
restartClick.onclick = () => {
  if (!canMove(state.board)) freshGame();
  else {
    restart.returnValue = 'cancel';
    restart.showModal();
  }
};
restart.addEventListener('close', () => {
  if (restart.returnValue === 'restart') freshGame();
});

const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
window.addEventListener('keydown', event => {
  if (!Object.hasOwn(arrows, event.key) || event.altKey || event.ctrlKey || event.metaKey || restart.open) return;
  event.preventDefault();
  if (!event.repeat) play(arrows[event.key]);
});

let gesture;
boardNode.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  boardNode.setPointerCapture(event.pointerId);
});
boardNode.addEventListener('pointerup', event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
  gesture = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
  play(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
});
function cancelGesture(event) {
  if (gesture?.id === event.pointerId) gesture = null;
}
boardNode.addEventListener('pointercancel', cancelGesture);
boardNode.addEventListener('lostpointercapture', cancelGesture);

renderSound();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
