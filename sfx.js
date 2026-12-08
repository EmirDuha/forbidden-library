// Little sounds for the books: taking one off the shelf, putting it back, turning a page.
// They're made on the spot with the browser's Web Audio API (shaped noise and low tones),
// so there are no sound files and nothing to license.

const VOLUME = 0.32; // overall loudness of the effects

let audio = null;
let master = null;
let noise = null;

// The audio engine can only start after the visitor has clicked something,
// and every sound here follows a click, so it's created on first use.
function ready() {
  if (!audio) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    audio = new Context();
    master = audio.createGain();
    master.gain.value = VOLUME;
    master.connect(audio.destination);

    // two seconds of white noise to shape into paper and wood sounds
    noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (audio.state === 'suspended') audio.resume();
  return true;
}

// A burst of filtered noise. `shape` is a list of [seconds, loudness] points.
function rustle({ at = 0, type = 'bandpass', from, to = from, q = 1, shape }) {
  const start = audio.currentTime + at;
  const end = start + shape.at(-1)[0];

  const source = audio.createBufferSource();
  source.buffer = noise;
  source.playbackRate.value = 0.8 + Math.random() * 0.4;

  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, end);

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  for (const [time, level] of shape) gain.gain.linearRampToValueAtTime(Math.max(level, 0.0001), start + time);

  source.connect(filter).connect(gain).connect(master);
  source.start(start, Math.random() * 1);
  source.stop(end + 0.05);
}

// A short low knock, like a book's weight landing on wood.
function thump({ at = 0, from = 140, to = 60, level = 0.9, length = 0.18 }) {
  const start = audio.currentTime + at;
  const osc = audio.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + length);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(level, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + length + 0.05);
  // a dull tap of noise on top
  rustle({ at, type: 'lowpass', from: 900, to: 300, shape: [[0.005, level * 0.5], [0.08, 0]] });
}

// Paper: a quick swish with a few flutters, then the page settling.
function paper(at = 0, depth = 1) {
  rustle({
    at,
    from: 1600 * depth,
    to: 4200 * depth,
    q: 0.7,
    shape: [[0.03, 0.55], [0.09, 0.3], [0.14, 0.6], [0.2, 0.25], [0.26, 0.45], [0.4, 0]],
  });
  rustle({ at: at + 0.32, type: 'lowpass', from: 1400, to: 500, shape: [[0.02, 0.35], [0.16, 0]] });
}

// One short, soft swish of paper.
function swish(at) {
  rustle({
    at,
    type: 'bandpass',
    from: 1200,
    to: 2600,
    q: 0.6,
    shape: [[0.04, 0.22], [0.1, 0.12], [0.18, 0]],
  });
}

// Turning a page.
export function pageTurn() {
  if (!ready()) return;
  swish(0.04);
}

// Taking a book: the same short, soft swish as a page, as the cover falls open.
export function takeBook() {
  if (!ready()) return;
  swish(1.27);
}

// The cover closing, then the book sliding back in and settling on the shelf.
export function shelveBook() {
  if (!ready()) return;
  paper(0, 0.7);
  thump({ at: 0.58, from: 150, to: 60, level: 0.8 });
  rustle({ at: 0.95, from: 650, to: 1000, q: 2.2, shape: [[0.08, 0.2], [0.3, 0.4], [0.5, 0.12], [0.58, 0]] });
  thump({ at: 1.48, from: 110, to: 50, level: 0.6, length: 0.2 });
}