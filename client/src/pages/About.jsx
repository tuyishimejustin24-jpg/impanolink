
import {
  HeartHandshake,
  Target,
  Lightbulb,
  Users,
  Award,
  Sparkles,
  MapPin,
  Search,
  BriefcaseBusiness,
  Star,
  Handshake,
  TrendingUp,
  Globe,
  CheckCircle2,
} from 'lucide-react'

export default function About() {
  const values = [
    {
      icon: HeartHandshake,
      title: 'Collaboration',
      description:
        'We believe people achieve more when they work together and support one another.',
    },
    {
      icon: Lightbulb,
      title: 'Creativity',
      description:
        'We encourage people to think creatively, develop their abilities and share new ideas.',
    },
    {
      icon: Award,
      title: 'Excellence',
      description:
        'We encourage quality, professionalism and dedication in every service.',
    },
    {
      icon: Handshake,
      title: 'Trust',
      description:
        'We aim to build meaningful connections between skilled people and customers.',
    },
  ]

  const expertCategories = [
    {
      icon: BriefcaseBusiness,
      title: 'Technology Experts',
      description:
        'Software developers, IT specialists, computer technicians and digital creators.',
    },
    {
      icon: Sparkles,
      title: 'Creative Experts',
      description:
        'Fashion designers, photographers, artists, musicians and graphic designers.',
    },
    {
      icon: Users,
      title: 'Professional Experts',
      description:
        'Teachers, trainers, consultants and people with practical professional skills.',
    },
  ]

  const benefits = [
    'Discover different talents and professional skills.',
    'Find people who offer the services you need.',
    'Showcase your abilities to a wider audience.',
    'Connect with customers and potential opportunities.',
    'Explore different categories of services.',
  ]

  return (
    <main className="min-h-screen bg-[#FCE7F3] px-4 py-12 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HERO SECTION */}
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-700 via-pink-600 to-purple-700 px-6 py-16 text-white shadow-xl sm:px-12 sm:py-24">

          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-pink-300/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-purple-300/20 blur-3xl" />

          <div className="relative max-w-3xl">
            <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold">
              About ImpanoLink
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight sm:text-6xl">
              Connecting Talents With Opportunities.
            </h1>

            <p className="mt-6 text-base leading-8 text-pink-100 sm:text-lg">
              ImpanoLink is a platform that brings talented people
              and customers together. We believe that every person
              has a skill, talent or ability that can create value
              and make a difference.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
                <Users size={17} />
                Connecting People
              </span>

              <span className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
                <Star size={17} />
                Empowering Talent
              </span>
            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section className="mt-16 grid items-center gap-10 md:grid-cols-2">

          <div>
            <span className="font-bold uppercase tracking-widest text-pink-600">
              Who We Are
            </span>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Discover the Power of Talent
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              ImpanoLink is a talent and service connection platform
              designed to help people showcase what they can do and
              help customers find people with the skills they need.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              From technology and fashion to photography, education,
              food and other professional services, ImpanoLink creates
              a space where different talents can become visible.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Our goal is to make it easier for talented people to
              present their work and for customers to discover
              useful services in their communities.
            </p>
          </div>

          <div className="rounded-3xl border border-pink-100 bg-white p-8 shadow-lg">
            <div className="grid grid-cols-2 gap-4">

              <div className="rounded-2xl bg-pink-100 p-6">
                <Users size={32} className="text-pink-600" />
                <h3 className="mt-4 font-bold">People</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Bringing talented people together.
                </p>
              </div>

              <div className="rounded-2xl bg-purple-100 p-6">
                <Lightbulb size={32} className="text-purple-600" />
                <h3 className="mt-4 font-bold">Ideas</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Encouraging creativity and innovation.
                </p>
              </div>

              <div className="rounded-2xl bg-blue-100 p-6">
                <Target size={32} className="text-blue-600" />
                <h3 className="mt-4 font-bold">Skills</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Making abilities easier to discover.
                </p>
              </div>

              <div className="rounded-2xl bg-orange-100 p-6">
                <TrendingUp size={32} className="text-orange-600" />
                <h3 className="mt-4 font-bold">Growth</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Creating possibilities for development.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* VISION AND MISSION */}
        <section className="mt-20 grid gap-6 md:grid-cols-2">

          <article className="rounded-3xl bg-white p-8 shadow-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-100">
              <Target size={30} className="text-pink-600" />
            </div>

            <h2 className="mt-5 text-2xl font-bold">Our Vision</h2>

            <p className="mt-4 leading-8 text-slate-600">
              To become a platform where people can easily discover,
              showcase and connect their talents with meaningful
              opportunities, both locally and beyond.
            </p>
          </article>

          <article className="rounded-3xl bg-white p-8 shadow-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100">
              <Lightbulb size={30} className="text-purple-600" />
            </div>

            <h2 className="mt-5 text-2xl font-bold">Our Mission</h2>

            <p className="mt-4 leading-8 text-slate-600">
              To make it easier for skilled people to present their
              services and for customers to find the right people
              for their needs through a simple and accessible platform.
            </p>
          </article>

        </section>

        {/* OUR VALUES */}
        <section className="mt-20">
          <div className="text-center">
            <span className="font-bold uppercase tracking-widest text-pink-600">
              What Guides Us
            </span>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Our Core Values
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
              The principles that guide how we connect people,
              encourage talent and build opportunities.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon

              return (
                <article
                  key={value.title}
                  className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Icon size={32} className="text-pink-600" />

                  <h3 className="mt-5 text-lg font-bold">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {value.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        {/* OUR EXPERTS */}
        <section className="mt-20 rounded-3xl bg-white px-6 py-12 shadow-md sm:px-10">

          <div className="text-center">
            <span className="font-bold uppercase tracking-widest text-pink-600">
              Our Talent Community
            </span>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Meet Our Experts
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
              ImpanoLink welcomes people with different skills,
              experiences and talents. Every expert has something
              valuable to contribute.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {expertCategories.map((expert) => {
              const Icon = expert.icon

              return (
                <article
                  key={expert.title}
                  className="rounded-2xl border border-pink-100 bg-pink-50 p-7 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white shadow-sm">
                    <Icon size={29} className="text-pink-600" />
                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    {expert.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {expert.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mt-20">
          <div className="text-center">
            <span className="font-bold uppercase tracking-widest text-pink-600">
              Simple and Accessible
            </span>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              How ImpanoLink Works
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">

            <article className="rounded-2xl bg-white p-7 shadow-sm">
              <Search size={32} className="text-pink-600" />
              <h3 className="mt-5 text-xl font-bold">
                1. Discover Services
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                Explore different service categories and discover
                people who offer the services you need.
              </p>
            </article>

            <article className="rounded-2xl bg-white p-7 shadow-sm">
              <Users size={32} className="text-pink-600" />
              <h3 className="mt-5 text-xl font-bold">
                2. Showcase Your Talent
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                Present your skills, describe your services and
                help other people discover your abilities.
              </p>
            </article>

            <article className="rounded-2xl bg-white p-7 shadow-sm">
              <Handshake size={32} className="text-pink-600" />
              <h3 className="mt-5 text-xl font-bold">
                3. Connect and Grow
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                Connect with people who need your services
                and explore new possibilities.
              </p>
            </article>

          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="mt-20 grid items-center gap-10 rounded-3xl bg-gradient-to-br from-pink-700 to-purple-800 px-7 py-12 text-white shadow-xl sm:px-12 md:grid-cols-2">

          <div>
            <span className="font-bold uppercase tracking-widest text-pink-200">
              Why ImpanoLink?
            </span>

            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
              Your Skills Deserve to Be Seen.
            </h2>

            <p className="mt-5 leading-8 text-pink-100">
              We believe that talent exists everywhere.
              ImpanoLink aims to make it easier for people
              to share their abilities, find useful services
              and connect with others.
            </p>
          </div>

          <div className="space-y-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-start gap-3">
                <CheckCircle2
                  size={21}
                  className="mt-1 shrink-0 text-pink-200"
                />
                <p className="leading-7 text-white">{benefit}</p>
              </div>
            ))}
          </div>

        </section>

        {/* FINAL SECTION */}
        <section className="mt-20 pb-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-600 shadow-lg shadow-pink-300">
            <Globe size={32} className="text-white" />
          </div>

          <h2 className="mt-6 text-3xl font-extrabold sm:text-4xl">
            Together, We Make Talent Matter.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            ImpanoLink is about people, skills, creativity
            and opportunities. Every talent has value,
            and every connection can create something meaningful.
          </p>
        </section>

      </div>
    </main>
  )
}
