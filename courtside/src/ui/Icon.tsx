const PATHS = {
  play: 'M7 4.5v15l12-7.5z',
  pause: 'M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z',
  restart: 'M5 5v14M19 5 9 12l10 7z',
  prev: 'M6 5v14M18 5 8 12l10 7z',
  next: 'M18 5v14M6 5l10 7-10 7z',
  frameBack: 'M15 6l-6 6 6 6',
  frameFwd: 'M9 6l6 6-6 6',
  sound: 'M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  mute: 'M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 9.5l5 5M21 9.5l-5 5',
  keyboard: 'M3 7h18v10H3zM6.5 10h1M10 10h1M13.5 10h1M17 10h.5M7.5 14h9',
  menu: 'M4 7h16M4 12h16M4 17h16',
  options: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
}

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 18, filled }: { name: IconName; size?: number; filled?: boolean }) {
  const solid = filled ?? ['play', 'pause', 'restart', 'prev', 'next'].includes(name)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d={PATHS[name]}
        fill={solid ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={solid ? 0 : 1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {solid && (name === 'restart' || name === 'prev' || name === 'next') && (
        <path d={name === 'next' ? 'M18 5v14' : 'M6 5v14'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  )
}
