
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Users,
  Lightbulb,
  TrendingUp,
  Scissors,
  Code2,
  ChefHat,
  Camera,
  Paintbrush,
  Wrench,
  GraduationCap,
  Search,
  ChevronDown,
  Plus,
} from 'lucide-react'

import { services } from '../data/services'
import { FaFacebookF, FaInstagram, FaGithub } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'
import AddService from '../components/AddService'


const features = [
  {
    title: 'Connect with People',
    description:
      'Meet talented people, build connections and discover new possibilities.',
    image:
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop&q=85',
    icon: Users,
  },
  {
    title: 'Showcase Your Talent',
    description:
      'Present your skills, share your work and let people discover what you can do.',
    image:
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&auto=format&fit=crop&q=85',
    icon: Lightbulb,
  },
  {
    title: 'Grow Through Opportunities',
    description:
      'Find new opportunities, develop your abilities and move forward.',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&auto=format&fit=crop&q=85',
    icon: TrendingUp,
  },
]

const serviceImages = {
  1: 'https://img.globalcitizen.org/dWmEN6ojJANUM4a6WreiJqdn9f2aOD8JUBYzAM36/1600x900%2Ffilters%3Aquality%2885%29%3Afocal%28400%2C266%29%2Fhttps%3A%2F%2Fmedia.globalcitizen.org%2F83%2Ff5%2F83f50963-4c37-40ca-9036-e453b10465ee%2F54341913275_af2001b7f3_c.jpg',
  2: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=85',
  3: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=85',
  4: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=85',
  5: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&auto=format&fit=crop&q=85',
  6: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&auto=format&fit=crop&q=85',
  7: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=85',
  8: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop&q=85',
}
const fallbackIcons = {
  1: Scissors,
  2: Code2,
  3: ChefHat,
  4: Camera,
  5: Paintbrush,
  6: Wrench,
  7: GraduationCap,
}

export default function StartPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('All Services')

  // ADD SERVICE STATE
  const [showAddService, setShowAddService] = useState(false)
  const [customServices, setCustomServices] = useState([])



  const handleAddService = (newService) => {
    setCustomServices((prev) => [newService, ...prev])
  }

  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()

    navigate(
      `/services?search=${encodeURIComponent(searchTerm)}&category=${encodeURIComponent(category)}`
    )
  }
  return (
   <main className="neon-page min-h-screen text-white">
          {/* IMPANOLINK SEARCH BAR */}
    <section className="relative z-20 bg-[#111111] px-3 py-4 sm:px-6 sm:py-5 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <form
            onSubmit={handleSearch}
        className="flex flex-col gap-2 rounded-xl bg-white p-2 shadow-xl sm:flex-row"
          >
            <div className="relative sm:w-60">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-12 w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 pr-10 text-sm text-gray-800 outline-none"
              >
                <option>All Services</option>
                <option>Technology</option>
                <option>Fashion</option>
                <option>Food</option>
                <option>Photography</option>
                <option>Design</option>
                <option>Drawing</option>
                <option>Education</option>
                <option>Beauty</option>
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
              />
            </div>

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for skills or services..."
              className="h-12 min-w-0 flex-1 rounded-lg border border-gray-300 px-4 text-sm text-gray-900 outline-none focus:border-[#FF763E]"
            />

            <button
              type="submit"
              className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#FF763E] px-7 font-bold text-[#111111] transition hover:bg-orange-400"
            >
              <Search size={20} />
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {['Web Development', 'Photography', 'Fashion', 'Design'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSearchTerm(item)
                  navigate(`/services?search=${encodeURIComponent(item)}`)
                }}
                className="rounded-full border border-white/40 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#FF763E] hover:bg-[#FF763E] hover:text-black"
              >
                <Search size={13} className="mr-1 inline" />
                {item}
              </button>
            ))}
          </div>

        </div>
      </section>


