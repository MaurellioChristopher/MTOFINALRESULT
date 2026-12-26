type StatusKeputusan = "lolos" | "tidak";

interface AudioState {
  ctx: AudioContext;
  dry: GainNode;
  wet: GainNode;
  master: GainNode;
  noiseBuffer: AudioBuffer;
  activeNodes: Set<AudioScheduledSourceNode>;
  startedAt: number;
}

let state: AudioState | null = null;

function getAudioContextCtor(): (new () => AudioContext) | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function trackNode(s: AudioState, node: AudioScheduledSourceNode) {
  s.activeNodes.add(node);
  node.onended = () => {
    s.activeNodes.delete(node);
  };
}

function clearScheduled(s: AudioState, fadeSec = 0.05) {
  const now = s.ctx.currentTime;
  for (const node of Array.from(s.activeNodes)) {
    try {
      node.stop(now + fadeSec);
    } catch {}
  }
  s.activeNodes.clear();
}

function createNoiseBuffer(ctx: AudioContext, seconds = 2.0): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function createHallReverb(ctx: AudioContext, seconds = 1.9): ConvolverNode {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, 3.1) * Math.min(1, i / (rate * 0.018));
      const white = Math.random() * 2 - 1;
      lp = lp * 0.7 + white * 0.3;
      data[i] = lp * env * 0.85;
    }
  }

  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

