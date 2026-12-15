import type { BallSegment, Scene, Vec } from '../../engine/types'
import { ev, type StatEvent } from '../../engine/stats'
import { kf, player } from './helpers'

/*
 * Module 06 — les statistiques, reliées aux actions qui les produisent.
 */

/* ------------------------------------------------------------------ */
/* Points, rebonds, passes décisives                                    */
/* ------------------------------------------------------------------ */
export const boxBasics: Scene = {
  id: 'stats-box',
  kicker: 'Statistiques · 06.1',
  title: 'Points, rebonds, passes',
  summary: "Une seule possession, et la feuille de match se remplit sous vos yeux : chaque chiffre naît d'une action précise.",
  duration: 11,
  stats: {
    columns: ['PTS', 'REB', 'AST', 'FG', '3P'],
    events: [
      ev.three(3.0, 'sg', false, "Arrière : tir à 3 points raté. Il compte quand même comme tir tenté : 0 sur 1."),
      ev.one(3.7, 'c', 'OREB', 'Pivot : rebond offensif. Son équipe garde le ballon.'),
      ev.two(7.2, 'sf', true, 'Ailier : panier à 2 points.'),
      ev.one(7.25, 'pg', 'AST', 'Meneur : passe décisive. Sa passe a directement amené le panier.'),
    ],
  },
  footballBridge:
    "Comme au foot, on compte buts et passes décisives. Le basket compte en plus les tirs tentés, les rebonds et bien d'autres choses : une feuille de match NBA décrit presque tout ce qu'a fait chaque joueur.",
  watchFor: [
    "Pendant les retransmissions, la ligne d'un joueur s'affiche souvent ainsi : 24 pts, 8 reb, 6 pd.",
    "« 8 sur 19 aux tirs » : 8 réussis sur 19 tentés. Les tirs ratés comptent autant que les réussis pour juger un joueur.",
    "Un rebond offensif ne rapporte rien directement, mais il offre un nouveau tir à son équipe.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [4.2, 25, 31], [4.8, 23, 30], [9, 23, 30])),
    player('sg', kf([0, 42, 22.5], [11, 42, 22.5])),
    player('sf', kf([0, 8, 23], [4.6, 8, 23], [5.4, 14, 16], [6.2, 20.4, 9.6], [6.6, 22.4, 7.6], [11, 22.4, 7.6])),
    player('pf', kf([0, 2.6, 3.8], [11, 2.6, 3.8])),
    player('c', kf([0, 33.8, 8.8], [2.4, 33.8, 8.8], [3.5, 29.4, 7.8], [11, 29.4, 7.8])),
    player('x1', kf([0, 25, 28.3], [4.8, 23.4, 27.6], [11, 23.4, 27.6])),
    player('x2', kf([0, 40, 20.6], [1.8, 41, 21.6], [11, 41, 21.6])),
    player('x3', kf([0, 10, 21], [4.7, 10, 21], [5.6, 14.6, 14.4], [6.6, 19.4, 9.8], [11, 19.4, 9.8])),
    player('x4', kf([0, 5, 6.4], [11, 5, 6.4])),
    player('x5', kf([0, 31.8, 7.8], [2.6, 31.8, 7.8], [3.5, 31.8, 9.8], [11, 31.8, 9.8])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.0, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 1.0, t1: 1.6, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 1.6, t1: 2.0, actor: 'sg' },
    { kind: 'shot', t0: 2.0, t1: 3.0, from: 'sg', made: false },
    { kind: 'loose', t0: 3.0, t1: 3.7, from: [25, 5.25], to: 'c' },
    { kind: 'hold', t0: 3.7, t1: 4.2, actor: 'c' },
    { kind: 'pass', t0: 4.2, t1: 4.8, from: 'c', to: 'pg' },
    { kind: 'hold', t0: 4.8, t1: 5.8, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 5.8, t1: 6.4, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 6.4, t1: 6.7, actor: 'sf' },
    { kind: 'shot', t0: 6.7, t1: 7.2, from: 'sf', made: true },
  ],
  steps: [
    {
      id: 'shot',
      t0: 0,
      t1: 3.0,
      title: 'Un tir raté compte aussi',
      body:
        "L'[[arrière|arriere]] tire à 3 points et rate. Sur la feuille de match, il est noté « 0 sur 1 » : un tir tenté, aucun réussi. Les statistiques gardent la trace de tout, pas seulement des réussites.",
      focus: ['sg', 'pg'],
      intents: { sg: 'Il tente un tir à 3 points.', pg: "Il lui a passé le ballon, mais le tir est raté : pas de passe décisive." },
    },
    {
      id: 'oreb',
      t0: 3.0,
      t1: 4.2,
      title: 'Le rebond offensif',
      body:
        "Le [[pivot]] récupère le ballon sous le panier. C'est un [[rebond]] offensif : son équipe attaquait déjà, elle garde le ballon. S'il avait été pris par un défenseur, ce serait un rebond défensif.",
      focus: ['c', 'x5'],
      intents: { c: 'Il passe devant x5 et capte le ballon.', x5: "Il n'a pas réussi à le bloquer." },
    },
    {
      id: 'move',
      t0: 4.2,
      t1: 6.4,
      title: 'La passe qui amène le panier',
      body: "Le pivot ressort vers le meneur. L'ailier coupe vers le panier, le meneur le sert dans la course.",
      focus: ['pg', 'sf', 'x3'],
      annotations: [
        { kind: 'cut', path: [[8, 23], [14, 16], [20.4, 9.6], [22.4, 7.6]] },
        { kind: 'pass', from: [23.9, 30.5], to: [21.3, 10.1] },
      ],
      intents: { pg: "Il passe à l'ailier lancé.", sf: 'Il coupe dans le dos de x3.' },
    },
    {
      id: 'score',
      t0: 6.4,
      t1: 8,
      title: 'Les points, et la passe décisive',
      body:
        "L'ailier marque 2 points. Le meneur reçoit une [[passe décisive|passe-decisive]], car sa passe a directement mené au panier. Le pivot, lui, n'a ni point ni passe décisive, mais son rebond a rendu l'action possible.",
      focus: ['sf', 'pg', 'c'],
      intents: { sf: '+2 points.', pg: '+1 passe décisive.', c: 'Son rebond offensif apparaît dans la colonne Reb.' },
    },
    {
      id: 'recap',
      t0: 8,
      t1: 11,
      title: 'Ce que compte chaque colonne',
      body:
        "Pts : 1 par lancer franc, 2 par panier, 3 derrière la ligne. Reb : rebonds offensifs et défensifs additionnés. Pd : passes décisives. Tirs : réussis sur tentés, lancers francs exclus. Une ligne de stats raconte un match entier en quelques chiffres.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Interceptions, contres, balles perdues                               */
/* ------------------------------------------------------------------ */
export const defStats: Scene = {
  id: 'stats-def',
  kicker: 'Statistiques · 06.2',
  title: 'Interceptions, contres, pertes',
  summary: "Les statistiques de la défense, et celles qui comptent les erreurs : un contre, un rebond défensif, une interception, et la perte de balle qui va avec.",
  duration: 12,
  view: 'deep',
  stats: {
    columns: ['PTS', 'REB', 'STL', 'BLK', 'TOV', 'FG'],
    events: [
      ev.two(2.94, 'sf', false, 'Ailier : tir tenté, mais contré.'),
      ev.one(2.95, 'x5', 'BLK', "x5 : contre. Il a touché le ballon pendant le tir."),
      ev.one(3.6, 'x3', 'DREB', 'x3 : rebond défensif. La possession change de camp.'),
      ev.one(6.25, 'x1', 'TOV', 'x1 : balle perdue. Sa passe a été interceptée.'),
      ev.one(6.26, 'pg', 'STL', 'Meneur : interception.'),
      ev.two(10.4, 'pg', true, 'Meneur : 2 points en contre-attaque.'),
    ],
  },
  footballBridge:
    "Le football compte peu les actions défensives. Le basket, si : contres, interceptions et rebonds défensifs s'additionnent, et les balles perdues sont comptées au joueur responsable.",
  watchFor: [
    "Un contre propre renvoie souvent le ballon vers un coéquipier : regardez qui récupère.",
    "Une interception et une balle perdue apparaissent toujours ensemble, une pour chaque équipe.",
    "Les balles perdues comptent beaucoup : chacune est une possession offerte à l'adversaire.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [3.4, 25, 31], [4.6, 29, 36], [5.6, 33.6, 42.6], [6.25, 35.6, 46], [7.0, 33.4, 40], [8.4, 28.4, 26], [9.4, 25.6, 14], [9.9, 24.6, 9.2], [12, 24.6, 9.2])),
    player('sg', kf([0, 42, 22.5], [3.6, 42, 22.5], [6, 40, 36], [7.4, 38, 38], [12, 36, 30])),
    player('sf', kf([0, 8, 23], [1.4, 8, 23], [2.0, 13.4, 15.6], [2.7, 19.4, 9.6], [12, 19.4, 9.6])),
    player('pf', kf([0, 47.4, 3.8], [3.6, 47.4, 3.8], [6.6, 44, 30], [12, 42, 30])),
    player('c', kf([0, 16.4, 9], [3.6, 16.4, 9], [6.6, 20, 30], [12, 21, 26])),
    player('x1', kf([0, 25, 28.3], [3.4, 27, 29], [4.6, 32, 34], [6.0, 30.6, 43.6], [7.0, 31, 40], [8.6, 28, 24], [10, 27, 14], [12, 27, 14])),
    player('x2', kf([0, 40, 20.6], [3.6, 41, 22], [4.6, 42, 34], [6.0, 40, 48], [6.6, 38, 52], [8, 34, 40], [12, 32, 30])),
    player('x3', kf([0, 10, 21], [1.4, 10, 21], [2.2, 14.6, 15.2], [3.0, 17.8, 11.6], [3.6, 16.6, 13.2], [4.2, 16.6, 13.2], [6.6, 18, 26], [12, 19, 22])),
    player('x4', kf([0, 44.4, 6.4], [3.6, 44.4, 6.4], [6.8, 44, 30], [12, 42, 26])),
    player('x5', kf([0, 18.2, 8.2], [2.0, 18.2, 8.2], [2.7, 20.8, 8], [3.6, 20.8, 8], [7, 24, 26], [12, 24, 20])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 0.4, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 0.4, t1: 1.0, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 1.0, t1: 1.4, actor: 'sf' },
    { kind: 'hold', t0: 1.4, t1: 2.75, actor: 'sf', dribble: true },
    { kind: 'throw', t0: 2.75, t1: 2.95, from: 'sf', to: [21.6, 8.4] },
    { kind: 'loose', t0: 2.95, t1: 3.6, from: [21.6, 8.4], to: 'x3' },
    { kind: 'hold', t0: 3.6, t1: 4.0, actor: 'x3' },
    { kind: 'pass', t0: 4.0, t1: 4.6, from: 'x3', to: 'x1' },
    { kind: 'hold', t0: 4.6, t1: 6.0, actor: 'x1', dribble: true },
    { kind: 'throw', t0: 6.0, t1: 6.25, from: 'x1', to: [36.5, 46.5] },
    { kind: 'hold', t0: 6.25, t1: 9.9, actor: 'pg', dribble: true },
    { kind: 'shot', t0: 9.9, t1: 10.4, from: 'pg', made: true },
  ],
  steps: [
    {
      id: 'block',
      t0: 0,
      t1: 2.95,
      title: 'Le contre',
      body:
        "L'[[ailier]] attaque le panier. x5 quitte le pivot, saute et touche le ballon pendant le tir : c'est un [[contre]]. Pour l'ailier, ça reste un tir tenté.",
      focus: ['sf', 'x5'],
      annotations: [{ kind: 'dribble', path: [[8, 23], [13.4, 15.6], [19.4, 9.6]] }],
      intents: { sf: 'Il tente un layup.', x5: 'Il arrive en aide et contre le tir.' },
    },
    {
      id: 'dreb',
      t0: 2.95,
      t1: 4.0,
      title: 'Le rebond défensif',
      body:
        "Le ballon contré est récupéré par x3, un défenseur : c'est un rebond défensif. La possession change de camp. Les bleus vont maintenant attaquer vers le bas de l'écran.",
      focus: ['x3'],
      intents: { x3: 'Il récupère le ballon et cherche tout de suite une passe.' },
    },
    {
      id: 'steal',
      t0: 4.0,
      t1: 6.25,
      title: 'Interception, et balle perdue',
      body:
        "x1 remonte le ballon et tente une passe longue vers x2. Le meneur des blancs l'a anticipée et la coupe. Deux statistiques naissent en même temps : une [[interception]] pour lui, une [[balle perdue|perte-de-balle]] pour x1.",
      focus: ['x1', 'pg', 'x2'],
      intents: { x1: 'Il lance une passe trop prévisible.', pg: 'Il lit la passe et la coupe.' },
    },
    {
      id: 'punish',
      t0: 6.25,
      t1: 10.4,
      title: 'Une interception rapporte souvent des points',
      body: "Le meneur repart aussitôt vers le panier, avant que la défense se replace. Les points marqués après une balle perdue adverse sont parmi les plus faciles d'un match.",
      focus: ['pg'],
      intents: { pg: 'Il file seul au panier.' },
    },
    {
      id: 'recap',
      t0: 10.4,
      t1: 12,
      title: 'Ce que mesure la défense',
      body:
        "Int : interceptions. Ctr : contres. Bp : balles perdues, comptées au joueur responsable. Un grand protecteur de cercle peut dépasser 2 contres par match ; un bon meneur limite ses balles perdues à 2 ou 3.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Pourcentages : la carte des tirs d'un joueur                         */
/* ------------------------------------------------------------------ */
const SPOTS: { at: Vec; three: boolean; made: boolean; what: string }[] = [
  { at: [32, 19.4], three: false, made: true, what: 'tir à 2 points du coude droit, réussi' },
  { at: [14.2, 6.4], three: false, made: true, what: 'tir à 2 points près de la ligne de fond, réussi' },
  { at: [17.4, 20], three: false, made: false, what: 'tir à 2 points du coude gauche, raté' },
  { at: [43, 22.5], three: true, made: true, what: 'tir à 3 points sur l’aile, réussi' },
  { at: [25, 30.6], three: true, made: false, what: 'tir à 3 points en haut, raté' },
  { at: [2.6, 3.8], three: true, made: false, what: 'tir à 3 points dans le corner, raté' },
]
const CYCLE = 2.6
const FT_SPOT: Vec = [25, 20.2]

function shootingDrill() {
  const sgKeys: [number, number, number][] = [[0, SPOTS[0].at[0], SPOTS[0].at[1]]]
  const ball: BallSegment[] = []
  const events: StatEvent[] = []
  const marks: { t: number; at: Vec; made: boolean }[] = []
  SPOTS.forEach((s, k) => {
    const T = k * CYCLE
    if (k > 0) sgKeys.push([T, SPOTS[k - 1].at[0], SPOTS[k - 1].at[1]], [T + 0.9, s.at[0], s.at[1]])
    if (k === 0) ball.push({ kind: 'hold', t0: 0, t1: 0.5, actor: 'c' })
    else ball.push({ kind: 'hold', t0: T, t1: T + 0.5, actor: 'c' })
    ball.push({ kind: 'pass', t0: T + 0.5, t1: T + 1.0, from: 'c', to: 'sg' })
    ball.push({ kind: 'hold', t0: T + 1.0, t1: T + 1.3, actor: 'sg' })
    ball.push({ kind: 'shot', t0: T + 1.3, t1: T + 2.2, from: 'sg', made: s.made })
    ball.push({ kind: 'loose', t0: T + 2.2, t1: T + 2.6, from: [25, 5.25], to: 'c' })
    const n = `Arrière : ${s.what}.`
    events.push(s.three ? ev.three(T + 2.2, 'sg', s.made, n) : ev.two(T + 2.2, 'sg', s.made, n))
    marks.push({ t: T + 2.2, at: s.at, made: s.made })
  })
  const end = SPOTS.length * CYCLE // 15.6
  const last = SPOTS[SPOTS.length - 1].at
  sgKeys.push([end, last[0], last[1]], [end + 0.8, FT_SPOT[0], FT_SPOT[1]], [23, FT_SPOT[0], FT_SPOT[1]])
  ball.push(
    { kind: 'hold', t0: end, t1: 16.0, actor: 'c' },
    { kind: 'pass', t0: 16.0, t1: 16.5, from: 'c', to: 'sg' },
    { kind: 'hold', t0: 16.5, t1: 17.0, actor: 'sg' },
    { kind: 'shot', t0: 17.0, t1: 17.7, from: 'sg', made: true },
    { kind: 'loose', t0: 17.7, t1: 18.3, from: [25, 5.25], to: 'sg' },
    { kind: 'hold', t0: 18.3, t1: 18.8, actor: 'sg' },
    { kind: 'shot', t0: 18.8, t1: 19.5, from: 'sg', made: false },
    { kind: 'loose', t0: 19.5, t1: 20.0, from: [25, 5.25], to: 'c' },
    { kind: 'hold', t0: 20.0, t1: 23, actor: 'c' },
  )
  events.push(
    ev.ft(17.7, 'sg', true, 'Arrière : lancer franc réussi (+1). Les lancers francs sont comptés à part.'),
    ev.ft(19.5, 'sg', false, 'Arrière : lancer franc raté.'),
  )
  return { sgKeys, ball, events, marks }
}
const drill = shootingDrill()

export const percentages: Scene = {
  id: 'stats-pct',
  kicker: 'Statistiques · 06.3',
  title: 'Pourcentages de réussite',
  summary: "Tous les tirs d'un joueur sur un match, rejoués un par un : la carte des tirs se dessine et les pourcentages se calculent.",
  duration: 23,
  stats: { columns: ['PTS', 'FG', '3P', 'FT'], events: drill.events },
  marks: drill.marks,
  footballBridge:
    "Comme le ratio tirs / buts d'un attaquant, mais le basket en a trois : tous les tirs, les tirs à 3 points, et les lancers francs. Et il y a des dizaines de tirs par joueur et par match.",
  watchFor: [
    "Les retransmissions affichent souvent « 8/17 FG, 3/7 3PT » : réussis sur tentés, aux tirs puis à 3 points.",
    "Un bon pourcentage aux tirs dépasse 50 % pour un intérieur, environ 45 % pour un extérieur.",
    "À 3 points, 35 % est la moyenne NBA ; 40 % est excellent. Aux lancers francs, 80 % est la norme.",
  ],
  actors: [player('sg', kf(...drill.sgKeys)), player('c', kf([0, 25, 9.4], [23, 25, 9.4]))],
  ball: drill.ball,
  steps: [
    {
      id: 'twos',
      t0: 0,
      t1: 7.8,
      title: 'Les tirs à 2 points',
      body:
        "Trois tirs à 2 points : deux réussis (rond), un raté (croix). Le pivot ne joue ici que le rôle de passeur. Sur la feuille de match, la colonne Tirs indique 2 sur 3.",
      focus: ['sg'],
      intents: { sg: 'Il tire de mi-distance et près du panier.', c: 'Il récupère le ballon et le lui repasse.' },
    },
    {
      id: 'threes',
      t0: 7.8,
      t1: 15.6,
      title: 'Les tirs à 3 points',
      body:
        "Trois tirs à 3 points : un réussi, deux ratés. Ils s'ajoutent à la colonne Tirs (3 sur 6 en tout) et ont aussi leur propre colonne : 3 pts, 1 sur 3.",
      highlight: ['arc3', 'corner3'],
      focus: ['sg'],
      intents: { sg: 'Il s’éloigne derrière la ligne.' },
    },
    {
      id: 'ft',
      t0: 15.6,
      t1: 20,
      title: 'Les lancers francs, comptés à part',
      body:
        "Deux [[lancers francs|lancer-franc]] : un réussi, un raté. Ils n'entrent pas dans la colonne Tirs, ils ont la leur : LF, 1 sur 2. Ils n'apparaissent pas non plus sur la carte des tirs.",
      highlight: ['ft'],
      focus: ['sg'],
      intents: { sg: 'Il tire seul, à 4,57 m du panneau.' },
    },
    {
      id: 'read',
      t0: 20,
      t1: 23,
      title: 'Lire les pourcentages',
      body:
        "Tirs : 3/6, soit 50 %. À 3 points : 1/3, soit 33 %. Lancers francs : 1/2. Total : 8 points. Remarquez qu'un tir à 3 points réussi une fois sur trois rapporte en moyenne 1 point par tir, autant qu'un tir à 2 points réussi une fois sur deux. C'est ce calcul qui pousse les équipes NBA à tirer de loin.",
      intents: { sg: '8 points, 3 sur 6 aux tirs, 1 sur 3 à 3 points, 1 sur 2 aux lancers.' },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Double-double… quintuple-double                                      */
/* ------------------------------------------------------------------ */
export const doubles: Scene = {
  id: 'stats-doubles',
  kicker: 'Statistiques · 06.4',
  title: 'Double-double et au-delà',
  summary: "Atteindre 10 dans plusieurs catégories en un match : de la performance courante à l'exploit jamais réalisé.",
  duration: 25,
  statline: {
    player: 'Un joueur fictif, match après match',
    series: [
      { stat: 'PTS', keys: [{ t: 0, v: 0 }, { t: 6, v: 22 }, { t: 11, v: 26 }, { t: 25, v: 26 }] },
      { stat: 'REB', keys: [{ t: 0, v: 0 }, { t: 6, v: 11 }, { t: 11, v: 12 }, { t: 25, v: 12 }] },
      { stat: 'AST', keys: [{ t: 0, v: 0 }, { t: 6, v: 6 }, { t: 10.5, v: 10 }, { t: 25, v: 10 }] },
      { stat: 'BLK', keys: [{ t: 0, v: 0 }, { t: 11, v: 1 }, { t: 15.5, v: 10 }, { t: 25, v: 10 }] },
      { stat: 'STL', keys: [{ t: 0, v: 0 }, { t: 16, v: 2 }, { t: 20.5, v: 10 }, { t: 25, v: 10 }] },
    ],
  },
  footballBridge:
    "Imaginez un milieu qui marque, fait des passes décisives et gagne ses duels dans le même match, et qu'on récompense d'un nom pour ça. Au basket, le seuil est simple : 10.",
  watchFor: [
    "Les commentateurs annoncent souvent « il est à un rebond du triple-double » en fin de match.",
    "Les pivots font souvent des double-doubles points-rebonds ; les meneurs, points-passes.",
    "Interceptions et contres dépassent rarement 5 dans un match : ce sont eux qui rendent les quadruple-doubles si rares.",
  ],
  actors: [],
  ball: [],
  steps: [
    {
      id: 'double',
      t0: 0,
      t1: 6,
      title: 'Le double-double',
      body:
        "Le seuil est 10, dans cinq catégories : points, rebonds, passes décisives, interceptions, contres. Atteindre 10 dans deux d'entre elles, c'est un double-double. Ici : 22 points et 11 rebonds. C'est fréquent chez les bons intérieurs.",
    },
    {
      id: 'triple',
      t0: 6,
      t1: 11,
      title: 'Le triple-double',
      body:
        "Avec 10 passes décisives en plus, c'est un triple-double. Longtemps rare, il est devenu courant chez les meneurs et ailiers polyvalents. Russell Westbrook détient le record du nombre de triple-doubles en carrière.",
    },
    {
      id: 'quad',
      t0: 11,
      t1: 16,
      title: 'Le quadruple-double',
      body:
        "Quatre catégories à 10, ici avec 10 contres. C'est arrivé seulement quatre fois en NBA : Nate Thurmond (1974), Alvin Robertson (1986), Hakeem Olajuwon (1990) et David Robinson (1994). Les interceptions et les contres ne sont comptés que depuis la saison 1973-74.",
    },
    {
      id: 'quint',
      t0: 16,
      t1: 21,
      title: 'Le quintuple-double',
      body: "Les cinq catégories à 10 ou plus. Personne ne l'a jamais réussi en NBA.",
    },
    {
      id: 'reality',
      t0: 21,
      t1: 25,
      title: 'Pourquoi c’est si rare',
      body:
        "Ce joueur n'existe pas : 10 interceptions et 10 contres dans le même match, c'est irréaliste. Retenez l'ordre de rareté : le double-double est une belle soirée, le triple-double une performance qu'on remarque, le quadruple-double un moment historique.",
    },
  ],
}
