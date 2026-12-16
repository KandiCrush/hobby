import type { Step } from '../engine/types'

/**
 * Vues du module « La saison ». Comme partout, tout est fonction du temps `time`
 * (les instants correspondent aux étapes de content/scenes/season.ts).
 * Équipes et résultats fictifs.
 */
interface Props {
  time: number
  step: Step
}

const c01 = (v: number) => Math.min(1, Math.max(0, v))

/* ---------------------------- Classement ---------------------------- */

/** Victoires finales sur 82, et écart de forme en début de saison. */
const TEAMS: { name: string; w: number; early: number }[] = [
  { name: 'Paris', w: 60, early: -0.08 },
  { name: 'Lille', w: 55, early: 0.06 },
  { name: 'Nantes', w: 51, early: -0.1 },
  { name: 'Lyon', w: 48, early: 0.1 },
  { name: 'Nice', w: 48, early: -0.04 },
  { name: 'Rennes', w: 45, early: 0.07 },
  { name: 'Bordeaux', w: 43, early: -0.09 },
  { name: 'Toulouse', w: 42, early: 0.04 },
  { name: 'Marseille', w: 39, early: 0.12 },
  { name: 'Dijon', w: 37, early: -0.06 },
  { name: 'Metz', w: 33, early: 0.09 },
  { name: 'Brest', w: 29, early: -0.05 },
  { name: 'Reims', w: 25, early: 0.08 },
  { name: 'Nancy', w: 21, early: -0.03 },
  { name: 'Tours', w: 17, early: 0.05 },
]
const ROW = 100 / TEAMS.length

export function StandingsStage({ time, step }: Props) {
  const f = 0.12 + 0.88 * c01(time / 7)
  const games = Math.round(82 * f)
  const rows = TEAMS.map((t, i) => ({ ...t, i, won: Math.round(games * (t.w / 82 + t.early * (1 - f))) }))
  const ranked = [...rows].sort((a, b) => b.won - a.won || a.i - b.i)
  const rank = new Map(ranked.map((r, i) => [r.i, i]))
  const lead = ranked[0].won
  const tie = step.id === 'tie'
  const zones = step.id === 'zones' || step.id === 'why'
  const cols = 'grid grid-cols-[20px_minmax(0,1fr)_26px_26px_44px_38px] items-center gap-2 px-2 lg:grid-cols-[28px_minmax(0,1fr)_40px_40px_64px_48px] lg:gap-3 lg:px-3'
  return (
    <div className="mx-auto flex h-full max-w-[760px] flex-col lg:py-2" aria-label={step.title}>
      <div className="mb-1 flex items-baseline justify-between px-3">
        <span className="font-display text-[18px] font-semibold uppercase lg:text-[22px]">Conférence fictive</span>
        <span className="font-mono text-[12px] tabular text-dim">
          <span className="text-bone">{games}</span> / 82 matchs
        </span>
      </div>
      <div className={`${cols} border-b border-line-strong pb-1 font-mono text-[11px] text-faint`}>
        <span />
        <span>Équipe</span>
        <span className="text-right">V</span>
        <span className="text-right">D</span>
        <span className={`text-right ${step.id === 'pct' ? 'text-term' : ''}`}>%<span className="max-lg:hidden"> vict.</span></span>
        <span className="text-right">Écart</span>
      </div>
      <div className="relative min-h-0 flex-1">
        {zones && (
          <>
            <Zone from={0} to={6} label="Play-offs" cls="bg-accent/15" />
            <Zone from={6} to={10} label="Play-in" cls="bg-term/12" />
            <Zone from={10} to={15} label="Éliminés" cls="bg-line" />
          </>
        )}
        {rows.map((r) => {
          const k = rank.get(r.i)!
          const dim = tie && r.w !== 48
          return (
            <div
              key={r.name}
              className={`${cols} absolute inset-x-0 border-b border-line text-[12px] leading-none transition lg:text-[13px]-[top,opacity] duration-500`}
              style={{ top: `${k * ROW}%`, height: `${ROW}%`, opacity: dim ? 0.3 : 1 }}
            >
              <span className="font-mono text-[12px] tabular text-faint">{k + 1}</span>
              <span className="truncate font-medium text-bone">{r.name}</span>
              <span className="text-right font-mono tabular text-bone">{r.won}</span>
              <span className="text-right font-mono tabular text-dim">{games - r.won}</span>
              <span className={`text-right font-mono tabular ${step.id === 'pct' ? 'font-semibold text-term' : 'text-bone'}`}>
                {((r.won / games) * 100).toFixed(1).replace('.', ',')}
              </span>
              <span className="text-right font-mono tabular text-faint">{lead === r.won ? '–' : lead - r.won}</span>
            </div>
          )
        })}
      </div>
      <p className="h-5 truncate px-2 pt-1 text-[11px] text-dim lg:px-3 lg:text-[12px]">
        {tie ? 'Matchs entre elles : Lyon 3 victoires, Nice 1. Lyon est classé devant.' : ''}
      </p>
    </div>
  )
}

