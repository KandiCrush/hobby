import { useEffect, useRef, useState } from 'react'
import type { Module, Lesson } from '../content/modules'
import type { Scene } from '../engine/types'
import { useTimeline } from '../engine/useTimeline'
import { playClip, useNarration } from '../audio/narration'
import { Stage } from '../court/Stage'
import { Court } from '../court/Court'
import { Transport, timecode } from '../ui/Transport'
import { ContextPanel } from '../ui/ContextPanel'
import { NotationLegend } from '../ui/Overlays'
import { QuizPlayer } from './QuizPlayer'
import { useSceneSounds } from '../audio/sceneSounds'
import { sfx } from '../audio/sfx'
import { kitClass } from '../engine/kits'
import { activeCall, RefCallBadge } from '../ui/RefCallCard'
import { RuleCounters } from '../ui/RuleCounters'
import { BoxScore } from '../ui/BoxScore'

/** Réglages de lecture partagés entre les scènes (gérés par App). */
export interface PlayerOptions {
  overlayOpen: boolean
  /** Enchaîner automatiquement la scène suivante en fin de scène. */
  autoNext: boolean
  setAutoNext: (v: boolean) => void
  /** Démarrer la lecture dès l'ouverture (on arrive d'un enchaînement automatique). */
  autoStart: boolean
  next: { title: string; go: () => void } | null
  /** Bruitages (ballon, filet, sifflet, public). */
  sounds: boolean
  setSounds: (v: boolean) => void
  /** Narration (voix). */
  voice: boolean
  setVoice: (v: boolean) => void
}

export function LessonView({ mod, lesson, options }: { mod: Module; lesson: Lesson; options: PlayerOptions }) {
  return (
    <div className="flex h-full min-w-0 flex-col">
      <header className="hidden items-end justify-between gap-6 border-b border-line px-7 pb-4 pt-5 xl:flex">
        <div className="min-w-0">
          <div className="font-mono text-[11px] text-faint">
            <span className="text-accent">{mod.n}</span> · {mod.title}
          </div>
          <h1 className="mt-1 font-display text-[44px] font-semibold uppercase leading-[0.9]">{lesson.title}</h1>
        </div>
        {lesson.scene && <p className="max-w-[420px] pb-1 text-[14px] leading-relaxed text-dim">{lesson.scene.summary}</p>}
        {lesson.quiz && <p className="max-w-[420px] pb-1 text-[14px] leading-relaxed text-dim">{mod.pitch} {lesson.quiz.length} séquences : regardez, la vidéo se fige, répondez.</p>}
      </header>
      {lesson.quiz ? (
        <QuizPlayer
          key={lesson.id}
          lessonId={lesson.id}
          items={lesson.quiz}
          level={lesson.title}
          overlayOpen={options.overlayOpen}
          next={options.next}
          sounds={options.sounds}
          setSounds={options.setSounds}
          voice={options.voice}
          setVoice={options.setVoice}
        />
      ) : lesson.scene ? (
        <ScenePlayer key={lesson.scene.id} scene={lesson.scene} title={lesson.title} options={options} />
      ) : (
        <ComingSoon mod={mod} lesson={lesson} />
      )}
    </div>
  )
}

const COUNTDOWN = 5

