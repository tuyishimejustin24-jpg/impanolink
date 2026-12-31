

import { lazy, Suspense, useEffect } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useLocation,
  Navigate,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import About from './pages/About'
import Services from './pages/Services'
import Contact from './pages/Contact'
import Register from './pages/Register'
import Login from './pages/Login'
import Profile from './pages/Profile'
import StartPage from './pages/StartPage'
import ImpanoLinkAI from './pages/ImpanoLinkAI'

const GroupChat = lazy(() => import('./pages/GroupChat'))
const LiveShow = lazy(() => import('./pages/LiveShow'))
const AdminLiveShows = lazy(() => import('./pages/AdminLiveShows'))
const AdminContactMessages = lazy(() => import('./pages/AdminContactMessages'))
const Status = lazy(() => import('./pages/Status'))

function MainLayout() {
  const location = useLocation()
  const immersivePage = location.pathname === '/impanolink-ai'

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(
        location.hash.slice(1)
      )

      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }

    window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  return (
    <div
      className={`flex flex-col bg-[#101c35] text-slate-100 ${
        immersivePage ? 'h-dvh overflow-hidden' : 'min-h-screen'
      }`}
    >
      {!immersivePage && <Navbar />}

      <div className={immersivePage ? 'min-h-0 flex-1' : 'flex-1'}>
        <Outlet />
      </div>

      {location.pathname !== '/contact' && !immersivePage && <Footer />}
    </div>
  )
}

function AppContent() {
  useEffect(() => {
    document.title = 'ImpanoLink | Skills Into Opportunities'
  }, [])

  return (
    <Routes>
      <Route
        path="/chat"
        element={
          <Suspense
            fallback={
              <main className="grid min-h-screen place-items-center bg-[#C9D2FC] text-slate-700">
                Loading group chat…
              </main>
            }
          >
            <GroupChat />
          </Suspense>
        }
      />

      <Route element={<MainLayout />}>
        <Route path="/" element={<StartPage />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/status"
          element={
            <Suspense
              fallback={
                <main className="grid min-h-[60vh] place-items-center bg-slate-100 text-slate-700">
                  Loading status…
                </main>
              }
            >
              <Status />
            </Suspense>
          }
        />
        <Route path="/impanolink-ai" element={<ImpanoLinkAI />} />

        <Route
          path="/live-show"
          element={
            <Suspense
              fallback={
                <main className="grid min-h-[60vh] place-items-center bg-slate-950 text-slate-300">
                  Loading live show…
                </main>
              }
            >
              <LiveShow />
            </Suspense>
          }
        />
        <Route
          path="/admin/live-shows"
          element={
            <Suspense
              fallback={
                <main className="grid min-h-[60vh] place-items-center bg-[#C9D2FC] text-slate-700">
                  Loading admin panel…
                </main>
              }
            >
              <AdminLiveShows />
            </Suspense>
          }
        />
        <Route
          path="/admin/contact-messages"
          element={
            <Suspense
              fallback={
                <main className="grid min-h-[60vh] place-items-center bg-[#C9D2FC] text-slate-700">
                  Loading contact messages…
                </main>
              }
            >
              <AdminContactMessages />
            </Suspense>
          }
        />
        <Route
          path="/live-talent-register"
          element={<Navigate to="/live-show" replace />}
        />

        <Route
          path="/home"
          element={<Navigate to="/" replace />}
        />

        <Route
          path="*"
          element={
            <main className="mx-auto min-h-[60vh] px-4 py-20 text-center">
              <h1 className="text-3xl font-bold text-white">
                Page Not Found (404)
              </h1>

              <p className="mt-3 text-slate-400">
                This page does not exist, or the URL is incorrect.
              </p>

              <a
                href="/"
                className="mt-6 inline-block rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-600"
              >
                Go Back to Home
              </a>
            </main>
          }
        />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}