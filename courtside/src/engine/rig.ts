/**
 * Silhouettes articulées pour les gestes techniques (module 02).
 *
 * Repère 3D en pieds :
 *   x = vers l'avant (vers le défenseur / le panier)
 *   y = vers le haut (0 = sol)
 *   z = latéral (+z = à droite de l'attaquant quand il regarde vers +x)
 * La caméra regarde de côté, légèrement en surplomb (projection oblique) :
 * on voit à la fois les déplacements avant/arrière, les sauts et les
 * déplacements latéraux (indispensables pour un crossover).
 *
 * Chaque pose donne : la hanche, l'orientation (yaw), l'inclinaison du buste,
 * les pieds (coordonnées monde, pour que les appuis ne glissent pas) et les
 * mains (relatives au corps). Genoux et coudes sont calculés par cinématique
 * inverse à deux segments.
 */

export type V3 = [number, number, number]
/** Main relative au corps : [vers l'avant, hauteur absolue, vers la droite] */
export type Rel = [number, number, number]

export interface PoseKey {
  t: number
  hip: V3
  /** Orientation en degrés : 0 = regarde vers +x, 180 = vers -x. */
  yaw: number
  /** Inclinaison du buste en degrés (positif = penché en avant). */
  lean: number
  fL: V3
  fR: V3
  hL: Rel
  hR: Rel
  /** Étiquettes d'appui affichées au sol (ex. « 1 », « 2 », « pivot »). */
  tagL?: string
  tagR?: string
}

export interface Figure {
  id: string
  team: 'off' | 'def'
  label: string
  name: string
  keys: PoseKey[]
}

/** Clé du ballon : position absolue, dans une main, ou relative à un joueur. */
export type BallKey =
  | { t: number; at: V3 }
  | { t: number; fig: string; hand: 'L' | 'R' }
  | { t: number; fig: string; rel: Rel }

export interface Rig {
  figures: Figure[]
  ball: BallKey[]
  /** Cadre visible, en coordonnées monde : x de début, x de fin, hauteur max. */
  camera: { x0: number; x1: number; top: number }
  /** Position x du cercle (le panneau est derrière). Absent = pas de panier. */
  hoop?: number
  /** Dessine le demi-cercle de la zone restrictive (1,22 m) sous le panier. */
  restricted?: boolean
}

export interface Callout {
  at: V3
  text: string
}

/* ------------------------------------------------------------------ */
/* Maths                                                               */
/* ------------------------------------------------------------------ */

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const len = (a: V3) => Math.hypot(a[0], a[1], a[2])
const norm = (a: V3): V3 => {
  const l = len(a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]
const ease = (u: number) => u * u * (3 - 2 * u)
const rad = (d: number) => (d * Math.PI) / 180

/*
 * Caméra 3/4 : tournée de 28° autour de la verticale, en légère plongée (16°).
 * Assez de côté pour voir les sauts et l'avancée, assez de face pour voir
 * les déplacements latéraux.
 */
const AZ = (28 * Math.PI) / 180
const EL = (16 * Math.PI) / 180

/** Profondeur dans la scène (plus grand = plus loin de la caméra). */
export function depth(p: V3): number {
  return -p[0] * Math.sin(AZ) + p[2] * Math.cos(AZ)
}

/**
 * Projection monde → écran (unités SVG).
 * La caméra se tient du côté gauche de l'attaquant (−z) : l'attaquant avance
 * donc vers la gauche de l'écran. L'axe X est orienté (−cos AZ, 0, −sin AZ) :
 * c'est la seule orientation qui, avec cette profondeur, ne donne pas une
 * image en miroir (sinon la main droite apparaît comme la gauche).
 */
export function project(p: V3): [number, number] {
  const X = -(p[0] * Math.cos(AZ) + p[2] * Math.sin(AZ))
  return [X, -p[1] * Math.cos(EL) - depth(p) * Math.sin(EL)]
}

/** Cinématique inverse à deux segments : position du genou / du coude. */
function ik(root: V3, target: V3, l1: number, l2: number, pole: V3): V3 {
  let d = sub(target, root)
  let dist = len(d)
  const max = l1 + l2 - 1e-3
  if (dist > max) {
    d = mul(norm(d), max)
    dist = max
  }
  const dir = norm(d)
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a))
  let p = sub(pole, mul(dir, dot(pole, dir)))
  p = norm(p)
  return add(add(root, mul(dir, a)), mul(p, h))
}

/* ------------------------------------------------------------------ */
/* Évaluation d'une pose                                               */
/* ------------------------------------------------------------------ */

const THIGH = 1.65
const SHIN = 1.65
const TORSO = 2.0
const UPPER = 1.15
const FORE = 1.15

export interface Body {
  hip: V3
  hipL: V3
  hipR: V3
  kneeL: V3
  kneeR: V3
  footL: V3
  footR: V3
  neck: V3
  head: V3
  shL: V3
  shR: V3
  elL: V3
  elR: V3
  handL: V3
  handR: V3
  fwd: V3
  right: V3
}

