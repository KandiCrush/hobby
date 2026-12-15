import { arcKeys, dribbleKeys } from '../../../engine/rig'
import { att, def, DRIB_R, GATHER, GUARD_L, moveScene, run } from './kit'

/*
 * Module 05 — violations et fautes vues en gros plan.
 */

/* ------------------------------------------------------------------ */
/* Marcher                                                              */
/* ------------------------------------------------------------------ */
const HOLD = { y: 2.7, lean: 12, ...GATHER }

export const travel = moveScene({
  id: 'travel',
  kicker: 'Pertes et fautes · 05.3',
  title: 'Marcher',
  summary: "Ballon en main, un pied doit rester planté : c'est le pied pivot. Le lever sans dribbler, c'est marcher.",
  goal: "Comprendre ce que le pied pivot permet, et ce qu'il interdit.",
  difficulty: 1,
  duration: 5,
  defaultRate: 0.5,
  footballBridge:
    "Pas d'équivalent au foot, où l'on court librement avec le ballon. Au basket, ballon en main, on ne peut pas se déplacer : il faut dribbler.",
  watchFor: [
    "L'arbitre fait tourner ses avant-bras l'un autour de l'autre : marcher.",
    "Un joueur qui tourne sur un pied, ballon en main, ne marche pas : il pivote.",
    "Les « marcher » sifflés arrivent souvent au démarrage : le pied pivot décolle avant que le ballon ait quitté la main.",
  ],
  calls: [
    {
      t: 2.75,
      kind: 'violation',
      title: 'Marcher',
      signal: "Les avant-bras tournent l'un autour de l'autre, poings fermés.",
      outcome: 'Ballon aux bleus, remise en jeu sur le côté le plus proche.',
    },
  ],
  rig: {
    camera: { x0: -2, x1: 7.5, top: 7.5 },
    figures: [
      {
        id: 'sf',
        team: 'off',
        label: 'SF',
        name: 'Attaquant',
        keys: [
          att(0, 0, 0, { ...HOLD, fL: [0.45, 0, -0.75], fR: [-0.35, 0, 0.75] }),
          att(0.9, 0, 0, { ...HOLD, fL: [0.45, 0, -0.75], fR: [-0.35, 0, 0.75] }),
          att(1.3, 0.2, 0.1, { ...HOLD, yaw: 15, fL: [0.45, 0, -0.75], fR: [0.75, 0, 0.85] }),
          att(1.8, -0.05, -0.1, { ...HOLD, yaw: -25, fL: [0.45, 0, -0.75], fR: [-0.6, 0, 0.35] }),
          att(2.2, 0, 0, { ...HOLD, fL: [0.45, 0, -0.75], fR: [-0.35, 0, 0.75] }),
          att(2.6, 1.0, -0.1, { ...HOLD, lean: 16, fL: [2.1, 0, -0.6], fR: [-0.35, 0, 0.75], tagL: 'pivot levé' }),
          att(2.95, 2.0, 0.1, { ...HOLD, lean: 16, fL: [2.1, 0.4, -0.6], fR: [2.9, 0, 0.6] }),
          att(3.4, 2.5, 0.0, { y: 3.0, lean: 4, ...GATHER, fL: [2.8, 0, -0.6], fR: [2.6, 0, 0.6] }),
          att(5, 2.5, 0.0, { y: 3.1, lean: 2, ...GATHER, fL: [2.8, 0, -0.6], fR: [2.6, 0, 0.6] }),
        ],
      },
      {
        id: 'x3',
        team: 'def',
        label: 'x3',
        name: 'Défenseur',
        keys: [def(0, 5.2, 0), def(1.3, 5.2, 0.2), def(1.8, 5.2, -0.2), def(2.6, 5.4, 0), def(3.2, 5.8, 0.1, { lean: 8 }), def(5, 5.8, 0.1, { lean: 6 })],
      },
    ],
    ball: [
      { t: 0, fig: 'sf', hand: 'R' },
      { t: 5, fig: 'sf', hand: 'R' },
    ],
  },
  steps: [
    {
      id: 'hold',
      t0: 0,
      t1: 0.9,
      title: 'Ballon en main, à l’arrêt',
      body:
        "L'attaquant tient le ballon sans dribbler. Le premier pied qui reste au sol devient son [[pied pivot|pied-pivot]] : ici, le gauche. Il ne doit plus le déplacer.",
      callouts: [{ at: [0.45, 0, -1.9], text: 'pied pivot' }],
      intents: { sf: 'Il a deux options sans dribbler : passer ou tirer. Et il peut pivoter.' },
    },
    {
      id: 'pivot',
      t0: 0.9,
      t1: 2.2,
      title: 'Pivoter : autorisé',
      body:
        "Il fait tourner son pied droit autour du gauche, vers l'avant puis vers l'arrière, pour protéger le ballon ou trouver un angle de passe. Tant que le pied gauche reste planté, c'est parfaitement légal.",
      focus: ['sf'],
      intents: { sf: 'Le pied droit tourne, le gauche ne bouge pas.' },
    },
    {
      id: 'lift',
      t0: 2.2,
      t1: 2.75,
      title: 'Lever le pied pivot sans dribbler',
      body:
        "Il avance le pied gauche, puis le droit, sans avoir lâché le ballon pour dribbler. Le pied pivot a bougé : c'est un [[marcher]].",
      focus: ['sf'],
      intents: { sf: 'Il démarre en oubliant de dribbler avant de lever le pied pivot.' },
    },
    {
      id: 'call',
      t0: 2.75,
      t1: 5,
      title: 'Violation',
      body:
        "Coup de sifflet : ballon à l'adversaire. Pour partir en dribble légalement, le ballon doit quitter la main avant que le pied pivot ne se soulève. C'est un réflexe à travailler.",
      intents: { sf: 'Perte de balle à son compte.' },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Reprise de dribble                                                   */
/* ------------------------------------------------------------------ */
export const doubleDribble = moveScene({
  id: 'double-dribble',
  kicker: 'Pertes et fautes · 05.4',
  title: 'Reprise de dribble',
  summary: "Dribbler, attraper le ballon à deux mains, puis redribbler : interdit. Une fois le dribble arrêté, il faut passer ou tirer.",
  goal: 'Comprendre pourquoi un joueur qui arrête son dribble devient vulnérable.',
  difficulty: 1,
  duration: 8,
  footballBridge:
    "Aucun équivalent au foot. Imaginez un joueur qui, une fois le ballon pris en main, n'aurait plus le droit de repartir en conduite de balle : il doit passer.",
  watchFor: [
    "L'arbitre mime un dribble des deux mains, alternativement : reprise de dribble.",
    "Un défenseur colle aussitôt un attaquant qui vient d'arrêter son dribble : il ne peut plus le déborder.",
    "« Garder son dribble » est un conseil répété aux meneurs : ne pas l'arrêter sans savoir où passer.",
  ],
  calls: [
    {
      t: 2.5,
      kind: 'violation',
      title: 'Reprise de dribble',
      signal: 'Les deux mains miment un dribble, alternativement.',
      outcome: 'Ballon aux bleus, remise en jeu sur le côté le plus proche.',
    },
    {
      t: 5.8,
      kind: 'violation',
      title: 'Dribble à deux mains',
      signal: 'Les deux mains miment un dribble, alternativement.',
      outcome: 'Reprise de dribble : ballon aux bleus.',
    },
  ],
  rig: {
    camera: { x0: -2, x1: 6, top: 7.5 },
    figures: [
      {
        id: 'pg',
        team: 'off',
        label: 'PG',
        name: 'Attaquant',
        keys: [
          att(0, 0, 0),
          att(1.35, 0.1, 0),
          att(1.6, 0.1, 0, { y: 2.8, lean: 10, ...GATHER }),
          att(2.2, 0, 0, { y: 2.75, lean: 8, ...GATHER }),
          att(2.4, 0, 0, { lean: 20, hR: [0.75, 1.7, 0.95], hL: GUARD_L }),
          att(2.6, 0, 0, { hR: DRIB_R }),
          att(3.0, 0, 0, { y: 2.9, lean: 6, ...GATHER }),
          att(4.6, 0, 0, { y: 2.9, lean: 6, ...GATHER }),
          // Autre cas : il dribble avec les deux mains en même temps
          att(4.85, 0, 0, { y: 2.6, lean: 24, hL: [0.8, 1.5, -0.28], hR: [0.8, 1.5, 0.28] }),
          att(5.15, 0, 0, { y: 2.6, lean: 22, hL: [0.8, 2.0, -0.28], hR: [0.8, 2.0, 0.28] }),
          att(5.45, 0, 0, { y: 2.6, lean: 24, hL: [0.8, 1.5, -0.28], hR: [0.8, 1.5, 0.28] }),
          att(5.75, 0, 0, { y: 2.6, lean: 22, hL: [0.8, 2.0, -0.28], hR: [0.8, 2.0, 0.28] }),
          att(6.2, 0, 0, { y: 2.9, lean: 6, ...GATHER }),
          att(8, 0, 0, { y: 3.0, lean: 4, ...GATHER }),
        ],
      },
      {
        id: 'x1',
        team: 'def',
        label: 'x1',
        name: 'Défenseur',
        keys: [
          def(0, 4.2, 0),
          def(1.4, 4.0, 0),
          def(1.85, 2.9, 0, { lean: 16, hL: [0.6, 3.6, -0.5], hR: [0.6, 3.6, 0.6] }),
          def(8, 2.9, 0, { lean: 14, hL: [0.6, 3.6, -0.5], hR: [0.6, 3.6, 0.6] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('pg', 'R', 0, 1.35, 0.45, [0.85, 0.4, 0.95]),
      { t: 2.3, fig: 'pg', hand: 'R' },
      { t: 2.45, fig: 'pg', rel: [0.85, 0.4, 0.95] },
      { t: 2.6, fig: 'pg', hand: 'R' },
      { t: 4.6, fig: 'pg', hand: 'R' },
      { t: 4.85, fig: 'pg', rel: [0.9, 1.25, 0] },
      { t: 5.0, fig: 'pg', rel: [0.9, 0.4, 0] },
      { t: 5.15, fig: 'pg', rel: [0.9, 1.7, 0] },
      { t: 5.3, fig: 'pg', rel: [0.9, 0.4, 0] },
      { t: 5.45, fig: 'pg', rel: [0.9, 1.25, 0] },
      { t: 5.6, fig: 'pg', rel: [0.9, 0.4, 0] },
      { t: 5.75, fig: 'pg', rel: [0.9, 1.7, 0] },
      { t: 6.2, fig: 'pg', hand: 'R' },
      { t: 8, fig: 'pg', hand: 'R' },
    ],
  },
  steps: [
    {
      id: 'dribble',
      t0: 0,
      t1: 1.35,
      title: 'Un dribble… une seule fois',
      body:
        "L'attaquant [[dribble]] main droite. Tant qu'il dribble, il peut se déplacer où il veut. Mais un joueur n'a droit qu'à une seule séquence de dribble par possession du ballon.",
      intents: { pg: 'Il dribble face à son défenseur.' },
    },
    {
      id: 'stop',
      t0: 1.35,
      t1: 2.3,
      title: 'Il arrête son dribble',
      body:
        "Il attrape le ballon à deux mains. Son dribble est terminé : il peut encore pivoter, passer ou tirer, mais plus dribbler. Le défenseur le sait, et vient le coller.",
      focus: ['pg', 'x1'],
      intents: {
        pg: "Il s'est arrêté sans savoir où passer.",
        x1: "Il colle l'attaquant : celui-ci ne peut plus le déborder.",
      },
    },
    {
      id: 'again',
      t0: 2.3,
      t1: 2.5,
      title: '… et redribble',
      body: "Sous la pression, il remet le ballon au sol pour repartir. C'est une [[reprise de dribble|reprise-de-dribble]].",
      focus: ['pg'],
      intents: { pg: 'Il relance un dribble par réflexe.' },
    },
    {
      id: 'call',
      t0: 2.5,
      t1: 4.6,
      title: 'Violation',
      body:
        "Coup de sifflet : ballon à l'adversaire. Toucher le ballon après un tir ou une perte de contrôle ne compte pas comme un arrêt : on peut alors redribbler.",
      intents: { pg: 'Perte de balle à son compte.' },
    },
    {
      id: 'twohands',
      t0: 4.6,
      t1: 5.8,
      title: 'Autre cas : dribbler à deux mains',
      body: "Cette fois, il frappe le ballon avec les deux mains en même temps. Le dribble se fait toujours d'une seule main à la fois.",
      focus: ['pg'],
      callouts: [{ at: [1.2, 0, -1.9], text: 'deux mains à la fois' }],
      intents: { pg: 'Ses deux mains poussent le ballon ensemble.' },
    },
    {
      id: 'call2',
      t0: 5.8,
      t1: 8,
      title: 'Aussi une reprise de dribble',
      body:
        "Coup de sifflet : dribbler des deux mains en même temps est aussi une [[reprise de dribble|reprise-de-dribble]]. On peut changer de main entre deux rebonds, jamais toucher le ballon des deux mains pendant le dribble.",
      intents: { pg: 'Deuxième perte de balle.' },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Faute offensive : passage en force                                   */
/* ------------------------------------------------------------------ */
export const charge = moveScene({
  id: 'off-foul',
  kicker: 'Pertes et fautes · 05.5',
  title: 'Faute offensive',
  summary: "Le passage en force : l'attaquant percute un défenseur qui avait pris sa place avant lui. C'est l'attaque qui est sanctionnée.",
  goal: "Distinguer un passage en force (faute de l'attaquant) d'un contact illégal du défenseur.",
  difficulty: 2,
  duration: 10,
  defaultRate: 0.5,
  footballBridge:
    "Imaginez un attaquant qui fonce dans un défenseur immobile, bien placé : c'est lui qui est fautif. Au basket, le défenseur a même intérêt à « prendre » ce contact.",
  watchFor: [
    "Le défenseur s'arrête net, pieds posés, face à l'attaquant, avant le contact : c'est ce qui rend la faute offensive.",
    "S'il glissait encore au moment du contact, c'est lui qui est sanctionné : faute défensive.",
    "Sous le panier, le demi-cercle (zone restrictive) interdit au défenseur d'obtenir cette faute.",
  ],
  calls: [
    {
      t: 1.95,
      kind: 'foul',
      title: 'Passage en force',
      signal: 'Selon le règlement FIBA : le poing fermé frappe la paume de l’autre main.',
      outcome:
        "Faute offensive : l'attaque perd le ballon, remise en jeu pour les bleus. Elle compte dans les fautes personnelles de l'attaquant.",
    },
    {
      t: 6.85,
      kind: 'foul',
      title: 'Faute défensive',
      signal: 'Selon le règlement FIBA : les deux mains sur les hanches (obstruction).',
      outcome: "Le défenseur était dans la zone restrictive : pas de passage en force possible. Le panier compte, et l'attaquant tire un lancer franc.",
    },
  ],
  rig: {
    camera: { x0: -2, x1: 13, top: 11 },
    hoop: 12,
    restricted: true,
    figures: [
      {
        id: 'sg',
        team: 'off',
        label: 'SG',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.36, [-2, 0.1], [2.8, 0.1], { first: 'L', hR: DRIB_R, hL: GUARD_L }),
          att(1.85, 3.95, 0.1, { y: 2.6, lean: 26, fL: [4.3, 0, -0.35], fR: [3.4, 0.5, 0.8], hR: [0.6, 3.0, 0.5], hL: [0.6, 3.2, -0.5] }),
          att(2.3, 4.4, 0.2, { y: 2.6, lean: 24, fL: [4.3, 0, -0.35], fR: [4.8, 0, 0.7], hR: [0.6, 3.0, 0.5], hL: [0.6, 3.2, -0.5] }),
          att(5, 4.4, 0.2, { y: 3.0, lean: 6, fL: [4.6, 0, -0.5], fR: [4.3, 0, 0.6], ...GATHER }),
          // Autre cas : même attaque, mais le défenseur est dans la zone restrictive
          att(5.05, 1.4, 0.1, { hR: DRIB_R, hL: GUARD_L }),
          ...run(5.1, 6.5, [1.6, 0.1], [7.4, 0.1], { first: 'L', hR: DRIB_R, hL: GUARD_L }),
          att(6.8, 8.4, 0.1, { y: 3.6, lean: 10, fL: [8.2, 0.8, -0.3], fR: [8.8, 1.6, 0.3], hR: [0.7, 7.6, 0.3], hL: [0.5, 6.4, -0.3] }),
          att(7.3, 9.0, 0.2, { y: 3.4, lean: 6, fL: [8.8, 0.8, -0.3], fR: [9.3, 1.3, 0.3], hR: [0.8, 8.4, 0.2], hL: [0.4, 5.6, -0.5] }),
          att(7.8, 9.4, 0.2, { y: 2.6, lean: 10, fL: [9.6, 0, -0.5], fR: [9.2, 0, 0.6], hR: [0.5, 3.4, 0.7], hL: [0.5, 3.4, -0.7] }),
          att(10, 9.4, 0.2, { y: 3.0, lean: 4, fL: [9.6, 0, -0.5], fR: [9.2, 0, 0.6], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x2',
        team: 'def',
        label: 'x2',
        name: 'Défenseur',
        keys: [
          def(0, 6.8, 1.6),
          def(0.9, 5.4, 0.4, { lean: 12 }),
          def(1.1, 5.1, 0.1, { y: 2.75, lean: 8, hL: [0.35, 3.7, -0.35], hR: [0.35, 3.7, 0.35] }),
          def(1.8, 5.1, 0.1, { y: 2.75, lean: 8, hL: [0.35, 3.7, -0.35], hR: [0.35, 3.7, 0.35] }),
          def(2.1, 5.6, 0.1, { y: 2.4, lean: -28, fL: [5.3, 0, 1.0], fR: [5.2, 0, -0.9], hL: [0.6, 3.8, -0.9], hR: [0.6, 3.8, 0.9] }),
          def(2.6, 6.6, 0.1, { y: 0.9, lean: -75, fL: [5.4, 0.2, 0.9], fR: [5.2, 0.4, -0.8], hL: [0.2, 0.4, -1.4], hR: [0.2, 0.4, 1.4] }),
          def(5, 6.6, 0.1, { y: 0.9, lean: -75, fL: [5.4, 0.2, 0.9], fR: [5.2, 0.4, -0.8], hL: [0.2, 0.4, -1.4], hR: [0.2, 0.4, 1.4] }),
          def(5.05, 10.8, 1.0, { lean: 10 }),
          def(6.0, 10.0, 0.4, { lean: 10 }),
          def(6.75, 9.6, 0.1, { y: 2.75, lean: 8, hL: [0.35, 3.7, -0.35], hR: [0.35, 3.7, 0.35] }),
          def(7.2, 10.3, 0.1, { y: 2.4, lean: -28, fL: [10.0, 0, 1.0], fR: [9.9, 0, -0.9], hL: [0.6, 3.8, -0.9], hR: [0.6, 3.8, 0.9] }),
          def(7.8, 11.2, 0.1, { y: 0.9, lean: -75, fL: [10.0, 0.2, 0.9], fR: [9.8, 0.4, -0.8], hL: [0.2, 0.4, -1.4], hR: [0.2, 0.4, 1.4] }),
          def(10, 11.2, 0.1, { y: 0.9, lean: -75, fL: [10.0, 0.2, 0.9], fR: [9.8, 0.4, -0.8], hL: [0.2, 0.4, -1.4], hR: [0.2, 0.4, 1.4] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('sg', 'R', 0, 1.7, 0.34, [1.0, 0.4, 0.9]),
      { t: 5.05, fig: 'sg', hand: 'R' },
      ...dribbleKeys('sg', 'R', 5.1, 6.46, 0.34, [1.0, 0.4, 0.9]).slice(1),
      { t: 6.9, fig: 'sg', hand: 'R' },
      ...arcKeys([9.4, 8.6, 0.3], [12, 10.15, 0], 7.3, 7.9, 1.2).slice(1),
      { t: 8.1, at: [12, 8.4, 0] },
      { t: 8.5, at: [12.3, 0.4, 0.3] },
      { t: 10, at: [12.6, 0.9, 0.4] },
    ],
  },
  steps: [
    {
      id: 'drive',
      t0: 0,
      t1: 1.0,
      title: "L'attaquant fonce",
      body: "L'attaquant attaque le panier en ligne droite, tête baissée. Un défenseur arrive en glissant pour se mettre sur sa route.",
      intents: {
        sg: 'Il fonce, convaincu de passer.',
        x2: "Il se déplace pour se placer sur la trajectoire.",
      },
    },
    {
      id: 'set',
      t0: 1.0,
      t1: 1.75,
      title: 'Le défenseur prend position',
      body:
        "x2 s'arrête net : deux pieds au sol, buste face à l'attaquant, bras devant lui. Il a pris une position de défense légale avant le contact. À partir de là, c'est à l'attaquant de l'éviter.",
      focus: ['x2'],
      callouts: [{ at: [5.2, 0, -2.0], text: 'pieds posés' }],
      intents: {
        x2: "Il ne bouge plus. Il s'apprête à encaisser le choc.",
        sg: "Il ne voit pas qu'il n'a plus de place.",
      },
    },
    {
      id: 'contact',
      t0: 1.75,
      t1: 1.95,
      title: 'Le contact',
      body: "L'attaquant percute le défenseur de plein fouet, buste en avant.",
      focus: ['sg', 'x2'],
      intents: { sg: 'Il entre dans le défenseur au lieu de le contourner.' },
    },
    {
      id: 'call',
      t0: 1.95,
      t1: 5,
      title: 'Faute de l’attaquant',
      body:
        "C'est un [[passage en force|passage-en-force]] : faute offensive, et l'attaque perd le ballon. Si x2 avait encore été en mouvement au contact, la faute aurait été pour lui. Cette différence se joue souvent à un dixième de seconde, c'est l'une des décisions les plus discutées du basket.",
      intents: {
        x2: 'Il a « pris la charge » : un sacrifice très apprécié des entraîneurs.',
        sg: 'Faute personnelle et perte de balle.',
      },
    },
    {
      id: 'inside',
      t0: 5,
      t1: 6.85,
      title: 'Autre cas : sous le panier',
      body:
        "Même attaque, mais cette fois le défenseur se place juste sous le panier, dans le demi-cercle coloré au sol : la [[zone restrictive|zone-restrictive]].",
      focus: ['sg', 'x2'],
      callouts: [{ at: [9.4, 0, -3.2], text: 'zone restrictive' }],
      intents: {
        sg: 'Il attaque le panier et monte pour finir.',
        x2: 'Il se place dans la zone restrictive pour provoquer le contact.',
      },
    },
    {
      id: 'call2',
      t0: 6.85,
      t1: 10,
      title: 'Dans la zone : faute défensive',
      body:
        "Le contact est identique, mais la décision s'inverse. Dans la zone restrictive, un défenseur ne peut pas obtenir de passage en force : c'est lui qui est sanctionné. Le panier compte, et l'attaquant tire un lancer franc. Cette zone empêche les défenseurs d'attendre sous le cercle pour « voler » des fautes.",
      focus: ['x2'],
      intents: {
        x2: 'Faute défensive : il était dans la zone.',
        sg: 'Panier et lancer franc.',
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Faute sur tireur, et le système des sanctions                        */
/* ------------------------------------------------------------------ */
export const shootingFoul = moveScene({
  id: 'fouls',
  kicker: 'Pertes et fautes · 05.8',
  title: 'Fautes défensives et sanctions',
  summary: "Le défenseur touche le bras du tireur : coup de sifflet, et des lancers francs. Puis le système complet des sanctions.",
  goal: 'Savoir ce que rapporte une faute, et comment elles s’accumulent.',
  difficulty: 2,
  duration: 6,
  defaultRate: 0.5,
  footballBridge:
    "La faute dans la surface qui donne un penalty… sauf qu'au basket, ça arrive des dizaines de fois par match, et que le nombre de « penalties » dépend du tir tenté.",
  watchFor: [
    "Après le coup de sifflet, comptez les doigts levés de l'arbitre : c'est le nombre de lancers francs.",
    "Le panneau d'affichage montre les fautes d'équipe : à partir de la 5e dans un quart-temps, chaque faute donne des lancers francs.",
    "Un joueur avec 5 fautes en NBA (4 en FIBA) joue prudemment : une de plus, et il est exclu du match.",
  ],
  calls: [
    {
      t: 1.85,
      kind: 'foul',
      title: 'Faute sur tireur',
      signal: 'Poing levé (le chrono s’arrête), la main frappe le poignet (contact sur le bras), puis deux doigts levés.',
      outcome: 'Tir raté : 2 lancers francs pour le tireur.',
    },
  ],
  rig: {
    camera: { x0: -1, x1: 14, top: 12 },
    hoop: 13,
    figures: [
      {
        id: 'sg',
        team: 'off',
        label: 'SG',
        name: 'Tireur',
        keys: [
          att(0, 3, 0, { y: 2.7, lean: 10, fL: [3.4, 0, -0.65], fR: [2.7, 0, 0.7], ...GATHER }),
          att(1.2, 3, 0, { y: 2.3, lean: 10, fL: [3.4, 0, -0.65], fR: [2.7, 0, 0.7], ...GATHER }),
          att(1.55, 3, 0, { y: 3.6, lean: 0, fL: [3.4, 0.8, -0.65], fR: [2.7, 0.8, 0.7], hR: [0.6, 7.4, 0.25], hL: [0.5, 7.1, -0.2] }),
          att(1.8, 3, 0, { y: 3.7, lean: -6, fL: [3.4, 0.9, -0.65], fR: [2.7, 0.9, 0.7], hR: [0.8, 6.6, 0.45], hL: [0.4, 6.4, -0.3] }),
          att(2.2, 3.1, 0, { y: 2.6, lean: 6, fL: [3.4, 0, -0.65], fR: [2.8, 0, 0.7], hR: [0.6, 3.6, 0.6], hL: [0.4, 3.2, -0.7] }),
          att(6, 3.1, 0, { y: 3.0, lean: 2, fL: [3.4, 0, -0.65], fR: [2.8, 0, 0.7], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x2',
        team: 'def',
        label: 'x2',
        name: 'Défenseur',
        keys: [
          def(0, 9.5, 0.2, { lean: 8 }),
          def(1.0, 7.0, 0.1, { lean: 16, fL: [7.2, 0, 1.0], fR: [6.6, 0.4, -0.9] }),
          def(1.4, 5.3, 0.1, { lean: 10, up: 'R' }),
          def(1.75, 4.7, 0.1, { jump: 1.1, lean: 14, hR: [0.95, 6.3, 0.35], hL: [0.4, 4.0, -1.0] }),
          def(2.2, 4.4, 0.1, { lean: 10 }),
          def(6, 4.4, 0.1, { lean: 6 }),
        ],
      },
    ],
    ball: [
      { t: 0, fig: 'sg', hand: 'R' },
      { t: 1.85, fig: 'sg', hand: 'R' },
      ...arcKeys([3.7, 7.2, 0.3], [12.4, 10.15, 0.4], 1.85, 2.75, 2.6, 8).slice(1),
      { t: 3.0, at: [11.0, 11.0, 1.2] },
      { t: 3.5, at: [9.6, 0.4, 1.6] },
      { t: 4.1, at: [8.8, 1.8, 1.8] },
      { t: 4.7, at: [8.2, 0.4, 2.0] },
      { t: 6, at: [7.6, 0.4, 2.2] },
    ],
  },
  steps: [
    {
      id: 'closeout',
      t0: 0,
      t1: 1.3,
      title: 'Le défenseur arrive lancé',
      body: "Le tireur reçoit seul. Son défenseur sprinte vers lui pour gêner le tir : c'est un [[closeout]]. Il arrive trop vite pour freiner proprement.",
      intents: {
        sg: 'Il se prépare à tirer.',
        x2: "Il court vers le tireur, bras levé. Il n'a pas le temps de freiner.",
      },
    },
    {
      id: 'contact',
      t0: 1.3,
      t1: 1.85,
      title: 'La main tape le bras',
      body: "Le tireur monte, le défenseur saute vers lui et rabat la main : il frappe l'avant-bras du tireur au lieu du ballon.",
      focus: ['sg', 'x2'],
      callouts: [{ at: [4.2, 8.6, 0.4], text: 'contact sur le bras' }],
      intents: {
        x2: 'Il vise le ballon, touche le bras.',
        sg: 'Son geste est perturbé.',
      },
    },
    {
      id: 'call',
      t0: 1.85,
      t1: 3.6,
      title: 'Faute sur tireur',
      body:
        "Le tir est raté, mais il y a [[faute sur tireur|faute-de-tireur]] : 2 [[lancers francs|lancer-franc]]. Si le tir était derrière la ligne à 3 points : 3 lancers francs. Si le ballon était quand même rentré : panier accordé et 1 lancer franc, le fameux [[and-one]].",
      board: [
        { label: 'Fautes de x2 (NBA)', value: 3, max: 6, mark: 6, note: 'Exclu à la 6e (à la 5e en FIBA).' },
        { label: "Fautes d'équipe · ce quart-temps", value: 5, max: 6, mark: 5, note: 'Dès la 5e : 2 lancers francs à chaque faute.' },
      ],
      intents: { sg: 'Il ira tirer deux lancers francs.' },
    },
    {
      id: 'system',
      t0: 3.6,
      t1: 6,
      title: 'Le système des fautes',
      body:
        "Chaque faute compte deux fois. Pour le joueur : 6 fautes en NBA (5 en FIBA) et il est exclu du match. Pour l'équipe : à partir de la 5e [[faute d'équipe|faute-equipe]] dans un quart-temps, toute faute défensive donne 2 lancers francs. Les fautes les plus graves, antisportives (FIBA) ou *flagrant* (NBA), donnent 2 lancers francs et le ballon. Une faute technique (contestation, comportement) donne 1 lancer franc.",
      board: [
        { label: 'Fautes de x2 (NBA)', value: 3, max: 6, mark: 6, note: 'À 6, il quitte le match.' },
        { label: "Fautes d'équipe · ce quart-temps", value: 5, max: 6, mark: 5, note: 'Seuil atteint : la prochaine faute, même sans tir, donne 2 lancers francs.' },
      ],
      intents: {
        x2: 'Une faute personnelle de plus à son compteur, et une faute d’équipe.',
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Violations : l'interférence (goaltending) et les autres              */
/* ------------------------------------------------------------------ */
const arc = arcKeys([1.6, 8.0, 0.2], [12, 10.15, 0], 2.0, 3.0, 2.0, 25).slice(0, 24)

export const goaltending = moveScene({
  id: 'rules-violations',
  kicker: 'Règles · 07.5',
  title: 'Violations',
  summary: "L'interférence : toucher un tir qui redescend vers le panier est interdit. Et le récapitulatif de toutes les violations.",
  goal: 'Savoir ce qui est une violation, et ce que ça coûte.',
  difficulty: 1,
  duration: 7,
  defaultRate: 0.5,
  calls: [
    {
      t: 2.95,
      kind: 'violation',
      title: 'Interférence',
      outcome: 'Le panier est accordé : 2 points, comme si le ballon était rentré.',
    },
  ],
  compare: [
    { label: 'Toucher un tir qui redescend', nba: 'Interdit', fiba: 'Interdit' },
    { label: 'Toucher le ballon sur le cercle', nba: 'Interdit', fiba: 'Autorisé' },
    { label: 'Retour en zone', nba: 'Violation', fiba: 'Violation' },
    { label: 'Pied volontaire', nba: 'Violation', fiba: 'Violation' },
  ],
  footballBridge:
    "Pas d'équivalent au foot. Imaginez une règle interdisant au gardien de toucher un ballon qui a déjà commencé à retomber vers son but : au basket, ce serait trop facile de tout contrer sous le cercle.",
  watchFor: [
    "Un contre spectaculaire sur un ballon qui descendait déjà : regardez l'arbitre, il peut accorder le panier.",
    "En FIBA, les joueurs peuvent toucher un ballon posé sur le cercle ; en NBA, c'est interdit.",
    "Les violations ne donnent pas de lancers francs : seulement le ballon à l'adversaire (ou le panier, pour l'interférence défensive).",
  ],
  rig: {
    camera: { x0: -1, x1: 14, top: 12 },
    hoop: 12,
    figures: [
      {
        id: 'sg',
        team: 'off',
        label: 'SG',
        name: 'Tireur',
        keys: [
          att(0, 1, 0, { y: 2.7, lean: 8, fL: [1.4, 0, -0.65], fR: [0.7, 0, 0.7], ...GATHER }),
          att(1.5, 1, 0, { y: 2.3, lean: 8, fL: [1.4, 0, -0.65], fR: [0.7, 0, 0.7], ...GATHER }),
          att(1.85, 1, 0, { y: 3.6, lean: 0, fL: [1.4, 0.8, -0.65], fR: [0.7, 0.8, 0.7], hR: [0.6, 7.4, 0.25], hL: [0.5, 7.1, -0.2] }),
          att(2.0, 1, 0, { y: 3.7, lean: 0, fL: [1.4, 0.9, -0.65], fR: [0.7, 0.9, 0.7], hR: [0.8, 7.9, 0.2], hL: [0.4, 6.6, -0.35] }),
          att(2.4, 1, 0, { y: 2.7, lean: 4, fL: [1.4, 0, -0.65], fR: [0.7, 0, 0.7], hR: [0.8, 7.2, 0.2], hL: [0.3, 3.0, -0.8] }),
          att(7, 1, 0, { y: 3.1, lean: 2, fL: [1.4, 0, -0.65], fR: [0.7, 0, 0.7], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x5',
        team: 'def',
        label: 'x5',
        name: 'Défenseur',
        keys: [
          def(0, 11.9, 0.3, { lean: 6 }),
          def(2.4, 11.9, 0.3, { y: 2.3, lean: 8 }),
          def(2.92, 11.9, 0.3, { jump: 3.5, lean: 4, hR: [0.7, 10.4, 0.35], hL: [0.3, 7.6, -0.6] }),
          def(3.3, 11.9, 0.3, { jump: 2.0, lean: 4, hR: [0.5, 8.4, 0.4], hL: [0.3, 6.6, -0.6] }),
          def(3.8, 11.9, 0.3, { lean: 8 }),
          def(7, 11.9, 0.3, { lean: 6 }),
        ],
      },
    ],
    ball: [
      { t: 0, fig: 'sg', hand: 'R' },
      { t: 2.0, fig: 'sg', hand: 'R' },
      ...arc.slice(1),
      { t: 3.4, at: [8.4, 7, 1.8] },
      { t: 3.9, at: [7.6, 0.4, 2.4] },
      { t: 4.6, at: [7, 1.2, 2.8] },
      { t: 5.4, at: [6.4, 0.4, 3.0] },
      { t: 7, at: [6.0, 0.4, 3.1] },
    ],
  },
  steps: [
    {
      id: 'shot',
      t0: 0,
      t1: 2.0,
      title: 'Un tir part',
      body: "L'arrière tire de loin. Sous le panier, le [[pivot]] adverse attend, prêt à sauter.",
      intents: { sg: 'Il tire.', x5: 'Il se prépare à sauter.' },
    },
    {
      id: 'down',
      t0: 2.0,
      t1: 2.92,
      title: 'Le ballon redescend',
      body:
        "Le ballon passe le sommet de sa trajectoire et redescend vers le cercle. À partir de ce moment, personne n'a le droit de le toucher tant qu'il peut encore entrer.",
      intents: { x5: 'Il saute vers le ballon.' },
    },
    {
      id: 'touch',
      t0: 2.92,
      t1: 3.4,
      title: 'Il le touche en descente',
      body: "Le défenseur frappe le ballon juste au-dessus du cercle, alors qu'il descendait. Ce n'est pas un contre : c'est une interférence (*goaltending*).",
      focus: ['x5'],
      callouts: [{ at: [11.0, 11.4, -1.6], text: 'ballon en descente' }],
      intents: { x5: 'Il dévie un ballon qui descendait déjà.' },
    },
    {
      id: 'call',
      t0: 3.4,
      t1: 5,
      title: 'Panier accordé',
      body:
        "Coup de sifflet : le panier compte comme s'il était rentré. Si c'est un attaquant qui touche le ballon en descente, le panier est annulé et le ballon va à la défense.",
      intents: { sg: '2 points, sans que le ballon soit rentré.' },
    },
    {
      id: 'recap',
      t0: 5,
      t1: 7,
      title: 'Toutes les violations',
      body:
        "Une violation n'est pas une faute : pas de contact, pas de lancer franc, seulement le ballon à l'adversaire. Les principales : [[marcher]], [[reprise de dribble|reprise-de-dribble]], sortie, 3, 5, 8 et 24 secondes, retour en zone (ramener le ballon dans son [[terrain arrière|terrain-arriere]]), pied volontaire, et l'interférence.",
    },
  ],
})
