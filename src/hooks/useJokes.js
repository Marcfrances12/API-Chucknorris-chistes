import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchUniqueJokes } from '../services/chuckApi'
import { pickTemplate } from '../services/memeApi'
import { translateToCatalan } from '../services/translateApi'

export const JOKES_PER_BATCH = 5

/**
 * Gestiona la llista d'acudits: càrrega per categoria, "més acudits"
 * i traducció al català sota demanda (per estalviar quota de MyMemory).
 *
 * Cada acudit: { id, text, meme, translation, status }
 * status: 'pending' | 'translating' | 'done' | 'error'
 */
export function useJokes(category) {
  const [jokes, setJokes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const requestId = useRef(0)
  const inFlight = useRef(new Set())
  const jokesRef = useRef(jokes)
  jokesRef.current = jokes

  const load = useCallback(
    async (reset) => {
      const myRequest = ++requestId.current
      setLoading(true)
      setError(null)
      if (reset) setJokes([])

      try {
        const existing = reset ? [] : jokesRef.current
        const excludeIds = new Set(existing.map((j) => j.id))
        const newJokes = await fetchUniqueJokes(JOKES_PER_BATCH, category, excludeIds)
        if (myRequest !== requestId.current) return // petició antiga, la ignorem

        if (newJokes.length === 0) {
          setError('No hi ha més acudits nous en aquesta categoria.')
        }
        const prepared = newJokes.map((joke) => ({
          ...joke,
          meme: pickTemplate(joke), // plantilla segons el tema de l'acudit
          translation: null,
          status: 'pending',
        }))
        setJokes((prev) => (reset ? prepared : [...prev, ...prepared]))
      } catch (err) {
        console.error('Error carregant acudits:', err)
        if (myRequest === requestId.current) {
          setError(
            "No s'han pogut carregar els acudits. Comprova la connexió a internet " +
              '(o si tens algun bloquejador de publicitat actiu) i torna-ho a provar.',
          )
        }
      } finally {
        if (myRequest === requestId.current) setLoading(false)
      }
    },
    [category],
  )

  useEffect(() => {
    load(true)
  }, [load])

  const updateJoke = (id, changes) =>
    setJokes((prev) => prev.map((j) => (j.id === id ? { ...j, ...changes } : j)))

  const translate = useCallback(async (id) => {
    const joke = jokesRef.current.find((j) => j.id === id)
    if (!joke || joke.status === 'done' || inFlight.current.has(id)) return

    // Evitem traduir dos cops el mateix acudit si es demana seguit
    inFlight.current.add(id)
    updateJoke(id, { status: 'translating' })
    try {
      const translation = await translateToCatalan(id, joke.text)
      updateJoke(id, { translation, status: 'done' })
    } catch {
      updateJoke(id, { status: 'error' })
    } finally {
      inFlight.current.delete(id)
    }
  }, [])

  const loadMore = useCallback(() => load(false), [load])
  const reload = useCallback(() => load(true), [load])

  return { jokes, loading, error, loadMore, reload, translate }
}
