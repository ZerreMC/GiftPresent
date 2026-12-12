import { useState } from 'react'
import { Search, Star, X, Pencil } from 'lucide-react'
import { normalizeText } from '../../utils/normalizeText.js'

export default function PersonInterests({ catalog, selected, onChange }) {
  const [query, setQuery] = useState('')
  const [notesOpen, setNotesOpen] = useState([])
  const results = catalog.filter(item => normalizeText(item.name).includes(normalizeText(query)))
  function toggle(id) {
    // Extremos de la escala SQL (1–5): seleccionado / favorito.
    onChange(selected.some(item => item.interest_id === id) ? selected.filter(item => item.interest_id !== id) : [...selected, { interest_id: id, relevance: 1, notes: '' }])
  }
  function update(id, changes) {
    onChange(selected.map(item => item.interest_id === id ? { ...item, ...changes } : item))
  }
  return (
    <div className="space-y-5">
      <div className="relative">
        <Search size={18} aria-hidden="true" className="absolute top-3.5 left-3 text-muted" />
        <input type="search" className="form-field pl-10" aria-label="Buscar intereses" placeholder="Buscar intereses" value={query} onChange={event => setQuery(event.target.value)} />
      </div>
      <div className="flex justify-between gap-2 text-xs"><h2 className="font-semibold">Explorar intereses</h2><span role="status" className="text-secondary">{selected.length} seleccionados</span></div>
      <div className="flex flex-wrap gap-2">
        {results.map(item => <button key={item.id} type="button" className="form-choice rounded-full px-3 text-xs" aria-pressed={selected.some(value => value.interest_id === item.id)} onClick={() => toggle(item.id)}>{item.name}</button>)}
      </div>
      {!catalog.length && <p className="text-sm leading-6 text-muted">El catálogo de intereses todavía no está disponible. Puedes continuar y completarlo más adelante.</p>}
      {catalog.length > 0 && !results.length && <p className="text-sm text-muted">No encontramos intereses con ese nombre.</p>}
      {selected.length > 0 && <section className="space-y-3" aria-label="Intereses seleccionados">
        <h2 className="text-sm font-semibold">Sus intereses</h2>
        {selected.map(item => {
          const name = catalog.find(entry => entry.id === item.interest_id)?.name ?? 'Interés seleccionado'
          return <div key={item.interest_id} className="rounded-input border border-border p-3">
            <div className="flex items-center gap-1">
              <span className="min-w-0 flex-1 text-sm font-medium">{name}</span>
              <button type="button" className="form-icon-button" aria-label={`Destacar ${name}`} aria-pressed={item.relevance === 5} onClick={() => update(item.interest_id, { relevance: item.relevance === 5 ? 1 : 5 })}><Star size={18} aria-hidden="true" className={item.relevance === 5 ? 'fill-primary text-primary' : 'text-muted'} /></button>
              <button type="button" className="form-icon-button" aria-label={`Añadir nota a ${name}`} aria-expanded={notesOpen.includes(item.interest_id) || Boolean(item.notes)} onClick={() => setNotesOpen([...notesOpen, item.interest_id])}><Pencil size={16} aria-hidden="true" /></button>
              <button type="button" className="form-icon-button" aria-label={`Eliminar ${name}`} onClick={() => toggle(item.interest_id)}><X size={18} aria-hidden="true" /></button>
            </div>
            {(notesOpen.includes(item.interest_id) || item.notes) && <textarea aria-label={`Nota sobre ${name}`} className="form-field mt-2" rows={2} placeholder="Añadir una nota (opcional)" value={item.notes} onChange={event => update(item.interest_id, { notes: event.target.value })} />}
          </div>
        })}
      </section>}
    </div>
  )
}
