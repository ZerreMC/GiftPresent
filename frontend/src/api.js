import { supabase } from './supabase.js'

const env = import.meta.env ?? {}
const apiBaseUrl = env.DEV ? '/api' : env.VITE_API_URL?.trim().replace(/\/$/, '') || ''

export class ApiError extends Error {
  constructor(message, status = 0, detail = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function messageForStatus(status, detail, path = '') {
  if (status === 401) return 'Tu sesión ya no es válida. Inicia sesión de nuevo.'
  if (status === 403) return 'No tienes permiso para realizar esta acción.'
  if (status === 404) return path.startsWith('/profiles') ? 'No encontramos el perfil de esta cuenta.' : 'No encontramos lo que buscas.'
  if (status === 409) return 'Los datos cambiaron mientras guardabas. Inténtalo de nuevo.'
  if (status === 422) {
    const message = Array.isArray(detail) ? detail.map(item => item.msg).filter(Boolean).join(' ') : detail
    return typeof message === 'string' && message ? `Revisa los datos: ${message}` : 'El servidor no acepta esos datos. Revísalos e inténtalo de nuevo.'
  }
  if (status === 500 || status === 503) return 'El servicio no está disponible ahora. Inténtalo de nuevo más tarde.'
  return 'No se pudo completar la solicitud. Inténtalo de nuevo.'
}

async function readResponse(response) {
  const body = await response.text()
  if (!body) return null
  try {
    return JSON.parse(body)
  } catch {
    return body
  }
}

function detailFrom(body) {
  return body && typeof body === 'object' && 'detail' in body ? body.detail : body
}

function assertSameUser(session, expectedUserId) {
  if (expectedUserId && session?.user?.id !== expectedUserId) {
    throw new DOMException('La sesión cambió durante la solicitud.', 'AbortError')
  }
  return session
}

function getApiBaseUrl() {
  if (!apiBaseUrl) throw new ApiError('Configura VITE_API_URL en Vercel para conectar con FastAPI en producción.')
  return apiBaseUrl
}

function assertProfile(profile) {
  if (!profile || typeof profile !== 'object' || Array.isArray(profile) ||
      typeof profile.id !== 'string' || typeof profile.display_name !== 'string' ||
      typeof profile.email !== 'string' || !(profile.avatar_url === null || typeof profile.avatar_url === 'string') ||
      typeof profile.created_at !== 'string' || typeof profile.updated_at !== 'string') {
    throw new ApiError('El servidor devolvió un perfil con un formato inesperado.')
  }
  return profile
}

function assertPage(page) {
  if (!page || typeof page !== 'object' || !Array.isArray(page.items) || typeof page.total !== 'number') {
    throw new ApiError('El servidor devolvió un listado con un formato inesperado.')
  }
  return page
}

function assertWithId(item) {
  if (!item || typeof item !== 'object' || typeof item.id !== 'string') {
    throw new ApiError('El servidor devolvió una respuesta con un formato inesperado.')
  }
  return item
}

async function request(path, { method = 'GET', body, signal, expectedUserId, parse = value => value } = {}) {
  if (!supabase) throw new ApiError('Falta configurar la conexión de autenticación.')
  const baseUrl = getApiBaseUrl()
  if (signal?.aborted) throw new DOMException('Solicitud cancelada.', 'AbortError')

  let { data, error } = await supabase.auth.getSession()
  if (error) throw new ApiError('No se pudo comprobar tu sesión. Inténtalo de nuevo.')
  let session = assertSameUser(data.session, expectedUserId)
  if (!session?.access_token) throw new ApiError('Tu sesión ya no es válida. Inicia sesión de nuevo.', 401)

  const send = async (accessToken, tokenUserId) => {
    if (signal?.aborted) throw new DOMException('Solicitud cancelada.', 'AbortError')
    const headers = new Headers({ Authorization: `Bearer ${accessToken}` })
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    let response
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
      })
    } catch (fetchError) {
      if (fetchError?.name === 'AbortError') throw fetchError
      throw new ApiError('No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.')
    }
    const responseBody = await readResponse(response)
    if (signal?.aborted) throw new DOMException('Solicitud cancelada.', 'AbortError')
    const current = await supabase.auth.getSession()
    if (current.error) throw new ApiError('No se pudo comprobar tu sesión. Inténtalo de nuevo.')
    const currentSession = assertSameUser(current.data.session, expectedUserId || tokenUserId)
    if (currentSession?.user?.id !== tokenUserId) throw new DOMException('La sesión cambió durante la solicitud.', 'AbortError')
    return { response, responseBody, currentSession }
  }

  const firstAccessToken = session.access_token
  let result = await send(firstAccessToken, session.user.id)
  if (result.response.status === 401) {
    if (signal?.aborted) throw new DOMException('Solicitud cancelada.', 'AbortError')
    session = result.currentSession
    if (session.access_token === firstAccessToken) {
      const refreshed = await supabase.auth.refreshSession()
      if (refreshed.error || !refreshed.data.session?.access_token) {
        throw new ApiError(messageForStatus(401, detailFrom(result.responseBody), path), 401, detailFrom(result.responseBody))
      }
      session = assertSameUser(refreshed.data.session, expectedUserId || session.user.id)
    } else {
      session = assertSameUser(session, expectedUserId || session.user.id)
    }
    if (signal?.aborted) throw new DOMException('Solicitud cancelada.', 'AbortError')
    result = await send(session.access_token, session.user.id)
  }

  if (!result.response.ok) {
    const detail = detailFrom(result.responseBody)
    throw new ApiError(messageForStatus(result.response.status, detail, path), result.response.status, detail)
  }
  return parse(result.responseBody)
}

