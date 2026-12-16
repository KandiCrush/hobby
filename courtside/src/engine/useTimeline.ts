import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import type { Scene } from './types'

export const SPEEDS = [0.25, 0.5, 1] as const
export const FRAME = 1 / 30

export interface Timeline {
  time: number
  playing: boolean
  /** La scène est arrivée à sa fin. */
  ended: boolean
  rate: number
  guided: boolean
  stepIndex: number
  /** L'animation attend la fin de la voix sur la dernière image de l'étape. */
  holding: boolean
  play: () => void
  pause: () => void
  toggle: () => void
  restart: () => void
  seek: (t: number) => void
  frame: (dir: 1 | -1) => void
  goToStep: (i: number) => void
  nextStep: () => void
  prevStep: () => void
  setRate: (r: number) => void
  cycleRate: () => void
  setGuided: (g: boolean) => void
}

/**
 * Horloge de lecture déterministe : tout l'affichage est une fonction pure du temps t.
 * C'est ce qui rend possibles le ralenti, l'image par image et la navigation par étapes.
 * Par défaut la lecture enchaîne les étapes ; en mode guidé, elle marque une pause à la fin de chacune.
 */
/**
 * `hold` (optionnel) : tant qu'il renvoie vrai, la lecture ne franchit pas la fin
 * de l'étape en cours. Sert à attendre la fin de la narration.
 */
export function useTimeline(
  scene: Scene,
  hold?: MutableRefObject<(() => boolean) | null>,
  /** Vitesse maximale par étape (calage sur la voix). */
  stepRate?: MutableRefObject<((step: number) => number) | null>,
  /** Prévenu de chaque déplacement voulu (barre, étapes, image par image) : la voix s'y recale. */
  onJump?: MutableRefObject<((t: number) => void) | null>,
): Timeline {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(scene.defaultRate ?? 1)
  const [guided, setGuided] = useState(false)
  const [holding, setHolding] = useState(false)
  const timeRef = useRef(0)
  timeRef.current = time
  const jumps = useRef(0)

  const jump = useCallback(
    (t: number) => {
      const v = Math.max(0, Math.min(scene.duration, t))
      timeRef.current = v
      jumps.current++
      setTime(v)
      setHolding(false)
      onJump?.current?.(v)
    },
    [scene, onJump],
  )

  const stepIndex = useMemo(() => {
    const i = scene.steps.findIndex((s) => time >= s.t0 && time < s.t1)
    return i === -1 ? (time >= scene.duration ? scene.steps.length - 1 : 0) : i
  }, [scene, time])

  // Remise à zéro quand on change de scène
  useEffect(() => {
    setTime(0)
    setPlaying(false)
    setRate(scene.defaultRate ?? 1)
  }, [scene])

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const stepNow = () => scene.steps.findIndex((s) => timeRef.current >= s.t0 && timeRef.current < s.t1)
    let startStep = stepNow()
    let seen = jumps.current
    const tick = (now: number) => {
      if (seen !== jumps.current) {
        // Déplacement pendant la lecture : le mode guidé repart de la nouvelle étape
        seen = jumps.current
        startStep = stepNow()
      }
      const cur = scene.steps.findIndex((s) => timeRef.current >= s.t0 && timeRef.current < s.t1)
      // Avec la voix, l'étape ralentit pour que son animation dure autant que sa phrase
      const r = cur !== -1 && stepRate?.current ? Math.min(rate, stepRate.current(cur)) : rate
      const dt = Math.min(0.25, (now - last) / 1000) * r
      last = now
      let next = timeRef.current + dt
      // Attendre la fin de la voix avant de quitter l'étape
      if (cur !== -1 && next >= scene.steps[cur].t1 && hold?.current?.()) {
        const end = scene.steps[cur].t1 - 1e-4
        if (timeRef.current !== end) setTime(end)
        setHolding(true)
        raf = requestAnimationFrame(tick)
        return
      }
      setHolding(false)
      if (guided && startStep !== -1) {
        const end = scene.steps[startStep].t1
        if (next >= end && startStep < scene.steps.length - 1) {
          setTime(end - 1e-4)
          setPlaying(false)
          return
        }
      }
      if (next >= scene.duration) {
        next = scene.duration
        setTime(next)
        setPlaying(false)
        return
      }
      setTime(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, rate, guided, scene])

  const seek = jump
  const goToStep = useCallback(
    (i: number) => {
      const s = scene.steps[Math.max(0, Math.min(scene.steps.length - 1, i))]
      jump(s.t0)
    },
    [scene, jump],
  )

  const play = useCallback(() => {
    // En fin de pause guidée, on enchaîne sur l'étape suivante
    const t = timeRef.current
    if (t >= scene.duration - 1e-5) jump(0)
    else if (!hold?.current?.()) {
      // (si la voix n'a pas fini l'étape, on reprend d'abord la fin de son explication)
      const i = scene.steps.findIndex((s) => t >= s.t0 && t < s.t1)
      if (i !== -1 && scene.steps[i].t1 - t < 1e-3 && i < scene.steps.length - 1) jump(scene.steps[i + 1].t0)
    }
    setPlaying(true)
  }, [scene, jump, hold])

  return {
    time,
    playing,
    ended: !playing && time >= scene.duration - 1e-5,
    holding: playing && holding,
    rate,
    guided,
    stepIndex,
    play,
    pause: () => setPlaying(false),
    toggle: () => (playing ? setPlaying(false) : play()),
    restart: () => {
      jump(0)
      setPlaying(false)
    },
    seek,
    frame: (dir) => {
      setPlaying(false)
      seek(timeRef.current + dir * FRAME)
    },
    // Changer d'étape ne coupe pas la lecture : l'explication de l'étape repart aussitôt
    goToStep,
    nextStep: () => goToStep(stepIndex + 1),
    prevStep: () => {
      // Si on est loin du début de l'étape, revenir à son début ; sinon étape précédente
      const s = scene.steps[stepIndex]
      goToStep(time - s.t0 > 0.4 ? stepIndex : stepIndex - 1)
    },
    setRate,
    cycleRate: () => setRate((r) => SPEEDS[(SPEEDS.indexOf(r as (typeof SPEEDS)[number]) + 1) % SPEEDS.length]),
    setGuided,
  }
}
