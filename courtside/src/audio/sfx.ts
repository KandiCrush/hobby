/**
 * Bruitages synthétisés en direct (Web Audio API) : aucun fichier audio,
 * aucun droit à gérer. Chaque son est une petite recette d'oscillateurs et
 * de bruit filtré.
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noiseBuf: AudioBuffer | null = null

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.ratio.value = 4
    master = ctx.createGain()
    master.gain.value = 0.7
    master.connect(comp).connect(ctx.destination)
    // 2 s de bruit blanc réutilisable
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  return { ctx, out: master!, noise: noiseBuf! }
}

/**
 * Les navigateurs n'autorisent le son qu'après une action de l'utilisateur, et
 * peuvent suspendre le moteur audio (onglet en arrière-plan, changement de sortie,
 * Safari). On le (re)démarre à chaque clic ou touche.
 */
export function installAudioUnlock() {
  const unlock = () => {
    audio()
  }
  window.addEventListener('pointerdown', unlock, true)
  window.addEventListener('keydown', unlock, true)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx && ctx.state !== 'running') ctx.resume().catch(() => {})
  })
}

/** État du moteur audio (diagnostic). */
export const audioState = () => ctx?.state ?? 'not-created'

/** Baisse les bruitages pendant que la voix parle. */
export function duck(on: boolean) {
  if (!ctx || !master) return
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setTargetAtTime(on ? 0.3 : 0.7, t, 0.15)
}

/** Enveloppe : montée rapide puis décroissance exponentielle. */
function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function noise(opts: { type: BiquadFilterType; freq: number; q?: number; peak: number; attack: number; decay: number; delay?: number; sweepTo?: number }) {
  const { ctx, out, noise } = audio()
  const t = ctx.currentTime + (opts.delay ?? 0)
  const src = ctx.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = 0.8 + Math.random() * 0.4
  const f = ctx.createBiquadFilter()
  f.type = opts.type
  f.frequency.setValueAtTime(opts.freq, t)
  if (opts.sweepTo) f.frequency.exponentialRampToValueAtTime(opts.sweepTo, t + opts.attack + opts.decay)
  f.Q.value = opts.q ?? 1
  const g = ctx.createGain()
  env(g, t, opts.peak, opts.attack, opts.decay)
  src.connect(f).connect(g).connect(out)
  src.start(t, Math.random())
  src.stop(t + opts.attack + opts.decay + 0.05)
}

function tone(opts: { type: OscillatorType; freq: number; to?: number; peak: number; attack: number; decay: number; delay?: number }) {
  const { ctx, out } = audio()
  const t = ctx.currentTime + (opts.delay ?? 0)
  const o = ctx.createOscillator()
  o.type = opts.type
  o.frequency.setValueAtTime(opts.freq, t)
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + opts.attack + opts.decay)
  const g = ctx.createGain()
  env(g, t, opts.peak, opts.attack, opts.decay)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + opts.attack + opts.decay + 0.05)
}

const jitter = (v: number, r = 0.08) => v * (1 + (Math.random() * 2 - 1) * r)

