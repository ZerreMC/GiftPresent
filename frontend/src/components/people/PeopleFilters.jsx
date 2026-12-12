import { useLayoutEffect, useRef } from 'react'

export default function PeopleFilters({ relationships, value, onChange }) {
  const scroller = useRef(null)
  const track = useRef(null)
  const indicator = useRef(null)
  const buttons = useRef(new Map())
  const initialized = useRef(false)

  useLayoutEffect(() => {
    const active = buttons.current.get(value)
    const background = indicator.current
    const viewport = scroller.current
    function measure() {
      background.style.width = `${active.offsetWidth}px`
      background.style.transform = `translateX(${active.offsetLeft}px)`
      background.style.opacity = '1'
      // Solo desplazar este contenedor, sin mover verticalmente la página.
      const left = active.offsetLeft
      const right = left + active.offsetWidth
      if (left < viewport.scrollLeft) viewport.scrollLeft = left
      else if (right > viewport.scrollLeft + viewport.clientWidth) {
        viewport.scrollLeft = right - viewport.clientWidth
      }
    }
    measure()
    // Establecer la geometría inicial antes de habilitar transiciones.
    let frame
    if (!initialized.current) {
      frame = requestAnimationFrame(() => {
        background.dataset.ready = 'true'
        initialized.current = true
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(track.current)
    for (const button of buttons.current.values()) observer.observe(button)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [value])

  return (
    <div ref={scroller} className="min-w-0 overflow-x-auto py-1 [scrollbar-width:thin]">
      <div ref={track} role="group" aria-label="Filtrar por relación" className="relative flex w-max gap-2">
        <span ref={indicator} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-secondary opacity-0 data-[ready=true]:transition-[transform,width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" />
        {Object.entries({ '': 'Todos', ...relationships }).map(([key, label]) => (
          <button key={key} ref={node => { if (node) buttons.current.set(key, node); else buttons.current.delete(key) }} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={`relative min-h-10 shrink-0 rounded-full border px-4 text-xs font-medium transition-[color,border-color,transform] duration-200 ease-in-out active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none ${value === key ? 'border-transparent text-background' : 'border-border text-muted'}`}>{label}</button>
        ))}
      </div>
    </div>
  )
}
