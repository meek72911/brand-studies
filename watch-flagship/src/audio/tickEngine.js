/**
 * Synthesizes an ultra-subtle 28,800 vph (4 Hz / 8 beats per second) mechanical
 * Swiss lever escapement sound using Web Audio API — zero external audio files.
 */
export function createTickEngine() {
  let ctx = null;
  let timer = null;
  let running = false;
  let beat = 0;
  let noiseBuf = null;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 0.014);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0022));
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playImpulse(isTick) {
    if (!ctx || !noiseBuf || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // 1. Crisp pallet-fork impulse click
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isTick ? 4200 : 3550, now);
    bp.Q.setValueAtTime(4.8, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isTick ? 0.085 : 0.068, now + 0.0008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);

    // 2. Tiny metallic jewel ping resonance
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isTick ? 1960 : 1720, now);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.018, now + 0.001);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  function start() {
    if (running) return true;
    const ac = ensureContext();
    if (!ac) return false;
    running = true;
    // 8 beats per second = 125ms interval (28,800 vph)
    playImpulse(true);
    timer = window.setInterval(() => {
      beat = (beat + 1) % 8;
      playImpulse(beat % 2 === 0);
    }, 125);
    return true;
  }

  function stop() {
    running = false;
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function toggle() {
    if (running) {
      stop();
      return false;
    }
    return start();
  }

  return {
    toggle,
    stop,
    isRunning: () => running,
  };
}
