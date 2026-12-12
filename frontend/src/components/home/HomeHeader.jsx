import Skeleton from 'react-loading-skeleton'
import { Link } from 'react-router-dom'

export default function HomeHeader({ user, loading }) {
  const date = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <header data-home-dynamic className="flex h-14 items-center justify-between gap-3" aria-busy={loading}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs capitalize text-muted">{date}</p>
        <h1 className="mt-1 truncate text-2xl leading-7 font-semibold tracking-tight">
          {loading ? <Skeleton width="75%" height={26} /> : <span>{user?.name ? `Hola, ${user.name}` : 'Hola'}</span>}
        </h1>
      </div>
      <Link to="/profile" aria-label="Ir a mi perfil" className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage text-secondary">
        {loading ? <Skeleton circle width={48} height={48} containerClassName="leading-none" /> : <>
          <span aria-hidden="true">{user?.initials || '?'}</span>
          {user?.avatar && <img src={user.avatar} alt="" className="absolute inset-0 size-full object-cover" onError={e => { e.currentTarget.hidden = true }} />}
        </>}
      </Link>
    </header>
  )
}