function noteToFreq(note: string): number {
  const map: Record<string, number> = {
    C: 0,
    "C#": 1,
    Db: 1,
    D: 2,
    "D#": 3,
    Eb: 3,
    E: 4,
    F: 5,
    "F#": 6,
    Gb: 6,
    G: 7,
    "G#": 8,
    Ab: 8,
    A: 9,
    "A#": 10,
    Bb: 10,
    B: 11,
  };
  const match = /^([A-G][b#]?)(\d)$/.exec(note);
  if (!match) return 440;
  const midi = (Number(match[2]) + 1) * 12 + map[match[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function route(s: AudioState, source: AudioNode, panValue: number, wetMix: number) {
  const dryG = s.ctx.createGain();
  dryG.gain.value = 1;
  const wetG = s.ctx.createGain();
  wetG.gain.value = wetMix;

  if (typeof s.ctx.createStereoPanner === "function") {
    const pan = s.ctx.createStereoPanner();
    pan.pan.value = Math.max(-0.7, Math.min(0.7, panValue));
    source.connect(pan);
    pan.connect(dryG);
    pan.connect(wetG);
  } else {
    source.connect(dryG);
    source.connect(wetG);
  }

  dryG.connect(s.dry);
  wetG.connect(s.wet);
}

// 1. GRAND PIANO (warm felt-grand voice panned slightly left-center)
function playPiano(
  s: AudioState,
  note: string,
  startSec: number,
  durSec: number,
  vel = 0.55,
  fromNow = false
) {
  const freq = noteToFreq(note);
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;
  const v = Math.max(0.08, Math.min(1, vel));
  const pan = -0.18 + (Math.log2(freq / 261.63) / 3.2) * 0.34;

  const filter = s.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(Math.min(5200, 1100 + v * 2600 + freq), start);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(420, freq * 2.1),
    start + Math.min(durSec, 1.2)
  );
  filter.Q.value = 0.55;

  const env = s.ctx.createGain();
  const peak = v * 0.17;
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(peak, start + 0.012);
  env.gain.exponentialRampToValueAtTime(peak * 0.45, start + 0.3);
  env.gain.exponentialRampToValueAtTime(0.0001, start + durSec);

  filter.connect(env);
  route(s, env, pan, 0.38);

  const partials: Array<[number, OscillatorType, number]> = [
    [1, "sine", 0.78],
    [2, "triangle", 0.2],
    [3, "sine", 0.06],
  ];
  for (const [mult, type, amp] of partials) {
    if (freq * mult > 8000) continue;
    const osc = s.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq * mult, start);
    if (mult > 1) osc.detune.setValueAtTime((Math.random() - 0.5) * 3.5, start);
    const g = s.ctx.createGain();
    g.gain.value = amp;
    osc.connect(g);
    g.connect(filter);
    osc.start(start);
    osc.stop(start + durSec + 0.05);
    trackNode(s, osc);
  }
}

function playPianoChord(
  s: AudioState,
  notes: string[],
  startSec: number,
  durSec: number,
  vel = 0.5,
  rollStep = 0.032,
  fromNow = false
) {
  notes.forEach((n, idx) => {
    const voiceVel =
      idx === 0 ? vel * 1.04 : idx === notes.length - 1 ? vel * 0.96 : vel * 0.76;
    playPiano(s, n, startSec + idx * rollStep, durSec - idx * 0.015, voiceVel, fromNow);
  });
}

// 2. WARM ACOUSTIC / CLEAN ELECTRIC GUITAR (bright plucked body, panned right)
function playGuitarPluck(
  s: AudioState,
  note: string,
  startSec: number,
  durSec: number,
  vel = 0.45,
  pan = 0.28,
  fromNow = false
) {
  const freq = noteToFreq(note);
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;
  const v = Math.max(0.08, Math.min(1, vel));

  const filter = s.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(Math.min(4800, 1800 + v * 2200), start);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(480, freq * 1.9),
    start + Math.min(durSec, 0.75)
  );
  filter.Q.value = 0.9;

  const env = s.ctx.createGain();
  const peak = v * 0.115;
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(peak, start + 0.006);
  env.gain.exponentialRampToValueAtTime(peak * 0.35, start + 0.18);
  env.gain.exponentialRampToValueAtTime(0.0001, start + durSec);

  filter.connect(env);
  route(s, env, pan, 0.34);

  // Clean electric/acoustic body: sawtooth + octave triangle + tiny pick click
  const osc1 = s.ctx.createOscillator();
  osc1.type = "sawtooth";
  osc1.frequency.setValueAtTime(freq, start);
  const g1 = s.ctx.createGain();
  g1.gain.value = 0.55;
  osc1.connect(g1);
  g1.connect(filter);
  osc1.start(start);
  osc1.stop(start + durSec + 0.04);
  trackNode(s, osc1);

  const osc2 = s.ctx.createOscillator();
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(freq * 2, start);
  osc2.detune.setValueAtTime(3.5, start);
  const g2 = s.ctx.createGain();
  g2.gain.value = 0.22;
  osc2.connect(g2);
  g2.connect(filter);
  osc2.start(start);
  osc2.stop(start + durSec + 0.04);
  trackNode(s, osc2);

  // Soft pick attack noise burst
  const pick = s.ctx.createBufferSource();
  pick.buffer = s.noiseBuffer;
  const pickFilter = s.ctx.createBiquadFilter();
  pickFilter.type = "bandpass";
  pickFilter.frequency.value = Math.min(4200, freq * 5);
  pickFilter.Q.value = 1.4;
  const pickEnv = s.ctx.createGain();
  pickEnv.gain.setValueAtTime(v * 0.055, start);
  pickEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.018);
  pick.connect(pickFilter);
  pickFilter.connect(pickEnv);
  pickEnv.connect(filter);
  pick.start(start);
  pick.stop(start + 0.025);
  trackNode(s, pick);
}

function playGuitarStrum(
  s: AudioState,
  notes: string[],
  startSec: number,
  durSec: number,
  vel = 0.44,
  direction: "down" | "up" = "down",
  fromNow = false
) {
  const ordered = direction === "down" ? notes : [...notes].reverse();
  ordered.forEach((n, idx) => {
    playGuitarPluck(
      s,
      n,
      startSec + idx * 0.019,
      durSec - idx * 0.01,
      vel * (direction === "down" ? 1 - idx * 0.04 : 0.85),
      0.3,
      fromNow
    );
  });
}

// 3. WARM FINGERED BASS GUITAR (deep centered low-end locked with kick)
function playBass(
  s: AudioState,
  note: string,
  startSec: number,
  durSec: number,
  vel = 0.72,
  fromNow = false
) {
  const freq = noteToFreq(note);
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;
  const v = Math.max(0.1, Math.min(1, vel));

  const filter = s.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(420 + v * 360, start);
  filter.frequency.exponentialRampToValueAtTime(190, start + Math.min(durSec, 0.45));
  filter.Q.value = 0.9;

  const env = s.ctx.createGain();
  const peak = v * 0.28;
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(peak, start + 0.014);
  env.gain.exponentialRampToValueAtTime(peak * 0.72, start + 0.16);
  env.gain.exponentialRampToValueAtTime(0.0001, start + durSec);

  filter.connect(env);
  route(s, env, -0.05, 0.08);

  const sub = s.ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(freq, start);
  sub.connect(filter);
  sub.start(start);
  sub.stop(start + durSec + 0.05);
  trackNode(s, sub);

  const growl = s.ctx.createOscillator();
  growl.type = "triangle";
  growl.frequency.setValueAtTime(freq * 2, start);
  const g = s.ctx.createGain();
  g.gain.value = 0.34;
  growl.connect(g);
  g.connect(filter);
  growl.start(start);
  growl.stop(start + durSec + 0.05);
  trackNode(s, growl);
}

// 4. ACOUSTIC DRUM KIT (kick, woody snare, rim, hi-hat, crash cymbal)
function playKick(s: AudioState, startSec: number, vel = 0.75, fromNow = false) {
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;
  const v = Math.max(0.1, Math.min(1, vel));

  const env = s.ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(v * 0.42, start + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
  route(s, env, 0, 0.1);

  const body = s.ctx.createOscillator();
  body.type = "sine";
  body.frequency.setValueAtTime(118, start);
  body.frequency.exponentialRampToValueAtTime(46, start + 0.12);
  body.connect(env);
  body.start(start);
  body.stop(start + 0.35);
  trackNode(s, body);

  // Subtle beater click
  const click = s.ctx.createBufferSource();
  click.buffer = s.noiseBuffer;
  const bp = s.ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2600;
  bp.Q.value = 1.2;
  const cEnv = s.ctx.createGain();
  cEnv.gain.setValueAtTime(v * 0.08, start);
  cEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.02);
  click.connect(bp);
  bp.connect(cEnv);
  cEnv.connect(env);
  click.start(start);
  click.stop(start + 0.03);
  trackNode(s, click);
}

function playSnare(s: AudioState, startSec: number, vel = 0.55, fromNow = false) {
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;
  const v = Math.max(0.1, Math.min(1, vel));

  // Snare wires
  const noise = s.ctx.createBufferSource();
  noise.buffer = s.noiseBuffer;
  const hp = s.ctx.createBiquadFilter();
  hp.type = "bandpass";
  hp.frequency.value = 2200;
  hp.Q.value = 0.7;
  const nEnv = s.ctx.createGain();
  nEnv.gain.setValueAtTime(0.0001, start);
  nEnv.gain.linearRampToValueAtTime(v * 0.22, start + 0.004);
  nEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
  noise.connect(hp);
  hp.connect(nEnv);
  route(s, nEnv, -0.06, 0.34);
  noise.start(start);
  noise.stop(start + 0.22);
  trackNode(s, noise);

  // Woody drum shell
  const shell = s.ctx.createOscillator();
  shell.type = "triangle";
  shell.frequency.setValueAtTime(195, start);
  shell.frequency.exponentialRampToValueAtTime(140, start + 0.08);
  const sEnv = s.ctx.createGain();
  sEnv.gain.setValueAtTime(v * 0.16, start);
  sEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
  shell.connect(sEnv);
  route(s, sEnv, -0.04, 0.2);
  shell.start(start);
  shell.stop(start + 0.13);
  trackNode(s, shell);
}

function playRim(s: AudioState, startSec: number, vel = 0.4) {
  const start = s.startedAt + startSec;
  const src = s.ctx.createBufferSource();
  src.buffer = s.noiseBuffer;
  const bp = s.ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1750;
  bp.Q.value = 3.2;
  const env = s.ctx.createGain();
  env.gain.setValueAtTime(vel * 0.16, start);
  env.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
  src.connect(bp);
  bp.connect(env);
  route(s, env, -0.1, 0.26);
  src.start(start);
  src.stop(start + 0.055);
  trackNode(s, src);
}

function playHat(s: AudioState, startSec: number, vel = 0.32, open = false) {
  const start = s.startedAt + startSec;
  const dur = open ? 0.26 : 0.06;
  const src = s.ctx.createBufferSource();
  src.buffer = s.noiseBuffer;
  const hp = s.ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 6800;
  const env = s.ctx.createGain();
  env.gain.setValueAtTime(vel * 0.1, start);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(hp);
  hp.connect(env);
  route(s, env, 0.22, 0.18);
  src.start(start);
  src.stop(start + dur + 0.02);
  trackNode(s, src);
}

function playCrash(
  s: AudioState,
  startSec: number,
  durSec = 1.45,
  vel = 0.45,
  fromNow = false
) {
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;
  const src = s.ctx.createBufferSource();
  src.buffer = s.noiseBuffer;

  const hp = s.ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 4200;

  const peak = s.ctx.createBiquadFilter();
  peak.type = "peaking";
  peak.frequency.value = 8200;
  peak.gain.value = 3;

  const env = s.ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(vel * 0.12, start + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, start + durSec);

  src.connect(hp);
  hp.connect(peak);
  peak.connect(env);
  route(s, env, -0.25, 0.55);
  src.start(start);
  src.stop(start + durSec + 0.04);
  trackNode(s, src);
}

// 5. WARM STRINGS BED (orchestral glue making the whole band feel grand)
function playStrings(
  s: AudioState,
  notes: string[],
  startSec: number,
  durSec: number,
  peakGain = 0.055,
  filterStart = 460,
  filterPeak = 1350,
  attackSec = 0.3,
  fromNow = false
) {
  const start = (fromNow ? s.ctx.currentTime : s.startedAt) + startSec;

  const filter = s.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(filterStart, start);
  filter.frequency.exponentialRampToValueAtTime(filterPeak, start + durSec * 0.55);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(320, filterStart * 0.85),
    start + durSec
  );
  filter.Q.value = 0.6;

  const env = s.ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(peakGain, start + attackSec);
  env.gain.setValueAtTime(peakGain * 0.88, start + Math.max(attackSec, durSec - 0.38));
  env.gain.exponentialRampToValueAtTime(0.0001, start + durSec);

  filter.connect(env);
  route(s, env, 0, 0.62);

  notes.forEach((n, idx) => {
    const freq = noteToFreq(n);
    const detunes = idx === 0 ? [0] : [-6, 6];
    for (const d of detunes) {
      const osc = s.ctx.createOscillator();
      osc.type = idx === 0 ? "triangle" : "sawtooth";
      osc.frequency.setValueAtTime(freq, start);
      osc.detune.setValueAtTime(d, start);
      const g = s.ctx.createGain();
      g.gain.value = idx === 0 ? 0.38 : 0.09;
      osc.connect(g);
      g.connect(filter);
      osc.start(start);
      osc.stop(start + durSec + 0.06);
      trackNode(s, osc);
    }
  });
}

