import { useRef } from 'react'
import type { Scene } from '../engine/types'
import { SPEEDS, type Timeline } from '../engine/useTimeline'
import type { NarrationStatus } from '../audio/narration'
import { Icon, type IconName } from './Icon'

interface Props {
  scene: Scene
  tl: Timeline
  showTrails: boolean
  showNotation: boolean
  narration: NarrationStatus
  onToggleTrails: () => void
  onToggleNotation: () => void
  onToggleNarration: () => void
  autoNext: boolean
  onToggleAutoNext: () => void
  sounds: boolean
  onToggleSounds: () => void
}

export const timecode = (t: number) => {
  const total = Math.floor(t * 100 + 1e-6) // évite 8.2 → 8.19 (arrondi flottant)
  const s = Math.floor(total / 100)
  const cs = total % 100
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(cs).padStart(2, '0')}`
}

export function Transport({ scene, tl, showTrails, showNotation, narration, onToggleTrails, onToggleNotation, onToggleNarration, autoNext, onToggleAutoNext, sounds, onToggleSounds }: Props) {
  const bar = useRef<HTMLDivElement>(null)

  const seekFromPointer = (clientX: number) => {
    const r = bar.current!.getBoundingClientRect()
    tl.seek(((clientX - r.left) / r.width) * scene.duration)
  }

  return (
    <div className="border-t border-line bg-panel px-5 pb-4 pt-3">
      {/* Titre de l'étape en cours, en entier ; les segments ne portent que leur numéro */}
      <div className="mb-2 flex items-baseline gap-2 font-mono text-[12px]">
        <span className="tabular text-bone">{String(tl.stepIndex + 1).padStart(2, '0')}</span>
        <span className="truncate text-dim">{scene.steps[tl.stepIndex]?.title}</span>
      </div>
      {/* Frise des étapes : chaque segment = une étape, cliquable et glissable */}
      <div
        ref={bar}
        className="group relative flex h-7 cursor-pointer items-stretch gap-1 touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          tl.pause()
          seekFromPointer(e.clientX)
        }}
        onPointerMove={(e) => e.buttons === 1 && seekFromPointer(e.clientX)}
      >
        {scene.steps.map((s, i) => {
          const fill = Math.min(1, Math.max(0, (tl.time - s.t0) / (s.t1 - s.t0)))
          const active = i === tl.stepIndex
          return (
            <div key={s.id} className="relative flex min-w-0 flex-col justify-end" title={s.title} style={{ flex: s.t1 - s.t0 }}>
              <span className={`mb-2 block font-mono text-[11px] tabular transition-colors ${active ? 'text-bone' : 'text-faint'}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className={`relative h-1 overflow-hidden rounded-sm ${active ? 'bg-line-strong' : 'bg-line'}`}>
                <div className="absolute inset-y-0 left-0 bg-bone" style={{ width: `${fill * 100}%`, opacity: active ? 1 : 0.55 }} />
              </div>
            </div>
          )
        })}
        {/* Tête de lecture */}
        <div
          className="pointer-events-none absolute -bottom-1 h-3 w-1 -translate-x-1/2 rounded-sm bg-accent shadow-[0_0_0_2px_var(--color-panel)]"
          style={{ left: `${(tl.time / scene.duration) * 100}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1 gap-y-2">
        <Btn icon="restart" label="Revenir au début" kbd="R" onClick={tl.restart} />
        <Btn icon="prev" label="Étape précédente" kbd="←" onClick={tl.prevStep} />
        <button
          onClick={tl.toggle}
          aria-label={tl.playing ? 'Pause' : 'Lecture'}
          title={`${tl.playing ? 'Pause' : 'Lecture'}  (Espace)`}
          className="mx-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bone text-bg transition-[background-color,transform] hover:opacity-90 active:scale-95"
        >
          <Icon name={tl.playing ? 'pause' : 'play'} size={20} />
        </button>
        <Btn icon="next" label="Étape suivante" kbd="→" onClick={tl.nextStep} />

        <div className="mx-3 h-6 w-px bg-line" />
        <Btn icon="frameBack" label="Image précédente" kbd="," onClick={() => tl.frame(-1)} />
        <span className="w-[86px] text-center font-mono text-[13px] tabular text-bone">{timecode(tl.time)}</span>
        <Btn icon="frameFwd" label="Image suivante" kbd="." onClick={() => tl.frame(1)} />

        <div className="mx-3 h-6 w-px bg-line" />
        <div className="flex rounded border border-line p-0.5" role="radiogroup" aria-label="Vitesse" title="Vitesse  (S)">
          {SPEEDS.map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={tl.rate === s}
              onClick={() => tl.setRate(s)}
              className={`rounded-sm px-2 py-1 font-mono text-[11px] tabular transition-colors ${tl.rate === s ? 'bg-raised text-bone' : 'text-faint hover:text-dim'}`}
            >
              {s === 1 ? '1×' : `${s}×`}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1">
          <Toggle on={sounds} onClick={onToggleSounds} kbd="B" label="Bruitages : ballon, filet, sifflet">
            Sons
          </Toggle>
          <Toggle on={autoNext} onClick={onToggleAutoNext} kbd="A" label="Enchaîner automatiquement la scène suivante">
            Enchaîner
          </Toggle>
          <Toggle on={tl.guided} onClick={() => tl.setGuided(!tl.guided)} kbd="G" label="Pause à la fin de chaque étape">
            Guidé
          </Toggle>
          <Toggle on={showTrails} onClick={onToggleTrails} kbd="T" label="Afficher les trajectoires">
            Traces
          </Toggle>
          <Toggle on={showNotation} onClick={onToggleNotation} kbd="N" label="Afficher la notation tactique">
            Notation
          </Toggle>
          <button
            onClick={onToggleNarration}
            title={
              narration === 'missing'
                ? 'Narration activée — aucun fichier audio pour cette étape  (M)'
                : narration === 'off'
                  ? 'Activer la narration  (M)'
                  : 'Couper la narration  (M)'
            }
            className={`flex h-8 items-center gap-2 rounded px-2 text-[12px] transition-colors hover:bg-raised ${narration === 'off' ? 'text-faint hover:text-dim' : 'text-bone'}`}
          >
            <Icon name={narration === 'off' ? 'mute' : 'sound'} size={16} />
            Voix
            <kbd className="rounded-sm border border-line px-1 font-mono text-[11px] leading-4 text-faint">M</kbd>
            {narration === 'missing' && <span className="font-mono text-[11px] text-faint">pas d'audio</span>}
          </button>
        </div>
      </div>
    </div>
  )
}

function Btn({ icon, label, kbd, onClick }: { icon: IconName; label: string; kbd: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={`${label}  (${kbd})`}
      className="grid h-8 w-8 place-items-center rounded text-dim transition-[color,background-color,transform] hover:bg-raised hover:text-bone active:scale-95"
    >
      <Icon name={icon} size={16} />
    </button>
  )
}

function Toggle({ on, onClick, kbd, label, children }: { on: boolean; onClick: () => void; kbd: string; label: string; children: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={`${label}  (${kbd})`}
      className={`flex h-8 items-center gap-2 rounded px-2 text-[12px] transition-colors hover:bg-raised ${on ? 'text-bone' : 'text-faint hover:text-dim'}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-line-strong'}`} />
      {children}
      <kbd className="rounded-sm border border-line px-1 font-mono text-[11px] leading-4 text-faint">{kbd}</kbd>
    </button>
  )
}
