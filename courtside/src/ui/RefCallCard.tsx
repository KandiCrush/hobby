import type { RefCall, Scene } from '../engine/types'

export const CALL_KIND: Record<RefCall['kind'], string> = {
  violation: 'Violation',
  foul: 'Faute',
  turnover: 'Perte de balle',
}

/** Décision en cours à l'instant t (la dernière sifflée). */
export function activeCall(scene: Scene, time: number): RefCall | null {
  return [...(scene.calls ?? [])].reverse().find((c) => time >= c.t && time < (c.until ?? Infinity)) ?? null
}

/** Pastille discrète sur la scène au coup de sifflet ; le détail est dans le panneau. */
export function RefCallBadge({ call }: { call: RefCall | null }) {
  if (!call) return null
  return (
    <div className="pointer-events-none absolute left-2 top-2 z-10 lg:left-6 lg:top-16">
      <div key={call.t} className="rise flex items-center gap-1.5 rounded border border-line-strong bg-panel px-2 py-1">
        <Whistle silent={call.silent} />
        <span className="font-mono text-[11px] text-term">{call.silent ? 'Sans sifflet' : 'Sifflet'}</span>
        <span className="font-display text-[14px] font-semibold uppercase leading-none">{call.title}</span>
      </div>
    </div>
  )
}

export function Whistle({ silent }: { silent?: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden className={silent ? 'text-faint' : 'text-term'}>
      <path d="M3 10h11l3-3h4v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="10" cy="13.5" r="1.6" fill="currentColor" />
      {silent && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.8" />}
    </svg>
  )
}

/** Chrono des possessions (24 s). Rouge sous 5 secondes. */
export function ShotClock({ scene, time }: { scene: Scene; time: number }) {
  if (!scene.shotClock) return null
  const { from, startAt, resets = [] } = scene.shotClock
  const last = [...resets].reverse().find((r) => time >= r.t)
  const v = last ? Math.max(0, last.to - (time - last.t)) : Math.max(0, from - (time - startAt))
  const low = v < 5
  return (
    <div className="pointer-events-none flex items-baseline gap-1.5 rounded border border-line bg-panel px-2 py-1" title="Chrono des 24 secondes">
      <span className="text-[11px]">24 s</span>
      <span className={`text-[22px] leading-none tracking-normal tabular ${low ? 'text-term' : 'text-bone'}`}>{low ? v.toFixed(1) : Math.ceil(v)}</span>
    </div>
  )
}
