const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * fetch + JSON amb reintents. Un "Failed to fetch" sol ser un error de xarxa
 * puntual (connexió, extensió del navegador, límit del servidor...), així que
 * ho tornem a provar unes quantes vegades abans de rendir-nos.
 */
export async function fetchJson(url, { retries = 2, timeout = 8000 } = {}) {
  let lastError
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeout) })
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`)
        // Errors 4xx (p. ex. 429 = quota esgotada) no es solucionen reintentant
        err.noRetry = res.status >= 400 && res.status < 500
        throw err
      }
      return await res.json()
    } catch (err) {
      lastError = err
      if (err.noRetry) break
      if (attempt < retries) await wait(600 * (attempt + 1))
    }
  }
  throw lastError
}
