import { useEffect, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { getMyProfile } from './api.js'
import { supabase, supabaseConfigError } from './supabase.js'
import Auth from './pages/Auth.jsx'
import Home from './pages/Home.jsx'
import People from './pages/People.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Profile from './pages/Profile.jsx'
import NewPersonRoute from './components/people/NewPersonRoute.jsx'
import PersonDetail from './components/people/PersonDetail.jsx'
import PeopleListRoute from './components/people/PeopleListRoute.jsx'
import WishForm from './components/wishlist/WishForm.jsx'
import BottomNavbar from './components/BottomNavbar.jsx'

const shellClass = 'mx-auto min-h-dvh w-full max-w-app-max overflow-x-clip bg-background px-app-gutter pt-app-top pb-[calc(var(--spacing-app-bottom)+env(safe-area-inset-bottom))]'

function safeProfile(session) {
  const user = session?.user
  if (!user) return null
  return {
    id: user.id,
    display_name: user.user_metadata?.display_name || user.email?.split('@')[0] || '',
    email: user.email || '',
    avatar_url: user.user_metadata?.avatar_url || null,
  }
}

function AuthenticatedApp({ session, profileState, onProfileChange, onRetryProfile }) {
  const { pathname } = useLocation()
  const hideNavbar = pathname === '/people/new' || pathname.endsWith('/edit')
  const profile = profileState?.userId === session.user.id ? profileState.data : null
  const account = safeProfile(session)

  return <div key={session.user.id}>
    <Routes>
      <Route path="/" element={<Home profile={profile} account={account} loading={profileState?.loading ?? true} error={profileState?.error ?? null} onRetry={onRetryProfile} />} />
      <Route path="/people" element={<People />}>
        <Route index element={<PeopleListRoute userId={session.user.id} />} />
        <Route path="new" element={<NewPersonRoute userId={session.user.id} />} />
        <Route path=":id" element={<PersonDetail />} />
      </Route>
      <Route path="/wishlist" element={<Wishlist />}>
        <Route index element={<section className="flex min-h-[calc(100dvh-var(--spacing-app-top)-var(--spacing-app-bottom))] flex-col justify-center"><h1 className="text-2xl font-semibold tracking-tight">Mis deseos</h1><p className="mt-3 text-sm leading-6 text-muted">La conexión de deseos todavía no está integrada. Esta pantalla no representa una lista vacía.</p></section>} />
        <Route path="new" element={<WishForm />} />
      </Route>
      <Route path="/profile" element={<Profile profile={profile} account={account} loading={profileState?.loading ?? true} error={profileState?.error ?? null} userId={session.user.id} onProfileChange={onProfileChange} onRetry={onRetryProfile} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    {!hideNavbar && <BottomNavbar />}
  </div>
}

export default function App() {
  const [authState, setAuthState] = useState(() => ({ session: null, loading: Boolean(supabase) }))
  const [profileState, setProfileState] = useState(null)
  const [profileRetry, setProfileRetry] = useState(0)
  const [sessionError, setSessionError] = useState('')
  const activeUserId = useRef(null)

  useEffect(() => {
    if (!supabase) {
      return undefined
    }

    let active = true
    let authEvents = 0
    function applySession(session) {
      if (!active) return
      const userId = session?.user?.id ?? null
      if (activeUserId.current !== userId) {
        activeUserId.current = userId
        setProfileState(userId ? { userId, data: null, loading: true, error: null } : null)
      }
      setSessionError('')
      setAuthState({ session: session ?? null, loading: false })
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEvents += 1
      applySession(session)
    })
    const eventCountAtRead = authEvents
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authEvents !== eventCountAtRead) return
      if (error) {
        applySession(null)
        setSessionError('No se pudo restaurar la sesión. Puedes volver a intentarlo iniciando sesión.')
      } else {
        applySession(data.session)
      }
    }).catch(() => {
      if (!active || authEvents !== eventCountAtRead) return
      applySession(null)
      setSessionError('No se pudo restaurar la sesión. Puedes volver a intentarlo iniciando sesión.')
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const userId = authState.session?.user?.id
  useEffect(() => {
    if (!userId) return undefined
    const controller = new AbortController()
    getMyProfile({ signal: controller.signal, userId }).then(data => {
      if (controller.signal.aborted || activeUserId.current !== userId) return
      setProfileState({ userId, data, loading: false, error: null })
    }).catch(error => {
      if (controller.signal.aborted || activeUserId.current !== userId || error?.name === 'AbortError') return
      setProfileState(current => current?.userId === userId ? { ...current, loading: false, error } : current)
    })
    return () => controller.abort()
  }, [userId, profileRetry])

  function retryProfile() {
    if (!userId) return
    setProfileState(current => current?.userId === userId ? { ...current, loading: true, error: null } : current)
    setProfileRetry(current => current + 1)
  }

  function updateProfile(data) {
    if (!userId) return
    setProfileState({ userId, data, loading: false, error: null })
  }

  if (authState.loading) return <main className={`${shellClass} grid place-items-center`} aria-busy="true"><div role="status" className="flex items-center gap-2 text-sm text-muted"><LoaderCircle size={18} className="animate-spin" />Comprobando sesión…</div></main>

  return <div className={shellClass}>
    <Routes>
      <Route path="/auth" element={authState.session ? <Navigate to="/" replace /> : <Auth configurationError={supabaseConfigError} initialError={sessionError} />} />
      <Route path="/*" element={authState.session ? <AuthenticatedApp key={userId} session={authState.session} profileState={profileState} onProfileChange={updateProfile} onRetryProfile={retryProfile} /> : <Navigate to="/auth" replace />} />
    </Routes>
  </div>
}