function Zone({ from, to, label, cls }: { from: number; to: number; label: string; cls: string }) {
  return (
    <div className={`rise absolute inset-x-0 ${cls}`} style={{ top: `${from * ROW}%`, height: `${(to - from) * ROW}%` }}>
      <span className="absolute left-[46%] top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[18px] font-semibold uppercase text-dim lg:text-[22px]">{label}</span>
    </div>
  )
}

/* ------------------------------ Play-in ------------------------------ */

type Slot = { seed: string; state?: 'win' | 'lose' }

export function PlayInStage({ time, step }: Props) {
  const m1 = time >= 6.5
  const m2 = time >= 11.5
  const m3 = time >= 16.5
  const state = (done: boolean, win: boolean): Slot['state'] => (done ? (win ? 'win' : 'lose') : undefined)
  return (
    <div className="mx-auto grid h-full max-w-[820px] grid-cols-3 content-center gap-x-3 gap-y-4 lg:gap-x-8 lg:gap-y-8 lg:px-2" aria-label={step.title}>
      <Game title="Match 1" note="Le perdant a une 2e chance" on={step.id === 'first'} slots={[{ seed: '7e', state: state(m1, false) }, { seed: '8e', state: state(m1, true) }]} />
      <div className="self-center text-center text-[11px] leading-snug lg:text-[13px] text-dim">
        {m1 && (
          <div className="rise">
            Vainqueur : qualifié →<br />
            <span className="text-faint">Perdant : match 3 ↓</span>
          </div>
        )}
      </div>
      <Ticket label="Place de 7e" team={m1 ? '8e' : null} next="contre le 2e" />
      <Game title="Match 2" note="Le perdant est éliminé" on={step.id === 'second'} slots={[{ seed: '9e', state: state(m2, true) }, { seed: '10e', state: state(m2, false) }]} />
      <Game
        title="Match 3"
        note="Le perdant est éliminé"
        on={step.id === 'third'}
        slots={[{ seed: m1 ? '7e' : 'Perdant match 1', state: state(m3, true) }, { seed: m2 ? '9e' : 'Vainqueur match 2', state: state(m3, false) }]}
      />
      <Ticket label="Place de 8e" team={m3 ? '7e' : null} next="contre le 1er" />
    </div>
  )
}

function Game({ title, note, slots, on }: { title: string; note: string; slots: Slot[]; on: boolean }) {
  return (
    <div>
      <div className={`mb-1.5 font-mono text-[12px] ${on ? 'text-term' : 'text-faint'}`}>{title}</div>
      <div className={`overflow-hidden rounded border bg-panel ${on ? 'border-accent' : 'border-line-strong'}`}>
        {slots.map((s, i) => (
          <div
            key={i}
            className={`flex h-9 items-center justify-between px-2 lg:h-11 lg:px-3 transition-colors ${i ? 'border-t border-line' : ''} ${s.state === 'win' ? 'bg-accent text-bg' : ''} ${s.state === 'lose' ? 'text-faint line-through' : ''}`}
          >
            <span className={s.seed.length > 4 ? 'text-[11px] leading-tight text-dim lg:text-[13px]' : 'font-display text-[22px] font-semibold'}>{s.seed}</span>
            {i === 0 && <span className={`text-[11px] ${s.seed.length > 4 ? 'max-lg:hidden' : ''} ${s.state === 'win' ? '' : 'text-faint'}`}>reçoit</span>}
          </div>
        ))}
      </div>
      <div className="mt-1 text-[11px] leading-tight text-faint lg:mt-1.5 lg:text-[12px]">{note}</div>
    </div>
  )
}

