import { fetchJson } from './http'

// En desenvolupament passem pel proxy de Vite (veure vite.config.js)
const BASE_URL = import.meta.env.DEV
  ? '/api/chuck/jokes'
  : 'https://api.chucknorris.io/jokes'

// Categories que no volem mostrar al filtre
const HIDDEN_CATEGORIES = ['explicit']

export async function fetchCategories() {
  const categories = await fetchJson(`${BASE_URL}/categories`)
  return categories.filter((c) => !HIDDEN_CATEGORIES.includes(c))
}

export async function fetchRandomJoke(category) {
  const url = category
    ? `${BASE_URL}/random?category=${encodeURIComponent(category)}`
    : `${BASE_URL}/random`
  const data = await fetchJson(url)
  return { id: data.id, text: data.value, categories: data.categories }
}

/**
 * Demana `count` acudits diferents (sense repetir els de `excludeIds`).
 * Algunes categories tenen pocs acudits, així que limitem els intents.
 * Si una petició falla, no fem caure les altres (Promise.allSettled).
 */
export async function fetchUniqueJokes(count, category, excludeIds = new Set()) {
  const seen = new Set(excludeIds)
  const jokes = []
  let lastError = null
  let attempts = 0

  while (jokes.length < count && attempts < 4) {
    attempts++
    const missing = count - jokes.length
    const results = await Promise.allSettled(
      Array.from({ length: missing }, () => fetchRandomJoke(category)),
    )
    // Si han fallat totes (ja amb reintents), no té sentit insistir més
    if (results.every((r) => r.status === 'rejected')) {
      lastError = results[0].reason
      break
    }
    for (const result of results) {
      if (result.status === 'rejected') {
        lastError = result.reason
        continue
      }
      const joke = result.value
      if (!seen.has(joke.id)) {
        seen.add(joke.id)
        jokes.push(joke)
      }
    }
  }

  // Només és un error si no hem aconseguit cap acudit per culpa de la xarxa
  if (jokes.length === 0 && lastError) throw lastError
  return jokes
}
