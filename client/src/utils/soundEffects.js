let soundEnabled = true;

export const toggleSounds = () => {
  soundEnabled = !soundEnabled;
  return soundEnabled;
};

export const getSoundStatus = () => {
  return soundEnabled;
};

const playTone = (frequency, type, duration, volume = 0.1) => {
  if (!soundEnabled) return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    // Smooth ramp down
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (err) {
    console.warn('Audio context playback failed:', err);
  }
};

export const playClick = () => {
  playTone(600, 'sine', 0.08, 0.15);
};

export const playBeep = () => {
  playTone(800, 'sine', 0.1, 0.08);
};

export const playSuccess = () => {
  // Arpeggio sound
  playTone(523.25, 'sine', 0.15, 0.12); // C5
  setTimeout(() => playTone(659.25, 'sine', 0.15, 0.12), 80); // E5
  setTimeout(() => playTone(783.99, 'sine', 0.3, 0.12), 160); // G5
};

export const playFail = () => {
  playTone(220, 'sawtooth', 0.25, 0.1); // A3
  setTimeout(() => playTone(196, 'sawtooth', 0.4, 0.1), 100); // G3
};

export const playWin = () => {
  playTone(523.25, 'sine', 0.2, 0.1); // C5
  setTimeout(() => playTone(659.25, 'sine', 0.2, 0.1), 100); // E5
  setTimeout(() => playTone(783.99, 'sine', 0.2, 0.1), 200); // G5
  setTimeout(() => playTone(1046.50, 'sine', 0.5, 0.1), 300); // C6
};
