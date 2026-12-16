import type { Step } from '../engine/types'

/**
 * La structure d'un match, NBA et FIBA côte à côte, à l'échelle des minutes.
 * Une tête de lecture parcourt le temps de jeu selon l'étape.
 */
const LEAGUES = [
  { name: 'NBA', q: 12 },
  { name: 'FIBA', q: 10 },
]
const HALF = 15
const OT = 5
const SCALE = 48 + HALF + 3 * OT // minutes max affichées

export function GameClockStage({ time, step }: { time: number; step: Step }) {
  // Avancement de la tête de lecture : 0 → 1 sur les quatre quarts-temps (étape 1)
  const p = Math.min(1, time / 6)
  const showHalf = time >= 6
  const ots = time < 9 ? 0 : time < 11 ? 1 : 2
  const real = time >= 14
  return (
    <div className="flex h-full flex-col justify-center gap-4 lg:gap-7 lg:px-2" aria-label={step.title}>
      {LEAGUES.map((l) => {
        const playMin = l.q * 4
        const cur = p * playMin
        const segs: { label: string; min: number; kind: 'q' | 'half' | 'ot' }[] = [
          { label: '1', min: l.q, kind: 'q' },
          { label: '2', min: l.q, kind: 'q' },
          { label: 'mi-temps', min: HALF, kind: 'half' },
          { label: '3', min: l.q, kind: 'q' },
          { label: '4', min: l.q, kind: 'q' },
          ...Array.from({ length: ots }, (_, i) => ({ label: `P${i + 1}`, min: OT, kind: 'ot' as const })),
        ]
        let acc = 0
        return (
          <div key={l.name}>
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 lg:mb-2">
              <span className="font-display text-[22px] font-semibold uppercase">{l.name}</span>
              <span className="font-mono text-[12px] text-dim">
                4 × {l.q} min = <span className="text-bone">{playMin} min</span> de jeu
                {ots > 0 && <span className="text-term"> + {ots} × 5 min</span>}
              </span>
            </div>
            <div className="relative flex h-10 gap-0.5 lg:h-12 lg:gap-1">
              {segs.map((s, i) => {
                let fill = 0
                if (s.kind === 'q') {
                  fill = Math.max(0, Math.min(1, (cur - acc) / s.min))
                  acc += s.min
                } else if (s.kind === 'ot') fill = 1
                const hidden = s.kind === 'half' && !showHalf
                return (
                  <div
                    key={i}
                    className={`rise relative overflow-hidden rounded-sm ${s.kind === 'half' ? 'border border-dashed border-line-strong' : s.kind === 'ot' ? 'border border-term/60' : 'bg-line'}`}
                    style={{ width: `${(s.min / SCALE) * 100}%`, opacity: hidden ? 0.25 : 1 }}
                  >
                    <div className={`absolute inset-y-0 left-0 ${s.kind === 'ot' ? 'bg-term/25' : 'bg-accent/55'}`} style={{ width: `${fill * 100}%` }} />
                    <span className="absolute inset-0 grid place-items-center font-mono text-[10px] text-bone lg:text-[11px]">
                      {s.kind === 'q' ? `QT ${s.label}` : s.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      <div className={`transition-opacity duration-500 ${real ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mb-2 font-mono text-[11px] text-faint">Temps réel d'un match NBA</div>
        <div className="relative h-6 rounded-sm bg-line">
          <div className="absolute inset-y-0 left-0 rounded-sm bg-accent/55" style={{ width: `${(48 / 135) * 100}%` }} />
          <span className="absolute inset-y-0 left-2 flex items-center font-mono text-[11px] text-bone">48 min de jeu</span>
          <span className="absolute inset-y-0 right-2 flex items-center font-mono text-[11px] text-bone">≈ 2 h 15 au total</span>
        </div>
      </div>
    </div>
  )
}
