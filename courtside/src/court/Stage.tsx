import { useMemo } from 'react'
import { Court, type CourtZone } from './Court'
import { MoveStage } from './MoveStage'
import { StatLineStage } from './StatLineStage'
import { GameClockStage } from './GameClockStage'
import { PlayInStage, PlayoffsStage, StandingsStage } from './SeasonStage'
import { actorMap, ballAt, positionAt, sampleTrack, toPath } from '../engine/interpolate'
import { useMedia } from '../ui/useMedia'
import type { Annotation, Scene, Step, Vec } from '../engine/types'

interface Props {
  scene: Scene
  time: number
  step: Step
  selected: string | null
  onSelect: (id: string | null) => void
  showTrails: boolean
  showNotation: boolean
  highlight?: CourtZone[]
}

/** Durée de tracé d'une annotation, et décalage entre deux annotations (temps de scène). */
const DRAW_TIME = 0.7
const DRAW_GAP = 0.3

export function Stage(props: Props) {
  if (props.scene.rig) return <MoveStage {...props} rig={props.scene.rig} />
  const { scene, time, step } = props
  const table =
    scene.custom === 'game-clock' ? <GameClockStage time={time} step={step} />
    : scene.custom === 'standings' ? <StandingsStage time={time} step={step} />
    : scene.custom === 'play-in' ? <PlayInStage time={time} step={step} />
    : scene.custom === 'playoffs' ? <PlayoffsStage time={time} step={step} />
    : scene.statline ? <StatLineStage def={scene.statline} time={time} step={step} />
    : null
  // Écran très bas (téléphone en paysage) : le tableau garde sa taille et défile
  if (table)
    return (
      <div className="scroll-thin h-full overflow-y-auto">
        <div className="h-full min-h-[285px]">{table}</div>
      </div>
    )
  return <CourtStage {...props} />
}

