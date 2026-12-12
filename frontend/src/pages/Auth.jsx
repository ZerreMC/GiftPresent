import { useState } from 'react'
import { Eye, EyeOff, Gift } from 'lucide-react'
import { supabase } from '../supabase.js'

function authErrorMessage(error) {
  if (['invalid_credentials', 'invalid_grant'].includes(error?.code)) return 'El correo o la contraseña no son correctos.'
  if (error?.code === 'email_not_confirmed') return 'Confirma tu correo electrónico antes de iniciar sesión.'
  if (error?.code === 'user_already_exists') return 'Ya existe una cuenta con ese correo. Prueba a iniciar sesión.'
  if (error?.status === 429) return 'Se han realizado demasiados intentos. Espera un momento y vuelve a probar.'
  return 'No se pudo completar la solicitud. Comprueba los datos e inténtalo de nuevo.'
}

export default function Auth({ configurationError, initialError = '' }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [confirmationSent, setConfirmationSent] = useState(false)
  const registering = mode === 'signup'

  function changeMode(nextMode) {
    if (pending) return
    setMode(nextMode)
    setErrorMessage('')
    setConfirmationSent(false)
    setPassword('')
    setConfirmation('')
  }

  async function submit(event) {
    event.preventDefault()
    if (pending || configurationError || !supabase) return
    setErrorMessage('')
    if (registering && password !== confirmation) {
      setErrorMessage('Las contraseñas no coinciden.')
      return
    }
    if (registering && !name.trim()) {
      setErrorMessage('Escribe tu nombre.')
      return
    }

    setPending(true)
    try {
      if (registering) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: name.trim() },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        if (!data.session) {
          setPassword('')
          setConfirmation('')
          setConfirmationSent(true)
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      }
    } catch (error) {
      setErrorMessage(authErrorMessage(error))
    } finally {
      setPending(false)
    }
  }

  if (confirmationSent) return <main className="mx-auto flex min-h-[calc(100dvh-var(--spacing-app-top))] w-full max-w-[360px] flex-col justify-center py-8" role="status">
    <div className="mb-6 flex size-14 items-center justify-center rounded-full bg-sage text-secondary"><Gift size={26} /></div>
    <p className="text-xs font-semibold uppercase tracking-wider text-secondary">GiftPresent</p>
    <h1 className="mt-2 text-2xl font-semibold tracking-tight">Confirma tu correo</h1>
    <p className="mt-3 text-sm leading-6 text-muted">Te enviamos un enlace a <strong className="font-medium text-ink">{email.trim()}</strong>. Confirma tu cuenta para poder iniciar sesión.</p>
    <button type="button" className="form-primary mt-7" onClick={() => changeMode('login')}>Volver a iniciar sesión</button>
  </main>

  return <main className="mx-auto flex min-h-[calc(100dvh-var(--spacing-app-top))] w-full max-w-[360px] flex-col justify-center py-8">
    <div className="mb-6 flex size-14 items-center justify-center rounded-full bg-sage text-secondary"><Gift size={26} aria-hidden="true" /></div>
    <p className="text-xs font-semibold uppercase tracking-wider text-secondary">GiftPresent</p>
    <div key={mode} className="mt-2 animate-[home-reveal_200ms_ease-out] motion-reduce:animate-none">
      <h1 className="text-2xl font-semibold tracking-tight">{registering ? 'Crear una cuenta' : 'Iniciar sesión'}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{registering ? 'Guarda fechas y preferencias para preparar cada regalo.' : 'Entra para ver y organizar tus regalos.'}</p>
      {configurationError && <p role="alert" className="mt-5 rounded-input border border-border bg-peach p-3 text-sm leading-5 text-people">{configurationError}</p>}
      {initialError && <p role="alert" className="mt-5 text-sm leading-5 text-people">{initialError}</p>}
      {errorMessage && <p role="alert" className="mt-5 text-sm leading-5 text-people">{errorMessage}</p>}
      <form className="mt-6 space-y-4" onSubmit={submit}>
        {registering && <div><label className="form-label" htmlFor="auth-name">Nombre</label><input id="auth-name" className="form-field" autoComplete="name" maxLength={100} required value={name} onChange={event => setName(event.target.value)} /></div>}
        <div><label className="form-label" htmlFor="auth-email">Correo electrónico</label><input id="auth-email" className="form-field" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /></div>
        <div>
          <label className="form-label" htmlFor="auth-password">Contraseña</label>
          <div className="relative"><input id="auth-password" className="form-field !pr-12" type={showPassword ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'} required value={password} onChange={event => setPassword(event.target.value)} /><button type="button" className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-full text-muted" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        </div>
        {registering && <div><label className="form-label" htmlFor="auth-confirmation">Confirmar contraseña</label><input id="auth-confirmation" className="form-field" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={confirmation} onChange={event => setConfirmation(event.target.value)} /></div>}
        <button type="submit" className="form-primary !mt-6" disabled={pending || Boolean(configurationError)}>{pending ? 'Un momento…' : registering ? 'Crear cuenta' : 'Iniciar sesión'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">{registering ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}{' '}<button type="button" disabled={pending} className="font-semibold text-secondary underline-offset-4 hover:underline disabled:opacity-50" onClick={() => changeMode(registering ? 'login' : 'signup')}>{registering ? 'Ya tengo una cuenta' : 'Crear una cuenta'}</button></p>
    </div>
  </main>
}
