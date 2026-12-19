"use client";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  // Ambient site pad nodes
  private ambientGain: GainNode | null = null;
  private ambientStarted = false;

  // Intro cinema bed nodes
  private introBedGain: GainNode | null = null;
  private introBedOscs: OscillatorNode[] = [];

  private enabled = false;
  private detachUnlockListeners: (() => void) | null = null;
  private unlockListeners = new Set<() => void>();

  private buildReverbImpulse(ctx: AudioContext, seconds = 1.6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        const env = Math.exp(-t / 0.48) * (t < 0.012 ? t / 0.012 : 1);
        lp += (Math.random() * 2 - 1 - lp) * 0.32;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx({ latencyHint: "interactive" });
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 6;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.16;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      const reverbNode = ctx.createConvolver();
      reverbNode.buffer = this.buildReverbImpulse(ctx, 1.5);

      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.34;

      masterGain.connect(compressor);
      reverbNode.connect(reverbGain);
      reverbGain.connect(masterGain);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.masterGain = masterGain;
      this.reverbNode = reverbNode;
      this.reverbGain = reverbGain;
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.ambientStarted) return;
    this.ambientStarted = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 540;
    filter.Q.value = 0.7;

    // Slow breathing LFO on pad cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.13;
    filter.connect(ambientGain);
    ambientGain.connect(this.masterGain);
    if (this.reverbNode) {
      ambientGain.connect(this.reverbNode);
    }
    this.ambientGain = ambientGain;

    // Warm dark-ambient A-minor9 chord (A2, E3, B3, C4)
    const freqs = [110, 164.81, 246.94, 261.63];
    const gains = [0.34, 0.24, 0.14, 0.11];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gains[idx];
      osc.connect(g);
      g.connect(filter);
      osc.start();

      if (idx > 0) {
        const detune = ctx.createOscillator();
        detune.type = "sine";
        detune.frequency.value = freq * 1.003;
        const dg = ctx.createGain();
        dg.gain.value = gains[idx] * 0.45;
        detune.connect(dg);
        dg.connect(filter);
        detune.start();
      }
    });
  }

  /**
   * Attempts to unlock AudioContext without a new gesture (works when browser
   * engagement allows autoplay or immediately after a user click like ▶ INTRO).
   */
  public async tryAutoEnable(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
    } catch {
      return false;
    }

    if (ctx.state === "running") {
      this.enabled = true;
      this.startAmbient();
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.92, ctx.currentTime, 0.08);
      return true;
    }
    return false;
  }

  private disarmGestureUnlock() {
    if (this.detachUnlockListeners) {
      this.detachUnlockListeners();
      this.detachUnlockListeners = null;
    }
  }

  private armGestureUnlock() {
    if (
      this.detachUnlockListeners ||
      typeof window === "undefined" ||
      typeof window.addEventListener !== "function"
    ) {
      return;
    }

    const onGesture = (event: Event) => {
      if (!this.enabled) {
        this.disarmGestureUnlock();
        return;
      }

      const target = event.target as HTMLElement | null;
      if (target?.closest?.("[data-sound-toggle]")) {
        return;
      }

      const ctx = this.ensureContext();
      if (!ctx) return;

      void ctx
        .resume()
        .then(() => {
          if (!this.enabled || ctx.state !== "running") return;
          this.disarmGestureUnlock();
          this.startAmbient();
          if (this.masterGain) {
            const now = ctx.currentTime;
            this.masterGain.gain.cancelScheduledValues(now);
            this.masterGain.gain.setTargetAtTime(0.92, now, 0.06);
          }
          this.unlockListeners.forEach((cb) => cb());
        })
        .catch(() => {});
    };

    const events = ["pointerdown", "touchstart", "keydown", "click"] as const;
    events.forEach((evt) =>
      window.addEventListener(evt, onGesture, { capture: true, passive: true })
    );

    this.detachUnlockListeners = () => {
      events.forEach((evt) =>
        window.removeEventListener(evt, onGesture, { capture: true })
      );
    };
  }

  public onContextUnlocked(callback: () => void): () => void {
    this.unlockListeners.add(callback);
    return () => {
      this.unlockListeners.delete(callback);
    };
  }

  public setEnabled(next: boolean, playConfirmChime = true) {
    this.enabled = next;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    if (next) {
      this.startAmbient();
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(this.masterGain.gain.value, 0.001),
        now
      );
      this.masterGain.gain.linearRampToValueAtTime(0.92, now + 0.18);
      if (ctx.state !== "running") {
        this.armGestureUnlock();
      } else {
        this.disarmGestureUnlock();
      }
      if (playConfirmChime) {
        this.playZoneChime();
      }
    } else {
      this.disarmGestureUnlock();
      this.stopIntroBed();
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.18);
    }
  }

  public isEnabled() {
    return this.enabled;
  }

  public duckAmbient(ducked: boolean) {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setTargetAtTime(ducked ? 0.045 : 0.13, now, 0.12);
  }

  /** Continuous cinematic tension pulse bed for the 5.65s intro film */
  public startIntroBed() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.stopIntroBed();
    this.duckAmbient(true);

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 16.5);
    filter.Q.value = 1.4;

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, now);
    bedGain.gain.linearRampToValueAtTime(0.18, now + 0.35);

    filter.connect(bedGain);
    bedGain.connect(this.masterGain);
    if (this.reverbNode) bedGain.connect(this.reverbNode);

    const oscSub = ctx.createOscillator();
    oscSub.type = "sine";
    oscSub.frequency.setValueAtTime(55, now); // A1 sub

    const oscSaw = ctx.createOscillator();
    oscSaw.type = "sawtooth";
    oscSaw.frequency.setValueAtTime(110, now); // A2
    const sawGain = ctx.createGain();
    sawGain.gain.value = 0.28;

    const oscFifth = ctx.createOscillator();
    oscFifth.type = "triangle";
    oscFifth.frequency.setValueAtTime(164.81, now); // E3
    const fifthGain = ctx.createGain();
    fifthGain.gain.value = 0.22;

    oscSub.connect(filter);
    oscSaw.connect(sawGain);
    sawGain.connect(filter);
    oscFifth.connect(fifthGain);
    fifthGain.connect(filter);

    oscSub.start(now);
    oscSaw.start(now);
    oscFifth.start(now);

    this.introBedGain = bedGain;
    this.introBedOscs = [oscSub, oscSaw, oscFifth];
  }

  public stopIntroBed() {
    const ctx = this.ctx;
    const bedGain = this.introBedGain;
    const oscs = this.introBedOscs;
    this.introBedGain = null;
    this.introBedOscs = [];
    this.duckAmbient(false);

    if (!ctx || !bedGain) return;
    const now = ctx.currentTime;
    try {
      bedGain.gain.cancelScheduledValues(now);
      bedGain.gain.setValueAtTime(Math.max(bedGain.gain.value, 0.0001), now);
      bedGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      oscs.forEach((o) => {
        try {
          o.stop(now + 0.28);
        } catch {
          // ignore already stopped
        }
      });
    } catch {
      // ignore teardown errors
    }
  }

  /** Rich, synced 14-beat cinematic sound design for the full 18s 8-chapter V3Intro film */
  public playIntroBeat(
    beat: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const sendTone = (
      type: OscillatorType,
      fStart: number,
      fEnd: number,
      startOffset: number,
      duration: number,
      peakGain: number,
      wet = true
    ) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = now + startOffset;
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, t0);
      if (fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, fEnd),
          t0 + duration
        );
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(
        peakGain,
        t0 + Math.min(0.014, duration * 0.2)
      );
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      osc.connect(g);
      g.connect(this.masterGain!);
      if (wet && this.reverbNode) g.connect(this.reverbNode);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    };

    const sendNoise = (
      startOffset: number,
      duration: number,
      freqStart: number,
      freqEnd: number,
      peakGain: number,
      stutterRate = 0
    ) => {
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const gate =
          stutterRate > 0 && Math.floor(i / stutterRate) % 2 === 1 ? 0.12 : 1;
        data[i] = (Math.random() * 2 - 1) * gate;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      const t0 = now + startOffset;
      filter.frequency.setValueAtTime(freqStart, t0);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(80, freqEnd),
        t0 + duration
      );
      filter.Q.value = 1.4;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peakGain, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain!);
      if (this.reverbNode) g.connect(this.reverbNode);
      src.start(t0);
      src.stop(t0 + duration + 0.02);
    };

    switch (beat) {
      case 1: {
        // 00:00 — Figma crosshair lock + precision clicks + tension riser
        sendTone("triangle", 1100, 420, 0.02, 0.055, 0.14, false);
        sendTone("triangle", 1420, 560, 0.14, 0.045, 0.11, false);
        sendTone("sawtooth", 180, 540, 0.18, 0.72, 0.075, true);
        sendNoise(0.55, 0.36, 400, 3200, 0.11);
        break;
      }
      case 2: {
        // 00:01 — Light Flash HELLO.
        sendTone("sine", 130, 36, 0, 0.36, 0.42, false);
        sendNoise(0, 0.075, 2800, 750, 0.24);
        sendTone("triangle", 440, 440, 0.01, 0.65, 0.14, true);
        sendTone("sine", 659.25, 659.25, 0.03, 0.68, 0.12, true);
        sendTone("sine", 987.77, 987.77, 0.06, 0.72, 0.09, true);
        [0.04, 0.08, 0.12, 0.16, 0.2].forEach((offset, idx) => {
          sendTone("triangle", 760 + idx * 95, 380, offset, 0.032, 0.085, false);
        });
        break;
      }
      case 3: {
        // 00:02 — Dark Polarity + White Silhouette I'M
        sendTone("sine", 115, 34, 0, 0.45, 0.44, false);
        sendTone("sawtooth", 110, 55, 0, 0.4, 0.13, true);
        sendNoise(0, 0.12, 1600, 340, 0.18);
        sendTone("sine", 220, 220, 0.04, 0.72, 0.12, true);
        break;
      }
      case 4: {
        // 00:03 — THANH VINH Horizontal Glitch Cut
        sendTone("sine", 145, 38, 0, 0.26, 0.38, false);
        sendNoise(0, 0.42, 3400, 480, 0.28, 520);
        sendTone("square", 980, 190, 0.02, 0.11, 0.14, false);
        sendTone("sawtooth", 640, 1280, 0.14, 0.09, 0.12, false);
        sendTone("square", 420, 140, 0.26, 0.12, 0.12, false);
        sendTone("sine", 329.63, 329.63, 0.34, 0.42, 0.13, true);
        break;
      }
      case 5: {
        // 00:04 — NEXT GEN / FRONTEND Editorial Split
        sendTone("sine", 118, 42, 0, 0.28, 0.34, false);
        sendTone("triangle", 329.63, 329.63, 0.02, 0.44, 0.13, true);
        sendTone("sine", 128, 44, 0.14, 0.28, 0.32, false);
        sendTone("triangle", 493.88, 493.88, 0.15, 0.52, 0.13, true);
        sendNoise(0.32, 0.58, 520, 3800, 0.16);
        break;
      }
      case 6: {
        // 00:05 — AI ENGINEER Light Polarity Impact
        sendTone("sine", 140, 34, 0, 0.45, 0.44, false);
        sendNoise(0, 0.09, 3400, 820, 0.22);
        sendTone("triangle", 440, 440, 0.02, 0.6, 0.13, true);
        sendTone("sine", 659.25, 659.25, 0.04, 0.6, 0.11, true);
        break;
      }
      case 7: {
        // 00:06 — Portrait Camera Shutter Flash
        sendNoise(0, 0.07, 4200, 900, 0.22);
        sendTone("sine", 110, 48, 0, 0.22, 0.32, false);
        sendNoise(0.25, 0.5, 600, 2600, 0.12);
        break;
      }
      case 8: {
        // 00:07 — FRONTEND DEVELOPER + heavy OUTDATED stamp slam
        sendTone("sine", 160, 28, 0.24, 0.36, 0.5, false);
        sendNoise(0.24, 0.12, 2200, 320, 0.32);
        sendTone("square", 210, 52, 0.24, 0.14, 0.16, false);
        break;
      }
      case 9: {
        // 00:08–00:10 — ECG Heartbeat pulses slowing down -> iconic flatline tone
        sendTone("sine", 1046.5, 1046.5, 0.05, 0.11, 0.16, false);
        sendTone("sine", 1046.5, 1046.5, 0.62, 0.13, 0.15, false);
        // Sustained medical flatline tone (1.05s)
        const flatOsc = ctx.createOscillator();
        const flatGain = ctx.createGain();
        const tFlat = now + 1.18;
        flatOsc.type = "sine";
        flatOsc.frequency.setValueAtTime(987.77, tFlat);
        flatGain.gain.setValueAtTime(0.0001, tFlat);
        flatGain.gain.linearRampToValueAtTime(0.14, tFlat + 0.02);
        flatGain.gain.setValueAtTime(0.14, tFlat + 0.92);
        flatGain.gain.exponentialRampToValueAtTime(0.0001, tFlat + 1.12);
        flatOsc.connect(flatGain);
        flatGain.connect(this.masterGain);
        flatOsc.start(tFlat);
        flatOsc.stop(tFlat + 1.15);
        break;
      }
      case 10: {
        // 00:10 — Glitch tear shattering R.I.P. flatline
        sendNoise(0, 0.44, 3800, 420, 0.3, 460);
        sendTone("square", 860, 140, 0, 0.15, 0.16, false);
        sendTone("sawtooth", 320, 1180, 0.16, 0.14, 0.14, false);
        break;
      }
      case 11: {
        // 00:11 — REBOOTED AS [AI] ENGINEER 2026— (system power-up)
        sendTone("sine", 130, 38, 0, 0.4, 0.44, false);
        sendTone("triangle", 220, 440, 0, 0.22, 0.14, true);
        sendTone("sine", 554.37, 554.37, 0.08, 0.65, 0.12, true);
        sendTone("sine", 880, 880, 0.14, 0.72, 0.11, true);
        break;
      }
      case 12: {
        // 00:12–00:14 — AI-FIRST Hyper-Speed 3D Orbit Acceleration + Polarity Flash
        // 1. Sub launch hit
        sendTone("sine", 130, 38, 0, 0.32, 0.38, false);
        // 2. Continuous rising turbine / air-whoosh sweep expressing speed ramp-up (2.05s)
        sendNoise(0, 2.02, 260, 5200, 0.24);
        sendTone("sawtooth", 120, 880, 0.05, 1.96, 0.12, true);
        sendTone("triangle", 240, 1420, 0.12, 1.88, 0.085, true);
        // 3. Accelerating rhythmic card-whip ticks (spacing shrinks as orbit accelerates)
        const whipOffsets = [
          0.06, 0.3, 0.5, 0.67, 0.82, 0.95, 1.06, 1.16, 1.25, 1.33, 1.4, 1.46,
          1.52, 1.57, 1.62, 1.67, 1.71, 1.75, 1.79, 1.83, 1.87, 1.91,
        ];
        whipOffsets.forEach((off, idx) => {
          const ratio = idx / (whipOffsets.length - 1);
          const f0 = 380 + ratio * 1350;
          const dur = Math.max(0.022, 0.055 - ratio * 0.03);
          const gain = 0.08 + ratio * 0.095;
          sendTone("triangle", f0, f0 * 0.55, off, dur, gain, false);
          if (idx % 2 === 0) {
            sendNoise(off, dur * 1.4, 1200 + ratio * 3200, 500 + ratio * 1600, 0.09 + ratio * 0.08);
          }
        });
        // 4. Crisp Dark -> Light polarity flash snap at 1.05s
        sendTone("sine", 155, 36, 1.05, 0.32, 0.44, false);
        sendNoise(1.05, 0.085, 3600, 900, 0.26);
        break;
      }
      case 13: {
        // 00:14–00:15 — HUMAN CRAFT -> AI SPEED sweep
        sendTone("sine", 132, 36, 0, 0.36, 0.42, false);
        sendTone("triangle", 329.63, 329.63, 0.02, 0.48, 0.12, true);
        // Speed swoosh into AI SPEED
        sendNoise(0.95, 0.34, 480, 4200, 0.22);
        sendTone("sine", 150, 40, 1.05, 0.38, 0.42, false);
        sendTone("triangle", 493.88, 493.88, 1.08, 0.56, 0.13, true);
        break;
      }
      case 14: {
        // 00:16–00:17 — 08 / 08 SIGNATURE Finale chord resolution
        sendTone("sine", 145, 34, 0, 0.6, 0.48, false);
        sendNoise(0, 0.1, 3600, 900, 0.22);
        const finaleChord = [220, 329.63, 440, 554.37, 659.25, 987.77];
        finaleChord.forEach((f, idx) => {
          sendTone(
            idx < 2 ? "triangle" : "sine",
            f,
            f,
            idx * 0.022,
            1.5,
            idx < 2 ? 0.13 : 0.09,
            true
          );
        });
        break;
      }
    }
  }

  public playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.055);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playKey() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const jitter = (Math.random() - 0.5) * 90;
    osc.frequency.setValueAtTime(920 + jitter, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.028);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playDrop(step = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const base = 360 + (step % 5) * 48;
    osc.type = "sine";
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.055);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);

    osc.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbNode) gain.connect(this.reverbNode);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playZoneChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const notes = [440, 554.37, 659.25]; // A4, C#5, E5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.045;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.095, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  public playShutter() {
    this.playIntroBeat(2);
  }

  public playGlitchBurst() {
    this.playIntroBeat(4);
  }

  private sanitizeParticleFreq(freq: number): number {
    return Number.isFinite(freq) && freq >= 80 && freq <= 4000 ? freq : 523.25;
  }

  private triggerOneShotTone(
    ctx: AudioContext,
    masterGain: GainNode,
    opts: {
      type: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      freqRampDuration?: number;
      startOffset: number;
      attack: number;
      decayEnd: number;
      stopOffset: number;
      peakGain: number;
      wet: boolean;
    }
  ) {
    const start = ctx.currentTime + opts.startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freqStart, start);
    if (opts.freqEnd !== undefined && opts.freqEnd !== opts.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqEnd),
        start + (opts.freqRampDuration ?? opts.decayEnd)
      );
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(opts.peakGain, start + opts.attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + opts.decayEnd);

    osc.connect(gain);
    gain.connect(masterGain);
    if (opts.wet && this.reverbNode) {
      gain.connect(this.reverbNode);
    }
    osc.start(start);
    osc.stop(start + opts.stopOffset);
  }

  /** Crystalline particle brush grain with optional velocity-reactive airy whoosh */
  public playParticleGrain({
    frequencyHz,
    intensity,
    speed,
    withWhoosh = false,
  }: {
    frequencyHz: number;
    intensity: number;
    speed: number;
    withWhoosh?: boolean;
  }): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const baseFreq = this.sanitizeParticleFreq(frequencyHz);
    const int = Number.isFinite(intensity)
      ? Math.min(1, Math.max(0.05, intensity))
      : 0.4;
    const spd = Number.isFinite(speed) ? Math.min(1, Math.max(0, speed)) : 0.3;
    const primaryDecay = 0.14 + int * 0.08;

    // Primary crystalline grain
    this.triggerOneShotTone(ctx, this.masterGain, {
      type: "sine",
      freqStart: baseFreq,
      freqEnd: baseFreq * 1.008,
      freqRampDuration: 0.13,
      startOffset: 0,
      attack: 0.008,
      decayEnd: primaryDecay,
      stopOffset: primaryDecay + 0.02,
      peakGain: 0.032 + int * 0.045,
      wet: true,
    });

    // Harmonic sparkle overtone (fifth harmonic)
    this.triggerOneShotTone(ctx, this.masterGain, {
      type: "triangle",
      freqStart: baseFreq * 1.5,
      startOffset: 0,
      attack: 0.006,
      decayEnd: 0.09,
      stopOffset: 0.11,
      peakGain: 0.012 + int * 0.018,
      wet: true,
    });

    if (withWhoosh) {
      const now = ctx.currentTime;
      const duration = 0.095;
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900 + spd * 1400, now);
      filter.frequency.exponentialRampToValueAtTime(
        420 + spd * 600,
        now + duration
      );
      filter.Q.value = 1.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018 + spd * 0.032, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      if (this.reverbNode) {
        gain.connect(this.reverbNode);
      }
      src.start(now);
      src.stop(now + 0.12);
    }
  }

  /** Click/tap shockwave sub-pulse + 3-note staggered A-minor9 shimmer */
  public playParticleBurst(chordHz: readonly [number, number, number]): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    // Warm tactile sub-pulse
    this.triggerOneShotTone(ctx, this.masterGain, {
      type: "sine",
      freqStart: 135,
      freqEnd: 58,
      freqRampDuration: 0.16,
      startOffset: 0,
      attack: 0.006,
      decayEnd: 0.16,
      stopOffset: 0.18,
      peakGain: 0.12,
      wet: false,
    });

    // 3-note staggered A-minor9 shimmer
    for (let idx = 0; idx < chordHz.length; idx++) {
      const freq = this.sanitizeParticleFreq(chordHz[idx]);
      this.triggerOneShotTone(ctx, this.masterGain, {
        type: idx === 0 ? "sine" : "triangle",
        freqStart: freq,
        startOffset: idx * 0.032,
        attack: 0.012,
        decayEnd: 0.48,
        stopOffset: 0.51,
        peakGain: Math.max(0.01, 0.068 - idx * 0.01),
        wet: true,
      });
    }
  }

  /** Quiet 2-note crystalline lock cue when particles settle into formation */
  public playParticleSettle(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const notes = [
      { freq: 659.25, offset: 0, gain: 0.048 }, // E5
      { freq: 987.77, offset: 0.055, gain: 0.036 }, // B5
    ];

    for (const note of notes) {
      this.triggerOneShotTone(ctx, this.masterGain, {
        type: "sine",
        freqStart: note.freq,
        startOffset: note.offset,
        attack: 0.012,
        decayEnd: 0.36,
        stopOffset: 0.39,
        peakGain: note.gain,
        wet: true,
      });
    }
  }
}

export const soundEngine = new SoundEngine();
