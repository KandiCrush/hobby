/**
 * Transforme un texte écrit de l'application en texte « à dire » pour la synthèse
 * vocale : balisage retiré, sigles des joueurs remplacés par leur rôle, unités et
 * chiffres écrits comme on les prononce.
 */

const DEF: Record<string, string> = {
  x1: 'défenseur du meneur',
  x2: "défenseur de l'arrière",
  x3: "défenseur de l'ailier",
  x4: "défenseur de l'ailier fort",
  x5: 'défenseur du pivot',
}

/**
 * Termes anglais, écrits « à la française » pour que la voix française les
 * prononce comme en anglais. Les plus longs d'abord.
 */
export const ENGLISH: [RegExp, string][] = [
  [/\bNBA\b/g, 'ènnbié'],
  [/\bpoint guard\b/gi, 'poïnnt gard'],
  [/\bshooting guard\b/gi, 'chou-tinng gard'],
  [/\bsmall forward\b/gi, 'smôl for-oueurd'],
  [/\bpower forward\b/gi, 'pa-oueur for-oueurd'],
  [/\bcenter\b/gi, 'sènn-teur'],
  [/\btraveling\b/gi, 'tra-veu-linng'],
  [/\bpick and roll\b/gi, 'pik ène rôl'],
  [/\bpick and pop\b/gi, 'pik ène pop'],
  [/\bgive and go\b/gi, 'guiv ène go'],
  [/\bcatch and shoot\b/gi, 'katch ène chout'],
  [/\bbetween the legs\b/gi, 'bi-touine ze lègz'],
  [/\bbehind the back\b/gi, 'bi-haïnd ze bak'],
  [/\bfast break\b/gi, 'fast brèk'],
  [/\bdouble team\b/gi, 'deubeul tim'],
  [/\bbackdoor cut\b/gi, 'bak-dor keut'],
  [/\bbackdoor\b/gi, 'bak-dor'],
  [/\boff-ball movement\b/gi, 'of-bôl mouv-mènt'],
  [/\bspin move\b/gi, 'spine mouv'],
  [/\bhook shot\b/gi, 'houk chott'],
  [/\bstretch big\b/gi, 'strètch big'],
  [/\bpin-down\b/gi, 'pine-daoun'],
  [/\bstep-back\b/gi, 'stèp-bak'],
  [/\beurostep\b/gi, 'iou-ro-stèp'],
  [/\bcrossover\b/gi, 'kross-ôveur'],
  [/\bfadeaway\b/gi, 'fèïd-e-ouèï'],
  [/\blayups?\b/gi, 'lèï-eup'],
  [/\bdunks?\b/gi, 'deunk'],
  [/\balley-oop\b/gi, 'a-li-oupe'],
  [/\bspacing\b/gi, 'spèï-cinng'],
  [/\bmismatch\b/gi, 'mis-match'],
  [/\bswitch\b/gi, 'souitch'],
  [/\bcloseout\b/gi, 'klôz-aout'],
  [/\bairball\b/gi, 'èr-bôl'],
  [/\bgoaltending\b/gi, 'gôl-tènnding'],
  [/\band-one\b/gi, 'ènde-ouane'],
  [/\bflagrant\b/gi, 'flèï-greunt'],
  [/\bscreen\b/gi, 'scrine'],
  [/\bjab\b/gi, 'djab'],
  [/\bpick\b/gi, 'pik'],
  [/\broll\b/gi, 'rôl'],
  [/\bpop\b/gi, 'pop'],
  [/\blob\b/gi, 'lobe'],
  [/\bhedge\b/gi, 'hèdj'],
  [/\bblitz\b/gi, 'blits'],
  [/\bplay-in\b/gi, 'plèï-ine'],
  [/\bplay-offs?\b/gi, 'plèï-of'],
  [/\bsweep\b/gi, 'souip'],
]

const ORD: Record<string, string> = { '1er': 'premier', '1re': 'première', '2e': 'deuxième', '3e': 'troisième', '4e': 'quatrième', '5e': 'cinquième', '6e': 'sixième', '7e': 'septième', '8e': 'huitième', '9e': 'neuvième', '10e': 'dixième', '11e': 'onzième', '15e': 'quinzième' }

export function spoken(input: string): string {
  let s = input
    // Balisage
    .replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/[«»]/g, '')
    // Codes de poste entre parenthèses : « Le meneur (PG) » → « Le meneur »
    .replace(/\s*\((PG|SG|SF|PF|C)\)/g, '')
    .replace(/\s*\(x1 à x5\)/g, '')

  // Défenseurs : x1… avec la bonne contraction
  s = s
    .replace(/\b([Dd])e x([1-5])\b/g, (_, d, n) => `${d === 'D' ? 'Du' : 'du'} ${DEF['x' + n]}`)
    .replace(/\b([Àà]) x([1-5])\b/g, (_, a, n) => `${a === 'À' ? 'Au' : 'au'} ${DEF['x' + n]}`)
    .replace(/(^|[.!?…]\s+)x([1-5])\b/g, (_, p, n) => `${p}Le ${DEF['x' + n]}`)
    .replace(/\bx([1-5])\b/g, (_, n) => `le ${DEF['x' + n]}`)
    .replace(/\ble le /g, 'le ')

  // Bilans et formes de zone : « 48-34 », « 2-3 » → sans tiret
  s = s.replace(/\b(\d{1,2})-(\d{1,2})\b/g, '$1 $2')

  // Unités et nombres
  s = s
    .replace(/(\d+),(\d+)\s?m(?![\p{L}])/gu, (_, a, b) => `${a} ${a === '1' ? 'mètre' : 'mètres'} ${b}`)
    .replace(/(\d+)\s?m(?![\p{L}])/gu, (_, a) => `${a} ${a === '1' ? 'mètre' : 'mètres'}`)
    .replace(/(\d+)\s?cm\b/g, '$1 centimètres')
    .replace(/(\d+)\s?kg\b/g, '$1 kilos')
    .replace(/(\d+)\s?ft\b/g, '$1 pieds')
    .replace(/(\d+)\s?min\b/g, '$1 minutes')
    .replace(/(\d+) h (\d+)/g, '$1 heures $2')
    .replace(/(\d+)\s?s\b(?!')/g, '$1 secondes')
    .replace(/(\d+)\s?%/g, '$1 pour cent')
    .replace(/(\d+)\/(\d+)/g, '$1 sur $2')
    .replace(/(\d+)\s?×\s?(\d+)/g, '$1 fois $2')
    .replace(/≈\s?/g, 'environ ')
    .replace(/(\d{4})-(\d{2})\b/g, (_, a, b) => `${a}-${a.slice(0, 2)}${b}`)
    .replace(/\b(1er|1re|2e|3e|4e|5e|6e|7e|8e|9e|10e|11e|15e)\b/g, (m) => ORD[m])

  // Termes anglais prononcés à l'anglaise
  for (const [re, say] of ENGLISH) s = s.replace(re, say)

  // Sigles
  s = s
    .replace(/\bPts\b/g, 'Points')
    .replace(/\bReb\b/g, 'Rebonds')
    .replace(/\bPd\b/g, 'Passes décisives')
    .replace(/\bInt\b/g, 'Interceptions')
    .replace(/\bCtr\b/g, 'Contres')
    .replace(/\bBp\b/g, 'Balles perdues')
    .replace(/\bLF\b/g, 'lancers francs')

  // Parenthèses → incises ; ponctuation propre
  s = s
    .replace(/\s*\(([^)]+)\)/g, ', $1,')
    .replace(/,\s*([.,;:!?])/g, '$1')
    .replace(/\s+([,.])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return s
}
