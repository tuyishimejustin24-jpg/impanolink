
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search,
  MapPin,
  ArrowLeft,
  Users,
  Mail,
  BriefcaseBusiness,
  MessageCircle,
} from 'lucide-react'

import { services } from '../data/services'
import AddService from '../components/AddService'
import { PlusCircle } from 'lucide-react'

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [query, setQuery] = useState(
    searchParams.get('q') || searchParams.get('search') || ''
  )
  const [location, setLocation] = useState(
    searchParams.get('location') || ''
  )

  const [selectedService, setSelectedService] = useState(null)
  const [showAddService, setShowAddService] = useState(false)
  

  const providers = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem('impanoServiceProviders') || '[]'
      )
    } catch {
      return []
    }
  }, [])

  function handleAddService(newService) {
  let existing = []

  try {
    existing = JSON.parse(
      localStorage.getItem('impanoPendingServices') || '[]'
    )
  } catch {
    existing = []
  }

  const updated = [...existing, {
    ...newService,
    image: newService.image?.name || '',
    video: newService.video?.name || '',
  }]

  localStorage.setItem(
    'impanoPendingServices',
    JSON.stringify(updated)
  )
}

  const filteredServices = useMemo(() => {
    const term = query.trim().toLowerCase()
    const place = location.trim().toLowerCase()

    return services.filter((service) => {
      const matchesQuery =
        !term ||
        [service.name, service.description, service.category].some(
          (value) => String(value || '').toLowerCase().includes(term)
        )

      const matchesLocation =
        !place ||
        String(service.location || '').toLowerCase().includes(place)

      return matchesQuery && matchesLocation
    })
  }, [query, location])

  const serviceProviders = useMemo(() => {
    if (!selectedService) return []

    return providers.filter((provider) =>
      String(provider.service || '').toLowerCase() ===
      selectedService.name.toLowerCase()
    )
  }, [providers, selectedService])

  function handleSearch(event) {
    event.preventDefault()

    const params = new URLSearchParams()

    if (query.trim()) params.set('q', query.trim())
    if (location.trim()) params.set('location', location.trim())

    setSearchParams(params)
  }

  function clearSearch() {
    setQuery('')
    setLocation('')
    setSearchParams({})
  }

  function openWhatsApp(phone) {
    const number = String(phone || '').replace(/[^\d]/g, '')

    if (!number) return

    window.open(
      `https://wa.me/${number}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  const buttonClass =
    'rounded-lg bg-[#FF763E] px-5 py-3 font-bold text-black transition hover:bg-orange-400'

  return (
    <main className="min-h-screen bg-[#C9D2FC] px-4 py-12 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {!selectedService ? (
          <>
            {/* HEADER */}
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-widest text-orange-600">
                Our Services
              </p>

              <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                Find the Right Service for You
              </h1>

              <p className="mt-3 leading-7 text-slate-600">
                Discover talented people and find the services you need
                on ImpanoLink.
              </p>
            </div>

            {/* SEARCH */}
            <form
              onSubmit={handleSearch}
              className="mt-8 grid gap-3 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-lg md:grid-cols-[1fr_1fr_auto]"
            >
              <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3">
                <Search size={19} className="text-orange-500" />

                <span className="sr-only">Search services</span>

                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Service name or skill..."
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </label>

              <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3">
                <MapPin size={19} className="text-orange-500" />

                <span className="sr-only">Location</span>

                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Enter a location..."
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </label>

              <button type="submit" className={buttonClass}>
                Search
              </button>
            </form>

       {/* SERVICE LIST */}
<div className="mt-8 flex items-center justify-between gap-3">
  <h2 className="text-lg font-bold">
    Available Services
  </h2>

  <span className="text-sm text-slate-600">
    {filteredServices.length} found
  </span>
</div>

{filteredServices.length > 0 ? (
  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {filteredServices.map((service) => {
      const Icon = service.icon

      return (
        <button
          key={service.id}
          type="button"
          onClick={() => setSelectedService(service)}
          className="group flex min-h-36 flex-col items-start rounded-xl border border-white/70 bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-lg"
        >
          <div className="mb-3 flex w-full items-center justify-between">
            <Icon size={24} className="text-orange-500" />

            <span className="text-orange-500 transition group-hover:translate-x-1">
              →
            </span>
          </div>

          <h3 className="font-bold text-slate-900">
            {service.name}
          </h3>

          <p className="mt-1 text-sm leading-5 text-slate-600">
            {service.description}
          </p>

          <span className="mt-3 text-xs font-semibold text-orange-600">
            Explore providers
          </span>
        </button>
      )
    })}
  </div>
) : (
  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white/80 px-5 py-12 text-center">
    <Search className="mx-auto text-slate-400" size={32} />

    <h3 className="mt-4 font-bold">
      No Services Found
    </h3>

    <p className="mt-2 text-sm text-slate-600">
      Try another service name or change your location.
    </p>

    <button
      type="button"
      onClick={clearSearch}
      className="mt-4 text-sm font-bold text-orange-600"
    >
      Clear Search
    </button>
  </div>
)}

{/* ADD YOUR OWN SERVICE */}
<div className="mt-8 flex justify-center">
  <button
    type="button"
    onClick={() => setShowAddService(true)}
    className="flex items-center gap-2 rounded-xl bg-[#FF763E] px-6 py-3 font-bold text-black shadow-md transition hover:bg-orange-400 hover:-translate-y-1"
  >
    <PlusCircle size={20} />
    Add Your Own Service
  </button>
</div>
          </>
        ) : (
          <>
            {/* SELECTED SERVICE */}
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              className="mb-8 flex items-center gap-2 font-bold text-orange-600 hover:text-orange-700"
            >
              <ArrowLeft size={19} />
              Back to Services
            </button>

            <div className="rounded-2xl border border-white/70 bg-white p-6 shadow-lg sm:p-8">
              <div className="flex items-start gap-4">
                {(() => {
                  const Icon = selectedService.icon

                  return (
                    <div className="rounded-xl bg-orange-100 p-4">
                      <Icon size={32} className="text-orange-500" />
                    </div>
                  )
                })()}

                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-orange-600">
                    Selected Service
                  </p>

                  <h1 className="mt-2 text-3xl font-bold">
                    {selectedService.name}
                  </h1>

                  <p className="mt-2 text-slate-600">
                    {selectedService.description}
                  </p>

                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                    <MapPin size={16} />
                    {selectedService.location}
                  </p>
                </div>
              </div>
            </div>

            {/* PROVIDERS */}
            <div className="mt-10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">
                    Service Providers
                  </h2>

                  <p className="mt-1 text-sm text-slate-600">
                    People offering {selectedService.name} services.
                  </p>
                </div>

                <span className="rounded-full bg-orange-100 px-3 py-2 text-sm font-bold text-orange-700">
                  {serviceProviders.length} providers
                </span>
              </div>

              {serviceProviders.length > 0 ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {serviceProviders.map((provider) => (
                    <div
                      key={provider.id}
                      className="overflow-hidden rounded-2xl border border-white/70 bg-white shadow-md"
                    >
                      {provider.photo ? (
                        <img
                          src={provider.photo}
                          alt={provider.fullName}
                          className="h-48 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-40 items-center justify-center bg-orange-100">
                          <Users size={45} className="text-orange-500" />
                        </div>
                      )}

                      <div className="p-5">
                        <h3 className="text-lg font-bold text-slate-900">
                          {provider.fullName}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {provider.description}
                        </p>

                        <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                          <MapPin size={16} className="text-orange-500" />
                          {provider.location}
                        </p>

                        {provider.phone && (
                          <button
                            type="button"
                            onClick={() => openWhatsApp(provider.phone)}
                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF763E] px-4 py-3 font-bold text-black transition hover:bg-orange-400"
                          >
                            <MessageCircle size={18} />
                            Contact on WhatsApp
                          </button>
                        )}

                        {provider.email && (
                          <a
                            href={`mailto:${provider.email}`}
                            className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
                          >
                            <Mail size={16} />
                            Send Email
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/80 px-5 py-12 text-center">
                  <BriefcaseBusiness
                    size={42}
                    className="mx-auto text-orange-500"
                  />

                  <h3 className="mt-4 text-lg font-bold">
                    No Providers Yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                    There are currently no registered providers for
                    this service. Check back later for new opportunities.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className={`mt-5 ${buttonClass}`}
                  >
                    Explore Other Services
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      {showAddService && (
  <AddService
    onClose={() => setShowAddService(false)}
    onSubmit={handleAddService}
  />
)}
    </main>
  )
}
