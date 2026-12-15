import { arcKeys, dribbleKeys } from '../../../engine/rig'
import { att, def, DRIB_R, GATHER, GUARD_L, moveScene, run } from './kit'

/* ------------------------------------------------------------------ */
/* Eurostep                                                             */
/* ------------------------------------------------------------------ */
export const eurostep = moveScene({
  id: 'move-eurostep',
  kicker: 'Gestes techniques · 02.5',
  title: 'Eurostep',
  summary: "Deux pas en zigzag après avoir ramassé le ballon : le premier attire le défenseur, le second l'évite.",
  goal: "Finir près du panier en contournant un défenseur qui s'est placé sur la route.",
  difficulty: 3,
  duration: 4.5,
  footballBridge:
    "Une feinte de frappe suivie d'un crochet, mais en deux pas et sans dribbler : le premier appui envoie le défenseur d'un côté, le second passe de l'autre.",
  watchFor: [
    "Comptez les appuis après que le joueur a ramassé le ballon : deux, pas plus. Le troisième serait un marcher.",
    "Le premier pas part d'un côté, le second croise de l'autre : le trajet dessine un Z.",
    "Popularisé en NBA par des joueurs européens (d'où son nom), c'est aujourd'hui un geste de base des arrières.",
  ],
  rig: {
    camera: { x0: -1.5, x1: 14, top: 12 },
    hoop: 12,
    figures: [
      {
        id: 'sg',
        team: 'off',
        label: 'SG',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.36, [-1.2, 0.3], [4.6, 0.3], { first: 'L', hR: DRIB_R, hL: GUARD_L }),
          att(1.7, 5.6, 0.35, { y: 2.75, lean: 16, fL: [5.9, 0, -0.1], fR: [4.9, 0.6, 0.8], ...GATHER }),
          att(2.05, 6.8, 1.45, { y: 2.55, yaw: 30, lean: 14, fR: [7.15, 0, 1.95], fL: [6.2, 0.4, 0.6], ...GATHER, tagR: '1' }),
          att(2.45, 8.2, -1.3, { y: 2.55, yaw: -20, lean: 10, fR: [7.6, 0.4, 0.4], fL: [8.5, 0, -1.65], hL: [0.5, 3.5, -0.75], hR: [0.5, 3.5, -0.15], tagL: '2' }),
          att(2.8, 9.3, -1.0, { y: 3.9, yaw: 0, lean: 4, fL: [9.0, 0.6, -1.4], fR: [9.7, 2.0, -0.6], hR: [0.75, 8.6, 0.15], hL: [0.5, 6.6, -0.4] }),
          att(3.0, 9.6, -0.8, { y: 4.1, lean: 2, fL: [9.3, 0.9, -1.2], fR: [9.9, 2.0, -0.5], hR: [0.8, 8.8, 0.1], hL: [0.4, 5.0, -0.6] }),
          att(3.45, 10.3, -0.5, { y: 2.6, lean: 10, fL: [10.5, 0, -0.95], fR: [10.1, 0, 0.0], hR: [0.6, 3.4, 0.6], hL: [0.6, 3.4, -0.7] }),
          att(4.5, 10.4, -0.5, { y: 3.0, lean: 6, fL: [10.5, 0, -0.95], fR: [10.1, 0, 0.0], hR: [0.3, 2.4, 0.9], hL: [0.3, 2.4, -0.9] }),
        ],
      },
      {
        id: 'x5',
        team: 'def',
        label: 'x5',
        name: "Défenseur d'aide",
        keys: [
          def(0, 9.6, 0),
          def(1.6, 8.9, 0.2),
          def(2.2, 9.0, 2.4, { lean: 22 }),
          def(2.55, 9.2, 2.3, { lean: 16 }),
          def(2.85, 9.4, 1.9, { up: 'L', jump: 1.0, lean: 6 }),
          def(3.3, 9.5, 1.8, { lean: 8 }),
          def(4.5, 9.5, 1.8, { lean: 8 }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('sg', 'R', 0, 1.36, 0.34, [1.0, 0.4, 0.9]),
      { t: 1.7, fig: 'sg', hand: 'R' },
      { t: 3.0, fig: 'sg', hand: 'R' },
      ...arcKeys([10.65, 8.65, -0.7], [12, 10.15, 0], 3.0, 3.5, 1.1).slice(1),
      { t: 3.7, at: [12, 8.4, 0] },
      { t: 4.1, at: [12.3, 0.4, 0.3] },
      { t: 4.5, at: [12.5, 0.9, 0.4] },
    ],
  },
  steps: [
    {
      id: 'drive',
      t0: 0,
      t1: 1.36,
      title: 'Attaque du panier',
      body:
        "L'attaquant fonce vers le panier en dribble. Un défenseur venu en [[aide]] l'attend dans la raquette, prêt à le [[contrer|contre]].",
      intents: {
        sg: 'Il accélère et regarde où se place le défenseur.',
        x5: 'Il se place sur la route, entre l’attaquant et le panier.',
      },
    },
    {
      id: 'gather',
      t0: 1.36,
      t1: 1.75,
      title: 'Ramasser le ballon',
      body:
        "Il ramasse le ballon à deux mains. À partir de ce moment, il n'a plus le droit de dribbler, et il a droit à deux pas pour tirer ou passer.",
      focus: ['sg'],
      intents: {
        sg: 'Il prend le ballon à deux mains, fermement, devant la poitrine.',
      },
    },
    {
      id: 'step1',
      t0: 1.75,
      t1: 2.1,
      title: 'Pas 1 : attirer le défenseur',
      body:
        "Premier pas large vers la droite, épaules et ballon dans la même direction. Le défenseur croit qu'il va tirer de ce côté et glisse pour le bloquer.",
      focus: ['sg', 'x5'],
      intents: {
        sg: 'Il vend la direction : tout son corps part à droite.',
        x5: 'Il glisse à droite pour fermer le passage.',
      },
    },
    {
      id: 'step2',
      t0: 2.1,
      t1: 2.5,
      title: 'Pas 2 : partir de l’autre côté',
      body:
        "Second pas vers la gauche, en croisant devant le défenseur déjà engagé. Le ballon passe du côté gauche du corps pour rester hors de portée.",
      focus: ['sg', 'x5'],
      callouts: [{ at: [7.4, 0, -2.9], text: 'trajet en Z' }],
      intents: {
        sg: 'Il change de direction sur un seul appui et protège le ballon.',
        x5: 'Son poids est sur la mauvaise jambe : il ne peut pas revenir.',
      },
    },
    {
      id: 'finish',
      t0: 2.5,
      t1: 4.5,
      title: 'Finir au cercle',
      body:
        "Il saute sur son pied gauche et dépose le ballon dans le cercle. Le défenseur saute trop tard et du mauvais côté. Difficulté : il faut changer de direction sans dribbler, à pleine vitesse, en respectant les deux pas.",
      intents: {
        sg: 'Il finit en [[layup]] de la main droite, loin du défenseur.',
        x5: 'Il lève le bras, mais il est resté à droite.',
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Step-back                                                            */
/* ------------------------------------------------------------------ */
export const stepBack = moveScene({
  id: 'move-stepback',
  kicker: 'Gestes techniques · 02.6',
  title: 'Step-back',
  summary: "Attaquer vers l'avant, puis sauter en arrière pour tirer avec de l'espace : le défenseur recule… pendant que l'attaquant recule aussi.",
  goal: 'Créer de l’espace pour tirer face à un défenseur qui recule pour protéger le panier.',
  difficulty: 4,
  duration: 4,
  footballBridge:
    "C'est le crochet arrière avant la frappe : on fait croire qu'on va percer, le défenseur recule, et on se recule soi-même pour frapper sans opposition.",
  watchFor: [
    "Le dernier appui avant le saut arrière est violent : c'est lui qui crée la distance.",
    "Le défenseur recule au moment exact où l'attaquant recule aussi : l'écart double.",
    "Ce geste ressemble souvent à un marcher. Il est légal si les appuis se font après avoir ramassé le ballon.",
  ],
  rig: {
    camera: { x0: -2, x1: 8, top: 9 },
    figures: [
      {
        id: 'sg',
        team: 'off',
        label: 'SG',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.02, [-1.4, 0.05], [1.8, 0.2], { first: 'L', hR: DRIB_R, hL: GUARD_L, y: 2.75 }),
          att(1.3, 2.3, 0.25, { y: 2.45, lean: 26, fR: [2.75, 0, 0.75], fL: [1.6, 0.3, -0.5], hR: [0.9, 1.8, 0.8], hL: GUARD_L }),
          att(1.55, 1.4, 0.15, { y: 2.95, lean: 4, fR: [1.7, 0.5, 0.75], fL: [1.4, 0.45, -0.55], ...GATHER }),
          att(1.78, 0.5, 0.05, { y: 2.45, lean: 8, fL: [0.65, 0, -0.65], fR: [0.4, 0, 0.7], ...GATHER, tagL: 'appuis', tagR: '' }),
          att(2.05, 0.5, 0.05, { y: 3.7, lean: 0, fL: [0.6, 0.9, -0.6], fR: [0.4, 0.9, 0.7], hR: [0.55, 7.45, 0.25], hL: [0.45, 7.1, -0.25] }),
          att(2.2, 0.5, 0.05, { y: 3.8, lean: 0, fL: [0.6, 1.0, -0.6], fR: [0.4, 1.0, 0.7], hR: [0.8, 7.9, 0.2], hL: [0.4, 6.6, -0.35] }),
          att(2.55, 0.5, 0.05, { y: 2.7, lean: 4, fL: [0.65, 0, -0.65], fR: [0.4, 0, 0.7], hR: [0.85, 7.4, 0.2], hL: [0.3, 3.0, -0.8] }),
          att(4, 0.5, 0.05, { y: 3.1, lean: 2, fL: [0.65, 0, -0.65], fR: [0.4, 0, 0.7], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x2',
        team: 'def',
        label: 'x2',
        name: 'Défenseur',
        keys: [
          def(0, 4.3, 0),
          def(1.0, 4.4, 0.15, { lean: 16 }),
          def(1.4, 4.75, 0.2, { lean: 20 }),
          def(1.75, 4.6, 0.2, { lean: 18 }),
          def(2.1, 4.1, 0.15, { lean: 14 }),
          def(2.35, 3.7, 0.1, { up: 'R', jump: 0.8, lean: 4 }),
          def(2.8, 3.5, 0.1, { up: 'R', lean: 6 }),
          def(4, 3.5, 0.1, { lean: 8 }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('sg', 'R', 0, 1.36, 0.34, [1.0, 0.4, 0.9]),
      { t: 1.55, fig: 'sg', hand: 'R' },
      { t: 2.2, fig: 'sg', hand: 'R' },
      ...arcKeys([1.4, 8.1, 0.15], [11, 11, 0], 2.2, 3.4, 3.2).slice(1),
    ],
  },
  steps: [
    {
      id: 'attack',
      t0: 0,
      t1: 1.25,
      title: 'Attaquer vers l’avant',
      body:
        "L'attaquant fonce vers le défenseur comme s'il voulait aller au panier. Le défenseur recule pour ne pas se faire dépasser.",
      intents: {
        sg: 'Il attaque fort : le défenseur doit croire à la pénétration.',
        x2: 'Il recule pour protéger le chemin du panier.',
      },
    },
    {
      id: 'plant',
      t0: 1.25,
      t1: 1.55,
      title: 'Planter, et repousser',
      body:
        "Le pied droit se plante devant, violemment, et repousse tout le corps vers l'arrière. Le ballon est ramassé pendant ce saut.",
      focus: ['sg'],
      callouts: [{ at: [2.75, 0, 1.9], text: 'appui de freinage' }],
      intents: {
        sg: 'Il freine d’un coup sur le pied avant et saute en arrière.',
        x2: 'Il recule encore : il n’a pas vu le freinage.',
      },
    },
    {
      id: 'space',
      t0: 1.55,
      t1: 2.05,
      title: 'L’espace est créé',
      body:
        "Il retombe deux pas plus loin, équilibré. Le défenseur, qui reculait, se retrouve à plus d'un mètre et demi. Il doit repartir vers l'avant.",
      focus: ['sg', 'x2'],
      callouts: [{ at: [2.0, 0, 1.8], text: 'espace' }],
      intents: {
        sg: 'Il atterrit les pieds face au panier, prêt à tirer.',
        x2: 'Il comprend et repart vers l’avant, mais il part de loin.',
      },
    },
    {
      id: 'shot',
      t0: 2.05,
      t1: 4,
      title: 'Tirer avant le retour du défenseur',
      body:
        "Il monte et tire avant que la main du défenseur arrive. Le step-back est devenu l'arme favorite des meilleurs tireurs NBA, surtout pour les tirs à 3 points. Difficulté : freiner, sauter en arrière et rester assez équilibré pour un tir précis.",
      intents: {
        sg: 'Il relâche le ballon au sommet de son saut.',
        x2: 'Il saute bras tendu, trop tard et trop loin.',
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Fadeaway                                                             */
/* ------------------------------------------------------------------ */
export const fadeaway = moveScene({
  id: 'move-fadeaway',
  kicker: 'Gestes techniques · 02.7',
  title: 'Fadeaway',
  summary: "Un tir en sautant vers l'arrière : le corps s'éloigne du défenseur, le ballon passe hors de sa portée.",
  goal: 'Tirer malgré un défenseur collé, en augmentant la distance pendant le saut.',
  difficulty: 5,
  duration: 4.5,
  footballBridge:
    "La frappe en déséquilibre arrière : on se recule en frappant pour échapper au défenseur, au prix d'une précision bien plus difficile.",
  watchFor: [
    "Le corps part en arrière, mais le bras de tir reste dirigé vers le panier.",
    "C'est un tir difficile, pris quand le défenseur ne laisse rien d'autre, souvent en fin de possession.",
    "Le défenseur saute bien… mais sa main n'atteint pas le ballon, parti en arrière.",
  ],
  rig: {
    camera: { x0: 2, x1: 14.5, top: 12 },
    hoop: 13,
    figures: [
      {
        id: 'sf',
        team: 'off',
        label: 'SF',
        name: 'Attaquant',
        keys: [
          att(0, 6, 0, { y: 2.6, lean: 14, fL: [6.4, 0, -0.65], fR: [5.6, 0, 0.7], hR: [0.6, 3.0, 0.35], hL: [0.6, 3.0, -0.25] }),
          att(0.7, 6.1, 0.05, { y: 2.5, lean: 18, fL: [6.4, 0, -0.65], fR: [6.7, 0, 0.75], hR: [0.7, 2.8, 0.4], hL: [0.7, 2.8, -0.2] }),
          att(1.1, 6, 0, { y: 2.6, lean: 14, fL: [6.4, 0, -0.65], fR: [5.6, 0, 0.7], hR: [0.6, 3.2, 0.35], hL: [0.6, 3.2, -0.25] }),
          att(1.55, 6, 0, { y: 2.3, lean: 10, fL: [6.4, 0, -0.65], fR: [5.6, 0, 0.7], hR: [0.5, 4.8, 0.3], hL: [0.5, 4.8, -0.2] }),
          att(1.95, 5.5, 0, { y: 3.9, lean: -16, fL: [6.1, 1.0, -0.6], fR: [5.6, 0.9, 0.7], hR: [0.3, 7.5, 0.25], hL: [0.25, 7.2, -0.2] }),
          att(2.1, 5.3, 0, { y: 4.0, lean: -20, fL: [5.9, 1.1, -0.6], fR: [5.4, 1.0, 0.7], hR: [0.7, 7.9, 0.2], hL: [0.1, 6.5, -0.4] }),
          att(2.5, 4.8, 0, { y: 2.6, lean: -6, fL: [5.1, 0, -0.65], fR: [4.6, 0, 0.7], hR: [0.8, 7.2, 0.2], hL: [0.2, 3.0, -0.8] }),
          att(4.5, 4.8, 0, { y: 3.1, lean: 0, fL: [5.1, 0, -0.65], fR: [4.6, 0, 0.7], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x3',
        team: 'def',
        label: 'x3',
        name: 'Défenseur',
        keys: [
          def(0, 7.8, 0, { lean: 14 }),
          def(0.75, 8.0, 0.05, { lean: 16 }),
          def(1.2, 7.8, 0, { lean: 14 }),
          def(1.6, 7.7, 0, { lean: 10, up: 'both' }),
          def(2.0, 7.6, 0, { lean: 4, up: 'both', jump: 1.2 }),
          def(2.4, 7.6, 0, { lean: 6, up: 'R', jump: 0.3 }),
          def(4.5, 7.7, 0, { lean: 10 }),
        ],
      },
    ],
    ball: [
      { t: 0, fig: 'sf', hand: 'R' },
      { t: 2.1, fig: 'sf', hand: 'R' },
      ...arcKeys([5.95, 8.0, 0.1], [13, 10.15, 0], 2.1, 3.1, 3.2, 10).slice(1),
      { t: 3.3, at: [13, 8.4, 0] },
      { t: 3.7, at: [13.3, 0.4, 0.3] },
      { t: 4.5, at: [13.6, 0.8, 0.4] },
    ],
  },
  steps: [
    {
      id: 'tight',
      t0: 0,
      t1: 1.2,
      title: 'Un défenseur collé',
      body:
        "L'attaquant a le ballon, sans dribble, face au panier. Le défenseur est à moins d'un mètre, bras actifs. Un petit pas d'appel (le *jab*) ne l'a pas fait reculer.",
      intents: {
        sf: "Il teste le défenseur avec un jab : aucune ouverture.",
        x3: 'Il reste collé, prêt à sauter sur le tir.',
      },
    },
    {
      id: 'rise',
      t0: 1.2,
      t1: 2.1,
      title: 'Sauter en s’éloignant',
      body:
        "Il fléchit puis saute vers l'arrière. Ses hanches reculent pendant que le ballon monte au-dessus de sa tête. À chaque centimètre, la main du défenseur est plus loin.",
      focus: ['sf', 'x3'],
      callouts: [{ at: [5.6, 0, 1.6], text: 'le corps recule' }],
      intents: {
        sf: 'Il saute en arrière en gardant les épaules face au panier.',
        x3: 'Il saute vers le ballon, mais le ballon s’éloigne.',
      },
    },
    {
      id: 'release',
      t0: 2.1,
      t1: 4.5,
      title: 'Lâcher au sommet',
      body:
        "Il lâche le ballon au point le plus haut, avec un poignet souple. C'est l'un des tirs les plus difficiles : on tire en reculant, il faut compenser avec plus de force et une trajectoire plus haute. Les grands scoreurs en font leur signature.",
      intents: {
        sf: 'Il compense la distance avec une trajectoire haute.',
        x3: "Il a bien défendu : le tir est réussi quand même.",
      },
    },
  ],
})
