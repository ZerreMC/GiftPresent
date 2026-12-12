import { useEffect, useState } from 'react'
import { SkeletonTheme } from 'react-loading-skeleton'
import HomeHeader from '../components/home/HomeHeader.jsx'
import EventCard from '../components/home/EventCard.jsx'
import QuickActions from '../components/home/QuickActions.jsx'
import UpcomingEvents from '../components/home/UpcomingEvents.jsx'
import { currentUser, events } from '../mocks/home.js'

const mockData = { currentUser, events }
const SKELETON_DELAY_MS = 200

// Al conectar la API, conservar data durante la actualización en segundo plano.
// null significa que todavía no hay una respuesta; los arrays vacíos son datos válidos.
export default function Home({ data = mockData, pending = false, error = null }) {
  const loading = pending && data == null && !error
  const [showSkeletons, setShowSkeletons] = useState(false)
  const [animateArrival] = useState(data == null)

  const today = new Date()
  const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  // Días de calendario: los cambios de hora no afectan al orden ni al contador.
  const futureEvents = (data?.events ?? []).map(event => {
    const date = new Date(`${event.date}T12:00:00`)
    const eventDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    return { ...event, daysRemaining: Math.round((eventDay - todayDay) / 86400000) }
  }).filter(event => event.daysRemaining >= 0)
    .sort((a, b) => a.daysRemaining - b.daysRemaining)
  const [nextEvent, ...remainingEvents] = futureEvents

  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setShowSkeletons(true), SKELETON_DELAY_MS)
    return () => {
      clearTimeout(timer)
      setShowSkeletons(false)
    }
  }, [loading])

  return (
    <SkeletonTheme baseColor="var(--color-border)" highlightColor="var(--color-background)" duration={1.5}>
      <main className={`flex min-w-0 flex-col gap-6 ${loading && !showSkeletons ? 'home-waiting' : ''} ${animateArrival && data != null ? 'home-arrived' : ''}`}>
        {error && <p role="alert" className="text-sm text-people">{data ? 'No se ha podido actualizar. Mostramos los datos anteriores.' : 'No se ha podido cargar el inicio. Inténtalo de nuevo.'}</p>}
        <HomeHeader user={data?.currentUser} loading={loading} />
        <EventCard event={nextEvent} loading={loading} />
        {!loading && data && !error && !nextEvent && <p className="text-sm text-muted">Todavía no hay próximos eventos. Añade una persona para empezar.</p>}
        <QuickActions />
        <UpcomingEvents events={remainingEvents.slice(0, 3)} loading={loading} />
      </main>
    </SkeletonTheme>
  )
}
