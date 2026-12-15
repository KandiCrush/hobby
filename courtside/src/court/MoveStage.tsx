import { useMemo } from 'react'
import { ballAt3, bodyAt, depth, poseAt, project, type Body, type Figure, type Rig, type V3 } from '../engine/rig'
import type { Scene, Step } from '../engine/types'

/**
 * Vue gros plan des gestes techniques : silhouettes articulées vues de côté,
 * en légère plongée. Montre les appuis au sol (numérotés), le trajet récent du
 * ballon et, en option, un « fantôme » de la position au début de l'étape.
 */

interface Props {
  scene: Scene
  rig: Rig
  time: number
  step: Step
  selected: string | null
  onSelect: (id: string | null) => void
  showTrails: boolean
  showNotation: boolean
}

const P = (p: V3) => project(p)
const pt = (p: V3) => P(p).map((v) => v.toFixed(3)).join(' ')

type Seg = { a: V3; b: V3; w: number; z: number; fig: Figure; kind: 'limb' | 'torso' }

export function MoveStage({ scene, rig, time, step, selected, onSelect, showTrails, showNotation }: Props) {
  const vb = useMemo(() => viewBox(rig), [rig])
  const focus = step.focus ?? []
  const dim = (id: string) => (selected ? selected !== id : focus.length > 0 && !focus.includes(id))

  const bodies = rig.figures.map((f) => ({ fig: f, body: bodyAt(f.keys, time) }))
  const ball = ballAt3(rig, time)

  // Appuis de l'attaquant (pieds posés au sol dans les keyframes)
  const prints = useMemo(() => footprints(rig), [rig])

  // Chaque silhouette est dessinée d'un bloc (pour l'estomper proprement),
  // de la plus lointaine à la plus proche ; le ballon s'insère selon sa profondeur.
  const drawables: { z: number; el: React.ReactNode }[] = bodies.map(({ fig, body }) => ({
    z: depth(body.hip),
    el: (
      <g key={fig.id} opacity={dim(fig.id) ? 0.28 : 1} style={{ transition: 'opacity 0.3s' }}>
        {segments(fig, body)
          .sort((a, b) => b.z - a.z)
          .map((s, i) => (
            <Limb key={i} seg={s} />
          ))}
        <Head fig={fig} body={body} onSelect={onSelect} selected={selected} />
      </g>
    ),
  }))
  drawables.push({ z: depth(ball) - 0.05, el: <Ball key="ball" p={ball} /> })
  drawables.sort((a, b) => b.z - a.z)

  const ghost = showTrails && time - step.t0 > 0.2 ? rig.figures.find((f) => f.team === 'off') : null

  return (
    <svg viewBox={vb} className="h-full w-full select-none" role="img" aria-label={`${scene.title} — ${step.title}`} onClick={() => onSelect(null)}>
      <Floor rig={rig} />
      {rig.hoop !== undefined && rig.restricted && <RestrictedArc x={rig.hoop} />}
      {rig.hoop !== undefined && <HoopBack x={rig.hoop} />}

      {/* Ombres */}
      {bodies.map(({ fig, body }) => (
        <g key={fig.id} opacity={dim(fig.id) ? 0.4 : 1}>
          <Shadow p={[body.hip[0], 0, body.hip[2]]} rx={1.3} ry={0.5} o={0.16} />
          <Shadow p={[body.footL[0], 0, body.footL[2]]} rx={0.5} ry={0.2} o={0.22 * ground(body.footL)} />
          <Shadow p={[body.footR[0], 0, body.footR[2]]} rx={0.5} ry={0.2} o={0.22 * ground(body.footR)} />
        </g>
      ))}
      <Shadow p={[ball[0], 0, ball[2]]} rx={0.4} ry={0.17} o={0.3 * Math.max(0.2, 1 - ball[1] / 8)} />

      {/* Appuis numérotés */}
      {showNotation &&
        prints
          .filter((p) => p.t <= time + 1e-3)
          .map((p, i) => (
            <g key={i}>
              <ellipse
                cx={P(p.p)[0]}
                cy={P(p.p)[1]}
                rx={0.42}
                ry={0.17}
                fill="var(--ink-annot)"
                opacity={0.16}
              />
              {p.tag && (
                <text x={P(p.p)[0]} y={P(p.p)[1] + 0.95} className="annot-label" fill="var(--term)" style={{ fontSize: 0.55, fontWeight: 700 }}>
                  {p.tag}
                </text>
              )}
            </g>
          ))}

      {/* Fantôme : la pose au début de l'étape */}
      {ghost && (
        <g opacity={0.16} pointerEvents="none">
          {segments(ghost, bodyAt(ghost.keys, step.t0)).map((s, i) => (
            <line key={i} x1={P(s.a)[0]} y1={P(s.a)[1]} x2={P(s.b)[0]} y2={P(s.b)[1]} stroke="var(--ink-annot)" strokeWidth={s.w} strokeLinecap="round" />
          ))}
        </g>
      )}

      {/* Trajet récent du ballon */}
      {showTrails && <BallTrail rig={rig} time={time} />}

      {drawables.map((d) => d.el)}

      {rig.hoop !== undefined && <HoopFront x={rig.hoop} />}

      {showNotation &&
        step.callouts?.map((c, i) => (
          <text key={`${step.id}${i}`} x={P(c.at)[0]} y={P(c.at)[1]} className="annot-label" fill="var(--ink-annot)" style={{ fontSize: 0.42 }}>
            {c.text.slice(0, Math.ceil(c.text.length * Math.min(1, Math.max(0, (time - step.t0 - i * 0.3) / 0.7))))}
          </text>
        ))}
    </svg>
  )
}

