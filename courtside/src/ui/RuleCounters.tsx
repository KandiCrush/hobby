import type { Scene } from '../engine/types'
import { ShotClock } from './RefCallCard'

/** Chronos de règle (8 s, 3 s, 5 s…) affichés pendant leur intervalle. */
export function RuleCounters({ scene, time }: { scene: Scene; time: number }) {
  const active = (scene.counters ?? []).filter((c) => time >= c.t0 && time <= c.t1)
  if (!active.length && !scene.shotClock) return null
  return (
    <div className="pointer-events-none flex items-center gap-2">
      <ShotClock scene={scene} time={time} />
      {active.map((c) => {
        const v = c.down ? Math.max(0, c.start - (time - c.t0)) : c.start + (time - c.t0)
        const warn = c.limit !== undefined ? v > c.limit - 1 : v < 3
        return (
          <div key={c.label} className="rise flex items-baseline gap-1.5 rounded border border-line bg-panel px-2 py-1">
            <span className="text-[11px]">{c.label}</span>
            <span className={`text-[22px] leading-none tracking-normal tabular ${warn ? 'text-term' : 'text-bone'}`}>{v.toFixed(1)}</span>
          </div>
        )
      })}
    </div>
  )
}

/** Tableau de fautes de l'étape : une pastille par faute, le seuil marqué en rouge. */
export function FoulBoard({ board }: { board?: { label: string; value: number; max: number; mark?: number; note?: string }[] }) {
  if (!board?.length) return null
  return (
    <div className="mt-3 space-y-2.5">
      {board.map((b) => (
        <div key={b.label}>
          <div className="flex items-baseline justify-between text-[13px] text-dim">
            <span>{b.label}</span>
            <span className="font-mono tabular text-bone">
              {b.value} / {b.max}
            </span>
          </div>
          <div className="mt-1 flex gap-1">
            {Array.from({ length: b.max }, (_, i) => (
              <span
                key={i}
                className={`h-2 flex-1 rounded-sm ${i < b.value ? (b.mark && i + 1 >= b.mark ? 'bg-term' : 'bg-accent') : 'bg-line-strong'} ${b.mark === i + 1 ? 'outline outline-1 outline-offset-1 outline-term' : ''}`}
              />
            ))}
          </div>
          {b.note && <div className="mt-1 text-[12px] leading-snug text-faint">{b.note}</div>}
        </div>
      ))}
    </div>
  )
}