function CourtStage({ scene, time, step, selected, onSelect, showTrails, showNotation, highlight }: Props) {
  const actors = useMemo(() => actorMap(scene), [scene])
  const ball = ballAt(scene, actors, time)
  const focus = step.focus ?? []
  // Petit écran : le terrain entier serait illisible, la vue suit le ballon
  const follow = useMedia('(max-width: 1023px)') && scene.view === 'full'

  return (
    <svg
      viewBox={follow ? `-2 ${cameraTop(scene, actors, time)} 54 ${CAMERA}` : scene.view === 'full' ? '-2 -2 54 98' : scene.view === 'bench' ? '-2 -2 64 59' : scene.view === 'deep' ? '-2 -2 54 56' : '-2 -2 54 46'}
      className="h-full w-full select-none"
      role="img"
      aria-label={`${scene.title} — ${step.title}`}
      onClick={() => onSelect(null)}
    >
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-annot)" />
        </marker>
        <marker id="arrow-pass" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--ball)" />
        </marker>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
      </defs>

      <Court full={scene.view === 'full'} highlight={[...(highlight ?? []), ...(step.highlight ?? [])]} />

      {scene.view === 'bench' && <Bench />}

      {/* Carte des tirs : rond = réussi, croix = raté */}
      {scene.marks
        ?.filter((m) => time >= m.t)
        .map((m, i) =>
          m.made ? (
            <circle key={i} cx={m.at[0]} cy={m.at[1]} r={0.8} fill="none" stroke="var(--ink-annot)" strokeWidth={0.28} />
          ) : (
            <path
              key={i}
              d={`M${m.at[0] - 0.7} ${m.at[1] - 0.7} l1.4 1.4 M${m.at[0] + 0.7} ${m.at[1] - 0.7} l-1.4 1.4`}
              stroke="var(--term)"
              strokeWidth={0.28}
              strokeLinecap="round"
            />
          ),
        )}

      {/* Traces : chemin parcouru depuis le début de la scène */}
      {showTrails && (
        <g fill="none" strokeLinecap="round">
          {scene.actors.map((a) => {
            const pts = sampleTrack(a.track, 0, time, Math.max(2, Math.round(time * 12)))
            const dim = isDim(a.id, focus, selected)
            return (
              <path
                key={a.id}
                d={toPath(pts)}
                stroke={a.team === 'off' ? 'var(--off-trail)' : 'var(--def)'}
                strokeWidth="0.14"
                strokeDasharray="0.25 0.45"
                opacity={dim ? 0.12 : 0.45}
              />
            )
          })}
        </g>
      )}

      {/* Trajectoire complète du joueur sélectionné (passé + futur) */}
      {selected && actors[selected] && (
        <path
          d={toPath(sampleTrack(actors[selected].track, 0, scene.duration, 160))}
          fill="none"
          stroke="var(--select)"
          strokeWidth="0.12"
          opacity="0.5"
        />
      )}

      {/* Notation tactique de l'étape courante */}
      {showNotation && (
        <g key={step.id}>
          {/* Les annotations se dessinent l'une après l'autre, comme au tableau */}
          {step.annotations?.map((an, i) => (
            <AnnotationMark key={i} an={an} reveal={c01((time - step.t0 - i * DRAW_GAP) / DRAW_TIME)} />
          ))}
        </g>
      )}

      {/* Joueurs (défense dessous, attaque dessus) */}
      {[...scene.actors]
        .sort((a, b) => (a.team === b.team ? 0 : a.team === 'def' ? -1 : 1))
        .map((a) => {
          const [x, y] = positionAt(a.track, time)
          const dim = isDim(a.id, focus, selected)
          const isSel = selected === a.id
          const hasBall = ball?.holder === a.id
          return (
            <g
              key={a.id}
              transform={`translate(${x} ${y})`}
              opacity={dim ? 0.32 : 1}
              className="cursor-pointer transition-opacity duration-300"
              onClick={(e) => {
                e.stopPropagation()
                onSelect(isSel ? null : a.id)
              }}
            >
              <circle r="2.4" fill="transparent" />
              {isSel && <circle r="2.05" fill="none" stroke="var(--select)" strokeWidth="0.14" />}
              {hasBall && <circle r="1.8" fill="none" stroke="var(--ball)" strokeWidth="0.16" />}
              {a.team === 'off' ? (
                <>
                  <circle r="1.32" fill="var(--off)" stroke="var(--off-stroke)" strokeWidth="0.1" />
                  <text className="token-label" fill="var(--off-ink)" dy="0.42">
                    {a.label}
                  </text>
                </>
              ) : (
                <>
                  <circle r="1.25" fill="var(--def-fill)" stroke="var(--def)" strokeWidth="0.26" />
                  <text className="token-label" fill="var(--def)" dy="0.42">
                    {a.label}
                  </text>
                </>
              )}
            </g>
          )
        })}

      {/* Ballon : ombre au sol + ballon surélevé selon sa hauteur */}
      {ball && (
        <g pointerEvents="none">
          <ellipse cx={ball.p[0]} cy={ball.p[1]} rx={0.5} ry={0.32} fill="var(--shadow)" opacity={1 - ball.h * 0.35} filter="url(#soft)" />
          <circle cx={ball.p[0]} cy={ball.p[1] - ball.h * 1.6} r={0.52 + ball.h * 0.18} fill="var(--ball)" />
          <path
            d={`M${ball.p[0] - 0.5} ${ball.p[1] - ball.h * 1.6} h1 M${ball.p[0]} ${ball.p[1] - ball.h * 1.6 - 0.5} v1`}
            stroke="#00000055"
            strokeWidth="0.07"
          />
        </g>
      )}
    </svg>
  )
}

/** Hauteur de terrain visible (pieds) quand la vue suit le ballon. */
const CAMERA = 58

/** Haut du cadre : position du ballon, lissée sur 2 s pour un mouvement sans à-coups. */
function cameraTop(scene: Scene, actors: ReturnType<typeof actorMap>, time: number) {
  let y = 0
  for (let k = -10; k <= 10; k++) y += ballAt(scene, actors, Math.min(scene.duration, Math.max(0, time + k / 10)))?.p[1] ?? 47
  return Math.min(96 - CAMERA, Math.max(-2, y / 21 - CAMERA / 2)).toFixed(2)
}

/** Table de marque et bancs, le long de la ligne de touche droite. */
function Bench() {
  return (
    <g>
      <rect x="53" y="-3" width="10" height="60" fill="var(--court-apron)" />
      <rect x="54.4" y="39" width="3" height="9" rx="0.3" fill="var(--panel)" />
      <text transform="translate(56.2 43.5) rotate(90)" className="annot-label" fill="var(--ink)">
        table
      </text>
      {[26, 50].map((y) => (
        <rect key={y} x="59.2" y={y} width="1.4" height={y === 26 ? 11 : 6} rx="0.3" fill="var(--panel)" opacity="0.7" />
      ))}
    </g>
  )
}

