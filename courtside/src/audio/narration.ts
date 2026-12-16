import { useEffect, useRef, useState } from 'react'
import type { Scene, Step } from '../engine/types'
import { spoken } from './spoken'
import { duck } from './sfx'

/**
 * Narration audio, une piste par étape.
 *
 * Fichiers : public/audio/<sceneId>/<stepId>.m4a, déclarés dans public/audio/manifest.json :
 *   { "files": { "<sceneId>/<stepId>": { "src": "<sceneId>/<stepId>.m4a", "duration": 12.3 } } }
 * (une simple chaîne « chemin » est aussi acceptée). Ils sont produits par
 * scripts/generate-narration.py à partir des textes de scripts/narration-scripts.ts.
 *
 * Sans entrée dans le manifeste, la narration est simplement absente : rien ne casse.
 */

type Entry = string | { src: string; duration?: number; /** [début, fin] de chaque phrase (s), cf. scripts/align-narration.py */ sent?: [number, number][] }
type Manifest = { files: Record<string, Entry> }
let manifestPromise: Promise<Manifest> | null = null

export function loadManifest(): Promise<Manifest> {
  manifestPromise ??= fetch('/audio/manifest.json')
    .then((r) => (r.ok ? r.json() : { files: {} }))
    .catch(() => ({ files: {} }))
  return manifestPromise
}

const srcOf = (e: Entry | undefined) => (e ? (typeof e === 'string' ? e : e.src) : null)
const durOf = (e: Entry | undefined) => (e && typeof e !== 'string' ? e.duration ?? null : null)

/**
 * Part de la phrase pendant laquelle l'animation de l'étape se déroule (le reste :
 * image tenue), et ralenti maximal. Plus FILL est petit et MIN_RATE grand, plus
 * les joueurs bougent vite pendant la voix.
 */
const FILL = 0.6
const MIN_RATE = 0.15

/** Texte envoyé à la synthèse vocale pour une étape. */
export function narrationScript(step: Step): string {
  return spoken(step.narration ?? step.body)
}

export type NarrationStatus = 'off' | 'missing' | 'ready' | 'playing'

/** Position de lecture : temps dans la piste, durée, et repères de phrases. */
export interface ReadPos {
  t: number
  d: number
  sents?: [number, number][]
}

/**
 * Lit la piste de l'étape courante en suivant la lecture (lecture / pause).
 * La voix garde toujours sa vitesse normale, même quand l'animation est ralentie.
 * Renvoie `speaking` : vrai tant que la piste de l'étape n'est pas terminée.
 * La timeline s'en sert pour attendre la fin de la phrase avant de changer d'étape.
 */
