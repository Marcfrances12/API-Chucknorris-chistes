import { useState } from 'react'
import { FALLBACK_IMAGE, getMemeImageUrl } from '../services/memeApi'

export default function JokeCard({ joke, onRetry }) {
  const [showOriginal, setShowOriginal] = useState(false)
  const [failedUrl, setFailedUrl] = useState(null)
  const { text, meme, translation, status } = joke

  // Mentre es tradueix es veu la plantilla en blanc; després, amb el text.
  // Si la traducció falla, el meme es fa amb el text original en anglès.
  const memeText = status === 'done' ? translation : status === 'error' ? text : null
  const memeUrl = getMemeImageUrl(meme.id, memeText)
  // Només fem servir la imatge de reserva per a la URL que ha fallat:
  // si canvia (p. ex. arriba la traducció), es torna a provar.
  const imageUrl = failedUrl === memeUrl ? FALLBACK_IMAGE : memeUrl

  return (
    <article className="card">
      <figure className="card__media">
        <img
          src={imageUrl}
          alt={memeText ? `Meme amb l'acudit: ${memeText}` : 'Plantilla de meme'}
          onError={() => {
            if (imageUrl !== FALLBACK_IMAGE) setFailedUrl(imageUrl)
          }}
        />
      </figure>

      <div className="card__content">
        {status === 'done' && (
          <p className="card__text" lang="ca">
            {translation}
          </p>
        )}

        {(status === 'pending' || status === 'translating') && (
          <div className="card__loading" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            Traduint al català…
          </div>
        )}

        {status === 'error' && (
          <>
            <p className="card__text" lang="en">
              {text}
            </p>
            <p className="card__warning">
              No s'ha pogut traduir (potser s'ha esgotat la quota diària de
              traducció). Es mostra el text original.{' '}
              <button type="button" className="link" onClick={onRetry}>
                Tornar-ho a provar
              </button>
            </p>
          </>
        )}

        {status === 'done' && (
          <>
            <button
              type="button"
              className="toggle"
              aria-expanded={showOriginal}
              onClick={() => setShowOriginal((v) => !v)}
            >
              {showOriginal ? 'Amagar original' : 'Veure original en anglès'}
            </button>
            {showOriginal && (
              <blockquote className="card__original" lang="en">
                {text}
              </blockquote>
            )}
          </>
        )}
      </div>
    </article>
  )
}
