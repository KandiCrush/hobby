import type { QuizItem } from '../engine/types'
import { pickAndRoll } from './scenes/pickAndRoll'
import { pickAndPop } from './scenes/pickAndPop'
import { pgScene } from './scenes/positions'
import { backdoor, doubleTeam, fastBreak, mismatch, spacing } from './scenes/tactics'
import { crossover } from './scenes/moves/crossover'
import { eurostep } from './scenes/moves/footwork'
import { charge, travel } from './scenes/moves/rules'
import { shotClockViolation } from './scenes/turnovers'

/*
 * Module 09 — Lire un match.
 * Niveau 1 : reconnaître ce qu'on voit. Niveau 2 : expliquer pourquoi.
 * Niveau 3 : anticiper la suite.
 */

export const level1: QuizItem[] = [
  {
    scene: pickAndRoll,
    pauseAt: 3.95,
    prompt: "Le pivot s'arrête, collé au défenseur du meneur. Quelle action se prépare ?",
    choices: [
      { text: 'Une isolation', why: "En isolation, les coéquipiers s'éloignent du porteur. Ici, le pivot vient à son contact." },
      { text: 'Un pick and roll', correct: true, why: "Le pivot pose un [[écran|ecran]] (le *pick*) sur le défenseur du porteur : c'est le début d'un pick and roll." },
      { text: 'Une contre-attaque', why: "En contre-attaque, on court vers le panier avant que la défense soit replacée. Ici, elle est en place." },
      { text: 'Un backdoor cut', why: 'Un backdoor est une coupe sans ballon dans le dos de son défenseur.' },
    ],
    takeaway:
      "Un grand qui monte au contact du défenseur du porteur, loin du panier : c'est un écran sur porteur. Il annonce un pick and roll (le grand plonge) ou un pick and pop (il s'écarte).",
  },
  {
    scene: crossover,
    pauseAt: 1.95,
    prompt: "Quel geste l'attaquant vient-il de faire ?",
    choices: [
      { text: 'Un spin move', why: 'Le spin move est un tour complet sur un pied, dos au défenseur.' },
      { text: 'Un step-back', why: 'Le step-back est un saut en arrière pour se créer de l’espace.' },
      { text: 'Un between the legs', why: 'Dans un between the legs, le ballon passe entre les jambes.' },
      { text: 'Un crossover', correct: true, why: "Feinte à droite, puis changement de main devant soi, ballon très bas : c'est un crossover." },
    ],
    takeaway: "Pour reconnaître un dribble, regardez où passe le ballon : devant le corps (crossover), entre les jambes, dans le dos, ou en tournant (spin).",
  },
  {
    scene: travel,
    pauseAt: 2.7,
    prompt: "L'attaquant tient le ballon et avance. L'arbitre va siffler : pourquoi ?",
    choices: [
      { text: 'Reprise de dribble', why: "Il n'a pas redribblé : il n'a pas dribblé du tout." },
      { text: 'Faute offensive', why: "Il n'y a eu aucun contact avec le défenseur." },
      { text: 'Marcher', correct: true, why: "Il a levé son [[pied pivot|pied-pivot]] sans dribbler : c'est un [[marcher]]." },
      { text: '3 secondes', why: "Il n'est pas dans la raquette." },
    ],
    takeaway: "Ballon en main, on peut pivoter sur un pied, pas se déplacer. Pour avancer, le ballon doit quitter la main avant que le pied pivot ne se lève.",
  },
  {
    scene: fastBreak,
    pauseAt: 4.4,
    prompt: "Combien d'attaquants face à combien de défenseurs dans cette action ?",
    choices: [
      { text: 'Deux contre deux', why: "Comptez les ailiers le long des lignes de touche : ils sont dans l'action." },
      { text: 'Trois contre deux', correct: true, why: "Le meneur et les deux ailiers face à x1 et x2 : c'est un [[surnombre]]." },
      { text: 'Trois contre trois', why: "Les trois autres défenseurs sont encore loin derrière, au bas de l'écran." },
      { text: 'Quatre contre un', why: 'Le pivot et l’ailier fort sont restés en arrière.' },
    ],
    takeaway: "En contre-attaque, comptez tout de suite les joueurs devant le ballon : un surnombre garantit presque toujours un tir facile.",
  },
  {
    scene: eurostep,
    pauseAt: 2.48,
    prompt: "Après avoir ramassé le ballon, combien d'appuis l'attaquant a-t-il le droit de faire avant de tirer ?",
    choices: [
      { text: 'Un seul', why: "C'est plus que ça : il a droit à deux appuis." },
      { text: 'Autant qu’il veut', why: 'Sans dribbler, le nombre de pas est limité.' },
      { text: 'Deux', correct: true, why: "Deux appuis après avoir ramassé le ballon : l'eurostep les utilise pour zigzaguer." },
      { text: 'Trois', why: 'Le troisième serait un marcher.' },
    ],
    takeaway: "Layup, eurostep : comptez « un, deux, saut ». C'est la règle qui rend ces gestes légaux.",
  },
]

