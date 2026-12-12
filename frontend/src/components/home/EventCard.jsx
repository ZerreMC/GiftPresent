import Skeleton from 'react-loading-skeleton'
import { Link } from 'react-router-dom'
import { Gift } from 'lucide-react'

export default function EventCard({ event, loading }) {
  if (!loading && !event) return null

  const date = event ? new Date(`${event.date}T12:00:00`) : null
  const today = new Date()
  // Comparar días de calendario evita desfases por cambios de hora.
  const days = date ? Math.max(0, Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000)) : 0
  const dimensions = 'relative block aspect-16/10 max-h-60 w-full overflow-hidden rounded-card'

  if (loading) return (
    <section data-home-dynamic aria-label="Cargando próximo evento" aria-busy="true" className={`${dimensions} bg-border`}>
      <Skeleton height="100%" containerClassName="absolute inset-0 leading-none" />
      <div className="absolute inset-4 flex flex-col justify-between">
        <Skeleton width={90} height={24} />
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1"><Skeleton width="60%" height={12} /><Skeleton width="80%" height={26} /><Skeleton width="65%" height={12} /></div>
          <Skeleton circle width={44} height={44} containerClassName="shrink-0 leading-none" />
        </div>
      </div>
    </section>
  )

  return (
    <Link data-home-dynamic to={`/people/${event.person.id}`} aria-label={`Ver el perfil de ${event.person.name}`} className={`${dimensions} bg-secondary text-background active:opacity-90`}>
      {event.image && <img src={event.image} alt="" className="absolute inset-0 size-full object-cover" onError={e => { e.currentTarget.hidden = true }} />}
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 to-ink/10" />
      <div className="absolute inset-4 flex flex-col justify-between">
        <span className="self-start rounded-full bg-background px-3 py-1 text-[11px] font-semibold text-secondary">{days === 0 ? 'Hoy' : `En ${days} ${days === 1 ? 'día' : 'días'}`}</span>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium">{new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(date)} · {event.type}</p>
            <h2 className="truncate text-2xl leading-8 font-semibold">{event.person.name} · {event.person.age} años</h2>
            <p className="text-xs text-background/90">{event.person.relationship} · {event.person.wishCount} {event.person.wishCount === 1 ? 'deseo' : 'deseos'}</p>
          </div>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background text-secondary"><Gift size={22} aria-hidden="true" /></span>
        </div>
      </div>
    </Link>
  )
}

