import type { Scene } from '../../engine/types'
import { kf, player } from './helpers'

/*
 * Module 01 — Une scène par poste.
 * Chaque scène montre une situation typique du poste, et comment il interagit
 * avec ses coéquipiers. Les autres joueurs restent présents (et dimmés) :
 * un poste n'a de sens que par rapport aux quatre autres.
 */

/* ------------------------------------------------------------------ */
/* Meneur : remonter, lire, attaquer, servir                           */
/* ------------------------------------------------------------------ */
export const pgScene: Scene = {
  id: 'pos-pg',
  kicker: 'Terrain et postes · 01.2',
  title: 'Le meneur',
  summary: "Le chef d'orchestre : il remonte le ballon, lit la défense et crée des tirs pour les autres autant que pour lui.",
  duration: 11,
  view: 'deep',
  counters: [{ label: '8 s', start: 8, t0: 0, t1: 1.65, down: true }],
  footballBridge:
    "C'est le n°10 meneur de jeu : il touche le plus de ballons, oriente le jeu et sa qualité se mesure autant à ses passes décisives qu'à ses buts.",
  watchFor: [
    "Qui remonte le ballon après un panier encaissé ? C'est presque toujours le meneur.",
    "Quand il lève le poing ou crie un mot en arrivant en haut, il annonce l'action à jouer.",
    "Sa pénétration sert souvent à attirer un défenseur, pas à marquer : regardez qui se retrouve libre.",
  ],
  actors: [
    player('pg', kf([0, 25, 53], [0.3, 25, 53], [1.8, 25, 46], [3.4, 25, 32], [5.4, 25, 32], [6.2, 23, 27], [7.2, 20.6, 21], [7.8, 20.2, 19.4], [11, 20.2, 19.4])),
    player('sg', kf([0, 8, 23], [11, 8, 23])),
    player('sf', kf([0, 42, 22.5], [11, 42, 22.5])),
    player('pf', kf([0, 47.4, 3.8], [11, 47.4, 3.8])),
    player('c', kf([0, 33.8, 8.6], [11, 33.8, 8.6])),
    player('x1', kf([0, 25, 50.4], [0.3, 25, 50.4], [1.8, 25, 43.4], [3.4, 25, 29.4], [5.4, 25, 29.4], [6.2, 23.6, 25.2], [7.4, 22.4, 21.8], [11, 22.2, 21.4])),
    player('x2', kf([0, 10.6, 21], [6.4, 10.6, 21], [7.4, 16.8, 18], [8.6, 11.4, 21.6], [9.2, 9.8, 22.2], [11, 9.8, 22.2])),
    player('x3', kf([0, 39.8, 20.8], [6.4, 39.8, 20.8], [7.4, 37, 18], [11, 37.4, 18.6])),
    player('x4', kf([0, 44.4, 6.4], [6.4, 44.4, 6.4], [7.4, 41, 7.8], [11, 41, 7.8])),
    player('x5', kf([0, 31.6, 8], [6.4, 31.6, 8], [7.4, 29.2, 10], [11, 29.2, 10])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 7.8, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 7.8, t1: 8.4, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 8.4, t1: 8.8, actor: 'sg' },
    { kind: 'shot', t0: 8.8, t1: 9.9, from: 'sg', made: true },
  ],
  steps: [
    {
      id: 'bring',
      t0: 0,
      t1: 3.4,
      title: 'Remonter le ballon',
      body:
        "Après chaque panier encaissé ou chaque rebond défensif, le [[meneur]] récupère le ballon et le remonte en [[dribble]] depuis le [[terrain arrière|terrain-arriere]]. Son défenseur, x1, le presse pour lui faire perdre du temps.",
      highlight: ['backcourt'],
      focus: ['pg', 'x1'],
      annotations: [{ kind: 'dribble', path: [[25, 51], [25, 33.4]] }],
      intents: {
        pg: "Il protège le ballon avec son corps et garde la tête levée pour voir le terrain.",
        x1: 'Il le presse pour lui faire perdre des secondes : moins de temps pour attaquer.',
        sg: "Ils sont déjà en place : le meneur doit pouvoir les trouver en arrivant.",
      },
    },
    {
      id: 'read',
      t0: 3.4,
      t1: 5.4,
      title: 'Lire la défense avant d’agir',
      body:
        "En haut du terrain, le meneur marque un temps. Il regarde où sont les défenseurs, qui est bien placé, qui est fatigué. Il annonce souvent l'action à jouer, d'un geste ou d'un mot.",
      focus: ['pg'],
      intents: {
        pg: "Il scanne le terrain. Ici, il voit un espace au milieu, entre x1 et x2.",
        sg: "Il reste écarté sur l'aile : son défenseur x2 doit choisir entre lui et l'aide.",
        sf: "Même rôle de l'autre côté : écarter la défense.",
        c: "Il reste près du panier, côté opposé, pour ne pas boucher l'espace.",
      },
    },
    {
      id: 'drive',
      t0: 5.4,
      t1: 7.8,
      title: 'Attaquer pour attirer',
      body:
        "Le meneur fonce dans l'espace. Il ne cherche pas forcément à marquer : il veut forcer un autre défenseur à venir l'aider. Ici, x2 quitte l'arrière pour lui barrer la route.",
      focus: ['pg', 'x1', 'x2', 'sg'],
      annotations: [
        { kind: 'dribble', path: [[25, 32], [23, 27], [20.6, 21]] },
        { kind: 'cut', path: [[10.6, 21], [16.4, 18.2]] },
      ],
      intents: {
        pg: "Il attaque l'intervalle et regarde x2, pas le panier.",
        x1: "Il est battu d'un pas et court derrière.",
        x2: "Il vient fermer la route : c'est l'[[aide]]. Il laisse l'arrière seul.",
        sg: "Il ne bouge pas. Il sait qu'il va être libre.",
      },
    },
    {
      id: 'kick',
      t0: 7.8,
      t1: 8.8,
      title: 'Servir le joueur libéré',
      body:
        "Dès que x2 s'engage, le meneur ressort le ballon vers l'arrière, laissé seul. Attaquer pour attirer un défenseur, puis passer au joueur qu'il a quitté : c'est le geste de base de tout meneur.",
      focus: ['pg', 'sg', 'x2'],
      annotations: [{ kind: 'pass', from: [21.1, 19.9], to: [8.8, 23.2] }],
      intents: {
        pg: 'Il passe au moment exact où x2 ne peut plus revenir.',
        sg: 'Il reçoit, pieds déjà placés pour tirer.',
        x2: "Il repart vers l'arrière… trop tard.",
      },
    },
    {
      id: 'shot',
      t0: 8.8,
      t1: 11,
      title: 'Le panier, et la passe décisive',
      body:
        "L'arrière marque à 3 points. Le meneur n'a pas tiré, mais il est crédité d'une [[passe décisive|passe-decisive]]. Les grands meneurs NBA en distribuent souvent 8 à 10 par match.",
      focus: ['pg', 'sg'],
      intents: {
        pg: "Passe décisive : c'est sa création qui a produit le tir.",
        sg: 'Un tir ouvert, pris sans hésiter : [[catch and shoot|catch-and-shoot]].',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Arrière : se démarquer sans ballon, tirer vite                      */
/* ------------------------------------------------------------------ */
export const sgScene: Scene = {
  id: 'pos-sg',
  kicker: 'Terrain et postes · 01.3',
  title: "L'arrière",
  summary: "Le tireur. Il passe l'essentiel de l'action sans ballon, à courir autour des écrans pour se libérer une demi-seconde.",
  duration: 10,
  footballBridge:
    "Pensez à un attaquant de surface qui ne touche presque pas le ballon pendant l'action, mais dont tous les déplacements servent à se trouver seul au moment de la frappe.",
  watchFor: [
    "Ne suivez pas le ballon : regardez le meilleur tireur courir de corner en aile autour des écrans.",
    "Un tir pris dès la réception, sans dribble, est le signe d'un tireur d'élite.",
    "Le défenseur qui reste collé à lui sans jamais aider : la défense a peur de son tir.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [10, 25, 31])),
    player('sg', kf([0, 2.6, 3.8], [2.6, 2.6, 3.8], [3.3, 3.4, 8.2], [4.1, 4.2, 13.8], [5.2, 7.6, 21.4], [5.7, 8.6, 23.6], [10, 8.6, 23.6])),
    player('sf', kf([0, 42, 22.5], [10, 42, 22.5])),
    player('pf', kf([0, 47.4, 3.8], [10, 47.4, 3.8])),
    player('c', kf([0, 16.4, 8.8], [1.2, 16.4, 8.8], [2.8, 6.8, 11.8], [4.6, 6.8, 11.8], [5.6, 10.6, 9.4], [10, 10.6, 9.4])),
    player('x1', kf([0, 25, 28.2], [10, 25, 28.2])),
    player('x2', kf([0, 4.8, 5.8], [2.6, 4.8, 5.8], [3.5, 5.4, 9.2], [4.2, 5.4, 9.2], [4.9, 9.4, 12.2], [5.8, 10.8, 18], [6.8, 9.8, 21.6], [10, 9.8, 21.6])),
    player('x3', kf([0, 39.8, 20.8], [10, 39.8, 20.8])),
    player('x4', kf([0, 44.4, 6.4], [10, 44.4, 6.4])),
    player('x5', kf([0, 18.4, 8.2], [1.2, 18.4, 8.2], [2.8, 9.6, 10], [4.6, 9.6, 10], [5.6, 12.8, 8.2], [10, 12.8, 8.2])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 5.2, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 5.2, t1: 5.8, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 5.8, t1: 6.2, actor: 'sg' },
    { kind: 'shot', t0: 6.2, t1: 7.3, from: 'sg', made: true },
  ],
  steps: [
    {
      id: 'corner',
      t0: 0,
      t1: 1.2,
      title: 'Le tireur attend dans le corner',
      body:
        "L'[[arrière|arriere]] est le spécialiste du tir. Ici, il est dans le [[corner]] et son défenseur, x2, reste collé à lui : lui laisser un mètre, c'est lui laisser un tir.",
      focus: ['sg', 'x2'],
      intents: {
        sg: "Il attend, immobile. Il prépare sa course.",
        x2: "Il reste à moins d'un bras de lui. Il ne peut pas aider ses coéquipiers.",
        pg: 'Il garde le ballon en haut et attend que le tireur se libère.',
      },
    },
    {
      id: 'screen',
      t0: 1.2,
      t1: 2.8,
      title: 'Un coéquipier vient poser un écran',
      body:
        "Le [[pivot]] quitte la raquette et vient poser un [[écran|ecran]] sur x2, dos à la ligne de fond. On appelle cet écran vers le bas un *pin-down* : il « épingle » le défenseur près du panier.",
      focus: ['sg', 'x2', 'c'],
      annotations: [{ kind: 'cut', path: [[16.4, 8.8], [11, 10.4], [6.8, 11.8]], end: 'screen', screenAngle: -15 }],
      intents: {
        c: "Il se place sur le chemin que x2 devra prendre pour suivre l'arrière.",
        sg: "Il attend que l'écran soit posé. Partir trop tôt rendrait l'écran inutile.",
        x5: "Il suit le pivot de loin, sans vouloir quitter la raquette.",
      },
    },
    {
      id: 'curl',
      t0: 2.8,
      t1: 5.2,
      title: "Sortir de l'écran",
      body:
        "L'arrière sprinte en frôlant l'écran. x2 percute le pivot et doit le contourner : il perd un pas, et un pas suffit à un tireur NBA.",
      focus: ['sg', 'x2', 'c'],
      annotations: [{ kind: 'cut', path: [[2.6, 3.8], [3.4, 8.2], [4.2, 13.8], [7.6, 21.4], [8.6, 23.6]] }],
      intents: {
        sg: "Il passe épaule contre épaule avec le pivot, puis remonte derrière la ligne à 3 points.",
        x2: "Bloqué, il contourne l'écran par l'intérieur. Il arrive en retard.",
        c: "Il tient l'écran, puis se retourne vers le panier.",
      },
    },
    {
      id: 'catch',
      t0: 5.2,
      t1: 6.2,
      title: 'Les pieds prêts avant le ballon',
      body:
        "Le meneur lui passe le ballon pendant sa course. L'arrière place ses pieds face au panier avant même de recevoir : il n'aura plus qu'à monter le ballon et tirer. C'est le [[catch and shoot|catch-and-shoot]].",
      focus: ['sg', 'pg', 'x2'],
      annotations: [{ kind: 'pass', from: [25.9, 31.5], to: [9.4, 24] }],
      intents: {
        pg: "Il passe en avance, là où l'arrière va arriver.",
        sg: 'Il reçoit, pieds déjà orientés vers le panier.',
        x2: 'Il revient vers lui, bras levé. Il a une demi-seconde de retard.',
      },
    },
    {
      id: 'shot',
      t0: 6.2,
      t1: 10,
      title: 'Trois points, sans dribbler',
      body:
        "Tir à 3 points réussi. L'arrière n'a pas dribblé une seule fois : tout le travail s'est fait sans ballon. C'est pour ça qu'il faut le suivre des yeux quand il ne l'a pas.",
      focus: ['sg', 'c'],
      intents: {
        sg: 'Il tire dès la réception, avant que x2 arrive.',
        c: "Après l'écran, il se retourne vers le panier : si x5 était venu aider, c'est lui qui aurait été libre.",
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Ailier : se démarquer, triple menace, attaquer le panier            */
/* ------------------------------------------------------------------ */
export const sfScene: Scene = {
  id: 'pos-sf',
  kicker: 'Terrain et postes · 01.4',
  title: "L'ailier",
  summary: "Le joueur à tout faire : tir, dribble, passe, défense sur le meilleur adversaire. Ici, il prend son défenseur en un contre un.",
  duration: 9.5,
  footballBridge:
    "C'est l'ailier moderne qui sait centrer, repiquer dans l'axe ou frapper : le défenseur ne sait jamais ce qu'il va faire. Et il défend sur le meilleur attaquant adverse.",
  watchFor: [
    "Juste après la réception, l'ailier marque souvent un temps : c'est la triple menace, il cherche la faille.",
    "Un petit pas brusque vers le défenseur (le *jab*) sert à le faire reculer ou réagir.",
    "En défense, regardez qui défend sur la star adverse : c'est souvent l'ailier.",
  ],
  actors: [
    player('pg', kf([0, 24, 31], [9.5, 24, 31])),
    player('sg', kf([0, 8, 23], [9.5, 8, 23])),
    player('sf', kf([0, 43, 19], [0.8, 44.2, 13], [1.6, 42.4, 22.8], [2.4, 42.4, 22.8], [2.8, 40.8, 21.6], [3.4, 42.4, 22.8], [3.8, 42.4, 22.8], [4.6, 44.2, 16.4], [5.4, 42.6, 10], [6.2, 37.6, 5.6], [6.9, 30.6, 4.6], [7.1, 29.6, 5], [9.5, 29.6, 5])),
    player('pf', kf([0, 2.6, 3.8], [9.5, 2.6, 3.8])),
    player('c', kf([0, 16.2, 8.6], [9.5, 16.2, 8.6])),
    player('x1', kf([0, 24, 28.2], [9.5, 24, 28.2])),
    player('x2', kf([0, 10.2, 21.2], [9.5, 10.2, 21.2])),
    player('x3', kf([0, 41, 16.6], [0.8, 41.8, 11.8], [1.6, 40.4, 20.4], [2.4, 40.4, 20.4], [2.9, 39.6, 19.2], [3.5, 40.2, 20.2], [3.8, 40.2, 20.2], [4.7, 41.4, 17.6], [5.5, 40.2, 11], [6.3, 35.8, 7.6], [7.0, 32.4, 7], [9.5, 32.4, 7])),
    player('x4', kf([0, 5.4, 6.4], [9.5, 5.4, 6.4])),
    player('x5', kf([0, 18.2, 8.2], [5.8, 18.2, 8.2], [6.6, 21.6, 7.4], [7.3, 25.2, 7.4], [9.5, 25.2, 7.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.0, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 1.0, t1: 1.65, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 1.65, t1: 3.8, actor: 'sf' },
    { kind: 'hold', t0: 3.8, t1: 7.1, actor: 'sf', dribble: true },
    { kind: 'shot', t0: 7.1, t1: 7.7, from: 'sf', made: true },
  ],
  steps: [
    {
      id: 'vcut',
      t0: 0,
      t1: 1.65,
      title: "Se démarquer : l'appel en V",
      body:
        "L'[[ailier]] part vers le panier, puis remonte brusquement vers le ballon : c'est l'[[appel en V|appel-v]]. Son défenseur recule pour couvrir le panier, l'ailier en profite pour recevoir sur l'[[aile]].",
      focus: ['sf', 'x3', 'pg'],
      annotations: [
        { kind: 'cut', path: [[43, 19], [44.2, 13], [42.4, 22.8]] },
        { kind: 'pass', from: [24.9, 31.5], to: [42.6, 22.6] },
      ],
      intents: {
        sf: "Il emmène x3 vers le panier, puis change de direction d'un coup.",
        x3: 'Il suit vers le panier, puis doit remonter : il concède la réception.',
        pg: "Il passe dès que l'ailier se retourne vers lui.",
      },
    },
    {
      id: 'triple',
      t0: 1.65,
      t1: 3.8,
      title: 'La triple menace',
      body:
        "L'ailier reçoit sans dribbler, ballon à la hanche : c'est la [[triple menace|triple-menace]]. Il peut tirer, passer ou partir en dribble. Il fait un petit pas brusque vers x3 (le *jab*) pour tester sa réaction.",
      focus: ['sf', 'x3'],
      annotations: [{ kind: 'label', at: [39, 25.4], text: 'jab' }],
      intents: {
        sf: 'Il menace le tir, puis fait un jab vers le panier pour voir comment x3 réagit.',
        x3: "Il recule d'un pas sur le jab : il a peur d'être débordé. Ça ouvre la route.",
      },
    },
    {
      id: 'drive',
      t0: 3.8,
      t1: 6.4,
      title: 'Attaquer la ligne de fond',
      body:
        "x3 a reculé du mauvais côté. L'ailier part en dribble le long de la [[ligne de fond|ligne-de-fond]], entre son défenseur et la ligne de touche. Le côté droit est vide : personne ne peut aider vite.",
      focus: ['sf', 'x3', 'x5'],
      annotations: [{ kind: 'dribble', path: [[42.4, 22.8], [44.2, 16.4], [42.6, 10], [37.6, 5.6], [30.6, 4.6]] }],
      intents: {
        sf: 'Il garde son épaule devant celle de x3 pour ne pas le laisser revenir.',
        x3: "Battu, il court derrière l'ailier.",
        x5: "Il quitte le pivot pour venir aider, mais il part de l'autre côté de la raquette.",
      },
    },
    {
      id: 'finish',
      t0: 6.4,
      t1: 9.5,
      title: "Finir avant l'aide",
      body:
        "L'ailier termine en [[layup]] avant que x5 arrive. En défense, c'est souvent lui qui marque le meilleur attaquant adverse : les meilleurs ailiers sont décisifs des deux côtés du terrain.",
      focus: ['sf', 'x5'],
      annotations: [{ kind: 'cut', path: [[18.2, 8.2], [25.2, 7.4]] }],
      intents: {
        sf: 'Il pose le ballon contre la planche, du côté opposé à x5.',
        x5: 'Il arrive après le tir : trop tard.',
        c: "Si x5 était arrivé à temps, le pivot aurait été seul sous le panier pour une passe.",
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Ailier fort : rebond offensif                                       */
/* ------------------------------------------------------------------ */
export const pfScene: Scene = {
  id: 'pos-pf',
  kicker: 'Terrain et postes · 01.5',
  title: "L'ailier fort",
  summary: "Le travailleur : écrans, rebonds, contacts. Ici, il transforme un tir raté en deuxième chance.",
  duration: 9,
  footballBridge:
    "Le défenseur central qui monte sur les corners : costaud, à l'aise dans les duels aériens, et décisif sur les ballons qui traînent.",
  watchFor: [
    "Sur chaque tir, regardez sous le panier plutôt que le ballon : c'est une bataille de placement.",
    "Un rebond offensif offre une « deuxième chance » : l'attaque garde le ballon et repart avec un nouveau chrono.",
    "Les tirs ratés d'un côté retombent souvent de l'autre : les bons rebondeurs se placent en conséquence.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [9, 25, 31])),
    player('sg', kf([0, 2.6, 3.8], [9, 2.6, 3.8])),
    player('sf', kf([0, 42, 22.5], [9, 42, 22.5])),
    player('pf', kf([0, 14.4, 12.2], [3.0, 14.4, 12.2], [3.5, 13.4, 11.6], [4.1, 18.2, 8.8], [4.9, 20.4, 6.8], [5.4, 21.2, 6.4], [9, 21.2, 6.4])),
    player('c', kf([0, 34, 8.8], [3.0, 34, 8.8], [4.0, 34.6, 10], [9, 34.6, 10])),
    player('x1', kf([0, 25, 28.2], [9, 25, 28.2])),
    player('x2', kf([0, 5, 6.4], [9, 5, 6.4])),
    player('x3', kf([0, 39.8, 20.6], [2.2, 39.8, 20.6], [3.0, 40.6, 21.4], [9, 40.6, 21.4])),
    player('x4', kf([0, 16.6, 10.2], [3.0, 16.6, 10.2], [3.5, 15.6, 10.8], [4.2, 16.4, 11.4], [5.0, 18.6, 9.6], [5.6, 19.4, 9], [9, 19.4, 9])),
    player('x5', kf([0, 31.6, 7.8], [3.0, 31.6, 7.8], [3.6, 32, 8.4], [9, 32, 8.4])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 1.2, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 1.2, t1: 1.8, from: 'pg', to: 'sf' },
    { kind: 'hold', t0: 1.8, t1: 3.0, actor: 'sf' },
    { kind: 'shot', t0: 3.0, t1: 4.0, from: 'sf', made: false },
    { kind: 'loose', t0: 4.0, t1: 4.9, from: [25, 5.25], to: 'pf' },
    { kind: 'hold', t0: 4.9, t1: 5.4, actor: 'pf' },
    { kind: 'shot', t0: 5.4, t1: 6.0, from: 'pf', made: true },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 3.0,
      title: 'Loin du ballon, mais pas loin du panier',
      body:
        "L'[[ailier fort|ailier-fort]] est grand et costaud. Il pose des écrans, défend sur les grands adverses et va au [[rebond]]. Ici, le ballon est à droite : lui se place à gauche, entre la raquette et la ligne à 3 points.",
      focus: ['pf', 'x4'],
      intents: {
        pf: "Il se place du côté opposé au ballon : c'est là que retombent beaucoup de tirs ratés.",
        x4: 'Il reste entre lui et le panier.',
        sf: "Il reçoit sur l'aile et va tirer.",
      },
    },
    {
      id: 'boxout',
      t0: 3.0,
      t1: 4.0,
      title: 'Le tir part : la bataille du placement',
      body:
        "Dès que le tir part, chaque défenseur doit [[boxer]] : se retourner, trouver son adversaire et le bloquer dos à lui. x4 se retourne… mais l'ailier fort feinte vers l'extérieur et passe par l'intérieur.",
      focus: ['pf', 'x4', 'c', 'x5'],
      annotations: [{ kind: 'cut', path: [[14.4, 12.2], [13.4, 11.6], [18.2, 8.8], [20.4, 6.8]] }],
      intents: {
        pf: "Il feinte vers l'extérieur, puis plonge par l'intérieur avant que x4 le bloque.",
        x4: 'Il se retourne pour boxer, mord sur la feinte et perd le contact.',
        x5: 'Lui réussit à boxer le pivot : C est repoussé loin du panier.',
        c: 'Bloqué par x5, il ne peut pas aller au rebond.',
      },
    },
    {
      id: 'rebound',
      t0: 4.0,
      t1: 4.9,
      title: 'Le rebond offensif',
      body:
        "Le tir est raté. Le ballon rebondit sur le cercle et retombe côté gauche, là où l'ailier fort a gagné sa position. Il le capte : c'est un rebond offensif.",
      focus: ['pf', 'x4'],
      annotations: [{ kind: 'zone', center: [20.4, 6.8], r: 2.4, label: 'rebond', labelPos: 'top' }],
      intents: {
        pf: "Il saute au point le plus haut pour capter le ballon à deux mains.",
        x4: 'Il est derrière lui : il ne peut que le regarder.',
      },
    },
    {
      id: 'putback',
      t0: 4.9,
      t1: 9,
      title: 'Deuxième chance',
      body:
        "Il remonte aussitôt au panier et marque. Ces paniers après rebond offensif s'appellent des « points de deuxième chance » : ils punissent une défense qui a pourtant bien défendu le premier tir.",
      focus: ['pf'],
      intents: {
        pf: "Il ne redescend pas le ballon : il remonte tout de suite avant que la défense s'organise.",
        sf: 'Son tir était raté, mais l’action a quand même rapporté 2 points.',
      },
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Pivot : jeu au poste                                                */
/* ------------------------------------------------------------------ */
export const cScene: Scene = {
  id: 'pos-c',
  kicker: 'Terrain et postes · 01.6',
  title: 'Le pivot',
  summary: "Le plus grand, au plus près du panier. En attaque, il joue dos au panier ; en défense, il protège le cercle.",
  duration: 8,
  footballBridge:
    "L'avant-centre pivot qui joue dos au but, protège le ballon avec son corps et se retourne pour frapper. En défense, il devient le gardien de la raquette.",
  watchFor: [
    "Le pivot qui tend un bras vers le ballon tout en bloquant son défenseur dans son dos : il demande la passe au poste.",
    "Quand le pivot reçoit près du panier, regardez si un deuxième défenseur vient l'aider (prise à deux).",
    "En défense, un pivot qui reste sous le cercle dissuade les attaquants d'y aller : on parle de protection du cercle.",
  ],
  actors: [
    player('pg', kf([0, 25, 31], [8, 25, 31])),
    player('sg', kf([0, 8, 23], [8, 8, 23])),
    player('sf', kf([0, 42, 22.5], [8, 42, 22.5])),
    player('pf', kf([0, 2.6, 3.8], [8, 2.6, 3.8])),
    player('c', kf([0, 29.6, 13], [1.6, 33.8, 9.2], [3.4, 33.8, 9.2], [4.0, 31.6, 8.6], [4.6, 29.8, 7.8], [8, 29.8, 7.8])),
    player('x1', kf([0, 25, 28.2], [8, 25, 28.2])),
    player('x2', kf([0, 10.2, 21.2], [8, 10.2, 21.2])),
    player('x3', kf([0, 39.8, 20.6], [2.6, 39.8, 20.6], [3.6, 38.4, 17], [8, 38.4, 17])),
    player('x4', kf([0, 5.6, 7], [8, 5.6, 7])),
    player('x5', kf([0, 28.2, 11.2], [1.6, 32, 6.8], [3.4, 32, 6.8], [4.0, 31.8, 5.8], [4.6, 31.4, 5.2], [8, 31.4, 5.2])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 2.4, actor: 'sf' },
    { kind: 'pass', t0: 2.4, t1: 3.0, from: 'sf', to: 'c' },
    { kind: 'hold', t0: 3.0, t1: 3.4, actor: 'c' },
    { kind: 'hold', t0: 3.4, t1: 4.6, actor: 'c', dribble: true },
    { kind: 'shot', t0: 4.6, t1: 5.4, from: 'c', made: true },
  ],
  steps: [
    {
      id: 'seal',
      t0: 0,
      t1: 2.4,
      title: 'Prendre position : sceller son défenseur',
      body:
        "Le [[pivot]] descend vers le [[poste bas|poste-bas]], juste à côté de la raquette. Il bloque x5 dans son dos avec le corps et tend la main vers le ballon : il le [[scelle|sceller]].",
      focus: ['c', 'x5', 'sf'],
      annotations: [{ kind: 'cut', path: [[29.6, 13], [33.8, 9.2]] }],
      intents: {
        c: "Il garde x5 derrière lui, côté ligne de fond, et montre une cible avec la main.",
        x5: "Il essaie de passer devant pour couper la passe, mais le pivot le bloque.",
        sf: "Il attend que le pivot soit bien placé avant de passer.",
      },
    },
    {
      id: 'entry',
      t0: 2.4,
      t1: 3.4,
      title: 'La passe au poste',
      body:
        "L'ailier passe le ballon au pivot, du côté opposé au défenseur. Le pivot reçoit dos au panier, à deux mètres du cercle.",
      focus: ['c', 'x5', 'sf', 'x3'],
      annotations: [{ kind: 'pass', from: [42.9, 23], to: [34.6, 9.8] }],
      intents: {
        sf: 'Il passe loin de x5, dans la main tendue du pivot.',
        c: 'Il reçoit en protégeant le ballon avec son corps.',
        x3: "Il descend d'un pas vers le pivot, prêt à aider.",
      },
    },
    {
      id: 'move',
      t0: 3.4,
      t1: 4.6,
      title: 'Se retourner vers le milieu',
      body:
        "Le pivot sent où est x5 (côté ligne de fond) et part de l'autre côté : un dribble et un pas vers le milieu de la raquette. Son épaule reste entre le défenseur et le ballon.",
      focus: ['c', 'x5'],
      annotations: [{ kind: 'dribble', path: [[33.8, 9.2], [31.6, 8.6], [29.8, 7.8]] }],
      intents: {
        c: "Il lit le contact dans son dos et tourne du côté libre.",
        x5: "Il reste du côté ligne de fond : il a défendu la mauvaise moitié.",
      },
    },
    {
      id: 'hook',
      t0: 4.6,
      t1: 8,
      title: 'Le bras roulé',
      body:
        "Le pivot tire en [[bras roulé|hook-shot]] : de profil, bras tendu au-dessus de la tête, le corps entre x5 et le ballon. Impossible à [[contrer|contre]] sans faute. En défense, les rôles s'inversent : c'est lui qui protège le cercle.",
      focus: ['c', 'x5'],
      intents: {
        c: 'Il tire avec la main la plus éloignée du défenseur.',
        x5: "Il saute, mais le corps du pivot l'empêche d'atteindre le ballon.",
      },
    },
  ],
}
