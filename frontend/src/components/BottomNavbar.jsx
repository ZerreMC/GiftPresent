import { NavLink, useLocation } from 'react-router-dom'
import { House, Users, Heart, UserRound } from 'lucide-react'

const items = [
  { path: '/', label: 'Inicio', icon: House, color: 'bg-secondary' },
  { path: '/people', label: 'Personas', icon: Users, color: 'bg-people' },
  { path: '/wishlist', label: 'Mis deseos', icon: Heart, color: 'bg-wishlist' },
  { path: '/profile', label: 'Mi perfil', icon: UserRound, color: 'bg-profile' },
]

export default function BottomNavbar() {
  const { pathname } = useLocation()
  const activeIndex = items.findIndex(({ path }) =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`)
  )

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-[calc(20px+env(safe-area-inset-bottom))] z-50 mx-auto grid h-18 w-[calc(100%-2*var(--spacing-app-gutter))] max-w-[min(390px,calc(var(--spacing-app-max)-2*var(--spacing-app-gutter)))] grid-cols-4 items-center rounded-full bg-background shadow-navbar"
    >
      {/* Un solo indicador se mueve entre las cuatro columnas. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 flex w-1/4 justify-center transition-transform duration-300 ease-in-out motion-reduce:transition-none ${activeIndex === -1 ? 'invisible' : ''}`}
        style={{ transform: `translateX(${Math.max(activeIndex, 0) * 100}%)` }}
      >
        <div
          className={`size-13 rounded-full transition-colors duration-300 ease-in-out motion-reduce:transition-none ${items[activeIndex]?.color ?? ''}`}
        />
      </div>
      {items.map(({ path, label, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/'}
          aria-label={label}
          className="relative z-10 flex h-full items-center justify-center rounded-full focus-visible:-outline-offset-4"
        >
          {({ isActive }) => (
            <Icon
              aria-hidden="true"
              size={24}
              strokeWidth={2}
              className={`transition-[transform,color] duration-300 ease-in-out motion-reduce:transition-none ${isActive ? 'scale-110 text-background' : 'scale-100 text-muted'}`}
            />
          )}
        </NavLink>
      ))}
    </nav>
  )
}
