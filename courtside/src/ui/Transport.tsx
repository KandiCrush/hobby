import { useEffect, useReducer, useRef, useState } from 'react'
import type { Scene } from '../engine/types'
import { SPEEDS, type Timeline } from '../engine/useTimeline'
import type { Narration } from '../audio/narration'
import { Icon, type IconName } from './Icon'

interface Props {
  scene: Scene
  tl: Timeline
  showTrails: boolean
  showNotation: boolean
  narration: Narration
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

/** Espace entre deux segments de la barre (px). */
const GAP = 4

export function Transport({ scene, tl, showTrails, showNotation, narration: voice, onToggleTrails, onToggleNotation, onToggleNarration, autoNext, onToggleAutoNext, sounds, onToggleSounds }: Props) {
  const bar = useRef<HTMLDivElement>(null)

  const narration = voice.status
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  const resume = useRef(false)
  const [more, setMore] = useState(false)

  // La barre est en temps d'écoute : elle avance aussi quand l'image attend la fin de la voix
  const { lengths } = voice
  const total = lengths.reduce((a, b) => a + b, 0)
  const before = lengths.slice(0, tl.stepIndex).reduce((a, b) => a + b, 0)
  const elapsed = tl.ended ? lengths[tl.stepIndex] : voice.elapsed()
  const gaps = GAP * (lengths.length - 1)

  useEffect(() => {
    if (!tl.holding) return
    let raf = requestAnimationFrame(function loop() {
      redraw()
      raf = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(raf)
  }, [tl.holding])

  const seekFromPointer = (clientX: number) => {
    const r = bar.current!.getBoundingClientRect()
    const perSecond = (r.width - gaps) / total
    let x = Math.max(0, clientX - r.left)
    let i = 0
    while (i < lengths.length - 1 && x >= lengths[i] * perSecond + GAP) x -= lengths[i++] * perSecond + GAP
    const at = Math.min(lengths[i], x / perSecond)
    if (i === lengths.length - 1 && at >= lengths[i]) return tl.seek(scene.duration)
    tl.seek(voice.sceneTime(i, at))
    voice.seekVoice(i, at)
    redraw()
  }

  return (
    <div className="relative border-t border-line bg-panel px-3 pb-1.5 pt-1 lg:px-5 lg:pb-4 lg:pt-3">
      {/* Titre de l'étape en cours, en entier ; les segments ne portent que leur numéro */}
      <div className="mb-2 hidden items-baseline gap-2 lg:flex font-mono text-[12px]">
        <span className="tabular text-bone">{String(tl.stepIndex + 1).padStart(2, '0')}</span>
        <span className="truncate text-dim">{scene.steps[tl.stepIndex]?.title}</span>
      </div>
      {/* Frise des étapes : chaque segment = une étape, cliquable et glissable */}
      <div
        ref={bar}
        className="group relative flex h-9 cursor-pointer pb-1 lg:h-7 lg:pb-0 items-stretch gap-1 touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          resume.current = tl.playing
          tl.pause()
          seekFromPointer(e.clientX)
        }}
        onPointerMove={(e) => e.buttons === 1 && seekFromPointer(e.clientX)}
        // On lâche la barre : la lecture reprend là, si elle était en cours
        onPointerUp={() => resume.current && !tl.ended && tl.play()}
      >
        {scene.steps.map((s, i) => {
          const fill = Math.min(1, Math.max(0, i < tl.stepIndex ? 1 : i > tl.stepIndex ? 0 : elapsed / lengths[i]))
          const active = i === tl.stepIndex
          return (
            <div key={s.id} className="relative flex min-w-0 flex-col justify-end" title={s.title} style={{ flex: `${lengths[i]} 1 0` }}>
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
          className="pointer-events-none absolute bottom-0 h-3 w-1 -translate-x-1/2 lg:-bottom-1 rounded-sm bg-accent shadow-[0_0_0_2px_var(--color-panel)]"
          style={{ left: `calc((100% - ${gaps}px) * ${(before + elapsed) / total} + ${GAP * tl.stepIndex}px)` }}
        />
      </div>

      {/* Petit écran : l'essentiel, le reste derrière « Réglages » */}
      <div className="mt-1 flex items-center justify-between lg:hidden">
        <div className="flex items-center">
          <Btn icon="prev" label="Étape précédente" kbd="←" onClick={tl.prevStep} />
          <button
            onClick={tl.toggle}
            aria-label={tl.playing ? 'Pause' : 'Lecture'}
            className="mx-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-bone text-bg active:scale-95"
          >
            <Icon name={tl.playing ? 'pause' : 'play'} size={20} />
          </button>
          <Btn icon="next" label="Étape suivante" kbd="→" onClick={tl.nextStep} />
        </div>
        <div className="flex items-center">
          <button onClick={tl.cycleRate} aria-label={`Vitesse : ${tl.rate}×. Changer`} className="h-11 w-12 rounded font-mono text-[12px] tabular text-dim">
            {tl.rate}×
          </button>
          <Btn icon={narration === 'off' ? 'mute' : 'sound'} label={narration === 'off' ? 'Activer la voix' : 'Couper la voix'} kbd="M" onClick={onToggleNarration} />
          <button
            onClick={() => setMore(!more)}
            aria-label="Réglages de lecture"
            aria-expanded={more}
            className={`grid h-11 w-11 place-items-center rounded ${more ? 'bg-raised text-bone' : 'text-dim'}`}
          >
            <Icon name="options" size={20} />
          </button>
        </div>
      </div>
      {more && (
        <div className="lg:hidden">
          <div className="fixed inset-0 z-20" onClick={() => setMore(false)} />
          <div className="rise absolute bottom-full right-2 z-30 mb-1 w-56 rounded-md border border-line-strong bg-panel p-2 shadow-md shadow-black/10">
            <div className="grid [&>button]:h-11 [&>button]:text-[14px]">
              <Toggle on={autoNext} onClick={onToggleAutoNext} kbd="A" label="Enchaîner automatiquement la scène suivante">
                Enchaîner les leçons
              </Toggle>
              <Toggle on={tl.guided} onClick={() => tl.setGuided(!tl.guided)} kbd="G" label="Pause à la fin de chaque étape">
                Pause à chaque étape
              </Toggle>
              <Toggle on={sounds} onClick={onToggleSounds} kbd="B" label="Bruitages : ballon, filet, sifflet">
                Bruitages
              </Toggle>
              <Toggle on={showTrails} onClick={onToggleTrails} kbd="T" label="Afficher les trajectoires">
                Trajectoires
              </Toggle>
              <Toggle on={showNotation} onClick={onToggleNotation} kbd="N" label="Afficher la notation tactique">
                Notation
              </Toggle>
            </div>
            <button onClick={tl.restart} className="mt-1 flex h-11 w-full items-center gap-2 border-t border-line px-2 text-[14px] text-bone">
              <Icon name="restart" size={14} />
              Revenir au début
            </button>
            <div className="flex items-center justify-between border-t border-line pt-1">
              <Btn icon="frameBack" label="Image précédente" kbd="," onClick={() => tl.frame(-1)} />
              <span className="font-mono text-[13px] tabular text-bone">{timecode(tl.time)}</span>
              <Btn icon="frameFwd" label="Image suivante" kbd="." onClick={() => tl.frame(1)} />
            </div>
          </div>
        </div>
      )}

      <div className="mt-3 hidden flex-wrap items-center gap-1 gap-y-2 lg:flex">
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
      className="grid h-8 w-8 place-items-center rounded text-dim max-lg:h-11 max-lg:w-11 transition-[color,background-color,transform] hover:bg-raised hover:text-bone active:scale-95"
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
