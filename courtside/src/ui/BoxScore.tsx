import { boxAt, cell, pct, SOURCES, type StatsDef } from '../engine/stats'
import type { Scene } from '../engine/types'
import { Token } from './ContextPanel'

const LABEL: Record<string, string> = {
  PTS: 'Pts',
  REB: 'Reb',
  AST: 'Pd',
  STL: 'Int',
  BLK: 'Ctr',
  TOV: 'Bp',
  FG: 'Tirs',
  '3P': '3 pts',
  FT: 'LF',
}
const TITLE: Record<string, string> = {
  PTS: 'Points',
  REB: 'Rebonds (offensifs + défensifs)',
  AST: 'Passes décisives',
  STL: 'Interceptions',
  BLK: 'Contres',
  TOV: 'Balles perdues',
  FG: 'Tirs réussis / tentés (lancers francs exclus)',
  '3P': 'Tirs à 3 points réussis / tentés',
  FT: 'Lancers francs réussis / tentés',
}

/** Feuille de match qui se remplit pendant la scène. */
export function BoxScore({ scene, stats, time }: { scene: Scene; stats: StatsDef; time: number }) {
  const { lines, fresh, last } = boxAt(stats, time)
  const actors = new Map(scene.actors.map((a) => [a.id, a]))
  const showPct = stats.columns.some((c) => c === 'FG' || c === '3P' || c === 'FT')
  return (
    <div className="overflow-x-auto rounded-md border border-line bg-panel/80">
      <table className="w-full border-collapse font-mono text-[12px] tabular">
        <thead>
          <tr className="text-[11px] text-faint">
            <th className="px-3 py-1.5 text-left font-normal">Feuille de match</th>
            {stats.columns.map((c) => (
              <th key={c} className="px-2 py-1.5 text-right font-normal max-lg:px-1" title={TITLE[c]}>
                {LABEL[c]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.size === 0 && (
            <tr>
              <td colSpan={stats.columns.length + 1} className="px-3 py-2 text-[11px] text-faint">
                Aucune statistique pour l'instant.
              </td>
            </tr>
          )}
          {[...lines.entries()].map(([id, l]) => {
            const a = actors.get(id)
            const f = fresh.get(id)
            return (
              <tr key={id} className="border-t border-line">
                <td className="px-3 py-1">
                  <span className="flex items-center gap-2 font-sans text-[13px] text-bone">
                    {a && <Token actor={a} size={18} />}
                    {a?.name ?? id}
                  </span>
                </td>
                {stats.columns.map((c) => {
                  const hot = f && SOURCES[c].some((k) => f.has(k))
                  return (
                    <td key={c} className="px-2 py-1 text-right max-lg:px-1">
                      <span className={`inline-block rounded-sm px-1 transition-colors duration-500 ${hot ? 'bg-term/15 text-term' : 'text-bone'}`}>
                        {cell(l, c)}
                      </span>
                      {showPct && (c === 'FG' || c === '3P' || c === 'FT') && (
                        <span className="block text-[11px] text-faint">
                          {c === 'FG' ? pct(l.FGM, l.FGA) : c === '3P' ? pct(l.TPM, l.TPA) : pct(l.FTM, l.FTA)}
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex items-center gap-2 border-t border-line px-3 py-1.5 text-[12px] text-dim">
        <span className="font-mono text-[11px] text-faint">Dernière action</span>
        <span key={last?.t} className="rise truncate">{last ? last.note : '—'}</span>
      </div>
    </div>
  )
}
