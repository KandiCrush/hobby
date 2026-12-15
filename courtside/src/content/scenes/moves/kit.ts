import type { Scene } from '../../../engine/types'
import type { PoseKey, Rel, Rig, V3 } from '../../../engine/rig'

/** Crée une scène « gros plan » : la liste des joueurs du panneau vient des silhouettes. */
export function moveScene(s: Omit<Scene, 'actors' | 'ball'> & { rig: Rig }): Scene {
  return {
    ...s,
    defaultRate: s.defaultRate ?? 0.5,
    actors: s.rig.figures.map((f) => ({ id: f.id, team: f.team, label: f.label, name: f.name, track: [{ t: 0, p: [0, 0] }] })),
    ball: [],
  }
}

interface AOpts {
  y?: number
  yaw?: number
  lean?: number
  fL?: V3
  fR?: V3
  hL?: Rel
  hR?: Rel
  tagL?: string
  tagR?: string
}

/** Attaquant (regarde vers +x). Par défaut : position de dribble main droite. */
export function att(t: number, x: number, z: number, o: AOpts = {}): PoseKey {
  return {
    t,
    hip: [x, o.y ?? 2.75, z],
    yaw: o.yaw ?? 0,
    lean: o.lean ?? 18,
    fL: o.fL ?? [x + 0.45, 0, z - 0.75],
    fR: o.fR ?? [x - 0.35, 0, z + 0.75],
    hL: o.hL ?? [0.8, 3.3, -0.8],
    hR: o.hR ?? [0.75, 2.2, 0.95],
    tagL: o.tagL,
    tagR: o.tagR,
  }
}

interface DOpts extends AOpts {
  /** Lève une main pour contester un tir. */
  up?: 'L' | 'R' | 'both'
  jump?: number
}

/** Défenseur (regarde vers -x), en position de défense : fléchi, bras écartés. */
export function def(t: number, x: number, z: number, o: DOpts = {}): PoseKey {
  const j = o.jump ?? 0
  const upH: Rel = [0.5, 6.9 + j, 0]
  return {
    t,
    hip: [x, (o.y ?? 2.55) + j, z],
    yaw: o.yaw ?? 180,
    lean: o.lean ?? 12,
    // Le défenseur regarde vers -x : sa gauche est côté +z
    fL: o.fL ?? [x + 0.15, j, z + 0.95],
    fR: o.fR ?? [x - 0.15, j, z - 0.95],
    hL: o.hL ?? (o.up === 'L' || o.up === 'both' ? [upH[0], upH[1], -0.45] : [0.5, 2.9, -1.3]),
    hR: o.hR ?? (o.up === 'R' || o.up === 'both' ? [upH[0], upH[1], 0.45] : [0.5, 2.9, 1.3]),
  }
}

interface RunOpts {
  /** Durée d'une foulée (s). */
  step?: number
  /** Pied qui se pose en premier. */
  first?: 'L' | 'R'
  hL?: Rel
  hR?: Rel
  y?: number
  lean?: number
}

/**
 * Course (avec dribble ou non) d'un point à un autre : une clé par foulée,
 * le pied d'appui posé au sol, l'autre en l'air derrière.
 * La première clé est au temps t0 (exclue si `skipFirst`).
 */
export function run(t0: number, t1: number, from: [number, number], to: [number, number], o: RunOpts = {}): PoseKey[] {
  const step = o.step ?? 0.34
  const n = Math.max(1, Math.round((t1 - t0) / step))
  const yaw = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
  const f: [number, number] = [Math.cos((yaw * Math.PI) / 180), Math.sin((yaw * Math.PI) / 180)]
  const r: [number, number] = [-f[1], f[0]]
  const out: PoseKey[] = []
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const x = from[0] + (to[0] - from[0]) * u
    const z = from[1] + (to[1] - from[1]) * u
    const left = (i % 2 === 0) === ((o.first ?? 'L') === 'L')
    const s = left ? -0.42 : 0.42
    const planted: V3 = [x + f[0] * 0.35 + r[0] * s, 0, z + f[1] * 0.35 + r[1] * s]
    const air: V3 = [x - f[0] * 0.65 - r[0] * s, 0.75, z - f[1] * 0.65 - r[1] * s]
    out.push(
      att(t0 + (t1 - t0) * u, x, z, {
        y: o.y ?? 2.8,
        yaw,
        lean: o.lean ?? 18,
        fL: left ? planted : air,
        fR: left ? air : planted,
        hL: o.hL,
        hR: o.hR,
      }),
    )
  }
  return out
}

/** Mains qui tiennent le ballon à deux mains devant la poitrine. */
export const GATHER = { hL: [0.65, 3.6, -0.3] as Rel, hR: [0.65, 3.6, 0.3] as Rel }
/** Bras qui protège le ballon (bras opposé au dribble). */
export const GUARD_L: Rel = [0.8, 3.2, -0.8]
export const GUARD_R: Rel = [0.8, 3.2, 0.8]
export const DRIB_R: Rel = [0.8, 2.15, 0.95]
export const DRIB_L: Rel = [0.8, 2.15, -0.95]
