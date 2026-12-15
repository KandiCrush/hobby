import { useEffect, useMemo, useRef } from 'react'
import type { Keyframe, Scene } from '../engine/types'
import { sfx } from './sfx'

type Kind = keyof typeof sfx
interface SoundEvent {
  t: number
  kind: Kind
  level?: number
}

const same = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05

/** Démarrages et changements de direction brusques : appuis sur le parquet. */
function squeaks(track: Keyframe[]): number[] {
  const out: number[] = []
  for (let i = 1; i < track.length - 1; i++) {
    const a = track[i - 1].p
    const b = track[i].p
    const c = track[i + 1].p
    if (same(b, c)) continue
    if (same(a, b)) {
      out.push(track[i].t)
      continue
    }
    const v1 = [b[0] - a[0], b[1] - a[1]]
    const v2 = [c[0] - b[0], c[1] - b[1]]
    const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]))
    if (cos < 0.3) out.push(track[i].t)
  }
  return out
}

/** Tous les sons d'une scène, datés, déduits de ses données (rien à écrire à la main). */
export function sceneSounds(scene: Scene): SoundEvent[] {
  const ev: SoundEvent[] = []

  // Vue terrain : segments du ballon
  for (const s of scene.ball) {
    switch (s.kind) {
      case 'hold':
        if (s.dribble)
          // même fréquence que le rebond dessiné (interpolate.ts : |sin(t·π·2,4)|)
          for (let k = Math.ceil(s.t0 * 2.4); k / 2.4 <= s.t1; k++) ev.push({ t: k / 2.4, kind: 'bounce', level: 0.8 })
        break
      case 'pass':
        ev.push({ t: s.t0, kind: 'whoosh' }, { t: s.t1, kind: 'catch' })
        break
      case 'shot':
        ev.push({ t: s.t0, kind: 'release' })
        if (s.made) ev.push({ t: s.t1, kind: 'swish' })
        else ev.push({ t: s.t1, kind: 'rim' })
        break
      case 'throw':
        ev.push({ t: s.t0, kind: 'whoosh' }, { t: s.t1, kind: 'bounce', level: 0.6 })
        break
      case 'loose':
        ev.push({ t: s.t1, kind: 'catch' })
        break
      case 'fly':
        ev.push({ t: s.t0, kind: 'catch', level: 0.6 } as SoundEvent, { t: s.t1, kind: 'bounce', level: 0.6 })
        break
    }
  }
  for (const a of scene.actors) if (a.track.length > 2) squeaks(a.track).forEach((t) => ev.push({ t, kind: 'step' }))

  // Vue gros plan : clés du ballon
  const rig = scene.rig
  if (rig) {
    const keys = rig.ball
    keys.forEach((k, i) => {
      const prev = keys[i - 1]
      if ('rel' in k && k.rel[1] <= 0.5) ev.push({ t: k.t, kind: 'bounce' })
      if ('at' in k) {
        const [x, y] = k.at
        if (y <= 0.5) ev.push({ t: k.t, kind: 'bounce', level: 0.7 })
        if (prev && !('at' in prev)) ev.push({ t: prev.t, kind: 'release' })
        if (rig.hoop !== undefined) {
          const net = Math.abs(x - rig.hoop) < 0.3 && y > 7.8 && y < 9
          if (net) ev.push({ t: k.t - 0.1, kind: 'swish' })
          const nearRim = Math.hypot(x - rig.hoop, y - 10) < 1.3
          const netSoon = keys.some((n) => 'at' in n && n.t > k.t && n.t - k.t < 0.6 && Math.abs(n.at[0] - rig.hoop!) < 0.3 && n.at[1] > 7.8 && n.at[1] < 9)
          if (nearRim && !netSoon && !net) ev.push({ t: k.t, kind: 'rim' })
        }
      }
    })
    // Appuis posés à chaque changement brusque de l'attaquant
    for (const f of rig.figures)
      f.keys.forEach((k) => {
        if (k.tagL || k.tagR) ev.push({ t: k.t, kind: 'step' })
      })
  }

  // Repères visuels : joueur mis en avant, zone allumée, écran posé
  const screenSpots: [number, number][] = []
  scene.steps.forEach((s, si) => {
    const t = Math.max(s.t0, 0.02)
    const prevFocus = scene.steps[si - 1]?.focus?.join() ?? ''
    if (s.focus?.length && s.focus.join() !== prevFocus) ev.push({ t, kind: 'focus' })
    if (s.highlight?.length) ev.push({ t: t + 0.05, kind: 'zone' })
    s.annotations?.forEach((an) => {
      if (an.kind === 'screen') screenSpots.push(an.at)
      if (an.kind === 'cut' && an.end === 'screen') screenSpots.push(an.path[an.path.length - 1])
    })
  })
  // L'écran « claque » quand le poseur arrive réellement à sa place (une fois par endroit)
  const seen = new Set<string>()
  for (const at of screenSpots) {
    const id = `${Math.round(at[0])},${Math.round(at[1])}`
    if (seen.has(id)) continue
    seen.add(id)
    let first = Infinity
    for (const actor of scene.actors)
      for (const k of actor.track) if (Math.hypot(k.p[0] - at[0], k.p[1] - at[1]) < 0.6) first = Math.min(first, k.t)
    if (first < Infinity) ev.push({ t: first, kind: 'screen' })
  }

  for (const c of scene.calls ?? []) if (!c.silent) ev.push({ t: c.t, kind: 'whistle' })
  if (scene.shotClock && !scene.shotClock.resets?.length) {
    const t = scene.shotClock.startAt + scene.shotClock.from
    if (t <= scene.duration) ev.push({ t, kind: 'buzzer' })
  }
  return ev.filter((e) => e.t > 0.01).sort((a, b) => a.t - b.t)
}

/**
 * Joue les sons quand la lecture avance. Rien en image par image ou quand on saute
 * dans la timeline : seulement en lecture continue.
 */
export function useSceneSounds(scene: Scene, time: number, playing: boolean, enabled: boolean) {
  const events = useMemo(() => sceneSounds(scene), [scene])
  const last = useRef(time)

  useEffect(() => {
    const prev = last.current
    last.current = time
    if (!enabled || !playing || time <= prev || time - prev > 0.6) return
    for (const e of events) {
      if (e.t > time) break
      if (e.t > prev) {
        const play = sfx[e.kind] as (level?: number) => void
        play(e.level)
      }
    }
  }, [time, playing, enabled, events])
}
