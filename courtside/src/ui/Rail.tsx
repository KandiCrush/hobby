import { useEffect, useState } from 'react'
import { MODULES, playable, type Module } from '../content/modules'
import { Icon } from './Icon'

export type Route = { view: 'home' } | { view: 'lesson'; moduleId: string; lessonId: string }

interface Props {
  route: Route
  /** Petit écran : le menu est un tiroir, ouvert par la barre du haut. */
  drawer: boolean
  open: boolean
  onClose: () => void
  go: (r: Route) => void
  onShortcuts: () => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

export function Rail({ route, drawer, open: shown, onClose, go, onShortcuts, theme, onToggleTheme }: Props) {
  const activeModule = route.view === 'lesson' ? route.moduleId : null
  // Dans le tiroir, toucher un module le déplie sans quitter la leçon en cours
  const [unfolded, setUnfolded] = useState(activeModule)
  useEffect(() => setUnfolded(activeModule), [activeModule, shown])
  const openModule = drawer ? unfolded : activeModule
  return (
    <>
    {drawer && shown && <div className="fixed inset-0 z-30 bg-black/40" onClick={onClose} />}
    <nav
      aria-label="Leçons"
      className={`flex min-h-0 flex-col border-r border-line bg-panel ${drawer ? `fixed inset-y-0 left-0 z-40 w-[300px] max-w-[86vw] transition-[transform,visibility] duration-200 ${shown ? '' : 'invisible -translate-x-full'}` : 'h-full'}`}
    >
      <button onClick={() => go({ view: 'home' })} className="flex shrink-0 items-center gap-2 px-5 pb-6 pt-5 text-left">
        <Logo />
        <span className="font-display text-[22px] font-semibold uppercase">Courtside</span>
      </button>

      {/* Seule la liste défile : le logo et le pied restent en place */}
      <ol className="scroll-thin min-h-0 flex-1 overflow-y-auto px-2.5 pb-3">
        {MODULES.map((m) => {
          const open = m.id === openModule
          return (
            <li key={m.id} className="mb-1">
              <button
                aria-expanded={open}
                onClick={() => (drawer ? setUnfolded(open ? null : m.id) : go({ view: 'lesson', moduleId: m.id, lessonId: m.lessons[0].id }))}
                className={`group flex w-full items-baseline gap-3 rounded px-3 py-2 text-left transition-colors ${open ? 'bg-raised' : 'hover:bg-raised/60'}`}
              >
                <span className={`font-mono text-[11px] tabular ${open ? 'text-accent' : 'text-faint'}`}>{m.n}</span>
                <span className="min-w-0">
                  <span className={`block text-[14px] font-medium ${open ? 'text-bone' : 'text-dim group-hover:text-bone'}`}>{m.title}</span>
                  <span className="block font-mono text-[11px] text-faint">{m.en}</span>
                </span>
              </button>
              {open && (
                <ul className="mb-2 ml-6 mt-1 border-l border-line">
                  {m.lessons.map((l) => {
                    const cur = route.view === 'lesson' && route.lessonId === l.id
                    return (
                      <li key={l.id}>
                        <button
                          onClick={() => go({ view: 'lesson', moduleId: m.id, lessonId: l.id })}
                          className={`relative flex h-8 w-full items-center gap-2 max-xl:h-11 max-xl:text-[14px] pl-4 pr-2 text-left text-[13px] transition-colors ${cur ? 'text-bone' : 'text-faint hover:text-dim'}`}
                        >
                          {cur && <span className="absolute -left-px inset-y-1 w-px bg-accent" />}
                          <span className="flex-1 truncate">{l.title}</span>
                          {!playable(l) && <span className="font-mono text-[11px] text-faint">bientôt</span>}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </li>
          )
        })}
      </ol>

      <div className="flex shrink-0 items-center justify-between border-t border-line px-5 py-3">
        <button onClick={onShortcuts} className="keyboard-only flex items-center gap-2 text-[12px] text-faint transition-colors hover:text-bone">
          <Icon name="keyboard" size={16} />
          Raccourcis
          <kbd className="rounded-sm border border-line px-1 font-mono text-[11px] leading-4">?</kbd>
        </button>
        <ThemeSwitch dark={theme === 'dark'} onToggle={onToggleTheme} />
      </div>
    </nav>
    </>
  )
}

/** Petit écran : barre du haut avec le menu et le titre de la leçon. */
export function TopBar({ mod, title, open, onMenu }: { mod: Module; title: string; open: boolean; onMenu: () => void }) {
  return (
    <header className="flex h-12 items-center gap-1 border-b border-line bg-panel pr-4">
      <button onClick={onMenu} aria-label="Ouvrir le menu" aria-expanded={open} className="grid h-12 w-12 shrink-0 place-items-center text-bone">
        <Icon name="menu" size={22} />
      </button>
      <div className="min-w-0">
        <div className="truncate font-mono text-[11px] leading-tight text-faint">
          <span className="text-accent">{mod.n}</span> · {mod.title}
        </div>
        <h1 className="truncate font-display text-[20px] font-semibold uppercase leading-tight">{title}</h1>
      </div>
    </header>
  )
}

/** Interrupteur soleil / lune : la pastille glisse sous le thème actif. */
export function ThemeSwitch({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={dark}
      aria-label="Thème sombre"
      title={dark ? 'Passer au thème clair' : 'Passer au thème sombre'}
      onClick={onToggle}
      className="relative flex h-7 w-14 items-center rounded-full border border-line-strong bg-raised p-0.5 transition-colors hover:border-faint"
    >
      <span
        className="absolute top-0.5 h-[22px] w-6 rounded-full border border-line-strong bg-panel transition-transform duration-200"
        style={{ transform: `translateX(${dark ? 26 : 0}px)` }}
      />
      <span className={`relative z-10 grid w-[26px] place-items-center transition-colors ${dark ? 'text-faint' : 'text-bone'}`}>
        <Icon name="sun" size={14} />
      </span>
      <span className={`relative z-10 grid w-[26px] place-items-center transition-colors ${dark ? 'text-bone' : 'text-faint'}`}>
        <Icon name="moon" size={14} />
      </span>
    </button>
  )
}

export function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="10.5" fill="var(--ball)" />
      <path d="M1.5 12h21M12 1.5v21M4.6 4.6c3.6 3.6 3.6 11.2 0 14.8M19.4 4.6c-3.6 3.6-3.6 11.2 0 14.8" fill="none" stroke="#0a0b0a" strokeWidth="1.2" />
    </svg>
  )
}