export function stopIntroAudio() {
  if (!state) return;
  const now = state.ctx.currentTime;
  try {
    state.master.gain.cancelScheduledValues(now);
    state.master.gain.setTargetAtTime(0.0001, now, 0.06);
    clearScheduled(state, 0.08);
  } catch {}
}

// Grand full-band arrangement (Piano + Guitar + Bass + Acoustic Drums + Strings) in F Major.
// Starts immediately at t = 0 and drives cleanly into playResolveCue() at 9.60s.
export function startIntroScore() {
  try {
    const Ctor = getAudioContextCtor();
    if (!Ctor) return;

    if (!state || state.ctx.state === "closed") {
      const ctx = new Ctor();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 16;
      compressor.ratio.value = 3.5;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.2;

      const master = ctx.createGain();
      master.gain.value = 0.94;

      const dry = ctx.createGain();
      dry.gain.value = 0.82;

      const wet = ctx.createGain();
      wet.gain.value = 0.34;

      const reverb = createHallReverb(ctx, 1.9);
      wet.connect(reverb);
      reverb.connect(compressor);
      dry.connect(compressor);
      compressor.connect(master);
      master.connect(ctx.destination);

      state = {
        ctx,
        dry,
        wet,
        master,
        noiseBuffer: createNoiseBuffer(ctx, 2.0),
        activeNodes: new Set(),
        startedAt: ctx.currentTime,
      };
    } else {
      clearScheduled(state, 0.04);
      const now = state.ctx.currentTime;
      state.master.gain.cancelScheduledValues(now);
      state.master.gain.setValueAtTime(0.94, now);
      state.startedAt = now;
    }

    if (state.ctx.state === "suspended") {
      void state.ctx.resume();
    }

    const s = state;

    // ------------------------------------------------------------------
    // ACT 1 (0.00s - 2.40s): "Are you ready for the result?"
    // Grand opening Fmaj9: warm piano + gentle guitar arpeggio + deep bass + soft rim pulse
    // ------------------------------------------------------------------
    playStrings(s, ["F2", "C3", "A3", "E4"], 0.0, 2.6, 0.052, 420, 960, 0.14);
    playPianoChord(s, ["F2", "C3", "E3", "G3", "A3"], 0.0, 2.5, 0.56, 0.036);
    playBass(s, "F1", 0.0, 2.35, 0.72);
    playKick(s, 0.0, 0.6);

    // Tender guitar arpeggio
    playGuitarPluck(s, "A3", 0.3, 0.9, 0.38);
    playGuitarPluck(s, "C4", 0.6, 0.9, 0.36);
    playGuitarPluck(s, "E4", 0.9, 0.9, 0.4);
    playGuitarPluck(s, "G4", 1.2, 1.0, 0.42);
    playGuitarPluck(s, "A4", 1.5, 0.9, 0.4);
    playGuitarPluck(s, "C5", 1.8, 0.9, 0.38);

    // Piano top melody
    playPiano(s, "C5", 0.18, 1.2, 0.56);
    playPiano(s, "A4", 0.88, 0.9, 0.44);
    playPiano(s, "G4", 1.38, 0.85, 0.46);
    playPiano(s, "A4", 1.88, 0.85, 0.5);

    playRim(s, 0.6, 0.36);
    playKick(s, 1.2, 0.58);
    playRim(s, 1.8, 0.4);
    playHat(s, 0.3, 0.2);
    playHat(s, 0.9, 0.22);
    playHat(s, 1.5, 0.22);
    playHat(s, 2.1, 0.26);

    // ------------------------------------------------------------------
    // ACT 2 (2.40s - 4.40s): White 404 prank ("Bercanda hehe")
    // Musical cheeky groove on Dm9 -> Csus4 keeping the whole band alive
    // ------------------------------------------------------------------
    playStrings(s, ["D3", "A3", "C4", "F4"], 2.38, 2.1, 0.044, 420, 820, 0.1);
    playBass(s, "D2", 2.4, 1.15, 0.68);
    playPianoChord(s, ["D2", "A2", "C3", "E3", "F3"], 2.4, 1.25, 0.48, 0.028);
    playKick(s, 2.4, 0.62);
    playHat(s, 2.7, 0.25);
    playRim(s, 3.0, 0.46);
    playHat(s, 3.3, 0.25);

    // Cheeky little guitar & piano wink lick
    playPiano(s, "Eb5", 2.44, 0.24, 0.42);
    playPiano(s, "D5", 2.58, 0.52, 0.42);
    playGuitarPluck(s, "A4", 2.86, 0.45, 0.4);
    playBass(s, "C2", 3.55, 0.9, 0.72);
    playKick(s, 3.55, 0.66);
    playGuitarStrum(s, ["C3", "G3", "Bb3", "D4", "F4"], 3.55, 0.95, 0.42, "down");
    playPiano(s, "C5", 3.25, 0.32, 0.48);
    playPiano(s, "D5", 3.46, 0.32, 0.5);
    playPiano(s, "E5", 3.68, 0.42, 0.56);
    playPiano(s, "G5", 3.92, 0.7, 0.5);
    playSnare(s, 4.1, 0.42);

    // ------------------------------------------------------------------
    // ACT 3 (4.40s - 7.40s): "Terima kasih sudah berjuang"
    // FULL GRAND BAND ENTERS! Crash cymbal + Bbmaj9 -> Am7 -> Dm9
    // ------------------------------------------------------------------
    playCrash(s, 4.4, 1.5, 0.44);
    playStrings(s, ["Bb2", "F3", "A3", "D4"], 4.38, 1.75, 0.068, 520, 1280, 0.16);
    playPianoChord(s, ["Bb2", "F3", "A3", "C4", "D4"], 4.4, 1.7, 0.6, 0.03);
    playGuitarStrum(s, ["Bb2", "F3", "A3", "C4", "D4"], 4.4, 1.1, 0.48, "down");
    playGuitarStrum(s, ["Bb2", "F3", "A3", "C4", "D4"], 5.2, 0.8, 0.38, "up");
    playBass(s, "Bb1", 4.4, 0.9, 0.82);
    playBass(s, "Bb1", 5.35, 0.58, 0.74);

    // Acoustic groove: Kick - Hat - Snare - Kick - Kick - Snare
    playKick(s, 4.4, 0.8);
    playHat(s, 4.7, 0.3);
    playSnare(s, 5.0, 0.56);
    playHat(s, 5.3, 0.3);
    playKick(s, 5.45, 0.74);
    playKick(s, 5.65, 0.7);
    playHat(s, 5.75, 0.34);

    playPiano(s, "F5", 4.54, 1.15, 0.64);
    playPiano(s, "E5", 5.04, 0.75, 0.52);
    playPiano(s, "D5", 5.42, 0.8, 0.54);

    // Second bar: Am7 -> Dm9
    playStrings(s, ["A2", "E3", "G3", "C4"], 5.88, 1.65, 0.072, 560, 1360, 0.18);
    playPianoChord(s, ["A2", "E3", "G3", "B3", "C4"], 5.9, 1.05, 0.58, 0.028);
    playGuitarStrum(s, ["A2", "E3", "G3", "C4", "E4"], 5.9, 0.95, 0.48, "down");
    playBass(s, "A1", 5.9, 0.78, 0.8);
    playSnare(s, 5.95, 0.6);
    playHat(s, 6.25, 0.34);
    playKick(s, 6.5, 0.78);
    playHat(s, 6.7, 0.34);
    playPiano(s, "C5", 6.02, 0.85, 0.56);
    playPiano(s, "D5", 6.4, 0.75, 0.54);

    playPianoChord(s, ["D3", "A3", "C4", "E4"], 6.75, 0.95, 0.54, 0.028);
    playGuitarStrum(s, ["D3", "A3", "C4", "F4"], 6.75, 0.8, 0.46, "down");
    playBass(s, "D2", 6.75, 0.68, 0.8);
    playSnare(s, 6.95, 0.6);
    playHat(s, 7.15, 0.38, true);
    playPiano(s, "A4", 6.9, 0.8, 0.54);

    // ------------------------------------------------------------------
    // ACT 4 (7.40s - 9.60s): "Kepada, [Nama]"
    // Anthemic crescendo Gm9 -> C13sus4 with snare-drum build right into 9.60s
    // ------------------------------------------------------------------
    playStrings(s, ["G2", "D3", "F3", "Bb3", "D4"], 7.38, 1.25, 0.078, 600, 1480, 0.16);
    playPianoChord(s, ["G2", "D3", "F3", "A3", "Bb3"], 7.4, 1.15, 0.62, 0.028);
    playGuitarStrum(s, ["G2", "D3", "F3", "Bb3", "D4"], 7.4, 0.85, 0.52, "down");
    playGuitarStrum(s, ["G2", "D3", "F3", "Bb3", "D4"], 7.95, 0.65, 0.46, "up");
    playBass(s, "G1", 7.4, 1.05, 0.84);
    playKick(s, 7.4, 0.84);
    playSnare(s, 7.95, 0.56);
    playPiano(s, "Bb4", 7.52, 0.85, 0.58);
    playPiano(s, "C5", 7.98, 0.85, 0.62);

    // Driving C13sus4 push straight to the curtain split
    playStrings(s, ["C3", "G3", "Bb3", "F4", "A4"], 8.46, 1.25, 0.092, 680, 1780, 0.16);
    playPianoChord(s, ["C3", "G3", "Bb3", "D4", "F4"], 8.5, 1.18, 0.66, 0.026);
    playGuitarStrum(s, ["C3", "G3", "Bb3", "D4", "F4"], 8.5, 1.0, 0.56, "down");
    playGuitarStrum(s, ["C3", "G3", "Bb3", "E4", "G4"], 9.05, 0.65, 0.58, "down");
    playBass(s, "C2", 8.5, 1.1, 0.9);
    playPiano(s, "D5", 8.62, 0.72, 0.62);
    playPiano(s, "E5", 9.05, 0.68, 0.68);
    playPiano(s, "F5", 9.35, 0.45, 0.66);

    // Tight musical snare fill crescendo into the final resolution hit at 9.60s
    playKick(s, 8.5, 0.86);
    playSnare(s, 8.75, 0.44);
    playKick(s, 8.95, 0.84);
    playSnare(s, 9.1, 0.54);
    playSnare(s, 9.25, 0.64);
    playSnare(s, 9.39, 0.72);
    playSnare(s, 9.5, 0.78);
  } catch {}
}

