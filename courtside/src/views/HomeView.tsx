import { MODULES, playable } from '../content/modules'
import { pickAndRoll } from '../content/scenes/pickAndRoll'
import { Stage } from '../court/Stage'
import { Icon } from '../ui/Icon'
import { Logo, ThemeSwitch, type Route } from '../ui/Rail'
import { kitClass } from '../engine/kits'

interface Props {
  go: (r: Route) => void
  onShortcuts: () => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

export function HomeView({ go, onShortcuts, theme, onToggleTheme }: Props) {
  const preview = pickAndRoll.steps[3]
  return (
    <div className="scroll-thin h-full overflow-y-auto">
      <div className="grid min-h-full lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <section className="flex flex-col justify-between px-5 pb-8 pt-6 sm:px-8 lg:px-12 lg:pb-10 lg:pt-14">
          <div>
            <div className="flex items-center gap-2">
              <Logo />
              <span className="font-display text-[22px] font-semibold uppercase">Courtside</span>
            </div>
            <div className="mt-8 font-mono lg:mt-12 text-[12px] text-faint">Apprendre à lire le basket</div>
            <h1 className="rise mt-4 font-display text-[clamp(42px,12vw,80px)] lg:text-[clamp(52px,6.2vw,96px)] font-semibold uppercase leading-[0.86]">
              Regardez un match.
              <br />
              <span className="text-dim">Comprenez chaque action.</span>
            </h1>
            <p className="mt-6 max-w-[520px] text-[16px] leading-relaxed text-dim">
              Chaque notion est jouée sur un vrai terrain, au ralenti, étape par étape. Vous voyez où va chaque joueur, et surtout
              pourquoi. Aucun vocabulaire n'est supposé connu : survolez ou touchez un terme souligné pour sa définition.
            </p>
            <button
              onClick={() => go({ view: 'lesson', moduleId: 'terrain', lessonId: MODULES[0].lessons[0].id })}
              className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded bg-bone py-2 pl-6 pr-5 text-left text-[14px] font-medium text-bg transition-opacity hover:opacity-90"
            >
              Commencer par le terrain et les postes
              <span className="transition-transform group-hover:translate-x-0.5">
                <Icon name="arrow" size={16} />
              </span>
            </button>
          </div>

          <ol className="mt-10 border-t border-line lg:mt-14">
            {MODULES.map((m) => {
              const ready = m.lessons.filter(playable).length
              return (
                <li key={m.id}>
                  <button
                    onClick={() => go({ view: 'lesson', moduleId: m.id, lessonId: m.lessons.find(playable)?.id ?? m.lessons[0].id })}
                    className="group grid w-full grid-cols-[24px_minmax(0,1fr)_auto] items-baseline gap-3 lg:grid-cols-[44px_minmax(0,1fr)_auto] lg:gap-4 border-b border-line py-4 text-left transition-colors hover:bg-raised/40"
                  >
                    <span className="font-mono text-[12px] tabular text-faint group-hover:text-accent">{m.n}</span>
                    <span className="min-w-0">
                      <span className="block font-display text-[22px] font-semibold uppercase leading-tight">{m.title}</span>
                      <span className="block text-[13px] text-faint lg:truncate">{m.pitch}</span>
                    </span>
                    <span className="pr-2 font-mono text-[12px] tabular text-faint">
                      {ready < m.lessons.length ? `${ready} / ${m.lessons.length} leçons` : `${m.lessons.length} leçons`}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="relative border-line bg-panel/60 max-lg:border-t lg:border-l">
          <div className="sticky top-0 flex flex-col px-5 pb-8 pt-8 sm:px-8 lg:pb-10 lg:pt-14">
            <div className="flex items-baseline justify-between font-mono text-[11px] text-faint">
              <span>Aperçu · {pickAndRoll.title}</span>
              <span>Étape 04 / 06</span>
            </div>
            <div className={`mt-4 aspect-[50/47] max-h-[calc(100vh-240px)] ${kitClass(pickAndRoll)}`}>
              <Stage
                scene={pickAndRoll}
                time={7.7}
                step={preview}
                selected={null}
                onSelect={() => {}}
                showTrails
                showNotation
              />
            </div>
            <p className="mt-4 max-w-[440px] text-[13px] leading-relaxed text-faint">
              Un seul langage visuel dans toute l'application : jetons pleins pour l'attaque, cerclés pour la défense, ballon en orange, et la
              notation des tableaux de coach (course, dribble, passe, écran), qu'on retrouve ensuite dans les analyses NBA.
            </p>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
              <button onClick={onShortcuts} className="keyboard-only flex items-center gap-2 text-[12px] text-faint transition-colors hover:text-bone">
                <Icon name="keyboard" size={16} />
                Raccourcis
                <kbd className="rounded-sm border border-line px-1 font-mono text-[11px] leading-4">?</kbd>
              </button>
              <ThemeSwitch dark={theme === 'dark'} onToggle={onToggleTheme} />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