function ScenePlayer({ scene, title, options }: { scene: Scene; title: string; options: PlayerOptions }) {
  const { overlayOpen, autoNext, setAutoNext, autoStart, next, sounds, setSounds, voice, setVoice } = options
  // La timeline attend la fin de la phrase avant de changer d'étape
  const holdRef = useRef<(() => boolean) | null>(null)
  const rateRef = useRef<((i: number) => number) | null>(null)
  const jumpRef = useRef<((t: number) => void) | null>(null)
  const tl = useTimeline(scene, holdRef, rateRef, jumpRef)
  const [countdown, setCountdown] = useState<number | null>(null)

  /*
   * Annonce : à l'arrivée sur la scène, la voix lit le titre et le résumé,
   * image figée sur les positions de départ, puis la scène démarre.
   * Espace, → ou Lecture la passent. Sans voix (ou si le navigateur refuse
   * de jouer le son), on revient au comportement habituel.
   */
  const [intro, setIntro] = useState(voice)
  const stopIntro = useRef<(() => void) | null>(null)
  const skipIntro = () => {
    stopIntro.current?.()
    stopIntro.current = null
    setIntro(false)
  }
  useEffect(() => {
    if (!voice) {
      if (autoStart) tl.play()
      return
    }
    stopIntro.current = playClip(`${scene.id}/intro`, (played) => {
      stopIntro.current = null
      setIntro(false)
      if (played || autoStart) tl.play()
    })
    return () => stopIntro.current?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Lecture lancée à la main, ou voix coupée : l'annonce s'arrête
  useEffect(() => {
    if (intro && (tl.playing || !voice)) skipIntro()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro, tl.playing, voice])

  // Fin de scène : compte à rebours vers la scène suivante
  useEffect(() => {
    if (tl.ended && autoNext && next) setCountdown(COUNTDOWN)
    else setCountdown(null)
  }, [tl.ended, autoNext, next])

  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) {
      next?.go()
      return
    }
    const id = setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000)
    return () => clearTimeout(id)
  }, [countdown, next])

  const [selected, setSelected] = useState<string | null>(null)
  const [showTrails, setShowTrails] = useState(true)
  const [showNotation, setShowNotation] = useState(true)
  const step = scene.steps[tl.stepIndex]
  const narration = useNarration(scene, step, tl.playing, voice, tl.time)
  holdRef.current = narration.speaking
  rateRef.current = narration.fitRate
  jumpRef.current = (t) => {
    if (intro) skipIntro()
    narration.onJump(t)
  }
  const voiceSynced = voice && narration.status !== 'missing' && narration.status !== 'off'
  useSceneSounds(scene, tl.time, tl.playing, sounds)
  // Petit son quand on sélectionne un joueur
  useEffect(() => {
    if (selected && sounds) sfx.focus()
  }, [selected, sounds])

  useEffect(() => {
    const off = scene.actors.filter((a) => a.team === 'off')
    const def = scene.actors.filter((a) => a.team === 'def')
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof Element && e.target.closest('input, textarea')) return
      const digit = /^Digit([1-5])$/.exec(e.code)
      if (digit) {
        const a = (e.shiftKey ? def : off)[Number(digit[1]) - 1]
        if (a) setSelected((s) => (s === a.id ? null : a.id))
        return
      }
      const map: Record<string, () => void> = {
        ' ': tl.toggle,
        ArrowLeft: tl.prevStep,
        ArrowRight: intro ? tl.play : tl.nextStep,
        ',': () => tl.frame(-1),
        '.': () => tl.frame(1),
        r: tl.restart,
        s: tl.cycleRate,
        g: () => tl.setGuided(!tl.guided),
        t: () => setShowTrails((v) => !v),
        n: () => setShowNotation((v) => !v),
        m: () => setVoice(!voice),
        b: () => setSounds(!sounds),
        a: () => setAutoNext(!autoNext),
        Escape: () => (countdown !== null ? setCountdown(null) : setSelected(null)),
      }
      const fn = map[e.key.length === 1 ? e.key.toLowerCase() : e.key]
      if (fn) {
        e.preventDefault()
        fn()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [scene, tl, overlayOpen, autoNext, setAutoNext, countdown, sounds, setSounds, voice, setVoice, intro])

  return (
    <div className={`player ${kitClass(scene)}`}>
      <div className="player-main">
        <div className={`player-stage ${scene.view === 'full' || scene.custom || scene.statline ? 'player-stage-tall' : ''}`}>
          {/* HUD, au-dessus du terrain */}
          <div className="hidden items-start justify-between font-mono text-[11px] text-faint lg:flex">
            <div>
              <div>{scene.kicker}</div>
            </div>
            <div className="text-right">
              <div className="text-[22px] leading-none tracking-normal text-bone tabular">{timecode(tl.time)}</div>
              <div className="mt-1 text-[11px]">/ {timecode(scene.duration)}</div>
            </div>
          </div>
          <div className="min-h-0 flex-1 py-1 lg:min-h-[220px] lg:py-2">
            <Stage
              scene={scene}
              time={tl.time}
              step={step}
              selected={selected}
              onSelect={setSelected}
              showTrails={showTrails}
              showNotation={showNotation}
            />
          </div>
          {scene.stats && (
            <div className="hidden pb-2 lg:block">
              <BoxScore scene={scene} stats={scene.stats} time={tl.time} />
            </div>
          )}
          {/* Légende, sous le terrain */}
          {!scene.statline && !scene.custom && (
            <div className="hidden justify-center lg:flex">
              <NotationLegend mode={scene.rig ? 'move' : 'court'} />
            </div>
          )}
          {intro && <IntroCard title={title} summary={scene.summary} onSkip={tl.play} />}
          <RefCallBadge call={activeCall(scene, tl.time)} />
          <div className="absolute right-2 top-2 z-10 lg:right-6 lg:top-16 font-mono text-faint">
            <RuleCounters scene={scene} time={tl.time} />
          </div>
          {tl.ended && <EndCard next={next} countdown={countdown} onCancel={() => setCountdown(null)} onReplay={tl.play} />}
        </div>
        <Transport
          scene={scene}
          tl={tl}
          showTrails={showTrails}
          showNotation={showNotation}
          narration={narration}
          onToggleTrails={() => setShowTrails((v) => !v)}
          onToggleNotation={() => setShowNotation((v) => !v)}
          onToggleNarration={() => setVoice(!voice)}
          autoNext={autoNext}
          onToggleAutoNext={() => setAutoNext(!autoNext)}
          sounds={sounds}
          onToggleSounds={() => setSounds(!sounds)}
        />
      </div>
      <ContextPanel scene={scene} step={step} stepIndex={tl.stepIndex} selected={selected} onSelect={setSelected} call={activeCall(scene, tl.time)} readProgress={voiceSynced ? narration.progress : undefined}>
        {/* Petit écran : ce qui ne tient pas sous le terrain passe dans le panneau */}
        {scene.stats && (
          <div className="border-b border-line p-3 lg:hidden">
            <BoxScore scene={scene} stats={scene.stats} time={tl.time} />
          </div>
        )}
      </ContextPanel>
    </div>
  )
}

