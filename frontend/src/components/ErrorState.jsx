import { RefreshCw, WifiOff } from 'lucide-react'

export default function ErrorState({
  title = 'No pudimos cargar los datos',
  message = 'Comprueba tu conexión e inténtalo de nuevo',
  onRetry,
}) {
  return (
    <section role="alert" className="flex flex-1 animate-[home-reveal_200ms_ease-out] flex-col items-center justify-center py-6 text-center motion-reduce:animate-none">
      <span className="mb-6 flex size-20 items-center justify-center rounded-full bg-peach text-people"><WifiOff size={32} aria-hidden="true" /></span>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-3 max-w-72 text-sm leading-6 text-muted">{message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-secondary px-5 py-3 text-sm font-semibold text-background active:opacity-75"><RefreshCw size={18} aria-hidden="true" />Reintentar</button>}
    </section>
  )
}
