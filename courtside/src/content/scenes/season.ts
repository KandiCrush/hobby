import type { Scene } from '../../engine/types'

/*
 * Module 08 — la saison : classement, play-in, play-offs.
 * Vues dédiées dans court/SeasonStage.tsx (champ `custom`).
 */
const EUROLEAGUE = {
  name: 'Euroligue',
  note: "Euroligue : la grande compétition européenne des clubs (format 2026-27). En rouge : ce qui change par rapport à la NBA.",
}

/* ------------------------------------------------------------------ */
/* Saison régulière et classement                                       */
/* ------------------------------------------------------------------ */
export const regularSeason: Scene = {
  id: 'season-regular',
  kicker: 'La saison · 08.1',
  title: 'Saison régulière et classement',
  summary: "82 matchs, deux conférences, et un classement sans points : seul compte le pourcentage de victoires.",
  duration: 28,
  custom: 'standings',
  actors: [],
  ball: [],
  compareWith: EUROLEAGUE,
  compare: [
    { label: 'Équipes', nba: '30, en 2 conférences', fiba: '20, une seule poule' },
    { label: 'Matchs par équipe', nba: '82', fiba: '38' },
    { label: 'Classement', nba: 'Pourcentage de victoires', fiba: 'Nombre de victoires' },
    { label: 'Qualifiés directs', nba: '6 par conférence', fiba: '6' },
    { label: 'Play-in', nba: 'Places 7 à 10', fiba: 'Places 7 à 10' },
  ],
  footballBridge:
    "Oubliez les 3 points de la victoire et le point du nul. Il n'y a pas de match nul, donc pas besoin de points : une victoire ou une défaite, et on compare les bilans. Et il n'y a pas de relégation.",
  watchFor: [
    "Un bilan s'écrit victoires-défaites : 48-34 veut dire 48 victoires et 34 défaites.",
    "En cours de saison, les équipes n'ont pas toutes joué le même nombre de matchs : c'est pour ça qu'on compare des pourcentages.",
    "La colonne GB (games behind) indique l'écart avec le premier, en matchs.",
  ],
  steps: [
    {
      id: 'games',
      t0: 0,
      t1: 8,
      title: '82 matchs chacun',
      body:
        "Les 30 équipes NBA sont réparties en deux [[conférences|conference]], Est et Ouest, de 15 équipes. D'octobre à avril, chacune joue 82 matchs : c'est la [[saison régulière|saison-reguliere]]. On affronte toutes les équipes de la ligue, plus souvent celles de sa conférence. Voici une conférence fictive, qui se classe au fil des matchs.",
    },
    {
      id: 'pct',
      t0: 8,
      t1: 13,
      title: 'Pas de points : un pourcentage',
      body:
        "Le classement se fait au pourcentage de victoires : victoires divisées par matchs joués. 60 victoires sur 82, c'est 73 %. Il n'y a ni match nul, ni bonus : gagner d'un point ou de trente, c'est pareil. Les compétitions FIBA, elles, comptent des points : 2 pour une victoire, 1 pour une défaite.",
    },
    {
      id: 'tie',
      t0: 13,
      t1: 18,
      title: 'En cas d’égalité',
      body:
        "Ici, Lyon et Nice ont le même [[bilan]] : 48-34. Pour les départager, on regarde d'abord les matchs joués entre elles. Si elles en ont gagné autant l'une que l'autre, d'autres critères suivent, comme leur bilan dans la conférence.",
    },
    {
      id: 'zones',
      t0: 18,
      t1: 24,
      title: 'Trois zones au classement',
      body:
        "Du 1er au 6e : qualifiés directement pour les [[play-offs]]. Du 7e au 10e : il faut passer par le [[play-in]]. Du 11e au 15e : la saison est finie. Finir 6e plutôt que 7e change tout, d'où l'intensité des derniers matchs.",
    },
    {
      id: 'why',
      t0: 24,
      t1: 28,
      title: 'À quoi sert d’être premier',
      body:
        "Mieux on est classé, plus le premier adversaire est faible en théorie, et plus on joue de matchs décisifs dans sa salle : c'est l'[[avantage du terrain|avantage-terrain]]. Chaque conférence a son propre classement.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Le play-in                                                           */
/* ------------------------------------------------------------------ */
export const playIn: Scene = {
  id: 'season-playin',
  kicker: 'La saison · 08.2',
  title: 'Le play-in',
  summary: "Quatre équipes, deux places. Les mieux classées ont droit à une deuxième chance, les autres non.",
  duration: 23,
  custom: 'play-in',
  actors: [],
  ball: [],
  footballBridge:
    "Comme des barrages, mais sur un seul match, et avec un avantage pour les mieux classés : perdre une fois ne les élimine pas.",
  watchFor: [
    "Le play-in se joue en quelques jours, mi-avril, entre la saison régulière et les play-offs.",
    "Le 7e et le 8e n'ont besoin que d'une victoire. Le 9e et le 10e doivent en enchaîner deux.",
    "Les statistiques du play-in ne comptent ni pour la saison régulière, ni pour les play-offs.",
  ],
  steps: [
    {
      id: 'who',
      t0: 0,
      t1: 4,
      title: 'Du 7e au 10e',
      body:
        "Dans chaque [[conférence|conference]], six équipes sont déjà qualifiées. Il reste deux places, la 7e et la 8e, pour quatre équipes. Le [[play-in]] les départage en trois matchs, toujours chez l'équipe la mieux classée.",
    },
    {
      id: 'first',
      t0: 4,
      t1: 9,
      title: 'Match 1 : le 7e reçoit le 8e',
      body:
        "Le vainqueur est qualifié tout de suite : il prend la place de 7e. Le perdant n'est pas éliminé. Dans notre exemple, le 8e gagne : il passe, et le 7e aura une deuxième chance.",
    },
    {
      id: 'second',
      t0: 9,
      t1: 14,
      title: 'Match 2 : le 9e reçoit le 10e',
      body:
        "Ici, pas de filet : le perdant est éliminé. Le vainqueur n'est pas encore qualifié, il gagne seulement le droit de jouer un dernier match. Dans l'exemple, le 9e l'emporte.",
    },
    {
      id: 'third',
      t0: 14,
      t1: 19,
      title: 'Match 3 : la dernière place',
      body:
        "Le perdant du premier match reçoit le vainqueur du deuxième. Le gagnant prend la place de 8e, l'autre est éliminé. Ici, le 7e se rattrape et se qualifie.",
    },
    {
      id: 'recap',
      t0: 19,
      t1: 23,
      title: 'Ce qui les attend',
      body:
        "Le nouveau 7e affrontera le 2e de la conférence. Le 8e affrontera le 1er. Le play-in donne donc une chance à plus d'équipes, sans effacer l'avantage gagné pendant 82 matchs.",
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Les play-offs                                                        */
/* ------------------------------------------------------------------ */
export const playoffs: Scene = {
  id: 'season-playoffs',
  kicker: 'La saison · 08.3',
  title: 'Les play-offs',
  summary: "Seize équipes, quatre tours, et il faut battre le même adversaire quatre fois. Le hasard a peu de place.",
  duration: 33,
  custom: 'playoffs',
  actors: [],
  ball: [],
  compareWith: EUROLEAGUE,
  compare: [
    { label: 'Équipes', nba: '16', fiba: '8' },
    { label: 'Format', nba: '4 tours au meilleur des 7', fiba: '1 tour au meilleur des 5, puis Final Four' },
    { label: 'Dernier carré', nba: 'Séries au meilleur des 7', fiba: 'Demi-finales et finale sur un seul match' },
  ],
  footballBridge:
    "La Ligue des champions départage sur deux matchs, puis une finale unique. Ici, imaginez jouer jusqu'à sept fois de suite contre la même équipe : les entraîneurs s'adaptent d'un match à l'autre, et le meilleur finit presque toujours par passer.",
  watchFor: [
    "« 3-2 dans la série » : une équipe a gagné trois matchs, l'autre deux. Il en faut quatre.",
    "Gagner un match à l'extérieur en début de série, c'est « prendre l'avantage du terrain ».",
    "Un « Game 7 », le septième match, est décisif pour les deux équipes : c'est l'affiche la plus attendue.",
  ],
  steps: [
    {
      id: 'bracket',
      t0: 0,
      t1: 7,
      title: 'Un tableau par conférence',
      body:
        "Huit équipes par [[conférence|conference]]. Au premier tour, le 1er affronte le 8e, le 2e le 7e, le 3e le 6e, le 4e le 5e. Le tableau est fixé dès le départ : on sait qui on peut croiser ensuite.",
    },
    {
      id: 'series',
      t0: 7,
      t1: 15,
      title: 'Au meilleur des 7 matchs',
      body:
        "Chaque tour est une [[série|serie]] : la première équipe à 4 victoires passe. Dans cet exemple, la mieux classée gagne 4 à 2, en six matchs. Une série peut durer de quatre à sept matchs. Si elle est pliée en quatre, les Américains parlent de sweep.",
    },
    {
      id: 'home',
      t0: 15,
      t1: 21,
      title: 'L’avantage du terrain',
      body:
        "La mieux classée reçoit pour les matchs 1, 2, 5 et 7. L'autre reçoit pour les matchs 3, 4 et 6. Si la série va au bout, le match décisif se joue donc chez la mieux classée. C'est la récompense de la [[saison régulière|saison-reguliere]].",
    },
    {
      id: 'rounds',
      t0: 21,
      t1: 29,
      title: 'Quatre tours jusqu’au titre',
      body:
        "Premier tour, demi-finales de conférence, finale de conférence : chaque moitié du tableau désigne son champion. Puis les deux champions se retrouvent en Finales NBA, en juin. Pour être sacré, il faut gagner 16 matchs.",
    },
    {
      id: 'style',
      t0: 29,
      t1: 33,
      title: 'Un autre basket',
      body:
        "En play-offs, le jeu change : les titulaires jouent plus longtemps, les défenses sont plus dures, et chaque équipe cherche sans relâche le point faible de l'autre, souvent un [[mismatch]]. C'est le meilleur moment pour appliquer tout ce que vous avez appris.",
    },
  ],
}
