import { useEffect, useRef } from "react";

/** Plays a brief, mechanical-sounding click on mouse presses. */
export function ClickSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const getCtx = () => {
      if (!ctxRef.current) {
        const AC =
          (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
            .AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) ctxRef.current = new AC();
      }
      return ctxRef.current;
    };

    const playClick = () => {
      const ctx = getCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const now = ctx.currentTime;

      // A filtered noise transient gives the click a physical, non-tonal snap.
      const sampleCount = Math.ceil(ctx.sampleRate * 0.025);
      const clickBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const samples = clickBuffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index += 1) {
        samples[index] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const osc = ctx.createOscillator();
      const noiseGain = ctx.createGain();
      const toneGain = ctx.createGain();

      noise.buffer = clickBuffer;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1900, now);
      filter.Q.setValueAtTime(0.8, now);
      noiseGain.gain.setValueAtTime(0.12, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(1050, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);
      toneGain.gain.setValueAtTime(0.06, now);
      toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      noise.connect(filter).connect(noiseGain).connect(ctx.destination);
      osc.connect(toneGain).connect(ctx.destination);
      noise.start(now);
      osc.start(now);
      osc.stop(now + 0.035);
    };

    const handler = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button === 0) playClick();
    };
    window.addEventListener("pointerdown", handler, { passive: true });
    return () => window.removeEventListener("pointerdown", handler);
  }, []);

  return null;
}
