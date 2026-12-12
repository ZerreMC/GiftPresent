const birthdayFormat = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric', month: 'short', timeZone: 'UTC',
})

export function getBirthday(birthday, today = new Date()) {
  if (!birthday || !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return null
  const [year, month, day] = birthday.split('-').map(Number)
  const original = new Date(`${birthday}T12:00:00Z`)
  if (Number.isNaN(original.getTime()) || original.getUTCFullYear() !== year ||
    original.getUTCMonth() !== month - 1 || original.getUTCDate() !== day) return null

  const currentYear = today.getFullYear()
  const todayDay = Date.UTC(currentYear, today.getMonth(), today.getDate())
  function occurrence(year) {
    // El 29 de febrero se celebra el 28 en años no bisiestos.
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
    return Date.UTC(year, month - 1, Math.min(day, lastDay))
  }
  let next = occurrence(currentYear)
  if (next < todayDay) next = occurrence(currentYear + 1)
  // Días naturales, igual que Home: sin diferencias por horario de verano.
  const days = Math.round((next - todayDay) / 86400000)
  let label = `${days} días`
  if (days === 0) label = 'Hoy'
  else if (days === 1) label = 'Mañana'
  else if (days <= 7) label = `En ${days} días`
  return { days, label, date: birthdayFormat.format(original) }
}
