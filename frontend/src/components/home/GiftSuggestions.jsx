import Skeleton from 'react-loading-skeleton'
import { Gift } from 'lucide-react'

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

export default function GiftSuggestions({ gifts, loading, onViewAll }) {
  if (!loading && !gifts?.length) return null
  const cards = loading ? Array.from({ length: 3 }, (_, id) => ({ id })) : gifts

  return (
    <section data-home-dynamic aria-labelledby="suggestions-title" aria-busy={loading} className="min-w-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-[9px] leading-3 font-semibold tracking-[0.14em] text-muted">PENSADAS PARA TI</p>
          <h2 id="suggestions-title" className="text-lg leading-6 font-semibold tracking-tight">Ideas que encajan</h2>
        </div>
        <button type="button" onClick={onViewAll} className="min-h-11 shrink-0 text-xs font-medium text-secondary active:opacity-60">Ver todas</button>
      </div>
      <div tabIndex={0} role="region" aria-label="Ideas de regalos" className="home-carousel flex snap-x snap-mandatory gap-3 overflow-x-auto">
        {cards.map(gift => (
          <article key={gift.id} className="w-40 shrink-0 snap-start">
            <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-2xl bg-sage text-secondary">
              {loading ? <Skeleton height="100%" containerClassName="absolute inset-0 leading-none" /> : <>
                <Gift size={28} aria-hidden="true" />
                {gift.image && <img src={gift.image} alt={gift.name} className="absolute inset-0 size-full object-cover" onError={e => { e.currentTarget.hidden = true }} />}
              </>}
            </div>
            <div className="pt-2">
              <p className="h-4 truncate text-[11px] leading-4 text-muted">{loading ? <Skeleton width="55%" height={12} /> : `Para ${gift.recipient}`}</p>
              <h3 className="mt-1 h-10 text-sm leading-5 font-medium line-clamp-2">{loading ? <Skeleton count={2} height={14} /> : gift.name}</h3>
              <p className="mt-1 h-5 text-sm leading-5 font-semibold text-secondary">{loading ? <Skeleton width="40%" height={14} /> : euros.format(gift.price)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

