import Skeleton from 'react-loading-skeleton'
import { Gift } from 'lucide-react'

export default function PendingGifts({ count, loading }) {
  if (!loading && !count) return null
  return (
    <section data-home-dynamic aria-busy={loading} aria-label="Regalos pendientes" className="flex h-22 items-center justify-between gap-3 rounded-[20px] bg-secondary px-5 text-background">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-background/75">PENDIENTES</p>
        <p className="mt-1 text-sm leading-5 font-medium">{loading ? <Skeleton width="85%" height={20} /> : <span>{count} {count === 1 ? 'regalo por comprar' : 'regalos por comprar'}</span>}</p>
      </div>
      <Gift size={28} className="shrink-0" aria-hidden="true" />
    </section>
  )
}

