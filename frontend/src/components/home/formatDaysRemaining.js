export function formatDaysRemaining(days) {
  if (days === 0) return 'Hoy'
  return `En ${days} ${days === 1 ? 'día' : 'días'}`
}
