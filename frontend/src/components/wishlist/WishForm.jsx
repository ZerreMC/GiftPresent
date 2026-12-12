import BackButton from '../BackButton.jsx'

export default function WishForm() {
  return (
    <main className="flex flex-col gap-6">
      <BackButton fallbackPath="/wishlist" />
      <h1 className="text-2xl font-semibold tracking-tight">Guardar deseo</h1>
    </main>
  )
}

