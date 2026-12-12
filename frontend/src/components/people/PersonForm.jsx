import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, ChevronRight, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import PersonBasicInfo from './PersonBasicInfo.jsx'
import PersonInterests from './PersonInterests.jsx'
import PersonPreferences from './PersonPreferences.jsx'
import PersonMeasurements from './PersonMeasurements.jsx'
import { createPersonDraft, preparePersonSave, validatePersonDraft } from './personFormData.js'

const emptyCatalogs = { interests: [], categories: [], brands: [] }
const headings = [['¿Para quién es?', 'Con su nombre y relación ya puedes guardar el perfil.'], ['¿Qué le gusta?', 'Selecciona sus intereses y destaca sus favoritos.'], ['Preferencias de regalo', 'Define un presupuesto y afina sus recomendaciones.'], ['Tallas y medidas', 'Completa solo los datos que conozcas.']]

export default function PersonForm({ initialData, catalogs = emptyCatalogs, onSave }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState('next')
  const [data, setData] = useState(() => createPersonDraft(initialData))
  const [errors, setErrors] = useState({})
  const [measurementValidationAttempt, setMeasurementValidationAttempt] = useState(0)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const saveTimer = useRef(null)
  const dirty = step > 1 || Object.entries(data.person).some(([key, value]) => key !== 'relationship' && Boolean(value)) || Boolean(data.person.relationship) || Object.values(data.preferences).some(Boolean) || data.interests.length > 0 || data.categories.length > 0 || data.brands.length > 0
  useEffect(() => { window.scrollTo(0, 0) }, [step])
  useEffect(() => () => clearTimeout(saveTimer.current), [])
  function leave() { if (dirty && !window.confirm('Tienes cambios sin guardar. ¿Quieres salir?')) return; navigate(location.state?.from ?? '/people', { replace: true }) }
  function changePerson(key, value) { setData(current => ({ ...current, person: { ...current.person, [key]: value } })); setErrors(current => ({ ...current, [key]: undefined })) }
  function next() { const nextErrors = validatePersonDraft(data, step); setErrors(nextErrors); if (Object.keys(nextErrors).length) return; setDirection('next'); setStep(current => Math.min(4, current + 1)) }
  function back() { setErrors({}); setDirection('prev'); setStep(current => Math.max(1, current - 1)) }
  async function save() { if (saving || saved) return; const nextErrors = validatePersonDraft(data); setErrors(nextErrors); if (Object.keys(nextErrors).length) { const errorStep = [1, 3, 4].find(candidate => Object.keys(validatePersonDraft(data, candidate)).length); if (errorStep === 4) setMeasurementValidationAttempt(current => current + 1); setDirection(errorStep < step ? 'prev' : 'next'); setStep(errorStep); return } if (!onSave) { setSaveError('El guardado estará disponible cuando se conecte el backend. Tus datos siguen en este formulario.'); return } setSaving(true); setSaveError(''); try { const result = await onSave(preparePersonSave(data)); if (!result?.id) throw new Error('Respuesta de guardado sin id'); setSaved(true); saveTimer.current = setTimeout(() => navigate(`/people/${result.id}`, { replace: true }), 950) } catch { setSaveError('No se pudo guardar la persona. Comprueba tu conexión e inténtalo de nuevo.') } finally { setSaving(false) } }
  if (saved) return <div className="form-save-overlay" role="status" aria-live="polite"><div className="form-save-splash"><span className="form-save-check"><Check size={40} strokeWidth={2} /></span><h1>¡Persona guardada!</h1><p>Abriendo su perfil…</p></div></div>
  const heading = headings[step - 1]
  return <main className="form-shell">
    <header className="form-header"><button type="button" className="form-icon-button" aria-label={step === 1 ? 'Cerrar' : 'Volver'} onClick={step === 1 ? leave : back}>{step === 1 ? <X size={20} /> : <ArrowLeft size={20} />}</button><div className="text-center"><span className="block text-[11px] font-semibold uppercase tracking-wider text-people">Nueva persona</span><span className="text-xs text-muted">Paso {step} de 4</span></div><span className="w-9" /></header>
    <div className="form-progress"><span style={{ width: `${step * 25}%` }} /></div>
    <div key={step} className={`form-content form-step-${direction}`}><div><h1 className="text-2xl font-semibold tracking-tight">{heading[0]}</h1><p className="mt-1 text-sm leading-6 text-muted">{heading[1]}</p></div>{step === 1 && <PersonBasicInfo data={data.person} onChange={changePerson} errors={errors} />}{step === 2 && <PersonInterests catalog={catalogs.interests ?? []} selected={data.interests} onChange={items => setData(current => ({ ...current, interests: items }))} />}{step === 3 && <PersonPreferences data={data} onChange={setData} catalogs={{ categories: catalogs.categories ?? [], brands: catalogs.brands ?? [] }} errors={errors} />}{step === 4 && <PersonMeasurements key={measurementValidationAttempt} data={data.person} onChange={changePerson} errors={errors} />}</div>
    <footer className="form-actions">{saveError && <p role="alert" className="form-error text-center">{saveError}</p>}{step < 4 ? <><button type="button" className="form-primary" disabled={saving} onClick={next}>Continuar<ChevronRight size={18} /></button>{step === 1 && <button type="button" className="form-secondary-action" disabled={saving} onClick={save}>Guardar ahora</button>}{step > 1 && <button type="button" className="form-secondary-action" disabled={saving} onClick={() => { setSaveError(''); setDirection('next'); setStep(current => Math.min(4, current + 1)) }}>Omitir</button>}</> : <button type="button" className="form-primary" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar persona'}</button>}</footer>
  </main>
}
