import type { Scene } from '../../engine/types'
import { kf, player } from './helpers'

/*
 * Module 05 — pertes de balle et violations vues sur le terrain.
 */

/* ------------------------------------------------------------------ */
/* Mauvaise passe                                                       */
/* ------------------------------------------------------------------ */
export const badPass: Scene = {
  id: 'bad-pass',
  kicker: 'Pertes et fautes · 05.1',
  title: 'Mauvaise passe',
  summary: "Une passe vers un endroit où il n'y a personne : le ballon sort, et l'attaque perd sa possession sans avoir tiré.",
  duration: 8,
  footballBridge:
    "La passe dans la course d'un coéquipier qui n'a pas fait l'appel prévu : le ballon file en touche. Le problème est presque toujours un malentendu entre passeur et receveur.",
  watchFor: [
    "Après une mauvaise passe, regardez les deux joueurs concernés : souvent, l'un montre à l'autre où il aurait dû être.",
    "Les passes sans regarder sont spectaculaires quand elles marchent, et coûteuses quand le receveur a bougé.",
    "Une équipe NBA perd en moyenne entre 12 et 15 ballons par match ; les mauvaises passes en sont une grosse part.",
  ],
  calls: [
    {
      t: 3.55,
      kind: 'turnover',
      title: 'Ballon sorti',
      signal: "Coup de sifflet, puis le bras tendu montre le panier que les bleus vont attaquer.",
      outcome: 'Remise en jeu pour les bleus, à l’endroit où le ballon est sorti.',
    },
  ],
  actors: [
    player('pg', kf([0, 25, 31], [1.2, 25, 31], [2.4, 31, 26], [2.8, 32, 25.4], [8, 32, 25.4])),
    player('sg', kf([0, 47.4, 3.8], [1.6, 47.4, 3.8], [2.6, 44.2, 18.8], [8, 44.2, 18.8])),
    player('sf', kf([0, 8, 23], [8, 8, 23])),
    player('pf', kf([0, 2.6, 3.8], [8, 2.6, 3.8])),
    player('c', kf([0, 16.4, 9], [8, 16.4, 9])),
    player('x1', kf([0, 25, 28.3], [1.2, 25, 28.3], [2.4, 30, 23.6], [2.8, 30.8, 23], [8, 30.8, 23])),
    player('x2', kf([0, 44.4, 6.4], [1.6, 44.4, 6.4], [2.6, 42.4, 16.4], [8, 42.4, 16.4])),
    player('x3', kf([0, 10, 21], [8, 10, 21])),
    player('x4', kf([0, 5, 6.4], [8, 5, 6.4])),
    player('x5', kf([0, 18.2, 8.2], [8, 18.2, 8.2])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 2.7, actor: 'pg', dribble: true },
    { kind: 'throw', t0: 2.7, t1: 3.5, from: 'pg', to: [51.3, 1.8] },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 1.6,
      title: "Le meneur attaque, l'arrière attend dans le corner",
      body:
        "Le [[meneur]] pénètre vers la droite. L'[[arrière|arriere]] est dans le corner droit : c'est là que le meneur compte le trouver.",
      focus: ['pg', 'sg'],
      intents: {
        pg: "Il a vu l'arrière dans le corner avant de démarrer.",
        sg: 'Il attend dans le corner… pour l’instant.',
      },
    },
    {
      id: 'move',
      t0: 1.6,
      t1: 2.7,
      title: "L'arrière bouge, le meneur ne le voit pas",
      body:
        "L'arrière remonte vers l'aile pour s'ouvrir un autre angle de passe. Le meneur, tête baissée sur son dribble, ne l'a pas vu partir.",
      focus: ['pg', 'sg', 'x2'],
      annotations: [{ kind: 'cut', path: [[47.4, 3.8], [44.2, 18.8]] }],
      intents: {
        sg: "Il remonte pour s'éloigner de x2. Bonne idée… si le meneur le voit.",
        pg: "Il regarde la défense devant lui, pas son coéquipier.",
      },
    },
    {
      id: 'pass',
      t0: 2.7,
      t1: 3.55,
      title: 'Une passe vers le vide',
      body:
        "Le meneur passe là où l'arrière était, pas là où il est. Personne ne peut attraper le ballon, qui file hors du terrain.",
      focus: ['pg', 'sg'],
      annotations: [{ kind: 'label', at: [44, 4.4], text: 'plus personne' }],
      intents: {
        pg: 'Il passe de mémoire, sans regarder.',
        sg: "Il voit le ballon passer derrière lui.",
      },
    },
    {
      id: 'call',
      t0: 3.55,
      t1: 8,
      title: 'Une perte de balle',
      body:
        "Le ballon est sorti : c'est une [[perte de balle|perte-de-balle]] pour les blancs, comptée au meneur. Les bleus récupèrent le ballon par une [[remise en jeu|remise-en-jeu]]. L'attaque a perdu sa possession sans même tirer.",
      intents: {
        pg: 'Une perte de balle à son compte.',
        sg: "Le malentendu est partagé, mais la statistique va au passeur.",
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Interception                                                         */
/* ------------------------------------------------------------------ */
export const steal: Scene = {
  id: 'steal',
  kicker: 'Pertes et fautes · 05.2',
  title: 'Interception',
  summary: "Le défenseur lit une passe annoncée, coupe sa trajectoire et part seul vers l'autre panier.",
  duration: 8,
  view: 'deep',
  footballBridge:
    "L'interception sur une passe téléphonée, suivie d'une contre-attaque : la perte de balle la plus coûteuse, parce que l'adversaire part lancé.",
  watchFor: [
    "Un passeur qui fixe longtemps son coéquipier avant de passer : les défenseurs attentifs l'ont vu aussi.",
    "Le défenseur qui laisse volontairement un peu d'espace à son joueur tend parfois un piège.",
    "Une interception est souvent suivie d'un panier facile : regardez qui la suit en contre-attaque.",
  ],
  calls: [
    {
      t: 2.3,
      kind: 'turnover',
      silent: true,
      title: 'Interception',
      outcome: "Le jeu continue. Interception pour x3, perte de balle pour le meneur. Les bleus partent en contre-attaque.",
    },
  ],
  actors: [
    player('pg', kf([0, 26, 31], [2.25, 26, 31], [4.0, 24.2, 40], [5.6, 24.6, 48], [8, 24.8, 50])),
    player('sg', kf([0, 43, 22], [2.4, 43, 22], [5, 36, 40], [8, 33, 46])),
    player('sf', kf([0, 7, 23], [2.4, 7, 23], [4.8, 12, 40], [8, 14, 46])),
    player('pf', kf([0, 47.4, 3.8], [2.6, 47.4, 3.8], [5.4, 40, 30], [8, 37, 40])),
    player('c', kf([0, 33.8, 9], [2.6, 33.8, 9], [5.6, 30, 26], [8, 29, 36])),
    player('x1', kf([0, 25.6, 28.3], [2.4, 25.6, 28.3], [5, 30, 42], [8, 31, 50])),
    player('x2', kf([0, 41, 20.4], [2.4, 41, 20.4], [5, 38, 44], [8, 38, 51])),
    player('x3', kf([0, 11.2, 20.4], [1.6, 11.4, 21], [2.25, 13.6, 25.8], [2.8, 16, 31.6], [3.6, 20, 40], [4.4, 23.4, 47.6], [5.2, 25, 52.4], [8, 25, 53])),
    player('x4', kf([0, 44.4, 6.4], [2.6, 44.4, 6.4], [5.6, 42, 34], [8, 40, 44])),
    player('x5', kf([0, 32, 8], [2.6, 32, 8], [6, 32, 30], [8, 31, 40])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.8, actor: 'pg', dribble: true },
    { kind: 'throw', t0: 1.8, t1: 2.25, from: 'pg', to: [14.5, 26.3] },
    { kind: 'hold', t0: 2.25, t1: 8, actor: 'x3', dribble: true },
  ],
  steps: [
    {
      id: 'read',
      t0: 0,
      t1: 1.8,
      title: 'Une passe annoncée',
      body:
        "Le meneur fixe l'ailier depuis plusieurs secondes : tout le monde sait où va partir le ballon. x3 fait semblant de laisser son joueur libre, en restant un peu en retrait.",
      focus: ['pg', 'sf', 'x3'],
      annotations: [{ kind: 'label', at: [17, 31.4], text: 'passe téléphonée' }],
      intents: {
        pg: "Il regarde l'ailier, et seulement lui.",
        x3: "Il reste un peu loin de l'ailier, pour inviter la passe. Il a déjà décidé de sauter dessus.",
        sf: 'Il attend le ballon sans aller à sa rencontre.',
      },
    },
    {
      id: 'jump',
      t0: 1.8,
      t1: 2.3,
      title: 'Le défenseur coupe la trajectoire',
      body:
        "Dès que le ballon part, x3 bondit sur la [[ligne de passe|ligne-de-passe]]. Il est plus près du ballon que le receveur : il l'attrape avant lui.",
      focus: ['x3', 'sf', 'pg'],
      annotations: [{ kind: 'cut', path: [[11.4, 21], [13.6, 25.8]] }],
      intents: {
        x3: 'Il démarre au moment où le passeur lâche le ballon.',
        sf: "Il ne s'est pas avancé vers le ballon : c'est ce qui permet l'interception.",
      },
    },
    {
      id: 'steal',
      t0: 2.3,
      t1: 3.6,
      title: 'Interception',
      body:
        "Pas de coup de sifflet : le ballon change simplement de camp. C'est une [[interception]] pour x3 et une [[perte de balle|perte-de-balle]] pour le meneur. Et x3 est déjà lancé vers l'autre panier.",
      focus: ['x3', 'pg'],
      intents: {
        x3: "Il part en dribble vers l'autre panier, au bas de l'écran.",
        pg: "Il est le plus proche : il doit se retourner et courir.",
      },
    },
    {
      id: 'break',
      t0: 3.6,
      t1: 8,
      title: 'Une perte qui coûte double',
      body:
        "Les blancs étaient tous placés pour attaquer : personne n'est entre x3 et le panier. Une interception enlève une possession à l'attaque et en donne souvent une facile à l'adversaire.",
      highlight: ['backcourt'],
      intents: {
        x3: 'Il file seul vers le panier.',
        pg: 'Il court derrière lui, sans espoir de le rattraper.',
        sg: 'Il repart en défense, trop tard.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Sortie de balle                                                      */
/* ------------------------------------------------------------------ */
export const outOfBounds: Scene = {
  id: 'oob',
  kicker: 'Pertes et fautes · 05.7',
  title: 'Sortie de balle',
  summary: "Un pied sur la ligne suffit : au basket, la ligne fait partie de l'extérieur.",
  duration: 14,
  footballBridge:
    "Attention, c'est l'inverse du football : au foot, un ballon sur la ligne est encore en jeu. Au basket, toucher la ligne, c'est être dehors.",
  watchFor: [
    "Les défenseurs poussent souvent les attaquants vers la ligne de fond ou de touche : c'est une alliée.",
    "Quand le ballon sort après un contact, l'arbitre donne le ballon à l'équipe qui ne l'a pas touché en dernier.",
    "Un joueur peut sauver un ballon qui sort en sautant de l'intérieur et en le renvoyant avant de retomber.",
  ],
  calls: [
    {
      t: 3.65,
      kind: 'violation',
      title: 'Sortie',
      signal: 'Coup de sifflet, puis le bras tendu montre le panier que les bleus vont attaquer.',
      outcome: 'Remise en jeu pour les bleus, depuis la ligne de fond.',
    },
    {
      t: 10.65,
      kind: 'violation',
      title: 'Sortie : touché par x3',
      signal: 'Le bras tendu montre le panier que les blancs attaquent.',
      outcome: "x3 a touché le ballon en dernier : remise en jeu pour les blancs, sur la ligne de touche.",
    },
  ],
  actors: [
    player('pg', kf([0, 30, 31], [14, 30, 31])),
    player('sg', kf([0, 42, 22], [2.0, 42, 22], [2.8, 44.6, 15.4], [3.3, 46.6, 7.6], [3.55, 46.8, 2.2], [3.65, 46.7, 1.3], [14, 46.7, 1.3])),
    player('sf', kf([0, 8, 23], [14, 8, 23])),
    player('pf', kf([0, 2.6, 3.8], [14, 2.6, 3.8])),
    player('c', kf([0, 16.4, 9], [14, 16.4, 9])),
    player('x1', kf([0, 29.4, 28.3], [14, 29.4, 28.3])),
    player('x2', kf([0, 40, 20.6], [2.0, 40.2, 20.4], [2.8, 42.2, 14.2], [3.4, 44, 7.2], [3.7, 44.4, 3.6], [14, 44.4, 3.6])),
    player('x3', kf([0, 10, 21], [9.3, 10, 21], [9.9, 9.2, 22.4], [14, 9.2, 22.4])),
    player('x4', kf([0, 5, 6.4], [14, 5, 6.4])),
    player('x5', kf([0, 18.2, 8.2], [14, 18.2, 8.2])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 0.8, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 0.8, t1: 1.4, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 1.4, t1: 2.0, actor: 'sg' },
    { kind: 'hold', t0: 2.0, t1: 3.65, actor: 'sg', dribble: true },
    { kind: 'hold', t0: 3.65, t1: 8, actor: 'sg' },
    // Autre cas : le ballon revient au meneur, sa passe est déviée par x3 et sort
    { kind: 'pass', t0: 8, t1: 8.6, from: 'sg', to: 'pg' },
    { kind: 'hold', t0: 8.6, t1: 9.4, actor: 'pg', dribble: true },
    { kind: 'throw', t0: 9.4, t1: 9.95, from: 'pg', to: [9.4, 22.6] },
    { kind: 'fly', t0: 9.95, t1: 10.6, from: [9.4, 22.6], to: [-1.6, 25.4] },
  ],
  steps: [
    {
      id: 'catch',
      t0: 0,
      t1: 2.0,
      title: "Ballon à l'aile",
      body: "L'[[arrière|arriere]] reçoit sur l'aile droite. Son défenseur, x2, se place pour l'empêcher d'aller vers le milieu.",
      focus: ['sg', 'x2'],
      intents: {
        sg: 'Il cherche une route vers le panier.',
        x2: "Il ferme le milieu : il lui laisse seulement le côté de la ligne de fond.",
      },
    },
    {
      id: 'drive',
      t0: 2.0,
      t1: 3.4,
      title: 'Poussé vers la ligne de fond',
      body:
        "L'arrière attaque le long de la ligne, là où x2 l'a laissé aller. Mais x2 l'accompagne et le serre de plus en plus contre la [[ligne de fond|ligne-de-fond]].",
      focus: ['sg', 'x2'],
      annotations: [{ kind: 'dribble', path: [[42, 22], [44.6, 15.4], [46.6, 7.6], [46.8, 2.2]] }],
      intents: {
        sg: "Il veut tourner autour de x2 par la ligne de fond.",
        x2: "Il le pousse vers la ligne : la ligne défend avec lui.",
      },
    },
    {
      id: 'line',
      t0: 3.4,
      t1: 3.65,
      title: 'Un pied sur la ligne',
      body: "En tournant vers le panier, l'arrière pose le pied sur la ligne de fond.",
      focus: ['sg'],
      annotations: [{ kind: 'zone', center: [46.7, 0.2], r: 1.2, label: 'pied sur la ligne', labelPos: 'bottom' }],
      intents: { sg: "Son pied touche la ligne : il est sorti, même s'il est encore au-dessus du terrain." },
    },
    {
      id: 'call',
      t0: 3.65,
      t1: 8,
      title: "La ligne, c'est dehors",
      body:
        "Le ballon est déclaré sorti. Deux règles à retenir : un joueur qui touche la ligne avec le ballon est dehors ; et quand le ballon sort, il revient à l'équipe qui ne l'a pas touché en dernier. Ici, [[remise en jeu|remise-en-jeu]] pour les bleus.",
      intents: {
        sg: 'Perte de balle à son compte.',
        x2: "Il n'a pas touché le ballon : il a simplement guidé l'attaquant vers la ligne.",
      },
    },
    {
      id: 'deflect',
      t0: 8,
      t1: 10.65,
      title: 'Autre cas : le ballon dévié',
      body:
        "Le meneur passe vers l'ailier. x3 tend le bras, touche le ballon du bout des doigts, et le ballon file hors du terrain.",
      focus: ['pg', 'sf', 'x3'],
      annotations: [
        { kind: 'pass', from: [31, 31.4], to: [9.4, 22.6] },
        { kind: 'zone', center: [9.4, 22.6], r: 1.8, label: 'touché par x3', labelPos: 'top' },
      ],
      intents: {
        pg: "Il passe à l'ailier.",
        x3: 'Il dévie le ballon, sans le contrôler.',
        sf: "Le ballon ne lui arrive jamais.",
      },
    },
    {
      id: 'lasttouch',
      t0: 10.65,
      t1: 14,
      title: 'Le dernier qui touche perd le ballon',
      body:
        "Le ballon est sorti, et le dernier à l'avoir touché est x3, un défenseur. Ce sont donc les blancs, l'attaque, qui gardent le ballon : [[remise en jeu|remise-en-jeu]] pour eux. Peu importe qui a fait la passe : seule compte la dernière main.",
      focus: ['x3', 'pg'],
      annotations: [{ kind: 'label', at: [5.4, 29.4], text: 'ballon aux blancs', tone: 'warn' }],
      intents: {
        x3: "Il a touché le ballon en dernier : il le donne à l'adversaire.",
        pg: 'Sa passe était ratée, mais son équipe garde le ballon.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Violation des 24 secondes                                            */
/* ------------------------------------------------------------------ */
export const shotClockViolation: Scene = {
  id: 'shot-clock',
  kicker: 'Pertes et fautes · 05.6',
  title: 'Violation des 24 secondes',
  summary: "L'attaque a 24 secondes pour que son tir touche le cercle. Face à une bonne défense, le temps file.",
  duration: 13,
  shotClock: { from: 10, startAt: 0 },
  footballBridge:
    "Le football n'a pas d'équivalent : imaginez une équipe obligée de frapper au but toutes les 24 secondes. C'est ce qui donne au basket son rythme et ses scores élevés.",
  watchFor: [
    "Le chrono des 24 secondes est affiché au-dessus de chaque panier. Quand il passe sous 5, regardez le porteur se précipiter.",
    "Un tir lâché avant la fin du chrono compte, à condition qu'il touche le cercle.",
    "Après un rebond offensif où le ballon a touché le cercle, le chrono ne repart pas à 24, mais à 14 (NBA et FIBA).",
  ],
  calls: [
    {
      t: 10.45,
      kind: 'violation',
      title: '24 secondes',
      signal: "L'arbitre tapote son épaule du bout des doigts (signal FIBA).",
      outcome: "Le tir n'a pas touché le cercle : ballon aux bleus, remise en jeu.",
    },
  ],
  actors: [
    player('pg', kf([0, 25, 31], [4.0, 25, 31], [5.0, 30, 30], [13, 30, 30])),
    player('sg', kf([0, 8, 23], [13, 8, 23])),
    player('sf', kf([0, 42.4, 22.6], [6.4, 42.4, 22.6], [7.6, 39.6, 18.6], [8.6, 41.6, 22.8], [13, 41.6, 22.8])),
    player('pf', kf([0, 2.6, 3.8], [13, 2.6, 3.8])),
    player('c', kf([0, 33.8, 9], [13, 33.8, 9])),
    player('x1', kf([0, 25, 28.4], [1.6, 23.6, 27.6], [4.0, 25, 28.4], [5.0, 29.6, 27.6], [6.2, 31.6, 26.6], [13, 31.6, 26.6])),
    player('x2', kf([0, 9.6, 21.6], [1.6, 9.2, 21.4], [3.6, 9.6, 21.6], [4.4, 11.6, 19.6], [13, 11.6, 19.6])),
    player('x3', kf([0, 40.8, 21.2], [6.2, 40.6, 21], [7.6, 38, 17.6], [8.6, 40, 20.6], [9.4, 40.6, 21.4], [13, 40.6, 21.4])),
    player('x4', kf([0, 4.8, 6.2], [13, 4.8, 6.2])),
    player('x5', kf([0, 32, 8], [7.4, 32, 8], [8, 34.6, 11.2], [9, 32.4, 8.4], [13, 32.4, 8.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.0, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 1.0, t1: 1.6, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 1.6, t1: 3.4, actor: 'sg', dribble: true },
    { kind: 'pass', t0: 3.4, t1: 4.0, from: 'sg', to: 'pg' },
    { kind: 'hold', t0: 4.0, t1: 5.6, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 5.6, t1: 6.2, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 6.2, t1: 9.4, actor: 'sf', dribble: true },
    { kind: 'throw', t0: 9.4, t1: 10.4, from: 'sf', to: [26.4, 1.2], lob: true },
  ],
  steps: [
    {
      id: 'pressure',
      t0: 0,
      t1: 3.4,
      title: 'Plus que 10 secondes',
      body:
        "Le chrono en haut indique le temps restant pour tirer : il en reste 10. Chaque défenseur colle son joueur. Rien ne s'ouvre. C'est la [[règle des 24 secondes|vingt-quatre]].",
      intents: {
        pg: "Il passe à l'arrière, faute de mieux.",
        x2: "Il empêche l'arrière d'attaquer.",
      },
    },
    {
      id: 'swing',
      t0: 3.4,
      t1: 6.2,
      title: 'Le ballon tourne, le temps file',
      body:
        "Le ballon revient au meneur, puis part à l'ailier. Chaque passe prend presque une seconde, et la défense se replace à chaque fois.",
      intents: {
        pg: "Il cherche une ouverture qui n'existe pas.",
        sf: "Il reçoit avec 4 secondes à jouer.",
      },
    },
    {
      id: 'late',
      t0: 6.2,
      t1: 9.4,
      title: 'Les dernières secondes',
      body:
        "L'ailier tente de déborder. x3 et x5 ferment la route. Le chrono passe sous 5 secondes et s'affiche en rouge.",
      focus: ['sf', 'x3', 'x5'],
      annotations: [{ kind: 'dribble', path: [[42.4, 22.6], [39.6, 18.6], [41.6, 22.8]] }],
      intents: {
        sf: 'Il doit tirer, quoi qu’il arrive.',
        x3: 'Il le force à ressortir.',
        x5: "Il vient fermer la route vers le panier.",
      },
    },
    {
      id: 'airball',
      t0: 9.4,
      t1: 10.45,
      title: 'Tir forcé, qui ne touche rien',
      body:
        "L'ailier tire en déséquilibre juste avant la fin du chrono. Le ballon passe au-dessus du cercle sans le toucher : c'est un *airball*.",
      focus: ['sf'],
      intents: { sf: 'Il tire avec un défenseur dans les bras.' },
    },
    {
      id: 'call',
      t0: 10.45,
      t1: 13,
      title: 'Violation',
      body:
        "Le tir est parti à temps, mais il n'a pas touché le cercle : violation des 24 secondes. Les bleus récupèrent le ballon. S'il avait touché le cercle, le jeu aurait continué. Il existe aussi une règle des 8 secondes pour franchir la ligne médiane, vue au module 6.",
      intents: { sf: 'Perte de balle comptée à l’équipe.' },
    },
  ],
}
