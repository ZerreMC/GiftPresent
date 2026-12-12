import { Route, Routes } from 'react-router-dom'
import BottomNavbar from './components/BottomNavbar.jsx'
import Home from './pages/Home.jsx'
import People from './pages/People.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Profile from './pages/Profile.jsx'

export default function App() {
  return (
    <div className="min-h-dvh pb-[calc(112px+env(safe-area-inset-bottom))]">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/people" element={<People />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
      <BottomNavbar />
    </div>
  )
}
