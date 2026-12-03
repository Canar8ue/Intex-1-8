/**
 * Authentic Solomon Islands 'Au (Bamboo Panpipe) & Pacific Lagoon Web Audio Engine.
 *
 * Inspired by Malaita 'Are'are interlocking panpipe ensembles ("shared breath" / hocketing),
 * where two players alternate phrases to form a single continuous melody.
 * 100% procedural Web Audio synthesis — zero external network dependencies, zero audio clicks,
 * and automatic mood/volume ducking tailored for live 20-minute presentations.
 */

export type DemoAudioMood = "hook" | "tension" | "rising" | "demo";
export type DemoAudioCue = "full" | "fade-out" | "swell" | "silent";

export interface AudioPlaybackState {
  armed: boolean;
  audible: boolean;
}

export interface PipeNoteEvent {
  pipeIndex: number; // 0..6 (low to high)
  voice: "A" | "B";
  timestamp: number;
}

type NoteListener = (event: PipeNoteEvent) => void;
type StateListener = (state: AudioPlaybackState) => void;

// Luminous warm Pacific D-major pentatonic scale spanning 7 bamboo pipes (D4 -> E5)
export const BAMBOO_PIPES = [
  { name: "D4", freq: 293.66, lengthPct: 100, voice: "A" as const },
  { name: "E4", freq: 329.63, lengthPct: 91, voice: "B" as const },
  { name: "F#4", freq: 369.99, lengthPct: 83, voice: "A" as const },
  { name: "A4", freq: 440.0, lengthPct: 73, voice: "B" as const },
  { name: "B4", freq: 493.88, lengthPct: 65, voice: "A" as const },
  { name: "D5", freq: 587.33, lengthPct: 57, voice: "B" as const },
  { name: "E5", freq: 659.25, lengthPct: 50, voice: "A" as const }
];

interface StepNote {
  pipe: number;
  voice: "A" | "B";
  duration: number;
  gain: number;
  stampingRoot?: number; // Hz for low bamboo stamping tube
}

// 16-step interlocking hocket phrases: Voice A and Voice B alternate seamlessly
const HOOK_PHRASE: (StepNote | null)[] = [
  { pipe: 0, voice: "A", duration: 0.95, gain: 0.72, stampingRoot: 73.42 },
  null,
  { pipe: 1, voice: "B", duration: 0.75, gain: 0.62 },
  { pipe: 2, voice: "A", duration: 0.85, gain: 0.7 },
  { pipe: 3, voice: "B", duration: 1.05, gain: 0.76, stampingRoot: 110.0 },
  null,
  { pipe: 4, voice: "A", duration: 0.8, gain: 0.68 },
  { pipe: 5, voice: "B", duration: 1.1, gain: 0.72 },
  { pipe: 4, voice: "A", duration: 0.85, gain: 0.65, stampingRoot: 73.42 },
  { pipe: 3, voice: "B", duration: 0.75, gain: 0.62 },
  { pipe: 2, voice: "A", duration: 0.9, gain: 0.68 },
  null,
  { pipe: 1, voice: "B", duration: 0.95, gain: 0.62, stampingRoot: 98.0 },
  { pipe: 2, voice: "A", duration: 0.85, gain: 0.66 },
  { pipe: 3, voice: "B", duration: 1.25, gain: 0.74 },
  null
];

const RISING_PHRASE: (StepNote | null)[] = [
  { pipe: 2, voice: "A", duration: 0.85, gain: 0.68, stampingRoot: 73.42 },
  { pipe: 3, voice: "B", duration: 0.72, gain: 0.64 },
  { pipe: 4, voice: "A", duration: 0.9, gain: 0.7 },
  null,
  { pipe: 5, voice: "B", duration: 1.0, gain: 0.75, stampingRoot: 110.0 },
  { pipe: 6, voice: "A", duration: 0.95, gain: 0.68 },
  { pipe: 5, voice: "B", duration: 0.8, gain: 0.64 },
  { pipe: 4, voice: "A", duration: 0.85, gain: 0.66 },
  { pipe: 3, voice: "B", duration: 1.0, gain: 0.7, stampingRoot: 98.0 },
  null,
  { pipe: 4, voice: "A", duration: 0.8, gain: 0.66 },
  { pipe: 5, voice: "B", duration: 0.95, gain: 0.72 },
  { pipe: 3, voice: "A", duration: 0.9, gain: 0.64, stampingRoot: 73.42 },
  { pipe: 2, voice: "B", duration: 0.85, gain: 0.6 },
  { pipe: 0, voice: "A", duration: 1.35, gain: 0.68 },
  null
];

