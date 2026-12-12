import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, Plus, Search, SearchX, Users, X } from 'lucide-react'
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import PersonRow from './PersonRow.jsx'
import PeopleFilters from './PeopleFilters.jsx'
import SortDropdown from './SortDropdown.jsx'
import ErrorState from '../ErrorState.jsx'
import { getBirthday } from './personDates.js'
import { normalizeText as normalize } from '../../utils/normalizeText.js'
import { relationshipKey, relationshipOptions } from './personFormData.js'

const relationships = { FAMILY: 'Familia', FRIENDS: 'Amigos', RELATIONSHIP: relationshipOptions.RELATIONSHIP, ACQUAINTANCE: 'Conocidos' }

const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-secondary px-5 py-3 text-sm font-semibold text-background active:opacity-75'

// La API proporcionará people, pending, error y onRetry. Conservar people al actualizar.
export default function PersonList({ people = [], pending = false, error = null, onRetry, integrated = true }) {
  const [search, setSearch] = useState('')
  const [relationship, setRelationship] = useState('')
  const [order, setOrder] = useState('birthday')
  const [showSkeletons, setShowSkeletons] = useState(false)
  const loading = integrated && people == null && pending && !error
  const hasPeople = integrated && Boolean(people?.length)
  const failed = Boolean(error) && !hasPeople
  const empty = integrated && !loading && !failed && !hasPeople

  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setShowSkeletons(true), 200)
    return () => {
      clearTimeout(timer)
      setShowSkeletons(false)
    }
  }, [loading])

  const query = normalize(search)
  const today = new Date()
  const results = (people ?? []).filter(person => {
    const matchesRelationship = !relationship || relationshipKey(person.relationship) === relationshipKey(relationship)
    const name = normalize([person.name, person.surname].filter(Boolean).join(' '))
    return matchesRelationship && (name.includes(query) || normalize(person.nickname).includes(query))
  }).map(person => ({ person, birthday: getBirthday(person.birthday, today) }))
    .sort((a, b) => {
      const byName = `${a.person.name} ${a.person.surname ?? ''}`.localeCompare(`${b.person.name} ${b.person.surname ?? ''}`, 'es', { sensitivity: 'base' })
      if (order === 'name') return byName
      if (order === 'recent') return (Date.parse(b.person.created_at) || 0) - (Date.parse(a.person.created_at) || 0) || byName
      return (a.birthday?.days ?? Infinity) - (b.birthday?.days ?? Infinity) || byName
    })

  function clearFilters() {
    setSearch('')
    setRelationship('')
  }

  return (
    <SkeletonTheme baseColor="var(--color-border)" highlightColor="var(--color-background)" duration={1.5}>
      <main className={`flex min-w-0 flex-col gap-6 min-h-[calc(100dvh-var(--spacing-app-top)-var(--spacing-app-bottom)-env(safe-area-inset-bottom))] ${loading && !showSkeletons ? 'people-waiting' : ''}`}>
        <header className="flex h-14 shrink-0 items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted">Tu círculo</p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl leading-7 font-semibold tracking-tight">Personas
              {people != null && <span className="rounded-full bg-sage px-2 py-0.5 text-xs font-medium tracking-normal text-secondary" aria-label={`${people.length} personas en total`}>{people.length}</span>}
            </h1>
          </div>
          {!empty && <Link to="/people/new" aria-label="Añadir persona" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-background active:opacity-75"><Plus size={24} aria-hidden="true" /></Link>}
        </header>

        {!integrated && <p role="status" className="rounded-card border border-border bg-background p-4 text-sm leading-6 text-muted">La conexión de personas todavía no está integrada. Esta pantalla no representa una lista vacía.</p>}

        {integrated && error && hasPeople && <p role="alert" className="text-sm text-people">No se ha podido actualizar. Mostramos los datos anteriores.</p>}

        {integrated && (hasPeople || loading) && <>
          <div className="flex flex-col gap-4">
            <div className="flex min-h-12 items-center gap-2 rounded-input border border-border px-3 focus-within:border-secondary">
              <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
              <input type="search" value={search} onChange={event => setSearch(event.target.value)} aria-label="Buscar por nombre, apellido o apodo" placeholder="Buscar por nombre, apellido o apodo" className="min-w-0 flex-1 bg-transparent py-3 text-xs outline-none [&::-webkit-search-cancel-button]:appearance-none" />
              {search && <button type="button" onClick={() => setSearch('')} aria-label="Limpiar búsqueda" className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted"><X size={16} aria-hidden="true" /></button>}
            </div>
            <PeopleFilters relationships={relationships} value={relationship} onChange={setRelationship} />
          </div>
          <section aria-label="Listado de personas" aria-busy={pending} className="min-w-0">
            <div className="mb-2 flex min-w-0 items-center justify-between gap-2">
              {loading ? <><Skeleton width={155} height={16} /><Skeleton width={65} height={12} /></> : <>
                <SortDropdown value={order} onChange={setOrder} />
                <span role="status" className="shrink-0 text-[11px] text-muted">{results.length} {results.length === 1 ? 'resultado' : 'resultados'}</span>
              </>}
            </div>
            {loading ? <div aria-label="Cargando personas" className="divide-y divide-border">
              {Array.from({ length: 5 }, (_, index) => <div key={index} aria-hidden="true" className="flex h-[70px] items-center gap-3">
                <Skeleton circle width={44} height={44} containerClassName="shrink-0 leading-none" />
                <div className="min-w-0 flex-1"><Skeleton width="75%" height={14} /><Skeleton width="50%" height={11} /></div>
                <div className="w-16 text-right"><Skeleton width={50} height={11} /><Skeleton width={60} height={16} /></div>
              </div>)}
            </div> : <div key={relationship} className="people-reveal">
              <ul className="divide-y divide-border">
                {results.map(({ person, birthday }) => <li key={person.id}><PersonRow person={person} birthday={birthday} relationship={relationships[relationshipKey(person.relationship)] ?? person.relationship} /></li>)}
              </ul>
              {results.length === 0 && <div className="flex flex-col items-center gap-4 py-12 text-center">
                <SearchX size={36} className="text-muted" aria-hidden="true" />
                <h2 className="text-lg font-semibold">No encontramos personas</h2>
                <button type="button" onClick={clearFilters} className={buttonClass}>Limpiar filtros</button>
              </div>}
            </div>}
          </section>
        </>}

        {empty && <section className="people-reveal flex flex-1 flex-col items-center justify-center py-6 text-center">
          <div className="relative mb-7 flex size-24 items-center justify-center rounded-full bg-sage text-secondary">
            <Users size={42} strokeWidth={1.5} aria-hidden="true" />
            <span className="absolute -right-1 -bottom-1 flex size-10 items-center justify-center rounded-full border-4 border-background bg-primary text-background"><Gift size={20} aria-hidden="true" /></span>
          </div>
          <h2 className="max-w-64 text-xl leading-7 font-semibold tracking-tight">Empieza a construir tu círculo</h2>
          <p className="mt-3 max-w-72 text-sm leading-6 text-muted">Guarda cumpleaños, tallas y preferencias para acertar con cada regalo sin improvisar</p>
          <Link to="/people/new" className={`${buttonClass} mt-7`}><Plus size={18} aria-hidden="true" />Añadir mi primera persona</Link>
        </section>}

        {integrated && failed && <ErrorState
          title="No pudimos cargar tu círculo"
          message="Comprueba tu conexión a internet e inténtalo de nuevo"
          onRetry={pending ? undefined : onRetry}
        />}
      </main>
    </SkeletonTheme>
  )
}