const ground = (p: V3) => Math.max(0, 1 - p[1] / 3)

function segments(fig: Figure, b: Body): Seg[] {
  const s = (a: V3, c: V3, w: number, kind: Seg['kind'] = 'limb'): Seg => ({ a, b: c, w, z: (depth(a) + depth(c)) / 2, fig, kind })
  return [
    s(b.hipL, b.kneeL, 0.5),
    s(b.kneeL, b.footL, 0.4),
    s(b.hipR, b.kneeR, 0.5),
    s(b.kneeR, b.footR, 0.4),
    s(b.hip, b.neck, 0.95, 'torso'),
    s(b.shL, b.shR, 0.5, 'torso'),
    s(b.hipL, b.hipR, 0.6, 'torso'),
    s(b.shL, b.elL, 0.36),
    s(b.elL, b.handL, 0.3),
    s(b.shR, b.elR, 0.36),
    s(b.elR, b.handR, 0.3),
  ]
}

function colors(fig: Figure) {
  return fig.team === 'off'
    ? { fill: 'var(--off)', line: 'var(--ink-annot)', label: 'var(--off-ink)' }
    : { fill: 'var(--def)', line: 'var(--ink-annot)', label: '#fff' }
}

function Limb({ seg }: { seg: Seg }) {
  const [ax, ay] = P(seg.a)
  const [bx, by] = P(seg.b)
  const c = colors(seg.fig)
  return (
    <g>
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={c.line} strokeWidth={seg.w + 0.16} strokeLinecap="round" />
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={c.fill} strokeWidth={seg.w} strokeLinecap="round" />
    </g>
  )
}

function Head({
  fig,
  body,
  selected,
  onSelect,
}: {
  fig: Figure
  body: Body
  selected: string | null
  onSelect: (id: string | null) => void
}) {
  const c = colors(fig)
  const [hx, hy] = P(body.head)
  const mid: V3 = [(body.hip[0] + body.neck[0]) / 2, (body.hip[1] + body.neck[1]) / 2 + 0.15, (body.hip[2] + body.neck[2]) / 2]
  const [mx, my] = P(mid)
  return (
    <g
      className="cursor-pointer"
      onClick={(e) => {
        e.stopPropagation()
        onSelect(selected === fig.id ? null : fig.id)
      }}
    >
      {selected === fig.id && <circle cx={hx} cy={hy} r={0.75} fill="none" stroke="var(--select)" strokeWidth={0.08} />}
      <circle cx={hx} cy={hy} r={0.42} fill={c.fill} stroke={c.line} strokeWidth={0.08} />
      <text x={mx} y={my} fill={c.label} className="token-label" style={{ fontSize: 0.5 }}>
        {fig.label}
      </text>
    </g>
  )
}

function Ball({ p }: { p: V3 }) {
  const [x, y] = P(p)
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r={0.4} fill="var(--ball)" stroke="#00000040" strokeWidth={0.04} />
      <path d={`M${x - 0.4} ${y} h0.8 M${x} ${y - 0.4} v0.8`} stroke="#00000045" strokeWidth={0.04} />
    </g>
  )
}

function Shadow({ p, rx, ry, o }: { p: V3; rx: number; ry: number; o: number }) {
  const [x, y] = P(p)
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="var(--shadow)" opacity={o * 4} />
}

