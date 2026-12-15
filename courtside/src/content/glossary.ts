/**
 * Glossaire : chaque terme utilisé dans une explication est défini ici, simplement.
 * Dans les textes, on écrit [[clé]] ou [[texte affiché|clé]].
 */
export interface Term {
  label: string
  en?: string
  def: string
  /** Analogie football, quand elle aide vraiment. */
  foot?: string
}

export const GLOSSARY: Record<string, Term> = {
  meneur: {
    label: 'Meneur',
    en: 'Point Guard · PG · « le 1 »',
    def: "Le joueur qui remonte le ballon et organise l'attaque. Il décide de la plupart des actions.",
    foot: 'Le meneur de jeu, le n°10 qui oriente le jeu.',
  },
  pivot: {
    label: 'Pivot',
    en: 'Center · C · « le 5 »',
    def: "Souvent le plus grand. Il joue près du panier : rebonds, contres, écrans, finitions de près.",
  },
  spacing: {
    label: 'Spacing',
    en: 'Spacing',
    def: "L'écartement des attaquants sur le terrain. Plus ils sont loin les uns des autres, plus chaque défenseur doit couvrir de distance, et plus il est difficile d'aider un coéquipier.",
    foot: "Comme des ailiers qui restent collés à la ligne de touche pour étirer le bloc adverse.",
  },
  'ligne-3pts': {
    label: 'Ligne à 3 points',
    en: 'Three-point line',
    def: 'Un tir réussi derrière cette ligne vaut 3 points au lieu de 2. NBA : 7,24 m dans l\'axe, 6,70 m dans les corners.',
  },
  ecran: {
    label: 'Écran',
    en: 'Screen · Pick',
    def: "Un attaquant se place, immobile, sur le chemin d'un défenseur pour le ralentir et libérer un coéquipier. C'est légal tant que l'écran est immobile et que le poseur ne pousse pas.",
    foot: "Imaginez un bloc sur un corner… sauf qu'au basket, c'est autorisé et au cœur du jeu.",
  },
  'faute-off': {
    label: 'Faute offensive',
    en: 'Offensive foul',
    def: "Faute commise par l'équipe qui attaque (pousser, écran en mouvement, charger un défenseur bien placé). L'attaque perd le ballon.",
  },
  drop: {
    label: 'Drop',
    en: 'Drop coverage',
    def: "Façon de défendre le pick and roll : le défenseur du poseur d'écran recule vers la raquette au lieu de sortir sur le porteur. Il protège le panier, mais laisse un tir à mi-distance.",
  },
  '2c1': {
    label: '2 contre 1',
    en: '2-on-1',
    def: "Situation où deux attaquants font face à un seul défenseur. Il ne peut pas défendre les deux : il doit choisir, et le porteur punit son choix.",
    foot: "Le contre à 2 contre 1 face au dernier défenseur.",
  },
  roll: {
    label: 'Roll',
    en: 'Roll',
    def: "Après son écran, le poseur pivote et plonge vers le panier pour recevoir une passe.",
    foot: "L'appel en profondeur juste après avoir participé au une-deux.",
  },
  pop: {
    label: 'Pop',
    en: 'Pop',
    def: "Après son écran, le poseur recule vers l'extérieur (souvent derrière la ligne à 3 points) pour recevoir et tirer de loin, au lieu de plonger vers le panier.",
    foot: "Le décrochage d'un attaquant dans l'espace que la défense laisse libre.",
  },
  closeout: {
    label: 'Closeout',
    en: 'Closeout',
    def: "Le sprint d'un défenseur vers un tireur qui vient de recevoir le ballon, pour gêner son tir. Il doit freiner en arrivant pour ne pas se faire dribbler.",
  },
  arriere: {
    label: 'Arrière',
    en: 'Shooting Guard · SG · « le 2 »',
    def: "Joueur extérieur, souvent le meilleur tireur de l'équipe. Il se démarque sans ballon pour tirer dès la réception.",
  },
  ailier: {
    label: 'Ailier',
    en: 'Small Forward · SF · « le 3 »',
    def: "Joueur polyvalent, assez grand pour aller au contact et assez mobile pour jouer loin du panier. Il défend souvent sur le meilleur attaquant adverse.",
  },
  'ailier-fort': {
    label: 'Ailier fort',
    en: 'Power Forward · PF · « le 4 »',
    def: "Joueur grand et costaud : écrans, rebonds, jeu près du panier. Aujourd'hui, beaucoup tirent aussi à 3 points.",
  },
  'terrain-arriere': {
    label: 'Terrain arrière',
    en: 'Backcourt',
    def: "La moitié du terrain où se trouve le panier que l'on défend. L'attaque doit en sortir vite (8 s en NBA et en FIBA) et ne peut plus y revenir avec le ballon ensuite.",
  },
  'zone-restrictive': {
    label: 'Zone restrictive',
    en: 'Restricted area',
    def: "Le demi-cercle sous le panier (1,22 m de rayon). Un défenseur placé dedans ne peut pas obtenir de faute offensive en se faisant percuter : on ne « vole » pas un passage en se mettant sous le cercle.",
  },
  'trois-secondes': {
    label: 'Règle des 3 secondes',
    en: '3 seconds',
    def: "Un attaquant ne peut pas rester plus de 3 secondes d'affilée dans la raquette. Sinon, le ballon change de camp.",
  },
  'mi-distance': {
    label: 'Mi-distance',
    en: 'Mid-range',
    def: "Les tirs entre la raquette et la ligne à 3 points. Ils valent 2 points comme un tir sous le panier, mais sont bien plus difficiles : les équipes NBA les évitent de plus en plus.",
  },
  coude: {
    label: 'Coude',
    en: 'Elbow',
    def: "L'angle formé par la ligne de lancer franc et le côté de la raquette. Un point de passage très utilisé pour recevoir et distribuer.",
  },
  aile: {
    label: 'Aile',
    en: 'Wing',
    def: "La zone sur les côtés du terrain, derrière la ligne à 3 points, à mi-chemin entre le haut et le corner.",
    foot: "Le couloir du milieu de terrain, côté ligne de touche.",
  },
  'lancer-franc': {
    label: 'Lancer franc',
    en: 'Free throw',
    def: "Tir sans opposition, à 4,57 m du panneau, accordé après certaines fautes. Chaque lancer réussi vaut 1 point.",
    foot: "Le penalty du basket… mais il en tombe une vingtaine par match.",
  },
  'poste-bas': {
    label: 'Poste bas',
    en: 'Low post · Block',
    def: "La position juste à l'extérieur de la raquette, près de la ligne de fond. Le pivot y reçoit dos au panier.",
  },
  'passe-decisive': {
    label: 'Passe décisive',
    en: 'Assist',
    def: "La dernière passe avant un panier réussi, si elle a directement amené le tir.",
    foot: "Comme au foot : la passe décisive.",
  },
  'catch-and-shoot': {
    label: 'Catch and shoot',
    en: 'Catch and shoot',
    def: "Tirer dès la réception, sans dribbler. C'est le tir le plus rapide, donc le plus difficile à contrer.",
  },
  'triple-menace': {
    label: 'Triple menace',
    en: 'Triple threat',
    def: "La position du joueur qui vient de recevoir sans avoir dribblé : il peut encore tirer, passer ou partir en dribble. Le défenseur doit tout couvrir.",
  },
  'appel-v': {
    label: 'Appel en V',
    en: 'V-cut',
    def: "L'attaquant part vers le panier puis revient brusquement vers le ballon pour se démarquer.",
    foot: "L'appel-contre-appel d'un attaquant.",
  },
  rebond: {
    label: 'Rebond',
    en: 'Rebound',
    def: "Récupérer le ballon après un tir manqué. Offensif si c'est l'équipe qui a tiré qui le récupère, défensif sinon.",
  },
  boxer: {
    label: 'Boxer',
    en: 'Box out',
    def: "Sur un tir, le défenseur se place dos à son adversaire, entre lui et le panier, pour l'empêcher d'aller au rebond.",
    foot: "Comme un défenseur qui bloque son attaquant sur un centre.",
  },
  sceller: {
    label: 'Sceller',
    en: 'Seal',
    def: "Le pivot bloque son défenseur dans son dos avec le corps, pour se rendre disponible près du panier.",
    foot: "Un attaquant de pointe qui protège le ballon dos au but.",
  },
  'hook-shot': {
    label: 'Bras roulé',
    en: 'Hook shot',
    def: "Tir à une main, de profil, bras tendu au-dessus de la tête. Le corps protège le ballon du défenseur.",
  },
  contre: {
    label: 'Contre',
    en: 'Block',
    def: "Le défenseur touche le ballon pendant le tir et l'empêche d'aller au panier.",
  },
  'ligne-de-fond': {
    label: 'Ligne de fond',
    en: 'Baseline',
    def: "La ligne derrière le panier, aux extrémités du terrain.",
    foot: "La ligne de but.",
  },
  couper: {
    label: 'Couper',
    en: 'Cut',
    def: "Courir sans ballon vers le panier (ou vers un espace libre) pour recevoir une passe.",
    foot: "L'appel en profondeur.",
  },
  'ligne-de-passe': {
    label: 'Ligne de passe',
    en: 'Passing lane',
    def: "Le trajet direct entre le porteur du ballon et un coéquipier. Un défenseur qui s'y place empêche la passe.",
    foot: "Exactement comme au foot.",
  },
  transition: {
    label: 'Transition',
    en: 'Transition',
    def: "Le moment où le ballon change de camp et où l'équipe passe de la défense à l'attaque (ou l'inverse), avant que tout le monde soit replacé.",
    foot: "La transition défense-attaque, la contre-attaque.",
  },
  surnombre: {
    label: 'Surnombre',
    en: 'Numbers advantage · 3-on-2, 2-on-1',
    def: "Plus d'attaquants que de défenseurs dans l'action. Il y a forcément quelqu'un de libre.",
    foot: "Un 3 contre 2 en contre-attaque.",
  },
  'prise-a-deux': {
    label: 'Prise à deux',
    en: 'Double team · Trap',
    def: "Deux défenseurs sur le porteur du ballon en même temps. Ça gêne le porteur… mais un attaquant est forcément laissé seul.",
  },
  mismatch: {
    label: 'Mismatch',
    en: 'Mismatch',
    def: "Un duel déséquilibré : un grand défendu par un petit, ou un joueur rapide défendu par un joueur lent. L'attaque cherche à le provoquer puis à l'exploiter.",
  },
  isolation: {
    label: 'Isolation',
    en: 'Isolation · Iso',
    def: "Action où l'équipe laisse un joueur seul face à son défenseur, en dégageant tout un côté du terrain.",
  },
  'perte-de-balle': {
    label: 'Perte de balle',
    en: 'Turnover · TO',
    def: "Toute action où l'équipe qui attaque perd le ballon sans avoir tiré : mauvaise passe, interception, marcher, sortie, faute offensive…",
  },
  interception: {
    label: 'Interception',
    en: 'Steal',
    def: "Un défenseur prend le ballon à l'attaque, en coupant une passe ou en le piquant pendant un dribble. C'est une statistique du défenseur.",
    foot: "La récupération haute qui lance une contre-attaque.",
  },
  'remise-en-jeu': {
    label: 'Remise en jeu',
    en: 'Inbound · Throw-in',
    def: "Après une sortie, une violation ou certaines fautes, un joueur repasse le ballon depuis l'extérieur des lignes. Il a 5 secondes pour le faire.",
    foot: "La touche.",
  },
  marcher: {
    label: 'Marcher',
    en: 'Traveling',
    def: "Se déplacer avec le ballon sans dribbler : bouger son pied pivot, ou faire plus de deux pas après avoir ramassé le ballon.",
  },
  'pied-pivot': {
    label: 'Pied pivot',
    en: 'Pivot foot',
    def: "Quand un joueur tient le ballon à l'arrêt, un de ses pieds doit rester au sol, au même endroit. L'autre peut tourner autour librement.",
  },
  'reprise-de-dribble': {
    label: 'Reprise de dribble',
    en: 'Double dribble',
    def: "Dribbler, s'arrêter en tenant le ballon, puis dribbler à nouveau. Ou dribbler des deux mains en même temps. C'est une violation.",
  },
  'passage-en-force': {
    label: 'Passage en force',
    en: 'Charge · Offensive foul',
    def: "L'attaquant percute un défenseur qui avait pris sa position avant le contact. C'est une faute offensive : l'attaque perd le ballon.",
  },
  'faute-de-tireur': {
    label: 'Faute sur tireur',
    en: 'Shooting foul',
    def: "Faute commise sur un joueur en train de tirer. Il obtient 2 lancers francs (3 si le tir était à 3 points), ou 1 seul si le panier est quand même réussi.",
  },
  'and-one': {
    label: 'And-one',
    en: 'And-one · 2+1',
    def: "Le tireur marque malgré la faute : le panier compte, et il obtient en plus un lancer franc.",
  },
  'faute-equipe': {
    label: "Fautes d'équipe",
    en: 'Team fouls · Bonus',
    def: "On compte les fautes de chaque équipe par quart-temps. À partir de la 5e, chaque faute défensive donne 2 lancers francs, même sans tir. En NBA comme en FIBA.",
  },
  'vingt-quatre': {
    label: 'Règle des 24 secondes',
    en: 'Shot clock',
    def: "L'attaque a 24 secondes pour tirer, et le tir doit toucher le cercle. Après un rebond offensif où le ballon a touché le cercle, le chrono repart à 14 secondes (NBA et FIBA).",
  },
  switch: {
    label: 'Switch',
    en: 'Switch',
    def: "Sur un écran, les deux défenseurs concernés échangent leurs joueurs au lieu de contourner l'écran. Simple et rapide, mais ça peut créer un mismatch.",
  },
  raquette: {
    label: 'Raquette',
    en: 'Paint · Key · Lane',
    def: "Le rectangle peint sous le panier (4,88 m de large en NBA). Zone des tirs les plus faciles, et de la règle des 3 secondes.",
  },
  corner: {
    label: 'Corner',
    en: 'Corner',
    def: "L'angle du terrain, le long de la ligne de fond. Le tir à 3 points y est le plus court (6,70 m), donc le plus rentable.",
  },
  aide: {
    label: 'Aide',
    en: 'Help defense',
    def: "Un défenseur quitte son joueur pour aller gêner un attaquant dangereux. Ça bouche un trou… mais en ouvre un autre.",
    foot: "Le coulissement d'un défenseur pour fermer l'axe, qui libère son ailier.",
  },
  layup: {
    label: 'Layup',
    en: 'Layup',
    def: "Tir en course tout près du panier, souvent en déposant le ballon contre la planche. Le tir le plus sûr du basket.",
  },
  dunk: {
    label: 'Dunk',
    en: 'Dunk · Slam dunk',
    def: "Le joueur saute et enfonce le ballon dans le cercle avec la main.",
  },
  dribble: {
    label: 'Dribble',
    en: 'Dribble',
    def: "Faire rebondir le ballon au sol avec une main. C'est la seule façon de se déplacer avec le ballon.",
  },
  'defense-individuelle': {
    label: 'Défense individuelle',
    en: 'Man-to-man defense',
    def: "Chaque défenseur est responsable d'un attaquant précis et le suit. C'est la défense la plus courante en NBA.",
    foot: 'Le marquage individuel.',
  },
  'defense-de-zone': {
    label: 'Défense de zone',
    en: 'Zone defense',
    def: "Chaque défenseur garde un secteur du terrain et s'occupe de l'attaquant qui y entre. On la nomme par ses lignes, de la plus éloignée du panier à la plus proche : 2-3, 3-2…",
    foot: 'La défense en zone, avec un bloc qui coulisse.',
  },
  'cote-fort': {
    label: 'Côté fort',
    en: 'Strong side · Ball side',
    def: 'La moitié du terrain (gauche ou droite) où se trouve le ballon.',
  },
  'cote-faible': {
    label: 'Côté faible',
    en: 'Weak side',
    def: "La moitié du terrain opposée au ballon. Les défenseurs y sont plus près du panier, prêts à aider.",
  },
  rotation: {
    label: 'Rotation',
    en: 'Rotation',
    def: "Quand un défenseur part aider, un coéquipier prend le joueur qu'il a laissé, et ainsi de suite. À ne pas confondre avec la rotation d'une équipe : les joueurs que l'entraîneur utilise dans un match.",
  },
  hedge: {
    label: 'Hedge',
    en: 'Hedge · Show',
    def: "Façon de défendre le pick and roll : le défenseur du poseur d'écran sort un instant devant le porteur pour le ralentir, puis revient vite sur son joueur.",
  },
  blitz: {
    label: 'Blitz',
    en: 'Blitz · Trap',
    def: "Façon de défendre le pick and roll : les deux défenseurs se jettent sur le porteur pour l'obliger à lâcher le ballon. Les trois autres doivent alors couvrir quatre attaquants.",
  },
  pressing: {
    label: 'Pressing',
    en: 'Full-court press',
    def: "Défendre de près sur tout le terrain, dès la remise en jeu, au lieu d'attendre l'adversaire près de son panier.",
    foot: 'Le pressing haut.',
  },
  repli: {
    label: 'Repli défensif',
    en: 'Transition defense',
    def: "Le retour rapide des joueurs vers leur panier quand ils perdent le ballon ou ratent un tir.",
    foot: 'Le repli après une perte de balle.',
  },
  changement: {
    label: 'Changement',
    en: 'Substitution',
    def: "Un remplaçant prend la place d'un joueur pendant un arrêt de jeu. Le nombre est illimité, et le joueur sorti peut revenir.",
  },
  'table-de-marque': {
    label: 'Table de marque',
    en: "Scorer's table",
    def: "La table au bord du terrain où l'on tient le score, le chrono et le compte des fautes. Les remplaçants s'y présentent avant d'entrer.",
  },
  'saison-reguliere': {
    label: 'Saison régulière',
    en: 'Regular season',
    def: "La première partie de la saison, d'octobre à avril : 82 matchs par équipe en NBA. Elle établit le classement.",
    foot: 'Le championnat, avant une phase finale.',
  },
  conference: {
    label: 'Conférence',
    en: 'Conference',
    def: "Une des deux moitiés de la NBA, Est et Ouest, de 15 équipes chacune. Chacune a son classement et son champion.",
  },
  bilan: {
    label: 'Bilan',
    en: 'Record · W-L',
    def: 'Le nombre de victoires et de défaites, dans cet ordre : 48-34 veut dire 48 victoires et 34 défaites.',
  },
  'play-in': {
    label: 'Play-in',
    en: 'Play-In Tournament',
    def: 'Mini-tournoi entre les équipes classées de la 7e à la 10e place de chaque conférence, pour les deux dernières places en play-offs.',
    foot: 'Des barrages.',
  },
  'play-offs': {
    label: 'Play-offs',
    en: 'Playoffs',
    def: "La phase finale à élimination directe, après la saison régulière. En NBA : 16 équipes, quatre tours, chacun au meilleur des 7 matchs.",
  },
  serie: {
    label: 'Série',
    en: 'Best-of-seven series',
    def: "Une suite de matchs entre les deux mêmes équipes. Au meilleur des 7, la première à 4 victoires se qualifie.",
  },
  'avantage-terrain': {
    label: 'Avantage du terrain',
    en: 'Home-court advantage',
    def: "Le droit, pour la mieux classée, de jouer chez elle les matchs 1, 2, 5 et 7 d'une série.",
  },
}

export function lookup(key: string): Term | undefined {
  return GLOSSARY[key]
}