{/* HERO SECTION */}
<section className="relative bg-[#FF0000] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">

  <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-blue-600/20 blur-[110px]" />
  <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-purple-600/20 blur-[110px]" />

  <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-12">

    {/* LEFT CONTENT */}
    <div>
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-2 text-sm font-semibold text-teal-300">
        <Sparkles size={17} />
        Skills Into Opportunities
      </div>

      <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
        Your Talent Deserves to Be{' '}
        <span className="bg-gradient-to-r from-teal-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
          Seen.
        </span>
      </h1>

      <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
        Discover opportunities, showcase your skills, and connect
        with people who value what you can do. Your next opportunity
        could start here.
      </p>

      {/* JOIN BUTTON */}
      <div className="mt-9">
        <div className="inline-flex rounded-full bg-[conic-gradient(from_0deg,#14b8a6,#3b82f6,#a855f7,#ec4899,#f59e0b,#14b8a6)] p-[2px] animate-[spin_5s_linear_infinite]">
          <Link
            to="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-[#101c35] px-6 py-3 font-bold text-white transition hover:bg-[#172b4a]"
          >
            Join ImpanoLink
            <ArrowRight
              size={20}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </div>

        <p className="mt-4 text-sm text-slate-400">
          Create your account and let your talent shine.
        </p>
      </div>

    </div>

    {/* RIGHT IMAGE */}
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-teal-400/30 via-blue-500/20 to-purple-500/30 blur-2xl" />

      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&auto=format&fit=crop&q=90"
          alt="People working together"
          className="h-[240px] w-full object-cover sm:h-[350px] lg:h-[450px]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#101c35]/90 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 p-7">
          <p className="text-sm font-semibold text-teal-300">
            DISCOVER YOUR POTENTIAL
          </p>

          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Connect. Create. Grow.
          </h2>
        </div>
      </div>
    </div>

  </div>
