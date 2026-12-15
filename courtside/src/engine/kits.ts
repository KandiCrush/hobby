import type { Scene } from './types'

/**
 * Tenues des équipes. Convention de l'application : attaque en blanc (lettres
 * rouges), défense en bleu — c'est le défaut, utilisé par toutes les scènes.
 * Le champ scene.kits permet une exception ponctuelle. Pas d'orange : il est
 * réservé au ballon. Couleurs dans index.css (.kit-off-*, .kit-def-*).
 */
export type Kit = 'white' | 'red' | 'blue'

const DEFAULT = { off: 'white', def: 'blue' } as const

export function kitsOf(scene: Scene) {
  return scene.kits ?? DEFAULT
}

/** Classes CSS à poser sur le conteneur de la scène. */
export function kitClass(scene: Scene) {
  const { off, def } = kitsOf(scene)
  return `kit-off-${off} kit-def-${def}`
}
