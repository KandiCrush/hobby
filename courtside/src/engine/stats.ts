/**
 * Statistiques : une scène déclare des événements datés (qui a fait quoi, à
 * quel instant). La feuille de match à l'instant t est leur somme.
 */

export type StatKey = 'PTS' | 'OREB' | 'DREB' | 'AST' | 'STL' | 'BLK' | 'TOV' | 'FGM' | 'FGA' | 'TPM' | 'TPA' | 'FTM' | 'FTA'

export type Column = 'PTS' | 'REB' | 'AST' | 'STL' | 'BLK' | 'TOV' | 'FG' | '3P' | 'FT'

export interface StatEvent {
  t: number
  actor: string
  add: Partial<Record<StatKey, number>>
  /** Ce qui vient de se passer, en clair (affiché sous la feuille). */
  note: string
}

export interface StatsDef {
  columns: Column[]
  events: StatEvent[]
}

export type Line = Record<StatKey, number>

const ZERO = (): Line => ({ PTS: 0, OREB: 0, DREB: 0, AST: 0, STL: 0, BLK: 0, TOV: 0, FGM: 0, FGA: 0, TPM: 0, TPA: 0, FTM: 0, FTA: 0 })

/** Lignes par joueur à l'instant t, dans l'ordre de leur première apparition. */
export function boxAt(def: StatsDef, t: number) {
  const lines = new Map<string, Line>()
  const fresh = new Map<string, Set<StatKey>>()
  for (const e of def.events) {
    if (e.t > t) continue
    const l = lines.get(e.actor) ?? ZERO()
    for (const [k, v] of Object.entries(e.add) as [StatKey, number][]) l[k] += v
    lines.set(e.actor, l)
    // Ce qui vient de changer (moins d'une seconde) : pour le surligner
    if (t - e.t < 1) {
      const s = fresh.get(e.actor) ?? new Set<StatKey>()
      Object.keys(e.add).forEach((k) => s.add(k as StatKey))
      fresh.set(e.actor, s)
    }
  }
  const last = [...def.events].reverse().find((e) => e.t <= t) ?? null
  return { lines, fresh, last }
}

/** Valeur affichée d'une colonne. */
export function cell(l: Line, c: Column): string {
  switch (c) {
    case 'REB':
      return String(l.OREB + l.DREB)
    case 'FG':
      return `${l.FGM}/${l.FGA}`
    case '3P':
      return `${l.TPM}/${l.TPA}`
    case 'FT':
      return `${l.FTM}/${l.FTA}`
    default:
      return String(l[c])
  }
}

/** Clés brutes qui alimentent une colonne (pour le surlignage). */
export const SOURCES: Record<Column, StatKey[]> = {
  PTS: ['PTS'],
  REB: ['OREB', 'DREB'],
  AST: ['AST'],
  STL: ['STL'],
  BLK: ['BLK'],
  TOV: ['TOV'],
  FG: ['FGM', 'FGA'],
  '3P': ['TPM', 'TPA'],
  FT: ['FTM', 'FTA'],
}

export const pct = (m: number, a: number) => (a ? `${Math.round((m / a) * 100)} %` : '–')

/* ------------------------------------------------------------------ */
/* Raccourcis pour écrire les événements                                */
/* ------------------------------------------------------------------ */

export const ev = {
  two: (t: number, actor: string, made: boolean, note: string): StatEvent => ({
    t,
    actor,
    add: made ? { FGM: 1, FGA: 1, PTS: 2 } : { FGA: 1 },
    note,
  }),
  three: (t: number, actor: string, made: boolean, note: string): StatEvent => ({
    t,
    actor,
    add: made ? { FGM: 1, FGA: 1, TPM: 1, TPA: 1, PTS: 3 } : { FGA: 1, TPA: 1 },
    note,
  }),
  ft: (t: number, actor: string, made: boolean, note: string): StatEvent => ({
    t,
    actor,
    add: made ? { FTM: 1, FTA: 1, PTS: 1 } : { FTA: 1 },
    note,
  }),
  one: (t: number, actor: string, key: StatKey, note: string): StatEvent => ({ t, actor, add: { [key]: 1 }, note }),
}

/* ------------------------------------------------------------------ */
/* Ligne de stats d'un joueur sur un match (double-double, etc.)        */
/* ------------------------------------------------------------------ */

export type LineStat = 'PTS' | 'REB' | 'AST' | 'STL' | 'BLK'

export interface StatLineDef {
  player: string
  series: { stat: LineStat; keys: { t: number; v: number }[] }[]
}

export function lineValue(keys: { t: number; v: number }[], t: number) {
  if (t <= keys[0].t) return keys[0].v
  const last = keys[keys.length - 1]
  if (t >= last.t) return last.v
  let i = 0
  while (i < keys.length - 2 && t > keys[i + 1].t) i++
  const a = keys[i]
  const b = keys[i + 1]
  return Math.floor(a.v + (b.v - a.v) * ((t - a.t) / (b.t - a.t)))
}
