import BackButton from '../BackButton.jsx'

export default function PersonDetail() {
  return (
    <main className="flex flex-col gap-6">
      <BackButton fallbackPath="/people" />
      <h1 className="text-2xl font-semibold tracking-tight">Perfil de la persona</h1>
    </main>
  )
}

