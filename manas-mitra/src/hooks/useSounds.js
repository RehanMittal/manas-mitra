// Global sound effects using Web Audio API — no external files needed
const AudioCtx = window.AudioContext || window.webkitAudioContext

let ctx = null
const getCtx = () => {
  if (!ctx) ctx = new AudioCtx()
  return ctx
}

function playTone({ frequency = 440, type = 'sine', duration = 0.15, volume = 0.3, fadeOut = true, delay = 0 }) {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.type = type
    osc.frequency.setValueAtTime(frequency, ac.currentTime + delay)
    gain.gain.setValueAtTime(volume, ac.currentTime + delay)
    if (fadeOut) gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + delay + duration)
    osc.start(ac.currentTime + delay)
    osc.stop(ac.currentTime + delay + duration + 0.05)
  } catch (e) { /* silently fail */ }
}

export const sounds = {
  // Soft pop — button tap
  tap: () => playTone({ frequency: 600, type: 'sine', duration: 0.08, volume: 0.2 }),

  // Message sent — rising note
  send: () => {
    playTone({ frequency: 440, duration: 0.1, volume: 0.25 })
    playTone({ frequency: 660, duration: 0.1, volume: 0.2, delay: 0.08 })
  },

  // Message received — gentle chime
  receive: () => {
    playTone({ frequency: 523, type: 'sine', duration: 0.12, volume: 0.2 })
    playTone({ frequency: 784, type: 'sine', duration: 0.15, volume: 0.15, delay: 0.1 })
  },

  // Success / positive — happy ding
  success: () => {
    playTone({ frequency: 523, duration: 0.1, volume: 0.3 })
    playTone({ frequency: 659, duration: 0.1, volume: 0.25, delay: 0.1 })
    playTone({ frequency: 784, duration: 0.2, volume: 0.2, delay: 0.2 })
  },

  // Bubble pop
  pop: () => {
    playTone({ frequency: 800 + Math.random() * 400, type: 'sine', duration: 0.06, volume: 0.25 })
  },

  // Navigation / screen change
  navigate: () => playTone({ frequency: 392, type: 'sine', duration: 0.1, volume: 0.15 }),

  // Error / warning
  warning: () => {
    playTone({ frequency: 300, type: 'sawtooth', duration: 0.1, volume: 0.2 })
    playTone({ frequency: 250, type: 'sawtooth', duration: 0.15, volume: 0.15, delay: 0.1 })
  },

  // Mood selected
  mood: () => playTone({ frequency: 440 + Math.random() * 200, type: 'sine', duration: 0.12, volume: 0.2 }),

  // Breathing inhale — rising
  inhale: () => {
    for (let i = 0; i < 8; i++) {
      playTone({ frequency: 200 + i * 30, type: 'sine', duration: 0.5, volume: 0.08, delay: i * 0.5 })
    }
  },

  // Breathing exhale — falling
  exhale: () => {
    for (let i = 0; i < 8; i++) {
      playTone({ frequency: 400 - i * 25, type: 'sine', duration: 0.5, volume: 0.08, delay: i * 0.5 })
    }
  },

  // Mic start
  micOn: () => {
    playTone({ frequency: 880, duration: 0.08, volume: 0.2 })
    playTone({ frequency: 1100, duration: 0.08, volume: 0.15, delay: 0.08 })
  },

  // Mic stop
  micOff: () => {
    playTone({ frequency: 1100, duration: 0.08, volume: 0.15 })
    playTone({ frequency: 880, duration: 0.08, volume: 0.2, delay: 0.08 })
  },
}

export default sounds
