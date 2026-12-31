
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  Menu,
  X,
  Languages,
  LogIn,
  UserPlus,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import InstallAppButton from './InstallAppButton'

const navItems = [
  { key: 'home', to: '/home' },
  { key: 'services', to: '/services' },
  { key: 'chat', to: '/chat' },
  { key: 'status', to: '/status' },
  { key: 'ai', to: '/impanolink-ai', external: true },
  { key: 'about', to: '/about' },
  { key: 'contact', to: '/contact' },
]

const navLabels = {
  home: 'navbar.home',
  services: 'navbar.services',
  chat: 'Group Chat',
  status: 'Status',
  ai: 'ImpanoLink AI',
  about: 'navbar.about',
  contact: 'navbar.contact',
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { t, i18n } = useTranslation()

  const currentLanguage = i18n.resolvedLanguage || i18n.language
  const isKinyarwanda = currentLanguage.startsWith('rw')

  const toggleLanguage = () => {
    const nextLanguage = isKinyarwanda ? 'en' : 'rw'
    i18n.changeLanguage(nextLanguage)
    localStorage.setItem('impanolink_language', nextLanguage)
  }

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap px-3 py-3 text-sm font-medium transition ${
      isActive
        ? 'text-orange-400'
        : 'text-gray-300 hover:text-orange-400'
    }`

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="relative z-50 w-full bg-[#111111] text-white">

      {/* TOP HEADER */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          {/* LOGO */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2"
          >
            <img
              src="/favicon.svg"
              alt=""
              className="h-10 w-10 rounded-xl"
            />

            <span className="text-2xl font-extrabold tracking-tight text-white">
              Impano<span className="text-[#00b85a]">Link</span>
            </span>
          </Link>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-4 md:flex">

            <InstallAppButton />

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:text-[#FF763E]"
            >
              <Languages size={18} />
              {isKinyarwanda ? 'RW' : 'EN'}
            </button>

            <Link
              to="/login"
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:text-[#FF763E]"
            >
              <LogIn size={17} />
              Login
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-2 rounded-xl bg-[#FF763E] px-5 py-3 text-sm font-bold text-[#111111] transition hover:bg-orange-300"
            >
              <UserPlus size={17} />
              Join Now
            </Link>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-white/15 p-2 text-white transition hover:border-[#FF763E] md:hidden"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* DESKTOP NAVIGATION */}
      <nav className="hidden border-b border-white/10 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-5 px-4 sm:px-6 lg:gap-9">

     {navItems.map((item) => (
  item.key === 'ai' ? (
    <a
      key={item.to}
      href={item.to}
      target="_blank"
      rel="noopener noreferrer"
      className="whitespace-nowrap px-3 py-3 text-sm font-medium text-gray-300 transition hover:text-orange-400"
    >
      ImpanoLink AI
    </a>
  ) : (
    <NavLink
      key={item.to}
      to={item.to}
      className={linkClass}
    >
      {t(navLabels[item.key])}
    </NavLink>
  )
))}

        </div>
      </nav>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#111111] px-4 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">

         {navItems.map((item) => (
  item.key === 'ai' ? (
    <a
      key={item.to}
      href={item.to}
      target="_blank"
      rel="noopener noreferrer"
      onClick={closeMenu}
      className="whitespace-nowrap px-3 py-3 text-sm font-medium text-gray-300 transition hover:text-orange-400"
    >
      ImpanoLink AI
    </a>
  ) : (
    <NavLink
      key={item.to}
      to={item.to}
      onClick={closeMenu}
      className={linkClass}
    >
      {t(navLabels[item.key])}
    </NavLink>
  )
))}

            <div className="my-2 border-t border-white/10" />

            <InstallAppButton compact />

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm text-gray-300 hover:text-[#FF763E]"
            >
              <Languages size={18} />
              {isKinyarwanda ? 'RW - Kinyarwanda' : 'EN - English'}
            </button>

            <Link
              to="/login"
              onClick={closeMenu}
              className="flex items-center gap-2 rounded-lg px-3 py-3 font-semibold text-white hover:text-[#FF763E]"
            >
              <LogIn size={18} />
              Login
            </Link>

            <Link
              to="/register"
              onClick={closeMenu}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#FF763E] px-5 py-3 font-bold text-[#111111]"
            >
              <UserPlus size={18} />
              Join Now
            </Link>

          </div>
        </div>
      )}

    </header>
  )
}
