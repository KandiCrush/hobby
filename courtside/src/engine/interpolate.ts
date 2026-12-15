import type { Actor, BallSegment, Keyframe, Scene, Vec } from './types'

export const BASKET: Vec = [25, 5.25]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const same = (a: Vec, b: Vec) => Math.abs(a[0] - b[0]) < 1e-3 && Math.abs(a[1] - b[1]) < 1e-3

function catmull(p0: Vec, p1: Vec, p2: Vec, p3: Vec, u: number): Vec {
  const u2 = u * u
  const u3 = u2 * u
  const f = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3)
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]
}

/**
 * Position d'un joueur à l'instant t.
 * Trajectoire spline (Catmull-Rom) à travers les keyframes, avec accélération
 * au départ d'un arrêt et décélération avant un arrêt : les joueurs ne se
 * déplacent pas comme des robots.
 */
export function positionAt(track: Keyframe[], t: number): Vec {
  if (t <= track[0].t) return track[0].p
  const last = track[track.length - 1]
  if (t >= last.t) return last.p
  let i = 0
  while (i < track.length - 2 && t > track[i + 1].t) i++
  const k1 = track[i]
  const k2 = track[i + 1]
  if (same(k1.p, k2.p)) return k1.p
  const k0 = track[i - 1] ?? k1
  const k3 = track[i + 2] ?? k2
  const startsFromStop = i === 0 || same(k0.p, k1.p)
  const endsInStop = i + 2 >= track.length || same(k2.p, k3.p)
  let u = clamp((t - k1.t) / (k2.t - k1.t))
  if (startsFromStop && endsInStop) u = u * u * (3 - 2 * u)
  else if (startsFromStop) u = u * u * (2 - u) // ease-in doux
  else if (endsInStop) u = 1 - (1 - u) * (1 - u) * (1 + u) // ease-out doux
  const p0 = startsFromStop ? k1.p : k0.p
  const p3 = endsInStop ? k2.p : k3.p
  return catmull(p0, k1.p, k2.p, p3, u)
}

export function actorMap(scene: Scene): Record<string, Actor> {
  return Object.fromEntries(scene.actors.map((a) => [a.id, a]))
}

export interface BallState {
  p: Vec
  /** Hauteur relative 0..1 — sert à l'échelle et à l'ombre. */
  h: number
  holder: string | null
  inFlight: BallSegment['kind'] | null
}

export function ballAt(scene: Scene, actors: Record<string, Actor>, t: number): BallState | null {
  const segs = scene.ball
  if (!segs.length) return null
  let seg = segs.find((s) => t >= s.t0 && t <= s.t1)
  if (!seg) seg = t < segs[0].t0 ? segs[0] : segs[segs.length - 1]
  const pos = (id: string, at: number) => positionAt(actors[id].track, at)

  if (seg.kind === 'hold') {
    const p = pos(seg.actor, t)
    // Le ballon est porté légèrement devant-côté du joueur
    const bounce = seg.dribble ? Math.abs(Math.sin(t * Math.PI * 2.4)) : 0.6
    return { p: [p[0] + 0.9, p[1] + 0.5], h: bounce * 0.35, holder: seg.actor, inFlight: null }
  }
  const u = clamp((t - seg.t0) / (seg.t1 - seg.t0))
  if (seg.kind === 'fly') {
    return {
      p: [lerp(seg.from[0], seg.to[0], u), lerp(seg.from[1], seg.to[1], u)],
      h: 0.3 + Math.sin(u * Math.PI) * 0.4,
      holder: null,
      inFlight: 'fly',
    }
  }
  if (seg.kind === 'throw') {
    const from = pos(seg.from, seg.t0)
    const fp: Vec = [from[0] + 0.9, from[1] + 0.5]
    return {
      p: [lerp(fp[0], seg.to[0], u), lerp(fp[1], seg.to[1], u)],
      h: 0.3 + Math.sin(u * Math.PI) * (seg.lob ? 1.2 : 0.35) - (u > 0.98 ? 0.3 : 0),
      holder: null,
      inFlight: 'throw',
    }
  }
  if (seg.kind === 'loose') {
    const to = pos(seg.to, seg.t1)
    const toP: Vec = [to[0] + 0.9, to[1] + 0.5]
    return {
      p: [lerp(seg.from[0], toP[0], u), lerp(seg.from[1], toP[1], u)],
      h: 0.4 + Math.sin(u * Math.PI) * 0.9,
      holder: null,
      inFlight: 'loose',
    }
  }
  const from = pos(seg.from, seg.t0)
  const fromP: Vec = [from[0] + 0.9, from[1] + 0.5]
  if (seg.kind === 'pass') {
    const to = pos(seg.to, seg.t1)
    const toP: Vec = [to[0] + 0.9, to[1] + 0.5]
    const arc = seg.lob ? 1 : 0.25
    return {
      p: [lerp(fromP[0], toP[0], u), lerp(fromP[1], toP[1], u)],
      h: 0.3 + Math.sin(u * Math.PI) * arc,
      holder: null,
      inFlight: 'pass',
    }
  }
  // Tir : trajectoire en cloche vers le cercle
  const e = u * u * (3 - 2 * u)
  return {
    p: [lerp(fromP[0], BASKET[0], e), lerp(fromP[1], BASKET[1], e)],
    h: 0.4 + Math.sin(u * Math.PI) * 1.3,
    holder: null,
    inFlight: 'shot',
  }
}

/** Échantillonne une trajectoire entre t0 et t1 (pour dessiner les traces). */
export function sampleTrack(track: Keyframe[], t0: number, t1: number, n = 40): Vec[] {
  if (t1 <= t0) return []
  return Array.from({ length: n + 1 }, (_, i) => positionAt(track, lerp(t0, t1, i / n)))
}

export function toPath(pts: Vec[]): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')
}
