import type { QuizItem, Scene } from '../engine/types'
import { pickAndRoll } from './scenes/pickAndRoll'
import { pickAndPop } from './scenes/pickAndPop'
import { courtMap } from './scenes/courtMap'
import { level1, level2, level3 } from './quiz'
import { boxBasics, defStats, percentages, doubles } from './scenes/statsScenes'
import { badPass, steal, outOfBounds, shotClockViolation } from './scenes/turnovers'
import { travel, doubleDribble, charge, shootingFoul, goaltending } from './scenes/moves/rules'
import { quarters, clocks, freeThrows, zonesCompare } from './scenes/rulesScenes'
import { giveAndGo, backdoor, fastBreak, isolation, offBall, spacing, doubleTeam, mismatch } from './scenes/tactics'
import { manToMan, zoneDefense, rotations, pnrCoverage, fullCourtPress, transitionDefense } from './scenes/defense'
import { substitutions } from './scenes/substitutions'
import { regularSeason, playIn, playoffs } from './scenes/season'
import { crossover } from './scenes/moves/crossover'
import { betweenLegs, behindBack, spinMove } from './scenes/moves/dribbles'
import { eurostep, stepBack, fadeaway } from './scenes/moves/footwork'
import { layup, dunk, alleyOop, hookShot } from './scenes/moves/finishes'
import { pgScene, sgScene, sfScene, pfScene, cScene } from './scenes/positions'

export interface Lesson {
  id: string
  title: string
  scene?: Scene
  /** Module 09 : série de questions sur des séquences. */
  quiz?: QuizItem[]
}

/** Une leçon est jouable si elle a une scène ou un quiz. */
export const playable = (l: Lesson) => !!(l.scene || l.quiz)

export interface Module {
  id: string
  n: string
  title: string
  en: string
  pitch: string
  lessons: Lesson[]
}

const L = (id: string, title: string, scene?: Scene): Lesson => ({ id, title, scene })
const Q = (id: string, title: string, quiz: QuizItem[]): Lesson => ({ id, title, quiz })

