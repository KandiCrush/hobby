import type { Scene } from '../../engine/types'
import { kf, player } from './helpers'

/*
 * Module 07 — les règles, avec les différences NBA / FIBA.
 */

/* ------------------------------------------------------------------ */
/* Quarts-temps et prolongations                                        */
/* ------------------------------------------------------------------ */
export const quarters: Scene = {
  id: 'rules-quarters',
  kicker: 'Règles · 07.1',
  title: 'Quarts-temps et prolongations',
  summary: "Comment un match est découpé dans le temps, et pourquoi 48 minutes de jeu durent plus de deux heures.",
  duration: 19,
  custom: 'game-clock',
  actors: [],
  ball: [],
  compare: [
    { label: 'Quart-temps', nba: '12 min', fiba: '10 min' },
    { label: 'Temps de jeu', nba: '48 min', fiba: '40 min' },
    { label: 'Mi-temps', nba: '15 min', fiba: '15 min' },
    { label: 'Prolongation', nba: '5 min', fiba: '5 min' },
    { label: 'Temps-morts', nba: '7 par match', fiba: '5 (2 puis 3)' },
  ],
  footballBridge:
    "Deux différences avec le foot : le chrono s'arrête à chaque coup de sifflet (pas de temps additionnel), et il n'y a jamais de match nul : on joue des prolongations jusqu'à ce qu'une équipe gagne.",
  watchFor: [
    "Le chrono de match affiché à la télé est un compte à rebours : 12:00 au début d'un quart-temps NBA, 0:00 à la fin.",
    "Dans les deux dernières minutes, le temps réel s'étire : fautes volontaires, temps-morts, vidéo.",
    "Un panier marqué au buzzer compte si le ballon a quitté la main avant que le chrono atteigne zéro.",
  ],
  steps: [
    {
      id: 'quarters',
      t0: 0,
      t1: 6,
      title: 'Quatre quarts-temps',
      body:
        "Un match se joue en quatre périodes, les quarts-temps. En NBA, chacun dure 12 minutes, soit 48 minutes de jeu. En FIBA (compétitions internationales et championnats européens), 10 minutes, soit 40 minutes.",
    },
    {
      id: 'half',
      t0: 6,
      t1: 9,
      title: 'La mi-temps',
      body:
        "Après le 2e quart-temps, une pause de 15 minutes : la mi-temps. Entre le 1er et le 2e, et entre le 3e et le 4e, il n'y a qu'une courte pause de deux minutes environ.",
    },
    {
      id: 'ot',
      t0: 9,
      t1: 14,
      title: 'Pas de match nul : les prolongations',
      body:
        "En cas d'égalité à la fin du 4e quart-temps, on joue une prolongation de 5 minutes. Encore égalité ? Une autre, et ainsi de suite jusqu'à ce qu'une équipe mène à la fin d'une prolongation.",
    },
    {
      id: 'real',
      t0: 14,
      t1: 19,
      title: 'Le chrono s’arrête',
      body:
        "Le chrono de match s'arrête à chaque coup de sifflet, sur les lancers francs, les temps-morts, les sorties de balle. Résultat : un match NBA de 48 minutes de jeu dure environ 2 h 15. Le temps affiché est donc du temps de jeu effectif.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* 24 s, 8 s, 3 s, 5 s                                                  */
/* ------------------------------------------------------------------ */
export const clocks: Scene = {
  id: 'rules-clocks',
  kicker: 'Règles · 07.2',
  title: '24 s, 8 s, 5 s, 3 s',
  summary: "Les chronos qui obligent l'attaque à avancer : franchir la ligne médiane, ne pas camper sous le panier, ne pas garder le ballon.",
  duration: 25,
  view: 'deep',
  shotClock: { from: 24, startAt: 0, resets: [{ t: 18.6, to: 14 }] },
  counters: [
    { label: '8 s', start: 8, t0: 0, t1: 6.0, down: true },
    { label: '3 s raquette', start: 0, t0: 8.4, t1: 10.9, down: false, limit: 3 },
    { label: '5 s', start: 0, t0: 12.2, t1: 16.4, down: false, limit: 5 },
  ],
  compare: [
    { label: 'Pour tirer', nba: '24 s, 14 après rebond offensif', fiba: '24 s, 14 après rebond offensif' },
    { label: 'Ligne médiane', nba: '8 s', fiba: '8 s' },
    { label: 'Raquette (attaque)', nba: '3 s', fiba: '3 s' },
    { label: 'Raquette (défense)', nba: "3 s sans marquer d'adversaire", fiba: 'Pas de règle' },
    { label: 'Remise en jeu', nba: '5 s', fiba: '5 s' },
    { label: 'Ballon tenu, serré de près', nba: 'Pas de limite générale', fiba: '5 s' },
  ],
  footballBridge:
    "Le football punit rarement le jeu lent. Le basket l'interdit par des chronos : chacun empêche une équipe de « tuer le temps » ou de se protéger en s'installant sous le panier.",
  watchFor: [
    "Un meneur sous pression dans son camp : comptez jusqu'à 8.",
    "Un pivot qui sort brusquement de la raquette sans raison apparente : il évite les 3 secondes.",
    "En NBA, un défenseur posté seul dans la raquette sans marquer personne peut être sanctionné : 3 secondes défensives.",
  ],
  calls: [],
  actors: [
    player('pg', kf([0, 25, 53], [1.5, 30, 51], [3.2, 22, 49.5], [5.0, 27, 48.4], [6.2, 25.5, 45.6], [7.4, 25, 40], [9, 25, 31], [16.4, 25, 31], [25, 25, 31])),
    player('sg', kf([0, 42, 22.5], [25, 42, 22.5])),
    player('sf', kf([0, 8, 23], [25, 8, 23])),
    player('pf', kf([0, 47.4, 3.8], [25, 47.4, 3.8])),
    player('c', kf([0, 31, 20], [7.6, 31, 20], [8.4, 27.4, 12.4], [10.7, 26.6, 11.6], [11.4, 33.8, 8.8], [17.6, 33.8, 8.8], [18.4, 28.8, 7.4], [25, 28.8, 7.4])),
    player('x1', kf([0, 25, 50.4], [1.5, 29.4, 48.6], [3.2, 22.6, 47], [5.0, 26.6, 45.8], [6.2, 25.4, 43.2], [7.4, 25, 37.6], [9, 25, 28.4], [25, 25, 28.4])),
    player('x2', kf([0, 40, 20.6], [25, 40, 20.6])),
    player('x3', kf([0, 10, 21], [12.2, 9.6, 21.6], [25, 9.6, 21.6])),
    player('x4', kf([0, 44.4, 6.4], [25, 44.4, 6.4])),
    player('x5', kf([0, 29.4, 17.6], [7.6, 29.4, 17.6], [8.4, 29.4, 10.4], [11.4, 31.8, 8], [17.6, 31.8, 8], [18.4, 31.2, 9.8], [25, 31.2, 9.8])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 11.6, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 11.6, t1: 12.2, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 12.2, t1: 16.4, actor: 'sf' },
    { kind: 'pass', t0: 16.4, t1: 17.0, from: 'sf', to: 'pg' },
    { kind: 'hold', t0: 17.0, t1: 17.4, actor: 'pg' },
    { kind: 'shot', t0: 17.4, t1: 18.2, from: 'pg', made: false },
    { kind: 'loose', t0: 18.2, t1: 18.6, from: [25, 5.25], to: 'c' },
    { kind: 'hold', t0: 18.6, t1: 25, actor: 'c' },
  ],
  steps: [
    {
      id: 'eight',
      t0: 0,
      t1: 6.2,
      title: '8 secondes pour passer la ligne médiane',
      body:
        "Le meneur part de son [[terrain arrière|terrain-arriere]], pressé par x1. Il a 8 secondes pour franchir la ligne médiane, en NBA comme en FIBA. Une fois passé, il ne pourra plus revenir en arrière avec le ballon.",
      highlight: ['backcourt'],
      focus: ['pg', 'x1'],
      annotations: [{ kind: 'barrier', from: [0, 47], to: [50, 47], label: 'retour interdit ensuite' }],
      intents: {
        pg: 'Il change de direction pour protéger le ballon, sans perdre de vue le chrono.',
        x1: 'Il le presse pour lui faire perdre des secondes.',
      },
    },
    {
      id: 'twentyfour',
      t0: 6.2,
      t1: 8.2,
      title: 'Les 24 secondes continuent',
      body:
        "Le chrono des 24 secondes, lui, tourne depuis la récupération du ballon : les 8 secondes ne s'ajoutent pas, elles sont comprises dedans. Après un rebond offensif où le ballon a touché le cercle, il repart à 14.",
      focus: ['pg'],
      intents: { pg: "Il installe l'attaque avec environ 16 secondes restantes." },
    },
    {
      id: 'three',
      t0: 8.2,
      t1: 11.4,
      title: '3 secondes dans la raquette',
      body:
        "Le pivot entre dans la [[raquette]]. Un attaquant ne peut pas y rester plus de 3 secondes d'affilée : le compteur tourne. Il ressort juste à temps, et le compteur repart à zéro.",
      highlight: ['paint'],
      focus: ['c', 'x5'],
      intents: {
        c: "Il compte dans sa tête et ressort avant la 3e seconde.",
        x5: "En NBA, lui aussi est limité : il ne peut pas rester 3 secondes dans la raquette sans marquer un adversaire.",
      },
    },
    {
      id: 'five',
      t0: 11.4,
      t1: 17.0,
      title: '5 secondes',
      body:
        "L'ailier reçoit, serré de près par x3, et garde le ballon sans dribbler. En FIBA, il a 5 secondes pour passer, tirer ou dribbler. Et dans les deux règlements, une [[remise en jeu|remise-en-jeu]] doit être faite en moins de 5 secondes.",
      focus: ['sf', 'x3'],
      intents: { sf: 'Il cherche une passe et la trouve avant 5 secondes.', x3: 'Il reste à moins d’un mètre : le compteur FIBA tourne.' },
    },
    {
      id: 'fourteen',
      t0: 17.0,
      t1: 21.6,
      title: 'Rebond offensif : retour à 14 secondes',
      body:
        "Le meneur tire : le ballon touche le cercle sans entrer. Le pivot prend le [[rebond]] offensif. Regardez le chrono : il ne repart pas à 24, mais à 14. L'attaque a déjà eu sa chance, elle a un peu moins de temps pour la suivante. Règle identique en NBA et en FIBA.",
      focus: ['pg', 'c', 'x5'],
      annotations: [{ kind: 'label', at: [36.5, 13.4], text: 'chrono → 14', tone: 'warn' }],
      intents: {
        pg: 'Il tire avec environ 6 secondes restantes.',
        c: 'Il passe devant x5 et prend le rebond offensif.',
        x5: "Il n'a pas réussi à le bloquer.",
      },
    },
    {
      id: 'recap',
      t0: 21.6,
      t1: 25,
      title: 'Des chronos pour obliger à jouer',
      body:
        "Chaque violation donne le ballon à l'adversaire. Ces règles ont une même fonction : empêcher une équipe de gagner du temps ou de s'installer sous le panier, et garder un jeu rapide.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Lancers francs                                                       */
/* ------------------------------------------------------------------ */
export const freeThrows: Scene = {
  id: 'rules-ft',
  kicker: 'Règles · 07.3',
  title: 'Lancers francs',
  summary: "Après une faute, un tir sans opposition. Mais tout est réglé : la place de chacun, le moment où l'on peut bouger, le temps pour tirer.",
  duration: 10,
  compare: [
    { label: 'Distance du panneau', nba: '4,57 m', fiba: '4,60 m' },
    { label: 'Temps pour tirer', nba: '10 s', fiba: '5 s' },
    { label: 'Valeur', nba: '1 point', fiba: '1 point' },
    { label: 'Entrer dans la raquette', nba: 'Quand le ballon quitte la main', fiba: 'Quand le ballon quitte la main' },
  ],
  footballBridge:
    "Le penalty du basket, avec deux différences : il y en a une vingtaine par match, et les joueurs alignés le long de la raquette se battent pour le rebond si le tir est raté.",
  watchFor: [
    "Les défenseurs occupent les places les plus proches du panier : ils sont favoris pour le rebond.",
    "Le tireur ne doit pas franchir la ligne avant que le ballon touche le cercle.",
    "Les bons tireurs réussissent plus de 85 % de leurs lancers francs ; certains pivots peinent à dépasser 60 %.",
  ],
  actors: [
    player('sg', kf([0, 25, 20.4], [10, 25, 20.4])),
    player('pg', kf([0, 25, 31], [10, 25, 31])),
    player('sf', kf([0, 40, 26], [10, 40, 26])),
    player('pf', kf([0, 15.8, 10.6], [5.0, 15.8, 10.6], [5.6, 18.8, 8.6], [10, 18.8, 8.6])),
    player('c', kf([0, 34.2, 10.6], [5.0, 34.2, 10.6], [5.6, 31, 8.8], [10, 31, 8.8])),
    player('x1', kf([0, 21, 28], [10, 21, 28])),
    player('x2', kf([0, 30, 27], [10, 30, 27])),
    player('x3', kf([0, 34.2, 13.8], [5.0, 34.2, 13.8], [5.8, 30, 13.4], [10, 30, 13.4])),
    player('x4', kf([0, 15.8, 7.4], [5.0, 15.8, 7.4], [5.6, 19.6, 6.4], [6.4, 21.6, 6.6], [10, 21.6, 6.6])),
    player('x5', kf([0, 34.2, 7.4], [5.0, 34.2, 7.4], [5.6, 30.4, 6.6], [10, 30.4, 6.6])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.4, actor: 'sg', dribble: true },
    { kind: 'shot', t0: 1.4, t1: 2.3, from: 'sg', made: true },
    { kind: 'loose', t0: 2.3, t1: 3.2, from: [25, 5.25], to: 'sg' },
    { kind: 'hold', t0: 3.2, t1: 4.9, actor: 'sg' },
    { kind: 'shot', t0: 4.9, t1: 5.8, from: 'sg', made: false },
    { kind: 'loose', t0: 5.8, t1: 6.5, from: [25, 5.25], to: 'x4' },
    { kind: 'hold', t0: 6.5, t1: 10, actor: 'x4' },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 1.4,
      title: 'Chacun à sa place',
      body:
        "Le tireur se place derrière la ligne de [[lancer franc|lancer-franc]]. Les autres s'alignent le long de la [[raquette]], sur des emplacements marqués : les défenseurs (bleus) prennent les places les plus proches du panier, les attaquants s'intercalent.",
      highlight: ['ft'],
      intents: {
        sg: 'Il fait sa routine : quelques dribbles, une respiration.',
        x5: 'Il occupe la place la plus proche du panier : avantage au rebond.',
        c: "Il est juste derrière lui, prêt à tenter de passer devant.",
      },
    },
    {
      id: 'first',
      t0: 1.4,
      t1: 3.2,
      title: 'Premier lancer : réussi',
      body: "Le ballon rentre : 1 point. Personne ne bouge pendant le premier lancer quand un second suit : le rebond ne compte que sur le dernier.",
      focus: ['sg'],
      intents: { sg: '+1 point.' },
    },
    {
      id: 'second',
      t0: 3.2,
      t1: 5.8,
      title: 'Dernier lancer : tout le monde bouge au lâcher',
      body:
        "Sur le dernier lancer, les joueurs alignés peuvent entrer dans la raquette dès que le ballon quitte la main du tireur. Le tir est raté : c'est la course au [[rebond]].",
      focus: ['c', 'x5', 'pf', 'x4'],
      intents: {
        c: "Il essaie de passer devant x5, qui le [[boxe|boxer]].",
        x5: "Il se retourne et bloque le pivot.",
        x4: 'Il fait la même chose avec l’ailier fort.',
      },
    },
    {
      id: 'rebound',
      t0: 5.8,
      t1: 10,
      title: 'Rebond défensif',
      body:
        "x4 capte le rebond : les places proches du panier ont donné l'avantage à la défense. Rappel : 2 lancers après une [[faute sur tireur|faute-de-tireur]] à 2 points, 3 après une faute sur un tir à 3 points, 1 si le panier a été marqué malgré la faute.",
      focus: ['x4'],
      intents: { x4: 'Rebond défensif.' },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Les zones du terrain : NBA et FIBA                                   */
/* ------------------------------------------------------------------ */
export const zonesCompare: Scene = {
  id: 'rules-zones',
  kicker: 'Règles · 07.4',
  title: 'Les zones du terrain',
  summary: "Le terrain NBA et le terrain FIBA se ressemblent, mais pas tout à fait : la ligne à 3 points n'est pas au même endroit.",
  duration: 16,
  compare: [
    { label: 'Terrain', nba: '28,65 × 15,24 m', fiba: '28 × 15 m' },
    { label: '3 points (axe)', nba: '7,24 m', fiba: '6,75 m' },
    { label: '3 points (corner)', nba: '6,70 m', fiba: '6,60 m' },
    { label: 'Raquette', nba: '4,88 m de large', fiba: '4,90 m de large' },
    { label: 'Zone restrictive', nba: '1,22 m de rayon', fiba: '1,25 m de rayon' },
    { label: 'Hauteur du cercle', nba: '3,05 m', fiba: '3,05 m' },
  ],
  footballBridge:
    "Imaginez une surface de réparation un peu plus petite dans les compétitions européennes : c'est ce qui se passe avec la ligne à 3 points. Les joueurs qui passent de l'une à l'autre doivent s'adapter.",
  watchFor: [
    "En Euroleague ou en équipe de France, la ligne à 3 points est plus proche dans l'axe : on y tire plus facilement de loin.",
    "Dans les corners, la différence n'est que de 10 cm.",
    "Le cercle est à 3,05 m partout dans le monde, depuis l'invention du basket.",
  ],
  actors: [player('sg', kf([0, 25, 30.4], [3.6, 25, 30.4], [4.8, 25, 28.8], [8.4, 25, 28.8], [9.8, 2.6, 3.8], [16, 2.6, 3.8]))],
  ball: [{ kind: 'hold', t0: 0, t1: 16, actor: 'sg' }],
  steps: [
    {
      id: 'nba',
      t0: 0,
      t1: 3.6,
      title: 'La ligne NBA',
      body:
        "Sur ce terrain NBA, la [[ligne à 3 points|ligne-3pts]] est à 7,24 m du panier dans l'axe. L'arrière se place juste derrière.",
      highlight: ['arc3'],
      intents: { sg: 'Derrière la ligne NBA : son tir vaudrait 3 points.' },
    },
    {
      id: 'fiba',
      t0: 3.6,
      t1: 8.4,
      title: 'La ligne FIBA, plus proche',
      body:
        "En pointillés rouges : la ligne FIBA, à 6,75 m. Elle est environ 50 cm plus proche dans l'axe. L'arrière peut avancer d'un pas et son tir vaudrait toujours 3 points en FIBA… mais seulement 2 en NBA.",
      highlight: ['fiba'],
      callouts: [],
      annotations: [{ kind: 'label', at: [25, 26.4], text: 'FIBA : 6,75 m' }],
      intents: { sg: 'Entre les deux lignes : 3 points en FIBA, 2 en NBA.' },
    },
    {
      id: 'corner',
      t0: 8.4,
      t1: 12,
      title: 'Les corners : presque pareil',
      body: "Dans le [[corner]], les deux lignes sont presque confondues : 6,70 m en NBA, 6,60 m en FIBA.",
      highlight: ['fiba', 'corner3'],
      intents: { sg: 'Dans le corner, la différence est minime.' },
    },
    {
      id: 'paint',
      t0: 12,
      t1: 16,
      title: 'Raquette et zone restrictive',
      body:
        "La [[raquette]] est rectangulaire dans les deux règlements, et quasiment de la même largeur. La [[zone restrictive|zone-restrictive]] mesure 1,22 m de rayon en NBA, 1,25 m en FIBA. Le cercle est à 3,05 m de haut partout.",
      highlight: ['fiba', 'paint', 'restricted'],
    },
  ],
}