</section>

      {/* FEATURES SECTION */}
     <section className="relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-300">
              Why ImpanoLink?
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Turn Your Skills Into Opportunities
            </h2>

            <p className="mt-4 leading-7 text-slate-400">
              A place where people connect, talents become visible,
              and opportunities begin.
            </p>
          </div>

         <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {features.map((feature) => {
              const Icon = feature.icon

                return (
                <Link
                  key={feature.title}
                  to="/register"
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1a2944] transition duration-300 hover:-translate-y-2 hover:border-teal-400/40"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#101c35]/80 to-transparent" />
                  </div>

                  <div className="p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <Icon size={25} className="text-teal-300" />
                      <ArrowUpRight
                        size={20}
                        className="text-slate-400 transition group-hover:text-teal-300"
                      />
                    </div>

                    <h3 className="text-xl font-bold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>


{/* POPULAR SERVICES SECTION */}
<section className="relative bg-[#c9d2fc] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
  <div className="mx-auto max-w-7xl">

    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-700">
          Explore What We Offer
        </p>

        <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Popular Services
        </h2>

        <p className="mt-4 max-w-xl leading-7 text-slate-700">
          Discover different skills and services offered by talented
          people in our community.
        </p>
      </div>

      <Link
        to="/register"
        className="inline-flex items-center gap-2 font-semibold text-blue-700 transition hover:text-blue-900"
      >
        Explore opportunities
        <ArrowRight size={19} />
      </Link>
    </div>

    <div className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4 lg:gap-6">

      {/* EXISTING SERVICES */}
      {services.map((service) => {
        const Icon = service.icon || fallbackIcons[service.id] || Sparkles

        return (
          <Link
            key={service.id}
            to="/register"
            className="group overflow-hidden rounded-2xl border border-blue-400/30 bg-[#2876db] transition duration-300 hover:-translate-y-2 hover:border-blue-700 hover:shadow-xl hover:shadow-blue-900/30"
          >
            <div className="relative h-40 overflow-hidden sm:h-48">
              <img
                src={serviceImages[service.id]}
                alt={service.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#2876db]/90 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-[#2876db]/80 text-white backdrop-blur">
                <Icon size={23} />
              </div>

              <div className="absolute right-4 top-4 rounded-full bg-[#2876db]/80 p-2 text-white backdrop-blur transition group-hover:bg-blue-800">
                <ArrowUpRight size={18} />
              </div>
            </div>

            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
                {service.category}
              </p>

              <h3 className="mt-2 text-lg font-bold text-white">
                {service.name}
              </h3>

              <p className="mt-2 min-h-12 text-sm leading-6 text-blue-100">
                {service.description}
              </p>

              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-white">
                Create an account
                <ArrowRight size={17} />
              </div>
            </div>
          </Link>
        )
      })}

      {/* NEW SERVICES ADDED BY USERS */}
      {customServices.map((service) => (
        <div
          key={service.id}
          className="overflow-hidden rounded-2xl border border-blue-400/30 bg-[#2876db]"
        >
          {service.imagePreview && (
            <img
              src={service.imagePreview}
              alt={service.name}
              className="h-40 w-full object-cover sm:h-48"
            />
          )}

          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-100">
              {service.category}
            </p>

            <h3 className="mt-2 text-lg font-bold text-white">
              {service.name}
            </h3>

            <p className="mt-2 text-sm leading-6 text-blue-100">
              {service.description}
            </p>

            <p className="mt-3 text-xs text-blue-100">
              {service.location}
            </p>

            <span className="mt-4 inline-block rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-slate-900">
              Pending review
            </span>
          </div>
        </div>
      ))}

    </div>

    {/* ADD YOUR OWN SERVICE */}
    <div className="mt-10 rounded-2xl border border-blue-400/30 bg-[#101c35] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
      <div>
        <h3 className="text-2xl font-extrabold text-white">
          Have a Skill to Share?
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-300">
          Showcase your talent and let people discover your service.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setShowAddService(true)}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF763E] px-6 py-3 font-bold text-black transition hover:bg-orange-400 sm:mt-0"
      >
        <Plus size={20} />
        Add Your Own Service
      </button>
    </div>

  </div>
</section>



{/* LIVE TALENT */}
<section className="bg-[#171717] px-4 py-7 sm:px-6">
  <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 rounded-2xl border border-orange-500/30 bg-[#222222] p-6 sm:flex-row sm:items-center">

    {/* LIVE TALENT INFORMATION */}
    <div>
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" />

        <span className="font-bold uppercase tracking-wider text-orange-400">
          ImpanoLink Live Talent
        </span>
      </div>

      <h2 className="mt-3 text-2xl font-extrabold text-white">
        Show the World Your Talent!
      </h2>

      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400">
        Join our weekly talent show. Share your skills,
        watch performances and connect with other talented people.
      </p>

      <p className="mt-3 text-sm font-semibold text-orange-400">
        Every Wednesday – Talent Show
      </p>
    </div>


{/* LIVE TALENT BUTTONS */}
<div className="flex flex-wrap gap-3">

  <Link
    to="/chat"
    className="inline-flex items-center justify-center rounded-xl border border-orange-500 px-5 py-3 font-semibold text-orange-400 transition hover:bg-orange-500 hover:text-black"
  >
    Group Chat
  </Link>

  <Link
    to="/live-show"
    className="inline-flex items-center justify-center rounded-xl border border-orange-500 px-5 py-3 font-bold text-orange-400 transition hover:bg-orange-500 hover:text-black"
  >
    🎥 Watch Live Show
  </Link>

  <Link
    to="/live-talent-register"
    className="inline-flex items-center justify-center rounded-xl bg-[#FF763E] px-5 py-3 font-bold text-black transition hover:bg-orange-400"
  >
    Register to Perform
  </Link>

</div>

</div>

</section>


{/* ADD SERVICE FORM */}
{showAddService && (
  <AddService
    onClose={() => setShowAddService(false)}
    onSubmit={handleAddService}
  />
)}



    </main>
  )
}




