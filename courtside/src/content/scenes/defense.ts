import type { Scene } from '../../engine/types'
import { kf, player } from './helpers'

/*
 * Module 04 — défendre : les mêmes possessions, vues du côté bleu.
 */

/* ------------------------------------------------------------------ */
/* Défense individuelle                                                 */
/* ------------------------------------------------------------------ */
export const manToMan: Scene = {
  id: 'def-man',
  kicker: 'Défendre · 04.1',
  title: 'Défense individuelle',
  summary: "Chaque défenseur a son joueur. Mais il ne regarde pas que lui : sa place dépend aussi de l'endroit où se trouve le ballon.",
  duration: 15,
  footballBridge:
    "Le marquage individuel, avec une nuance : plus le ballon est loin de votre joueur, plus vous le lâchez pour couvrir l'axe, comme un latéral opposé qui resserre vers le centre.",
  watchFor: [
    "Regardez les défenseurs loin du ballon : s'ils ont un pied dans la raquette, la défense est bien en place.",
    "À chaque passe, les cinq défenseurs doivent bouger en même temps, pendant que le ballon est en l'air.",
    "Un défenseur qui tourne le dos au ballon pour suivre son joueur est une proie facile pour un backdoor.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [15, 25, 31])),
    player('sg', kf([0, 42, 22], [6.4, 42, 22], [7.8, 36, 14.6], [8.4, 36, 14.6], [10, 42, 22], [15, 42, 22])),
    player('sf', kf([0, 8, 22], [15, 8, 22])),
    player('pf', kf([0, 47.4, 3.8], [15, 47.4, 3.8])),
    player('c', kf([0, 15, 9], [15, 15, 9])),
    player('x1', kf([0, 25, 27.6], [3.0, 25, 27.6], [3.8, 28.4, 25], [8.4, 28.4, 25], [9.2, 25.4, 27.6], [10, 25.4, 27.6], [10.8, 21.8, 25], [15, 21.8, 25])),
    player('x2', kf([0, 38, 20.4], [3.0, 38, 20.4], [3.6, 39.4, 20], [6.4, 39.4, 20], [7.8, 33.4, 12.6], [8.4, 33.4, 12.6], [10, 36, 18.6], [11, 32, 16], [15, 32, 16])),
    player('x3', kf([0, 11.4, 20], [3.0, 11.4, 20], [4.2, 20.4, 14.4], [6.6, 20.4, 14.4], [7.8, 27, 13], [8.6, 24, 14], [10.6, 10.8, 20.2], [15, 10.8, 20.2])),
    player('x4', kf([0, 42, 7], [3.0, 42, 7], [3.8, 43.4, 6.4], [9, 43.4, 6.4], [10.8, 32, 9], [15, 32, 9])),
    player('x5', kf([0, 17.6, 8.2], [3.0, 17.6, 8.2], [4.2, 22, 8.6], [8.6, 22, 8.6], [10.4, 17.6, 8.4], [12.8, 18.4, 7.6], [13.3, 22.6, 7.2], [15, 22.6, 7.2])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 3.0, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 3.0, t1: 3.7, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 3.7, t1: 6.4, actor: 'sg' },
    { kind: 'hold', t0: 6.4, t1: 8.0, actor: 'sg', dribble: true },
    { kind: 'pass', t0: 8.0, t1: 8.8, from: 'sg', to: 'pg' },
    { kind: 'hold', t0: 8.8, t1: 9.8, actor: 'pg' },
    { kind: 'pass', t0: 9.8, t1: 10.5, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 10.5, t1: 11.6, actor: 'sf' },
    { kind: 'shot', t0: 11.6, t1: 12.7, from: 'sf', made: false },
    { kind: 'loose', t0: 12.7, t1: 13.3, from: [25, 5.25], to: 'x5' },
    { kind: 'hold', t0: 13.3, t1: 15, actor: 'x5' },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 3.0,
      title: 'Chacun son joueur',
      body:
        "En [[défense individuelle|defense-individuelle]], chaque défenseur est responsable d'un attaquant : x1 prend le meneur, x2 l'arrière, et ainsi de suite. Première règle : se placer entre son joueur et le panier.",
      focus: ['x1', 'x2', 'x3', 'x4', 'x5'],
      intents: {
        x1: 'Il est face au porteur, à une longueur de bras : il gêne le tir et la passe.',
        x2: 'Il se place un peu sur la ligne de passe vers son joueur.',
        x5: 'Il reste entre le pivot et le panier.',
      },
    },
    {
      id: 'shift',
      t0: 3.0,
      t1: 6.4,
      title: 'Le ballon bouge, tout le monde bouge',
      body:
        "Passe à droite. x2 monte sur le porteur. Les autres se décalent aussitôt vers le ballon. Le côté du ballon s'appelle le [[côté fort|cote-fort]], l'autre le [[côté faible|cote-faible]]. Côté faible, x3 et x5 lâchent leurs joueurs de quelques pas pour protéger la [[raquette]].",
      focus: ['x1', 'x2', 'x3', 'x5', 'sg'],
      highlight: ['paint'],
      annotations: [
        { kind: 'cut', path: [[11.4, 20], [20.4, 14.4]] },
        { kind: 'cut', path: [[25, 27.6], [28.4, 25]] },
      ],
      intents: {
        x2: 'Il défend maintenant le porteur du ballon.',
        x3: "Son joueur est loin du ballon : il peut s'en éloigner, une passe si longue lui laisserait le temps de revenir.",
        x5: 'Il se rapproche du cercle, prêt à aider.',
        x1: 'Il descend d’un pas pour gêner un départ vers le centre.',
      },
    },
    {
      id: 'drive',
      t0: 6.4,
      t1: 8.4,
      title: 'La pénétration est arrêtée',
      body:
        "L'arrière attaque le panier. x2 glisse avec lui, sans se faire dépasser, et x3 ferme l'axe. C'est l'[[aide]] : l'attaquant voit deux corps devant lui et aucun chemin vers le cercle.",
      focus: ['sg', 'x2', 'x3'],
      annotations: [{ kind: 'dribble', path: [[42, 22], [36, 14.6]] }],
      intents: {
        sg: 'Il cherche le panier, mais ne trouve pas de couloir.',
        x2: 'Il recule en pas glissés, le buste toujours entre le ballon et le cercle.',
        x3: 'Il montre sa présence dans la raquette, sans abandonner complètement son joueur.',
      },
    },
    {
      id: 'recover',
      t0: 8.4,
      t1: 11.2,
      title: 'Aider, puis revenir',
      body:
        "Le ballon ressort vers le meneur, puis file à gauche. Le côté faible devient le côté fort : x3 doit sprinter vers l'ailier, c'est le [[closeout]]. Il part pendant que le ballon est en l'air, pas après.",
      focus: ['x3', 'sf', 'x1', 'x5'],
      annotations: [
        { kind: 'pass', from: [25.9, 31.5], to: [8.9, 22.5] },
        { kind: 'cut', path: [[24, 14], [10.8, 20.2]] },
      ],
      intents: {
        x3: "Il revient sur son joueur avant qu'il puisse tirer tranquillement.",
        x5: 'Il retrouve le pivot, redevenu dangereux.',
        x4: "À son tour d'être loin du ballon : il rentre dans la raquette.",
      },
    },
    {
      id: 'stop',
      t0: 11.2,
      t1: 15,
      title: 'Un tir gêné, un seul tir',
      body:
        "L'ailier tire avec une main devant les yeux : raté. x5 [[boxe|boxer]] le pivot et prend le [[rebond]]. Une bonne défense ne vole pas forcément le ballon : elle oblige à prendre un tir difficile, puis elle prend le rebond.",
      focus: ['sf', 'x3', 'x5', 'c'],
      intents: {
        x3: "Il conteste le tir, la main haute, sans toucher le tireur.",
        x5: 'Rebond défensif : la possession est gagnée.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Défense de zone                                                      */
/* ------------------------------------------------------------------ */
export const zoneDefense: Scene = {
  id: 'def-zone',
  kicker: 'Défendre · 04.2',
  title: 'Défense de zone',
  summary: "On ne défend plus un joueur, mais un morceau de terrain. La 2-3 ferme la raquette et invite à tirer de loin.",
  duration: 18,
  compare: [
    { label: 'Défense de zone', nba: 'Autorisée', fiba: 'Autorisée' },
    { label: 'Rester dans la raquette', nba: "3 s maximum sans marquer d'adversaire", fiba: 'Pas de limite' },
  ],
  footballBridge:
    "La défense en zone du football : chacun tient son secteur, le bloc coulisse vers le ballon, et l'adversaire cherche à renverser le jeu plus vite que le bloc ne coulisse.",
  watchFor: [
    "Un attaquant traverse le terrain et aucun défenseur ne le suit : c'est une zone.",
    "Comptez les défenseurs de haut en bas : deux devant et trois derrière, c'est une 2-3.",
    "Contre une zone, cherchez l'attaquant au milieu, vers la ligne de lancer franc : c'est le point faible.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [18, 25, 31])),
    player('sg', kf([0, 43, 22], [18, 43, 22])),
    player('sf', kf([0, 6, 22], [18, 6, 22])),
    player('pf', kf([0, 47.4, 3.8], [18, 47.4, 3.8])),
    player('c', kf([0, 25, 17], [18, 25, 17])),
    player('x1', kf([0, 19, 23], [3.2, 19, 23], [4.1, 25.4, 20.4], [6.2, 25.4, 20.4], [7.1, 28.4, 17.6], [9.4, 28.4, 17.6], [10.4, 24, 24], [10.9, 22, 24], [12.1, 10, 21.4], [13.8, 10, 21.4], [15.2, 25, 25], [18, 25, 25])),
    player('x2', kf([0, 31, 23], [3.2, 31, 23], [4.0, 40, 20.4], [6.2, 40, 20.4], [7.1, 38, 16.6], [9.0, 38, 16.6], [9.8, 39.4, 20], [10.4, 37, 21], [11.6, 29, 22.4], [13.8, 29, 22.4], [15.2, 38, 19], [18, 38, 19])),
    player('x3', kf([0, 11, 11], [3.2, 11, 11], [4.1, 18.6, 9.6], [6.2, 18.6, 9.6], [7.1, 21, 8.6], [10.4, 21, 8.6], [12.0, 12, 12.6], [13.8, 12, 12.6], [15.2, 12, 19], [18, 12, 19])),
    player('x4', kf([0, 39, 11], [3.2, 39, 11], [4.1, 41.6, 10], [6.2, 41.6, 10], [7.0, 44.6, 5.6], [9.4, 44.6, 5.6], [11, 39, 10], [13.8, 39, 10], [15.2, 33, 9], [18, 33, 9])),
    player('x5', kf([0, 25, 10.4], [3.2, 25, 10.4], [4.1, 29.4, 9.6], [6.2, 29.4, 9.6], [7.1, 33.4, 7.6], [9.6, 33.4, 7.6], [11.4, 25, 10], [13.8, 25, 10], [15.2, 17, 9], [18, 17, 9])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 3.2, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 3.2, t1: 3.9, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 3.9, t1: 6.2, actor: 'sg' },
    { kind: 'pass', t0: 6.2, t1: 6.9, from: 'sg', to: 'pf' },
    { kind: 'hold', t0: 6.9, t1: 9.0, actor: 'pf' },
    { kind: 'pass', t0: 9.0, t1: 9.6, from: 'pf', to: 'sg' },
    { kind: 'hold', t0: 9.6, t1: 9.9, actor: 'sg' },
    { kind: 'pass', t0: 9.9, t1: 10.5, from: 'sg', to: 'pg' },
    { kind: 'hold', t0: 10.5, t1: 10.7, actor: 'pg' },
    { kind: 'pass', t0: 10.7, t1: 11.3, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 11.3, t1: 11.6, actor: 'sf' },
    { kind: 'shot', t0: 11.6, t1: 12.8, from: 'sf', made: true },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 3.2,
      title: 'La 2-3 : deux devant, trois derrière',
      body:
        "En [[défense de zone|defense-de-zone]], chaque défenseur garde un secteur, pas un joueur. Ici une 2-3 : x1 et x2 en haut, x3, x5 et x4 près du panier. Le nom se lit toujours du plus loin au plus près du cercle.",
      focus: ['x1', 'x2', 'x3', 'x4', 'x5'],
      annotations: [
        { kind: 'area', center: [17, 23.5], rx: 7, ry: 5, team: 'def' },
        { kind: 'area', center: [33, 23.5], rx: 7, ry: 5, team: 'def' },
        { kind: 'area', center: [9, 10], rx: 7, ry: 7, team: 'def' },
        { kind: 'area', center: [25, 9.5], rx: 7, ry: 6, team: 'def' },
        { kind: 'area', center: [41, 10], rx: 7, ry: 7, team: 'def' },
      ],
      intents: {
        x1: 'Il garde le haut du terrain, à gauche.',
        x2: 'Il garde le haut du terrain, à droite.',
        x5: 'Il protège le panier, au centre de la zone.',
      },
    },
    {
      id: 'shift',
      t0: 3.2,
      t1: 6.2,
      title: 'Le bloc coulisse',
      body:
        "Le ballon va à droite : toute la zone glisse avec lui. x2 sort sur le porteur, parce que le ballon est entré dans son secteur. x1 descend devant le pivot, au milieu. Les trois du fond se décalent d'un cran.",
      focus: ['x1', 'x2', 'x3', 'x4', 'x5', 'sg'],
      annotations: [
        { kind: 'cut', path: [[31, 23], [40, 20.4]] },
        { kind: 'cut', path: [[19, 23], [25.4, 20.4]] },
      ],
      intents: {
        x2: 'Le ballon est chez lui : il sort.',
        x1: 'Il couvre le milieu, le point sensible de la 2-3.',
        x3: 'Il resserre vers la raquette et laisse le côté gauche vide.',
      },
    },
    {
      id: 'corner',
      t0: 6.2,
      t1: 9.0,
      title: 'Dans le corner, la zone se ferme',
      body:
        "Passe dans le [[corner]] : c'est le secteur de x4, qui sort à son tour. x5 se décale pour protéger le panier. Près du cercle, il y a toujours deux défenseurs : entrer dans la [[raquette]] contre une 2-3 est très difficile.",
      focus: ['pf', 'x4', 'x5', 'x3'],
      highlight: ['paint'],
      intents: {
        x4: 'Il sort sur le corner.',
        x5: 'Il prend la place que x4 vient de quitter, côté ballon.',
        x3: 'Il surveille seul le côté opposé.',
      },
    },
    {
      id: 'swing',
      t0: 9.0,
      t1: 13.2,
      title: 'La faille : renverser le jeu',
      body:
        "Trois passes rapides, de droite à gauche. Le ballon va plus vite que les jambes : quand il arrive à l'ailier, x1 est encore en route. Tir à 3 points ouvert. C'est le prix de la zone : elle protège le panier et laisse des tirs de loin.",
      focus: ['sg', 'pg', 'sf', 'x1', 'x3'],
      annotations: [
        { kind: 'pass', from: [48.3, 4.3], to: [43.9, 22.5] },
        { kind: 'pass', from: [43.9, 22.5], to: [25.9, 31.5] },
        { kind: 'pass', from: [25.9, 31.5], to: [6.9, 22.5] },
      ],
      intents: {
        sf: 'Il attendait, écarté, du côté que la zone avait abandonné.',
        x1: "Il doit traverser tout le terrain : il arrive trop tard.",
      },
    },
    {
      id: 'variant',
      t0: 13.2,
      t1: 18,
      title: 'Autre forme : la 3-2',
      body:
        "Contre une équipe qui tire bien de loin, on peut passer en 3-2 : trois défenseurs devant, deux derrière. Les tireurs sont mieux couverts, mais la raquette et les corners le sont moins. Choisir sa zone, c'est choisir ce qu'on accepte de laisser.",
      focus: ['x1', 'x2', 'x3', 'x4', 'x5'],
      intents: {
        x1: 'Il monte seul à la pointe.',
        x2: "Il garde l'aile droite.",
        x3: "Il garde l'aile gauche.",
        x4: 'Il reste près du panier avec x5.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Aide et rotations                                                    */
/* ------------------------------------------------------------------ */
export const rotations: Scene = {
  id: 'def-rotation',
  kicker: 'Défendre · 04.3',
  title: 'Aide et rotations',
  summary: "Un défenseur est battu ? Un autre prend sa place, un troisième prend celle du deuxième. Toute la défense tourne d'un cran.",
  duration: 13,
  footballBridge:
    "Un défenseur central sort sur le porteur, le latéral rentre couvrir l'axe, le milieu redescend couvrir le latéral : la même chaîne de couvertures, en deux secondes.",
  watchFor: [
    "Quand un attaquant déborde son vis-à-vis, regardez qui quitte son joueur pour l'arrêter : c'est l'aide.",
    "Regardez aussitôt qui prend le joueur abandonné : c'est la rotation.",
    "Un tireur tout seul, c'est souvent une rotation oubliée : les défenseurs se regardent, les bras écartés.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [1.4, 25, 31], [2.6, 29.4, 21], [3.5, 28.4, 13.4], [13, 28.4, 13.4])),
    player('sg', kf([0, 43, 22], [13, 43, 22])),
    player('sf', kf([0, 7.6, 22], [13, 7.6, 22])),
    player('pf', kf([0, 47.4, 3.8], [13, 47.4, 3.8])),
    player('c', kf([0, 15, 8], [13, 15, 8])),
    player('x1', kf([0, 25, 27.8], [1.4, 25, 27.8], [2.6, 26.2, 22.6], [3.5, 25.6, 16.6], [4.3, 22, 17.6], [5.4, 10.6, 20.4], [13, 10.6, 20.4])),
    player('x2', kf([0, 39.6, 20.4], [13, 39.6, 20.4])),
    player('x3', kf([0, 12, 18.6], [2.6, 12, 18.6], [3.7, 17.8, 9.6], [7.2, 17.8, 9.6], [13, 17.8, 9.2])),
    player('x4', kf([0, 42.6, 6.8], [13, 42.6, 6.8])),
    player('x5', kf([0, 17.8, 8], [2.1, 18.4, 8], [3.4, 26.6, 9.6], [5, 26.6, 9.6], [7.1, 26.6, 8.2], [13, 26.6, 8.2])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 4.2, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 4.2, t1: 5.0, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 5.0, t1: 5.9, actor: 'sf' },
    { kind: 'shot', t0: 5.9, t1: 7.0, from: 'sf', made: false },
    { kind: 'loose', t0: 7.0, t1: 7.6, from: [25, 5.25], to: 'x5' },
    { kind: 'hold', t0: 7.6, t1: 13, actor: 'x5' },
  ],
  steps: [
    {
      id: 'beaten',
      t0: 0,
      t1: 2.6,
      title: 'Le meneur passe',
      body:
        "Le meneur accélère et prend de vitesse x1. Ça arrive sur presque chaque possession : aucun défenseur n'arrête tout seul un bon dribbleur. La vraie question est : que font les quatre autres ?",
      focus: ['pg', 'x1'],
      annotations: [{ kind: 'dribble', path: [[25, 31], [29.4, 21]] }],
      intents: { pg: 'Il déborde par la droite.', x1: 'Il est battu, mais il continue de courir.' },
    },
    {
      id: 'help',
      t0: 2.6,
      t1: 3.4,
      title: "L'aide",
      body:
        "x5 abandonne le pivot et vient barrer la route. C'est l'[[aide]]. Le panier est protégé, mais le pivot se retrouve seul, à deux mètres du cercle.",
      focus: ['x5', 'pg', 'c'],
      annotations: [{ kind: 'cut', path: [[18.4, 8], [26.6, 9.6]] }],
      intents: { x5: 'Il vient au-devant du porteur, hors de la zone restrictive.', c: 'Il est libre un instant.' },
    },
    {
      id: 'helper',
      t0: 3.4,
      t1: 4.2,
      title: "Aider l'aideur",
      body:
        "x3 a vu partir x5 : il plonge aussitôt sur le pivot. On dit qu'il aide l'aideur. C'est la première [[rotation]]. Conséquence : c'est maintenant l'ailier, sur l'aile gauche, qui est seul.",
      focus: ['x3', 'c', 'sf'],
      annotations: [{ kind: 'cut', path: [[12, 18.6], [17.8, 9.6]] }],
      intents: { x3: 'Il coupe la passe vers le pivot.', sf: 'Son défenseur vient de partir.' },
    },
    {
      id: 'xout',
      t0: 4.2,
      t1: 5.6,
      title: 'Le joueur battu ferme la chaîne',
      body:
        "Le ballon part vers l'ailier. x1, battu au départ, ne poursuit plus le meneur : il court vers l'ailier, le joueur libre. Trois défenseurs ont échangé leurs joueurs sans s'arrêter, et chaque attaquant dangereux est de nouveau couvert.",
      focus: ['x1', 'sf', 'x3', 'x5'],
      annotations: [
        { kind: 'pass', from: [29.3, 13.9], to: [8.5, 22.5] },
        { kind: 'cut', path: [[22, 17.6], [10.6, 20.4]] },
      ],
      intents: {
        x1: "Il va vers le joueur laissé libre, pas vers celui qu'il gardait.",
        x5: 'Il reste sur le meneur.',
        x3: 'Il reste sur le pivot.',
      },
    },
    {
      id: 'result',
      t0: 5.6,
      t1: 8.2,
      title: 'Le tir est contesté',
      body:
        "x1 arrive à temps pour gêner le tir : raté, rebond pour x5. Une demi-seconde de retard dans la chaîne, et c'était un tir ouvert. C'est pour ça que les défenseurs parlent sans arrêt.",
      focus: ['sf', 'x1', 'x5'],
      intents: { x1: 'Il arrive la main haute, en freinant.', x5: 'Il prend le rebond.' },
    },
    {
      id: 'recap',
      t0: 8.2,
      t1: 13,
      title: 'Une chaîne, pas un héros',
      body:
        "Le premier défenseur ralentit, le deuxième aide, le troisième aide l'aideur, et le joueur battu prend ce qui reste. Si un seul maillon hésite, l'attaque trouve un joueur libre. C'est exactement ce qu'elle cherche avec ses passes.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Défendre le pick and roll : drop, hedge, blitz                       */
/* ------------------------------------------------------------------ */
export const pnrCoverage: Scene = {
  id: 'def-pnr',
  kicker: 'Défendre · 04.4',
  title: 'Défendre le pick and roll',
  summary: "Le même écran, trois réponses différentes : reculer, sortir un instant, ou attaquer le porteur à deux. Chacune protège une chose et en laisse une autre.",
  duration: 25,
  footballBridge:
    "Face à un porteur lancé, un défenseur peut reculer pour protéger l'axe, sortir pour le ralentir, ou le presser à deux. Aucune réponse n'est parfaite : tout dépend de l'adversaire.",
  watchFor: [
    "Ne regardez pas le porteur : regardez le défenseur du poseur d'écran. C'est lui qui révèle la stratégie.",
    "Il recule : drop. Il sort puis revient : hedge. Il reste avec son coéquipier sur le porteur : blitz.",
    "Les équipes changent de réponse selon le porteur : un grand tireur voit beaucoup moins de drop.",
  ],
  actors: [
    player(
      'pg',
      kf(
        [0, 25, 31.4], [2.6, 25, 31.4], [3.3, 20.4, 31.4], [4.1, 17.4, 26.4], [4.9, 18, 20.6], [5.8, 18, 20.6], [7.4, 25, 31.4],
        [9.0, 25, 31.4], [9.8, 21, 33.2], [10.6, 21.4, 35.8], [13.2, 21.4, 35.8], [14.2, 25, 31.4], [16, 25, 31.4], [16.8, 21.4, 34.6], [25, 21.4, 34.6],
      ),
    ),
    player('sg', kf([0, 43, 22], [25, 43, 22])),
    player('sf', kf([0, 2.6, 3.8], [25, 2.6, 3.8])),
    player('pf', kf([0, 47.4, 3.8], [25, 47.4, 3.8])),
    player(
      'c',
      kf(
        [0, 31, 18], [1.6, 22.4, 28.4], [3.0, 22.4, 28.4], [4.1, 25.6, 19], [4.9, 26.4, 12], [5.8, 26.4, 12], [7.0, 31, 18], [8.2, 22.4, 28.4],
        [9.6, 22.4, 28.4], [11.2, 25, 18], [12, 25.4, 13], [12.8, 25.4, 13], [14, 31, 18], [15.2, 22.4, 28.4], [16.6, 22.4, 28.4], [17.4, 25, 20.4], [25, 25, 20.4],
      ),
    ),
    player(
      'x1',
      kf(
        [0, 25.2, 28.4], [2.6, 25.2, 28.4], [3.5, 24.4, 31.4], [4.1, 20, 29.2], [4.9, 19.4, 23.6], [5.8, 19.4, 23.6], [7.4, 25.2, 28.4],
        [9.0, 25.2, 28.4], [9.8, 24.6, 31.4], [10.8, 23, 32.8], [13.2, 23, 32.8], [14.2, 25.2, 28.4], [16, 25.2, 28.4], [16.8, 24.4, 32.8], [18.4, 24.4, 32.8], [19.8, 24.4, 30], [25, 24.4, 30],
      ),
    ),
    player('x2', kf([0, 39, 19.4], [25, 39, 19.4])),
    player('x3', kf([0, 7, 7.4], [25, 7, 7.4])),
    player('x4', kf([0, 42, 6.8], [17.6, 42, 6.8], [18.6, 28, 14.6], [19.2, 28, 14.6], [20.4, 42, 6.8], [25, 42, 6.8])),
    player(
      'x5',
      kf(
        [0, 29.4, 15.6], [1.6, 23.4, 15.4], [3.3, 22, 15.4], [4.9, 21.6, 13.6], [5.8, 21.6, 13.6], [7.0, 29.4, 15.6], [8.2, 25.6, 24.6],
        [9.0, 21, 25.4], [9.7, 18.4, 30.6], [10.5, 19, 32.8], [10.9, 18.6, 31.6], [12.2, 23.2, 15.4], [12.8, 23.2, 15.4], [14, 29.4, 15.6], [15.2, 25.6, 24.6],
        [15.9, 20.6, 25.4], [16.8, 18.6, 32.4], [18.4, 18.6, 32.4], [19.8, 20.4, 26], [25, 20.4, 26],
      ),
    ),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 17.4, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 17.4, t1: 18.0, from: 'pg', to: 'c', lob: true },
    { kind: 'hold', t0: 18.0, t1: 18.8, actor: 'c' },
    { kind: 'pass', t0: 18.8, t1: 19.5, from: 'c', to: 'pf' },
    { kind: 'hold', t0: 19.5, t1: 19.8, actor: 'pf' },
    { kind: 'shot', t0: 19.8, t1: 20.9, from: 'pf', made: true },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 2.6,
      title: 'Le problème à résoudre',
      body:
        "Le pivot pose un [[écran|ecran]] sur x1. Pendant une seconde, x1 est bloqué et le meneur est libre. Tout repose sur x5, le défenseur du poseur d'écran : que doit-il faire ?",
      focus: ['pg', 'c', 'x1', 'x5'],
      annotations: [{ kind: 'cut', path: [[31, 18], [22.4, 28.4]], end: 'screen', screenAngle: 70 }],
      intents: { x1: "Il va devoir contourner l'écran.", x5: 'Il doit choisir sa réponse avant le contact.' },
    },
    {
      id: 'drop',
      t0: 2.6,
      t1: 5.8,
      title: 'Réponse 1 : le drop',
      body:
        "x5 recule vers la raquette : c'est le [[drop]]. Il garde devant lui le meneur et le pivot, et le panier est protégé. En échange, le meneur a un tir ouvert à [[mi-distance]]. C'est voulu : c'est le tir le moins rentable.",
      focus: ['pg', 'c', 'x1', 'x5'],
      annotations: [{ kind: 'label', at: [9.6, 18], text: 'tir laissé' }],
      intents: {
        x5: 'Il reste entre le ballon et le cercle, à mi-chemin des deux attaquants.',
        x1: "Il passe au-dessus de l'écran et poursuit le meneur dans le dos.",
        pg: "Il a de l'espace, mais pas le panier.",
      },
    },
    {
      id: 'hedge',
      t0: 5.8,
      t1: 12.8,
      title: 'Réponse 2 : le hedge',
      body:
        "On recommence. Cette fois, x5 sort d'un bond devant le meneur et l'oblige à reculer : c'est le [[hedge]]. x1 a le temps de revenir sur son joueur. Aussitôt, x5 sprinte vers le pivot. S'il traîne, le pivot est seul sous le panier.",
      focus: ['pg', 'c', 'x1', 'x5'],
      intents: {
        x5: "Il se montre une seconde, pas plus, puis rejoint le pivot.",
        x1: 'Il se faufile derrière son coéquipier et reprend le meneur.',
        pg: "Il perd plusieurs mètres et l'attaque perd du temps.",
      },
    },
    {
      id: 'blitz',
      t0: 12.8,
      t1: 17.4,
      title: 'Réponse 3 : le blitz',
      body:
        "Troisième possession. x1 et x5 se jettent tous les deux sur le meneur et y restent : c'est le [[blitz]], une [[prise à deux|prise-a-deux]] sur l'écran. But : forcer le meilleur joueur adverse à lâcher le ballon.",
      focus: ['pg', 'x1', 'x5', 'c'],
      intents: {
        x1: 'Il ferme un côté.',
        x5: "Il ferme l'autre, bras levés, pour gêner la passe.",
        pg: 'Il doit passer vite, au-dessus de deux joueurs.',
      },
    },
    {
      id: 'four',
      t0: 17.4,
      t1: 21.2,
      title: 'Le risque : quatre contre trois',
      body:
        "Le meneur passe quand même au pivot. Deux défenseurs sont restés en haut : l'attaque joue à quatre contre trois. x4 vient arrêter le pivot, qui trouve l'ailier fort seul dans le [[corner]]. Panier à 3 points.",
      focus: ['c', 'x4', 'pf', 'pg'],
      annotations: [
        { kind: 'pass', from: [22.3, 35.1], to: [25.9, 20.9] },
        { kind: 'pass', from: [25.9, 20.9], to: [48.3, 4.3] },
      ],
      intents: {
        c: 'Il reçoit face au jeu, avec de l’espace.',
        x4: "Il n'a que de mauvais choix : le pivot ou le corner.",
        pf: 'Il reste dans le corner et tire sans opposition.',
      },
    },
    {
      id: 'recap',
      t0: 21.2,
      t1: 25,
      title: 'Choisir ce qu’on laisse',
      body:
        "Le drop laisse un tir à mi-distance, le hedge demande des jambes, le blitz laisse un homme libre. Il existe une quatrième réponse, le [[switch]] : échanger les joueurs, au risque d'un [[mismatch]]. Vous l'avez vue dans le module précédent.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Pressing tout terrain                                                */
/* ------------------------------------------------------------------ */
export const fullCourtPress: Scene = {
  id: 'def-press',
  kicker: 'Défendre · 04.5',
  title: 'Pressing tout terrain',
  summary: "Défendre dès la remise en jeu, à l'autre bout du terrain. On gagne des ballons, ou on offre un panier facile.",
  duration: 21,
  view: 'full',
  counters: [
    { label: '8 s', start: 8, t0: 2.2, t1: 4.4, down: true },
    { label: '8 s', start: 8, t0: 11.4, t1: 14.6, down: true },
  ],
  footballBridge:
    "Le pressing haut sur la relance du gardien : soit on récupère le ballon devant le but adverse, soit on est transpercé et il n'y a plus personne derrière.",
  watchFor: [
    "Une équipe menée en fin de match presse souvent tout le terrain : elle a besoin de ballons, vite.",
    "Le piège se referme près de la ligne de touche ou de la ligne médiane : la ligne sert de défenseur supplémentaire.",
    "Pour casser un pressing, on passe au milieu et on dribble peu.",
  ],
  actors: [
    player('pg', kf([0, 29, 79], [1.5, 17, 86], [2.2, 17, 86], [3.3, 8.6, 83], [8, 8.6, 83], [10, 17, 86], [12.6, 13.6, 84.6], [21, 13.6, 84.6])),
    player('sg', kf([0, 24, 66], [8, 24, 66], [10.4, 24, 66], [12.3, 25, 71], [13.1, 25, 71], [16, 33, 44], [21, 33, 44])),
    player('sf', kf([0, 32, 94.4], [2.6, 32, 94.4], [3.6, 31, 88], [8, 31, 88], [9.2, 32, 94.4], [11.6, 32, 94.4], [13, 30, 87], [21, 30, 70])),
    player('pf', kf([0, 41, 60], [8, 41, 60], [12.4, 41, 60], [14.0, 41, 45], [16.2, 35, 18], [21, 35, 18])),
    player('c', kf([0, 22, 40], [13.2, 22, 40], [16.2, 19.6, 13], [16.8, 21.4, 9], [21, 21.4, 9])),
    player('x1', kf([0, 28, 75.6], [1.6, 18.6, 82.4], [2.2, 18.6, 82.4], [3.3, 12.2, 82], [4.4, 12.2, 82], [8, 14, 80], [10, 18.6, 82.4], [11.4, 18.6, 82.4], [12.6, 16.6, 82.6], [14, 18, 78], [18, 24, 40], [21, 24, 40])),
    player('x2', kf([0, 22, 70], [2.0, 22, 70], [3.3, 9.6, 79], [4.4, 9.6, 79], [6, 14, 76], [10, 22, 70], [11.2, 22, 72], [12.6, 13.8, 80.6], [13.2, 15, 78], [18, 22, 48], [21, 22, 48])),
    player('x3', kf([0, 37, 63], [3.2, 37, 63], [4.2, 29, 67], [5.0, 22.4, 70], [6.8, 22.4, 85], [8, 22.4, 85], [10.4, 37, 63], [11.6, 34, 65], [12.6, 30, 68], [13.6, 34, 60], [16.6, 36, 26], [21, 36, 26])),
    player('x4', kf([0, 24, 45], [10, 24, 45], [13.4, 24, 46], [17.2, 25, 27], [21, 25, 27])),
    player('x5', kf([0, 25, 14], [13.8, 25, 14], [15.8, 31.6, 13.6], [21, 31.6, 13.6])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.5, actor: 'sf' },
    { kind: 'pass', t0: 1.5, t1: 2.2, from: 'sf', to: 'pg' },
    { kind: 'hold', t0: 2.2, t1: 3.2, actor: 'pg', dribble: true },
    { kind: 'hold', t0: 3.2, t1: 4.2, actor: 'pg' },
    { kind: 'pass', t0: 4.2, t1: 5.0, from: 'pg', to: 'x3', lob: true },
    { kind: 'hold', t0: 5.0, t1: 6.8, actor: 'x3', dribble: true },
    { kind: 'fly', t0: 6.8, t1: 7.4, from: [23.3, 85.5], to: [25, 88.75] },
    { kind: 'loose', t0: 8.4, t1: 9.4, from: [25, 88.75], to: 'sf' },
    { kind: 'hold', t0: 9.4, t1: 10.7, actor: 'sf' },
    { kind: 'pass', t0: 10.7, t1: 11.4, from: 'sf', to: 'pg' },
    { kind: 'hold', t0: 11.4, t1: 12.1, actor: 'pg' },
    { kind: 'pass', t0: 12.1, t1: 12.7, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 12.7, t1: 13.2, actor: 'sg' },
    { kind: 'pass', t0: 13.2, t1: 14.1, from: 'sg', to: 'pf' },
    { kind: 'hold', t0: 14.1, t1: 16.2, actor: 'pf', dribble: true },
    { kind: 'pass', t0: 16.2, t1: 16.8, from: 'pf', to: 'c' },
    { kind: 'hold', t0: 16.8, t1: 17.1, actor: 'c' },
    { kind: 'shot', t0: 17.1, t1: 17.7, from: 'c', made: true },
  ],
  calls: [
    { t: 5.0, until: 8.4, kind: 'turnover', title: 'Interception', silent: true, outcome: 'x3 a lu la passe : il part seul vers le panier, tout proche.' },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 2.2,
      title: 'Défendre sur 28 mètres',
      body:
        "Après un panier, les blancs remettent en jeu sous leur panier, en bas de l'écran. D'habitude, la défense recule et attend. Ici, elle reste : c'est le [[pressing]] tout terrain.",
      focus: ['sf', 'pg', 'x1', 'x2', 'x3'],
      annotations: [{ kind: 'pass', from: [32.9, 94.9], to: [17.9, 86.5] }],
      intents: {
        x1: 'Il laisse le meneur recevoir, mais le pousse vers le côté.',
        sf: 'Il a 5 secondes pour remettre en jeu.',
        x5: 'Dernier rempart : il reste seul près du panier.',
      },
    },
    {
      id: 'trap',
      t0: 2.2,
      t1: 4.2,
      title: 'Le piège contre la ligne',
      body:
        "x1 pousse le meneur vers la ligne de touche, x2 surgit : [[prise à deux|prise-a-deux]]. Le meneur a arrêté son dribble et il est coincé. Le chrono tourne : 8 secondes pour franchir la ligne médiane.",
      focus: ['pg', 'x1', 'x2'],
      annotations: [{ kind: 'cut', path: [[22, 70], [9.6, 79]] }],
      intents: {
        x1: "Il ferme l'intérieur du terrain.",
        x2: 'Il a abandonné l’arrière pour fermer la ligne de touche.',
        pg: "Plus de dribble, deux défenseurs : il ne lui reste qu'une passe difficile.",
      },
    },
    {
      id: 'steal',
      t0: 4.2,
      t1: 8.4,
      title: 'La passe attendue',
      body:
        "Passe en cloche vers l'arrière. x3 l'attendait : [[interception]], et panier facile à trois mètres. Le pressing ne cherche pas à prendre le ballon dans les mains : il provoque une mauvaise passe.",
      focus: ['x3', 'pg', 'sg'],
      intents: {
        x3: 'Il quitte son joueur dès que le piège se ferme et vise la seule passe possible.',
        sg: "Il attend le ballon au lieu de venir à sa rencontre.",
      },
    },
    {
      id: 'break',
      t0: 8.4,
      t1: 14.1,
      title: 'Comment on casse un pressing',
      body:
        "Même pressing, autre réponse. Le meneur ne dribble pas : il passe avant que le piège se ferme, à l'arrière venu au milieu. Une deuxième passe vers l'avant, et trois défenseurs sont éliminés d'un coup.",
      focus: ['pg', 'sg', 'pf', 'x1', 'x2'],
      annotations: [
        { kind: 'pass', from: [15, 85.3], to: [25.9, 71.5] },
        { kind: 'pass', from: [25.9, 71.5], to: [41.9, 45.5] },
      ],
      intents: {
        sg: 'Il vient au ballon, au centre, là où il peut passer des deux côtés.',
        pg: 'Il lâche le ballon tout de suite.',
        pf: 'Il court devant dès que l’arrière se retourne.',
      },
    },
    {
      id: 'price',
      t0: 14.1,
      t1: 21,
      title: 'Le prix du pressing',
      body:
        "Devant, il ne reste presque plus personne : [[2 contre 1|2c1]] face à x5. Il sort sur l'ailier fort, le pivot marque. Presser, c'est parier : on gagne des ballons, mais chaque pressing cassé coûte un panier facile. Et ça fatigue énormément.",
      focus: ['pf', 'c', 'x5', 'x4'],
      annotations: [{ kind: 'pass', from: [35.9, 18.5], to: [22.3, 9.5] }],
      intents: {
        x5: 'Seul contre deux, il doit choisir.',
        pf: 'Il attire x5, puis passe.',
        c: 'Il marque seul sous le panier.',
        x4: 'Il revient, trop tard.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Repli défensif                                                       */
/* ------------------------------------------------------------------ */
export const transitionDefense: Scene = {
  id: 'def-transition',
  kicker: 'Défendre · 04.6',
  title: 'Repli défensif',
  summary: "Le tir est raté, le ballon change de camp. Les trois secondes qui suivent décident si l'adversaire aura un panier gratuit.",
  duration: 12,
  view: 'full',
  footballBridge:
    "La transition attaque-défense : on protège d'abord l'axe et le but, on ralentit le porteur, et seulement ensuite on retrouve son joueur.",
  watchFor: [
    "Au moment du tir, regardez les défenseurs du haut : reculent-ils déjà ?",
    "Un joueur qui discute avec l'arbitre après un tir raté laisse son équipe défendre à quatre.",
    "Les analystes comptent les points encaissés en contre-attaque : c'est la mesure du repli d'une équipe.",
  ],
  actors: [
    player('pg', kf([0, 21, 70], [1.5, 17, 72], [2.3, 17, 72], [4.8, 23, 42], [6.4, 25, 32], [12, 25, 32])),
    player('sg', kf([0, 37, 76], [1.4, 37, 76], [5.2, 44, 34], [6.6, 43, 22], [12, 43, 22])),
    player('sf', kf([0, 12, 76], [1.4, 12, 76], [5.0, 5, 34], [6.4, 7, 22], [12, 7, 22])),
    player('pf', kf([0, 30.6, 80.6], [1.8, 30.6, 80.6], [7.2, 37, 24], [8.8, 46.6, 5], [12, 46.6, 5])),
    player('c', kf([0, 23, 84.6], [1.6, 23, 84.6], [7.8, 17, 20], [8.8, 16, 9], [12, 16, 9])),
    player('x1', kf([0, 25, 63], [1.0, 25, 60], [3.4, 24, 38], [4.8, 24, 32], [6.4, 25, 28.4], [12, 25, 28.4])),
    player('x2', kf([0, 40, 66], [0.8, 39, 63], [3.8, 27, 16], [4.6, 25.4, 10], [5.8, 25.4, 10], [7.2, 39.4, 19.6], [12, 39.4, 19.6])),
    player('x3', kf([0, 8, 73], [1.0, 8.6, 72], [4.8, 12.6, 24], [6.2, 11, 19.6], [12, 11, 19.6])),
    player('x4', kf([0, 34, 84], [1.2, 34, 83], [5.6, 33, 22], [6.6, 33, 11], [8.4, 42, 7.4], [12, 42, 7.4])),
    player('x5', kf([0, 18, 87], [1.2, 18, 86], [5.8, 21.6, 22], [6.6, 21.6, 10], [8.8, 18.8, 8], [12, 18.8, 8])),
  ],
  ball: [
    { kind: 'loose', t0: 0, t1: 0.7, from: [25, 88.75], to: 'c' },
    { kind: 'hold', t0: 0.7, t1: 1.5, actor: 'c' },
    { kind: 'pass', t0: 1.5, t1: 2.2, from: 'c', to: 'pg' },
    { kind: 'hold', t0: 2.2, t1: 12, actor: 'pg', dribble: true },
  ],
  steps: [
    {
      id: 'lost',
      t0: 0,
      t1: 1.5,
      title: 'Le ballon change de camp',
      body:
        "Les bleus viennent de rater un tir, en bas de l'écran. Le pivot blanc prend le [[rebond]]. À cet instant, les bleus doivent oublier leur attaque : le [[repli]] commence avant même que l'adversaire ait passé.",
      focus: ['c', 'x1', 'x2'],
      intents: {
        x1: 'Il est resté en haut pendant le tir, exprès : il recule déjà.',
        x2: 'Il part tout droit vers son panier.',
        c: 'Il cherche le meneur pour lancer la contre-attaque.',
      },
    },
    {
      id: 'sprint',
      t0: 1.5,
      t1: 3.6,
      title: 'Sprinter vers son panier',
      body:
        "Personne ne cherche son joueur : les cinq bleus courent vers la raquette, par le chemin le plus court. Pendant cette [[transition]], l'attaque espère un [[surnombre]]. Le but est d'être au moins aussi nombreux qu'elle.",
      focus: ['x1', 'x2', 'x3', 'x4', 'x5'],
      annotations: [
        { kind: 'cut', path: [[39, 63], [25.4, 10]] },
        { kind: 'cut', path: [[8.6, 72], [12.6, 24]] },
      ],
      intents: {
        x4: "Parti de plus loin, il doit courir plus vite que l'ailier fort.",
        x5: 'Il traverse tout le terrain.',
      },
    },
    {
      id: 'roles',
      t0: 3.6,
      t1: 5.6,
      title: 'Le panier, puis le ballon',
      body:
        "Les deux premiers revenus se partagent le travail. x2 protège le cercle : pas de [[layup]] facile. x1 va au-devant du meneur pour le ralentir. Peu importe qui défend sur qui d'habitude : on garde d'abord ce qui est dangereux.",
      focus: ['x1', 'x2', 'pg'],
      highlight: ['paint'],
      intents: {
        x2: 'Il se place devant le cercle, même si l’arrière est seul sur son aile.',
        x1: "Il oblige le meneur à lever la tête et à ralentir.",
        pg: 'Il cherche une passe vers l’avant, et ne la trouve pas.',
      },
    },
    {
      id: 'match',
      t0: 5.6,
      t1: 8.8,
      title: 'Retrouver les joueurs',
      body:
        "x4 et x5 arrivent dans la raquette : x2 peut sortir sur l'arrière. Chacun crie le nom du joueur qu'il prend, pour que personne ne soit oublié. Les tireurs sur les ailes sont les plus urgents.",
      focus: ['x2', 'x4', 'x5', 'sg'],
      annotations: [{ kind: 'cut', path: [[25.4, 10], [39.4, 19.6]] }],
      intents: {
        x2: "Le cercle est gardé : il file vers l'arrière.",
        x5: 'Il retrouve le pivot.',
        x4: "Il suit l'ailier fort jusqu'au corner.",
      },
    },
    {
      id: 'recap',
      t0: 8.8,
      t1: 12,
      title: 'Cinq contre cinq : repli gagné',
      body:
        "Le meneur doit installer une attaque normale. Rien de spectaculaire, aucune statistique individuelle, et pourtant deux points viennent d'être évités. Dans l'ordre : sprinter, protéger le panier, arrêter le ballon, retrouver les joueurs.",
    },
  ],
}
