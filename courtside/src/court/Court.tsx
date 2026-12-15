/**
 * Demi-terrain NBA aux cotes officielles (en pieds), panier en haut.
 * Largeur 50 ft, profondeur jusqu'à la ligne médiane 47 ft.
 * Ligne à 3 points : 23,75 ft (7,24 m) dans l'axe, 22 ft (6,70 m) dans les corners.
 * Raquette : 16 ft de large (4,88 m), ligne de lancer franc à 15 ft du panneau.
 */

export type CourtZone = 'paint' | 'restricted' | 'corner3' | 'arc3' | 'midrange' | 'backcourt' | 'ft' | 'fiba'

const LINE = 'var(--court-line)'

/**
 * `full` : terrain entier (94 ft). La seconde moitié est la première, retournée :
 * le panier attaqué reste en haut, celui qu'on défend est en bas (y = 88,75).
 */
export function Court({ highlight = [] as CourtZone[], full = false }: { highlight?: CourtZone[]; full?: boolean }) {
  const on = (z: CourtZone) => highlight.includes(z)
  return (
    <g>
      <defs>
        <pattern id="planks" width="50" height="2.2" patternUnits="userSpaceOnUse">
          <rect width="50" height="2.2" fill="var(--court-floor)" />
          <line x1="0" y1="2.2" x2="50" y2="2.2" stroke="var(--court-plank)" strokeWidth="0.05" />
        </pattern>
        <radialGradient id="vignette" cx="50%" cy="20%" r="80%">
          <stop offset="0%" stopColor="var(--vignette-hi)" />
          <stop offset="100%" stopColor="var(--vignette-lo)" />
        </radialGradient>
      </defs>

      {/* Parquet */}
      <rect x="-3" y="-3" width="56" height={full ? 100 : 60} fill="var(--court-apron)" />
      <rect x="0" y="0" width="50" height={full ? 94 : 57} fill="url(#planks)" />
      <rect x="0" y="0" width="50" height={full ? 94 : 57} fill="url(#vignette)" />
      {full && (
        <g transform="translate(0 94) scale(1 -1)">
          <HalfLines />
        </g>
      )}

      <HalfLines />

      {/* Zones pédagogiques (surlignage) */}
      <g className="zones" style={{ transition: 'opacity 0.4s' }}>
        <path
          d="M3 0 L3 14.2 A23.75 23.75 0 0 0 47 14.2 L47 0 Z"
          fill="var(--zone-strong)"
          opacity={on('midrange') ? 1 : 0}
        />
        <path
          d="M0 0 L3 0 L3 14.2 L0 14.2 Z M47 0 L50 0 L50 14.2 L47 14.2 Z"
          fill="var(--zone-strong)"
          opacity={on('corner3') ? 1 : 0}
        />
        <path
          d="M0 14.2 L3 14.2 A23.75 23.75 0 0 0 47 14.2 L50 14.2 L50 47 L0 47 Z"
          fill="var(--zone-strong)"
          opacity={on('arc3') ? 1 : 0}
        />
        <rect x="17" y="0" width="16" height="19" fill="var(--zone-strong)" opacity={on('paint') ? 1 : 0} />
        <path d="M21 4 L21 5.25 A4 4 0 0 0 29 5.25 L29 4 Z" fill="var(--zone-strong)" opacity={on('restricted') ? 1 : 0} />
        <path d="M19 19 A6 6 0 0 0 31 19 Z" fill="var(--zone-strong)" opacity={on('ft') ? 1 : 0} />
        <rect x="0" y="47" width="50" height="10" fill="var(--zone-strong)" opacity={on('backcourt') ? 1 : 0} />
      </g>

      {/*
        Lignes FIBA superposées (pointillés rouges) : ligne à 3 points à 6,75 m
        (6,60 m dans les corners), zone restrictive de 1,25 m. Panier FIBA à 1,575 m
        de la ligne de fond, quasiment au même endroit qu'en NBA.
      */}
      <g fill="none" stroke="var(--term)" strokeWidth="0.2" strokeDasharray="0.7 0.5" opacity={on('fiba') ? 1 : 0} style={{ transition: 'opacity 0.45s' }}>
        <path d="M3.35 0 L3.35 9.9 A22.15 22.15 0 0 0 46.65 9.9 L46.65 0" />
        <path d="M20.9 4 L20.9 5.2 A4.1 4.1 0 0 0 29.1 5.2 L29.1 4" />
      </g>
    </g>
  )
}

/** Lignes d'une moitié de terrain (panier en haut), raquette peinte comprise. */
function HalfLines() {
  return (
    <g>
      <rect x="17" y="0" width="16" height="19" fill="var(--court-paint)" />
      <g fill="none" stroke={LINE} strokeWidth="0.17" strokeLinecap="round">
        {/* Limites */}
        <rect x="0" y="0" width="50" height="47" />
        <line x1="0" y1="47" x2="0" y2="57" />
        <line x1="50" y1="47" x2="50" y2="57" />
        {/* Ligne à 3 points */}
        <path d="M3 0 L3 14.2 A23.75 23.75 0 0 0 47 14.2 L47 0" />
        {/* Raquette */}
        <rect x="17" y="0" width="16" height="19" />
        <line x1="19" y1="0" x2="19" y2="19" opacity="0.5" />
        <line x1="31" y1="0" x2="31" y2="19" opacity="0.5" />
        {/* Cercle de lancer franc */}
        <path d="M19 19 A6 6 0 0 0 31 19" />
        <path d="M19 19 A6 6 0 0 1 31 19" strokeDasharray="0.9 0.9" opacity="0.6" />
        {/* Repères de placement sur la raquette */}
        {[7, 8, 11, 14].map((y) => (
          <g key={y}>
            <line x1="16.3" y1={y} x2="17" y2={y} />
            <line x1="33" y1={y} x2="33.7" y2={y} />
          </g>
        ))}
        {/* Zone restrictive */}
        <path d="M21 4 L21 5.25 A4 4 0 0 0 29 5.25 L29 4" />
        {/* Médiane + rond central */}
        <line x1="0" y1="47" x2="50" y2="47" />
        <path d="M19 47 A6 6 0 0 1 31 47" />
        <path d="M23 47 A2 2 0 0 1 27 47" />
        {/* Prolongement ligne de 28 ft (repère coaching) */}
        <line x1="0" y1="28" x2="3" y2="28" />
        <line x1="47" y1="28" x2="50" y2="28" />
      </g>

      {/* Panneau + cercle */}
      <line x1="22" y1="4" x2="28" y2="4" stroke="var(--court-board)" strokeWidth="0.3" />
      <line x1="25" y1="4" x2="25" y2="4.5" stroke="var(--court-board)" strokeWidth="0.15" />
      <circle cx="25" cy="5.25" r="0.75" fill="none" stroke="var(--court-board)" strokeWidth="0.17" />
    </g>
  )
}