export function getMyProfile({ signal, userId } = {}) {
  return request('/profiles/me', { signal, expectedUserId: userId, parse: assertProfile })
}

export function updateMyProfile(changes, { signal, userId } = {}) {
  return request('/profiles/me', { method: 'PATCH', body: changes, signal, expectedUserId: userId, parse: assertProfile })
}

// El backend limita cada página a 100 elementos; se piden todas las páginas.
async function listAll(path, { signal, userId } = {}) {
  const pageSize = 100
  const items = []
  for (let offset = 0; ; offset += pageSize) {
    const page = await request(`${path}?limit=${pageSize}&offset=${offset}`, { signal, expectedUserId: userId, parse: assertPage })
    items.push(...page.items)
    if (page.items.length < pageSize || items.length >= page.total) return items
  }
}

export function listPeople(options) {
  return listAll('/people', options)
}

export function createPerson(person, { signal, userId } = {}) {
  return request('/people', { method: 'POST', body: person, signal, expectedUserId: userId, parse: assertWithId })
}

export function updatePerson(personId, changes, { signal, userId } = {}) {
  return request(`/people/${encodeURIComponent(personId)}`, { method: 'PATCH', body: changes, signal, expectedUserId: userId, parse: assertWithId })
}

export function replacePersonPreferences(personId, preferences, { signal, userId } = {}) {
  return request(`/people/${encodeURIComponent(personId)}/preferences`, { method: 'PUT', body: preferences, signal, expectedUserId: userId, parse: assertWithId })
}

export async function listCatalogs(options) {
  const [interests, categories, brands] = await Promise.all(['/interests', '/categories', '/brands'].map(path => listAll(path, options)))
  return { interests, categories, brands }
}

export function getHealth({ ready = false, signal } = {}) {
  let baseUrl
  try {
    baseUrl = getApiBaseUrl()
  } catch (error) {
    return Promise.reject(error)
  }
  const path = ready ? '/health/ready' : '/health'
  return fetch(`${baseUrl}${path}`, { signal }).then(async response => {
    const body = await readResponse(response)
    if (!response.ok) throw new ApiError(messageForStatus(response.status, detailFrom(body)), response.status, detailFrom(body))
    return body
  }).catch(error => {
    if (error?.name === 'AbortError' || error instanceof ApiError) throw error
    throw new ApiError('No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.')
  })
}
