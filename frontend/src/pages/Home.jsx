import { SkeletonTheme } from 'react-loading-skeleton'
import HomeHeader from '../components/home/HomeHeader.jsx'
import QuickActions from '../components/home/QuickActions.jsx'
import ErrorState from '../components/ErrorState.jsx'

export default function Home({ profile, account, loading = false, error = null, onRetry }) {
  return (
    <SkeletonTheme baseColor="var(--color-border)" highlightColor="var(--color-background)" duration={1.5}>
      <main className="flex min-w-0 flex-col gap-6">
        <HomeHeader user={profile} account={account} loading={loading} />
        {error && <ErrorState
          title={error.status === 404 ? 'Aún no existe tu perfil' : 'No pudimos cargar tu perfil'}
          message={error.status === 404 ? 'Tu cuenta no tiene un perfil disponible en el servidor.' : error.message}
          onRetry={onRetry}
        />}
        {!error && <>
          <QuickActions />
          <p className="text-sm leading-6 text-muted">Los próximos eventos aparecerán cuando esté disponible la integración de personas y eventos.</p>
        </>}
        {error && <QuickActions />}
      </main>
    </SkeletonTheme>
  )
}
