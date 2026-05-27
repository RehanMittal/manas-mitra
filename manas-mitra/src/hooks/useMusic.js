// Procedural ambient music engine — pure Web Audio API, no files needed
// Each "playlist" generates a different soundscape

let audioCtx = null
const getCtx = () => {
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

// Active nodes we need to stop
let activeNodes = []
let activeIntervals = []

export function stopMusic() {
  activeIntervals.forEach(clearInterval)
  activeIntervals = []
  activeNodes.forEach(n => { try { n.stop?.(); n.disconnect?.() } catch (e) {} })
  activeNodes = []
}

function masterGain(ctx, vol = 0.18) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(vol, ctx.currentTime)
  g.connect(ctx.destination)
  return g
}

function fadeIn(gainNode, ctx, duration = 2, target = 0.18) {
  gainNode.gain.setValueAtTime(0, ctx.currentTime)
  gainNode.gain.linearRampToValueAtTime(target, ctx.currentTime + duration)
}

// ── Drone / pad layer ─────────────────────────────────────────
function createDrone(ctx, freq, vol = 0.06, type = 'sine') {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, ctx.currentTime)
  gain.gain.setValueAtTime(vol, ctx.currentTime)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  activeNodes.push(osc, gain)
  return { osc, gain }
}

// ── Slow LFO vibrato ──────────────────────────────────────────
function addVibrato(ctx, osc, depth = 2, rate = 0.3) {
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.setValueAtTime(rate, ctx.currentTime)
  lfoGain.gain.setValueAtTime(depth, ctx.currentTime)
  lfo.connect(lfoGain)
  lfoGain.connect(osc.frequency)
  lfo.start()
  activeNodes.push(lfo, lfoGain)
}

// ── Pink noise (ocean / rain) ─────────────────────────────────
function createNoise(ctx, vol = 0.08, color = 'pink') {
  const bufferSize = ctx.sampleRate * 4
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    if (color === 'pink') {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + white * 0.5362) * 0.11
    } else {
      // brown noise — deeper rumble
      b0 = (b0 + 0.02 * white) / 1.02
      data[i] = b0 * 3.5
    }
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(vol, ctx.currentTime)
  // Low-pass filter for warmth
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(color === 'pink' ? 800 : 400, ctx.currentTime)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start()
  activeNodes.push(source, gain, filter)
  return { source, gain }
}

// ── Pluck / bell note ─────────────────────────────────────────
function pluck(ctx, freq, time, vol = 0.08, decay = 1.2) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, time)
  gain.gain.setValueAtTime(vol, time)
  gain.gain.exponentialRampToValueAtTime(0.001, time + decay)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(time)
  osc.stop(time + decay + 0.1)
  activeNodes.push(osc, gain)
}

// ── Pentatonic scale helpers ──────────────────────────────────
const PENTA_CALM   = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25] // C penta
const PENTA_HAPPY  = [329.63, 369.99, 415.30, 493.88, 554.37, 659.25] // E penta
const PENTA_DEEP   = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63] // low C penta
const PENTA_MEDITATE = [174.61, 196.00, 220.00, 261.63, 293.66, 349.23] // F penta

function scheduleArpeggio(ctx, scale, intervalMs, vol = 0.07, decay = 1.8) {
  let idx = 0
  const iv = setInterval(() => {
    if (!audioCtx || audioCtx.state === 'closed') return
    const freq = scale[Math.floor(Math.random() * scale.length)]
    pluck(ctx, freq, ctx.currentTime, vol, decay)
    idx++
  }, intervalMs)
  activeIntervals.push(iv)
}

// ── SOUNDSCAPES ───────────────────────────────────────────────

function playOceanCalm() {
  const ctx = getCtx()
  // Ocean waves — layered pink noise with slow volume LFO
  const { gain: noiseGain } = createNoise(ctx, 0.12, 'pink')
  const lfo = ctx.createOscillator()
  const lfoG = ctx.createGain()
  lfo.frequency.setValueAtTime(0.15, ctx.currentTime) // very slow wave
  lfoG.gain.setValueAtTime(0.06, ctx.currentTime)
  lfo.connect(lfoG)
  lfoG.connect(noiseGain.gain)
  lfo.start()
  activeNodes.push(lfo, lfoG)
  // Gentle drone
  const d1 = createDrone(ctx, 130.81, 0.04, 'sine')
  const d2 = createDrone(ctx, 196.00, 0.03, 'sine')
  addVibrato(ctx, d1.osc, 0.5, 0.2)
  // Sparse bell notes
  scheduleArpeggio(ctx, PENTA_CALM, 2800, 0.05, 2.5)
  fadeIn(noiseGain, ctx, 3, 0.12)
}