function BallTrail({ rig, time }: { rig: Rig; time: number }) {
  const n = 16
  const pts = Array.from({ length: n + 1 }, (_, i) => P(ballAt3(rig, Math.max(0, time - 0.7 + (0.7 * i) / n))))
  return (
    <path
      d={pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')}
      fill="none"
      stroke="var(--ball)"
      strokeWidth={0.1}
      strokeDasharray="0.12 0.2"
      strokeLinecap="round"
      opacity={0.75}
    />
  )
}

function Floor({ rig }: { rig: Rig }) {
  const { x0, x1 } = rig.camera
  const a = x0 - 4
  const b = x1 + 4
  const Z = 3.6
  return (
    <g>
      <polygon points={[pt([a, 0, -Z]), pt([b, 0, -Z]), pt([b, 0, Z]), pt([a, 0, Z])].join(' ')} fill="var(--court-floor)" />
      {Array.from({ length: 13 }, (_, i) => -Z + (i * 2 * Z) / 12).map((z) => (
        <line key={z} x1={P([a, 0, z])[0]} y1={P([a, 0, z])[1]} x2={P([b, 0, z])[0]} y2={P([b, 0, z])[1]} stroke="var(--court-plank)" strokeWidth={0.04} />
      ))}
      <line x1={P([a, 0, -Z])[0]} y1={P([a, 0, -Z])[1]} x2={P([b, 0, -Z])[0]} y2={P([b, 0, -Z])[1]} stroke="var(--court-line)" strokeWidth={0.05} opacity={0.4} />
    </g>
  )
}

/** Zone restrictive au sol : demi-cercle de 4 ft (1,22 m) autour du panier, côté terrain. */
function RestrictedArc({ x }: { x: number }) {
  const pts = Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI / 2 + (i / 24) * Math.PI
    return P([x + Math.cos(a) * 4, 0, Math.sin(a) * 4])
  })
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ')
  return (
    <g>
      <path d={d + ' Z'} fill="var(--zone-strong)" />
      <path d={d} fill="none" stroke="var(--court-line)" strokeWidth={0.08} />
    </g>
  )
}

/** Poteau et panneau (derrière les joueurs). */
function HoopBack({ x }: { x: number }) {
  const bx = x + 1.25
  const board = [pt([bx, 9.5, -3]), pt([bx, 13, -3]), pt([bx, 13, 3]), pt([bx, 9.5, 3])].join(' ')
  const sq = [pt([bx, 10, -1]), pt([bx, 11.5, -1]), pt([bx, 11.5, 1]), pt([bx, 10, 1])].join(' ')
  return (
    <g>
      <line x1={P([x + 4.5, 0, 0])[0]} y1={P([x + 4.5, 0, 0])[1]} x2={P([x + 4.5, 11.5, 0])[0]} y2={P([x + 4.5, 11.5, 0])[1]} stroke="var(--court-board)" strokeWidth={0.35} />
      <line x1={P([x + 4.5, 11.5, 0])[0]} y1={P([x + 4.5, 11.5, 0])[1]} x2={P([bx, 11.5, 0])[0]} y2={P([bx, 11.5, 0])[1]} stroke="var(--court-board)" strokeWidth={0.25} />
      <polygon points={board} fill="color-mix(in oklab, var(--panel) 70%, transparent)" stroke="var(--court-board)" strokeWidth={0.1} />
      <polygon points={sq} fill="none" stroke="var(--court-board)" strokeWidth={0.07} />
    </g>
  )
}

/** Cercle et filet (devant les joueurs pour qu'on voie le ballon y entrer). */
function HoopFront({ x }: { x: number }) {
  const ring = (y: number, r: number) =>
    Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2
      return P([x + Math.cos(a) * r, y, Math.sin(a) * r])
    })
  const rim = ring(10, 0.75)
  const low = ring(8.6, 0.5)
  return (
    <g pointerEvents="none">
      {rim.slice(0, 24).map((p, i) => i % 3 === 0 && <line key={i} x1={p[0]} y1={p[1]} x2={low[i][0]} y2={low[i][1]} stroke="var(--court-board)" strokeWidth={0.03} opacity={0.6} />)}
      <path d={rim.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke="var(--court-board)" strokeWidth={0.12} />
    </g>
  )
}

/** Cadre : projection des coins de la boîte visible (sol ±3,6 ft, hauteur `top`). */
function viewBox(rig: Rig) {
  const { x0, x1, top } = rig.camera
  const pts: [number, number][] = []
  for (const x of [x0, x1]) for (const y of [0, top]) for (const z of [-3.6, 3.6]) pts.push(project([x, y, z]))
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const minX = Math.min(...xs) - 0.6
  const minY = Math.min(...ys) - 0.6
  return `${minX} ${minY} ${Math.max(...xs) - minX + 0.6} ${Math.max(...ys) - minY + 0.6}`
}

function footprints(rig: Rig) {
  const out: { t: number; p: V3; tag?: string }[] = []
  for (const f of rig.figures.filter((f) => f.team === 'off')) {
    for (const side of ['L', 'R'] as const) {
      let last: V3 | null = null
      for (const k of f.keys) {
        const p = side === 'L' ? k.fL : k.fR
        const tag = side === 'L' ? k.tagL : k.tagR
        if (p[1] > 0.05) {
          last = null
          continue
        }
        if (last && Math.hypot(last[0] - p[0], last[2] - p[2]) < 0.2) {
          if (tag) out[out.length - 1].tag = tag
          continue
        }
        out.push({ t: k.t, p, tag })
        last = p
      }
    }
  }
  return out
}

export { poseAt }
