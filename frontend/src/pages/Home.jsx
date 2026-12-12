import { useEffect, useState } from 'react'
import { SkeletonTheme } from 'react-loading-skeleton'
import HomeHeader from '../components/home/HomeHeader.jsx'
import EventCard from '../components/home/EventCard.jsx'
import QuickActions from '../components/home/QuickActions.jsx'
import GiftSuggestions from '../components/home/GiftSuggestions.jsx'
import PendingGifts from '../components/home/PendingGifts.jsx'
import { currentUser, nextEvent, suggestedGifts, pendingGifts } from '../mocks/home.js'

const mockData = { currentUser, nextEvent, suggestedGifts, pendingGifts }
const SKELETON_DELAY_MS = 200

// Al conectar la API, conservar data durante la actualización en segundo plano.
// null significa que todavía no hay una respuesta; los arrays vacíos son datos válidos.
export default function Home({ data = mockData, pending = false, error = null, onAddPerson, onSaveWish, onViewSuggestions }) {
  const loading = pending && data == null && !error
  const [showSkeletons, setShowSkeletons] = useState(false)
  const [animateArrival] = useState(data == null)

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
        <EventCard event={data?.nextEvent} loading={loading} />
        <QuickActions onAddPerson={onAddPerson} onSaveWish={onSaveWish} />
        <GiftSuggestions gifts={data?.suggestedGifts} loading={loading} onViewAll={onViewSuggestions} />
        <PendingGifts count={data?.pendingGifts?.length ?? 0} loading={loading} />
      </main>
    </SkeletonTheme>
  )
}
