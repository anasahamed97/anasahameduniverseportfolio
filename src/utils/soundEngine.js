// Shared Web Audio API synthesizer for Anas Ahamed: The Universe
// Zero external audio files — 100% procedural Web Audio synthesis.

const STORAGE_KEY = 'universe_audio_prefs_v2'

const DEFAULT_PREFS = {
  muted: false,
  ambientVolume: 0.55,
  sfxVolume: 0.85,
}

// Pentatonic / Lydian cosmic frequencies for the 7 project stars
const STAR_FREQS = [523.25, 587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PREFS }
    const parsed = JSON.parse(raw)
    return {
      muted: Boolean(parsed.muted),
      ambientVolume:
        typeof parsed.ambientVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.ambientVolume))
          : DEFAULT_PREFS.ambientVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.sfxVolume))
          : DEFAULT_PREFS.sfxVolume,
    }
  } catch {
    return { ...DEFAULT_PREFS }
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

class SoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.ambientGain = null
    this.sfxGain = null
    this.ambientNodes = []
    this.ambientRunning = false
    this.initialized = false
    this.prefs = loadPrefs()
    this.lastPlayed = new Map()
    this.visibilityBound = false
    this.onVisibilityChange = this.handleVisibilityChange.bind(this)
  }

  isAvailable() {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.AudioContext || window.webkitAudioContext)
    )
  }

  getPrefs() {
    return { ...this.prefs }
  }

  init(startMuted = false) {
    if (!this.isAvailable()) return false

    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        this.ctx = new AudioCtx()

        this.masterGain = this.ctx.createGain()
        this.ambientGain = this.ctx.createGain()
        this.sfxGain = this.ctx.createGain()

        this.ambientGain.connect(this.masterGain)
        this.sfxGain.connect(this.masterGain)
        this.masterGain.connect(this.ctx.destination)
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume()
      }

      this.prefs.muted = startMuted
      savePrefs(this.prefs)
      this.applyGains()

      if (!this.visibilityBound && typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', this.onVisibilityChange)
        this.visibilityBound = true
      }

      this.initialized = true
      if (!startMuted) {
        this.startAmbience()
      }
      return true
    } catch {
      return false
    }
  }

  applyGains() {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const isHidden = typeof document !== 'undefined' && document.hidden
    const targetMaster = this.prefs.muted || isHidden ? 0 : 1

    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(targetMaster, now)

    this.ambientGain.gain.cancelScheduledValues(now)
    this.ambientGain.gain.setValueAtTime(this.prefs.ambientVolume * 0.42, now)

    this.sfxGain.gain.cancelScheduledValues(now)
    this.sfxGain.gain.setValueAtTime(this.prefs.sfxVolume * 0.95, now)
  }

  handleVisibilityChange() {
    if (!this.ctx) return
    this.applyGains()
    if (document.hidden && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {})
    } else if (!document.hidden && !this.prefs.muted && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
  }

  setMuted(muted) {
    this.prefs.muted = Boolean(muted)
    savePrefs(this.prefs)
    if (!muted && !this.initialized) {
      this.init(false)
      return
    }
    if (this.ctx) {
      if (!muted && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {})
      }
      if (!muted && !this.ambientRunning) {
        this.startAmbience()
      }
      this.applyGains()
    }
  }

  setAmbientVolume(vol) {
    this.prefs.ambientVolume = Math.min(1, Math.max(0, vol))
    savePrefs(this.prefs)
    this.applyGains()
  }

  setSfxVolume(vol) {
    this.prefs.sfxVolume = Math.min(1, Math.max(0, vol))
    savePrefs(this.prefs)
    this.applyGains()
  }

  canPlayCue(key, cooldownMs = 140) {
    if (!this.initialized || !this.ctx || this.prefs.muted) return false
    if (typeof document !== 'undefined' && document.hidden) return false
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    const now = performance.now()
    const prev = this.lastPlayed.get(key) || 0
    if (now - prev < cooldownMs) return false
    this.lastPlayed.set(key, now)
    return true
  }

  startAmbience() {
    if (!this.ctx || this.ambientRunning) return
    try {
      const now = this.ctx.currentTime
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(190, now)
      filter.Q.setValueAtTime(0.8, now)
      filter.connect(this.ambientGain)

      const freqs = [55, 82.41, 110.2]
      const oscs = freqs.map((f, i) => {
        const osc = this.ctx.createOscillator()
        const g = this.ctx.createGain()
        osc.type = i === 0 ? 'sine' : 'triangle'
        osc.frequency.setValueAtTime(f, now)
        g.gain.setValueAtTime(i === 0 ? 0.45 : 0.16, now)
        osc.connect(g)
        g.connect(filter)
        osc.start(now)
        return { osc, g }
      })

      // Gentle LFO modulating filter cutoff for breathing cosmic ambience
      const lfo = this.ctx.createOscillator()
      const lfoGain = this.ctx.createGain()
      lfo.type = 'sine'
      lfo.frequency.setValueAtTime(0.08, now)
      lfoGain.gain.setValueAtTime(65, now)
      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)
      lfo.start(now)

      this.ambientNodes = [filter, lfo, lfoGain, ...oscs.flatMap((o) => [o.osc, o.g])]
      this.ambientRunning = true
    } catch {
      // Ignore audio errors
    }
  }

  stopAmbience() {
    this.ambientNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop()
        if (typeof node.disconnect === 'function') node.disconnect()
      } catch {
        // Ignore
      }
    })
    this.ambientNodes = []
    this.ambientRunning = false
  }

  // Big Bang: low-frequency build-up -> cinematic impact -> expanding atmospheric wave
  playBigBang(elapsedSec = 0) {
    if (!this.initialized || !this.ctx || this.prefs.muted) return
    if (typeof document !== 'undefined' && document.hidden) return
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    const ctx = this.ctx
    const now = ctx.currentTime
    const remainingToImpact = Math.max(0.06, 3.8 - elapsedSec)

    // 1. Low-frequency build-up if before impact
    if (elapsedSec < 3.65) {
      const buildOsc = ctx.createOscillator()
      const buildGain = ctx.createGain()
      buildOsc.type = 'sine'
      buildOsc.frequency.setValueAtTime(36 + elapsedSec * 18, now)
      buildOsc.frequency.exponentialRampToValueAtTime(140, now + remainingToImpact)
      buildGain.gain.setValueAtTime(0.001, now)
      buildGain.gain.exponentialRampToValueAtTime(0.55, now + Math.max(0.1, remainingToImpact - 0.12))
      buildGain.gain.exponentialRampToValueAtTime(0.001, now + remainingToImpact + 0.18)
      buildOsc.connect(buildGain)
      buildGain.connect(this.sfxGain)
      buildOsc.start(now)
      buildOsc.stop(now + remainingToImpact + 0.22)
    }

    // 2. Cinematic impact
    const impactTime = now + (elapsedSec >= 3.8 ? 0.02 : remainingToImpact)
    const subOsc = ctx.createOscillator()
    const subGain = ctx.createGain()
    subOsc.type = 'triangle'
    subOsc.frequency.setValueAtTime(112, impactTime)
    subOsc.frequency.exponentialRampToValueAtTime(28, impactTime + 1.8)
    subGain.gain.setValueAtTime(0.001, impactTime)
    subGain.gain.linearRampToValueAtTime(0.95, impactTime + 0.035)
    subGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 2.6)
    subOsc.connect(subGain)
    subGain.connect(this.sfxGain)
    subOsc.start(impactTime)
    subOsc.stop(impactTime + 2.7)

    // 3. Expanding atmospheric wave (filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 3.4)
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(180, impactTime)
    filter.frequency.exponentialRampToValueAtTime(1900, impactTime + 0.3)
    filter.frequency.exponentialRampToValueAtTime(200, impactTime + 3.3)

    const waveGain = ctx.createGain()
    waveGain.gain.setValueAtTime(0.001, impactTime)
    waveGain.gain.linearRampToValueAtTime(0.62, impactTime + 0.06)
    waveGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 3.3)

    noise.connect(filter)
    filter.connect(waveGain)
    waveGain.connect(this.sfxGain)
    noise.start(impactTime)
    noise.stop(impactTime + 3.4)
  }

  // Black hole: deep gravitational rumble & subtle resonance
  playBlackHole(isSelect = false) {
    if (!this.canPlayCue('blackhole', isSelect ? 250 : 420)) return
    const ctx = this.ctx
    const now = ctx.currentTime

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc1.type = 'sine'
    osc2.type = 'triangle'
    osc1.frequency.setValueAtTime(isSelect ? 46 : 52, now)
    osc2.frequency.setValueAtTime(isSelect ? 69 : 78, now)
    osc1.frequency.exponentialRampToValueAtTime(34, now + (isSelect ? 1.4 : 0.7))

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(220, now)
    filter.frequency.exponentialRampToValueAtTime(95, now + (isSelect ? 1.4 : 0.7))

    const peak = isSelect ? 0.48 : 0.26
    const dur = isSelect ? 1.45 : 0.75
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(peak, now + 0.08)
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

    osc1.connect(filter)
    osc2.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxGain)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + dur + 0.05)
    osc2.stop(now + dur + 0.05)
  }

  // Project stars: delicate individual chimes
  playStarChime(index = 0, isSelect = false) {
    if (!this.canPlayCue(`star-${index}-${isSelect ? 'sel' : 'hov'}`, isSelect ? 180 : 220)) {
      return
    }
    const ctx = this.ctx
    const now = ctx.currentTime
    const baseFreq = STAR_FREQS[index % STAR_FREQS.length]

    const osc = ctx.createOscillator()
    const overtone = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    overtone.type = 'sine'
    osc.frequency.setValueAtTime(baseFreq, now)
    overtone.frequency.setValueAtTime(baseFreq * 2.0, now)

    const overtoneGain = ctx.createGain()
    overtoneGain.gain.setValueAtTime(0.18, now)

    const peak = isSelect ? 0.34 : 0.20
    const dur = isSelect ? 1.15 : 0.65

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(peak, now + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur)

    osc.connect(gain)
    overtone.connect(overtoneGain)
    overtoneGain.connect(gain)
    gain.connect(this.sfxGain)

    osc.start(now)
    overtone.start(now)
    osc.stop(now + dur + 0.05)
    overtone.stop(now + dur + 0.05)
  }

  // Skills: soft digital tone
  playSkillTone() {
    if (!this.canPlayCue('skill', 120)) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(660, now)
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.14)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.25)
  }

  // Navigation: subtle interface sound
  playNavTone() {
    if (!this.canPlayCue('nav', 100)) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(340, now)
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.08)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.18, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(now)
    osc.stop(now + 0.16)
  }

  dispose() {
    this.stopAmbience()
    if (this.visibilityBound && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange)
      this.visibilityBound = false
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {})
      this.ctx = null
    }
    this.initialized = false
  }
}

export const soundEngine = new SoundEngine()
