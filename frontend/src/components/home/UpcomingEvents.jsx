import Skeleton from 'react-loading-skeleton'
import { Link } from 'react-router-dom'
import { formatDaysRemaining } from './formatDaysRemaining.js'

const dateFormat = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })

export default function UpcomingEvents({ events, loading }) {
  if (!loading && !events?.length) return null
  const rows = loading ? Array.from({ length: 3 }, (_, id) => ({ id })) : events

  return (
    <section data-home-dynamic aria-labelledby="upcoming-events-title" aria-busy={loading}>
      <h2 id="upcoming-events-title" className="text-lg font-semibold tracking-tight">Próximos eventos</h2>
      <ul className="mt-2 divide-y divide-border">
        {rows.map(event => (
          <li key={event.id}>
            {loading ? (
              <div className="flex h-20 items-center gap-3" aria-label="Cargando evento">
                <Skeleton circle width={44} height={44} containerClassName="shrink-0 leading-none" />
                <div className="min-w-0 flex-1"><Skeleton width="65%" height={16} /><Skeleton width="85%" height={12} /></div>
                <Skeleton width={48} height={14} />
              </div>
            ) : (
              <Link to={`/people/${event.person.id}`} className="flex h-20 items-center gap-3 transition-opacity duration-200 ease-out active:opacity-75 motion-reduce:transition-none">
                <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage text-secondary">
                  <span aria-hidden="true">{event.person.name.slice(0, 1)}</span>
                  {event.image && <img src={event.image} alt="" className="absolute inset-0 size-full object-cover" onError={e => { e.currentTarget.hidden = true }} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{event.person.name}</span>
                  <span className="mt-1 block truncate text-xs text-muted">{event.type} · <time dateTime={event.date}>{dateFormat.format(new Date(`${event.date}T12:00:00`))}</time></span>
                </span>
                <span className="shrink-0 text-xs font-medium text-secondary">{formatDaysRemaining(event.daysRemaining ?? 0)}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