export function poseAt(keys: PoseKey[], t: number): PoseKey {
  if (t <= keys[0].t) return keys[0]
  const last = keys[keys.length - 1]
  if (t >= last.t) return last
  let i = 0
  while (i < keys.length - 2 && t > keys[i + 1].t) i++
  const a = keys[i]
  const b = keys[i + 1]
  const u = ease((t - a.t) / (b.t - a.t))
  return {
    t,
    hip: lerp3(a.hip, b.hip, u),
    yaw: lerp(a.yaw, b.yaw, u),
    lean: lerp(a.lean, b.lean, u),
    fL: lerp3(a.fL, b.fL, u),
    fR: lerp3(a.fR, b.fR, u),
    hL: lerp3(a.hL, b.hL, u),
    hR: lerp3(a.hR, b.hR, u),
  }
}

function frame(yaw: number) {
  const f: V3 = [Math.cos(rad(yaw)), 0, Math.sin(rad(yaw))]
  const r: V3 = [-Math.sin(rad(yaw)), 0, Math.cos(rad(yaw))]
  return { f, r }
}

/** Main relative → position monde. */
export function relToWorld(k: PoseKey, rel: Rel): V3 {
  const { f, r } = frame(k.yaw)
  return [k.hip[0] + f[0] * rel[0] + r[0] * rel[2], rel[1], k.hip[2] + f[2] * rel[0] + r[2] * rel[2]]
}

export function bodyAt(keys: PoseKey[], t: number): Body {
  const k = poseAt(keys, t)
  const { f, r } = frame(k.yaw)
  const up: V3 = [0, 1, 0]
  const hip = k.hip
  const hipL = add(hip, mul(r, -0.42))
  const hipR = add(hip, mul(r, 0.42))
  const torsoDir = norm(add(mul(up, Math.cos(rad(k.lean))), mul(f, Math.sin(rad(k.lean)))))
  const neck = add(hip, mul(torsoDir, TORSO))
  const head = add(neck, mul(torsoDir, 0.62))
  const shL = add(neck, mul(r, -0.62))
  const shR = add(neck, mul(r, 0.62))
  const handL = relToWorld(k, k.hL)
  const handR = relToWorld(k, k.hR)
  const kneePole = norm(add(f, [0, 0.15, 0]))
  const elPoleL = norm(add(add(mul(f, -0.6), [0, -0.6, 0]), mul(r, -0.7)))
  const elPoleR = norm(add(add(mul(f, -0.6), [0, -0.6, 0]), mul(r, 0.7)))
  return {
    hip,
    hipL,
    hipR,
    kneeL: ik(hipL, k.fL, THIGH, SHIN, kneePole),
    kneeR: ik(hipR, k.fR, THIGH, SHIN, kneePole),
    footL: k.fL,
    footR: k.fR,
    neck,
    head,
    shL,
    shR,
    elL: ik(shL, handL, UPPER, FORE, elPoleL),
    elR: ik(shR, handR, UPPER, FORE, elPoleR),
    handL,
    handR,
    fwd: f,
    right: r,
  }
}

/* ------------------------------------------------------------------ */
/* Ballon                                                              */
/* ------------------------------------------------------------------ */

export function ballAt3(rig: Rig, t: number): V3 {
  const keys = rig.ball
  const resolve = (k: BallKey, at: number): V3 => {
    if ('at' in k) return k.at
    const fig = rig.figures.find((f) => f.id === k.fig)!
    if ('hand' in k) {
      const b = bodyAt(fig.keys, at)
      const h = k.hand === 'L' ? b.handL : b.handR
      // Le ballon est sous la paume, légèrement devant
      return add(add(h, mul(b.fwd, 0.15)), [0, -0.3, 0])
    }
    return relToWorld(poseAt(fig.keys, at), k.rel)
  }
  if (t <= keys[0].t) return resolve(keys[0], t)
  const last = keys[keys.length - 1]
  if (t >= last.t) return resolve(last, t)
  let i = 0
  while (i < keys.length - 2 && t > keys[i + 1].t) i++
  const a = keys[i]
  const b = keys[i + 1]
  const u = (t - a.t) / (b.t - a.t)
  // Rebond au sol : vitesse quasi constante (pas d'amorti au contact)
  return lerp3(resolve(a, t), resolve(b, t), u)
}

/** Trajectoire du ballon en vol vers le cercle (pour les tirs). */
export function arcKeys(from: V3, to: V3, t0: number, t1: number, apex: number, n = 8): BallKey[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n
    const p = lerp3(from, to, u)
    p[1] += Math.sin(u * Math.PI) * apex
    return { t: lerp(t0, t1, u), at: p }
  })
}

/** Dribble : alternance main ↔ sol. `floor` = point d'impact relatif au joueur. */
export function dribbleKeys(fig: string, hand: 'L' | 'R', t0: number, t1: number, period: number, floor: Rel): BallKey[] {
  const out: BallKey[] = []
  for (let t = t0; t < t1 - 1e-6; t += period) {
    out.push({ t, fig, hand })
    out.push({ t: Math.min(t1, t + period / 2), fig, rel: floor })
  }
  out.push({ t: t1, fig, hand })
  return out
}
