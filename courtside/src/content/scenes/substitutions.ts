import type { Actor, Keyframe, Scene, Team } from '../../engine/types'
import { kf, player } from './helpers'

/*
 * Module 07 — les changements. Vue « banc » : le terrain, la table de marque et les remplaçants.
 */
const sub = (id: string, team: Team, label: string, name: string, track: Keyframe[]): Actor => ({ id, team, label, name, track })

export const substitutions: Scene = {
  id: 'rules-subs',
  kicker: 'Règles · 07.6',
  title: 'Les changements',
  summary: "Autant de changements qu'on veut, et on peut revenir en jeu. Mais pas à n'importe quel moment.",
  duration: 25,
  view: 'bench',
  compare: [
    { label: 'Nombre de changements', nba: 'Illimité', fiba: 'Illimité' },
    { label: 'Quand', nba: 'Ballon mort, sur appel de l’arbitre', fiba: 'Ballon mort, chrono arrêté' },
    { label: 'Après un panier', nba: 'Non, sauf faute, violation ou temps-mort', fiba: "Seulement à 2:00 ou moins de la fin du 4e quart-temps ou d'une prolongation, à la demande de l'équipe qui a encaissé" },
    { label: 'Pendant les lancers francs', nba: 'Avant le dernier lancer (ou après, selon la suite)', fiba: 'Avant le premier, ou après le dernier réussi' },
    { label: 'Revenir en jeu', nba: 'Oui, même pendant le même arrêt', fiba: 'Oui, une fois que le chrono a retourné' },
    { label: 'Exclu pour fautes', nba: '6 fautes', fiba: '5 fautes' },
  ],
  footballBridge:
    "Au foot, les changements sont comptés et un joueur sorti ne revient pas. Au basket, c'est l'inverse : on sort et on rentre toute la soirée, un peu comme au futsal. Sortir n'est pas une punition.",
  watchFor: [
    "Un joueur assis par terre devant la table de marque : il attend le prochain arrêt de jeu pour entrer.",
    "Les stars sortent souvent à la fin du 1er quart-temps et reviennent au milieu du 2e.",
    "En fin de match serré, certains entraîneurs changent à chaque arrêt : des défenseurs pour défendre, des tireurs pour attaquer.",
  ],
  calls: [
    { t: 4.2, until: 9.4, kind: 'foul', title: 'Faute de x2', signal: 'Poing levé : le chrono s’arrête.', outcome: 'Le ballon est mort. Les remplaçants qui attendent à la table peuvent entrer.' },
  ],
  actors: [
    player('pg', kf([0, 25, 31], [25, 25, 31])),
    player('sg', kf([0, 41, 22], [2.8, 41, 22], [4.2, 38, 19], [5.4, 38, 19], [7.4, 51.4, 38.6], [8.4, 57, 34], [15.8, 57, 34], [17.0, 52, 38.6], [19.8, 8, 22], [25, 8, 22])),
    player('sf', kf([0, 8, 22], [15.8, 8, 22], [18.6, 50, 30], [19.6, 57, 30], [25, 57, 30])),
    player('pf', kf([0, 47.4, 3.8], [25, 47.4, 3.8])),
    player('c', kf([0, 16, 9], [25, 16, 9])),
    sub('s6', 'off', '6', "Remplaçant de l'attaque", kf([0, 57, 34], [0.6, 57, 34], [2.4, 52, 42], [5.4, 52, 42], [7.4, 42, 23], [25, 42, 23])),
    player('x1', kf([0, 25, 27.8], [25, 25, 27.8])),
    player('x2', kf([0, 38.4, 19.8], [2.8, 38.4, 19.8], [4.1, 36, 17.4], [5.4, 36, 17.4], [7.2, 38.8, 20], [16.2, 38.8, 20], [18.4, 50.6, 44.6], [19.6, 57, 53], [25, 57, 53])),
    player('x3', kf([0, 11.4, 19.6], [25, 11.4, 19.6])),
    player('x4', kf([0, 42.6, 6.6], [25, 42.6, 6.6])),
    player('x5', kf([0, 18.4, 7.8], [25, 18.4, 7.8])),
    sub('s7', 'def', 'x6', 'Remplaçant de la défense', kf([0, 57, 53], [10.8, 57, 53], [12.2, 52, 46.6], [16.2, 52, 46.6], [18.4, 39.4, 20], [25, 39.4, 20])),
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 2.0, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 2.0, t1: 2.7, from: 'pg', to: 'sg' },
    { kind: 'hold', t0: 2.7, t1: 4.2, actor: 'sg', dribble: true },
    { kind: 'hold', t0: 4.2, t1: 4.8, actor: 'sg' },
    { kind: 'pass', t0: 4.8, t1: 5.4, from: 'sg', to: 'pg' },
    { kind: 'hold', t0: 5.4, t1: 9.4, actor: 'pg' },
    { kind: 'pass', t0: 9.4, t1: 10.1, from: 'pg', to: 's6' },
    { kind: 'hold', t0: 10.1, t1: 10.6, actor: 's6' },
    { kind: 'shot', t0: 10.6, t1: 11.7, from: 's6', made: true },
  ],
  steps: [
    {
      id: 'wait',
      t0: 0,
      t1: 4.2,
      title: 'Attendre à la table',
      body:
        "Le numéro 6 va entrer. Il se présente à la [[table de marque|table-de-marque]] et il attend : on ne change pas pendant que le jeu tourne. Il entrera au prochain arrêt, quand le ballon sera mort. Il peut attendre dix secondes, ou deux minutes.",
      focus: ['s6', 'sg', 'pg'],
      annotations: [{ kind: 'cut', path: [[57, 34], [52, 42]] }],
      intents: { s6: "Il se signale à la table, puis attend l'arrêt de jeu.", sg: "Il joue encore : il ne sait pas toujours qu'il va sortir." },
    },
    {
      id: 'swap',
      t0: 4.2,
      t1: 9.4,
      title: 'Coup de sifflet : on change',
      body:
        "Faute de x2 : le jeu s'arrête, l'arbitre fait signe d'entrer. Le 6 remplace l'arrière. Une sortie de balle, une violation ou un temps-mort auraient aussi permis ce [[changement]]. On peut même changer les cinq joueurs d'un coup.",
      focus: ['s6', 'sg'],
      annotations: [
        { kind: 'cut', path: [[52, 42], [42, 23]] },
        { kind: 'cut', path: [[38, 19], [51.4, 38.6]] },
      ],
      intents: { s6: "Il demande qui il doit défendre en croisant son coéquipier.", sg: 'Il va se reposer. Il reviendra.' },
    },
    {
      id: 'basket',
      t0: 9.4,
      t1: 15.6,
      title: 'Après un panier : pas de changement',
      body:
        "Le 6 marque. Le défenseur x6 veut entrer, mais il doit attendre : après un panier, le jeu repart tout de suite. Exception FIBA : à 2 minutes ou moins de la fin du 4e quart-temps ou d'une prolongation, l'équipe qui vient d'encaisser peut demander un changement.",
      narration:
        "Le 6 marque. Un remplaçant de la défense veut entrer, mais il doit attendre : après un panier, le jeu repart tout de suite. Exception FIBA : à 2 minutes ou moins de la fin du 4e quart-temps ou d'une prolongation, l'équipe qui vient d'encaisser peut demander un changement.",
      focus: ['s6', 's7'],
      annotations: [{ kind: 'label', at: [43, 49], text: 'il attend', tone: 'warn' }],
      intents: { s7: 'Il est prêt, mais un panier ne suffit pas pour entrer.', s6: 'Entré depuis quelques secondes, il marque déjà.' },
    },
    {
      id: 'return',
      t0: 15.6,
      t1: 20.6,
      title: 'Sortir, puis revenir',
      body:
        "Temps-mort : les deux équipes peuvent changer. x6 remplace x2, et l'arrière, reposé, revient à la place de l'ailier. Le nombre de changements est illimité, et un joueur sorti peut toujours revenir… sauf s'il a été exclu pour ses fautes.",
      narration:
        "Temps-mort : les deux équipes peuvent changer. La défense fait entrer son remplaçant, et l'arrière, reposé, revient à la place de l'ailier. Le nombre de changements est illimité, et un joueur sorti peut toujours revenir… sauf s'il a été exclu pour ses fautes.",
      focus: ['sg', 'sf', 's7', 'x2'],
      annotations: [{ kind: 'label', at: [25, 41], text: 'temps-mort' }],
      intents: { sg: 'Il rentre à nouveau : rien ne l’interdit.', sf: "C'est son tour de souffler.", s7: 'Il entre enfin.', x2: 'Avec ses fautes, son entraîneur préfère le protéger.' },
    },
    {
      id: 'why',
      t0: 20.6,
      t1: 25,
      title: 'Pourquoi changer si souvent',
      body:
        "Pour reposer un joueur, protéger celui qui a trop de fautes, ou changer de style : plus de grands pour le rebond, plus de tireurs pour revenir au score. Une équipe NBA utilise en général 8 à 10 joueurs par match. On appelle ça la rotation de l'équipe.",
    },
  ],
}
