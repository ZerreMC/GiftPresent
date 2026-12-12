import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

const options = [
  { value: 'birthday', label: 'Próximos cumpleaños' },
  { value: 'name', label: 'Nombre A-Z' },
  { value: 'recent', label: 'Añadidos recientemente' },
]

export default function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const container = useRef(null)
  const trigger = useRef(null)
  const items = useRef([])
  const menuId = useId()
  const selectedIndex = options.findIndex(option => option.value === value)

  useEffect(() => {
    if (!open) return
    function outside(event) {
      if (!container.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  useEffect(() => {
    if (open) items.current[selectedIndex]?.focus()
  }, [open, selectedIndex])

  function close() {
    setOpen(false)
    trigger.current.focus()
  }

  function handleKeyDown(event) {
    if (event.key === 'Tab' && open) {
      // Devolver el foco al disparador permite salir del menú en orden natural.
      close()
      return
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    if (!open) {
      setOpen(true)
      return
    }
    const current = items.current.indexOf(document.activeElement)
    let next = current
    if (event.key === 'ArrowDown') next = (current + 1) % options.length
    if (event.key === 'ArrowUp') next = (current - 1 + options.length) % options.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = options.length - 1
    items.current[next].focus()
  }

  return (
    <div ref={container} className="relative min-w-0" onKeyDown={handleKeyDown} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <button ref={trigger} id={`${menuId}-trigger`} type="button" aria-label={`Ordenar personas: ${options[selectedIndex].label}`} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)} className="flex min-h-11 max-w-full items-center gap-1 text-left text-xs font-medium text-secondary">
        <span className="truncate">{options[selectedIndex].label}</span>
        <ChevronDown size={14} aria-hidden="true" className={`shrink-0 transition-transform duration-200 ease-in-out motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
      </button>
      {/* Conservado en el DOM: la visibilidad se retrasa hasta terminar el cierre. */}
      <div id={menuId} role="menu" aria-labelledby={`${menuId}-trigger`} aria-hidden={!open} inert={!open} className={`people-sort-menu absolute top-full left-0 z-20 mt-1 w-60 max-w-[calc(100vw-40px)] origin-top-left rounded-[14px] border border-border bg-background p-1 shadow-[0_6px_18px_rgb(41_39_34/10%)] ${open ? 'people-sort-open' : ''}`}>
        {options.map((option, index) => (
          <button key={option.value} ref={node => { items.current[index] = node }} role="menuitemradio" aria-checked={value === option.value} tabIndex={open && index === selectedIndex ? 0 : -1} type="button" onClick={() => {
            onChange(option.value)
            close()
          }} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-[10px] px-3 text-left text-xs transition-[color,background-color] duration-200 hover:bg-sage/60 focus-visible:bg-sage/60 focus-visible:-outline-offset-2 motion-reduce:transition-none ${value === option.value ? 'bg-sage text-secondary' : 'text-ink'}`}>
            {option.label}
            <Check size={16} aria-hidden="true" className={`shrink-0 ${value === option.value ? '' : 'invisible'}`} />
          </button>
        ))}
      </div>
    </div>
  )
}