function playDeepFocus() {
  const ctx = getCtx()
  // Brown noise base — like a coffee shop hum
  createNoise(ctx, 0.07, 'brown')
  // Lo-fi style: slow bass drone
  const d1 = createDrone(ctx, 65.41, 0.05, 'triangle')
  const d2 = createDrone(ctx, 98.00, 0.03, 'triangle')
  addVibrato(ctx, d1.osc, 0.3, 0.1)
  // Occasional soft plucks — like lo-fi piano
  scheduleArpeggio(ctx, PENTA_DEEP, 1800, 0.06, 2.0)
  // High shimmer
  scheduleArpeggio(ctx, [523.25, 587.33, 659.25], 3500, 0.03, 3.0)
}

function playMorningBoost() {
  const ctx = getCtx()
  // Bright, uplifting — faster arpeggios
  const d1 = createDrone(ctx, 329.63, 0.03, 'sine')
  addVibrato(ctx, d1.osc, 1, 0.4)
  scheduleArpeggio(ctx, PENTA_HAPPY, 900, 0.07, 1.2)
  scheduleArpeggio(ctx, PENTA_HAPPY.map(f => f * 2), 1400, 0.04, 1.0)
}

function playSleepSounds() {
  const ctx = getCtx()
  // Rain — pink noise + very slow wave
  const { gain: noiseGain } = createNoise(ctx, 0.15, 'pink')
  const lfo = ctx.createOscillator()
  const lfoG = ctx.createGain()
  lfo.frequency.setValueAtTime(0.08, ctx.currentTime)
  lfoG.gain.setValueAtTime(0.07, ctx.currentTime)
  lfo.connect(lfoG)
  lfoG.connect(noiseGain.gain)
  lfo.start()
  activeNodes.push(lfo, lfoG)
  // Deep sub drone
  createDrone(ctx, 55.00, 0.04, 'sine')
  createDrone(ctx, 82.41, 0.02, 'sine')
  // Very sparse, soft notes
  scheduleArpeggio(ctx, PENTA_DEEP, 4500, 0.04, 3.5)
  fadeIn(noiseGain, ctx, 4, 0.15)
}

function playMeditation() {
  const ctx = getCtx()
  // Tibetan bowl-like tones — slow, resonant
  const d1 = createDrone(ctx, 174.61, 0.05, 'sine')
  const d2 = createDrone(ctx, 261.63, 0.04, 'sine')
  const d3 = createDrone(ctx, 349.23, 0.03, 'sine')
  addVibrato(ctx, d1.osc, 0.8, 0.15)
  addVibrato(ctx, d2.osc, 0.5, 0.12)
  // Slow bell strikes
  scheduleArpeggio(ctx, PENTA_MEDITATE, 3200, 0.08, 4.0)
  // Pink noise breath layer
  createNoise(ctx, 0.04, 'pink')
}

// ── Breathing ambient (used in WellnessZone + ResetButton) ────
export function playBreathingAmbient() {
  stopMusic()
  const ctx = getCtx()
  createDrone(ctx, 174.61, 0.04, 'sine')
  createDrone(ctx, 261.63, 0.03, 'sine')
  createNoise(ctx, 0.05, 'pink')
  scheduleArpeggio(ctx, PENTA_MEDITATE, 4000, 0.05, 3.5)
}

// ── Main play function ────────────────────────────────────────
export function playPlaylist(id) {
  stopMusic()
  try {
    switch (id) {
      case 'calm':      playOceanCalm(); break
      case 'focus':     playDeepFocus(); break
      case 'happy':     playMorningBoost(); break
      case 'sleep':     playSleepSounds(); break
      case 'meditate':  playMeditation(); break
      default: break
    }
  } catch (e) {
    console.warn('Audio error:', e)
  }
}

export default { playPlaylist, stopMusic, playBreathingAmbient }
