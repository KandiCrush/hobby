import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Actor, RefCall, Scene, Step } from '../engine/types'
import { CALL_KIND, Whistle } from './RefCallCard'
import { FoulBoard } from './RuleCounters'
import type { ReadPos } from '../audio/narration'
import { RichText } from './RichText'
import { NotationLegend } from './Overlays'

interface Props {
  scene: Scene
  step: Step
  stepIndex: number
  selected: string | null
  onSelect: (id: string | null) => void
  call?: RefCall | null
  /** Avancement de la voix sur l'étape (suivi de lecture). */
  readProgress?: () => ReadPos | null
  /** Contenu ajouté sous l'explication (petit écran). */
  children?: ReactNode
}

export function ContextPanel({ scene, step, stepIndex, selected, onSelect, call, readProgress, children }: Props) {
  // Nouvelle étape : remonter à son explication (utile quand le panneau a défilé)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    panel.current?.scrollTo({ top: 0 })
  }, [step.id])
  const off = scene.actors.filter((a) => a.team === 'off')
  const def = scene.actors.filter((a) => a.team === 'def')

  return (
    <aside ref={panel} className="player-side scroll-thin">
      {/* Étape courante */}
      <section key={step.id} className="rise border-b border-line p-6 max-lg:px-4 max-lg:py-4">
        <div className="font-mono text-[12px] tabular text-faint">
          Étape <span className="text-bone">{String(stepIndex + 1).padStart(2, '0')}</span> / {String(scene.steps.length).padStart(2, '0')}
        </div>
        <h2 className="mt-1 font-display text-[24px] font-semibold uppercase leading-[0.98] lg:mt-2 lg:text-[28px]">{step.title}</h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-dim lg:mt-4 lg:text-[14px]">
          <ReadAlong text={step.body} progress={readProgress} />
        </p>
      </section>

      {children}

      {call && (
        <section key={call.t} className="rise border-b border-line bg-raised/50 px-6 py-5">
          <h3 className="flex items-center gap-2 font-mono text-[12px] text-term">
            <Whistle silent={call.silent} />
            {call.silent ? 'Sans coup de sifflet' : "Décision de l'arbitre"}
            <span className="ml-auto text-faint">{CALL_KIND[call.kind]}</span>
          </h3>
          <p className="mt-1.5 font-display text-[22px] font-semibold uppercase leading-tight">{call.title}</p>
          {call.signal && (
            <p className="mt-2 text-[13px] leading-relaxed text-dim">
              <span className="font-mono text-[12px] text-faint">Signal · </span>
              {call.signal}
            </p>
          )}
          <p className="mt-1.5 text-[13px] leading-relaxed text-dim">
            <span className="font-mono text-[12px] text-faint">Ensuite · </span>
            {call.outcome}
          </p>
        </section>
      )}

      {step.board && (
        <section key={`board-${step.id}`} className="rise border-b border-line px-6 py-5">
          <h3 className="font-mono text-[12px] text-faint">Tableau des fautes</h3>
          <FoulBoard board={step.board} />
        </section>
      )}

      {(scene.goal || scene.difficulty) && (
        <section className="border-b border-line px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-mono text-[12px] text-faint">Le geste</h3>
            {scene.difficulty && (
              <span className="flex items-center gap-2 font-mono text-[12px] text-faint" title={`Difficulté ${scene.difficulty} sur 5`}>
                Difficulté
                <span className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className={`h-2 w-3 rounded-sm ${i <= scene.difficulty! ? 'bg-accent' : 'bg-line-strong'}`} />
                  ))}
                </span>
              </span>
            )}
          </div>
          {scene.goal && <p className="mt-2 text-[14px] leading-relaxed text-dim">{scene.goal}</p>}
        </section>
      )}

      {/* Qui fait quoi, et pourquoi */}
      {scene.actors.length > 0 && (
      <section className="border-b border-line px-6 py-5">
        <h3 className="font-mono text-[12px] text-faint">Qui fait quoi, et pourquoi</h3>
        <ActorList title="Attaque" actors={off} step={step} selected={selected} onSelect={onSelect} />
        <ActorList title="Défense" actors={def} step={step} selected={selected} onSelect={onSelect} />
      </section>
      )}

      {scene.compare && (
        <section className="border-b border-line px-6 py-5">
          <h3 className="font-mono text-[12px] text-faint">NBA · {scene.compareWith?.name ?? 'FIBA'}</h3>
          <table className="mt-3 w-full text-[13px]">
            <thead>
              <tr className="font-mono text-[12px] text-faint">
                <th className="pb-1.5 text-left font-normal" />
                <th className="pb-1.5 pr-2 text-left font-normal">NBA</th>
                <th className="pb-1.5 text-left font-normal">{scene.compareWith?.name ?? 'FIBA'}</th>
              </tr>
            </thead>
            <tbody>
              {scene.compare.map((r) => (
                <tr key={r.label} className="border-t border-line align-top">
                  <td className="py-1.5 pr-3 text-dim">{r.label}</td>
                  <td className={`py-1.5 pr-2 ${r.nba !== r.fiba ? 'text-bone' : 'text-dim'}`}>{r.nba}</td>
                  <td className={`py-1.5 ${r.nba !== r.fiba ? 'text-term' : 'text-dim'}`}>{r.fiba}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[12px] text-faint">
            {scene.compareWith?.note ?? 'En rouge : ce qui change en FIBA (compétitions internationales et championnats européens).'}
          </p>
        </section>
      )}

      {scene.footballBridge && (
        <section className="border-b border-line px-6 py-5">
          <h3 className="font-mono text-[12px] text-faint">
            Si vous venez du <span className="text-accent">football</span>
          </h3>
          <p className="mt-2.5 text-[14px] leading-relaxed text-dim">{scene.footballBridge}</p>
        </section>
      )}

      {scene.watchFor && (
        <section className="px-6 py-5 max-lg:border-b max-lg:border-line">
          <h3 className="font-mono text-[12px] text-faint">À guetter pendant un match</h3>
          <ol className="mt-3 space-y-3">
            {scene.watchFor.map((w, i) => (
              <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-dim">
                <span className="w-3 shrink-0 font-mono text-[12px] leading-[1.75] text-faint tabular">{i + 1}</span>
                {w}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Petit écran : résumé et légende, affichés ailleurs sur ordinateur */}
      <section className="py-5 lg:hidden">
        <h3 className="font-mono text-[12px] text-faint">En bref</h3>
        <p className="mb-4 mt-2 text-[14px] leading-relaxed text-dim">{scene.summary}</p>
        {!scene.statline && !scene.custom && <NotationLegend mode={scene.rig ? 'move' : 'court'} />}
      </section>
    </aside>
  )
}

function ActorList({
  title,
  actors,
  step,
  selected,
  onSelect,
}: {
  title: string
  actors: Actor[]
  step: Step
  selected: string | null
  onSelect: (id: string | null) => void
}) {
  // Les joueurs qui ont un rôle dans l'étape passent en premier
  if (!actors.length) return null
  const sorted = [...actors].sort((a, b) => Number(!!step.intents?.[b.id]) - Number(!!step.intents?.[a.id]))
  return (
    <div className="mt-4">
      <div className="mb-1.5 font-mono text-[12px] text-faint">{title}</div>
      <ul className="space-y-px">
        {sorted.map((a) => {
          const intent = step.intents?.[a.id]
          const isSel = selected === a.id
          return (
            <li key={a.id}>
              <button
                onClick={() => onSelect(isSel ? null : a.id)}
                className={`flex w-full gap-3 rounded px-2 py-2 text-left transition-[background-color,opacity] ${isSel ? 'bg-raised ring-1 ring-line-strong' : 'hover:bg-raised/60'} ${intent ? '' : 'opacity-50'}`}
              >
                <Token actor={a} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium text-bone">{a.name}</span>
                  {intent && (
                    <span className="mt-0.5 block text-[13px] leading-snug text-dim">
                      <RichText text={intent} />
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Token({ actor, size = 26 }: { actor: Pick<Actor, 'team' | 'label'>; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-1.5 -1.5 3 3" className="mt-px shrink-0">
      {actor.team === 'off' ? (
        <>
          <circle r="1.32" fill="var(--off)" stroke="var(--off-stroke)" strokeWidth="0.1" />
          <text className="token-label" fill="var(--off-ink)" dy="0.42">
            {actor.label}
          </text>
        </>
      ) : (
        <>
          <circle r="1.22" fill="var(--def-fill)" stroke="var(--def)" strokeWidth="0.22" />
          <text className="token-label" fill="var(--def)" dy="0.42">
            {actor.label}
          </text>
        </>
      )}
    </svg>
  )
}

/** Texte de l'étape qui s'allume au rythme de la voix (interrogée à chaque image). */
function ReadAlong({ text, progress }: { text: string; progress?: () => ReadPos | null }) {
  const [p, setP] = useState<ReadPos | null>(null)
  useEffect(() => {
    if (!progress) return
    let raf = 0
    const loop = () => {
      const v = progress()
      setP((old) => (old === v || (old !== null && v !== null && Math.abs(old.t - v.t) < 0.03) ? old : v))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [progress, text])
  return <RichText text={text} reveal={progress ? p : null} />
}
