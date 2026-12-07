// Tiny WebAudio sound effects, generated live so the game needs no audio files.
let context = null;
let enabled = true;
function ensureContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}
function tone(freq, start, length, type = 'sine', gain = 0.08) {
  if (!enabled) return;
  const ctx = ensureContext(), osc = ctx.createOscillator(), amp = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ctx.currentTime + start);
  amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + start); osc.stop(ctx.currentTime + start + length + 0.05);
}
export const sounds = {
  click: () => tone(620, 0, 0.12, 'triangle', 0.045),
  pickup: () => { tone(660, 0, 0.16, 'triangle'); tone(880, 0.09, 0.2, 'triangle'); },
  success: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.07)),
  bell: () => { tone(392, 0, 1.4, 'sine', 0.12); tone(587, 0, 1.1, 'sine', 0.06); tone(784, 0.02, 0.8, 'sine', 0.04); },
  gull: () => { tone(1180, 0, 0.16, 'sawtooth', 0.025); tone(920, 0.14, 0.22, 'sawtooth', 0.025); },
  unlock: () => { tone(330, 0, 0.14, 'square', 0.035); tone(520, 0.13, 0.25, 'triangle', 0.07); },
  toggle() { enabled = !enabled; return enabled; },
  get enabled() { return enabled; },
};