function Ticket({ label, team, next }: { label: string; team: string | null; next: string }) {
  return (
    <div className={`self-center rounded border px-1 py-2 text-center lg:px-4 lg:py-3 transition-colors ${team ? 'border-accent bg-accent/15' : 'border-dashed border-line-strong'}`}>
      <div className="font-mono text-[12px] text-faint">{label}</div>
      <div className="font-display text-[22px] font-semibold uppercase leading-tight text-bone lg:text-[28px]">{team ? `Le ${team}` : '?'}</div>
      <div className="text-[11px] leading-tight text-dim lg:text-[12px]">Puis play-offs, {next}</div>
    </div>
  )
}

/* ----------------------------- Play-offs ----------------------------- */

export function PlayoffsStage(props: Props) {
  return props.step.id === 'series' || props.step.id === 'home' ? <SeriesView {...props} /> : <BracketView {...props} />
}

/** Vainqueur de chaque match de l'exemple : vrai = la mieux classée. */
const RESULTS = [true, false, true, true, false, true]
const HOME = [true, true, false, false, true, false, true]

function SeriesView({ time, step }: Props) {
  const home = step.id === 'home'
  const played = home ? RESULTS.length : Math.min(RESULTS.length, Math.floor((time - 7.6) / 0.95) + 1)
  const wins = (top: boolean) => RESULTS.slice(0, Math.max(0, played)).filter((r) => r === top).length
  return (
    <div className="mx-auto flex h-full max-w-[820px] flex-col justify-center gap-5 lg:gap-8 lg:px-2" aria-label={step.title}>
      {[true, false].map((top) => (
        <div key={String(top)} className={`flex items-center justify-between ${top ? '' : 'order-3'}`}>
          <span className="font-display text-[20px] font-semibold uppercase lg:text-[28px]">{top ? '1er · la mieux classée' : '8e · son adversaire'}</span>
          <span className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-4 w-5 rounded-sm lg:w-8 transition-colors ${i < wins(top) ? (top ? 'bg-accent' : 'bg-term') : 'bg-line-strong'}`} />
            ))}
            <span className="ml-2 w-5 text-right font-mono text-[28px] leading-none tabular">{wins(top)}</span>
          </span>
        </div>
      ))}
      <div className="order-2 grid grid-cols-7 gap-1 lg:gap-2">
        {HOME.map((h, i) => {
          const done = i < played
          const win = RESULTS[i]
          return (
            <div key={i} className="text-center">
              <div className="mb-1 font-mono text-[12px] text-faint"><span className="max-lg:hidden">Match </span>{i + 1}</div>
              <div
                className={`grid h-16 place-items-center rounded-sm border px-1 lg:px-0 text-[11px] leading-tight transition lg:text-[13px]-colors ${
                  home
                    ? h
                      ? 'border-accent bg-accent/20 font-semibold text-bone'
                      : 'border-term bg-term/12 text-bone'
                    : done
                      ? win
                        ? 'border-accent bg-accent/55 text-bone'
                        : 'border-term bg-term/25 text-bone'
                      : 'border-dashed border-line-strong text-faint'
                }`}
              >
                {home ? (h ? 'chez le 1er' : 'chez le 8e') : done ? (win ? 'le 1er' : 'le 8e') : i === 6 && played >= 6 ? 'inutile' : '?'}
              </div>
            </div>
          )
        })}
      </div>
      <p className="order-4 text-center text-[13px] text-dim">
        {home ? 'Deux matchs, deux matchs, puis un, un, un.' : played >= 6 ? 'Quatre victoires : la série est finie.' : 'Vainqueur de chaque match'}
      </p>
    </div>
  )
}

const R1 = [
  [1, 8],
  [4, 5],
  [3, 6],
  [2, 7],
]
const WEST = { r1: [1, 4, 6, 2], r2: [1, 2], r3: 2 }
const EAST = { r1: [1, 5, 3, 7], r2: [5, 3], r3: 3 }

function BracketView({ time, step }: Props) {
  // Tours joués : les vainqueurs avancent pendant l'étape « quatre tours »
  const round = time < 22.5 ? 0 : time < 24 ? 1 : time < 25.5 ? 2 : time < 27 ? 3 : 4
  const side = (s: typeof WEST, name: string, flip: boolean) => {
    const cols = [
      <Col key="1" title="1er tour" items={R1.map(([a, b], i) => [a, b, round >= 1 ? s.r1[i] : 0])} />,
      <Col key="2" title="Demi-finales" items={[[0, 1], [2, 3]].map(([a, b], i) => (round >= 1 ? [s.r1[a], s.r1[b], round >= 2 ? s.r2[i] : 0] : [0, 0, 0]))} />,
      <Col key="3" title="Finale conf." items={[round >= 2 ? [s.r2[0], s.r2[1], round >= 3 ? s.r3 : 0] : [0, 0, 0]]} />,
    ]
    return (
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className={`font-display text-[18px] lg:mb-2 lg:text-[22px] font-semibold uppercase ${flip ? 'text-right' : ''}`}>{name}</div>
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-1 lg:gap-2">{flip ? cols.reverse() : cols}</div>
      </div>
    )
  }
  return (
    <div className="mx-auto grid h-full max-h-[520px] max-w-[980px] grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] gap-1.5 lg:grid-cols-[minmax(0,1fr)_112px_minmax(0,1fr)] lg:gap-3 lg:py-4" aria-label={step.title}>
      {side(WEST, 'Ouest', false)}
      <div className="flex flex-col items-center justify-center gap-2 text-center">
        <div className="font-mono text-[12px] text-faint">Finales NBA</div>
        <div className={`w-full rounded border px-2 py-3 transition-colors ${round >= 3 ? 'border-accent bg-accent/15' : 'border-dashed border-line-strong'}`}>
          <div className="font-display text-[14px] font-semibold uppercase leading-tight lg:text-[18px]">{round >= 3 ? `Ouest ${WEST.r3}` : '?'}</div>
          <div className="my-0.5 text-[11px] text-faint">contre</div>
          <div className="font-display text-[14px] font-semibold uppercase leading-tight lg:text-[18px]">{round >= 3 ? `Est ${EAST.r3}` : '?'}</div>
        </div>
        <div className={`text-[12px] text-term transition-opacity ${round >= 4 ? 'opacity-100' : 'opacity-0'}`}>
          Champion
          <div className="font-display text-[16px] font-semibold uppercase leading-tight lg:text-[22px]">Ouest {WEST.r3}</div>
        </div>
      </div>
      {side(EAST, 'Est', true)}
    </div>
  )
}

/** Une colonne du tableau : [équipe, équipe, vainqueur] (0 = inconnu). */
function Col({ title, items }: { title: string; items: number[][] }) {
  return (
    <div className="flex min-h-0 flex-col">
      <div className="truncate text-center text-[11px] text-faint max-sm:hidden">{title}</div>
      <div className="flex min-h-0 flex-1 flex-col justify-around">
        {items.map(([a, b, w], i) => (
          <div key={i} className={`overflow-hidden rounded-sm border bg-panel ${a ? 'border-line-strong' : 'border-dashed border-line-strong'}`}>
            {[a, b].map((s, j) => (
              <div
                key={j}
                className={`grid h-6 place-items-center font-mono text-[12px] lg:h-7 lg:text-[13px] tabular transition-colors ${j ? 'border-t border-line' : ''} ${w && s === w ? 'bg-accent text-bg' : ''} ${w && s !== w ? 'text-faint line-through' : ''}`}
              >
                {s ? `${s}${s === 1 ? 'er' : 'e'}` : '·'}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