export const MODULES: Module[] = [
  {
    id: 'terrain',
    n: '01',
    title: 'Le terrain et les postes',
    en: 'Court & positions',
    pitch: 'Où joue chacun, ce qu’il fait, et pourquoi les cinq se complètent.',
    lessons: [
      L('court', 'Lire le terrain', courtMap),
      L('pg', 'Meneur · Point Guard', pgScene),
      L('sg', 'Arrière · Shooting Guard', sgScene),
      L('sf', 'Ailier · Small Forward', sfScene),
      L('pf', 'Ailier fort · Power Forward', pfScene),
      L('c', 'Pivot · Center', cScene),
    ],
  },
  {
    id: 'gestes',
    n: '02',
    title: 'Les gestes techniques',
    en: 'Moves',
    pitch: 'Décomposer au ralenti les dribbles et les tirs qui font lever une salle.',
    lessons: [
      L('crossover', 'Crossover', crossover),
      L('btl', 'Between the legs', betweenLegs),
      L('btb', 'Behind the back', behindBack),
      L('spin', 'Spin move', spinMove),
      L('eurostep', 'Eurostep', eurostep),
      L('stepback', 'Step-back', stepBack),
      L('fadeaway', 'Fadeaway', fadeaway),
      L('layup', 'Layup', layup),
      L('dunk', 'Dunk', dunk),
      L('alleyoop', 'Alley-oop', alleyOop),
      L('hook', 'Hook shot', hookShot),
    ],
  },
  {
    id: 'tactique',
    n: '03',
    title: 'Actions collectives',
    en: 'Team plays',
    pitch: 'Les combinaisons à deux, trois ou cinq qui structurent chaque possession.',
    lessons: [
      L('pick-and-roll', 'Pick and roll', pickAndRoll),
      L('pick-and-pop', 'Pick and pop', pickAndPop),
      L('give-and-go', 'Give and go', giveAndGo),
      L('fast-break', 'Fast break', fastBreak),
      L('isolation', 'Isolation', isolation),
      L('off-ball', 'Off-ball movement', offBall),
      L('spacing', 'Spacing', spacing),
      L('double-team', 'Double team', doubleTeam),
      L('backdoor', 'Backdoor cut', backdoor),
      L('mismatch', 'Switch et mismatch', mismatch),
    ],
  },
  {
    id: 'defense',
    n: '04',
    title: 'Défendre',
    en: 'Team defense',
    pitch: 'Individuelle, zone, aide, pressing : comment cinq joueurs ferment le panier.',
    lessons: [
      L('man-to-man', 'Défense individuelle', manToMan),
      L('zone', 'Défense de zone', zoneDefense),
      L('rotations', 'Aide et rotations', rotations),
      L('pnr-defense', 'Défendre le pick and roll', pnrCoverage),
      L('press', 'Pressing tout terrain', fullCourtPress),
      L('transition-defense', 'Repli défensif', transitionDefense),
    ],
  },
  {
    id: 'pertes',
    n: '05',
    title: 'Pertes de balle et fautes',
    en: 'Turnovers & fouls',
    pitch: 'Ce que siffle l’arbitre, en une scène, et ce que ça coûte.',
    lessons: [
      L('bad-pass', 'Mauvaise passe', badPass),
      L('steal', 'Interception', steal),
      L('travel', 'Marcher · Traveling', travel),
      L('double-dribble', 'Reprise de dribble', doubleDribble),
      L('off-foul', 'Faute offensive', charge),
      L('shot-clock', 'Violation des 24 secondes', shotClockViolation),
      L('oob', 'Sortie de balle', outOfBounds),
      L('fouls', 'Fautes défensives et sanctions', shootingFoul),
    ],
  },
  {
    id: 'stats',
    n: '06',
    title: 'Les statistiques',
    en: 'Box score',
    pitch: 'Lire une feuille de match : chaque chiffre relié à l’action qui l’a produit.',
    lessons: [
      L('box', 'Points, rebonds, passes', boxBasics),
      L('def-stats', 'Interceptions, contres, pertes', defStats),
      L('pct', 'Pourcentages de réussite', percentages),
      L('doubles', 'Double-double… quintuple-double', doubles),
    ],
  },
  {
    id: 'regles',
    n: '07',
    title: 'Les règles',
    en: 'Rules · NBA vs FIBA',
    pitch: 'Le temps, les zones, les lancers francs, les changements. Et les différences NBA / FIBA.',
    lessons: [
      L('quarters', 'Quarts-temps et prolongations', quarters),
      L('clocks', '24 s, 8 s, 5 s, 3 s', clocks),
      L('ft', 'Lancers francs', freeThrows),
      L('zones', 'Les zones du terrain', zonesCompare),
      L('violations', 'Violations', goaltending),
      L('subs', 'Les changements', substitutions),
    ],
  },
  {
    id: 'saison',
    n: '08',
    title: 'La saison',
    en: 'Season & playoffs',
    pitch: 'Le classement, le play-in et les play-offs : comment on devient champion.',
    lessons: [
      L('regular-season', 'Saison régulière et classement', regularSeason),
      L('play-in', 'Le play-in', playIn),
      L('playoffs', 'Les play-offs', playoffs),
    ],
  },
  {
    id: 'analyste',
    n: '09',
    title: 'Lire un match',
    en: 'Film room',
    pitch: 'Des séquences de match à décrypter, de plus en plus subtiles.',
    lessons: [
      Q('lvl1', 'Niveau 1 · Repérer', level1),
      Q('lvl2', 'Niveau 2 · Expliquer', level2),
      Q('lvl3', 'Niveau 3 · Anticiper', level3),
    ],
  },
]

export function findLesson(moduleId: string, lessonId: string) {
  const mod = MODULES.find((m) => m.id === moduleId)!
  const lesson = mod.lessons.find((l) => l.id === lessonId) ?? mod.lessons[0]
  return { mod, lesson }
}

/** Prochaine leçon jouable (avec une scène) après celle-ci, dans l'ordre du parcours. */
export function nextPlayable(moduleId: string, lessonId: string) {
  const flat = MODULES.flatMap((mod) => mod.lessons.map((lesson) => ({ mod, lesson })))
  const i = flat.findIndex((x) => x.mod.id === moduleId && x.lesson.id === lessonId)
  return flat.slice(i + 1).find((x) => playable(x.lesson)) ?? null
}
