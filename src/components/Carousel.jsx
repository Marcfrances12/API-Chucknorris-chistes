import { useRef } from 'react'

const SWIPE_THRESHOLD = 50

export default function Carousel({ items, index, onChange, renderItem }) {
  const touchStartX = useRef(null)
  const total = items.length
  const canPrev = index > 0
  const canNext = index < total - 1

  const goTo = (i) => onChange(Math.max(0, Math.min(total - 1, i)))

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') goTo(index - 1)
    if (e.key === 'ArrowRight') goTo(index + 1)
  }

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (dx > SWIPE_THRESHOLD) goTo(index - 1)
    if (dx < -SWIPE_THRESHOLD) goTo(index + 1)
    touchStartX.current = null
  }

  return (
    <section
      className="carousel"
      aria-roledescription="carrusel"
      aria-label="Acudits"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="carousel__body">
        <button
          type="button"
          className="carousel__arrow carousel__arrow--prev"
          onClick={() => goTo(index - 1)}
          disabled={!canPrev}
          aria-label="Acudit anterior"
        >
          ‹
        </button>

        <div
          className="carousel__viewport"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="carousel__track"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {items.map((item, i) => (
              <div
                key={item.id}
                className="carousel__slide"
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${i + 1} de ${total}`}
                aria-hidden={i !== index}
                inert={i !== index ? true : undefined}
              >
                {renderItem(item, i === index)}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="carousel__arrow carousel__arrow--next"
          onClick={() => goTo(index + 1)}
          disabled={!canNext}
          aria-label="Acudit següent"
        >
          ›
        </button>
      </div>

      <div className="carousel__footer">
        <div className="carousel__dots">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`dot ${i === index ? 'dot--active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Anar a l'acudit ${i + 1}`}
              aria-current={i === index}
            />
          ))}
        </div>
        <span className="carousel__counter">
          {index + 1} / {total}
        </span>
      </div>
    </section>
  )
}
