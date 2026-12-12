import BackButton from '../BackButton.jsx'

export default function PersonForm() {
  return (
    <main className="flex flex-col gap-6">
      <BackButton fallbackPath="/people" />
      <h1 className="text-2xl font-semibold tracking-tight">Añadir persona</h1>
    </main>
  )
}

