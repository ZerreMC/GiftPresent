import { Plus, Heart } from 'lucide-react'

import { Link } from 'react-router-dom'

export default function QuickActions() {
  return (
    <section aria-label="Acciones rápidas" className="grid grid-cols-2 gap-3">
      <Link to="/people/new" className="flex h-19 items-center gap-2 rounded-[18px] bg-sage px-2 text-left text-secondary transition-opacity duration-200 ease-out active:opacity-75 motion-reduce:transition-none">
        <Plus size={20} className="shrink-0" aria-hidden="true" />
        <span>
          <span className="block text-xs font-semibold">Añadir persona</span>
          <span className="mt-1 block text-[10px]">Amplía tu círculo</span>
        </span>
      </Link>
      <Link to="/wishlist/new" className="flex h-19 items-center gap-2 rounded-[18px] bg-peach px-2 text-left text-people transition-opacity duration-200 ease-out active:opacity-75 motion-reduce:transition-none">
        <Heart size={20} className="shrink-0" aria-hidden="true" />
        <span>
          <span className="block text-xs font-semibold">Guardar deseo</span>
          <span className="mt-1 block text-[10px]">Para tu lista</span>
        </span>
      </Link>
    </section>
  )
}

