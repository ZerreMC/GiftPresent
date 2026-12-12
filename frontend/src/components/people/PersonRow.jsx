import { Link } from 'react-router-dom'

export default function PersonRow({ person, birthday, relationship }) {
  const fullName = [person.name, person.surname].filter(Boolean).join(' ')
  const initials = `${person.name.trim().slice(0, 1)}${person.surname?.trim().slice(0, 1) ?? ''}`.toLocaleUpperCase('es')
  let badgeColor = 'bg-border/50 text-muted'
  if (birthday?.days === 0) badgeColor = 'bg-secondary text-background'
  else if (birthday?.days <= 7) badgeColor = 'bg-peach text-people'

  return (
    <Link to={`/people/${person.id}`} className="flex min-h-[70px] items-center gap-3 rounded-sm py-3 transition-opacity duration-200 active:opacity-60 motion-reduce:transition-none">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sage text-sm font-semibold text-secondary">{initials}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold" title={fullName}>{fullName}</span>
        <span className="mt-1 block text-xs text-muted">{relationship}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1 text-xs">
        {birthday ? <>
          <time dateTime={person.birthday} className="text-muted">{birthday.date}</time>
          <span className={`rounded-full px-2 py-0.5 font-medium ${badgeColor}`}>{birthday.label}</span>
        </> : <span className="text-muted">Sin fecha</span>}
      </span>
    </Link>
  )
}