// Grand closing button chord: lands right as the curtain splits (9.60s)
// and resolves cleanly to complete silence right as the letter finishes settling (~1.4s).
export function playResolveCue(status: StatusKeputusan) {
  if (!state || state.ctx.state === "closed") return;
  try {
    const s = state;
    if (s.ctx.state === "suspended") void s.ctx.resume();

    // Stop any overlapping build tails smoothly so the final chord lands cleanly.
    const now = s.ctx.currentTime;
    s.master.gain.cancelScheduledValues(now);
    s.master.gain.setValueAtTime(0.94, now);

    if (status === "lolos") {
      playCrash(s, 0.0, 1.45, 0.68, true);
      playKick(s, 0.0, 0.94, true);
      playBass(s, "F1", 0.0, 1.35, 0.95, true);
      playStrings(
        s,
        ["F2", "C3", "A3", "E4", "G4"],
        0.0,
        1.5,
        0.095,
        780,
        1900,
        0.04,
        true
      );
      playPianoChord(
        s,
        ["F2", "C3", "F3", "A3", "C4", "E4", "G4"],
        0.0,
        1.45,
        0.74,
        0.022,
        true
      );
      playGuitarStrum(
        s,
        ["F2", "C3", "F3", "A3", "C4", "F4"],
        0.02,
        1.35,
        0.66,
        "down",
        true
      );
      // Sparkling final button chime closing neatly right as the card finishes opening
      playPiano(s, "A5", 0.2, 1.1, 0.56, true);
      playPiano(s, "F5", 0.42, 1.0, 0.58, true);
    } else {
      playCrash(s, 0.0, 1.4, 0.36, true);
      playKick(s, 0.0, 0.72, true);
      playBass(s, "D2", 0.0, 1.35, 0.78, true);
      playStrings(
        s,
        ["D2", "A2", "F3", "C4", "E4"],
        0.0,
        1.5,
        0.072,
        460,
        980,
        0.06,
        true
      );
      playPianoChord(
        s,
        ["D2", "A2", "F3", "A3", "C4", "E4"],
        0.0,
        1.45,
        0.6,
        0.028,
        true
      );
      playGuitarStrum(
        s,
        ["D3", "A3", "C4", "F4", "A4"],
        0.03,
        1.3,
        0.48,
        "down",
        true
      );
      playPiano(s, "F4", 0.42, 1.0, 0.48, true);
    }

    // Tactile stamp accent right at +0.42s, locking the ending cadence closed
    playKick(s, 0.42, 0.62, true);
    playSnare(s, 0.42, 0.32, true);

    // Clean final fade to silence so the song is 100% closed right as the letter sits ready.
    s.master.gain.setValueAtTime(0.94, now + 1.0);
    s.master.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
  } catch {}
}
