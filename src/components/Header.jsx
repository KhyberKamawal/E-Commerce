import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../store/authSlice'
import axios from 'axios'

const Header = () => {
  const { userInfo } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [cartCount, setCartCount] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Shrink header on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Fetch cart count whenever user is logged in or route changes
  useEffect(() => {
    if (!userInfo) { setCartCount(0); return }
    const fetchCartCount = async () => {
      try {
        const { data } = await axios.get('/api/cart', {
          headers: { Authorization: `Bearer ${userInfo.token}` },
        })
        const count = data.data?.products?.reduce((sum, item) => sum + item.quantity, 0) || 0
        setCartCount(count)
      } catch {
        setCartCount(0)
      }
    }
    fetchCartCount()
  }, [userInfo, location.pathname])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  const navLinkClass = (path) =>
    `relative text-xs font-semibold tracking-widest uppercase transition-colors duration-150 ${isActive(path)
      ? 'text-stone-900'
      : 'text-stone-500 hover:text-stone-900'
    }`

  return (
    <header
      className={`sticky top-0 z-40 bg-stone-50/95 backdrop-blur-md border-b transition-all duration-300 ${scrolled ? 'border-stone-200 shadow-sm py-0' : 'border-transparent py-0'
        }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
          <div
            className="w-7 h-7 bg-stone-900 rounded flex items-center justify-center"
          >
            <span className="text-white text-xs font-black tracking-tighter">E</span>
          </div>
          <span
            className="text-stone-900 text-sm font-black tracking-[0.12em] uppercase group-hover:text-stone-600 transition-colors"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
          >
            Elegant
          </span>
        </Link>

        {/* ── Desktop Nav ── */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className={navLinkClass('/')}>
            Home
          </Link>

          {userInfo && (
            <>
              <Link to="/cart" className={`${navLinkClass('/cart')} flex items-center gap-2`}>
                Cart
                {cartCount > 0 && (
                  <span className="bg-stone-900 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className={navLinkClass('/profile')}>
                Profile
              </Link>
              <Link to="/orders" className={navLinkClass('/orders')}>
                Orders
              </Link>
              {userInfo.user?.role === 'admin' && (
                <Link to="/admin" className={navLinkClass('/admin')}>
                  Admin
                </Link>
              )}
            </>
          )}
        </nav>

        {/* ── Desktop Right Actions ── */}
        <div className="hidden md:flex items-center gap-3">
          {userInfo ? (
            <>
              {/* Avatar */}
              <div className="w-8 h-8 bg-stone-200 rounded-full flex items-center justify-center text-stone-700 text-xs font-black uppercase border border-stone-300">
                {userInfo.user?.name?.charAt(0) || 'U'}
              </div>
              <span className="text-stone-500 text-xs font-medium hidden lg:block">
                {userInfo.user?.name?.split(' ')[0]}
              </span>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold tracking-widest uppercase text-stone-400 hover:text-stone-900 transition-colors border-l border-stone-200 pl-3 ml-1"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-semibold tracking-widest uppercase text-stone-500 hover:text-stone-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-stone-900 text-white text-xs font-bold tracking-widest uppercase px-5 py-2.5 rounded-full hover:bg-stone-700 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* ── Mobile: cart + hamburger ── */}
        <div className="md:hidden flex items-center gap-3">
          {userInfo && (
            <Link to="/cart" className="relative p-1">
              <svg className="w-5 h-5 text-stone-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 5h14M10 19a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-stone-900 text-white text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1 text-stone-700 hover:text-stone-900 transition-colors"
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ── Mobile Menu ── */}
      {menuOpen && (
        <div className="md:hidden bg-stone-50 border-t border-stone-100 px-6 py-5 space-y-1">
          <MobileLink to="/" label="Home" isActive={isActive('/')} onClick={() => setMenuOpen(false)} />

          {userInfo && (
            <>
              <MobileLink to="/cart" label={`Cart${cartCount > 0 ? ` (${cartCount})` : ''}`} isActive={isActive('/cart')} onClick={() => setMenuOpen(false)} />
              <MobileLink to="/profile" label="Profile" isActive={isActive('/profile')} onClick={() => setMenuOpen(false)} />
              <MobileLink to="/orders" label="Orders" isActive={isActive('/orders')} onClick={() => setMenuOpen(false)} />
              {userInfo.user?.role === 'admin' && (
                <MobileLink to="/admin" label="Admin" isActive={isActive('/admin')} onClick={() => setMenuOpen(false)} />
              )}
              <div className="pt-3 mt-3 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 bg-stone-200 rounded-full flex items-center justify-center text-stone-700 text-xs font-black uppercase">
                      {userInfo.user?.name?.charAt(0) || 'U'}
                    </div>
                    <span className="text-stone-600 text-sm font-medium">{userInfo.user?.name || 'Account'}</span>
                  </div>
                  <button
                    onClick={() => { handleLogout(); setMenuOpen(false) }}
                    className="text-xs font-semibold tracking-widest uppercase text-stone-400 hover:text-red-500 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}

          {!userInfo && (
            <div className="pt-3 flex flex-col gap-2 border-t border-stone-100 mt-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="text-center text-xs font-semibold tracking-widest uppercase py-2.5 rounded-full border border-stone-300 text-stone-700 hover:border-stone-900 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="text-center text-xs font-bold tracking-widest uppercase py-2.5 rounded-full bg-stone-900 text-white hover:bg-stone-700 transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

/* ── Small helper for mobile nav links ── */
const MobileLink = ({ to, label, isActive, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`block py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors ${isActive ? 'text-stone-900' : 'text-stone-500 hover:text-stone-900'
      }`}
  >
    {label}
  </Link>
)

export default Header