import { useEffect, useRef, useState } from 'react'
import { createPerson, listCatalogs, replacePersonPreferences, updatePerson } from '../../api.js'
import PersonForm from './PersonForm.jsx'

const emptyCatalogs = { interests: [], categories: [], brands: [] }

function hasPreferences({ preferences, interests, categories, brands }) {
  return preferences.budget_min !== null || preferences.budget_max !== null || preferences.additional_notes !== null ||
    interests.length > 0 || categories.length > 0 || brands.length > 0
}

// Guarda la persona y después sus preferencias. Son dos peticiones: si la segunda
// falla, el reintento reutiliza la persona ya creada en lugar de duplicarla.
export default function NewPersonRoute({ userId }) {
  const [catalogs, setCatalogs] = useState(emptyCatalogs)
  const createdId = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    // Sin catálogos el formulario sigue funcionando: esos pasos se pueden omitir.
    listCatalogs({ signal: controller.signal, userId }).then(data => {
      if (!controller.signal.aborted) setCatalogs(data)
    }).catch(() => {})
    return () => controller.abort()
  }, [userId])

  async function save(payload) {
    const options = { userId }
    const person = createdId.current
      ? await updatePerson(createdId.current, payload.person, options)
      : await createPerson(payload.person, options)
    createdId.current = person.id

    if (hasPreferences(payload)) {
      const { preferences, interests, categories, brands } = payload
      await replacePersonPreferences(person.id, { ...preferences, interests, categories, brands }, options)
    }
    return person
  }

  return <PersonForm catalogs={catalogs} onSave={save} />
}
