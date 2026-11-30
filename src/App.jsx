import { useEffect, useRef, useState } from 'react'
import CategoryFilter from './components/CategoryFilter'
import Carousel from './components/Carousel'
import JokeCard from './components/JokeCard'
import { useJokes } from './hooks/useJokes'

export default function App() {
  const [category, setCategory] = useState('')
  const [index, setIndex] = useState(0)
  const { jokes, loading, error, loadMore, reload, translate } = useJokes(category)
  const jumpTo = useRef(null)

  const handleCategory = (c) => {
    if (c === category) return
    setCategory(c)
    setIndex(0)
  }

  const handleLoadMore = () => {
    jumpTo.current = jokes.length // anirem al primer acudit nou
    loadMore()
  }

  // Quan arriben els acudits nous, saltem al primer d'ells
  useEffect(() => {
    if (jumpTo.current !== null && jokes.length > jumpTo.current) {
      setIndex(jumpTo.current)
      jumpTo.current = null
    }
  }, [jokes.length])

  // Traduïm només l'acudit visible i el següent (estalvia quota de traducció)
  const current = jokes[index]
  const next = jokes[index + 1]
  useEffect(() => {
    if (current) translate(current.id)
    if (next) translate(next.id)
  }, [current?.id, next?.id, translate])

  return (
    <div className="app">
      <header className="header">
        <img
          className="header__logo"
          src="https://api.chucknorris.io/img/avatar/chuck-norris.png"
          alt=""
        />
        <div>
          <h1>Acudits de Chuck Norris</h1>
          <p>Traduïts al català i convertits en meme.</p>
        </div>
      </header>

      <CategoryFilter value={category} onChange={handleCategory} disabled={loading} />

      <main>
        {error && (
          <p className="error" role="alert">
            {error}{' '}
            {jokes.length === 0 && !loading && (
              <button type="button" className="link" onClick={reload}>
                Tornar-ho a provar
              </button>
            )}
          </p>
        )}

        {jokes.length === 0 && loading && (
          <div className="placeholder">
            <span className="spinner" aria-hidden="true" />
            Carregant acudits…
          </div>
        )}

        {jokes.length > 0 && (
          <Carousel
            items={jokes}
            index={Math.min(index, jokes.length - 1)}
            onChange={setIndex}
            renderItem={(joke) => (
              <JokeCard joke={joke} onRetry={() => translate(joke.id)} />
            )}
          />
        )}

        {jokes.length > 0 && (
          <div className="actions">
            <button
              type="button"
              className="btn"
              onClick={handleLoadMore}
              disabled={loading}
            >
              {loading ? 'Carregant…' : 'Més acudits'}
            </button>
          </div>
        )}
      </main>

      <footer className="footer">
        Acudits:{' '}
        <a href="https://api.chucknorris.io/" target="_blank" rel="noreferrer">
          chucknorris.io
        </a>{' '}
        · Traducció:{' '}
        <a href="https://mymemory.translated.net/" target="_blank" rel="noreferrer">
          MyMemory
        </a>{' '}
        · Memes:{' '}
        <a href="https://memegen.link/" target="_blank" rel="noreferrer">
          memegen.link
        </a>
      </footer>
    </div>
  )
}
