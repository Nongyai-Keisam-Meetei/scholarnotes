// Soft confirmation sounds. Call only from a click or tap handler (browser-only).
let ctx: AudioContext | null = null;

function tone(ac: AudioContext, freq: number, start: number, length: number) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.06, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export function playFeedbackSound(kind: 'on' | 'off') {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime;
    if (kind === 'on') {
      tone(ctx, 660, t, 0.12);
      tone(ctx, 990, t + 0.08, 0.18);
    } else {
      tone(ctx, 440, t, 0.12);
    }
  } catch {
    // Sound is optional feedback; ignore browsers that block or lack it.
  }
}
