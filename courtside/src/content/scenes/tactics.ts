import type { Scene } from '../../engine/types'
import { kf, player } from './helpers'

/*
 * Module 03 — actions collectives (hors pick and roll / pick and pop).
 * Rappel des coordonnées : demi-terrain 50 × 47 ft, panier attaqué en haut (25 ; 5,25).
 */

/* ------------------------------------------------------------------ */
/* Give and go                                                          */
/* ------------------------------------------------------------------ */
export const giveAndGo: Scene = {
  id: 'give-and-go',
  kicker: 'Action collective · 03.3',
  title: 'Give and go',
  summary: "Passer, puis couper vers le panier pour recevoir en retour. La combinaison la plus simple du basket, et l'une des plus efficaces.",
  duration: 9,
  footballBridge:
    "C'est le une-deux, exactement. On donne, on file dans le dos du défenseur qui a regardé le ballon, on reçoit en retour.",
  watchFor: [
    "Juste après sa passe, regardez le passeur : s'il démarre fort vers le panier, c'est un give and go.",
    "Le défenseur qui tourne la tête pour suivre le ballon est la cible : il perd son joueur de vue.",
    "La passe en retour est souvent une passe à terre, plus difficile à intercepter.",
  ],
  actors: [
    player('pg', kf([0, 20, 31], [2.2, 20, 31], [2.7, 22.4, 31.8], [3.3, 19.4, 25.2], [3.9, 20.6, 16.4], [4.5, 22.6, 10.4], [4.9, 23.8, 7.6], [9, 23.8, 7.6])),
    player('sg', kf([0, 43, 22], [9, 43, 22])),
    player('sf', kf([0, 6.5, 22], [1.4, 6.5, 22], [2.0, 7, 23], [9, 7, 23])),
    player('pf', kf([0, 47.4, 3.8], [9, 47.4, 3.8])),
    player('c', kf([0, 34, 8.8], [9, 34, 8.8])),
    player('x1', kf([0, 21, 28.4], [2.1, 21, 28.4], [2.6, 18.8, 27.6], [3.3, 18.6, 27], [3.9, 18.8, 21.4], [4.6, 20.4, 14], [9, 20.8, 13.2])),
    player('x2', kf([0, 41, 20.4], [9, 41, 20.4])),
    player('x3', kf([0, 8.6, 20.2], [2.0, 8.8, 21.2], [9, 8.8, 21.2])),
    player('x4', kf([0, 44.4, 6.4], [9, 44.4, 6.4])),
    player('x5', kf([0, 32, 8], [3.9, 32, 8], [4.7, 28.2, 7.4], [9, 28.2, 7.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.5, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 1.5, t1: 2.05, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 2.05, t1: 3.9, actor: 'sf' },
    { kind: 'pass', t0: 3.9, t1: 4.5, from: 'sf', to: 'pg' },
    { kind: 'hold', t0: 4.5, t1: 4.85, actor: 'pg' },
    { kind: 'shot', t0: 4.85, t1: 5.4, from: 'pg', made: true },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 1.5,
      title: 'Le côté gauche est libre',
      body:
        "Le [[meneur]] a le ballon, l'[[ailier]] est sur l'aile gauche. Le pivot et les autres sont à droite : tout le côté gauche, entre le meneur et le panier, est vide.",
      focus: ['pg', 'sf', 'x1'],
      intents: {
        pg: 'Il repère l’espace vide entre lui et le panier.',
        sf: "Il s'est écarté sur l'aile pour être une cible de passe.",
        c: 'Il reste à droite pour laisser le côté gauche libre.',
      },
    },
    {
      id: 'give',
      t0: 1.5,
      t1: 2.6,
      title: '« Give » : la passe',
      body:
        "Le meneur passe à l'ailier. Son défenseur, x1, fait ce que font presque tous les défenseurs : il tourne la tête pour suivre le ballon.",
      focus: ['pg', 'sf', 'x1'],
      annotations: [{ kind: 'pass', from: [20.9, 31.5], to: [7.4, 22.6] }],
      intents: {
        pg: 'Il passe, puis fait un petit pas loin du panier pour endormir x1.',
        x1: 'Il regarde le ballon partir et se décale vers lui : il perd le meneur de vue.',
      },
    },
    {
      id: 'go',
      t0: 2.6,
      t1: 3.9,
      title: '« Go » : couper vers le panier',
      body:
        "Le meneur [[coupe|couper]] d'un coup vers le panier, devant x1 qui regardait ailleurs. Il gagne un pas, et un pas suffit.",
      focus: ['pg', 'x1', 'sf'],
      annotations: [{ kind: 'cut', path: [[22.4, 31.8], [19.4, 25.2], [20.6, 16.4], [22.6, 10.4]] }],
      intents: {
        pg: 'Il sprinte vers le panier, main tendue pour demander le ballon.',
        x1: 'Il réagit trop tard et court derrière.',
        sf: 'Il garde le ballon en [[triple menace|triple-menace]] et attend que le meneur soit démarqué.',
      },
    },
    {
      id: 'return',
      t0: 3.9,
      t1: 4.85,
      title: 'La passe en retour',
      body:
        "L'ailier lui rend le ballon dans la course. La passe arrive devant le meneur, là où il va, pas là où il est.",
      focus: ['pg', 'sf', 'x5'],
      annotations: [{ kind: 'pass', from: [7.4, 22.6], to: [23.2, 10.9] }],
      intents: {
        sf: 'Il passe en avance, dans la course.',
        pg: 'Il reçoit lancé, déjà près du panier.',
        x5: "Il quitte le pivot pour aider, mais il part de loin.",
      },
    },
    {
      id: 'finish',
      t0: 4.85,
      t1: 9,
      title: 'Layup',
      body:
        "Le meneur termine en [[layup]]. Deux passes, une course : le give and go punit le défenseur qui regarde le ballon au lieu de son joueur. C'est la première combinaison qu'on apprend, et elle marche encore en NBA.",
      focus: ['pg'],
      intents: {
        pg: 'Il finit avant que x5 arrive.',
        sf: 'Passe décisive.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Backdoor cut                                                         */
/* ------------------------------------------------------------------ */
export const backdoor: Scene = {
  id: 'backdoor',
  kicker: 'Action collective · 03.9',
  title: 'Backdoor cut',
  summary: "Quand un défenseur coupe la ligne de passe, l'attaquant part dans son dos, vers le panier.",
  duration: 8,
  footballBridge:
    "L'appel dans le dos de la défense : le défenseur joue l'anticipation pour couper la passe vers les pieds, l'attaquant part dans la profondeur.",
  watchFor: [
    "Un défenseur collé, la main tendue entre son joueur et le ballon : le backdoor est possible.",
    "L'attaquant fait deux pas vers le ballon, puis repart d'un coup vers le panier.",
    "La passe est presque toujours à terre ou lobée, pour passer sous ou au-dessus du bras du défenseur.",
  ],
  actors: [
    player('pg', kf([0, 30, 31], [8, 30, 31])),
    player('sg', kf([0, 42, 22], [1.0, 42, 22], [1.7, 41, 25.2], [1.95, 40.8, 25.6], [2.6, 37.2, 17.2], [3.25, 31.4, 10], [3.6, 28.4, 7.4], [8, 28.4, 7.4])),
    player('sf', kf([0, 8, 23], [8, 8, 23])),
    player('pf', kf([0, 2.6, 3.8], [8, 2.6, 3.8])),
    player('c', kf([0, 16.4, 9], [8, 16.4, 9])),
    player('x1', kf([0, 29.4, 28.3], [8, 29.4, 28.3])),
    player('x2', kf([0, 39.6, 23.4], [1.0, 39.6, 23.4], [1.75, 38.8, 26.6], [2.1, 38.8, 26.6], [2.8, 36.4, 20.4], [3.6, 30.6, 11.4], [4.2, 30, 10.2], [8, 30, 10.2])),
    player('x3', kf([0, 10, 21], [8, 10, 21])),
    player('x4', kf([0, 5, 6.4], [8, 5, 6.4])),
    player('x5', kf([0, 18.2, 8.2], [2.8, 18.2, 8.2], [3.7, 22.6, 7.6], [8, 22.6, 7.6])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 2.6, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 2.6, t1: 3.25, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 3.25, t1: 3.6, actor: 'sg' },
    { kind: 'shot', t0: 3.6, t1: 4.1, from: 'sg', made: true },
  ],
  steps: [
    {
      id: 'deny',
      t0: 0,
      t1: 1.0,
      title: 'Le défenseur coupe la ligne de passe',
      body:
        "x2 défend de façon agressive : il se place entre l'[[arrière|arriere]] et le ballon, bras tendu, pour empêcher la passe. Il est sur la [[ligne de passe|ligne-de-passe]]. Mais il tourne à moitié le dos au panier.",
      focus: ['sg', 'x2', 'pg'],
      annotations: [{ kind: 'label', at: [35.4, 29.4], text: 'passe coupée' }],
      intents: {
        x2: "Il bloque la passe directe. Il ne voit pas l'espace dans son dos.",
        sg: "Il ne peut pas recevoir là où il est.",
        pg: "Il attend sans forcer la passe.",
      },
    },
    {
      id: 'fake',
      t0: 1.0,
      t1: 1.95,
      title: 'Faire monter le défenseur',
      body:
        "L'arrière fait deux pas vers le ballon, comme pour venir le chercher. x2 le suit pour continuer à couper la passe… et s'éloigne encore plus du panier.",
      focus: ['sg', 'x2'],
      annotations: [{ kind: 'cut', path: [[42, 22], [41, 25.2]] }],
      intents: {
        sg: 'Il monte vers le ballon pour attirer x2 plus haut.',
        x2: 'Il monte avec lui, toujours sur la ligne de passe.',
      },
    },
    {
      id: 'cut',
      t0: 1.95,
      t1: 2.6,
      title: 'Couper dans son dos',
      body:
        "D'un coup, l'arrière plante son pied et repart vers le panier, derrière x2. C'est le *backdoor* : la « porte de derrière ». x2 est tourné du mauvais côté.",
      focus: ['sg', 'x2'],
      annotations: [{ kind: 'cut', path: [[40.8, 25.6], [37.2, 17.2], [31.4, 10], [28.4, 7.4]] }],
      intents: {
        sg: 'Il change de direction en un appui et sprinte vers le cercle.',
        x2: 'Il doit se retourner pour le suivre : trop tard.',
      },
    },
    {
      id: 'pass',
      t0: 2.6,
      t1: 3.6,
      title: 'La passe à terre',
      body:
        "Le meneur passe à terre, sous le bras de x2. Le timing compte : la passe part au moment où l'arrière démarre, pas quand il arrive.",
      focus: ['pg', 'sg', 'x5'],
      annotations: [{ kind: 'pass', from: [30.9, 31.5], to: [32.3, 10.5] }],
      intents: {
        pg: 'Il a vu x2 trop haut. Il passe dès le démarrage.',
        x5: "Il quitte son joueur pour aider, mais il arrive en retard.",
      },
    },
    {
      id: 'finish',
      t0: 3.6,
      t1: 8,
      title: 'Punir la défense agressive',
      body:
        "Layup facile. Le backdoor est la réponse naturelle à un défenseur qui coupe les lignes de passe : plus il est agressif, plus l'espace dans son dos est grand.",
      focus: ['sg'],
      intents: {
        sg: 'Il marque seul sous le panier.',
        x2: "La prochaine fois, il défendra moins haut… et l'arrière recevra plus facilement.",
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Fast break (terrain entier, panier défendu en bas)                   */
/* ------------------------------------------------------------------ */
export const fastBreak: Scene = {
  id: 'fast-break',
  kicker: 'Action collective · 03.4',
  title: 'Fast break',
  summary: "La contre-attaque : récupérer le ballon et attaquer l'autre panier avant que la défense soit replacée.",
  duration: 9,
  view: 'full',
  footballBridge:
    "La contre-attaque après une récupération : on attaque vite, en largeur, en surnombre, avant que le bloc adverse se replace.",
  watchFor: [
    "Après un rebond défensif, comptez les joueurs de chaque équipe qui dépassent la ligne médiane : un surnombre se voit tout de suite.",
    "Les ailiers courent le long des lignes de touche : ils « remplissent les couloirs » pour écarter les défenseurs.",
    "Le meneur au centre attaque le défenseur le plus haut : il le force à choisir.",
  ],
  actors: [
    player('pg', kf([0, 36, 80], [1.0, 40, 77], [1.5, 41, 75.5], [2.6, 33, 62], [3.6, 25.5, 46], [4.4, 25, 30], [4.9, 25, 25], [9, 25, 24.6])),
    player('sg', kf([0, 10, 82], [0.6, 10, 82], [2.2, 4.4, 60], [3.6, 4, 36], [4.8, 6, 16], [9, 6, 13])),
    player('sf', kf([0, 40, 85], [0.6, 40, 84], [2.2, 46, 62], [3.6, 46, 36], [4.6, 44, 18], [5.3, 37, 9.6], [5.7, 31.8, 6.8], [9, 31.8, 6.8])),
    player('pf', kf([0, 18, 86], [0.8, 18, 85], [3.2, 16, 62], [6, 18, 42], [9, 18, 36])),
    player('c', kf([0, 27, 86.5], [0.6, 25.4, 84.4], [1.2, 25.4, 84], [3.6, 25, 63], [6, 25, 44], [9, 25, 38])),
    player('x1', kf([0, 24, 60], [1.5, 25, 48], [3.0, 25, 30], [4.4, 25, 19.4], [4.9, 24.6, 18.4], [9, 24.6, 18.4])),
    player('x2', kf([0, 20, 52], [1.5, 20.6, 40], [3.2, 24, 22], [4.6, 27, 10], [5.7, 29.8, 8.4], [9, 29.8, 8.4])),
    player('x3', kf([0, 38, 80], [0.8, 38, 79], [2.6, 40, 62], [4.6, 40, 42], [6, 40, 30], [9, 40, 26])),
    player('x4', kf([0, 14, 80], [0.8, 14, 79], [2.6, 14, 60], [4.8, 15, 40], [9, 16, 30])),
    player('x5', kf([0, 29, 88], [0.8, 29, 87], [2.6, 28.4, 70], [5, 27, 50], [9, 27, 36])),
  ],
  ball: [
    { kind: 'loose', t0: 0, t1: 0.6, from: [25, 88.75], to: 'c' },
    { kind: 'hold', t0: 0.6, t1: 1.0, actor: 'c' },
    { kind: 'pass', t0: 1.0, t1: 1.5, from: 'c', to: 'pg' },
    { kind: 'hold', t0: 1.5, t1: 4.9, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 4.9, t1: 5.4, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 5.4, t1: 5.7, actor: 'sf' },
    { kind: 'shot', t0: 5.7, t1: 6.2, from: 'sf', made: true },
  ],
  steps: [
    {
      id: 'rebound',
      t0: 0,
      t1: 1.0,
      title: 'Le rebond défensif lance tout',
      body:
        "Vue du terrain entier : l'équipe blanche défendait le panier du bas. L'adversaire rate son tir, le [[pivot]] prend le [[rebond]]. À cet instant, les cinq défenseurs adverses sont encore en position d'attaque, loin de leur panier.",
      focus: ['c', 'pg'],
      intents: {
        c: 'Il capte le rebond et cherche tout de suite le meneur.',
        pg: "Il s'écarte vers la ligne de touche pour recevoir.",
        x1: "Lui est resté en arrière par prudence : il sera le premier défenseur.",
      },
    },
    {
      id: 'outlet',
      t0: 1.0,
      t1: 1.5,
      title: 'La première passe',
      body:
        "Le pivot passe aussitôt au meneur sur le côté. Cette première passe, rapide, vaut plus qu'un dribble : le ballon va toujours plus vite que les joueurs.",
      focus: ['c', 'pg'],
      annotations: [{ kind: 'pass', from: [26.3, 84.9], to: [41.9, 76] }],
      intents: {
        c: "Il ne dribble pas : il passe immédiatement.",
        pg: 'Il reçoit déjà tourné vers l’autre panier.',
      },
    },
    {
      id: 'lanes',
      t0: 1.5,
      t1: 3.8,
      title: 'Remplir les couloirs',
      body:
        "Le meneur remonte au centre. Les deux ailiers sprintent le long des lignes de touche : ils occupent les « couloirs ». Ainsi écartés, ils obligent les deux défenseurs replacés à couvrir toute la largeur.",
      highlight: ['backcourt'],
      annotations: [
        { kind: 'cut', path: [[10, 82], [4.4, 60], [4, 36], [6, 16]] },
        { kind: 'cut', path: [[40, 84], [46, 62], [46, 36], [44, 18]] },
        { kind: 'dribble', path: [[41, 75.5], [33, 62], [25.5, 46], [25, 30]] },
      ],
      intents: {
        pg: 'Il remonte au centre, en pleine vitesse.',
        sg: 'Il court le long de la ligne de touche gauche.',
        sf: 'Il court le long de la ligne de touche droite.',
        x1: 'Il recule vers son panier en surveillant le meneur.',
        x2: 'Il recule pour protéger le cercle.',
      },
    },
    {
      id: 'numbers',
      t0: 3.8,
      t1: 4.9,
      title: 'Trois contre deux',
      body:
        "Trois attaquants arrivent face à deux défenseurs : c'est un [[surnombre]]. Le meneur attaque x1, qui doit sortir pour l'arrêter. x2 reste seul pour défendre deux ailiers.",
      focus: ['pg', 'sg', 'sf', 'x1', 'x2'],
      annotations: [{ kind: 'label', at: [25, 36.5], text: '3 contre 2' }],
      intents: {
        pg: 'Il fonce vers x1 pour le fixer.',
        x1: "Il doit stopper le meneur, sinon c'est un layup.",
        x2: 'Il est seul face à deux ailiers. Il se place entre eux.',
        sf: 'Il plonge vers le panier en coupant vers l’intérieur.',
      },
    },
    {
      id: 'finish',
      t0: 4.9,
      t1: 9,
      title: 'La passe au joueur libre',
      body:
        "x2 doit choisir : il reste au centre, l'ailier droit est libre. Le meneur lui passe, layup. En [[transition]], marquer coûte deux passes et quelques secondes. Face à une défense replacée, il en faut souvent bien plus.",
      focus: ['pg', 'sf', 'x2'],
      annotations: [{ kind: 'pass', from: [25.9, 25.4], to: [37.9, 10.1] }],
      intents: {
        pg: "Il passe au moment où x2 s'engage.",
        sf: 'Il finit en layup avant le retour de x2.',
        x2: 'Il ne pouvait pas défendre deux joueurs à la fois.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Isolation                                                            */
/* ------------------------------------------------------------------ */
export const isolation: Scene = {
  id: 'isolation',
  kicker: 'Action collective · 03.5',
  title: 'Isolation',
  summary: "On vide un côté du terrain et on laisse la star seule face à son défenseur.",
  duration: 9,
  footballBridge:
    "C'est donner le ballon à son meilleur dribbleur sur un côté vidé, pour qu'il prenne son défenseur en un contre un : tout le monde dégage l'espace pour lui.",
  watchFor: [
    "Quatre attaquants se regroupent d'un côté, un seul reste de l'autre avec le ballon : c'est une isolation.",
    "Elle arrive souvent en fin de match, ou quand l'attaque a trouvé un [[mismatch]].",
    "Les coéquipiers restent loin, mais prêts à recevoir si un défenseur vient aider.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [1.0, 25, 31], [2.4, 17, 32], [9, 15.4, 32])),
    player('sg', kf([0, 2.6, 3.8], [9, 2.6, 3.8])),
    player('sf', kf([0, 43, 19], [1.6, 42.4, 22.6], [2.3, 42.4, 22.6], [2.6, 40.8, 21.4], [3.0, 42.4, 22.6], [3.7, 37.6, 18.4], [4.4, 32.6, 15.6], [4.6, 31.8, 15.2], [9, 31.8, 15.2])),
    player('pf', kf([0, 7.5, 23], [9, 7.5, 23])),
    player('c', kf([0, 16.4, 9], [9, 16.4, 9])),
    player('x1', kf([0, 25, 28.3], [1.0, 25, 28.3], [2.4, 18.2, 29.6], [9, 17, 29.8])),
    player('x2', kf([0, 5, 6.4], [9, 5, 6.4])),
    player('x3', kf([0, 40.6, 19.6], [1.6, 40.4, 20.6], [2.6, 39.6, 19.6], [3.0, 40.2, 20.2], [3.9, 37, 16.6], [4.6, 33.8, 14], [5.0, 33.4, 13.8], [9, 33.4, 13.8])),
    player('x4', kf([0, 9.6, 20.6], [9, 9.6, 20.6])),
    player('x5', kf([0, 18.2, 8.2], [3.6, 18.2, 8.2], [4.4, 21.4, 9.4], [9, 21.4, 9.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.0, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 1.0, t1: 1.6, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 1.6, t1: 3.0, actor: 'sf' },
    { kind: 'hold', t0: 3.0, t1: 4.6, actor: 'sf', dribble: true },
    { kind: 'shot', t0: 4.6, t1: 5.6, from: 'sf', made: true },
  ],
  steps: [
    {
      id: 'clear',
      t0: 0,
      t1: 1.6,
      title: 'Vider un côté',
      body:
        "Le meneur passe à l'[[ailier]], le meilleur attaquant de l'équipe, et s'en va de l'autre côté. Les quatre autres attaquants sont maintenant à gauche : le côté droit est vide. C'est une [[isolation]].",
      annotations: [
        { kind: 'pass', from: [25.9, 31.5], to: [43.2, 23.1] },
        { kind: 'cut', path: [[25, 31], [17, 32]] },
        { kind: 'area', center: [40, 13], rx: 9, ry: 11, label: 'côté vidé' },
      ],
      intents: {
        pg: "Il passe puis s'éloigne, en emmenant son défenseur avec lui.",
        sf: "Il reçoit seul sur son côté : c'est son action.",
        pf: 'Il reste loin, côté gauche.',
        c: 'Il reste côté gauche : son défenseur, x5, est loin de l’action.',
      },
    },
    {
      id: 'duel',
      t0: 1.6,
      t1: 3.0,
      title: 'Un contre un',
      body:
        "L'ailier fait face à x3 en [[triple menace|triple-menace]]. Aucun défenseur ne peut aider vite : ils sont tous à plusieurs mètres, occupés avec leurs joueurs.",
      focus: ['sf', 'x3'],
      intents: {
        sf: "Il teste x3 d'un petit pas d'appel vers le panier.",
        x3: "Il sait qu'il est seul. Il recule d'un pas sur la feinte.",
      },
    },
    {
      id: 'attack',
      t0: 3.0,
      t1: 4.6,
      title: 'Attaquer le milieu',
      body:
        "L'ailier part en dribble vers le milieu et s'arrête net avant la raquette, à mi-distance. x3 le suit mais doit freiner, avec un temps de retard.",
      focus: ['sf', 'x3', 'x5'],
      annotations: [{ kind: 'dribble', path: [[42.4, 22.6], [37.6, 18.4], [32.6, 15.6]] }],
      intents: {
        sf: "Il attaque, puis s'arrête d'un coup pour se créer un tir.",
        x3: 'Il court à côté de lui et ne peut pas freiner aussi vite.',
        x5: "Il hésite : s'il aide, le pivot sera seul.",
      },
    },
    {
      id: 'shot',
      t0: 4.6,
      t1: 9,
      title: 'Le tir de la star',
      body:
        "Tir à mi-distance réussi. L'isolation est critiquée car elle laisse quatre joueurs immobiles, mais elle reste précieuse : en fin de match, face à une bonne défense, ou quand l'attaque a trouvé un [[mismatch]].",
      focus: ['sf'],
      intents: {
        sf: 'Il tire au-dessus de x3, qui arrive trop tard.',
        pg: 'Il est resté prêt à recevoir si x1 était venu aider.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Off-ball movement                                                    */
/* ------------------------------------------------------------------ */
export const offBall: Scene = {
  id: 'off-ball',
  kicker: 'Action collective · 03.6',
  title: 'Off-ball movement',
  summary: "Le jeu sans ballon : quand le porteur attaque, ses coéquipiers bougent pour se placer là où la défense ne peut plus être.",
  duration: 10,
  footballBridge:
    "Les appels et les décrochages des joueurs sans ballon : quand le porteur avance, les autres se déplacent dans les espaces que la défense abandonne.",
  watchFor: [
    "Ne suivez pas le ballon : regardez le joueur dans le corner quand son coéquipier pénètre vers lui.",
    "Un défenseur qui quitte son joueur pour aider : son joueur doit bouger pour devenir une cible de passe.",
    "Les grands se glissent souvent le long de la ligne de fond pour recevoir une passe courte sous le panier.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [1.4, 25, 31], [2.4, 31, 24], [3.4, 35, 15.6], [4.2, 36.2, 13.4], [10, 36.2, 13.4])),
    player('sg', kf([0, 2.6, 3.8], [10, 2.6, 3.8])),
    player('sf', kf([0, 47.4, 3.8], [2.6, 47.4, 3.8], [3.4, 46.6, 12], [4.2, 44.2, 19.6], [10, 44.2, 19.6])),
    player('pf', kf([0, 8, 23], [10, 8, 23])),
    player('c', kf([0, 17.6, 19], [2.4, 17.6, 19], [3.6, 19.6, 8], [4.2, 20, 5.6], [10, 20, 5.6])),
    player('x1', kf([0, 25, 28.3], [1.4, 25, 28.3], [2.4, 29.6, 22.4], [3.4, 33, 16.4], [4.2, 33.4, 15.2], [10, 33.4, 15.2])),
    player('x2', kf([0, 5.4, 7], [2.4, 5.4, 7], [3.4, 8, 9], [10, 8, 9])),
    player('x3', kf([0, 44.4, 6.4], [2.4, 44.4, 6.4], [3.4, 39.4, 10.6], [4.4, 39.2, 11.2], [5.4, 42.4, 17.6], [10, 42.4, 17.6])),
    player('x4', kf([0, 10.4, 21], [2.4, 10.4, 21], [3.4, 13, 19.6], [10, 13, 19.6])),
    player('x5', kf([0, 19.6, 16.6], [2.4, 19.6, 16.6], [3.6, 23, 9.8], [10, 23, 9.8])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 4.3, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 4.3, t1: 4.9, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 4.9, t1: 5.3, actor: 'sf' },
    { kind: 'shot', t0: 5.3, t1: 6.4, from: 'sf', made: true },
  ],
  steps: [
    {
      id: 'still',
      t0: 0,
      t1: 1.4,
      title: 'Quatre joueurs sur cinq sans ballon',
      body:
        "À chaque instant, quatre attaquants n'ont pas le ballon. Ce qu'ils font de ces secondes décide souvent de l'action. Ici, l'[[ailier]] est dans le corner droit, le [[pivot]] au coude gauche.",
      intents: {
        pg: 'Il va attaquer côté droit.',
        sf: 'Il attend dans le corner droit.',
        c: 'Il est au coude, loin du panier.',
      },
    },
    {
      id: 'drive',
      t0: 1.4,
      t1: 2.6,
      title: 'Le meneur attaque',
      body:
        "Le meneur pénètre vers la droite. Les défenseurs proches doivent choisir : rester avec leur joueur, ou aider.",
      focus: ['pg', 'x1', 'x3'],
      annotations: [{ kind: 'dribble', path: [[25, 31], [31, 24], [35, 15.6]] }],
      intents: {
        pg: "Il attaque l'espace entre x1 et x3.",
        x3: 'Il commence à quitter le corner pour fermer la route.',
      },
    },
    {
      id: 'move',
      t0: 2.6,
      t1: 4.2,
      title: 'Chacun bouge avec la pénétration',
      body:
        "x3 vient aider : l'ailier remonte le long de la ligne, du corner vers l'aile, pour sortir de son champ de vision et ouvrir une [[ligne de passe|ligne-de-passe]]. Le pivot, lui, plonge le long de la ligne de fond, juste à côté du panier : si son défenseur aide, il est seul pour une passe courte.",
      focus: ['sf', 'c', 'x3', 'x5', 'pg'],
      annotations: [
        { kind: 'cut', path: [[47.4, 3.8], [46.6, 12], [44.2, 19.6]] },
        { kind: 'cut', path: [[17.6, 19], [19.6, 8], [20, 5.6]] },
      ],
      intents: {
        sf: "Il remonte dans le dos de x3, qui regarde le meneur.",
        c: 'Il glisse sous le panier, côté opposé, en solution de passe courte.',
        x3: "Il aide sur le meneur et perd l'ailier de vue.",
        x5: 'Il se rapproche de la raquette, entre le meneur et le pivot.',
      },
    },
    {
      id: 'pass',
      t0: 4.2,
      t1: 5.3,
      title: 'La passe vers le joueur qui a bougé',
      body:
        "Le meneur ressort le ballon vers l'ailier, à l'endroit exact où il s'est déplacé. x3 doit faire demi-tour et courir vers lui.",
      focus: ['pg', 'sf', 'x3'],
      annotations: [{ kind: 'pass', from: [37.1, 13.9], to: [45.1, 20.1] }],
      intents: {
        pg: 'Il sait où sera l’ailier : il passe sans regarder longtemps.',
        x3: 'Il revient vers l’ailier, de trop loin.',
      },
    },
    {
      id: 'shot',
      t0: 5.3,
      t1: 10,
      title: 'Bouger au bon moment',
      body:
        "Tir à 3 points ouvert. Si l'ailier était resté dans le corner, x3 aurait pu aider puis revenir. En bougeant au moment où son défenseur regardait ailleurs, il s'est rendu introuvable.",
      focus: ['sf'],
      intents: {
        sf: 'Il tire dès la réception.',
        c: "Il n'a pas reçu le ballon, mais il a fixé x5 sous le panier.",
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Spacing : mauvais puis bon                                           */
/* ------------------------------------------------------------------ */
export const spacing: Scene = {
  id: 'spacing',
  kicker: 'Action collective · 03.7',
  title: 'Spacing',
  summary: "Pourquoi les attaquants restent loin les uns des autres : la même pénétration, avec et sans espace.",
  duration: 10,
  footballBridge:
    "Comme une équipe qui joue large pour étirer le bloc adverse : plus les défenseurs sont écartés, plus les intervalles entre eux sont grands.",
  watchFor: [
    "Comptez les attaquants derrière la ligne à 3 points : en NBA aujourd'hui, ils sont souvent quatre.",
    "Quand un joueur pénètre, regardez combien de défenseurs peuvent l'atteindre en un pas.",
    "Une raquette encombrée signifie souvent une attaque qui va finir par un tir difficile.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [1.2, 25, 31], [2.8, 25, 19.4], [3.4, 25, 21], [4.6, 25, 30.4], [5.8, 25, 30.4], [6.6, 24.6, 22], [7.3, 23.8, 13.4], [7.6, 24.2, 9.4], [10, 24.2, 9.4])),
    player('sg', kf([0, 12.6, 14.4], [3.6, 12.6, 14.4], [5.4, 2.6, 3.8], [10, 2.6, 3.8])),
    player('sf', kf([0, 36.4, 16], [3.6, 36.4, 16], [5.4, 47.4, 3.8], [10, 47.4, 3.8])),
    player('pf', kf([0, 18.6, 10.6], [3.6, 18.6, 10.6], [5.4, 7.5, 23], [10, 7.5, 23])),
    player('c', kf([0, 30.6, 9], [3.6, 30.6, 9], [5.4, 34, 8.8], [10, 34, 8.8])),
    player('x1', kf([0, 25, 28.3], [1.2, 25, 28.3], [2.8, 25, 23], [3.4, 25, 24], [4.6, 25, 27.8], [5.8, 25, 27.8], [6.6, 25.6, 20], [7.4, 25.4, 13], [10, 25.4, 12.4])),
    player('x2', kf([0, 14.6, 13.4], [1.6, 14.6, 13.4], [2.8, 21.4, 17], [3.6, 16, 14], [5.4, 5.2, 6.6], [6.8, 6.6, 7.6], [10, 6.6, 7.6])),
    player('x3', kf([0, 34.4, 15], [1.6, 34.4, 15], [2.8, 28.8, 17], [3.6, 33, 14.4], [5.4, 44.8, 6.6], [6.8, 43.4, 7.6], [10, 43.4, 7.6])),
    player('x4', kf([0, 20.4, 11.4], [1.6, 20.4, 11.4], [2.8, 24.4, 15], [3.6, 21, 12], [5.4, 10, 21], [6.8, 13.4, 18.4], [10, 13.4, 18.4])),
    player('x5', kf([0, 29, 8.4], [1.6, 29, 8.4], [2.8, 27, 14], [3.6, 29, 9], [5.4, 32, 8], [7.0, 29.2, 8.6], [7.6, 28, 8], [10, 28, 8])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 7.6, actor: 'pg', dribble: true },
    { kind: 'shot', t0: 7.6, t1: 8.1, from: 'pg', made: true },
  ],
  steps: [
    {
      id: 'bad',
      t0: 0,
      t1: 1.2,
      title: 'Mauvais placement : tout le monde près du panier',
      body:
        "Quatre attaquants sont serrés autour de la raquette. Leurs défenseurs aussi : chacun est à deux pas de la route du meneur.",
      highlight: ['paint'],
      intents: {
        sg: "Il est trop près du panier : son défenseur peut l'oublier une seconde sans risque.",
        sf: 'Même problème de l’autre côté.',
      },
    },
    {
      id: 'wall',
      t0: 1.2,
      t1: 3.6,
      title: 'Le mur',
      body:
        "Le meneur pénètre. En un pas, trois défenseurs viennent fermer la raquette : c'est un mur. Il doit ressortir sans avoir rien créé.",
      focus: ['pg', 'x2', 'x3', 'x4', 'x5'],
      annotations: [{ kind: 'label', at: [39, 27], text: 'trois aides en un pas' }],
      intents: {
        pg: "Il n'a ni passage ni coéquipier libre : il recule.",
        x2: "Il aide sans risque : son joueur est tout près, il pourra revenir.",
        x3: "Même chose : il ferme la route puis revient.",
      },
    },
    {
      id: 'reset',
      t0: 3.6,
      t1: 5.8,
      title: 'Écarter le jeu',
      body:
        "Les attaquants s'écartent : deux dans les corners, un sur l'aile, le pivot au [[poste bas|poste-bas]]. Leurs défenseurs doivent les suivre. Le centre du terrain se vide. C'est le [[spacing]].",
      annotations: [
        { kind: 'cut', path: [[12.6, 14.4], [2.6, 3.8]] },
        { kind: 'cut', path: [[36.4, 16], [47.4, 3.8]] },
        { kind: 'cut', path: [[18.6, 10.6], [7.5, 23]] },
      ],
      intents: {
        sg: 'Il file dans le corner gauche.',
        sf: 'Il file dans le corner droit.',
        pf: "Il s'écarte sur l'aile gauche.",
        x2: 'Il doit suivre : un tireur seul dans le corner, c’est 3 points.',
      },
    },
    {
      id: 'lane',
      t0: 5.8,
      t1: 7.6,
      title: 'La même pénétration, avec de l’espace',
      body:
        "Même attaque du meneur. Cette fois, pour aider, un défenseur doit faire trois ou quatre pas et laisser un tireur seul. Ils hésitent, et la route du panier reste ouverte.",
      focus: ['pg', 'x1', 'x4', 'x5'],
      annotations: [
        { kind: 'dribble', path: [[25, 30.4], [24.6, 22], [23.8, 13.4]] },
        { kind: 'label', at: [12.6, 14], text: 'aide trop loin' },
      ],
      intents: {
        pg: 'Il attaque tout droit : personne sur sa route.',
        x4: "Il fait un pas pour aider, puis revient : il ne veut pas laisser l'ailier fort seul.",
        x5: 'Il arrive trop tard du poste bas.',
      },
    },
    {
      id: 'finish',
      t0: 7.6,
      t1: 10,
      title: "L'espace est une arme",
      body:
        "Layup. Personne n'a passé le ballon, personne n'a posé d'écran : le simple placement a créé le panier. C'est pour ça que les équipes NBA recherchent des joueurs capables de tirer à 3 points à tous les postes.",
      intents: {
        pg: 'Il marque sans opposition.',
        sg: "Il n'a pas touché le ballon, mais sa position a retenu son défenseur.",
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Double team                                                          */
/* ------------------------------------------------------------------ */
export const doubleTeam: Scene = {
  id: 'double-team',
  kicker: 'Action collective · 03.8',
  title: 'Double team',
  summary: "Deux défenseurs sur le même attaquant : ça le gêne, mais quelqu'un est forcément libre. Toute la question est de le trouver.",
  duration: 9,
  footballBridge:
    "Le pressing à deux sur le porteur : si le ballon sort vite de la pression, l'équipe adverse se retrouve en surnombre ailleurs.",
  watchFor: [
    "Un défenseur quitte son joueur pour aller sur le porteur, souvent un pivot dos au panier : c'est une prise à deux.",
    "Regardez qui est libre juste après : c'est souvent le joueur dont le défenseur est venu doubler.",
    "La passe qui suit la première passe (l'« extra pass ») trouve souvent le tir le plus ouvert.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [9, 25, 31])),
    player('sg', kf([0, 2.6, 3.8], [9, 2.6, 3.8])),
    player('sf', kf([0, 42, 22], [9, 42, 22])),
    player('pf', kf([0, 8, 23], [9, 8, 23])),
    player('c', kf([0, 31, 13], [1.2, 33.8, 9.2], [9, 33.8, 9.2])),
    player('x1', kf([0, 25, 28.2], [3.6, 25, 28.2], [4.6, 39.6, 21.8], [5.5, 31, 27.6], [9, 30, 28.2])),
    player('x2', kf([0, 5, 6.4], [9, 5, 6.4])),
    player('x3', kf([0, 40, 20.4], [1.8, 40, 20.4], [2.8, 36.4, 11.4], [3.4, 36.2, 11.2], [4.4, 39, 17], [9, 39, 17])),
    player('x4', kf([0, 10, 21], [2.6, 10, 21], [3.6, 14, 18], [9, 14, 18])),
    player('x5', kf([0, 30.4, 11.4], [1.2, 32.4, 7.4], [9, 32.4, 7.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.2, actor: 'sf' },
    { kind: 'pass', t0: 1.2, t1: 1.8, from: 'sf', to: 'c' },
    { kind: 'hold', t0: 1.8, t1: 3.4, actor: 'c' },
    { kind: 'pass', t0: 3.4, t1: 4.0, from: 'c', to: 'sf' },
    { kind: 'hold', t0: 4.0, t1: 4.4, actor: 'sf' },
    { kind: 'pass', t0: 4.4, t1: 5.0, from: 'sf', to: 'pg' },
    { kind: 'hold', t0: 5.0, t1: 5.3, actor: 'pg' },
    { kind: 'shot', t0: 5.3, t1: 6.4, from: 'pg', made: true },
  ],
  steps: [
    {
      id: 'entry',
      t0: 0,
      t1: 1.8,
      title: 'Ballon au poste bas',
      body:
        "L'ailier passe au [[pivot]], dos au panier au [[poste bas|poste-bas]]. Seul contre son défenseur, ce pivot est dangereux : la défense décide de doubler.",
      focus: ['sf', 'c', 'x5'],
      annotations: [{ kind: 'pass', from: [42.9, 22.5], to: [34.7, 9.7] }],
      intents: {
        c: 'Il reçoit en scellant son défenseur.',
        sf: 'Il passe au poste, puis reste écarté sur l’aile.',
      },
    },
    {
      id: 'double',
      t0: 1.8,
      t1: 3.4,
      title: 'Deux défenseurs sur un joueur',
      body:
        "x3 quitte l'ailier et fond sur le pivot. Avec x5 dans son dos, le pivot est pris en [[prise à deux|prise-a-deux]]. Il ne peut plus tirer ni dribbler facilement. Mais l'ailier est maintenant seul.",
      focus: ['c', 'x3', 'x5', 'sf'],
      annotations: [{ kind: 'zone', center: [34.2, 9.4], r: 3, label: 'prise à deux', labelPos: 'top' }],
      intents: {
        c: "Il protège le ballon, la tête levée pour voir qui s'est libéré.",
        x3: "Il double le pivot et laisse l'ailier.",
        x5: 'Il reste dans le dos du pivot pour fermer le panier.',
        sf: 'Il ne bouge pas : son défenseur vient de partir.',
      },
    },
    {
      id: 'kick',
      t0: 3.4,
      t1: 4.4,
      title: 'Ressortir le ballon',
      body:
        "Le pivot ressort le ballon vers l'ailier libre. La défense doit tourner : x1 quitte le meneur pour fermer l'ailier, x3 essaie de revenir.",
      focus: ['c', 'sf', 'x1', 'x3'],
      annotations: [{ kind: 'pass', from: [34.7, 9.7], to: [42.9, 22.5] }],
      intents: {
        c: "Il passe dès qu'il sent le second défenseur.",
        x1: "Il abandonne le meneur pour courir vers l'ailier.",
        x3: "Il revient vers l'ailier, trop tard.",
      },
    },
    {
      id: 'extra',
      t0: 4.4,
      t1: 5.3,
      title: 'La passe de plus',
      body:
        "x1 arrive sur l'ailier. Plutôt que de tirer avec un défenseur dans les bras, l'ailier fait une passe de plus vers le meneur, que x1 vient de quitter. Le meneur est complètement seul.",
      focus: ['sf', 'pg', 'x1'],
      annotations: [{ kind: 'pass', from: [42.9, 22.5], to: [25.9, 31.5] }],
      intents: {
        sf: 'Il passe au lieu de tirer : un tir encore plus ouvert existe.',
        pg: "Il est seul : son défenseur vient de partir sur l'ailier.",
        x1: 'Il ne peut pas être à deux endroits.',
      },
    },
    {
      id: 'shot',
      t0: 5.3,
      t1: 9,
      title: 'Quatre contre trois, partout',
      body:
        "Tir à 3 points ouvert. Une prise à deux laisse forcément quatre attaquants contre trois défenseurs. Si le ballon circule plus vite que la défense ne tourne, le tir ouvert arrive toujours.",
      focus: ['pg'],
      intents: {
        pg: 'Il tire sans opposition.',
        c: 'Sa passe a lancé toute la circulation.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Switch et mismatch                                                   */
/* ------------------------------------------------------------------ */
export const mismatch: Scene = {
  id: 'mismatch',
  kicker: 'Action collective · 03.10',
  title: 'Switch et mismatch',
  summary: "Un écran pousse la défense à échanger ses joueurs. Résultat : un petit défenseur doit garder un pivot. L'attaque va droit vers ce duel.",
  duration: 10,
  footballBridge:
    "Comme un attaquant de 1,95 m qui se retrouve marqué par un latéral de 1,70 m sur un corner : l'équipe va chercher ce duel aérien encore et encore.",
  watchFor: [
    "Deux défenseurs qui s'échangent leurs joueurs sur un écran : regardez quel duel ça crée.",
    "Après un switch, un pivot qui file au poste bas en levant la main : il a repéré le petit défenseur.",
    "L'équipe qui défend essaie souvent de « réparer » le mismatch en envoyant un deuxième défenseur.",
  ],
  actors: [
    player('pg', kf([0, 25, 31.3], [2.4, 25, 31.3], [4.0, 22.4, 31.6], [5.0, 21, 30.4], [10, 21, 30.4])),
    player('sg', kf([0, 34, 32], [10, 34, 32])),
    player('sf', kf([0, 43, 22], [10, 43, 22])),
    player('pf', kf([0, 47.4, 3.8], [10, 47.4, 3.8])),
    player('c', kf([0, 31, 9], [1.2, 27.6, 20.5], [2.1, 22.6, 28.6], [3.4, 22.6, 28.6], [4.4, 20.6, 20.4], [5.4, 18.6, 11], [6.0, 18.2, 10], [10, 18.2, 10])),
    player('x1', kf([0, 25.2, 28.4], [2.6, 25.2, 28.4], [3.4, 23.8, 26.2], [4.4, 21.6, 18.6], [5.4, 20, 9.6], [6.0, 19.8, 8.0], [10, 19.8, 8.0])),
    player('x2', kf([0, 33, 29.4], [10, 33, 29.4])),
    player('x3', kf([0, 41, 20.4], [10, 41, 20.4])),
    player('x4', kf([0, 44.4, 6.4], [10, 44.4, 6.4])),
    player('x5', kf([0, 29.6, 8.6], [1.2, 27.4, 15.2], [2.1, 25, 21], [2.8, 24.6, 24.6], [3.6, 23.4, 28.8], [4.4, 21.8, 28.4], [10, 21.8, 28.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 5.4, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 5.4, t1: 6.0, from: 'pg', to: 'c', lob: true },
    { kind: 'hold', t0: 6.0, t1: 6.8, actor: 'c' },
    { kind: 'shot', t0: 6.8, t1: 7.4, from: 'c', made: true },
  ],
  steps: [
    {
      id: 'screen',
      t0: 0,
      t1: 2.6,
      title: "L'écran, comme pour un pick and roll",
      body: "Le [[pivot]] monte poser un [[écran|ecran]] sur x1, le défenseur du meneur. x1 est petit et rapide ; x5, qui défend le pivot, est grand et costaud.",
      focus: ['c', 'pg', 'x1', 'x5'],
      annotations: [{ kind: 'cut', path: [[31, 9], [27.6, 20.5], [22.6, 28.6]], end: 'screen', screenAngle: 70 }],
      intents: { c: "Il pose l'écran sur x1.", x1: 'Il défend le meneur.', x5: 'Il défend le pivot.' },
    },
    {
      id: 'switch',
      t0: 2.6,
      t1: 3.6,
      title: 'Les défenseurs échangent : le switch',
      body:
        "Plutôt que de contourner l'écran, les deux défenseurs échangent leurs joueurs : x5 sort sur le meneur, x1 prend le pivot. C'est un [[switch]]. Le meneur n'a gagné aucun espace… mais regardez les nouveaux duels.",
      focus: ['x1', 'x5', 'c', 'pg'],
      intents: { x5: 'Il prend le meneur.', x1: 'Il prend le pivot.' },
    },
    {
      id: 'mismatch',
      t0: 3.6,
      t1: 5.4,
      title: 'Le petit défend le grand',
      body:
        "x1 mesure environ 1,85 m, le pivot 2,10 m et 25 kg de plus. C'est un [[mismatch]]. Le pivot file au poste bas et place le petit défenseur dans son dos.",
      focus: ['c', 'x1'],
      annotations: [
        { kind: 'cut', path: [[22.6, 28.6], [20.6, 20.4], [18.6, 11], [18.2, 10]] },
        { kind: 'label', at: [11.4, 12], text: '2,10 m contre 1,85 m' },
      ],
      intents: { c: 'Il demande le ballon près du panier, la main levée.', x1: 'Il est trop petit pour le gêner.' },
    },
    {
      id: 'exploit',
      t0: 5.4,
      t1: 7.4,
      title: 'Exploiter le duel',
      body: "Le meneur lobe le ballon au-dessus de x1. Le pivot reçoit, se retourne et marque au-dessus du petit défenseur.",
      focus: ['c', 'x1', 'pg'],
      annotations: [{ kind: 'pass', from: [21.9, 30.9], to: [19.1, 10.5] }],
      intents: { pg: 'Il passe au-dessus du petit défenseur.', c: 'Il marque sans être gêné.' },
    },
    {
      id: 'recap',
      t0: 7.4,
      t1: 10,
      title: 'Pourquoi chercher un mismatch',
      body:
        "Provoquer un mismatch, c'est fabriquer un duel gagné d'avance : un grand contre un petit près du panier, ou un joueur rapide contre un grand lent loin du panier. Les attaques NBA passent beaucoup de temps à le chercher, et les défenses à l'éviter.",
    },
  ],
}
