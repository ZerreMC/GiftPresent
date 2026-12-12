import { useState } from 'react'
import { LogOut, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { updateMyProfile } from '../api.js'
import { supabase } from '../supabase.js'

function initialsFor(name = '') {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toLocaleUpperCase('es')).join('') || '?'
}

export default function Profile({ profile, account, loading, error, userId, onProfileChange, onRetry }) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [actionError, setActionError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')
  const name = profile?.display_name || account?.display_name || ''
  const email = profile?.email || account?.email || ''
  const avatarUrl = profile?.avatar_url || null
  const profileMissing = error?.status === 404

  function startEditing() {
    setDisplayName(name)
    setActionError('')
    setSavedMessage('')
    setEditing(true)
  }

  async function saveName(event) {
    event.preventDefault()
    const value = displayName.trim()
    if (!value || value.length > 100) {
      setActionError('El nombre debe tener entre 1 y 100 caracteres.')
      return
    }
    setSaving(true)
    setActionError('')
    try {
      const updatedProfile = await updateMyProfile({ display_name: value }, { userId })
      onProfileChange(updatedProfile)
      setEditing(false)
      setSavedMessage('Nombre actualizado.')
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function signOut() {
    if (!supabase || signingOut) return
    setSigningOut(true)
    setActionError('')
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      setActionError('No se pudo cerrar la sesión. Inténtalo de nuevo.')
      setSigningOut(false)
      return
    }
    navigate('/auth', { replace: true })
  }

  return <main className="flex min-h-[calc(100dvh-var(--spacing-app-top)-var(--spacing-app-bottom))] flex-col gap-6">
    <header className="flex h-14 items-center"><h1 className="text-2xl font-semibold tracking-tight">Mi perfil</h1></header>
    {loading && <p role="status" className="text-sm text-muted">Cargando perfil…</p>}
    {error && <section role="alert" className="rounded-card border border-border bg-peach p-4">
      <h2 className="text-sm font-semibold text-people">{profileMissing ? 'No encontramos el perfil de esta cuenta' : 'No se pudo cargar el perfil'}</h2>
      <p className="mt-1 text-sm leading-5 text-people">{error.message}</p>
      {!profileMissing && <button type="button" className="mt-3 text-sm font-semibold text-secondary underline-offset-4 hover:underline" onClick={onRetry}>Reintentar</button>}
    </section>}
    <section className="flex items-center gap-4">
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage text-xl font-semibold text-secondary">
        <span aria-hidden="true">{initialsFor(name)}</span>
        {avatarUrl && <img src={avatarUrl} alt="" className="absolute inset-0 size-full object-cover" onError={event => { event.currentTarget.hidden = true }} />}
      </div>
      <div className="min-w-0"><p className="truncate text-lg font-semibold">{name || 'Nombre no disponible'}</p><p className="truncate text-sm text-muted">{email}</p></div>
    </section>
    {!editing ? <button type="button" disabled={profileMissing} onClick={startEditing} className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-button border border-border px-4 text-sm font-semibold text-secondary disabled:cursor-not-allowed disabled:opacity-50"><UserRound size={17} />Editar nombre</button> : <form className="space-y-3" onSubmit={saveName}>
      <div><label className="form-label" htmlFor="profile-display-name">Nombre</label><input id="profile-display-name" className="form-field" autoComplete="name" maxLength={100} required value={displayName} onChange={event => setDisplayName(event.target.value)} /></div>
      {actionError && <p role="alert" className="form-error">{actionError}</p>}
      <div className="flex gap-2"><button type="submit" disabled={saving} className="form-primary flex-1">{saving ? 'Guardando…' : 'Guardar'}</button><button type="button" disabled={saving} onClick={() => setEditing(false)} className="min-h-12 rounded-button px-4 text-sm text-muted">Cancelar</button></div>
    </form>}
    {savedMessage && <p role="status" className="text-sm text-secondary">{savedMessage}</p>}
    {actionError && !editing && <p role="alert" className="form-error">{actionError}</p>}
    <button type="button" disabled={signingOut} onClick={signOut} className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-border text-sm font-semibold text-people disabled:opacity-50"><LogOut size={18} />{signingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}</button>
  </main>
}
