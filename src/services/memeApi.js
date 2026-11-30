/**
 * Memes generats amb https://memegen.link (API oberta, sense clau).
 * Triem una plantilla relacionada amb el tema de l'acudit i hi escrivim
 * el text traduït a dalt i a baix.
 */
// En desenvolupament passem pel proxy de Vite (veure vite.config.js)
const BASE_URL = import.meta.env.DEV
  ? '/api/memes/images'
  : 'https://api.memegen.link/images'
const IMAGE_WIDTH = 800
const MAX_TEXT_ON_IMAGE = 170 // més llarg que això ja no es llegeix bé

// Plantilles de memegen per tema (totes de 2 línies: dalt i baix)
const TEMPLATES_BY_TOPIC = {
  dev: ['older', 'noidea', 'morpheus', 'fine', 'rollsafe'],
  animal: ['grumpycat', 'doge', 'seagull', 'woman-cat', 'snek'],
  food: ['saltbae', 'icanhas', 'stew', 'soup-nazi', 'badchoice'],
  money: ['money', 'stonks', 'toohigh', 'boat'],
  movie: ['morpheus', 'mordor', 'sparta', 'because'],
  music: ['bongo', 'leo', 'interesting'],
  religion: ['philosoraptor', 'gandalf', 'genie'],
  science: ['aag', 'philosoraptor', 'scc', 'jetpack'],
  sport: ['crowd', 'kk', 'success', 'sparta'],
  travel: ['mordor', 'whatyear', 'captain'],
  history: ['aag', 'jd', 'remembers', 'whatyear'],
  career: ['officespace', 'cake', 'bihw', 'millers'],
  fashion: ['hipster', 'sohot', 'leo'],
  celebrity: ['interesting', 'keanu', 'leo', 'oprah'],
  political: ['imsorry', 'country', 'puffin'],
}

const DEFAULT_TEMPLATES = [
  'rollsafe', 'success', 'interesting', 'sparta', 'iw', 'kk', 'wonka', 'fry', 'xy', 'mordor',
]

// Paraules clau (en anglès, sobre el text original) per endevinar el tema
const KEYWORDS = {
  dev: /\b(computer|code|coding|program|programmer|internet|keyboard|software|hardware|bug|server|google|java|python|html|cpu|disk|byte|binary|wifi|developer|compile|database|null|linux|windows|app)\w*/i,
  animal: /\b(dog|cat|bear|lion|shark|snake|bird|horse|animal|wolf|tiger|cow|fish|monkey|chicken|duck|spider|mosquito|zoo)s?\b/i,
  food: /\b(eat|ate|food|pizza|beer|steak|kitchen|cook|burger|meat|bread|breakfast|dinner|lunch|restaurant|coffee|milk|egg|drink)\w*/i,
  money: /\b(money|dollar|bank|rich|pay|paid|cash|price|tax|wallet|million|billion|buy|bought)\w*/i,
  movie: /\b(movie|film|hollywood|actor|oscar|cinema|star wars|director)\w*/i,
  music: /\b(song|music|guitar|sing|singer|band|piano|concert|album|drum)\w*/i,
  religion: /\b(god|jesus|bible|pray|heaven|hell|church|devil|angel)\w*/i,
  science: /\b(science|physics|math|atom|einstein|zero|infinity|scientist|nasa|space|planet|moon|sun|universe|gravity|light)\w*/i,
  sport: /\b(football|soccer|basketball|baseball|sport|olympic|marathon|punch|kick|fight|karate|boxing|golf|tennis|race|roundhouse)\w*/i,
  travel: /\b(travel|plane|airport|country|car|drive|road|train|vacation|hotel|trip)\w*/i,
  history: /\b(history|war|ancient|dinosaur|king|president|napoleon|hitler|roman|pyramid)\w*/i,
  career: /\b(job|work|boss|office|employee|career|fired|hired|interview)\w*/i,
  fashion: /\b(clothes|jeans|beard|boots|fashion|shirt|hat|dress|shoes)\w*/i,
}

// Petit hash perquè el mateix acudit tingui sempre la mateixa plantilla
function hash(str) {
  let h = 0
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) | 0
  return Math.abs(h)
}

function detectTopic(joke) {
  const category = joke.categories?.find((c) => TEMPLATES_BY_TOPIC[c])
  if (category) return category
  return Object.keys(KEYWORDS).find((topic) => KEYWORDS[topic].test(joke.text)) ?? null
}

/** Tria la plantilla de meme més adient per a un acudit. */
export function pickTemplate(joke) {
  const topic = detectTopic(joke)
  const options = topic ? TEMPLATES_BY_TOPIC[topic] : DEFAULT_TEMPLATES
  return { id: options[hash(joke.id) % options.length], topic }
}

// Escapament de caràcters especials segons la documentació de memegen
function encodeLine(text) {
  if (!text) return '_'
  const escaped = text
    .replace(/_/g, '__')
    .replace(/-/g, '--')
    .replace(/ /g, '_')
    .replace(/\?/g, '~q')
    .replace(/&/g, '~a')
    .replace(/%/g, '~p')
    .replace(/#/g, '~h')
    .replace(/\//g, '~s')
    .replace(/\\/g, '~b')
    .replace(/</g, '~l')
    .replace(/>/g, '~g')
    .replace(/"/g, "''")
  return encodeURIComponent(escaped)
}

// Parteix el text en dues línies: el principi a dalt i el remat a baix
function splitInTwo(text) {
  const middle = text.length / 2
  // Busquem el millor punt de tall (puntuació o connector) a prop del mig
  const cuts = [...text.matchAll(/[.,;:!?…]\s+|\s(?=(?:perquè|però|quan|que|i|but|because|and|so)\s)/gi)]
    .map((m) => m.index + m[0].length)
    .filter((i) => i > text.length * 0.25 && i < text.length * 0.8)

  let cut = cuts.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]
  if (cut === undefined) {
    cut = text.lastIndexOf(' ', middle)
    if (cut <= 0) cut = text.indexOf(' ', middle)
    if (cut <= 0) return [text, '']
  }
  return [text.slice(0, cut).trim(), text.slice(cut).trim()]
}

/**
 * URL de la imatge del meme. Sense text (o si és massa llarg) retorna
 * la plantilla en blanc.
 */
export function getMemeImageUrl(templateId, text) {
  const clean = text?.replace(/\s+/g, ' ').trim()
  if (!clean || clean.length > MAX_TEXT_ON_IMAGE) {
    return `${BASE_URL}/${templateId}.jpg?width=${IMAGE_WIDTH}`
  }
  const [top, bottom] = splitInTwo(clean)
  return `${BASE_URL}/${templateId}/${encodeLine(top)}/${encodeLine(bottom)}.jpg?width=${IMAGE_WIDTH}`
}

export const FALLBACK_IMAGE = 'https://api.chucknorris.io/img/avatar/chuck-norris.png'
