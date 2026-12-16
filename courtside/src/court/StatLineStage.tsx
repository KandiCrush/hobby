import { lineValue, type LineStat, type StatLineDef } from '../engine/stats'
import type { Step } from '../engine/types'

const NAMES: Record<LineStat, string> = {
  PTS: 'Points',
  REB: 'Rebonds',
  AST: 'Passes décisives',
  STL: 'Interceptions',
  BLK: 'Contres',
}
const ORDER: LineStat[] = ['PTS', 'REB', 'AST', 'STL', 'BLK']
const LEVEL = ['', '', 'Double-double', 'Triple-double', 'Quadruple-double', 'Quintuple-double']
const MAX = 30

/**
 * La ligne de stats d'un joueur sur un match, qui se remplit.
 * Chaque catégorie franchissant 10 compte pour un « double ».
 */
export function StatLineStage({ def, time, step }: { def: StatLineDef; time: number; step: Step }) {
  const values = ORDER.map((s) => {
    const series = def.series.find((x) => x.stat === s)
    return { stat: s, v: series ? lineValue(series.keys, time) : 0 }
  })
  const n = values.filter((x) => x.v >= 10).length
  return (
    <div className="flex h-full flex-col justify-center gap-3 px-2 lg:gap-5" aria-label={step.title}>
      <div className="flex items-baseline justify-between">
        <div>
          <div className="font-mono text-[11px] text-faint">Ligne de stats du match</div>
          <div className="font-display text-[22px] font-semibold uppercase">{def.player}</div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[11px] text-faint">Catégories à 10 ou plus</div>
          <div className="flex items-baseline justify-end gap-2">
            <span className="font-mono text-[28px] leading-none tabular text-bone">{n}</span>
            <span key={n} className={`rise font-display text-[22px] font-semibold uppercase ${n >= 2 ? 'text-term' : 'text-faint'}`}>
              {LEVEL[n] || 'Pas de double'}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-2 lg:space-y-3">
        {values.map(({ stat, v }) => {
          const done = v >= 10
          return (
            <div key={stat} className="grid grid-cols-[112px_minmax(0,1fr)_32px] lg:grid-cols-[150px_minmax(0,1fr)_48px] items-center gap-4">
              <span className={`text-[14px] ${done ? 'text-bone' : 'text-dim'}`}>{NAMES[stat]}</span>
              <div className="relative h-6 rounded-sm bg-line">
                <div
                  className={`absolute inset-y-0 left-0 rounded-sm transition-colors ${done ? 'bg-term/80' : 'bg-accent/60'}`}
                  style={{ width: `${(Math.min(v, MAX) / MAX) * 100}%` }}
                />
                {/* Seuil des 10 */}
                <div className="absolute inset-y-[-4px] w-px bg-ink-annot" style={{ left: `${(10 / MAX) * 100}%`, background: 'var(--ink-annot)' }} />
              </div>
              <span className={`text-right font-mono text-[18px] tabular ${done ? 'text-term' : 'text-bone'}`}>{v}</span>
            </div>
          )
        })}
        <div className="grid grid-cols-[112px_minmax(0,1fr)_32px] lg:grid-cols-[150px_minmax(0,1fr)_48px] gap-4">
          <span />
          <div className="relative h-4">
            <span className="absolute -translate-x-1/2 font-mono text-[11px] text-faint" style={{ left: `${(10 / MAX) * 100}%` }}>
              seuil : 10
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
