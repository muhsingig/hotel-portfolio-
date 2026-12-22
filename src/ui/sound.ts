/** Street sounds, made from noise and simple tones. Off until somebody asks for them. */
let context: AudioContext | undefined;
let master: GainNode | undefined;
let on = false;

function noise(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < data.length; i++) { brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = brown * 3.2; }
  const source = ctx.createBufferSource();
  source.buffer = buffer; source.loop = true;
  return source;
}

function start(): void {
  const ctx = (context = new AudioContext());
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  // Distant traffic: low noise that swells and passes.
  const traffic = noise(ctx, 6);
  const low = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 320 });
  const swell = new GainNode(ctx, { gain: 0.34 });
  const drift = new OscillatorNode(ctx, { frequency: 0.07 });
  const depth = new GainNode(ctx, { gain: 0.14 });
  drift.connect(depth).connect(swell.gain);
  traffic.connect(low).connect(swell).connect(master);
  traffic.start(); drift.start();
  // A radio through a wall: a slow waltz with the treble taken off.
  const wall = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 620, Q: 2 });
  wall.connect(new GainNode(ctx, { gain: 0.09 })).connect(master);
  const tune = [57, 64, 69, 62, 69, 74, 60, 67, 72, 59, 67, 71];
  let beat = 0;
  const play = (): void => {
    if (!on || !context || context.state !== 'running') return;
    const note = tune[beat % tune.length]! + (beat % 24 > 11 ? 0 : 5);
    const osc = new OscillatorNode(ctx, { type: 'triangle', frequency: 440 * 2 ** ((note - 69) / 12) });
    const env = new GainNode(ctx, { gain: 0 });
    const now = ctx.currentTime;
    env.gain.setTargetAtTime(beat % 3 === 0 ? 0.8 : 0.4, now, 0.02);
    env.gain.setTargetAtTime(0, now + 0.12, 0.28);
    osc.connect(env).connect(wall);
    osc.start(now); osc.stop(now + 1.6);
    beat++;
  };
  setInterval(play, 430);
}

export function ring(): void {
  if (!on || !context || !master) return;
  for (const [f, wait] of [[784, 0], [622, 0.34]] as const) {
    const t = context.currentTime + wait;
    const osc = new OscillatorNode(context, { frequency: f });
    const env = new GainNode(context, { gain: 0 });
    env.gain.setTargetAtTime(0.22, t, 0.004);
    env.gain.setTargetAtTime(0, t + 0.03, 0.26);
    osc.connect(env).connect(master);
    osc.start(t); osc.stop(t + 1.8);
  }
}

export function knockSound(): void {
  if (!on || !context || !master) return;
  for (const wait of [0, 0.17, 0.42]) {
    const t = context.currentTime + wait;
    const osc = new OscillatorNode(context, { frequency: 150 });
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);
    const env = new GainNode(context, { gain: 0 });
    env.gain.setTargetAtTime(0.9, t, 0.002);
    env.gain.setTargetAtTime(0, t + 0.02, 0.035);
    osc.connect(env).connect(master);
    osc.start(t); osc.stop(t + 0.4);
  }
}

export function soundSwitch(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-sound]');
  if (!button || typeof AudioContext === 'undefined') return;
  button.hidden = false;
  button.addEventListener('click', () => {
    on = !on;
    if (on && !context) start();
    if (on) void context?.resume();
    master?.gain.setTargetAtTime(on ? 0.6 : 0, context!.currentTime, 0.4);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Turn the street sounds off' : 'Turn the street sounds on';
  });
  document.addEventListener('visibilitychange', () => { if (on) void (document.hidden ? context?.suspend() : context?.resume()); });
}
