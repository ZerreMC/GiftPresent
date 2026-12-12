import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function BackButton({ fallbackPath }) {
  const navigate = useNavigate()
  const location = useLocation()

  function goBack() {
    if (location.key === 'default') {
      navigate(fallbackPath, { replace: true })
      return
    }
    navigate(-1)
  }

  return (
    <button type="button" onClick={goBack} className="flex min-h-11 items-center gap-2 self-start text-sm text-secondary">
      <ArrowLeft size={20} aria-hidden="true" /> Volver
    </button>
  )
}
