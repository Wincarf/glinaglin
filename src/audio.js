const STORAGE_KEY = 'glina-glin-sound-v1';

let audioContext = null;
let enabled = loadPreference();

function loadPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function persistPreference() {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Preference persistence is optional.
  }
}

export function isSoundEnabled() {
  return enabled;
}

export function setSoundEnabled(value) {
  enabled = Boolean(value);
  persistPreference();
  return enabled;
}

export function toggleSound() {
  return setSoundEnabled(!enabled);
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  try {
    audioContext = audioContext || new Context();
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  } catch {
    return null;
  }
}

function tone(context, frequency, offset, duration, type = 'sine', volume = 0.025) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + offset;
  const end = start + duration;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

const SOUND_SEQUENCES = {
  click: [
    [560, 0, 0.035, 'triangle', 0.012]
  ],
  success: [
    [523, 0, 0.06, 'sine', 0.024],
    [659, 0.055, 0.07, 'sine', 0.024],
    [784, 0.12, 0.09, 'sine', 0.026]
  ],
  error: [
    [220, 0, 0.09, 'sine', 0.022],
    [174, 0.075, 0.12, 'sine', 0.018]
  ],
  tokenize: [
    [330, 0, 0.06, 'triangle', 0.02],
    [440, 0.055, 0.06, 'triangle', 0.022],
    [660, 0.11, 0.07, 'triangle', 0.024],
    [880, 0.17, 0.1, 'triangle', 0.026]
  ],
  wallet: [
    [740, 0, 0.055, 'sine', 0.022],
    [988, 0.05, 0.085, 'sine', 0.024]
  ]
};

export function playSound(name) {
  if (!enabled) return;
  const sequence = SOUND_SEQUENCES[name];
  if (!sequence) return;
  try {
    const context = getAudioContext();
    if (!context) return;
    for (const note of sequence) {
      tone(context, ...note);
    }
  } catch {
    // Audio feedback is optional and must never interrupt the learning flow.
  }
}