export const level2: QuizItem[] = [
  {
    scene: pgScene,
    pauseAt: 7.3,
    prompt: 'Pourquoi le défenseur x2 quitte-t-il son joueur ?',
    choices: [
      { text: "Parce que l'arrière est hors-jeu", why: "Il n'y a pas de hors-jeu au basket." },
      { text: 'Pour couper une passe vers le pivot', why: 'Le pivot est de l’autre côté, loin du ballon.' },
      { text: 'Pour aider : le meneur a battu son défenseur et fonce vers le panier', correct: true, why: "C'est l'[[aide]] : un défenseur vient fermer la route quand son coéquipier est battu." },
      { text: 'Parce qu’il change de joueur à chaque possession', why: 'Les défenseurs gardent leur joueur, sauf échange volontaire.' },
    ],
    takeaway: "Toute aide laisse quelqu'un libre. Quand un défenseur vient aider, cherchez le joueur qu'il a quitté : c'est souvent là que part la passe.",
  },
  {
    scene: pickAndRoll,
    pauseAt: 8.3,
    prompt: 'Pourquoi le meneur attend-il avant de faire sa passe ?',
    choices: [
      { text: 'Il attend que x5 s’engage sur lui', correct: true, why: "Tant que x5 hésite, il peut revenir sur le pivot. Dès qu'il s'engage, le pivot est libre." },
      { text: 'Il attend la fin des 24 secondes', why: 'Le chrono n’a rien à voir : il reste beaucoup de temps.' },
      { text: 'Il attend que le pivot soit immobile', why: "Le pivot doit être immobile pour poser l'écran, pas pour recevoir." },
      { text: 'Il préfère tenter un tir à 3 points', why: 'Il attaque la raquette, il ne cherche pas un tir de loin.' },
    ],
    takeaway: "Le timing d'une passe compte plus que sa force. Le bon passeur attend que le défenseur choisisse, puis punit son choix.",
  },
  {
    scene: pickAndRoll,
    pauseAt: 6.55,
    prompt: 'Pourquoi le pivot plonge-t-il vers le panier ?',
    choices: [
      { text: 'Pour prendre un rebond', why: "Personne n'a tiré : il n'y a pas de rebond à prendre." },
      { text: 'Pour éviter les 3 secondes', why: 'Il entre justement dans la raquette.' },
      { text: 'Pour poser un second écran', why: "Il va vers le panier, pas vers un défenseur." },
      { text: 'Pour créer un 2 contre 1 : x5 ne peut pas défendre deux joueurs', correct: true, why: "C'est le [[roll]] : x5 doit choisir entre le meneur et lui." },
    ],
    takeaway: "Après un écran, le poseur devient une menace : il plonge (roll) ou s'écarte (pop). Son défenseur doit choisir, et chaque choix ouvre une porte.",
  },
  {
    scene: spacing,
    pauseAt: 4.3,
    prompt: "Pourquoi les attaquants filent-ils dans les corners et sur l'aile ?",
    choices: [
      { text: 'Pour écarter leurs défenseurs et vider la route du panier', correct: true, why: "C'est le [[spacing]] : leurs défenseurs doivent les suivre, le centre se vide." },
      { text: 'Pour préparer une prise à deux', why: 'Une prise à deux est une action de défense.' },
      { text: 'Pour éviter les 3 secondes', why: 'Seul un joueur dans la raquette est concerné.' },
      { text: 'Pour se reposer loin de l’action', why: 'Leur placement est justement ce qui crée l’action.' },
    ],
    takeaway: "Un joueur peut aider son équipe sans toucher le ballon : rien qu'en se plaçant loin, il emmène son défenseur avec lui.",
  },
  {
    scene: mismatch,
    pauseAt: 3.7,
    prompt: 'Les défenseurs ont échangé leurs joueurs. Pourquoi l’attaque cherche-t-elle ce duel ?',
    choices: [
      { text: 'Pour ralentir le jeu', why: 'Au contraire, elle attaque tout de suite le duel favorable.' },
      { text: 'Parce que le switch est interdit en NBA', why: "Le [[switch]] est parfaitement autorisé." },
      { text: 'Pour provoquer une faute technique', why: "Rien à voir avec l'arbitrage." },
      { text: "Pour créer un duel gagné d'avance : un grand contre un petit près du panier", correct: true, why: "C'est un [[mismatch]]. Le pivot va au poste bas, où sa taille fait la différence." },
    ],
    takeaway: "Quand une défense échange sur un écran, regardez les nouveaux duels. L'attaque va presque toujours chercher le plus déséquilibré.",
  },
]

