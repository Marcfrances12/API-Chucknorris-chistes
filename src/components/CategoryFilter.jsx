import { useEffect, useState } from 'react'
import { fetchCategories } from '../services/chuckApi'

const LABELS = {
  animal: 'Animals',
  career: 'Feina',
  celebrity: 'Famosos',
  dev: 'Programació',
  fashion: 'Moda',
  food: 'Menjar',
  history: 'Història',
  money: 'Diners',
  movie: 'Cinema',
  music: 'Música',
  political: 'Política',
  religion: 'Religió',
  science: 'Ciència',
  sport: 'Esport',
  travel: 'Viatges',
}

export default function CategoryFilter({ value, onChange, disabled }) {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  const options = [{ id: '', label: 'Totes' }].concat(
    categories.map((c) => ({ id: c, label: LABELS[c] ?? c })),
  )

  return (
    <nav className="filter" aria-label="Filtrar per categoria">
      {options.map((opt) => (
        <button
          key={opt.id || 'all'}
          type="button"
          className={`chip ${value === opt.id ? 'chip--active' : ''}`}
          aria-pressed={value === opt.id}
          onClick={() => onChange(opt.id)}
          disabled={disabled && value !== opt.id}
        >
          {opt.label}
        </button>
      ))}
    </nav>
  )
}
