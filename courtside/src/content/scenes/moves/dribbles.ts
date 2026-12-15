import { dribbleKeys } from '../../../engine/rig'
import { att, def, DRIB_L, DRIB_R, GUARD_L, GUARD_R, moveScene, run } from './kit'

/* ------------------------------------------------------------------ */
/* Between the legs                                                     */
/* ------------------------------------------------------------------ */
const STAG = { y: 2.6, fL: [0.6, 0, -0.75] as [number, number, number], fR: [-0.5, 0, 0.75] as [number, number, number] }

export const betweenLegs = moveScene({
  id: 'move-btl',
  kicker: 'Gestes techniques · 02.2',
  title: 'Between the legs',
  summary: "Changer de main en faisant passer le ballon entre ses jambes : la jambe avant sert de bouclier.",
  goal: 'Changer de main sans exposer le ballon au défenseur, souvent pour préparer une accélération.',
  difficulty: 3,
  duration: 4,
  footballBridge:
    "Pensez au passement de jambes : un geste qui met le corps entre le ballon et l'adversaire, et qui sert surtout à préparer le départ.",
  watchFor: [
    "Le joueur se met en fente, un pied loin devant : c'est la position qui annonce un between the legs.",
    "Les meneurs NBA en enchaînent souvent deux ou trois pour faire bouger le défenseur avant d'accélérer.",
    "Le ballon rebondit exactement sous le corps, entre les pieds : jamais à portée de la main du défenseur.",
  ],
  rig: {
    camera: { x0: -2, x1: 8, top: 7.5 },
    figures: [
      {
        id: 'pg',
        team: 'off',
        label: 'PG',
        name: 'Attaquant',
        keys: [
          att(0, 0, 0, { ...STAG, hR: [0.55, 2.1, 0.95] }),
          att(0.95, 0, 0, { ...STAG, hR: [0.55, 2.1, 0.95] }),
          att(1.25, 0, 0, { ...STAG, y: 2.5, lean: 22, hR: [0.0, 1.45, 0.75] }),
          att(1.45, 0, 0, { ...STAG, y: 2.45, lean: 24, hR: [0.15, 1.7, 0.6], hL: [0.55, 1.35, -0.85] }),
          att(1.65, 0, 0, { ...STAG, y: 2.5, lean: 22, hL: [0.6, 1.95, -0.95], hR: GUARD_R }),
          att(1.9, 0.35, -0.45, { y: 2.55, yaw: -15, lean: 26, fL: [0.6, 0, -0.75], fR: [-0.3, 0.4, 0.4], hL: DRIB_L, hR: GUARD_R }),
          att(2.15, 1.1, -1.0, { y: 2.6, yaw: -20, lean: 26, fL: [0.6, 0.3, -0.9], fR: [1.5, 0, -1.3], hL: DRIB_L, hR: GUARD_R }),
          ...run(2.5, 4, [2.3, -1.6], [6.6, -2.0], { first: 'L', hL: DRIB_L, hR: GUARD_R }),
        ],
      },
      {
        id: 'x1',
        team: 'def',
        label: 'x1',
        name: 'Défenseur',
        keys: [
          def(0, 4.0, 0.2),
          def(1.05, 3.9, 0.3),
          def(1.4, 3.6, 0.45, { lean: 24, hL: [1.7, 1.9, -0.6] }),
          def(1.7, 3.7, 0.4, { lean: 18 }),
          def(2.3, 3.9, -0.3, { lean: 20 }),
          def(2.9, 4.4, -0.9, { lean: 20, yaw: 210 }),
          def(4, 5.8, -1.2, { lean: 18, yaw: 245, fL: [6.1, 0, -0.4], fR: [5.4, 0, -1.9] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('pg', 'R', 0, 0.9, 0.45, [0.6, 0.4, 0.95]),
      { t: 1.3, fig: 'pg', hand: 'R' },
      { t: 1.47, fig: 'pg', rel: [0.08, 0.4, 0.0] },
      { t: 1.64, fig: 'pg', hand: 'L' },
      { t: 2.1, fig: 'pg', hand: 'L' },
      ...dribbleKeys('pg', 'L', 2.1, 4, 0.38, [0.95, 0.4, -0.9]).slice(1),
    ],
  },
  steps: [
    {
      id: 'stance',
      t0: 0,
      t1: 1.15,
      title: 'En fente, pied gauche devant',
      body:
        "L'attaquant écarte ses pieds d'avant en arrière, le gauche devant. Cette position ouvre un passage sous son corps, et met sa jambe avant entre le ballon et le défenseur.",
      callouts: [{ at: [0.6, 0, -1.9], text: 'pied avant' }],
      intents: {
        pg: 'Il dribble main droite, côté opposé au défenseur.',
        x1: 'Il guette le moment où le ballon change de main pour le toucher.',
      },
    },
    {
      id: 'through',
      t0: 1.15,
      t1: 1.7,
      title: 'Le ballon passe sous le corps',
      body:
        "La main droite pousse le ballon vers le sol, entre les deux pieds. Il rebondit sous le corps et remonte dans la main gauche. Le défenseur tend le bras… et tombe sur la jambe avant.",
      focus: ['pg', 'x1'],
      callouts: [{ at: [0.1, 0, 1.6], text: 'rebond entre les pieds' }],
      intents: {
        pg: 'Il garde le dos droit et les yeux sur le défenseur, pas sur le ballon.',
        x1: 'Il tente de piquer le ballon : la jambe avant bloque le passage.',
      },
    },
    {
      id: 'go',
      t0: 1.7,
      t1: 4,
      title: 'Le geste sert à préparer le départ',
      body:
        "Ballon main gauche, l'attaquant pousse sur sa jambe arrière et part à gauche. Le between the legs n'élimine pas seul : il change la main et le rythme, et c'est l'accélération qui suit qui fait la différence.",
      intents: {
        pg: 'Il enchaîne sans temps mort : un pas croisé, puis il accélère.',
        x1: "Encore penché vers la droite, il se retourne trop tard.",
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Behind the back                                                      */
/* ------------------------------------------------------------------ */
export const behindBack = moveScene({
  id: 'move-btb',
  kicker: 'Gestes techniques · 02.3',
  title: 'Behind the back',
  summary: "Le ballon passe dans le dos pour changer de main sans ralentir, quand le défenseur ferme la route en face.",
  goal: 'Changer de direction en pleine course, sans ralentir et sans exposer le ballon.',
  difficulty: 3,
  duration: 4,
  footballBridge:
    "C'est la talonnade en mouvement : le ballon passe derrière soi, là où l'adversaire ne peut pas aller le chercher, et on continue sa course.",
  watchFor: [
    "Il se voit surtout en contre-attaque, à pleine vitesse : le joueur ne veut pas casser son élan.",
    "Le défenseur coupe la route d'un côté ? Le ballon passe dans le dos vers l'autre côté.",
    "Comparez avec le crossover : ici le ballon ne passe jamais devant le défenseur.",
  ],
  rig: {
    camera: { x0: -2, x1: 8, top: 7.5 },
    figures: [
      {
        id: 'pg',
        team: 'off',
        label: 'PG',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.36, [-1.2, 0.6], [1.3, 0.55], { first: 'L', hR: DRIB_R, hL: GUARD_L }),
          att(1.6, 1.7, 0.4, { y: 2.65, lean: 20, fL: [2.0, 0, -0.1], fR: [1.1, 0.5, 0.9], hR: [-0.5, 1.6, 0.6], hL: [0.6, 2.6, -0.8] }),
          att(1.78, 1.95, 0.05, { y: 2.65, yaw: -12, lean: 22, fL: [2.0, 0, -0.1], fR: [1.6, 0.5, 0.7], hR: [-0.35, 1.3, -0.2], hL: [0.7, 1.8, -0.9] }),
          att(1.95, 2.4, -0.4, { y: 2.65, yaw: -25, lean: 22, fL: [2.1, 0.5, -0.4], fR: [2.8, 0, -0.5], hL: DRIB_L, hR: GUARD_R }),
          ...run(2.3, 4, [2.9, -1.1], [6.9, -1.9], { first: 'L', hL: DRIB_L, hR: GUARD_R }),
        ],
      },
      {
        id: 'x1',
        team: 'def',
        label: 'x1',
        name: 'Défenseur',
        keys: [
          def(0, 4.4, 0),
          def(0.8, 4.0, 0.55),
          def(1.4, 3.6, 1.0, { lean: 18 }),
          def(1.9, 3.5, 1.0, { lean: 18 }),
          def(2.4, 3.7, 0.4, { lean: 20 }),
          def(3.0, 4.3, -0.5, { yaw: 215, lean: 20 }),
          def(4, 5.8, -1.0, { yaw: 245, lean: 18, fL: [6.1, 0, -0.2], fR: [5.4, 0, -1.7] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('pg', 'R', 0, 1.35, 0.45, [0.95, 0.4, 0.95]),
      { t: 1.62, fig: 'pg', hand: 'R' },
      { t: 1.8, fig: 'pg', rel: [0.55, 0.4, -0.9] },
      { t: 1.95, fig: 'pg', hand: 'L' },
      { t: 2.3, fig: 'pg', hand: 'L' },
      ...dribbleKeys('pg', 'L', 2.3, 4, 0.34, [1.0, 0.4, -0.9]).slice(1),
    ],
  },
  steps: [
    {
      id: 'run',
      t0: 0,
      t1: 1.36,
      title: 'Lancé, main droite',
      body:
        "L'attaquant arrive vite, en [[dribble]] main droite. Le défenseur glisse pour lui fermer la route de ce côté.",
      intents: {
        pg: 'Il voit le défenseur se décaler devant sa main droite.',
        x1: 'Il coupe la route côté droit de l’attaquant.',
      },
    },
    {
      id: 'wrap',
      t0: 1.36,
      t1: 1.98,
      title: 'Le ballon passe dans le dos',
      body:
        "La main droite enroule le ballon autour de la hanche, dans le dos, et le pousse vers le sol côté gauche, un peu en avant. Le corps reste entre le défenseur et le ballon pendant tout le trajet.",
      focus: ['pg'],
      callouts: [{ at: [1.0, 0, -1.9], text: 'rebond côté gauche' }],
      intents: {
        pg: "Il ne ralentit pas : le ballon change de côté pendant qu'il court.",
        x1: 'Il ne voit plus le ballon, caché derrière le corps.',
      },
    },
    {
      id: 'go',
      t0: 1.98,
      t1: 4,
      title: 'Sans casser l’élan',
      body:
        "Ballon main gauche, l'attaquant continue sa course de l'autre côté. Avec un crossover, il aurait dû ralentir et faire passer le ballon devant le défenseur ; ici, il garde toute sa vitesse.",
      intents: {
        pg: 'Il accélère du côté que le défenseur vient de quitter.',
        x1: 'Engagé à droite, il doit pivoter pour le poursuivre.',
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Spin move                                                            */
/* ------------------------------------------------------------------ */
export const spinMove = moveScene({
  id: 'move-spin',
  kicker: 'Gestes techniques · 02.4',
  title: 'Spin move',
  summary: "Un tour complet sur un pied, dos au défenseur, pour le contourner quand il coupe la route.",
  goal: 'Contourner un défenseur qui a pris position devant soi, en gardant le corps entre lui et le ballon.',
  difficulty: 4,
  duration: 4,
  footballBridge:
    "C'est la roulette : pied posé, on tourne sur soi en gardant le ballon, dos à l'adversaire, et on ressort de l'autre côté.",
  watchFor: [
    "Le pied d'appui (le pivot) ne bouge pas pendant le tour : c'est lui qui rend le geste légal.",
    "Pendant une demi-seconde, le joueur tourne le dos au défenseur : c'est le moment le plus risqué.",
    "La main ne doit pas passer sous le ballon pendant le tour, sinon l'arbitre siffle un « porté ».",
  ],
  rig: {
    camera: { x0: -2, x1: 8, top: 7.5 },
    figures: [
      {
        id: 'pg',
        team: 'off',
        label: 'PG',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.02, [-1.0, 0.25], [1.9, 0.55], { first: 'R', hR: DRIB_R, hL: GUARD_L }),
          att(1.2, 2.3, 0.55, { y: 2.6, lean: 20, fL: [2.75, 0, 0.15], fR: [1.8, 0.1, 1.15], hR: [0.3, 2.2, 0.65], hL: GUARD_L, tagL: 'pivot' }),
          att(1.42, 2.4, 0.05, { y: 2.55, yaw: -70, lean: 14, fL: [2.75, 0, 0.15], fR: [2.0, 0.55, -0.4], hR: [0.25, 2.3, 0.6], hL: [0.6, 3.0, -0.8] }),
          att(1.62, 2.55, -0.4, { y: 2.55, yaw: -150, lean: 12, fL: [2.75, 0, 0.15], fR: [2.1, 0, -1.1], hR: [0.3, 2.3, 0.55], hL: [0.6, 3.0, -0.8] }),
          att(1.82, 2.9, -0.9, { y: 2.6, yaw: -230, lean: 14, fL: [3.4, 0.5, -0.6], fR: [2.1, 0, -1.1], hR: [0.4, 2.3, 0.55], hL: [0.6, 2.8, -0.8] }),
          att(2.02, 3.4, -1.3, { y: 2.65, yaw: -320, lean: 18, fL: [3.95, 0, -1.6], fR: [2.6, 0.5, -1.0], hR: GUARD_R, hL: DRIB_L }),
          ...run(2.3, 4, [4.2, -1.6], [7.4, -1.9], { first: 'R', hL: DRIB_L, hR: GUARD_R }),
        ],
      },
      {
        id: 'x1',
        team: 'def',
        label: 'x1',
        name: 'Défenseur',
        keys: [
          def(0, 4.4, 0),
          def(1.1, 3.95, 0.9, { lean: 16 }),
          def(1.5, 3.9, 0.9, { lean: 22 }),
          def(2.0, 3.9, 0.6, { lean: 18 }),
          def(2.5, 4.1, 0.0, { yaw: 210, lean: 18 }),
          def(4, 5.6, -0.8, { yaw: 245, lean: 18, fL: [5.9, 0, -0.1], fR: [5.2, 0, -1.6] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('pg', 'R', 0, 0.9, 0.45, [0.95, 0.4, 0.95]),
      { t: 1.2, fig: 'pg', hand: 'R' },
      { t: 1.9, fig: 'pg', hand: 'R' },
      { t: 2.05, fig: 'pg', rel: [0.9, 0.4, -0.9] },
      { t: 2.2, fig: 'pg', hand: 'L' },
      ...dribbleKeys('pg', 'L', 2.2, 4, 0.36, [1.0, 0.4, -0.9]).slice(1),
    ],
  },
  steps: [
    {
      id: 'cut',
      t0: 0,
      t1: 1.2,
      title: 'Le défenseur coupe la route',
      body:
        "L'attaquant attaque main droite. Le défenseur est rapide : il se place devant lui et lui ferme le passage. Un crossover serait risqué, il est trop près.",
      intents: {
        pg: 'Il continue vers le défenseur pour le pousser à s’engager.',
        x1: 'Il se met en travers de la route, poids vers l’avant.',
      },
    },
    {
      id: 'pivot',
      t0: 1.2,
      t1: 1.62,
      title: 'Pied pivot, et demi-tour',
      body:
        "Le pied gauche se plante juste devant le défenseur : c'est le pied pivot, il ne bougera plus. L'attaquant tourne sur lui, dos au défenseur, en ramenant le ballon contre sa hanche droite.",
      focus: ['pg'],
      intents: {
        pg: "Il tourne sur le pied gauche et colle le ballon à sa hanche, loin du défenseur.",
        x1: "Penché vers l'avant, il pousse dans un dos : il ne peut pas atteindre le ballon.",
      },
    },
    {
      id: 'out',
      t0: 1.62,
      t1: 2.3,
      title: 'Sortir de l’autre côté',
      body:
        "La jambe droite revient devant, le corps finit son tour et ressort à gauche du défenseur. Le ballon change de main à la sortie. Le geste demande équilibre et timing : trop loin du défenseur, il a le temps de suivre ; trop près, c'est une faute offensive.",
      focus: ['pg', 'x1'],
      intents: {
        pg: 'Il ressort au ras de la hanche du défenseur, ballon main gauche.',
        x1: "Appuyé sur l'attaquant, il perd l'équilibre quand celui-ci tourne.",
      },
    },
    {
      id: 'go',
      t0: 2.3,
      t1: 4,
      title: 'Le défenseur est derrière',
      body:
        "L'attaquant file vers le panier. Le défenseur, qui s'appuyait sur lui, doit se retourner complètement. Le spin move est la réponse quand le défenseur est collé et engagé vers l'avant.",
      intents: {
        pg: 'Il accélère droit vers le panier.',
        x1: 'Il se retourne pour courir après lui.',
      },
    },
  ],
})
