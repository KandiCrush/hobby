import type { Scene } from '../../engine/types'
import { kf, player } from './helpers'

/**
 * Lire le terrain : les cinq attaquants entrent et prennent place zone par zone.
 * Chaque zone est reliée au poste qui l'occupe le plus souvent.
 */
export const courtMap: Scene = {
  id: 'court-map',
  kicker: 'Terrain et postes · 01.1',
  title: 'Lire le terrain',
  summary:
    "Les zones du terrain, ce qu'elles valent, et qui les occupe. La carte qu'il faut avoir en tête pour suivre n'importe quelle action.",
  duration: 25,
  view: 'deep',
  footballBridge:
    "Comme au foot, chaque zone a sa fonction : la surface de réparation (ici la raquette), les couloirs (les ailes), les corners. La grande différence : un tir de loin, derrière la ligne à 3 points, rapporte plus qu'un tir de près.",
  watchFor: [
    "À la télé, le panier est sur le côté de l'écran : repérez la ligne à 3 points, c'est elle qui structure tout.",
    "Regardez où se placent les joueurs avant l'action : quatre dehors et un dedans est le placement le plus courant en NBA aujourd'hui.",
    "Les tirs à mi-distance sont devenus rares : quand un joueur en prend un, c'est souvent que la défense lui a laissé.",
  ],
  actors: [
    player('pg', kf([0, 25, 51], [3.8, 25, 51], [5.2, 25, 42], [5.75, 25, 45.3], [6.4, 25, 41.5], [13.2, 25, 41], [15, 25, 30.5], [25, 25, 30.5])),
    player('sg', kf([0, 13, 51], [3.8, 13, 51], [6, 12, 42], [16.6, 12, 42], [19, 2.6, 3.8], [25, 2.6, 3.8])),
    player('sf', kf([0, 37, 51], [3.8, 37, 51], [6, 38, 42], [13.4, 38, 42], [15.6, 42.5, 22.5], [25, 42.5, 22.5])),
    player('pf', kf([0, 19, 51], [3.8, 19, 51], [6, 18.5, 42], [10.2, 18.5, 42], [12.4, 15.8, 19.8], [25, 15.8, 19.8])),
    player('c', kf([0, 31, 51], [3.8, 31, 51], [6, 31.5, 42], [6.8, 31.5, 42], [8.6, 29.5, 8.6], [9.6, 29.5, 8.6], [10.2, 34.2, 8.6], [25, 34.2, 8.6])),
  ],
  ball: [{ kind: 'hold', t0: 0, t1: 25, actor: 'pg', dribble: true }],
  steps: [
    {
      id: 'overview',
      t0: 0,
      t1: 3.5,
      title: "Un demi-terrain, vu d'en haut",
      body:
        "Un terrain NBA mesure 28,65 m de long sur 15,24 m de large. Tout se joue sur une moitié à la fois, longue de 14,33 m : celle où l'équipe attaque. Ici, le panier est en haut et la ligne médiane en bas. Les jetons pleins sont les attaquants, le ballon est orange.",
      annotations: [
        { kind: 'dimension', from: [0, -1.1], to: [50, -1.1], label: '15,24 m' },
        { kind: 'dimension', from: [-1.1, 0], to: [-1.1, 47], label: '14,33 m' },
      ],
      intents: {
        pg: "Le [[meneur]] a le ballon. C'est lui qui le remonte.",
        sg: "L'[[arrière|arriere]], le tireur.",
        sf: "L'[[ailier]], le joueur polyvalent.",
        pf: "L'[[ailier fort|ailier-fort]], grand et costaud.",
        c: 'Le [[pivot]], le plus grand, joue près du panier.',
      },
    },
    {
      id: 'backcourt',
      t0: 3.5,
      t1: 6.5,
      title: 'Ligne médiane : terrain arrière et terrain avant',
      body:
        "Les joueurs partent du [[terrain arrière|terrain-arriere]] et franchissent la ligne médiane. Une fois dans le terrain avant, l'attaque ne peut plus ramener le ballon derrière cette ligne : c'est le « retour en zone ».",
      highlight: ['backcourt'],
      annotations: [
        { kind: 'label', at: [6.5, 50.8], text: 'terrain arrière' },
        { kind: 'label', at: [6.5, 44.6], text: 'terrain avant' },
        { kind: 'barrier', from: [0, 47], to: [50, 47], label: 'retour interdit' },
        { kind: 'forbidden', path: [[27.2, 43], [27.2, 50]] },
      ],
      intents: {
        pg: "Il a 8 secondes pour passer la ligne médiane. Une fois passé, il revient vers elle… et s'arrête net : il n'a plus le droit de la refranchir avec le ballon.",
      },
    },
    {
      id: 'paint',
      t0: 6.5,
      t1: 10,
      title: 'La raquette, la zone du pivot',
      body:
        "Le rectangle coloré sous le panier, c'est la [[raquette]] : là où l'on marque le plus facilement. Un attaquant ne peut pas y rester plus de 3 secondes ([[règle des 3 secondes|trois-secondes]]). Le demi-cercle sous le panier est la [[zone restrictive|zone-restrictive]].",
      highlight: ['paint', 'restricted'],
      focus: ['c'],
      annotations: [{ kind: 'label', at: [29.5, 12.4], text: '3 s max' }],
      intents: {
        c: "Il entre dans la raquette, puis en ressort avant 3 secondes pour se placer au [[poste bas|poste-bas]], juste à côté.",
      },
    },
    {
      id: 'midrange',
      t0: 10,
      t1: 13,
      title: 'La mi-distance',
      body:
        "Entre la raquette et la ligne à 3 points, c'est la [[mi-distance]]. Un tir réussi y vaut 2 points, comme sous le panier, mais il est bien plus difficile. Le [[coude]], l'angle de la ligne de lancer franc, est un point de passage clé.",
      highlight: ['midrange'],
      focus: ['pf'],
      annotations: [{ kind: 'label', at: [15.8, 23.2], text: 'coude' }],
      intents: {
        pf: 'Il se place au coude : de là, il peut recevoir, passer, ou poser un écran.',
      },
    },
    {
      id: 'arc3',
      t0: 13,
      t1: 16.5,
      title: 'Derrière la ligne : 3 points',
      body:
        "Tout tir réussi derrière la [[ligne à 3 points|ligne-3pts]] vaut 3 points. En NBA, elle est à 7,24 m du panier dans l'axe. En FIBA (compétitions internationales et championnats européens), à 6,75 m. Le haut du terrain et les [[ailes|aile]] sont les postes des joueurs extérieurs.",
      highlight: ['arc3'],
      focus: ['pg', 'sf'],
      annotations: [{ kind: 'label', at: [7.5, 27.2], text: '7,24 m (NBA)' }],
      intents: {
        pg: "Il s'installe en haut, au centre : de là, il voit tout le terrain.",
        sf: "Il prend l'aile droite, derrière la ligne.",
      },
    },
    {
      id: 'corner',
      t0: 16.5,
      t1: 19.5,
      title: 'Le corner : le 3 points le plus court',
      body:
        "Dans le [[corner]], la ligne à 3 points est droite et plus proche : 6,70 m en NBA (6,60 m en FIBA). C'est le tir à 3 points le plus court, donc le plus rentable. Les équipes y placent leurs meilleurs tireurs.",
      highlight: ['corner3'],
      focus: ['sg'],
      annotations: [{ kind: 'label', at: [7.6, 10.4], text: '6,70 m' }],
      intents: {
        sg: "Il file dans le corner. Seul là-bas, il oblige un défenseur à rester loin du panier.",
      },
    },
    {
      id: 'ft',
      t0: 19.5,
      t1: 22,
      title: 'La ligne de lancer franc',
      body:
        "La ligne en haut de la raquette est la ligne de [[lancer franc|lancer-franc]], à 4,57 m du panneau. Après certaines fautes, un joueur y tire sans opposition : chaque réussite vaut 1 point.",
      highlight: ['ft'],
      annotations: [{ kind: 'label', at: [25, 23.2], text: '4,57 m' }],
    },
    {
      id: 'spots',
      t0: 22,
      t1: 25,
      title: 'Cinq joueurs, cinq territoires',
      body:
        "Voici un placement de base : trois joueurs extérieurs derrière la ligne, deux grands plus près du panier. Chaque poste a son territoire, mais les joueurs en changent sans cesse pendant l'action. Cliquez sur un joueur pour voir son rôle.",
      annotations: [
        { kind: 'area', center: [25, 31], rx: 7, ry: 4.2, label: 'meneur' },
        { kind: 'area', center: [5.4, 9], rx: 4.6, ry: 7.4, label: 'arrière' },
        { kind: 'area', center: [42, 21.5], rx: 5.6, ry: 5.6, label: 'ailier' },
        { kind: 'area', center: [16.5, 17], rx: 3.6, ry: 4.6, label: 'ailier fort' },
        { kind: 'area', center: [31.8, 8.4], rx: 4.4, ry: 3.6, label: 'pivot' },
      ],
      intents: {
        pg: 'En haut : il organise et lance les actions.',
        sg: 'Dans le corner ou sur une aile : il attend le ballon pour tirer.',
        sf: "Sur l'aile : il peut tirer, dribbler vers le panier ou passer.",
        pf: 'Au coude ou près du panier : écrans, rebonds, tirs.',
        c: 'Près du panier : il finit les actions, prend les rebonds, protège le cercle en défense.',
      },
    },
  ],
}