function EndCard({
  next,
  countdown,
  onCancel,
  onReplay,
}: {
  next: PlayerOptions['next']
  countdown: number | null
  onCancel: () => void
  onReplay: () => void
}) {
  // Carte discrète dans le coin : la scène reste visible derrière
  return (
    <div className="absolute bottom-2 right-2 z-10 lg:bottom-18 lg:right-6">
      <div className="rise w-44 overflow-hidden rounded border border-line-strong bg-panel shadow-md shadow-black/10">
        <div className="px-2.5 pb-2 pt-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-faint">
            <span>{next ? (countdown !== null ? `Ensuite · ${countdown} s` : 'Ensuite') : 'Scène terminée'}</span>
            {countdown !== null && (
              <button onClick={onCancel} title="Rester sur cette scène (Échap)" aria-label="Rester sur cette scène" className="px-0.5 text-[12px] leading-none hover:text-bone">
                ×
              </button>
            )}
          </div>
          {next && <div className="mt-0.5 truncate font-display text-[14px] font-semibold uppercase leading-tight">{next.title}</div>}
          <div className="mt-1.5 flex gap-1">
            {next && (
              <button onClick={next.go} className="rounded-sm bg-bone px-2 py-0.5 text-[11px] font-semibold text-bg max-lg:px-3 max-lg:py-2 max-lg:text-[13px] transition-opacity hover:opacity-90">
                Lire
              </button>
            )}
            <button onClick={onReplay} className="rounded-sm border border-line-strong px-2 py-0.5 text-[11px] text-bone max-lg:px-3 max-lg:py-2 max-lg:text-[13px] transition-colors hover:bg-raised">
              Rejouer
            </button>
          </div>
        </div>
        {countdown !== null && (
          <div className="h-0.5 bg-line">
            <div key={next?.title} className="h-full bg-accent" style={{ animation: `drain ${COUNTDOWN}s linear forwards` }} />
          </div>
        )}
      </div>
    </div>
  )
}

function ComingSoon({ mod, lesson }: { mod: Module; lesson: Lesson }) {
  return (
    <div className="player">
      <div className="player-stage">
        <svg viewBox="-3 -3 56 53" className="h-full w-full opacity-40">
          <Court />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="rise max-w-sm rounded-lg border border-line-strong bg-panel p-6 text-center">
            <div className="font-mono text-[11px] text-accent">Leçon en préparation</div>
            <p className="mt-2 font-display text-[22px] font-semibold uppercase">{lesson.title}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-dim">
              Elle utilisera le même lecteur que le pick and roll : terrain animé, étapes, notation, et le rôle de chaque joueur.
            </p>
          </div>
        </div>
      </div>
      <aside className="player-side scroll-thin px-6 py-6">
        <div className="font-mono text-[11px] text-faint">Module {mod.n}</div>
        <p className="mt-2 text-[14px] leading-relaxed text-dim">{mod.pitch}</p>
        <ol className="mt-5 divide-y divide-line border-y border-line">
          {mod.lessons.map((l, i) => (
            <li key={l.id} className={`flex items-center gap-3 py-2.5 text-[13px] ${l.id === lesson.id ? 'text-bone' : 'text-faint'}`}>
              <span className="font-mono text-[11px] tabular">{String(i + 1).padStart(2, '0')}</span>
              {l.title}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  )
}

/** Carton d'annonce : titre et résumé, pendant que la voix les lit. */
function IntroCard({ title, summary, onSkip }: { title: string; summary: string; onSkip: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 lg:inset-x-6 lg:bottom-14 flex justify-center">
      <div className="rise pointer-events-auto max-w-[560px] rounded-md border border-line-strong bg-panel px-4 py-3 shadow-sm lg:px-5 lg:py-4 shadow-black/10">
        <div className="font-mono text-[12px] text-faint">Annonce</div>
        <h2 className="mt-1 font-display text-[22px] font-semibold uppercase leading-none lg:text-[28px]">{title}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-dim">{summary}</p>
        <button onClick={onSkip} className="mt-3 flex items-center gap-2 text-[12px] max-lg:mt-1 max-lg:py-2 max-lg:text-[13px] text-faint transition-colors hover:text-bone">
          Passer l'annonce
          <kbd className="rounded-sm border border-line px-1 font-mono text-[11px] leading-4">Espace</kbd>
        </button>
      </div>
    </div>
  )
}
