
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  MapPin,
  ArrowRight,
  Users,
  Zap,
  Plus,
  ShieldCheck,
} from 'lucide-react'

import { services } from '../data/services'
import ServiceCard from '../components/ServiceCard'
import FounderProfile from '../components/FounderProfile'
import AddService from '../components/AddService'

export default function Home() {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [showAddService, setShowAddService] = useState(false)

  const navigate = useNavigate()

  function handleSearch(event) {
    event.preventDefault()

    const params = new URLSearchParams()

    if (query.trim()) params.set('q', query.trim())
    if (location.trim()) params.set('location', location.trim())

    const searchParams = params.toString()

    navigate(searchParams ? `/services?${searchParams}` : '/services')
  }

  function selectService(service) {
    navigate(`/services?q=${encodeURIComponent(service.name)}`)
  }

  function handleAddService(serviceData) {
    console.log('New service submitted:', serviceData)
  }

  return (
    <main className="min-h-screen">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden">

        <div className="pointer-events-none absolute -right-32 -top-20 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="pointer-events-none absolute -left-32 top-64 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8 lg:pt-24">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-xs font-medium text-teal-200">
              <Zap size={14} />
              YOUR TALENT, YOUR FUTURE
            </div>

            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Talent,
              <span className="block text-teal-300">
                Your Opportunity.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover your talents. Connect with clients. Build your future.
              Your talent can become an opportunity.
            </p>

            {/* SEARCH FORM */}
            <form
              onSubmit={handleSearch}
              className="mt-8 max-w-2xl rounded-2xl border border-white/10 bg-white p-3 shadow-2xl shadow-black/20 sm:p-4"
            >

              <label className="flex items-center gap-3 px-2">
                <Search size={20} className="shrink-0 text-slate-500" />

                <span className="sr-only">Service you need</span>

                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Ni iyihe serivisi ushaka?"
                  className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-500"
                />
              </label>

              <div className="my-2 border-t border-slate-200" />

              <label className="flex items-center gap-3 px-2">
                <MapPin size={20} className="shrink-0 text-slate-500" />

                <span className="sr-only">Your location</span>

                <input
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Aho uherereye (urugero: Kigali)"
                  className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-500"
                />
              </label>

              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-3.5 font-semibold text-white transition hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2"
              >
                Find Talent
                <ArrowRight size={18} />
              </button>

            </form>

            <p className="mt-4 text-xs text-slate-400">
              Example: Tailoring, cooking, photography, or technology.
            </p>

          </div>
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        <div className="flex flex-wrap items-end justify-between gap-4">

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">
              Choose What You Need
            </p>

            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Popular Services
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Find someone with the skills you need.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-300 transition hover:text-teal-200"
          >
            View All
            <ArrowRight size={16} />
          </button>

        </div>

        {/* SERVICE CARDS */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {services.slice(0, 4).map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onSelect={selectService}
            />
          ))}

        </div>

        {/* ADD YOUR OWN SERVICE */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-blue-400/20 bg-gradient-to-r from-[#172e53] via-[#1b3c69] to-[#164e63] p-6 sm:p-8">

          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">

            <div className="flex flex-col items-center gap-4 sm:flex-row">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-cyan-300">
                <Plus size={30} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white sm:text-2xl">
                  Can't Find Your Service?
                </h3>

                <p className="mt-2 max-w-lg text-sm leading-6 text-blue-100">
                  Add your own service and showcase your unique skills
                  to people looking for talented professionals.
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={() => setShowAddService(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-blue-800 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50"
            >
              <Plus size={19} />
              Add Your Own Service
            </button>

          </div>
        </div>

      </section>

      {/* HOW IMPANOLINK WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        <div className="text-center">

          <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">
            HOW IT WORKS
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            How ImpanoLink Works
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            We connect people looking for services with talented people
            who can provide them.
          </p>

        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">

          {/* STEP 1 */}
          <div className="rounded-2xl border border-white/10 bg-[#1a2944] p-6 transition hover:-translate-y-1 hover:border-teal-300/40">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400/10 text-teal-300">
              <Search size={25} />
            </div>

            <p className="mt-5 text-sm font-semibold text-teal-300">
              STEP 1
            </p>

            <h3 className="mt-2 text-xl font-bold text-white">
              Find a Service
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Search for the skill or service you need and specify
              your location.
            </p>

          </div>

          {/* STEP 2 */}
          <div className="rounded-2xl border border-white/10 bg-[#1a2944] p-6 transition hover:-translate-y-1 hover:border-teal-300/40">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400/10 text-teal-300">
              <Users size={25} />
            </div>

            <p className="mt-5 text-sm font-semibold text-teal-300">
              STEP 2
            </p>

            <h3 className="mt-2 text-xl font-bold text-white">
              Connect with Talented People
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Explore available services and choose the one that
              best matches your needs.
            </p>

          </div>

          {/* STEP 3 */}
          <div className="rounded-2xl border border-white/10 bg-[#1a2944] p-6 transition hover:-translate-y-1 hover:border-teal-300/40">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400/10 text-teal-300">
              <Zap size={25} />
            </div>

            <p className="mt-5 text-sm font-semibold text-teal-300">
              STEP 3
            </p>

            <h3 className="mt-2 text-xl font-bold text-white">
              Grow Your Talent
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Showcase your talent and discover opportunities
              to work with others.
            </p>

          </div>

        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white transition hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-300"
          >
            Showcase Your Talent
            <ArrowRight size={18} />
          </button>
        </div>

      </section>

      {/* FOUNDER PROFILE */}
      <FounderProfile />

      {/* ADD SERVICE MODAL */}
      {showAddService && (
        <AddService
          onClose={() => setShowAddService(false)}
          onSubmit={handleAddService}
        />
      )}

    </main>
  )
}