const TENSION_PHRASE: (StepNote | null)[] = [
  { pipe: 0, voice: "A", duration: 1.45, gain: 0.56, stampingRoot: 73.42 },
  null,
  null,
  { pipe: 1, voice: "B", duration: 1.2, gain: 0.45 },
  null,
  null,
  { pipe: 3, voice: "B", duration: 1.35, gain: 0.5 },
  null,
  { pipe: 2, voice: "A", duration: 1.4, gain: 0.52, stampingRoot: 98.0 },
  null,
  null,
  null,
  { pipe: 1, voice: "B", duration: 1.25, gain: 0.46 },
  null,
  { pipe: 0, voice: "A", duration: 1.6, gain: 0.54 },
  null
];

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const out = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
  }
  return buffer;
}

function createWarmReverbImpulse(ctx: AudioContext, duration = 2.3): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let prev = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const decay = Math.pow(1 - t, 2.75);
      // Warm one-pole lowpass so hall reflections feel wooden and coastal, never metallic
      const white = (Math.random() * 2 - 1) * decay;
      prev = prev * 0.72 + white * 0.28;
      data[i] = prev * 0.65;
    }
  }
  return impulse;
}

class SolomonSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private tideSource: AudioBufferSourceNode | null = null;
  private tideLfo: OscillatorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isArmed = false;
  private isAudible = false;
  private isFadingOut = false;
  private volume = 0.42;
  private duckMultiplier = 1.0;
  private mood: DemoAudioMood = "hook";
  private stepIdx = 0;
  private timerId: number | null = null;
  private swellTimerId: number | null = null;
  private restTimerId: number | null = null;
  private listeners = new Set<NoteListener>();
  private stateListeners = new Set<StateListener>();

  private notifyState() {
    const snapshot: AudioPlaybackState = {
      armed: this.isArmed,
      audible: this.isAudible
    };
    this.stateListeners.forEach((cb) => cb(snapshot));
  }

  private clearCueTimers() {
    if (this.swellTimerId !== null) {
      window.clearTimeout(this.swellTimerId);
      this.swellTimerId = null;
    }
    if (this.restTimerId !== null) {
      window.clearTimeout(this.restTimerId);
      this.restTimerId = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.25;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      this.masterGain = masterGain;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.68;
      this.dryBus = dryBus;

      const wetBus = ctx.createGain();
      wetBus.gain.value = 0.44;
      this.wetBus = wetBus;

      const convolver = ctx.createConvolver();
      convolver.buffer = createWarmReverbImpulse(ctx, 2.4);

      dryBus.connect(compressor);
      wetBus.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.noiseBuffer = createPinkNoiseBuffer(ctx, 4);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
        // Browser policy blocked resume prior to gesture
      });
    }

    return this.ctx;
  }

  private startPacificTide(ctx: AudioContext) {
    if (this.tideSource || !this.noiseBuffer || !this.wetBus) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    const tideGain = ctx.createGain();
    tideGain.gain.value = 0.14;

    // Gentle 9.5-second Pacific swell LFO
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.105;

    const lfoFilterGain = ctx.createGain();
    lfoFilterGain.gain.value = 155;

    const lfoVolGain = ctx.createGain();
    lfoVolGain.gain.value = 0.055;

    lfo.connect(lfoFilterGain);
    lfoFilterGain.connect(filter.frequency);
    lfo.connect(lfoVolGain);
    lfoVolGain.connect(tideGain.gain);

    src.connect(filter);
    filter.connect(tideGain);
    tideGain.connect(this.wetBus);

    src.start();
    lfo.start();

    this.tideSource = src;
    this.tideLfo = lfo;
  }

  private stopPacificTide() {
    if (this.tideSource) {
      try {
        this.tideSource.stop();
        this.tideSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.tideSource = null;
    }
    if (this.tideLfo) {
      try {
        this.tideLfo.stop();
        this.tideLfo.disconnect();
      } catch {
        // Ignore already stopped LFO
      }
      this.tideLfo = null;
    }
  }

  private getEffectiveGain(): number {
    const moodMultiplier =
      this.mood === "demo"
        ? 0.34
        : this.mood === "tension"
          ? 0.7
          : this.mood === "rising"
            ? 0.85
            : 1.0;
    return Math.max(0.0001, this.volume * moodMultiplier * this.duckMultiplier);
  }

  private triggerStampingTube(ctx: AudioContext, freq: number, gainLevel = 0.24) {
    if (!this.dryBus || !this.wetBus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.24, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 260;

    osc.connect(lowpass);
    lowpass.connect(env);
    env.connect(this.dryBus);
    env.connect(this.wetBus);

    osc.start(now);
    osc.stop(now + 0.68);
  }

  public playSinglePipe(pipeIndex: number, voiceOverride?: "A" | "B", duration = 0.95, gainScale = 0.72) {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryBus || !this.wetBus || !this.masterGain) return;

    // If user triggers a single pipe directly while resting, momentarily ensure audible gain
    if (!this.isAudible) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.35, this.volume), now, 0.04);
    }

    const clampedIdx = Math.max(0, Math.min(BAMBOO_PIPES.length - 1, pipeIndex));
    const pipe = BAMBOO_PIPES[clampedIdx];
    const voice = voiceOverride ?? pipe.voice;
    const now = ctx.currentTime;
    const freq = pipe.freq;

    // Subtle stereo placement mirroring two interlocking players sitting side by side
    const panner = ctx.createStereoPanner();
    panner.pan.value = voice === "A" ? -0.26 : 0.26;

    // 1. Warm closed-pipe fundamental
    const fundOsc = ctx.createOscillator();
    fundOsc.type = "sine";
    // Organic breath scoop on attack
    fundOsc.frequency.setValueAtTime(freq * 0.992, now);
    fundOsc.frequency.exponentialRampToValueAtTime(freq, now + 0.055);

    // 2. Soft hollow 3rd harmonic (characteristic of stopped bamboo tubes)
    const oddOsc = ctx.createOscillator();
    oddOsc.type = "triangle";
    oddOsc.frequency.setValueAtTime(freq * 2.995, now);

    // Subtle natural breath vibrato
    const vibLfo = ctx.createOscillator();
    vibLfo.type = "sine";
    vibLfo.frequency.value = 4.8 + clampedIdx * 0.15;
    const vibGain = ctx.createGain();
    vibGain.gain.value = freq * 0.0024;
    vibLfo.connect(vibGain);
    vibGain.connect(fundOsc.frequency);

    const fundGain = ctx.createGain();
    fundGain.gain.value = 0.24 * gainScale;

    const oddGain = ctx.createGain();
    oddGain.gain.value = 0.032 * gainScale;

    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = "lowpass";
    toneFilter.frequency.value = 2100;

    // Organic breath envelope
    const noteEnv = ctx.createGain();
    noteEnv.gain.setValueAtTime(0.0001, now);
    noteEnv.gain.linearRampToValueAtTime(1.0, now + 0.068);
    noteEnv.gain.exponentialRampToValueAtTime(0.62, now + duration * 0.58);
    noteEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.18);

    fundOsc.connect(fundGain);
    oddOsc.connect(oddGain);
    fundGain.connect(toneFilter);
    oddGain.connect(toneFilter);
    toneFilter.connect(noteEnv);
    noteEnv.connect(panner);

    // 3. Natural bamboo breath chiff (bandpass filtered pink noise tuned to pipe pitch)
    if (this.noiseBuffer) {
      const breathSrc = ctx.createBufferSource();
      breathSrc.buffer = this.noiseBuffer;
      breathSrc.loop = true;

      const pipeResonator = ctx.createBiquadFilter();
      pipeResonator.type = "bandpass";
      pipeResonator.frequency.value = freq;
      pipeResonator.Q.value = 14;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = "bandpass";
      airFilter.frequency.value = Math.min(3400, freq * 2.4);
      airFilter.Q.value = 3.2;

      const chiffEnv = ctx.createGain();
      chiffEnv.gain.setValueAtTime(0.0001, now);
      chiffEnv.gain.linearRampToValueAtTime(0.28 * gainScale, now + 0.035);
      chiffEnv.gain.exponentialRampToValueAtTime(0.045 * gainScale, now + 0.22);
      chiffEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const airGain = ctx.createGain();
      airGain.gain.value = 0.12;

      breathSrc.connect(pipeResonator);
      pipeResonator.connect(chiffEnv);
      breathSrc.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(chiffEnv);
      chiffEnv.connect(panner);

      breathSrc.start(now, Math.random() * 2.5);
      breathSrc.stop(now + duration + 0.2);
    }

    panner.connect(this.dryBus);
    panner.connect(this.wetBus);

    fundOsc.start(now);
    oddOsc.start(now);
    vibLfo.start(now);

    const stopAt = now + duration + 0.24;
    fundOsc.stop(stopAt);
    oddOsc.stop(stopAt);
    vibLfo.stop(stopAt);

    // Notify visualizers immediately
    const evt: PipeNoteEvent = {
      pipeIndex: clampedIdx,
      voice,
      timestamp: Date.now()
    };
    this.listeners.forEach((cb) => cb(evt));
  }

  private scheduleStep = () => {
    if (!this.isAudible || !this.ctx) return;

    const phrase =
      this.mood === "tension"
        ? TENSION_PHRASE
        : this.mood === "rising"
          ? RISING_PHRASE
          : HOOK_PHRASE;

    const step = phrase[this.stepIdx % phrase.length];
    this.stepIdx = (this.stepIdx + 1) % phrase.length;

    if (step) {
      this.playSinglePipe(step.pipe, step.voice, step.duration, step.gain);
      if (step.stampingRoot && this.mood !== "demo") {
        this.triggerStampingTube(this.ctx, step.stampingRoot, this.mood === "tension" ? 0.16 : 0.24);
      }
    }

    // Gentle human rubato around ~430ms per eighth-note step (~70 BPM)
    const baseMs = this.mood === "tension" ? 500 : this.mood === "rising" ? 410 : 440;
    const jitter = (Math.random() - 0.5) * 28;
    this.timerId = window.setTimeout(this.scheduleStep, baseMs + jitter);
  };

  private wakeAndFadeIn(fadeSeconds: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.clearCueTimers();
    this.isFadingOut = false;

    const wasAudible = this.isAudible;
    this.isAudible = true;

    const now = ctx.currentTime;
    const current = Math.max(0.0001, this.masterGain.gain.value);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(current, now);
    this.masterGain.gain.linearRampToValueAtTime(this.getEffectiveGain(), now + fadeSeconds);

    this.startPacificTide(ctx);
    if (!wasAudible || this.timerId === null) {
      this.scheduleStep();
    }
    this.notifyState();
  }

  private fadeOutAndRest(fadeSeconds: number) {
    this.clearCueTimers();
    if (!this.isAudible) {
      this.isFadingOut = false;
      this.notifyState();
      return;
    }

    this.isFadingOut = true;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const current = Math.max(0.0001, this.masterGain.gain.value);
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(current, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeSeconds);
    }

    this.restTimerId = window.setTimeout(() => {
      this.restTimerId = null;
      this.isAudible = false;
      this.isFadingOut = false;
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      this.stopPacificTide();
      this.notifyState();
    }, Math.round(fadeSeconds * 1000) + 120);
  }

  public start(initialMood?: DemoAudioMood, initialCue: DemoAudioCue = "full") {
    if (initialMood) this.mood = initialMood;
    this.isArmed = true;

    if (initialCue === "silent" || initialCue === "fade-out") {
      // Manual start on a quiet slide: give a gentle brief swell then fade back to silence
      this.wakeAndFadeIn(1.2);
      this.swellTimerId = window.setTimeout(() => {
        this.swellTimerId = null;
        if (this.isArmed) {
          this.fadeOutAndRest(4.5);
        }
      }, 8000);
      return;
    }

    this.applySlideCue(this.mood, initialCue);
  }

  public applySlideCue(mood: DemoAudioMood, cue: DemoAudioCue) {
    this.mood = mood;
    if (!this.isArmed) {
      return;
    }

    if (cue === "full") {
      this.wakeAndFadeIn(this.isAudible && !this.isFadingOut ? 0.75 : 1.7);
      return;
    }

    if (cue === "swell") {
      // Beat change when introducing the solution: fade in cleanly, play briefly, then fade out cleanly
      this.stepIdx = 0;
      this.wakeAndFadeIn(1.6);
      this.swellTimerId = window.setTimeout(() => {
        this.swellTimerId = null;
        if (this.isArmed) {
          this.fadeOutAndRest(5.0);
        }
      }, 8500);
      return;
    }

    if (cue === "fade-out") {
      // Slowly fade out as we leave the opening slides into the challenges
      if (this.isAudible) {
        this.fadeOutAndRest(6.0);
      }
      return;
    }

    // "silent" — keep majority of slides quiet; smoothly fade out if still audible
    if (this.isAudible) {
      this.fadeOutAndRest(2.4);
    }
  }

  public stop() {
    this.isArmed = false;
    this.fadeOutAndRest(0.45);
    this.notifyState();
  }

  public toggle(mood?: DemoAudioMood, cue: DemoAudioCue = "full"): boolean {
    if (this.isArmed) {
      this.stop();
      return false;
    }
    this.start(mood, cue);
    return true;
  }

  public setMood(mood: DemoAudioMood) {
    this.mood = mood;
    if (this.isAudible && !this.isFadingOut && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.getEffectiveGain(), this.ctx.currentTime, 0.35);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0.08, Math.min(0.85, vol));
    if (this.isAudible && !this.isFadingOut && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.getEffectiveGain(), this.ctx.currentTime, 0.15);
    }
  }

  public setDuckLevel(multiplier: number) {
    this.duckMultiplier = Math.max(0.05, Math.min(1.0, multiplier));
    if (this.isAudible && !this.isFadingOut && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.getEffectiveGain(), this.ctx.currentTime, 0.32);
    }
  }

  public getIsPlaying(): boolean {
    return this.isArmed;
  }

  public getPlaybackState(): AudioPlaybackState {
    return {
      armed: this.isArmed,
      audible: this.isAudible
    };
  }

  public subscribe(listener: NoteListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public subscribeState(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  }
}

export const solomonAudio = new SolomonSoundEngine();
