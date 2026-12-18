const pref = '2048-sound-v1';
const cues = {
  move: [[246.94, 0, .045, .035]],
  merge: [[392, 0, .075, .055], [523.25, .043, .09, .05]],
  win: [[523.25, 0, .09, .06], [659.25, .06, .1, .06], [783.99, .12, .14, .06]],
  end: [[293.66, 0, .07, .045], [196, .075, .12, .04]],
  undo: [[349.23, 0, .06, .04], [261.63, .045, .075, .04]],
};
let enabled = true;
try { enabled = localStorage.getItem(pref) !== 'off'; } catch {}
let context;
export const isSoundEnabled = () => enabled;
export function setSoundEnabled(value) {
  enabled = Boolean(value);
  try { localStorage.setItem(pref, enabled ? 'on' : 'off'); } catch {}
}
export function playSound(name) {
  if (!enabled || !Object.hasOwn(cues, name)) return;
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Audio) return;
  try {
    context ??= new Audio();
    const schedule = () => {
      if (!enabled || context.state !== 'running') return;
      const time = context.currentTime;
      for (const [frequency, offset, duration, volume] of cues[name]) {
        const start = time + offset;
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.type = 'sine';
        tone.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.linearRampToValueAtTime(volume, start + .008);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        tone.connect(gain).connect(context.destination);
        tone.onended = () => { tone.disconnect(); gain.disconnect(); };
        tone.start(start);
        tone.stop(start + duration + .005);
      }
    };
    if (context.state === 'running') schedule();
    else context.resume().then(schedule).catch(() => {});
  } catch { /* Audio restrictions must not interrupt play. */ }
}