export const sfx = {
  /** Rebond du ballon sur le parquet : un « pong » grave et un claquement. */
  bounce(level = 1) {
    tone({ type: 'sine', freq: jitter(165), to: 75, peak: 0.3 * level, attack: 0.003, decay: 0.13 })
    noise({ type: 'bandpass', freq: jitter(850), q: 1.4, peak: 0.1 * level, attack: 0.002, decay: 0.04 })
  },
  /** Le ballon qui fend l'air. */
  whoosh() {
    noise({ type: 'bandpass', freq: 500, sweepTo: 1600, q: 0.8, peak: 0.08, attack: 0.08, decay: 0.18 })
  },
  /** Réception dans les mains : claquement sec. */
  catch() {
    noise({ type: 'bandpass', freq: jitter(1700), q: 1.2, peak: 0.35, attack: 0.002, decay: 0.06 })
    tone({ type: 'sine', freq: 120, to: 80, peak: 0.2, attack: 0.002, decay: 0.07 })
  },
  /** Lâcher du tir : léger frottement des doigts. */
  release() {
    noise({ type: 'highpass', freq: 2500, peak: 0.08, attack: 0.005, decay: 0.05 })
  },
  /** Filet : « chhh » doux. */
  swish() {
    noise({ type: 'highpass', freq: 3200, peak: 0.22, attack: 0.03, decay: 0.32 })
    noise({ type: 'bandpass', freq: 5500, q: 0.7, peak: 0.12, attack: 0.04, decay: 0.25, delay: 0.03 })
  },
  /** Cercle : partiels métalliques inharmoniques. */
  rim() {
    for (const [f, p] of [
      [523, 0.22],
      [1187, 0.12],
      [1979, 0.08],
      [2813, 0.05],
    ] as const)
      tone({ type: 'sine', freq: jitter(f, 0.02), peak: p, attack: 0.002, decay: 0.45 })
    noise({ type: 'bandpass', freq: 1400, q: 2, peak: 0.25, attack: 0.002, decay: 0.05 })
  },
  /** Coup de sifflet : deux sons aigus proches qui battent, avec trille. */
  whistle() {
    const { ctx, out } = audio()
    const t = ctx.currentTime
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.02)
    g.gain.setValueAtTime(0.16, t + 0.45)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    const trill = ctx.createGain()
    trill.gain.value = 0.6
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 28
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.4
    lfo.connect(lfoGain).connect(trill.gain)
    for (const f of [2750, 2890]) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f
      o.connect(trill)
      o.start(t)
      o.stop(t + 0.65)
    }
    trill.connect(g).connect(out)
    lfo.start(t)
    lfo.stop(t + 0.65)
  },
  /** Appui sur le parquet : frottement de semelle court et mat. */
  step() {
    noise({ type: 'lowpass', freq: jitter(700, 0.2), peak: 0.07, attack: 0.004, decay: 0.07 })
    noise({ type: 'bandpass', freq: jitter(2200, 0.15), q: 3, peak: 0.012, attack: 0.01, decay: 0.05 })
  },
  /** Buzzer de fin de chrono. */
  buzzer() {
    tone({ type: 'square', freq: 196, peak: 0.07, attack: 0.01, decay: 0.9 })
    tone({ type: 'square', freq: 294, peak: 0.05, attack: 0.01, decay: 0.9 })
  },
  /** Un joueur est mis en avant : petit « tic » doux, deux notes. */
  focus() {
    tone({ type: 'sine', freq: 880, peak: 0.05, attack: 0.004, decay: 0.09 })
    tone({ type: 'sine', freq: 1320, peak: 0.035, attack: 0.004, decay: 0.12, delay: 0.06 })
  },
  /** Un écran est posé : choc sourd de deux corps. */
  screen() {
    tone({ type: 'sine', freq: 95, to: 55, peak: 0.32, attack: 0.004, decay: 0.18 })
    noise({ type: 'lowpass', freq: 500, peak: 0.12, attack: 0.003, decay: 0.08 })
  },
  /** Une zone s'allume : léger souffle qui monte. */
  zone() {
    noise({ type: 'bandpass', freq: 600, sweepTo: 2400, q: 1.2, peak: 0.045, attack: 0.18, decay: 0.32 })
    tone({ type: 'sine', freq: 660, to: 990, peak: 0.02, attack: 0.15, decay: 0.3 })
  },
  /** Le public réagit (panier). */
  cheer() {
    noise({ type: 'bandpass', freq: 1000, q: 0.6, peak: 0.07, attack: 0.35, decay: 1.2 })
    noise({ type: 'bandpass', freq: 550, q: 0.8, peak: 0.05, attack: 0.3, decay: 1.4 })
  },
}

/* ------------------------------------------------------------------ */
/* Rumeur du public en continu                                          */
/* ------------------------------------------------------------------ */

let ambience: { stop: () => void } | null = null

export function startAmbience() {
  if (ambience) return
  const { ctx, out, noise } = audio()
  const src = ctx.createBufferSource()
  src.buffer = noise
  src.loop = true
  src.playbackRate.value = 0.5
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420
  const bp = ctx.createBiquadFilter()
  bp.type = 'peaking'
  bp.frequency.value = 450
  bp.gain.value = 6
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.012, ctx.currentTime + 1.5)
  src.connect(lp).connect(bp).connect(g).connect(out)
  src.start()
  ambience = {
    stop() {
      const t = ctx.currentTime
      g.gain.cancelScheduledValues(t)
      g.gain.setValueAtTime(g.gain.value, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
      src.stop(t + 0.6)
    },
  }
}

export function stopAmbience() {
  ambience?.stop()
  ambience = null
}
