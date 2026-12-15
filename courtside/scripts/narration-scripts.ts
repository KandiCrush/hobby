/**
 * Construit les textes de narration « pour l'oral » à partir du contenu de l'application.
 *
 *   npx esbuild scripts/narration-scripts.ts --bundle --platform=node --format=esm --outfile=/tmp/ns.mjs && node /tmp/ns.mjs
 *
 * Produit audio-scripts/narration.json (lu par le générateur) et audio-scripts/narration.md
 * (pour relire). Une annonce par scène (titre et résumé), une entrée par étape de leçon, et deux par question de quiz
 * (la question, puis « à retenir »).
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { MODULES } from '../src/content/modules'
import { spoken } from '../src/audio/spoken'

interface Entry {
  key: string
  module: string
  lesson: string
  title: string
  text: string
}

const out: Entry[] = []
for (const m of MODULES) {
  for (const l of m.lessons) {
    if (l.scene) {
      // Annonce : titre puis résumé, lus avant la première étape
      const t = l.title.replace(/ · /g, ', ')
      const title = /[.!?…]$/.test(t) ? t : `${t}.`
      out.push({ key: `${l.scene.id}/intro`, module: m.n, lesson: l.title, title: 'Annonce', text: spoken(`${title} ${l.scene.summary}`) })
    }
    if (l.scene)
      for (const s of l.scene.steps)
        out.push({ key: `${l.scene.id}/${s.id}`, module: m.n, lesson: l.title, title: s.title, text: spoken(s.narration ?? s.body) })
    if (l.quiz)
      l.quiz.forEach((q, i) => {
        out.push({ key: `quiz-${l.id}/q${i + 1}-question`, module: m.n, lesson: l.title, title: `Question ${i + 1}`, text: spoken(q.prompt) })
        out.push({ key: `quiz-${l.id}/q${i + 1}-retenir`, module: m.n, lesson: l.title, title: `Question ${i + 1} · à retenir`, text: spoken(q.takeaway) })
      })
  }
}

mkdirSync('audio-scripts', { recursive: true })
writeFileSync('audio-scripts/narration.json', JSON.stringify(out, null, 2))
let md = '# Textes de narration (version orale)\n\n'
let cur = ''
for (const e of out) {
  if (e.lesson !== cur) {
    md += `\n## ${e.module} · ${e.lesson}\n\n`
    cur = e.lesson
  }
  md += `**${e.title}** \`${e.key}\`\n\n${e.text}\n\n`
}
writeFileSync('audio-scripts/narration.md', md)
const chars = out.reduce((a, e) => a + e.text.length, 0)
console.log(`${out.length} fichiers, ${chars} caractères`)