function isDim(id: string, focus: string[], selected: string | null) {
  if (selected) return selected !== id
  return focus.length > 0 && !focus.includes(id)
}

/* ------------------------------------------------------------------ */
/* Notation « dessinée à la main » : chaque trait se trace progressivement */
/* et chaque texte s'écrit lettre par lettre. r = avancement (0 → 1).      */
/* ------------------------------------------------------------------ */

const c01 = (v: number) => Math.min(1, Math.max(0, v))
const along = (a: Vec, b: Vec, r: number): Vec => [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]

/** Début d'une ligne brisée, jusqu'à la fraction r de sa longueur totale. */
function partial(pts: Vec[], r: number): Vec[] {
  if (r >= 1) return pts
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  let left = seg.reduce((a, l) => a + l, 0) * c01(r)
  const out: Vec[] = [pts[0]]
  for (let i = 0; i < seg.length; i++) {
    if (left >= seg[i]) {
      out.push(pts[i + 1])
      left -= seg[i]
    } else {
      out.push(along(pts[i], pts[i + 1], seg[i] ? left / seg[i] : 0))
      break
    }
  }
  return out
}

/** Contour d'ellipse tracé jusqu'à la fraction r du tour. */
function arc(cx: number, cy: number, rx: number, ry: number, r: number): string {
  const n = Math.max(2, Math.round(64 * c01(r)))
  const pts: Vec[] = Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 64) * Math.PI * 2
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })
  return toPath(pts)
}

/** Texte qui s'écrit lettre par lettre. */
function typed(text: string, r: number) {
  return text.slice(0, Math.ceil(text.length * c01(r)))
}

