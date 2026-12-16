import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { lookup, type Term } from '../content/glossary'
import type { ReadPos } from '../audio/narration'

/* ------------------------------------------------------------------ */
/* Infobulle globale du glossaire (position fixe : jamais rognée)      */
/* ------------------------------------------------------------------ */

type Tip = { term: Term; rect: DOMRect } | null
const TipCtx = createContext<(t: Tip) => void>(() => {})

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<Tip>(null)
  // Au doigt, rien ne « quitte » le mot : toucher ailleurs ou faire défiler ferme l'infobulle
  useEffect(() => {
    if (!tip) return
    const close = () => setTip(null)
    window.addEventListener('pointerdown', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [tip])
  return (
    <TipCtx.Provider value={setTip}>
      {children}
      {tip && <Tooltip tip={tip} />}
    </TipCtx.Provider>
  )
}

function Tooltip({ tip }: { tip: NonNullable<Tip> }) {
  const W = Math.min(300, window.innerWidth - 24)
  const left = Math.min(window.innerWidth - W - 12, Math.max(12, tip.rect.left + tip.rect.width / 2 - W / 2))
  const below = tip.rect.top < 260
  const style = below ? { top: tip.rect.bottom + 10 } : { bottom: window.innerHeight - tip.rect.top + 10 }
  return (
    <div
      role="tooltip"
      className="rise pointer-events-none fixed z-50 rounded-md border border-line-strong bg-raised p-4 shadow-sm shadow-black/10"
      style={{ left, width: W, ...style }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-[22px] font-semibold uppercase">{tip.term.label}</span>
        {tip.term.en && <span className="font-mono text-[11px] text-faint">{tip.term.en}</span>}
      </div>
      <p className="mt-1.5 text-[13px] leading-relaxed text-dim">{tip.term.def}</p>
      {tip.term.foot && (
        <p className="mt-2.5 border-t border-line pt-2.5 text-[12px] leading-relaxed text-dim">
          <span className="mr-1.5 font-mono text-[11px] text-accent">Foot</span>
          {tip.term.foot}
        </p>
      )}
    </div>
  )
}

function TermRef({ text, id }: { text: string; id: string }) {
  const setTip = useContext(TipCtx)
  const term = lookup(id)
  // Le texte change à chaque étape : ne pas laisser une infobulle orpheline
  useEffect(() => () => setTip(null), [setTip])
  if (!term) return <>{text}</>
  const show = (e: React.SyntheticEvent<HTMLElement>) => setTip({ term, rect: e.currentTarget.getBoundingClientRect() })
  return (
    <span
      className="term"
      tabIndex={0}
      onMouseEnter={show}
      onFocus={show}
      onClick={show}
      onMouseLeave={() => setTip(null)}
      onBlur={() => setTip(null)}
    >
      {text}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Texte enrichi : [[terme]], [[texte|clé]], *italique*                */
/* ------------------------------------------------------------------ */

export function RichText({ text, reveal }: { text: string; reveal?: ReadPos | null }) {
  const parts = text.split(/(\[\[[^\]]+\]\]|\*[^*]+\*)/g)
  if (reveal !== undefined && reveal !== null) return <ReadAlongText parts={parts} reveal={reveal} />
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('[[')) {
          const [shown, key] = p.slice(2, -2).split('|')
          return <TermRef key={i} text={shown} id={key ?? shown} />
        }
        if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>
        return p
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Suivi de lecture : les mots s'allument au rythme de la voix          */
/* ------------------------------------------------------------------ */

/** Découpage en phrases : identique à scripts/align-narration.py. */
const SENTENCE = /[^.!?…]+(?:[.!?…]+[»"]?|$)\s*/g

/**
 * Nombre de caractères du texte affiché déjà prononcés.
 * Avec les repères de phrases (silences mesurés dans l'audio), chaque phrase
 * s'allume pendant qu'elle est dite et le texte attend pendant les pauses ;
 * à l'intérieur d'une phrase, les mots avancent au prorata de leur longueur.
 * Sans repères : répartition sur toute la durée de la piste.
 */
function spokenChars(shown: string, pos: ReadPos): number {
  const total = shown.length || 1
  const spans: [number, number][] = []
  for (const m of shown.matchAll(SENTENCE)) if (m[0].trim()) spans.push([m.index!, m.index! + m[0].length])
  const s = pos.sents
  if (!s || s.length !== spans.length) return (pos.t / pos.d) * total
  let cut = 0
  for (let k = 0; k < s.length; k++) {
    const [a, b] = s[k]
    if (pos.t >= b) cut = spans[k][1]
    else {
      if (pos.t > a) cut = spans[k][0] + ((pos.t - a) / (b - a)) * (spans[k][1] - spans[k][0])
      break
    }
  }
  return cut
}

function ReadAlongText({ parts, reveal }: { parts: string[]; reveal: ReadPos }) {
  const shown = parts.map((p) => (p.startsWith('[[') ? p.slice(2, -2).split('|')[0] : p.startsWith('*') && p.endsWith('*') && p.length > 2 ? p.slice(1, -1) : p))
  const cutoff = spokenChars(shown.join(''), reveal)
  let pos = 0
  const cls = (start: number) => (start < cutoff ? 'ra ra-read' : 'ra')
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('[[')) {
          const [label, key] = p.slice(2, -2).split('|')
          const start = pos
          pos += label.length
          return (
            <span key={i} className={cls(start)}>
              <TermRef text={label} id={key ?? label} />
            </span>
          )
        }
        const isEm = p.startsWith('*') && p.endsWith('*') && p.length > 2
        const body = isEm ? p.slice(1, -1) : p
        const words = body.split(/(\s+)/).map((w, j) => {
          const start = pos
          pos += w.length
          return /^\s+$/.test(w) || !w ? w : (
            <span key={j} className={cls(start)}>
              {w}
            </span>
          )
        })
        return isEm ? <em key={i}>{words}</em> : <span key={i}>{words}</span>
      })}
    </>
  )
}
