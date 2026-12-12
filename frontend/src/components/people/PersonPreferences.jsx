import { useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { normalizeText } from '../../utils/normalizeText.js'

const presets = [['under20', 'Menos de 20 €', '', '20'], ['20to50', '20 – 50 €', '20', '50'], ['50to100', '50 – 100 €', '50', '100'], ['custom', 'Personalizado', '', '']]

function MultiSelect({ label, items, selected, onChange }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const filtered = items.filter(item => normalizeText(item.name).includes(normalizeText(query)))
  const toggle = item => onChange(selected.some(entry => entry.id === item.id) ? selected.filter(entry => entry.id !== item.id) : [...selected, item])
  return <div className="relative">
    <span className="form-label">{label}</span>
    <button type="button" className="form-field flex items-center justify-between text-left" aria-expanded={open} onClick={() => setOpen(!open)}><span className="truncate text-xs text-muted">{selected.length ? `${selected.length} seleccionadas` : `Seleccionar ${label.toLocaleLowerCase()}`}</span><ChevronDown size={16} className={open ? 'rotate-180' : ''} /></button>
    {selected.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{selected.map(item => <button key={item.id} type="button" className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-1 text-[11px] text-secondary" onClick={() => toggle(item)}>{item.name}<X size={12} /></button>)}</div>}
    {open && <div className="people-sort-open absolute inset-x-0 top-full z-30 mt-1 rounded-[14px] border border-border bg-background p-2 shadow-[0_6px_18px_rgb(41_39_34/10%)]"><input autoFocus className="form-field mb-2" placeholder="Buscar" value={query} onChange={event => setQuery(event.target.value)} /> <div className="max-h-40 overflow-y-auto">{filtered.map(item => <button key={item.id} type="button" className="flex min-h-11 w-full items-center justify-between rounded-[10px] px-3 text-left text-xs hover:bg-sage" onClick={() => toggle(item)}>{item.name}{selected.some(entry => entry.id === item.id) && <Check size={16} />}</button>)}</div></div>}
  </div>
}

export default function PersonPreferences({ data, onChange, catalogs, errors }) {
  const setPreference = (key, value) => onChange({ ...data, preferences: { ...data.preferences, [key]: value } })
  const preset = presets.find(([key, , min, max]) => key !== 'custom' && data.preferences.budget_min === min && data.preferences.budget_max === max)
  const selectPreset = (key, min, max) => {
    const preferences = key !== 'custom' && preset?.[0] === key ? { ...data.preferences, budget_min: '', budget_max: '' } : { ...data.preferences, budget_min: min, budget_max: max }
    onChange({ ...data, preferences })
  }
  return <div className="space-y-5">
    <fieldset><legend className="form-label">Presupuesto habitual</legend><div className="grid grid-cols-2 gap-2">{presets.map(([key, label, min, max]) => <button key={key} type="button" className="form-choice" aria-pressed={key === 'custom' ? !preset : preset?.[0] === key} onClick={() => selectPreset(key, min, max)}>{label}</button>)}</div></fieldset>
    <div className="grid grid-cols-2 gap-3"><div><label className="form-label" htmlFor="budget-min">Mínimo (€)</label><input id="budget-min" className="form-field" inputMode="decimal" value={data.preferences.budget_min} onChange={event => setPreference('budget_min', event.target.value)} />{errors.budget_min && <p className="form-error">{errors.budget_min}</p>}</div><div><label className="form-label" htmlFor="budget-max">Máximo (€)</label><input id="budget-max" className="form-field" inputMode="decimal" value={data.preferences.budget_max} onChange={event => setPreference('budget_max', event.target.value)} />{errors.budget_max && <p className="form-error">{errors.budget_max}</p>}</div></div>
    <MultiSelect label="Categorías favoritas" items={catalogs.categories} selected={data.categories.filter(item => item.preference_type === 'PREFER').map(item => catalogs.categories.find(entry => entry.id === item.category_id)).filter(Boolean)} onChange={items => onChange({ ...data, categories: [...data.categories.filter(item => item.preference_type !== 'PREFER'), ...items.map(item => ({ category_id: item.id, preference_type: 'PREFER', weight: 1 }))] })} />
    <MultiSelect label="Categorías que evitar" items={catalogs.categories} selected={data.categories.filter(item => item.preference_type === 'EXCLUDE').map(item => catalogs.categories.find(entry => entry.id === item.category_id)).filter(Boolean)} onChange={items => onChange({ ...data, categories: [...data.categories.filter(item => item.preference_type !== 'EXCLUDE'), ...items.map(item => ({ category_id: item.id, preference_type: 'EXCLUDE', weight: null }))] })} />
    <MultiSelect label="Marcas favoritas" items={catalogs.brands} selected={data.brands.filter(item => item.preference_type === 'PREFER').map(item => catalogs.brands.find(entry => entry.id === item.brand_id)).filter(Boolean)} onChange={items => onChange({ ...data, brands: [...data.brands.filter(item => item.preference_type !== 'PREFER'), ...items.map(item => ({ brand_id: item.id, preference_type: 'PREFER' }))] })} />
    <MultiSelect label="Marcas que evitar" items={catalogs.brands} selected={data.brands.filter(item => item.preference_type === 'EXCLUDE').map(item => catalogs.brands.find(entry => entry.id === item.brand_id)).filter(Boolean)} onChange={items => onChange({ ...data, brands: [...data.brands.filter(item => item.preference_type !== 'EXCLUDE'), ...items.map(item => ({ brand_id: item.id, preference_type: 'EXCLUDE' }))] })} />
    <div><label className="form-label" htmlFor="additional-notes">Notas adicionales <span className="font-normal text-muted">(opcional)</span></label><textarea id="additional-notes" className="form-field min-h-20" value={data.preferences.additional_notes} onChange={event => setPreference('additional_notes', event.target.value)} /></div>
  </div>
}