function AnnotationMark({ an, reveal: r }: { an: Annotation; reveal: number }) {
  if (r <= 0) return null
  const ink = 'var(--ink-annot)'
  switch (an.kind) {
    case 'cut': {
      const done = r >= 1
      return (
        <g>
          <path d={toPath(partial(an.path, r))} fill="none" stroke={ink} strokeWidth="0.2" strokeLinecap="round" markerEnd={done && an.end !== 'screen' ? 'url(#arrow)' : undefined} />
          {an.end === 'screen' && done && <AnnotationMark an={{ kind: 'screen', at: an.path[an.path.length - 1], angle: an.screenAngle ?? 90 }} reveal={1} />}
        </g>
      )
    }
    case 'dribble':
      return (
        <path
          d={toPath(partial(zigzagPts(an.path), r))}
          fill="none"
          stroke={ink}
          strokeWidth="0.18"
          strokeLinejoin="round"
          markerEnd={r >= 1 ? 'url(#arrow)' : undefined}
        />
      )
    case 'pass': {
      const end = along(an.from, an.to, r)
      return <line x1={an.from[0]} y1={an.from[1]} x2={end[0]} y2={end[1]} stroke="var(--ball)" strokeWidth="0.18" strokeDasharray="0.6 0.45" markerEnd="url(#arrow-pass)" />
    }
    case 'screen': {
      const a = (an.angle * Math.PI) / 180
      const half = 1.5 * c01(r * 1.5)
      const dx = Math.cos(a) * half
      const dy = Math.sin(a) * half
      return <line x1={an.at[0] - dx} y1={an.at[1] - dy} x2={an.at[0] + dx} y2={an.at[1] + dy} stroke={ink} strokeWidth="0.42" strokeLinecap="round" />
    }
    case 'zone':
      return (
        <g>
          <circle cx={an.center[0]} cy={an.center[1]} r={an.r} fill="var(--zone)" opacity={c01(r * 1.4 - 0.4)} />
          <path d={arc(an.center[0], an.center[1], an.r, an.r, r * 1.3)} fill="none" stroke={ink} strokeWidth="0.1" strokeDasharray="0.4 0.4" />
          {an.label && (
            <text x={an.center[0]} y={an.labelPos === 'top' ? an.center[1] - an.r - 0.7 : an.center[1] + an.r + 1.4} className="annot-label" fill={ink}>
              {typed(an.label, r * 2 - 0.8)}
            </text>
          )}
        </g>
      )
    case 'area':
      return (
        <g>
          <ellipse
            cx={an.center[0]}
            cy={an.center[1]}
            rx={an.rx}
            ry={an.ry}
            fill={an.team === 'def' ? 'color-mix(in oklab, var(--def) 12%, transparent)' : 'color-mix(in oklab, var(--off-trail) 14%, transparent)'}
            opacity={c01(r * 1.4 - 0.4)}
          />
          <path
            d={arc(an.center[0], an.center[1], an.rx, an.ry, r * 1.3)}
            fill="none"
            stroke={an.team === 'def' ? 'var(--def)' : 'var(--off-trail)'}
            strokeWidth="0.12"
            strokeDasharray="0.5 0.4"
          />
          {an.label && (
            <text x={an.center[0]} y={an.center[1] - an.ry - 0.6} className="annot-label" fill={ink}>
              {typed(an.label, r * 2 - 0.8)}
            </text>
          )}
        </g>
      )
    case 'dimension': {
      const [x1, y1] = an.from
      const [x2, y2] = an.to
      const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1)
      const lr = c01(r * 1.5)
      const end = along(an.from, an.to, lr)
      const mx = (x1 + x2) / 2
      const my = (y1 + y2) / 2
      const tick = (x: number, y: number) =>
        vertical ? <line x1={x - 0.6} y1={y} x2={x + 0.6} y2={y} stroke={ink} strokeWidth="0.1" /> : <line x1={x} y1={y - 0.6} x2={x} y2={y + 0.6} stroke={ink} strokeWidth="0.1" />
      const label = typed(an.label, r * 2.2 - 1.1)
      return (
        <g>
          {tick(x1, y1)}
          <line x1={x1} y1={y1} x2={end[0]} y2={end[1]} stroke={ink} strokeWidth="0.12" markerStart="url(#arrow)" markerEnd={lr >= 1 ? 'url(#arrow)' : undefined} />
          {lr >= 1 && tick(x2, y2)}
          {label && (
            <g transform={vertical ? `rotate(-90 ${mx} ${my})` : undefined}>
              <rect x={mx - 4.2} y={my - 0.75} width={8.4} height={1.5} rx={0.3} fill="var(--panel)" opacity={0.92} />
              <text x={mx} y={my + 0.33} className="annot-label" fill={ink} style={{ fontWeight: 700 }}>
                {label}
              </text>
            </g>
          )}
        </g>
      )
    }
    case 'barrier': {
      const end = along(an.from, an.to, c01(r * 1.4))
      return (
        <g>
          <line x1={an.from[0]} y1={an.from[1]} x2={end[0]} y2={end[1]} stroke="var(--term)" strokeWidth="0.45" strokeDasharray="1.2 0.6" strokeLinecap="round" />
          {an.label && (
            <text x={(an.from[0] + an.to[0]) / 2 + 9} y={(an.from[1] + an.to[1]) / 2 - 1} className="annot-label" fill="var(--term)" style={{ fontWeight: 700 }}>
              {typed(an.label, r * 2 - 1)}
            </text>
          )}
        </g>
      )
    }
    case 'forbidden': {
      const end = an.path[an.path.length - 1]
      return (
        <g>
          <path d={toPath(partial(an.path, r))} fill="none" stroke="var(--term)" strokeWidth="0.22" strokeDasharray="0.6 0.4" />
          {r >= 1 && (
            <path
              d={`M${end[0] - 0.9} ${end[1] - 0.9} l1.8 1.8 M${end[0] + 0.9} ${end[1] - 0.9} l-1.8 1.8`}
              stroke="var(--term)"
              strokeWidth="0.35"
              strokeLinecap="round"
            />
          )}
        </g>
      )
    }
    case 'label':
      return (
        <text
          x={an.at[0]}
          y={an.at[1]}
          className="annot-label"
          fill={an.tone === 'warn' ? 'var(--term)' : ink}
          style={an.tone === 'warn' ? { fontWeight: 700 } : undefined}
        >
          {typed(an.text, r)}
        </text>
      )
  }
}

/** Ligne brisée en zigzag le long d'un chemin : la notation du dribble. */
function zigzagPts(path: Vec[]): Vec[] {
  const out: Vec[] = [path[0]]
  const step = 0.75
  let flip = 1
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = path[i]
    const [bx, by] = path[i + 1]
    const len = Math.hypot(bx - ax, by - ay)
    const nx = -(by - ay) / len
    const ny = (bx - ax) / len
    const isLast = i === path.length - 2
    const n = Math.floor((isLast ? len - 1.6 : len) / step)
    for (let k = 1; k <= n; k++) {
      const u = (k * step) / len
      out.push([ax + (bx - ax) * u + nx * 0.4 * flip, ay + (by - ay) * u + ny * 0.4 * flip])
      flip *= -1
    }
  }
  out.push(path[path.length - 1])
  return out
}
