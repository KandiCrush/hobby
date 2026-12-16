/** Légende de la notation tactique : on l'apprend en la voyant. */
export function NotationLegend({ mode = 'court' }: { mode?: 'court' | 'move' }) {
  const moveItems: { label: string; mark: React.ReactNode }[] = [
    { label: 'Attaquant', mark: <path d="M12 1v10" stroke="var(--off)" strokeWidth="4" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 0.6px var(--ink-annot))' }} /> },
    { label: 'Défenseur', mark: <path d="M12 1v10" stroke="var(--def)" strokeWidth="4" strokeLinecap="round" /> },
    { label: 'Ballon', mark: <circle cx="12" cy="6" r="3.4" fill="var(--ball)" /> },
    { label: 'Trajet du ballon', mark: <path d="M2 9 Q12 -2 22 9" stroke="var(--ball)" strokeWidth="1.2" strokeDasharray="1 1.8" fill="none" /> },
    { label: 'Appui', mark: <ellipse cx="12" cy="6" rx="6" ry="2.6" fill="var(--ink-annot)" opacity="0.25" /> },
  ]
  const courtItems: { label: string; mark: React.ReactNode }[] = [
    { label: 'Attaque', mark: <circle cx="12" cy="6" r="4.6" fill="var(--off)" stroke="var(--off-stroke)" strokeWidth="0.8" /> },
    { label: 'Défense', mark: <circle cx="12" cy="6" r="4.3" fill="var(--def-fill)" stroke="var(--def)" strokeWidth="1.4" /> },
    { label: 'Ballon', mark: <circle cx="12" cy="6" r="3.4" fill="var(--ball)" /> },
    { label: 'Course', mark: <path d="M2 6h18" stroke="var(--ink-annot)" strokeWidth="1.4" markerEnd="url(#lg-arrow)" /> },
    {
      label: 'Dribble',
      mark: <path d="M2 6l2-2.5 2.5 5 2.5-5 2.5 5 2.5-5 2 2.5H20" stroke="var(--ink-annot)" strokeWidth="1.2" fill="none" markerEnd="url(#lg-arrow)" />,
    },
    { label: 'Passe', mark: <path d="M2 6h18" stroke="var(--ball)" strokeWidth="1.4" strokeDasharray="3 2.5" markerEnd="url(#lg-arrow-o)" /> },
    {
      label: 'Écran',
      mark: (
        <>
          <path d="M2 6h15" stroke="var(--ink-annot)" strokeWidth="1.4" />
          <path d="M18 1.5v9" stroke="var(--ink-annot)" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ),
    },
  ]
  const items = mode === 'move' ? moveItems : courtItems
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-3 py-1">
      <svg width="0" height="0" className="absolute">
        <defs>
          <marker id="lg-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-annot)" />
          </marker>
          <marker id="lg-arrow-o" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--ball)" />
          </marker>
        </defs>
      </svg>
      {items.map((it) => (
        <span key={it.label} className="flex items-center gap-1.5">
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
            {it.mark}
          </svg>
          <span className="font-mono text-[11px] text-faint">{it.label}</span>
        </span>
      ))}
    </div>
  )
}

const SHORTCUTS: [string, string][] = [
  ['Espace', 'Lecture / pause'],
  ['← →', 'Étape précédente / suivante'],
  [', .', 'Image par image'],
  ['R', 'Revenir au début'],
  ['S', 'Changer la vitesse (¼ · ½ · 1)'],
  ['A', 'Enchaîner la scène suivante'],
  ['G', 'Mode guidé : pause à chaque étape'],
  ['T', 'Afficher les trajectoires'],
  ['N', 'Afficher la notation tactique'],
  ['B', 'Bruitages (ballon, filet, sifflet, public)'],
  ['M', 'Narration audio (voix)'],
  ['1 – 5', 'Suivre un attaquant (PG, SG, SF, PF, C)'],
  ['⇧ 1 – 5', 'Suivre un défenseur (x1 – x5)'],
  ['Échap', 'Désélectionner · fermer'],
  ['?', 'Cette aide'],
]

export function ShortcutsOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/40" onClick={onClose}>
      <div className="rise max-h-[92dvh] w-[440px] max-w-[94vw] overflow-y-auto rounded-lg border border-line-strong bg-panel p-6 shadow-md shadow-black/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-[22px] font-semibold uppercase">Raccourcis</h2>
          <button onClick={onClose} className="font-mono text-[11px] text-faint hover:text-bone">
            ÉCHAP
          </button>
        </div>
        <dl className="mt-4 divide-y divide-line">
          {SHORTCUTS.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2">
              <dt className="text-[13px] text-dim">{v}</dt>
              <dd>
                <kbd className="rounded border border-line-strong bg-raised px-2 py-0.5 font-mono text-[11px] text-bone">{k}</kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
