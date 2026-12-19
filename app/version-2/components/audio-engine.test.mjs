import test, { afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { soundEngine } from "./audio-engine.ts";

function createRecorder() {
  return {
    oscillators: [],
    bufferSources: [],
    filters: [],
    gains: [],
    paramCalls: [],
    reset() {
      this.oscillators.length = 0;
      this.bufferSources.length = 0;
      this.filters.length = 0;
      this.gains.length = 0;
      this.paramCalls.length = 0;
    },
  };
}

function createMockAudioContext(recorder) {
  const ctx = {
    sampleRate: 48000,
    currentTime: 10,
    state: "running",
    destination: { connect() {} },
    async resume() {
      ctx.state = "running";
    },
    createBuffer(channels, length, sampleRate) {
      const channelData = Array.from(
        { length: channels },
        () => new Float32Array(length)
      );
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData(ch) {
          return channelData[ch];
        },
      };
    },
    createDynamicsCompressor() {
      return {
        threshold: createAudioParam("compressor", "threshold", -24),
        knee: createAudioParam("compressor", "knee", 30),
        ratio: createAudioParam("compressor", "ratio", 12),
        attack: createAudioParam("compressor", "attack", 0.003),
        release: createAudioParam("compressor", "release", 0.25),
        connect(dest) {
          return dest;
        },
      };
    },
    createConvolver() {
      return {
        buffer: null,
        connect(dest) {
          return dest;
        },
      };
    },
    createGain() {
      const node = {
        gain: createAudioParam("gain", "gain", 1),
        connectedTo: [],
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
      };
      recorder.gains.push(node);
      return node;
    },
    createBiquadFilter() {
      const node = {
        type: "lowpass",
        frequency: createAudioParam("filter", "frequency", 350),
        Q: createAudioParam("filter", "Q", 1),
        connectedTo: [],
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
      };
      recorder.filters.push(node);
      return node;
    },
    createOscillator() {
      const osc = {
        type: "sine",
        frequency: createAudioParam("oscillator", "frequency", 440),
        startTime: null,
        stopTime: null,
        connectedTo: [],
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
        start(when = ctx.currentTime) {
          this.startTime = when;
        },
        stop(when = ctx.currentTime) {
          this.stopTime = when;
        },
      };
      recorder.oscillators.push(osc);
      return osc;
    },
    createBufferSource() {
      const src = {
        buffer: null,
        startTime: null,
        stopTime: null,
        connectedTo: [],
        connect(dest) {
          this.connectedTo.push(dest);
          return dest;
        },
        start(when = ctx.currentTime) {
          this.startTime = when;
        },
        stop(when = ctx.currentTime) {
          this.stopTime = when;
        },
      };
      recorder.bufferSources.push(src);
      return src;
    },
  };

  function createAudioParam(owner, name, initialValue) {
    let currentValue = initialValue;
    return {
      get value() {
        return currentValue;
      },
      set value(next) {
        currentValue = next;
      },
      setValueAtTime(value, startTime) {
        if (!Number.isFinite(value) || !Number.isFinite(startTime)) {
          throw new TypeError(`Non-finite AudioParam setValueAtTime(${value}, ${startTime})`);
        }
        currentValue = value;
        recorder.paramCalls.push({
          owner,
          name,
          method: "setValueAtTime",
          value,
          time: startTime,
        });
      },
      linearRampToValueAtTime(value, endTime) {
        if (!Number.isFinite(value) || !Number.isFinite(endTime)) {
          throw new TypeError(`Non-finite AudioParam linearRampToValueAtTime(${value}, ${endTime})`);
        }
        currentValue = value;
        recorder.paramCalls.push({
          owner,
          name,
          method: "linearRampToValueAtTime",
          value,
          time: endTime,
        });
      },
      exponentialRampToValueAtTime(value, endTime) {
        if (!Number.isFinite(value) || !Number.isFinite(endTime) || value <= 0) {
          throw new RangeError(
            `Invalid AudioParam exponentialRampToValueAtTime(${value}, ${endTime})`
          );
        }
        currentValue = value;
        recorder.paramCalls.push({
          owner,
          name,
          method: "exponentialRampToValueAtTime",
          value,
          time: endTime,
        });
      },
      setTargetAtTime(target, startTime, timeConstant) {
        if (
          !Number.isFinite(target) ||
          !Number.isFinite(startTime) ||
          !Number.isFinite(timeConstant)
        ) {
          throw new TypeError("Non-finite AudioParam setTargetAtTime");
        }
        recorder.paramCalls.push({
          owner,
          name,
          method: "setTargetAtTime",
          value: target,
          time: startTime,
          timeConstant,
        });
      },
      cancelScheduledValues(cancelTime) {
        recorder.paramCalls.push({
          owner,
          name,
          method: "cancelScheduledValues",
          time: cancelTime,
        });
      },
    };
  }

  return ctx;
}

const recorder = createRecorder();
const sharedMockCtx = createMockAudioContext(recorder);
const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

function restoreWindow() {
  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, "window", originalWindowDescriptor);
  } else {
    delete globalThis.window;
  }
}

beforeEach(() => {
  recorder.reset();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      AudioContext: class MockAudioContext {
        constructor() {
          return sharedMockCtx;
        }
      },
    },
  });
});

