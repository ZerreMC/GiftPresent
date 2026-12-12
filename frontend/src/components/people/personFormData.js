// Modelo en memoria, no contrato HTTP. api.js adaptará estos grupos al contrato real.
export const relationshipOptions = {
  FRIENDS: 'Amistad', RELATIONSHIP: 'Pareja', FAMILY: 'Familiar', ACQUAINTANCE: 'Conocido',
}
export const relationshipKey = value => value === 'FRIEND' ? 'FRIENDS' : value

export function localToday() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function createPersonDraft(initial = {}) {
  const person = initial.person ?? {}
  const preferences = initial.preferences ?? {}
  return {
    person: Object.fromEntries(['name', 'surname', 'nickname', 'relationship', 'birthday', 'description', 'clothing_size', 'shoe_size', 'ring_size', 'height_cm', 'weight_kg'].map(key => [key, key === 'relationship' ? relationshipKey(String(person[key] ?? '')) : String(person[key] ?? '')])),
    preferences: Object.fromEntries(['budget_min', 'budget_max', 'additional_notes'].map(key => [key, String(preferences[key] ?? '')])),
    interests: (initial.interests ?? []).map(item => ({ ...item, notes: item.notes ?? '' })),
    categories: (initial.categories ?? []).map(item => ({ ...item })),
    brands: (initial.brands ?? []).map(item => ({ ...item })),
  }
}

export function validatePersonDraft(data, step) {
  const errors = {}
  const p = data.person
  if (step === 1 || step == null) {
    if (!p.name.trim()) errors.name = 'Escribe su nombre.'
    for (const key of ['name', 'surname', 'nickname']) {
      if ([...p[key]].length > 100) errors[key] = 'Utiliza como máximo 100 caracteres.'
    }
    if (!Object.hasOwn(relationshipOptions, relationshipKey(p.relationship))) errors.relationship = 'Selecciona una relación.'
    if (p.birthday) {
      const date = new Date(`${p.birthday}T12:00:00Z`)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(p.birthday) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== p.birthday) errors.birthday = 'Introduce una fecha válida.'
      else if (p.birthday > localToday()) errors.birthday = 'El cumpleaños no puede ser posterior a hoy.'
    }
  }
  function number(key, raw, max, decimals, positive) {
    if (raw === '') return
    const pattern = decimals === 0 ? /^\d+$/ : new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`)
    const value = Number(raw)
    if (!pattern.test(raw) || !Number.isFinite(value) || value > max || (positive ? value <= 0 : value < 0)) {
      errors[key] = `Introduce ${positive ? 'un valor positivo' : 'un valor desde 0'} hasta ${max.toLocaleString('es-ES')}${decimals ? `, con hasta ${decimals} decimales` : ', sin decimales'}.`
    }
  }
  if (step === 3 || step == null) {
    const { budget_min, budget_max } = data.preferences
    number('budget_min', budget_min, 99999999.99, 2, false)
    number('budget_max', budget_max, 99999999.99, 2, false)
    if (budget_min !== '' && budget_max !== '' && Number(budget_min) > Number(budget_max)) errors.budget_max = 'El máximo debe ser igual o mayor que el mínimo.'
  }
  if (step === 4 || step == null) {
    number('height_cm', p.height_cm, 32767, 0, true)
    number('weight_kg', p.weight_kg, 9999.99, 2, true)
    number('shoe_size', p.shoe_size, 999.9, 1, true)
    for (const key of ['clothing_size', 'ring_size']) {
      if ([...p[key]].length > 20) errors[key] = 'Utiliza como máximo 20 caracteres.'
    }
  }
  return errors
}

export function preparePersonSave(data) {
  const optional = value => value.trim() || null
  const numeric = value => value === '' ? null : Number(value)
  const person = Object.fromEntries(Object.entries(data.person).map(([key, value]) => [key, optional(value)]))
  person.relationship = relationshipKey(person.relationship)
  for (const key of ['height_cm', 'weight_kg', 'shoe_size']) person[key] = numeric(data.person[key])
  return {
    person,
    preferences: { budget_min: numeric(data.preferences.budget_min), budget_max: numeric(data.preferences.budget_max), currency: 'EUR', additional_notes: optional(data.preferences.additional_notes) },
    interests: data.interests.map(({ interest_id, relevance, notes }) => ({ interest_id, relevance, notes: optional(notes) })),
    categories: data.categories.map(({ category_id, preference_type, weight }) => ({ category_id, preference_type, weight })),
    brands: data.brands.map(({ brand_id, preference_type }) => ({ brand_id, preference_type })),
  }
}
