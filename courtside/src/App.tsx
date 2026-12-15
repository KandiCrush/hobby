import { useEffect, useMemo, useState } from 'react'
import { findLesson, nextPlayable } from './content/modules'
import { Rail, type Route } from './ui/Rail'
import { ShortcutsOverlay } from './ui/Overlays'
import { GlossaryProvider } from './ui/RichText'
import { HomeView } from './views/HomeView'
import { LessonView } from './views/LessonView'

/* Route ⇄ hash (#/tactique/pick-and-roll), pour pouvoir recharger ou partager un lien */
function parseHash(): Route {
  const [, moduleId, lessonId] = location.hash.split('/')
  return moduleId ? { view: 'lesson', moduleId, lessonId: lessonId ?? '' } : { view: 'home' }
}

export type Theme = 'light' | 'dark'

/** Préférence persistante dans le navigateur. */
function usePref<T extends string | boolean>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    const raw = localStorage.getItem(`courtside.${key}`)
    return raw === null ? initial : (JSON.parse(raw) as T)
  })
  useEffect(() => localStorage.setItem(`courtside.${key}`, JSON.stringify(v)), [key, v])
  return [v, setV] as const
}

export default function App() {
  const [route, setRoute] = useState<Route>(parseHash)
  const [help, setHelp] = useState(false)
  const [theme, setTheme] = usePref<Theme>('theme', 'light')
  const [autoNext, setAutoNext] = usePref<boolean>('autoNext', true)
  const [sounds, setSounds] = usePref<boolean>('sounds', true)
  const [voice, setVoice] = usePref<boolean>('voice', true)
  const [autoStart, setAutoStart] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?') setHelp((h) => !h)
      if (e.key === 'Escape') setHelp(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (r: Route, auto = false) => {
    setAutoStart(auto)
    location.hash = r.view === 'home' ? '' : `/${r.moduleId}/${r.lessonId}`
  }

  const resolved = route.view === 'lesson' ? findLesson(route.moduleId, route.lessonId) : null
  const current: Route = resolved ? { view: 'lesson', moduleId: resolved.mod.id, lessonId: resolved.lesson.id } : { view: 'home' }

  const modId = resolved?.mod.id
  const lessonId = resolved?.lesson.id
  const next = useMemo(() => {
    const n = modId && lessonId ? nextPlayable(modId, lessonId) : null
    return n
      ? { title: n.lesson.title, go: () => go({ view: 'lesson', moduleId: n.mod.id, lessonId: n.lesson.id }, true) }
      : null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modId, lessonId])

  return (
    <GlossaryProvider>
      <div className={`grid h-full overflow-hidden ${resolved ? 'grid-cols-[256px_minmax(0,1fr)]' : 'grid-cols-1'}`}>
        {resolved && <Rail
          route={current}
          go={go}
          onShortcuts={() => setHelp(true)}
          theme={theme}
          onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        />}
        <main className="min-h-0 min-w-0">
          {resolved ? (
            <LessonView
              key={resolved.lesson.id}
              mod={resolved.mod}
              lesson={resolved.lesson}
              options={{ overlayOpen: help, autoNext, setAutoNext, autoStart, next, sounds, setSounds, voice, setVoice }}
            />
          ) : (
            <HomeView
              go={go}
              onShortcuts={() => setHelp(true)}
              theme={theme}
              onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            />
          )}
        </main>
      </div>
      {help && <ShortcutsOverlay onClose={() => setHelp(false)} />}
    </GlossaryProvider>
  )
}
