import { dribbleKeys } from '../../../engine/rig'
import { att, def, moveScene } from './kit'

export const crossover = moveScene({
  id: 'move-crossover',
  kicker: 'Gestes techniques · 02.1',
  title: 'Crossover',
  summary: "Changer de main devant soi, très bas et très vite, pour envoyer le défenseur du mauvais côté.",
  goal: 'Déséquilibrer le défenseur pour le dépasser du côté opposé.',
  difficulty: 2,
  duration: 4,
  footballBridge:
    "C'est le crochet après une feinte de corps : on montre un côté, le défenseur se déplace, on repart de l'autre. Ici, c'est le ballon qui change de côté, pas seulement le corps.",
  watchFor: [
    "Regardez les pieds du défenseur, pas le ballon : le crossover a réussi quand ses appuis partent du mauvais côté.",
    "Un bon crossover se fait sous le genou : plus le ballon reste bas, moins le défenseur a le temps de le toucher.",
    "Le premier pas après le changement de main décide de tout : il doit être long et passer près de la hanche du défenseur.",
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
          att(0, 0, 0),
          att(1.0, 0.1, 0),
          att(1.35, 0.35, 0.45, { lean: 22, fR: [0.95, 0, 1.4], hR: [0.95, 2.0, 1.25] }),
          att(1.6, 0.4, 0.25, { y: 2.55, lean: 24, fR: [0.95, 0, 1.4], hR: [1.0, 1.25, 0.6] }),
          att(1.8, 0.55, -0.15, { y: 2.5, lean: 24, fR: [0.95, 0, 1.4], hR: [0.95, 1.7, 0.35], hL: [1.0, 1.35, -0.55] }),
          att(2.05, 1.1, -0.85, { y: 2.55, yaw: -18, lean: 26, fR: [0.95, 0, 1.3], fL: [1.7, 0, -1.45], hL: [0.9, 2.0, -0.9], hR: [0.8, 3.2, 0.7] }),
          att(2.4, 2.2, -1.45, { y: 2.65, yaw: -10, lean: 24, fR: [2.1, 0.7, -0.9], fL: [1.7, 0, -1.45], hL: [0.85, 2.1, -0.9], hR: [0.8, 3.2, 0.75] }),
          att(2.75, 3.3, -1.7, { y: 2.7, yaw: -4, lean: 22, fR: [3.5, 0, -1.25], fL: [2.9, 0.6, -2.0], hL: [0.85, 2.1, -0.9], hR: [0.8, 3.2, 0.75] }),
          att(3.1, 4.5, -1.85, { y: 2.75, yaw: 0, lean: 20, fR: [4.2, 0.6, -1.4], fL: [4.9, 0, -2.25], hL: [0.85, 2.1, -0.9], hR: [0.8, 3.2, 0.75] }),
          att(3.5, 5.9, -1.9, { y: 2.8, yaw: 0, lean: 18, fR: [6.3, 0, -1.5], fL: [5.4, 0.5, -2.3], hL: [0.85, 2.1, -0.9], hR: [0.8, 3.1, 0.75] }),
          att(4, 7.4, -1.9, { y: 2.8, yaw: 0, lean: 18, fR: [6.9, 0.5, -1.5], fL: [7.8, 0, -2.3], hL: [0.85, 2.1, -0.9], hR: [0.8, 3.1, 0.75] }),
        ],
      },
      {
        id: 'x1',
        team: 'def',
        label: 'x1',
        name: 'Défenseur',
        keys: [
          def(0, 4.2, 0),
          def(1.1, 4.1, 0),
          def(1.55, 4.0, 0.65, { lean: 16 }),
          def(1.9, 4.0, 0.6, { lean: 16 }),
          def(2.4, 4.15, -0.2, { lean: 20 }),
          def(2.9, 4.4, -0.8, { lean: 20, yaw: 200 }),
          def(3.5, 5.2, -1.0, { lean: 18, yaw: 230, fL: [5.4, 0, -0.1], fR: [4.9, 0, -1.8] }),
          def(4, 6.0, -1.1, { lean: 18, yaw: 250, fL: [6.3, 0, -0.3], fR: [5.6, 0, -1.8] }),
        ],
      },
    ],
    ball: [
      ...dribbleKeys('pg', 'R', 0, 1.35, 0.45, [0.85, 0.4, 0.95]),
      { t: 1.62, fig: 'pg', hand: 'R' },
      { t: 1.73, fig: 'pg', rel: [1.05, 0.4, 0.05] },
      { t: 1.86, fig: 'pg', hand: 'L' },
      ...dribbleKeys('pg', 'L', 2.2, 4, 0.45, [0.9, 0.4, -0.9]).slice(1),
    ],
  },
  steps: [
    {
      id: 'base',
      t0: 0,
      t1: 1.2,
      title: 'Dribble main droite, face au défenseur',
      body:
        "L'attaquant [[dribble]] de la main droite, genoux fléchis, l'autre bras devant pour protéger le ballon. Le défenseur est en face, à deux mètres, prêt à glisser d'un côté ou de l'autre.",
      intents: {
        pg: 'Il garde le ballon bas et regarde le défenseur, pas le ballon.',
        x1: 'Il attend, poids réparti sur les deux pieds, pour réagir des deux côtés.',
      },
    },
    {
      id: 'sell',
      t0: 1.2,
      t1: 1.62,
      title: 'Vendre la mauvaise direction',
      body:
        "Grand pas du pied droit, ballon poussé vers la droite, épaules dans le même sens : tout le corps dit « je pars à droite ». Le défenseur glisse pour fermer ce côté.",
      callouts: [{ at: [0.9, 0, 2.6], text: 'pas d’appel' }],
      intents: {
        pg: 'Il exagère le mouvement vers la droite : c’est une feinte.',
        x1: "Il croit à la feinte et transfère son poids sur son pied gauche (côté droit de l'attaquant).",
      },
    },
    {
      id: 'cross',
      t0: 1.62,
      t1: 1.9,
      title: 'Le changement de main, sous le genou',
      body:
        "Le pied droit pousse dans le sol, et le ballon traverse devant le corps d'un rebond très bas, de la main droite à la main gauche. Il passe sous les genoux : le défenseur n'a ni le temps ni l'angle pour le toucher.",
      focus: ['pg'],
      callouts: [{ at: [1.4, 0.2, 0.6], text: 'rebond bas' }],
      intents: {
        pg: 'Il pousse fort sur le pied droit et frappe le ballon vers le sol, en diagonale.',
        x1: "Son poids est encore à gauche : il ne peut pas repartir tout de suite.",
      },
    },
    {
      id: 'go',
      t0: 1.9,
      t1: 4,
      title: 'Partir de l’autre côté',
      body:
        "Premier pas long du pied gauche, épaule basse, près de la hanche du défenseur. Le bras droit protège le ballon. Le défenseur doit se retourner pour courir après lui : l'attaquant est passé. Difficulté : le geste est simple, mais il doit être rapide et bas pour marcher en NBA.",
      intents: {
        pg: 'Il passe au ras du défenseur et protège le ballon avec le bras droit.',
        x1: 'Il se retourne pour le poursuivre : il est battu.',
      },
    },
  ],
})
