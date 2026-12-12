import { useEffect, useState } from 'react'
import { listPeople } from '../../api.js'
import PersonList from './PersonList.jsx'

// Carga las personas del usuario y conserva los datos previos si un reintento falla.
export default function PeopleListRoute({ userId }) {
  const [state, setState] = useState({ people: null, pending: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    listPeople({ signal: controller.signal, userId }).then(people => {
      if (!controller.signal.aborted) setState({ people, pending: false, error: null })
    }).catch(error => {
      if (controller.signal.aborted || error?.name === 'AbortError') return
      setState(current => ({ ...current, pending: false, error }))
    })
    return () => controller.abort()
  }, [userId, attempt])

  function retry() {
    setState(current => ({ ...current, pending: true, error: null }))
    setAttempt(current => current + 1)
  }

  return <PersonList people={state.people} pending={state.pending} error={state.error} onRetry={retry} />
}
