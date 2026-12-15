import { arcKeys, dribbleKeys } from '../../../engine/rig'
import { att, def, DRIB_R, GATHER, GUARD_L, moveScene, run } from './kit'

/* ------------------------------------------------------------------ */
/* Layup                                                                */
/* ------------------------------------------------------------------ */
export const layup = moveScene({
  id: 'move-layup',
  kicker: 'Gestes techniques · 02.8',
  title: 'Layup',
  summary: "Le tir en course : deux pas après avoir ramassé le ballon, impulsion sur un pied, ballon déposé contre la planche.",
  goal: 'Marquer près du panier en pleine course, avec le geste le plus sûr du basket.',
  difficulty: 1,
  duration: 4.5,
  footballBridge:
    "C'est le plat du pied face au but vide : le geste le plus simple et le plus sûr, celui qu'on travaille dès le premier entraînement.",
  watchFor: [
    "Comptez : droite, gauche, saut (pour un droitier qui finit main droite). C'est le rythme de tous les layups.",
    "Le ballon touche souvent le carré dessiné sur la planche : c'est le point de visée.",
    "Le genou opposé à la main de tir monte : il protège le ballon et donne de la hauteur.",
  ],
  rig: {
    camera: { x0: -2, x1: 14, top: 12 },
    hoop: 12,
    figures: [
      {
        id: 'sg',
        team: 'off',
        label: 'SG',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.36, [-2, 0.4], [4.6, 0.2], { first: 'L', hR: DRIB_R, hL: GUARD_L }),
          att(1.7, 6.0, 0.2, { y: 2.8, lean: 14, fL: [6.3, 0, -0.2], fR: [5.2, 0.6, 0.6], ...GATHER }),
          att(2.0, 7.2, 0.2, { y: 2.65, lean: 12, fR: [7.5, 0, 0.55], fL: [6.6, 0.5, -0.4], ...GATHER, tagR: '1' }),
          att(2.35, 8.7, 0.1, { y: 2.5, lean: 6, fL: [9.0, 0, -0.35], fR: [8.4, 0.5, 0.5], ...GATHER, tagL: '2' }),
          att(2.7, 10.0, 0.05, { y: 4.4, lean: 0, fL: [9.7, 0.9, -0.35], fR: [10.3, 2.4, 0.35], hR: [0.75, 9.0, 0.3], hL: [0.45, 7.4, -0.3] }),
          att(2.85, 10.2, 0.05, { y: 4.5, lean: -2, fL: [9.9, 1.1, -0.35], fR: [10.5, 2.3, 0.35], hR: [0.85, 9.2, 0.3], hL: [0.3, 6.0, -0.5] }),
          att(3.3, 10.9, 0.1, { y: 2.6, lean: 8, fL: [11.2, 0, -0.55], fR: [10.8, 0, 0.6], hR: [0.5, 3.4, 0.7], hL: [0.5, 3.4, -0.7] }),
          att(4.5, 11.0, 0.1, { y: 3.1, lean: 2, fL: [11.2, 0, -0.55], fR: [10.8, 0, 0.6], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('sg', 'R', 0, 1.36, 0.34, [1.0, 0.4, 0.9]),
      { t: 1.7, fig: 'sg', hand: 'R' },
      { t: 2.85, fig: 'sg', hand: 'R' },
      { t: 3.1, at: [12.95, 10.9, 0.55] },
      { t: 3.3, at: [12.1, 10.1, 0.1] },
      { t: 3.5, at: [12, 8.4, 0] },
      { t: 3.9, at: [12.3, 0.4, 0.3] },
      { t: 4.5, at: [12.6, 0.9, 0.4] },
    ],
  },
  steps: [
    {
      id: 'approach',
      t0: 0,
      t1: 1.7,
      title: 'L’approche, puis ramasser le ballon',
      body:
        "Le joueur arrive en [[dribble]] vers le panier, puis ramasse le ballon à deux mains. À partir de là, il a droit à deux pas.",
      intents: { sg: "Il ramasse le ballon au bon endroit : ni trop loin, ni trop près du panier." },
    },
    {
      id: 'steps',
      t0: 1.7,
      t1: 2.4,
      title: 'Deux pas : droite, gauche',
      body:
        "Premier pas pied droit, second pas pied gauche. Ce rythme est la base : le dernier appui est sur le pied opposé à la main qui va tirer.",
      callouts: [{ at: [8.1, 0, 1.6], text: 'droite · gauche' }],
      intents: { sg: 'Le second pas est plus court : il transforme la vitesse en hauteur.' },
    },
    {
      id: 'jump',
      t0: 2.4,
      t1: 2.85,
      title: 'Impulsion sur un pied',
      body:
        "Il saute sur le pied gauche, genou droit levé, ballon monté à une main. Le genou levé l'aide à monter et protège le ballon d'un défenseur qui arriverait de face.",
      intents: { sg: 'Il monte le ballon le plus haut possible, bras tendu.' },
    },
    {
      id: 'board',
      t0: 2.85,
      t1: 4.5,
      title: 'Contre la planche, dans le cercle',
      body:
        "Il dépose le ballon en douceur contre la planche, dans le carré, et le ballon tombe dans le cercle. C'est le [[layup]] : le tir le plus sûr du basket, celui que les joueurs NBA réussissent la grande majorité du temps sans opposition.",
      callouts: [{ at: [13.25, 12.1, 0], text: 'le carré' }],
      intents: { sg: 'Il lâche le ballon doucement : la planche fait le reste.' },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Dunk                                                                 */
/* ------------------------------------------------------------------ */
export const dunk = moveScene({
  id: 'move-dunk',
  kicker: 'Gestes techniques · 02.9',
  title: 'Dunk',
  summary: "Sauter assez haut pour enfoncer le ballon dans le cercle, à 3,05 m du sol.",
  goal: 'Marquer en plaçant la main au-dessus du cercle : impossible à contrer une fois la main en haut.',
  difficulty: 4,
  duration: 4.5,
  footballBridge:
    "La tête smashée au second poteau : un geste spectaculaire qui demande une détente hors norme, et qui fait lever le stade.",
  watchFor: [
    "Regardez la main au-dessus du cercle : pour dunker, il faut toucher environ 3,20 m.",
    "Un dunk vaut 2 points, comme un layup. Sa valeur est surtout dans l'impact sur le match et le public.",
    "Le joueur peut s'accrocher au cercle juste après, mais pas trop longtemps : c'est une faute technique.",
  ],
  rig: {
    camera: { x0: -2, x1: 14, top: 12.5 },
    hoop: 12,
    figures: [
      {
        id: 'sf',
        team: 'off',
        label: 'SF',
        name: 'Attaquant',
        keys: [
          ...run(0, 1.36, [-2, 0.3], [4.6, 0.2], { first: 'L', hR: DRIB_R, hL: GUARD_L }),
          att(1.7, 6.0, 0.2, { y: 2.8, lean: 14, fL: [6.3, 0, -0.2], fR: [5.2, 0.6, 0.6], ...GATHER }),
          att(2.0, 7.3, 0.15, { y: 2.6, lean: 12, fR: [7.6, 0, 0.5], fL: [6.7, 0.5, -0.4], ...GATHER, tagR: '1' }),
          att(2.3, 8.6, 0.1, { y: 2.3, lean: 8, fL: [9.0, 0, -0.35], fR: [8.3, 0.4, 0.5], hR: [0.3, 4.4, 0.3], hL: [0.3, 4.4, -0.3], tagL: '2' }),
          att(2.7, 10.4, 0.05, { y: 5.4, lean: 0, fL: [10.1, 2.2, -0.35], fR: [10.6, 3.6, 0.35], hR: [0.85, 10.9, 0.2], hL: [0.5, 9.0, -0.3] }),
          att(2.9, 10.8, 0.05, { y: 5.8, lean: 4, fL: [10.6, 2.5, -0.35], fR: [11.0, 3.4, 0.35], hR: [1.15, 10.9, 0.1], hL: [0.4, 7.6, -0.5] }),
          att(3.05, 11.0, 0.05, { y: 5.4, lean: 6, fL: [10.8, 2.2, -0.35], fR: [11.1, 2.7, 0.35], hR: [1.0, 9.8, 0.1], hL: [0.3, 6.8, -0.6] }),
          att(3.45, 11.4, 0.1, { y: 2.6, lean: 10, fL: [11.7, 0, -0.55], fR: [11.3, 0, 0.6], hR: [0.5, 3.4, 0.7], hL: [0.5, 3.4, -0.7] }),
          att(4.5, 11.4, 0.1, { y: 3.1, lean: 2, fL: [11.7, 0, -0.55], fR: [11.3, 0, 0.6], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('sf', 'R', 0, 1.36, 0.34, [1.0, 0.4, 0.9]),
      { t: 1.7, fig: 'sf', hand: 'R' },
      { t: 2.95, fig: 'sf', hand: 'R' },
      { t: 3.05, at: [12, 10.3, 0] },
      { t: 3.2, at: [12, 8.4, 0] },
      { t: 3.55, at: [12.3, 0.4, 0.3] },
      { t: 4.5, at: [12.8, 1.1, 0.4] },
    ],
  },
  steps: [
    {
      id: 'approach',
      t0: 0,
      t1: 2.0,
      title: 'Prendre de la vitesse',
      body:
        "Le joueur arrive lancé. La vitesse de la course est ce qui va se transformer en hauteur au moment du saut.",
      intents: { sf: 'Il ramasse le ballon et fait un premier grand pas.' },
    },
    {
      id: 'load',
      t0: 2.0,
      t1: 2.35,
      title: 'Le dernier appui, très fléchi',
      body:
        "Le dernier pas est court et le genou plie fortement : c'est un ressort qu'on comprime. Le ballon descend un instant, avant de remonter avec tout le corps.",
      focus: ['sf'],
      intents: { sf: 'Il plie la jambe d’appel et descend le ballon pour prendre de l’élan.' },
    },
    {
      id: 'flight',
      t0: 2.35,
      t1: 2.95,
      title: 'La main au-dessus du cercle',
      body:
        "Le cercle est à 3,05 m. Pour dunker, la main doit monter plus haut, autour de 3,20 m. Un joueur de 2 m qui lève le bras touche environ 2,65 m : il doit sauter plus de 50 cm.",
      callouts: [{ at: [12.0, 10.9, -2.2], text: '3,05 m' }],
      intents: { sf: 'Il monte le ballon à bout de bras, au-dessus du cercle.' },
    },
    {
      id: 'slam',
      t0: 2.95,
      t1: 4.5,
      title: 'Enfoncer le ballon',
      body:
        "Il pousse le ballon vers le bas, à travers le cercle. Une fois la main au-dessus du cercle, aucun défenseur ne peut le contrer sans faute. Le [[dunk]] vaut 2 points, comme un layup, mais il est le plus sûr de tous les tirs.",
      intents: { sf: 'Il enfonce le ballon et retombe en équilibre.' },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Alley-oop                                                            */
/* ------------------------------------------------------------------ */
export const alleyOop = moveScene({
  id: 'move-alleyoop',
  kicker: 'Gestes techniques · 02.10',
  title: 'Alley-oop',
  summary: "Une passe lobée au-dessus du cercle, attrapée en l'air et enfoncée avant de retomber.",
  goal: 'Marquer au-dessus de la défense grâce à une passe et un saut parfaitement synchronisés.',
  difficulty: 5,
  duration: 5,
  footballBridge:
    "Le centre parfait repris de volée ou de la tête : passeur et finisseur se donnent rendez-vous en un point de l'espace, au même instant.",
  watchFor: [
    "Le passeur ne vise pas le joueur, mais un point au-dessus du cercle où il sera dans une seconde.",
    "Le finisseur part souvent de loin, le dos du défenseur tourné : on parle d'un *lob*.",
    "Le ballon ne doit jamais toucher le sol ni être posé : passe et dunk se font en l'air.",
  ],
  rig: {
    camera: { x0: -3, x1: 14, top: 13 },
    hoop: 12,
    figures: [
      {
        id: 'pg',
        team: 'off',
        label: 'PG',
        name: 'Passeur',
        keys: [
          att(0, 1.5, -2.8, { y: 2.8, lean: 12, fL: [1.9, 0, -3.3], fR: [1.1, 0, -2.2], hR: DRIB_R, hL: GUARD_L }),
          att(1.6, 1.6, -2.8, { y: 2.8, lean: 12, fL: [1.9, 0, -3.3], fR: [1.1, 0, -2.2], ...GATHER }),
          att(1.9, 1.6, -2.8, { y: 2.9, lean: 2, fL: [1.9, 0, -3.3], fR: [1.1, 0, -2.2], hR: [0.4, 6.5, 0.3], hL: [0.4, 6.4, -0.3] }),
          att(2.1, 1.7, -2.8, { y: 3.0, lean: 0, fL: [1.9, 0, -3.3], fR: [1.1, 0, -2.2], hR: [0.9, 6.8, 0.3], hL: [0.9, 6.7, -0.3] }),
          att(5, 1.7, -2.8, { y: 3.0, lean: 2, fL: [1.9, 0, -3.3], fR: [1.1, 0, -2.2], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'sf',
        team: 'off',
        label: 'SF',
        name: 'Finisseur',
        keys: [
          att(0, -1.5, 1.2, { y: 3.0, lean: 6, fL: [-1.2, 0, 0.8], fR: [-1.8, 0, 1.6], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
          ...run(1.0, 2.36, [-1.2, 1.1], [7.6, 0.4], { first: 'R', step: 0.27, hR: [0.4, 3.0, 0.8], hL: [0.4, 3.0, -0.8], lean: 16 }),
          att(2.55, 8.8, 0.3, { y: 2.3, lean: 8, fL: [9.1, 0, -0.1], fR: [8.9, 0, 0.7], hR: [0.0, 3.0, 0.9], hL: [0.0, 3.0, -0.9], tagL: 'saut' }),
          att(2.9, 10.6, 0.15, { y: 5.7, lean: 0, fL: [10.4, 2.4, -0.3], fR: [10.7, 2.6, 0.5], hR: [0.8, 10.9, 0.3], hL: [0.8, 10.8, -0.3] }),
          att(3.05, 10.9, 0.1, { y: 5.8, lean: 4, fL: [10.7, 2.5, -0.3], fR: [11.0, 2.6, 0.5], hR: [1.05, 10.8, 0.1], hL: [0.7, 10.2, -0.4] }),
          att(3.2, 11.0, 0.1, { y: 5.4, lean: 6, fL: [10.8, 2.2, -0.3], fR: [11.1, 2.3, 0.5], hR: [1.0, 9.6, 0.1], hL: [0.4, 7.0, -0.6] }),
          att(3.6, 11.4, 0.1, { y: 2.6, lean: 10, fL: [11.7, 0, -0.55], fR: [11.3, 0, 0.6], hR: [0.5, 3.4, 0.7], hL: [0.5, 3.4, -0.7] }),
          att(5, 11.4, 0.1, { y: 3.1, lean: 2, fL: [11.7, 0, -0.55], fR: [11.3, 0, 0.6], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x3',
        team: 'def',
        label: 'x3',
        name: 'Défenseur du finisseur',
        keys: [
          def(0, 0.5, 1.4, { lean: 10, yaw: 200 }),
          def(1.1, 0.6, 1.0, { lean: 10, yaw: 230 }),
          def(1.6, 1.8, 0.8, { lean: 14, yaw: 180 }),
          def(2.4, 4.6, 0.6, { lean: 18, yaw: 0, fL: [4.9, 0, 0.0], fR: [4.2, 0.5, 1.1] }),
          def(3.2, 7.0, 0.5, { lean: 14, yaw: 0, fL: [7.3, 0, -0.1], fR: [6.6, 0.4, 1.0] }),
          def(5, 7.6, 0.5, { lean: 6, yaw: 0, fL: [7.9, 0, -0.1], fR: [7.3, 0, 1.0] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('pg', 'R', 0, 1.36, 0.45, [0.9, 0.4, 0.9]),
      { t: 1.6, fig: 'pg', hand: 'R' },
      { t: 2.1, fig: 'pg', hand: 'R' },
      ...arcKeys([2.9, 7.0, -2.5], [11.7, 11.1, 0.25], 2.1, 2.95, 4.2, 10).slice(1),
      { t: 3.1, fig: 'sf', hand: 'R' },
      { t: 3.22, at: [12, 10.2, 0] },
      { t: 3.4, at: [12, 8.4, 0] },
      { t: 3.75, at: [12.3, 0.4, 0.3] },
      { t: 5, at: [12.9, 1.0, 0.4] },
    ],
  },
  steps: [
    {
      id: 'read',
      t0: 0,
      t1: 1.6,
      title: 'Le signal',
      body:
        "Le finisseur voit que son défenseur le regarde mal, tourné vers le ballon. Il part en sprint vers le panier, dans son dos. Le passeur a vu le même espace.",
      intents: {
        pg: "Il voit le défenseur tourné vers lui et l'espace au-dessus du cercle.",
        sf: 'Il démarre dans le dos de son défenseur.',
        x3: 'Il regarde le ballon et perd son joueur de vue.',
      },
    },
    {
      id: 'lob',
      t0: 1.6,
      t1: 2.55,
      title: 'Une passe vers un point, pas vers un joueur',
      body:
        "Le passeur lance un ballon haut et doux vers un point au-dessus du cercle, là où le finisseur sera au sommet de son saut. Trop court, la défense l'intercepte ; trop long, il passe au-dessus.",
      focus: ['pg', 'sf'],
      intents: {
        pg: 'Il lobe le ballon vers le cercle, pas vers son coéquipier.',
        sf: 'Il garde sa vitesse et prépare son saut sur deux pieds.',
        x3: 'Il se retourne et court, trop tard.',
      },
    },
    {
      id: 'catch',
      t0: 2.55,
      t1: 3.1,
      title: 'Attraper en l’air',
      body:
        "Le finisseur saute et attrape le ballon au-dessus du cercle, avant de retomber. Passe et saut se rejoignent à un dixième de seconde près.",
      focus: ['sf'],
      intents: { sf: 'Il saisit le ballon au sommet de son saut, bras tendus.' },
    },
    {
      id: 'slam',
      t0: 3.1,
      t1: 5,
      title: 'Et l’enfoncer',
      body:
        "Il enfonce le ballon dans le même mouvement. L'alley-oop est l'action la plus spectaculaire du basket, et l'une des plus difficiles : elle exige une confiance totale entre passeur et finisseur.",
      intents: {
        sf: 'Il enchaîne réception et [[dunk]] sans reposer les pieds.',
        pg: 'Il est crédité d’une [[passe décisive|passe-decisive]].',
      },
    },
  ],
})

/* ------------------------------------------------------------------ */
/* Hook shot                                                            */
/* ------------------------------------------------------------------ */
export const hookShot = moveScene({
  id: 'move-hook',
  kicker: 'Gestes techniques · 02.11',
  title: 'Hook shot',
  summary: "Le bras roulé : de profil, épaule vers le défenseur, ballon lâché au-dessus de la tête avec le bras le plus éloigné.",
  goal: 'Tirer près du panier au-dessus d’un défenseur grand, en gardant le corps entre lui et le ballon.',
  difficulty: 3,
  duration: 4.5,
  footballBridge:
    "Comme un attaquant dos au but qui se retourne en protégeant le ballon avec l'épaule : le corps fait écran entre le défenseur et le geste.",
  watchFor: [
    "Le joueur se tient de profil : son épaule non-tireuse pointe vers le panier et vers le défenseur.",
    "Le bras de tir monte sur le côté, loin du défenseur, puis passe au-dessus de la tête.",
    "Très utilisé par les pivots, il est presque impossible à contrer sans faire faute.",
  ],
  rig: {
    camera: { x0: 3, x1: 14.5, top: 12 },
    hoop: 12,
    figures: [
      {
        id: 'c',
        team: 'off',
        label: 'C',
        name: 'Pivot',
        keys: [
          att(0, 8.2, 0.3, { yaw: 180, y: 2.6, lean: 14, fL: [8.0, 0, 1.1], fR: [8.4, 0, -0.5], hR: [0.55, 4.2, 0.3], hL: [0.55, 4.2, -0.3] }),
          att(1.0, 8.3, 0.3, { yaw: 180, y: 2.55, lean: 16, fL: [8.0, 0, 1.1], fR: [8.4, 0, -0.5], hR: [0.55, 4.2, 0.3], hL: [0.55, 4.2, -0.3] }),
          att(1.5, 8.7, 0.0, { yaw: 120, y: 2.55, lean: 10, fL: [9.3, 0, -0.5], fR: [8.4, 0, -0.5], hR: [0.5, 4.3, 0.3], hL: [0.5, 4.3, -0.3], tagL: 'pas' }),
          att(1.95, 9.1, -0.2, { yaw: 95, y: 3.3, lean: 0, fL: [9.3, 0.25, -0.5], fR: [8.9, 1.5, 0.2], hR: [0.1, 6.0, 1.25], hL: [0.35, 5.0, -0.9] }),
          att(2.2, 9.2, -0.2, { yaw: 90, y: 3.6, lean: -4, fL: [9.3, 0.5, -0.5], fR: [8.9, 1.7, 0.2], hR: [0.1, 8.4, 0.55], hL: [0.35, 5.2, -0.9] }),
          att(2.35, 9.25, -0.2, { yaw: 90, y: 3.6, lean: -4, fL: [9.3, 0.5, -0.5], fR: [8.9, 1.7, 0.2], hR: [0.1, 8.7, 0.0], hL: [0.35, 5.2, -0.9] }),
          att(2.8, 9.3, -0.2, { yaw: 90, y: 2.7, lean: 4, fL: [9.6, 0, -0.5], fR: [9.0, 0, 0.3], hR: [0.3, 7.8, -0.1], hL: [0.3, 3.2, -0.8] }),
          att(4.5, 9.3, -0.2, { yaw: 90, y: 3.1, lean: 2, fL: [9.6, 0, -0.5], fR: [9.0, 0, 0.3], hR: [0.3, 2.5, 0.9], hL: [0.3, 2.5, -0.9] }),
        ],
      },
      {
        id: 'x5',
        team: 'def',
        label: 'x5',
        name: 'Défenseur',
        keys: [
          def(0, 10.0, 0.3, { lean: 16, hL: [0.6, 3.6, -0.5], hR: [0.6, 3.6, 0.6] }),
          def(1.0, 9.95, 0.3, { lean: 18, hL: [0.6, 3.6, -0.5], hR: [0.6, 3.6, 0.6] }),
          def(1.6, 10.3, 0.1, { lean: 12 }),
          def(2.05, 10.4, 0.0, { up: 'R', jump: 1.0, lean: 4 }),
          def(2.4, 10.4, 0.0, { up: 'R', jump: 0.9, lean: 4 }),
          def(2.9, 10.4, 0.0, { lean: 8 }),
          def(4.5, 10.4, 0.0, { lean: 8 }),
        ],
      },
    ],
    ball: [
      { t: 0, fig: 'c', hand: 'R' },
      { t: 2.35, fig: 'c', hand: 'R' },
      ...arcKeys([9.15, 8.5, -0.15], [12, 10.15, 0], 2.35, 3.0, 2.2).slice(1),
      { t: 3.2, at: [12, 8.4, 0] },
      { t: 3.6, at: [12.3, 0.4, 0.3] },
      { t: 4.5, at: [12.7, 0.9, 0.4] },
    ],
  },
  steps: [
    {
      id: 'post',
      t0: 0,
      t1: 1.1,
      title: 'Dos au panier',
      body:
        "Le [[pivot]] a reçu au [[poste bas|poste-bas]], dos au panier. Son défenseur est collé derrière lui, entre lui et le cercle. Il sent sa position par le contact.",
      intents: {
        c: 'Il tient le ballon sous le menton, coudes écartés.',
        x5: "Il pousse dans son dos pour l'éloigner du panier.",
      },
    },
    {
      id: 'turn',
      t0: 1.1,
      t1: 1.9,
      title: 'Se mettre de profil',
      body:
        "Il fait un pas vers le panier avec le pied gauche et se tourne de profil : son épaule gauche pointe vers le défenseur, le ballon passe du côté droit, le plus loin possible de lui.",
      focus: ['c', 'x5'],
      intents: {
        c: 'Son épaule et son bras gauche forment une barrière.',
        x5: 'Il doit faire le tour du corps pour atteindre le ballon.',
      },
    },
    {
      id: 'sweep',
      t0: 1.9,
      t1: 2.35,
      title: 'Le bras qui roule',
      body:
        "Il saute sur le pied gauche et son bras droit monte sur le côté, tendu, jusqu'au-dessus de la tête. Le ballon passe au point le plus haut, hors de portée.",
      callouts: [{ at: [8.0, 9.0, 0], text: 'bras tendu' }],
      intents: {
        c: 'Il tire avec le bras le plus éloigné du défenseur.',
        x5: 'Il saute, mais le corps du pivot le tient à distance.',
      },
    },
    {
      id: 'release',
      t0: 2.35,
      t1: 4.5,
      title: 'Un tir doux, presque incontrable',
      body:
        "Le poignet lâche le ballon en douceur, qui tombe dans le cercle. Le [[bras roulé|hook-shot]] demande peu de force et beaucoup de toucher. C'était l'arme de plusieurs des plus grands pivots de l'histoire.",
      intents: {
        c: 'Il retombe sur ses deux pieds, prêt pour un éventuel rebond.',
      },
    },
  ],
})