afterEach(() => {
  if (soundEngine.isEnabled()) {
    soundEngine.setEnabled(false, false);
  }
  recorder.reset();
  restoreWindow();
});

test("particle methods create 0 oscillators and 0 buffer sources when soundEngine is disabled", () => {
  assert.equal(soundEngine.isEnabled(), false);

  soundEngine.playParticleGrain({
    frequencyHz: 659.25,
    intensity: 0.7,
    speed: 0.8,
    withWhoosh: true,
  });
  soundEngine.playParticleBurst([440, 493.88, 523.25]);
  soundEngine.playParticleSettle();

  assert.equal(recorder.oscillators.length, 0);
  assert.equal(recorder.bufferSources.length, 0);
});

test("playParticleGrain creates crystalline sine/overtone oscillators and noise whoosh with bounded stop times", () => {
  soundEngine.setEnabled(true, false);
  recorder.reset();

  soundEngine.playParticleGrain({
    frequencyHz: 659.25,
    intensity: 0.7,
    speed: 0.8,
    withWhoosh: true,
  });

  assert.equal(recorder.oscillators.length, 2);
  assert.equal(recorder.bufferSources.length, 1);

  const [primary, overtone] = recorder.oscillators;
  assert.equal(primary.type, "sine");
  assert.equal(overtone.type, "triangle");

  const oscFreqCalls = recorder.paramCalls.filter(
    (c) => c.owner === "oscillator" && c.name === "frequency"
  );
  assert.ok(oscFreqCalls.length >= 2);
  for (const call of oscFreqCalls) {
    assert.ok(Number.isFinite(call.value) && call.value > 0);
  }
  assert.equal(oscFreqCalls[0].value, 659.25);
  assert.equal(oscFreqCalls[2].value, 659.25 * 1.5);

  for (const osc of recorder.oscillators) {
    assert.ok(osc.startTime !== null && osc.stopTime !== null);
    assert.ok(osc.stopTime > osc.startTime);
    assert.ok(osc.stopTime - sharedMockCtx.currentTime <= 0.9);
  }

  const [whoosh] = recorder.bufferSources;
  assert.ok(whoosh.buffer !== null);
  assert.ok(whoosh.startTime !== null && whoosh.stopTime !== null);
  assert.ok(whoosh.stopTime > whoosh.startTime);
  assert.ok(whoosh.stopTime - sharedMockCtx.currentTime <= 0.9);
});

test("playParticleGrain sanitizes non-finite and out-of-range inputs without throwing or passing non-finite AudioParam values", () => {
  soundEngine.setEnabled(true, false);
  recorder.reset();

  assert.doesNotThrow(() => {
    soundEngine.playParticleGrain({
      frequencyHz: Number.NaN,
      intensity: 99,
      speed: -5,
      withWhoosh: false,
    });
  });

  assert.equal(recorder.oscillators.length, 2);
  assert.equal(recorder.bufferSources.length, 0);

  for (const call of recorder.paramCalls) {
    if ("value" in call) {
      assert.ok(Number.isFinite(call.value));
    }
    assert.ok(Number.isFinite(call.time));
  }

  const gainSetCalls = recorder.paramCalls.filter(
    (c) => c.owner === "gain" && c.method === "linearRampToValueAtTime"
  );
  // Clamped intensity=1 -> primary peak 0.032 + 0.045 = 0.077
  assert.ok(gainSetCalls.some((c) => Math.abs(c.value - 0.077) < 1e-6));
});

test("playParticleBurst creates a soft sub-pulse and 3 staggered shimmer oscillators with bounded stop times", () => {
  soundEngine.setEnabled(true, false);
  recorder.reset();

  soundEngine.playParticleBurst([440, 493.88, 523.25]);

  assert.equal(recorder.oscillators.length, 4);
  assert.equal(recorder.bufferSources.length, 0);

  const [sub, ...shimmers] = recorder.oscillators;
  assert.equal(sub.type, "sine");
  assert.equal(shimmers[0].type, "sine");
  assert.equal(shimmers[1].type, "triangle");
  assert.equal(shimmers[2].type, "triangle");

  assert.ok(shimmers[0].startTime < shimmers[1].startTime);
  assert.ok(shimmers[1].startTime < shimmers[2].startTime);

  for (const osc of recorder.oscillators) {
    assert.ok(osc.startTime !== null && osc.stopTime !== null);
    assert.ok(osc.stopTime > osc.startTime);
    assert.ok(osc.stopTime - sharedMockCtx.currentTime <= 0.9);
  }
});

test("playParticleSettle creates a 2-note crystalline settle chime with bounded stop times", () => {
  soundEngine.setEnabled(true, false);
  recorder.reset();

  soundEngine.playParticleSettle();

  assert.equal(recorder.oscillators.length, 2);
  assert.equal(recorder.bufferSources.length, 0);

  const [first, second] = recorder.oscillators;
  assert.equal(first.type, "sine");
  assert.equal(second.type, "sine");
  assert.ok(second.startTime > first.startTime);

  for (const osc of recorder.oscillators) {
    assert.ok(osc.startTime !== null && osc.stopTime !== null);
    assert.ok(osc.stopTime > osc.startTime);
    assert.ok(osc.stopTime - sharedMockCtx.currentTime <= 0.9);
  }
});
