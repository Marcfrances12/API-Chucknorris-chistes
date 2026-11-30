import { fetchJson } from './http'

const BASE_URL ='https://api.mymemory.translated.net/get'
const CACHE_KEY = 'chuck-translations-ca'
const MAX_CHUNK = 450 // MyMemory accepta com a màxim 500 caràcters per petició
// Amb un email (fitxer .env) la quota diària és molt més gran
const EMAIL = import.meta.env.VITE_MYMEMORY_EMAIL?.trim()

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) ?? {}
  } catch {
    return {}
  }
}

function saveToCache(id, text) {
  const cache = readCache()
  cache[id] = text
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Si el localStorage és ple, simplement no guardem
  }
}

// MyMemory a vegades retorna entitats HTML (&#39;, &quot;...)
function decodeHtml(text) {
  const el = document.createElement('textarea')
  el.innerHTML = text
  return el.value
}

// Divideix textos llargs en trossos per frases, respectant el límit de l'API
function splitText(text) {
  if (text.length <= MAX_CHUNK) return [text]
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]
  const chunks = []
  let current = ''
  for (const sentence of sentences) {
    if ((current + sentence).length > MAX_CHUNK && current) {
      chunks.push(current)
      current = ''
    }
    current += sentence
  }
  if (current) chunks.push(current)
  return chunks
}

async function translateChunk(text) {
  let url = `${BASE_URL}?q=${encodeURIComponent(text)}&langpair=en|ca`
  if (EMAIL) url += `&de=${encodeURIComponent(EMAIL)}`
  const data = await fetchJson(url, { retries: 1, timeout: 10000 })
  if (data.responseStatus !== 200 || data.quotaFinished) {
    throw new Error(data.responseDetails || 'Quota de traducció esgotada')
  }
  return decodeHtml(data.responseData.translatedText)
}

/** Tradueix un acudit de l'anglès al català (amb memòria cau per id). */
export async function translateToCatalan(id, text) {
  const cache = readCache()
  if (cache[id]) return cache[id]

  const parts = await Promise.all(splitText(text).map(translateChunk))
  const translated = parts.join(' ').replace(/\s+/g, ' ').trim()
  saveToCache(id, translated)
  return translated
}
