import type { Kit } from './kits'
import type { CourtZone } from '../court/Court'
import type { Callout, Rig } from './rig'
import type { StatLineDef, StatsDef } from './stats'

/**
 * Modèle de données d'une scène animée.
 *
 * Toutes les coordonnées sont en PIEDS sur un demi-terrain NBA vu du dessus :
 *   x ∈ [0, 50]  (largeur, ligne de touche gauche → droite)
 *   y ∈ [0, 47]  (ligne de fond → ligne médiane). Le panier est en haut, à (25, 5.25).
 * Les temps sont en secondes.
 */

export type Vec = [number, number]

export interface Keyframe {
  t: number
  p: Vec
}

export type Team = 'off' | 'def'

export interface Actor {
  id: string
  team: Team
  /** Étiquette courte affichée dans le jeton : "PG", "C", "x1"… */
  label: string
  /** Nom lisible : "Meneur", "Défenseur du meneur"… */
  name: string
  track: Keyframe[]
}

/** Le ballon est soit tenu (avec dribble ou non), soit en l'air. */
export type BallSegment =
  | { kind: 'hold'; t0: number; t1: number; actor: string; dribble?: boolean }
  | { kind: 'pass'; t0: number; t1: number; from: string; to: string; lob?: boolean }
  | { kind: 'shot'; t0: number; t1: number; from: string; made?: boolean }
  /** Ballon lancé vers un point (passe ratée, tir hors cible) : il y reste ensuite. */
  | { kind: 'throw'; t0: number; t1: number; from: string; to: Vec; lob?: boolean }
  /** Ballon qui vole d'un point à un autre (ballon dévié qui sort). */
  | { kind: 'fly'; t0: number; t1: number; from: Vec; to: Vec }
  /** Ballon libre (rebond, ballon dévié) : d'un point du terrain vers un joueur. */
  | { kind: 'loose'; t0: number; t1: number; from: Vec; to: string }

/** Notation tactique standard (celle des tableaux de coach). */
export type Annotation =
  | { kind: 'cut'; path: Vec[]; actor?: string; /** 'screen' = la course se termine par un écran (barre en T) */ end?: 'arrow' | 'screen'; screenAngle?: number }
  | { kind: 'dribble'; path: Vec[]; actor?: string }
  | { kind: 'pass'; from: Vec; to: Vec }
  | { kind: 'screen'; at: Vec; angle: number; actor?: string }
  | { kind: 'zone'; center: Vec; r: number; label?: string; labelPos?: 'top' | 'bottom' }
  | { kind: 'label'; at: Vec; text: string; tone?: 'warn' }
  /** Cote de mesure (comme sur un plan) : trait fléché aux deux bouts, avec la longueur. */
  | { kind: 'dimension'; from: Vec; to: Vec; label: string }
  /** Limite à ne pas franchir (règle) : trait rouge épais, avec une étiquette. */
  | { kind: 'barrier'; from: Vec; to: Vec; label?: string }
  /** Trajet interdit : flèche rouge barrée d'une croix à son extrémité. */
  | { kind: 'forbidden'; path: Vec[] }
  /** Territoire habituel d'un joueur (ellipse en pointillés). */
  | { kind: 'area'; center: Vec; rx: number; ry: number; label?: string; team?: Team }

/** Décision d'arbitre (ou constat) affichée sur la scène à partir de l'instant t. */
export interface RefCall {
  t: number
  /** Instant où le bandeau disparaît (par défaut : il reste jusqu'à la fin). */
  until?: number
  kind: 'violation' | 'foul' | 'turnover'
  title: string
  /** Geste de l'arbitre. */
  signal?: string
  /** Ce qui se passe ensuite. */
  outcome: string
  /** Pas de coup de sifflet (ex. interception) : simple constat. */
  silent?: boolean
}

export interface Step {
  id: string
  t0: number
  t1: number
  title: string
  /** Explication principale. Les termes entre [[crochets]] renvoient au glossaire. */
  body: string
  /** Ce que chaque joueur fait ET pourquoi, pendant cette étape. */
  intents?: Record<string, string>
  /** Joueurs à mettre en avant. */
  focus?: string[]
  annotations?: Annotation[]
  /** Étiquettes posées dans la vue gros plan (gestes techniques). */
  callouts?: Callout[]
  /** Tableau de fautes affiché pendant l'étape (pastilles). */
  board?: { label: string; value: number; max: number; mark?: number; note?: string }[]
  /** Zones du terrain à surligner pendant l'étape. */
  highlight?: CourtZone[]
  /** Texte destiné à la narration audio (script ElevenLabs). Par défaut : body. */
  narration?: string
}

export interface Scene {
  id: string
  title: string
  kicker: string
  summary: string
  duration: number
  /** Vue gros plan avec silhouettes (gestes techniques) au lieu du terrain vu du dessus. */
  rig?: Rig
  /** Difficulté technique, de 1 à 5. */
  difficulty?: number
  /** Objectif du geste, en une phrase. */
  goal?: string
  /** Vitesse de lecture au démarrage (les gestes rapides démarrent au ralenti). */
  defaultRate?: number
  /** 'deep' : jusqu'au début du terrain arrière ; 'full' : terrain entier (panier défendu en bas) ; 'bench' : avec table de marque et bancs. */
  view?: 'half' | 'deep' | 'full' | 'bench'
  actors: Actor[]
  ball: BallSegment[]
  steps: Step[]
  /** Tenues des deux équipes (défaut : attaque blanche, défense bleue). */
  kits?: { off: Kit; def: Kit }
  /** Feuille de match qui se remplit pendant la scène. */
  stats?: StatsDef
  /** Vue « ligne de stats » d'un joueur (remplace le terrain). */
  statline?: StatLineDef
  /** Carte des tirs : marques posées sur le terrain (réussi / raté). */
  marks?: { t: number; at: Vec; made: boolean }[]
  /** Compteurs de règles affichés pendant leur intervalle (8 s, 3 s, 5 s…). */
  counters?: { label: string; start: number; t0: number; t1: number; down: boolean; limit?: number }[]
  /** Tableau comparatif NBA / FIBA affiché dans le panneau. */
  compare?: { label: string; nba: string; fiba: string }[]
  /** Autre compétition dans la colonne de droite du tableau (par défaut : FIBA). */
  compareWith?: { name: string; note: string }
  /** Vue spéciale à la place du terrain. */
  custom?: 'game-clock' | 'standings' | 'play-in' | 'playoffs'
  /** Coups de sifflet de la scène. */
  calls?: RefCall[]
  /** Chrono des possessions affiché : valeur `from` à l'instant `startAt`. */
  shotClock?: { from: number; startAt: number; /** Le chrono repart à `to` à l'instant t (ex. 14 après un rebond offensif). */ resets?: { t: number; to: number }[] }
  /** Pont avec le football, pour ancrer le concept. */
  footballBridge?: string
  /** Ce qu'il faut guetter quand on regarde un match. */
  watchFor?: string[]
}

/** Une question du module « Lire un match » : une séquence figée au moment clé. */
export interface QuizItem {
  scene: Scene
  /** Instant où la séquence se fige pour poser la question. */
  pauseAt: number
  prompt: string
  choices: { text: string; correct?: boolean; why: string }[]
  /** Ce qu'il faut retenir, affiché après la réponse. */
  takeaway: string
}
