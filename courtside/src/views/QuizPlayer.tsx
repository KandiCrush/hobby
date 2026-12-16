import { useEffect, useState } from 'react'
import type { QuizItem } from '../engine/types'
import { useTimeline, SPEEDS } from '../engine/useTimeline'
import { kitClass } from '../engine/kits'
import { Stage } from '../court/Stage'
import { RichText } from '../ui/RichText'
import { Icon } from '../ui/Icon'
import { NotationLegend } from '../ui/Overlays'
import { timecode } from '../ui/Transport'
import { activeCall, RefCallBadge } from '../ui/RefCallCard'
import { RuleCounters } from '../ui/RuleCounters'
import { useSceneSounds } from '../audio/sceneSounds'
import { playClip } from '../audio/narration'

type Phase = 'watch' | 'ask' | 'answered' | 'reveal'

/**
 * Lecteur de quiz : la séquence se joue, se fige au moment clé, pose la question.
 * Après la réponse : explication, puis la suite de l'action se joue avec la notation.
 */
export function QuizPlayer({
  lessonId,
  voice,
  setVoice,
  items,
  level,
  overlayOpen,
  next,
  sounds,
  setSounds,
}: {
  lessonId: string
  voice: boolean
  setVoice: (v: boolean) => void
  items: QuizItem[]
  level: string
  overlayOpen: boolean
  next: { title: string; go: () => void } | null
  sounds: boolean
  setSounds: (v: boolean) => void
}) {
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('watch')
  const [chosen, setChosen] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const item = items[idx]
  const tl = useTimeline(item.scene)
  const step = item.scene.steps[tl.stepIndex]
  useSceneSounds(item.scene, tl.time, tl.playing, sounds)

  // Voix : la question à l'arrêt sur image, puis « à retenir » après la réponse
  useEffect(() => {
    if (!voice) return
    const base = `quiz-${lessonId}/q${idx + 1}`
    if (phase === 'ask') return playClip(`${base}-question`)
    if (phase === 'answered') return playClip(`${base}-retenir`)
  }, [phase, idx, voice, lessonId])

  // Chaque séquence démarre toute seule
  useEffect(() => {
    setPhase('watch')
    setChosen(null)
    tl.restart()
    const id = setTimeout(() => tl.play(), 30)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  // Arrêt sur image au moment clé
  useEffect(() => {
    if (phase === 'watch' && tl.time >= item.pauseAt) {
      tl.pause()
      tl.seek(item.pauseAt)
      setPhase('ask')
    }
  }, [tl, tl.time, phase, item.pauseAt])

  const answer = (i: number) => {
    if (phase !== 'ask') return
    setChosen(i)
    setPhase('answered')
    if (item.choices[i].correct) setScore((s) => s + 1)
  }
  const replay = () => {
    tl.restart()
    setPhase(phase === 'ask' ? 'watch' : phase)
    setTimeout(() => tl.play(), 0)
  }
  const reveal = () => {
    setPhase('reveal')
    tl.play()
  }
  const nextQuestion = () => {
    if (idx < items.length - 1) setIdx(idx + 1)
    else setDone(true)
  }
  const restartAll = () => {
    setScore(0)
    setDone(false)
    if (idx === 0) {
      setPhase('watch')
      setChosen(null)
      tl.restart()
      setTimeout(() => tl.play(), 0)
    } else setIdx(0)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen || e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (phase === 'ask' && n >= 1 && n <= item.choices.length) return answer(n - 1)
      if (e.key === 'Enter') {
        e.preventDefault()
        if (phase === 'answered') reveal()
        else if (phase === 'reveal') nextQuestion()
      }
      if (e.key === ' ') {
        e.preventDefault()
        if (phase !== 'ask') tl.toggle()
      }
      if (e.key.toLowerCase() === 'r') replay()
      if (e.key.toLowerCase() === 'b') setSounds(!sounds)
      if (e.key.toLowerCase() === 'm') setVoice(!voice)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const showNotation = phase === 'answered' || phase === 'reveal'

  return (
    <div className={`player ${kitClass(item.scene)}`}>
      <div className="player-main">
        <div className={`player-stage ${item.scene.view === 'full' ? 'player-stage-tall' : ''}`}>
          <div className="flex items-start justify-between font-mono text-[11px] text-faint">
            <div>
              <div>
                {level} · Question {idx + 1} / {items.length}
              </div>
            </div>
            <div className="text-right">
              <div className="hidden text-[22px] lg:block leading-none tracking-normal text-bone tabular">{timecode(tl.time)}</div>
              <div className="mt-1 text-[11px]">Score : {score} / {items.length}</div>
            </div>
          </div>
          <div className="min-h-0 flex-1 py-1 lg:min-h-[220px] lg:py-2">
            <Stage scene={item.scene} time={tl.time} step={showNotation ? step : { ...step, focus: [], highlight: [], callouts: [] }} selected={null} onSelect={() => {}} showTrails showNotation={showNotation} />
          </div>
          <div className="hidden justify-center lg:flex">
            <NotationLegend mode={item.scene.rig ? 'move' : 'court'} />
          </div>
          <RefCallBadge call={phase === 'ask' ? null : activeCall(item.scene, tl.time)} />
          <div className="absolute right-2 top-8 z-10 lg:right-6 lg:top-16 font-mono text-faint">
            <RuleCounters scene={item.scene} time={tl.time} />
          </div>
        </div>
        {/* Commandes réduites : pas de navigation par étapes, pour ne pas dévoiler la réponse */}
        <div className="flex flex-wrap items-center gap-2 border-t border-line bg-panel/80 px-3 py-2 lg:px-5 lg:py-3">
          <button
            onClick={() => (phase === 'ask' ? undefined : tl.toggle())}
            disabled={phase === 'ask'}
            aria-label={tl.playing ? 'Pause' : 'Lecture'}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-bone text-bg transition-opacity hover:opacity-90 disabled:opacity-30"
          >
            <Icon name={tl.playing ? 'pause' : 'play'} size={18} />
          </button>
          <button onClick={replay} className="flex items-center gap-1.5 rounded-sm border border-line px-2.5 py-1.5 text-[12px] max-lg:min-h-10 text-dim hover:text-bone">
            <Icon name="restart" size={14} /> Revoir<span className="max-lg:hidden">la séquence</span> <kbd className="font-mono text-[11px] text-faint">R</kbd>
          </button>
          <div className="ml-2 hidden rounded border lg:flex border-line p-0.5">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => tl.setRate(s)}
                className={`rounded px-2 py-1 font-mono text-[11px] ${tl.rate === s ? 'bg-raised text-bone' : 'text-faint hover:text-dim'}`}
              >
                {s}×
              </button>
            ))}
          </div>
          <button
            onClick={() => setSounds(!sounds)}
            aria-pressed={sounds}
            title="Bruitages (B)"
            className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-[12px] max-lg:min-h-10 ${sounds ? 'border-line-strong text-bone' : 'border-line text-faint'}`}
          >
            <Icon name={sounds ? 'sound' : 'mute'} size={14} /> Sons
          </button>
          <button
            onClick={() => setVoice(!voice)}
            aria-pressed={voice}
            title="Voix (M)"
            className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-[12px] max-lg:min-h-10 ${voice ? 'border-line-strong text-bone' : 'border-line text-faint'}`}
          >
            <Icon name={voice ? 'sound' : 'mute'} size={14} /> Voix
          </button>
          <div className="ml-auto flex gap-1">
            {items.map((_, i) => (
              <span key={i} className={`h-1.5 w-2 rounded-full sm:w-5 ${i < idx || done ? 'bg-accent' : i === idx ? 'bg-bone' : 'bg-line-strong'}`} />
            ))}
          </div>
        </div>
      </div>

      <aside className="player-side scroll-thin">
        {done ? (
          <section className="rise px-6 py-6">
            <div className="font-mono text-[11px] text-faint">{level} terminé</div>
            <div className="mt-2 font-display text-[44px] font-semibold leading-none">
              {score} <span className="text-faint">/ {items.length}</span>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-dim">
              {score === items.length
                ? 'Sans faute. Vous lisez ces situations comme un analyste.'
                : score >= items.length - 1
                  ? 'Très bien. Revoyez la question manquée, puis passez au niveau suivant.'
                  : 'Revoyez les leçons liées aux questions manquées, puis retentez ce niveau.'}
            </p>
            <div className="mt-5 flex gap-2">
              <button onClick={restartAll} className="rounded-sm border border-line-strong px-3 py-1.5 text-[13px] max-lg:min-h-11 text-bone hover:bg-raised">
                Recommencer
              </button>
              {next && (
                <button onClick={next.go} className="rounded-sm bg-bone px-3 py-1.5 text-[13px] max-lg:min-h-11 font-semibold text-bg hover:opacity-90">
                  {next.title}
                </button>
              )}
            </div>
          </section>
        ) : (
          <section key={idx} className="rise px-4 py-4 lg:px-6 lg:py-6">
            <div className="font-mono text-[11px] text-accent">
              Question {String(idx + 1).padStart(2, '0')}
              {showNotation && <span className="text-faint"> · {item.scene.title}</span>}
            </div>
            <h2 className="mt-1 font-display text-[24px] font-semibold uppercase leading-[1.02] lg:mt-2 lg:text-[28px]">{item.prompt}</h2>

            {phase === 'watch' && <p className="mt-4 text-[14px] leading-relaxed text-faint">Regardez la séquence : elle va se figer au moment clé.</p>}

            {phase !== 'watch' && (
              <ol className="mt-4 space-y-2">
                {item.choices.map((c, i) => {
                  const picked = chosen === i
                  const reveal = phase !== 'ask'
                  const tone = !reveal
                    ? 'border-line hover:border-line-strong hover:bg-raised'
                    : c.correct
                      ? 'border-accent bg-accent/10'
                      : picked
                        ? 'border-term bg-term/10'
                        : 'border-line opacity-55'
                  return (
                    <li key={i}>
                      <button
                        onClick={() => answer(i)}
                        disabled={phase !== 'ask'}
                        className={`flex w-full gap-3 rounded-sm border px-3 py-2.5 text-left transition-colors ${tone}`}
                      >
                        <kbd className="font-mono text-[11px] leading-[1.6] text-faint">{i + 1}</kbd>
                        <span className="min-w-0">
                          <span className="block text-[14px] leading-snug text-bone">{c.text}</span>
                          {reveal && (picked || c.correct) && (
                            <span className="mt-1 block text-[13px] leading-snug text-dim">
                              <span className={`font-mono text-[11px] ${c.correct ? 'text-accent' : 'text-term'}`}>
                                {c.correct ? 'Bonne réponse · ' : 'Non · '}
                              </span>
                              <RichText text={c.why} />
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            )}

            {(phase === 'answered' || phase === 'reveal') && (
              <div className="rise mt-5 border-t border-line pt-4">
                <h3 className="font-mono text-[11px] text-faint">À retenir</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-dim">
                  <RichText text={item.takeaway} />
                </p>
                <div className="mt-4 flex gap-2">
                  {phase === 'answered' && (
                    <button onClick={reveal} className="rounded-sm bg-bone px-3 py-1.5 text-[13px] max-lg:min-h-11 font-semibold text-bg hover:opacity-90">
                      Voir la suite <kbd className="ml-1 font-mono text-[11px] opacity-60">Entrée</kbd>
                    </button>
                  )}
                  <button
                    onClick={nextQuestion}
                    className={`rounded-sm px-3 py-1.5 text-[13px] max-lg:min-h-11 ${phase === 'reveal' ? 'bg-bone font-semibold text-bg hover:opacity-90' : 'border border-line-strong text-bone hover:bg-raised'}`}
                  >
                    {idx < items.length - 1 ? 'Question suivante' : 'Voir le score'}
                    {phase === 'reveal' && <kbd className="ml-1 font-mono text-[11px] opacity-60">Entrée</kbd>}
                  </button>
                </div>
              </div>
            )}

            {phase === 'ask' && <p className="keyboard-only mt-4 font-mono text-[11px] text-faint">Répondez avec la souris ou les touches 1 à {item.choices.length}</p>}
          </section>
        )}
      </aside>
    </div>
  )
}
