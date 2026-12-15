import type { Actor, Scene } from '../../engine/types'
import { pickAndRoll } from './pickAndRoll'

/**
 * Pick and pop face à la même défense en drop.
 * Même début que le pick and roll ; après l'écran, le pivot recule derrière
 * la ligne à 3 points au lieu de plonger. x5, resté dans la raquette, est trop loin.
 */

// Les joueurs dont le rôle ne change pas sont repris du pick and roll
const same = (id: string): Actor => pickAndRoll.actors.find((a) => a.id === id)!
const prTrack = (id: string, until: number) => same(id).track.filter((k) => k.t <= until)

export const pickAndPop: Scene = {
  id: 'pick-and-pop',
  kicker: 'Action collective · 03.2',
  title: 'Pick and pop',
  summary:
    "Le même écran que le pick and roll, mais le poseur s'écarte pour tirer de loin. C'est la réponse à une défense qui recule.",
  duration: 12,
  footballBridge:
    "Toujours un une-deux, mais au lieu de l'appel en profondeur, le partenaire décroche dans l'espace que la défense lui laisse. Comme un attaquant qui revient entre les lignes quand les défenseurs reculent vers leur but.",
  watchFor: [
    "Le grand qui vient de poser l'écran recule derrière la ligne à 3 points au lieu de plonger : c'est un pick and pop.",
    "Regardez son défenseur : s'il est resté dans la raquette, le tir à 3 points sera ouvert.",
    "Le « closeout » : le défenseur qui sprinte vers le tireur, bras levé. S'il arrive tard, le tir est libre.",
  ],
  actors: [
    {
      ...same('pg'),
      track: [
        ...prTrack('pg', 7.1),
        { t: 7.9, p: [19.6, 20.6] },
        { t: 8.3, p: [19.9, 20] },
        { t: 12, p: [20, 19.8] },
      ],
    },
    same('sg'),
    {
      ...same('sf'),
      track: [
        { t: 0, p: [44, 23] },
        { t: 12, p: [44, 23] },
      ],
    },
    same('pf'),
    {
      ...same('c'),
      track: [
        ...prTrack('c', 5.6),
        { t: 6.6, p: [26.4, 30.6] },
        { t: 7.5, p: [30.4, 31.6] },
        { t: 8.2, p: [30.8, 31.4] },
        { t: 12, p: [30.8, 31.4] },
      ],
    },
    {
      ...same('x1'),
      track: [
        ...prTrack('x1', 7.2),
        { t: 8.0, p: [21, 23.2] },
        { t: 9.0, p: [21.4, 22.2] },
        { t: 12, p: [21.4, 22.2] },
      ],
    },
    {
      ...same('x2'),
      track: [
        { t: 0, p: [44.2, 6.4] },
        { t: 12, p: [44.2, 6.4] },
      ],
    },
    {
      ...same('x3'),
      track: [
        { t: 0, p: [40.2, 21] },
        { t: 6, p: [40.2, 21] },
        { t: 7.6, p: [37.8, 19.4] },
        { t: 9.4, p: [40.4, 21.4] },
        { t: 12, p: [40.4, 21.4] },
      ],
    },
    {
      ...same('x4'),
      track: [
        { t: 0, p: [5.8, 6.8] },
        { t: 6.4, p: [5.8, 6.8] },
        { t: 7.6, p: [8.8, 9.4] },
        { t: 9.0, p: [6, 7] },
        { t: 12, p: [6, 7] },
      ],
    },
    {
      ...same('x5'),
      track: [
        ...prTrack('x5', 4.6),
        { t: 5.5, p: [23.2, 22] },
        { t: 6.4, p: [22.4, 20.8] },
        { t: 7.4, p: [21.6, 18.2] },
        { t: 8.3, p: [21.6, 17] },
        { t: 8.6, p: [22.4, 18.6] },
        { t: 9.5, p: [28.4, 28] },
        { t: 9.9, p: [29.4, 29.2] },
        { t: 12, p: [29.4, 29.2] },
      ],
    },
  ],
  ball: [
    { kind: 'hold', t0: 0, t1: 8.2, actor: 'pg', dribble: true },
    { kind: 'pass', t0: 8.2, t1: 8.8, from: 'pg', to: 'c' },
    { kind: 'hold', t0: 8.8, t1: 9.3, actor: 'c' },
    { kind: 'shot', t0: 9.3, t1: 10.4, from: 'c', made: true },
  ],
  steps: [
    {
      id: 'setup',
      t0: 0,
      t1: 1.8,
      title: 'Même décor, autre intention',
      body:
        "Même placement que pour le pick and roll. Une différence, invisible pour l'instant : ce [[pivot]] sait tirer à 3 points. On l'appelle un *stretch big*, un grand qui « étire » la défense.",
      intents: {
        pg: 'Il temporise en dribblant, comme pour un pick and roll.',
        c: "Il attend près du panier. Son adresse de loin est l'arme cachée de l'action.",
        sg: 'Il reste dans le corner pour garder la défense écartée.',
        sf: "Il reste écarté sur l'aile.",
        pf: 'Il reste dans le corner opposé.',
        x5: 'Il marque le pivot près du panier.',
      },
    },
    {
      id: 'screen',
      t0: 1.8,
      t1: 4.5,
      title: "L'écran, identique",
      body:
        "Le pivot monte poser un [[écran|ecran]] sur x1. Pour la défense, rien ne distingue encore un pick and pop d'un pick and roll : c'est ce qui la piège.",
      focus: ['pg', 'c', 'x1', 'x5'],
      intents: {
        pg: "Il feinte vers la droite, puis attend que l'écran soit immobile.",
        c: 'Il pose un écran immobile sur le chemin de x1.',
        x1: "Il suit la feinte et ne voit pas l'écran arriver.",
        x5: 'Il recule vers la raquette : défense en [[drop]], pour protéger le panier.',
      },
      annotations: [{ kind: 'cut', path: [[31, 9], [27.6, 20.5], [22.6, 28.6]], end: 'screen', screenAngle: 70 }],
    },
    {
      id: 'use',
      t0: 4.5,
      t1: 6.4,
      title: 'x5 recule… et tombe dans le piège',
      body:
        "Le meneur frôle l'écran et attaque. x5 recule pour l'attendre dans la [[raquette]]. Contre un pick and roll, c'est la bonne réponse. Ici, c'est justement ce que l'attaque espérait.",
      focus: ['pg', 'c', 'x1', 'x5'],
      intents: {
        pg: "Il passe au ras de l'écran et fonce vers la raquette pour attirer x5.",
        c: "Il tient l'écran jusqu'au contact avec x1.",
        x1: "Bloqué par l'écran, il le contourne et se retrouve derrière.",
        x5: 'Il reste dans la raquette, persuadé que le pivot va plonger vers le panier.',
      },
      annotations: [
        { kind: 'dribble', path: [[25, 31.3], [22.4, 31.6], [19.6, 28.9], [18.8, 23.8]] },
        { kind: 'screen', at: [22.6, 28.6], angle: 70 },
      ],
    },
    {
      id: 'pop',
      t0: 6.4,
      t1: 8.2,
      title: "Le « pop » : le pivot s'écarte",
      body:
        "Au lieu de plonger, le pivot recule derrière la [[ligne à 3 points|ligne-3pts]] : c'est le [[pop]]. x5 est collé au meneur dans la raquette, à plus de 5 mètres de lui.",
      focus: ['pg', 'c', 'x5'],
      intents: {
        pg: 'Il continue vers la raquette. Plus x5 le suit, plus le pivot sera libre.',
        c: "Il recule dans l'espace vide, derrière la ligne, pieds prêts à tirer.",
        x5: "Il doit arrêter le meneur. Il ne peut pas être aussi avec le pivot.",
      },
      annotations: [
        { kind: 'cut', path: [[22.6, 28.6], [26.4, 30.6], [30.4, 31.6]] },
        { kind: 'dribble', path: [[18.8, 23.8], [19.6, 20.6], [19.9, 20]] },
        { kind: 'label', at: [27.6, 24.6], text: '≈ 5 m' },
      ],
    },
    {
      id: 'pass',
      t0: 8.2,
      t1: 9.3,
      title: "La passe vers l'extérieur",
      body:
        "Le meneur ressort le ballon vers le pivot. x5 doit sprinter vers lui pour gêner le tir : c'est le [[closeout]]. Il part de trop loin.",
      focus: ['pg', 'c', 'x5'],
      intents: {
        pg: "Il a attiré x5 vers lui : il passe au joueur que x5 vient de quitter.",
        c: 'Il reçoit avec les pieds déjà placés pour tirer.',
        x5: 'Il sprinte vers le tireur, bras levé. Trop tard.',
      },
      annotations: [{ kind: 'pass', from: [20.9, 20.3], to: [30.6, 30.8] }],
    },
    {
      id: 'shot',
      t0: 9.3,
      t1: 12,
      title: 'Tir à 3 points ouvert',
      body:
        "Le pivot tire sans être gêné. Retenez le contraste : le pick and roll punit une défense qui sort trop sur le meneur, le pick and pop punit celle qui recule. Les meilleures équipes alternent les deux.",
      focus: ['c', 'x5'],
      intents: {
        c: 'Tir à 3 points sans défenseur devant lui.',
        x5: 'Il arrive après le tir : il ne pouvait pas défendre à la fois le panier et la ligne à 3 points.',
      },
    },
  ],
}