export const level3: QuizItem[] = [
  {
    scene: backdoor,
    pauseAt: 1.9,
    prompt: "x2 coupe la ligne de passe et monte avec l'arrière. Que va faire l'arrière ?",
    choices: [
      { text: 'Insister pour recevoir là où il est', why: 'La passe serait interceptée.' },
      { text: 'Aller se placer dans le corner', why: "Ça ne libère pas d'espace : x2 le suivrait." },
      { text: 'Couper dans le dos de x2, vers le panier', correct: true, why: "C'est le backdoor : plus x2 est haut, plus l'espace dans son dos est grand." },
      { text: 'Poser un écran pour le meneur', why: 'Le meneur n’en a pas besoin : personne ne le gêne.' },
    ],
    takeaway: "Défenseur trop agressif sur la ligne de passe = backdoor. Guettez l'attaquant qui fait deux pas vers le ballon : il prépare souvent l'appel inverse.",
  },
  {
    scene: doubleTeam,
    pauseAt: 3.0,
    prompt: 'Le pivot est pris à deux. Qui est libre ?',
    choices: [
      { text: 'Personne, la défense est bien placée', why: 'À deux sur un joueur, il reste forcément quatre attaquants pour trois défenseurs.' },
      { text: "L'ailier, dont le défenseur est venu doubler", correct: true, why: "x3 a quitté l'ailier pour doubler : l'ailier est seul." },
      { text: 'Le meneur', why: 'x1 est toujours avec lui, pour l’instant.' },
      { text: "L'ailier fort", why: 'x4 est resté avec lui.' },
    ],
    takeaway: "Face à une [[prise à deux|prise-a-deux]], cherchez le joueur dont le défenseur est parti doubler. Si le ballon y va vite, la défense doit tourner, et un autre se libère.",
  },
  {
    scene: pickAndPop,
    pauseAt: 7.7,
    prompt: 'x5 est resté dans la raquette avec le meneur. Où doit aller le ballon ?',
    choices: [
      { text: 'Au pivot, qui s’est écarté derrière la ligne', correct: true, why: "x5 est à plus de 5 m de lui : c'est le [[pop]], tir à 3 points ouvert." },
      { text: 'Le meneur doit forcer vers le panier', why: 'x5 l’attend justement dans la raquette.' },
      { text: "À l'arrière dans le corner", why: 'x2 est resté avec lui.' },
      { text: 'Un lob au-dessus de x5', why: "Le pivot n'est pas sous le panier : il s'est écarté." },
    ],
    takeaway: "Défenseur du poseur qui recule = pick and pop. Défenseur qui sort sur le porteur = pick and roll. Regarder le défenseur du grand suffit à prévoir la suite.",
  },
  {
    scene: charge,
    pauseAt: 1.75,
    prompt: "Le défenseur vient de poser ses deux pieds. Si l'attaquant le percute maintenant, qui sera sanctionné ?",
    choices: [
      { text: 'Le défenseur', why: "Il a pris sa position avant le contact, hors de la zone restrictive : il est en règle." },
      { text: "L'attaquant, pour passage en force", correct: true, why: "C'est une faute offensive : l'attaque perd le ballon." },
      { text: 'Personne', why: 'Un contact de cette force est toujours sanctionné.' },
      { text: 'Les deux', why: "Une faute double existe, mais pas dans cette situation." },
    ],
    takeaway: "Pieds posés, buste face à l'attaquant, avant le contact et hors de la zone restrictive : le défenseur « prend la charge ». S'il bouge encore, c'est lui qui est sanctionné.",
  },
  {
    scene: shotClockViolation,
    pauseAt: 10.05,
    prompt: 'Le chrono est à zéro, le ballon est en l’air et ne touchera pas le cercle. Que va-t-il se passer ?',
    choices: [
      { text: 'Rien : le tir est parti à temps', why: "Parti à temps, oui, mais un tir doit aussi toucher le cercle." },
      { text: 'Le chrono repart à 14 secondes', why: "Le retour à 14 arrive après un rebond offensif sur un tir qui a touché le cercle." },
      { text: 'Violation des 24 secondes : ballon à l’adversaire', correct: true, why: 'Le tir ne touche pas le cercle : la violation est sifflée.' },
      { text: 'Des lancers francs', why: "Il n'y a pas eu de faute." },
    ],
    takeaway: "Un tir lancé avant la fin du chrono compte s'il touche le cercle. Un *airball* en fin de possession, c'est une [[violation des 24 secondes|vingt-quatre]].",
  },
]
