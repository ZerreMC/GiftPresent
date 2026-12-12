import { Route, Routes } from 'react-router-dom'
import BottomNavbar from './components/BottomNavbar.jsx'
import Home from './pages/Home.jsx'
import People from './pages/People.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Profile from './pages/Profile.jsx'
import PersonForm from './components/people/PersonForm.jsx'
import PersonDetail from './components/people/PersonDetail.jsx'
import PersonList from './components/people/PersonList.jsx'
import WishForm from './components/wishlist/WishForm.jsx'
import { useLocation } from 'react-router-dom'

export default function App() {
  const { pathname } = useLocation()
  const hideNavbar = pathname === '/people/new' || pathname.endsWith('/edit')
  return (
    <div className="mx-auto min-h-dvh w-full max-w-app-max overflow-x-clip bg-background px-app-gutter pt-app-top pb-[calc(var(--spacing-app-bottom)+env(safe-area-inset-bottom))]">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/people" element={<People />}>
          <Route index element={<PersonList />} />
          <Route path="new" element={<PersonForm />} />
          <Route path=":id" element={<PersonDetail />} />
        </Route>
        <Route path="/wishlist" element={<Wishlist />}>
          <Route index element={<section><h1>Mis deseos</h1></section>} />
          <Route path="new" element={<WishForm />} />
        </Route>
        <Route path="/profile" element={<Profile />} />
      </Routes>
      {!hideNavbar && <BottomNavbar />}
    </div>
  )
}