export function useNarration(scene: Scene, step: Step, playing: boolean, enabled: boolean, time: number) {
  const [manifest, setManifest] = useState<Manifest | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const currentKey = useRef<string | null>(null)
  const done = useRef(true)
  const timeRef = useRef(time)
  timeRef.current = time
  const playingRef = useRef(playing)
  playingRef.current = playing
  /** Position demandée dans une étape dont la piste n'est pas encore prête. */
  const pending = useRef<{ i: number; at: number } | null>(null)

  useEffect(() => {
    loadManifest().then(setManifest)
  }, [])

  /**
   * Durées d'écoute de l'étape i, à vitesse normale : `anim` pour l'animation,
   * `voice` pour la voix. L'étape dure la plus longue des deux.
   */
  const timing = (i: number) => {
    const s = scene.steps[i]
    const len = s.t1 - s.t0
    const voice = (enabled && durOf(manifest?.files[`${scene.id}/${s.id}`])) || 0
    const anim = voice ? len / Math.min(1, Math.max(MIN_RATE, len / (voice * FILL))) : len
    return { anim, voice, total: Math.max(anim, voice) }
  }
  /** Instant de la scène → secondes écoulées dans l'écoute de l'étape i. */
  const listenAt = (i: number, t: number) => {
    const s = scene.steps[i]
    return Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))) * timing(i).anim
  }
  /** Place la voix à `at` secondes dans l'explication de l'étape i. */
  const seekVoice = (i: number, at: number) => {
    pending.current = { i, at }
    const a = audio.current
    if (!a || scene.steps[i].id !== step.id) return // la piste arrive avec la nouvelle étape
    pending.current = null
    place(a, at, timing(i).voice)
    if (playingRef.current && !done.current) a.play().then(() => duck(true)).catch(() => {})
  }
  const place = (a: HTMLAudioElement, at: number, d: number) => {
    done.current = d > 0 && at >= d - 0.05
    if (done.current) a.pause()
    a.currentTime = d ? Math.min(at, d) : at
  }

  const key = `${scene.id}/${step.id}`
  const file = srcOf(manifest?.files[key])

  // Nouvelle étape (ou liste des fichiers arrivée entre-temps) : nouvelle piste.
  // La signature inclut le fichier : quand le manifeste arrive après l'affichage
  // de la première étape, sa piste est quand même préparée.
  const sig = `${key}|${file ?? ''}|${enabled}`
  useEffect(() => {
    if (currentKey.current === sig) return
    audio.current?.pause()
    audio.current = null
    currentKey.current = sig
    done.current = true
    const want = pending.current
    pending.current = null
    if (!file || !enabled) return
    const a = new Audio(`/audio/${file}`)
    a.preservesPitch = true
    a.onended = () => {
      done.current = true
      duck(false)
    }
    audio.current = a
    done.current = false
    // On arrive en cours d'étape (barre déplacée, voix réactivée) : reprendre au même endroit
    const i = scene.steps.indexOf(step)
    const at = want && want.i === i ? want.at : listenAt(i, timeRef.current)
    if (at > 0.4) place(a, at, timing(i).voice)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, key, enabled, sig])

  // Lecture / pause suivent la timeline
  useEffect(() => {
    const a = audio.current
    if (!a || !enabled) {
      duck(false)
      return
    }
    if (playing && !done.current) {
      a.play().then(() => duck(true)).catch(() => {})
    } else {
      a.pause()
      duck(false)
    }
  }, [playing, enabled, key, file])

  // Narration coupée en cours de route
  useEffect(() => {
    if (!enabled) {
      audio.current?.pause()
      done.current = true
      currentKey.current = null
    }
  }, [enabled])

  useEffect(
    () => () => {
      audio.current?.pause()
      duck(false)
    },
    [],
  )

  const status: NarrationStatus = !enabled ? 'off' : !file ? 'missing' : playing ? 'playing' : 'ready'
  return {
    status,
    script: narrationScript(step),
    /**
     * Avancement de la phrase de l'étape (0 → 1), ou null si la voix n'a pas
     * démarré (le texte s'affiche alors normalement).
     */
    progress: (): ReadPos | null => {
      const a = audio.current
      if (!enabled || !a) return null
      if (done.current && a.currentTime === 0) return null
      if (a.currentTime === 0 && a.paused) return null
      const entry = manifest?.files[key]
      const d = a.duration || durOf(entry) || 1
      return { t: a.ended ? d + 1 : a.currentTime, d, sents: entry && typeof entry !== 'string' ? entry.sent : undefined }
    },
    /** Durée d'écoute de chaque étape : largeur des segments de la barre de progression. */
    lengths: scene.steps.map((_, i) => timing(i).total),
    /** Secondes écoulées dans l'étape en cours, animation puis fin de la voix. */
    elapsed: () => {
      const i = scene.steps.indexOf(step)
      const { anim, total } = timing(i)
      if (timeRef.current < step.t1 - 1e-3) return listenAt(i, timeRef.current)
      if (pending.current?.i === i) return Math.max(anim, pending.current.at)
      return audio.current && !done.current ? Math.min(total, Math.max(anim, audio.current.currentTime)) : total
    },
    /** Recale la voix quand on se déplace à l'instant t de la scène. */
    onJump: (t: number) => {
      const i = scene.steps.findIndex((s) => t >= s.t0 && t < s.t1)
      if (i !== -1) seekVoice(i, listenAt(i, t))
    },
    seekVoice,
    /** Instant de la scène correspondant à `at` secondes d'écoute dans l'étape i. */
    sceneTime: (i: number, at: number) => {
      const s = scene.steps[i]
      return Math.min(s.t1 - 1e-4, s.t0 + (at / timing(i).anim) * (s.t1 - s.t0))
    },
    /** Vrai tant que la phrase de l'étape n'est pas finie. */
    speaking: () => enabled && !!audio.current && !done.current,
    /**
     * Vitesse à laquelle jouer l'étape i pour que son animation occupe sa phrase.
     * Infini quand il n'y a pas de voix (aucune contrainte).
     */
    fitRate: (i: number) => {
      if (!enabled || !manifest) return Infinity
      const s = scene.steps[i]
      const { anim, voice } = timing(i)
      return voice ? (s.t1 - s.t0) / anim : Infinity
    },
  }
}

export type Narration = ReturnType<typeof useNarration>

/** Lecture ponctuelle d'une piste (quiz). Renvoie une fonction d'arrêt. */
/**
 * Joue un extrait isolé (quiz, annonce de scène). `onDone(true)` à la fin de
 * l'extrait, `onDone(false)` s'il n'existe pas ou si le navigateur refuse de
 * le jouer (pas encore de geste de l'utilisateur). Rien n'est appelé après un arrêt.
 */
export function playClip(key: string, onDone?: (played: boolean) => void): () => void {
  let a: HTMLAudioElement | null = null
  let stopped = false
  const done = (played: boolean) => {
    duck(false)
    if (!stopped) onDone?.(played)
  }
  loadManifest().then((m) => {
    const src = srcOf(m.files[key])
    if (stopped) return
    if (!src) return done(false)
    a = new Audio(`/audio/${src}`)
    a.onended = () => done(true)
    a.play().then(() => duck(true)).catch(() => done(false))
  })
  return () => {
    stopped = true
    a?.pause()
    duck(false)
  }
}
