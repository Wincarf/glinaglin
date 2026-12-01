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
    [720, 0, 0.026, 'triangle', 0.009],
    [1440, 0.004, 0.018, 'sine', 0.004]
  ],
  success: [
    [523.25, 0, 0.055, 'sine', 0.018],
    [659.25, 0.045, 0.065, 'sine', 0.02],
    [783.99, 0.095, 0.09, 'sine', 0.022],
    [1567.98, 0.105, 0.06, 'triangle', 0.006]
  ],
  error: [
    [196, 0, 0.08, 'sine', 0.018],
    [146.83, 0.07, 0.13, 'sine', 0.014]
  ],
  tokenize: [
    [261.63, 0, 0.045, 'triangle', 0.012],
    [329.63, 0.04, 0.045, 'triangle', 0.014],
    [392, 0.08, 0.05, 'triangle', 0.016],
    [523.25, 0.12, 0.055, 'triangle', 0.018],
    [1046.5, 0.17, 0.08, 'sine', 0.012]
  ],
  wallet: [
    [880, 0, 0.045, 'triangle', 0.014],
    [1174.66, 0.04, 0.065, 'sine', 0.018],
    [220, 0.055, 0.035, 'sine', 0.007]
  ],
  complete: [
    [523.25, 0, 0.06, 'sine', 0.018],
    [659.25, 0.05, 0.06, 'sine', 0.02],
    [783.99, 0.1, 0.07, 'sine', 0.022],
    [1046.5, 0.16, 0.11, 'sine', 0.024],
    [1318.51, 0.23, 0.14, 'triangle', 0.012]
  ]
};

export function getSoundPalette() {
  return Object.keys(SOUND_SEQUENCES);
}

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
