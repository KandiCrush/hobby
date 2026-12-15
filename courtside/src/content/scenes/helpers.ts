import type { Actor, Keyframe, Team } from '../../engine/types'

/** Keyframes compacts : kf([t, x, y], [t, x, y], …) */
export const kf = (...pts: [number, number, number][]): Keyframe[] => pts.map(([t, x, y]) => ({ t, p: [x, y] }))

const NAMES: Record<string, string> = {
  pg: 'Meneur',
  sg: 'Arrière',
  sf: 'Ailier',
  pf: 'Ailier fort',
  c: 'Pivot',
  x1: 'Défenseur du meneur',
  x2: "Défenseur de l'arrière",
  x3: "Défenseur de l'ailier",
  x4: "Défenseur de l'ailier fort",
  x5: 'Défenseur du pivot',
}

/** Raccourci pour déclarer un joueur standard. */
export function player(id: string, track: Keyframe[]): Actor {
  const team: Team = id.startsWith('x') ? 'def' : 'off'
  return { id, team, label: team === 'off' ? id.toUpperCase() : id, name: NAMES[id], track }
}
