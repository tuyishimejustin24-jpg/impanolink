
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Mail,
  MapPin,
  Send,
  CheckCircle,
  AlertCircle,
  MessageCircle,
  Globe,
  Handshake,
  User,
  Lock,
} from 'lucide-react'
import { apiRequest } from '../api'
import justinPhoto from '../assets/justin.webp'

export default function Contact() {
  const [searchParams] = useSearchParams()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState(
    searchParams.get('service') || ''
  )
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanMessage = message.trim()

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setNoticeType('error')
      setNotice('Please complete all fields.')
      return
    }

    setIsSubmitting(true)
    setNotice('')
    try {
      const result = await apiRequest('/api/contact', {
        method: 'POST',
        auth: false,
        body: {
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
        },
      })
      setNoticeType('success')
      setNotice(
        result.email_sent
          ? 'Your message has been sent. Thank you for contacting ImpanoLink.'
          : 'Your message has been saved for the ImpanoLink team. Thank you.'
      )
      setName('')
      setEmail('')
      setMessage('')
    } catch (error) {
      setNoticeType('error')
      setNotice(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#DCE8FF] text-[#102A56]">

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-[1500px] px-5 pb-12 pt-10 sm:px-8 lg:px-12">

        {/* Decorative handshake */}
        <div className="pointer-events-none absolute -right-12 top-20 hidden rotate-[-12deg] text-blue-300/40 lg:block">
          <Handshake size={190} strokeWidth={1.5} />
        </div>

        <div className="grid items-center gap-5 lg:grid-cols-[0.75fr_1.5fr]">

          {/* PERSON IMAGE */}
          <div className="relative mx-auto flex w-full max-w-[390px] items-end justify-center lg:h-[300px]">

            <div className="absolute bottom-0 h-[250px] w-[250px] rounded-full bg-[#FF763E] sm:h-[290px] sm:w-[290px]" />

            <div className="absolute left-8 top-5 text-blue-600">
              <span className="text-5xl font-bold">〃</span>
            </div>

            <img
              src={justinPhoto}
              alt="Friendly ImpanoLink contact representative"
              className="relative z-10 h-[280px] w-full max-w-[310px] object-contain object-bottom"
            />

          </div>

          {/* HERO TEXT */}
          <div className="relative z-10 text-center lg:text-center">

            <span className="inline-flex items-center gap-3 rounded-full bg-[#FF763E] px-7 py-3 font-bold text-white shadow-lg">
              <MessageCircle size={23} />
              Contact Us
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-[54px]">
              We'd Love to
              <span className="text-[#FF763E]"> Hear From You</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#19396B] sm:text-lg">
              Have a question, an idea, or need assistance?
              <br className="hidden sm:block" />
              <strong>ImpanoLink</strong> is always ready to listen and help.
              Send us a message and let's talk about how we can support you.
            </p>

          </div>
        </div>

        {/* CONTACT CARDS */}
        <div className="relative z-20 mt-2 grid items-stretch gap-6 lg:grid-cols-[0.85fr_1.5fr]">

          {/* LEFT CARD */}
          <section className="rounded-[28px] border border-blue-100 bg-white p-6 shadow-xl sm:p-8">

            <h2 className="text-3xl font-extrabold">
              Get in Touch
            </h2>

            <div className="mt-2 h-1 w-28 rounded-full bg-[#FF763E]" />

            <p className="mt-4 leading-7 text-slate-700">
              ImpanoLink is a platform that connects talented
              people with individuals and businesses looking
              for different services. We are here to help you
              make the most of our platform.
            </p>

            <div className="mt-7 space-y-5">

              {/* EMAIL */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#FF763E] text-white shadow-md">
                  <Mail size={29} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold">
                    Our Email
                  </h3>

                  <a
                    href="mailto:tuyishimejustin24@gmail.com"
                    className="break-all text-sm text-blue-600 hover:text-[#FF763E] sm:text-base"
                  >
                    tuyishimejustin24@gmail.com
                  </a>
                </div>
              </div>

              {/* LOCATION */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-orange-300 text-white shadow-md">
                  <MapPin size={29} />
                </div>

                <div>
                  <h3 className="text-lg font-extrabold">
                    Our Location
                  </h3>
                  <p className="text-slate-700">Rwanda</p>
                </div>
              </div>

              {/* MISSION */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-orange-400 text-white shadow-md">
                  <Globe size={29} />
                </div>

                <div>
                  <h3 className="text-lg font-extrabold">
                    Our Mission
                  </h3>
                  <p className="text-sm leading-5 text-slate-700">
                    Connecting skills with opportunities,
                    helping people showcase their talents,
                    and making it easier to find customers.
                  </p>
                </div>
              </div>

            </div>

            {/* FEEDBACK BOX */}
            <div className="mt-7 rounded-2xl bg-gradient-to-r from-orange-100 to-orange-200 p-4">

              <div className="flex items-center gap-3">
                <Handshake
                  size={48}
                  className="shrink-0 text-[#FF763E]"
                />

                <div>
                  <h3 className="font-extrabold">
                    We Value Your Feedback!
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-slate-700">
                    Your ideas and suggestions help us improve
                    ImpanoLink and provide a better experience.
                  </p>
                </div>
              </div>

            </div>

          </section>

          {/* RIGHT FORM CARD */}
          <section className="rounded-[28px] border border-blue-100 bg-white p-6 shadow-xl sm:p-8 lg:p-10">

            <div className="flex items-center gap-4">
              <Send
                size={53}
                className="shrink-0 text-[#FF763E]"
              />

              <div>
                <h2 className="text-3xl font-extrabold">
                  Send Us a Message
                </h2>

                <p className="mt-1 text-sm text-slate-600 sm:text-base">
                  Fill in the information below to get in touch with our team.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-7 space-y-5"
            >

              {/* NAME AND EMAIL */}
              <div className="grid gap-4 sm:grid-cols-2">

                <div className="relative">
                  <User
                    size={23}
                    className="absolute left-5 top-1/2 -translate-y-1/2 text-[#102A56]"
                  />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white py-5 pl-14 pr-4 text-slate-900 outline-none transition focus:border-[#FF763E]"
                  />
                </div>

                <div className="relative">
                  <Mail
                    size={23}
                    className="absolute left-5 top-1/2 -translate-y-1/2 text-[#102A56]"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email Address"
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white py-5 pl-14 pr-4 text-slate-900 outline-none transition focus:border-[#FF763E]"
                  />
                </div>

              </div>

              {/* MESSAGE */}
              <div className="relative">
                <MessageCircle
                  size={24}
                  className="absolute left-5 top-6 text-[#102A56]"
                />

                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  maxLength={5000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Your Message..."
                  className="w-full resize-y rounded-2xl border-2 border-slate-200 bg-white py-5 pl-14 pr-4 text-slate-900 outline-none transition focus:border-[#FF763E]"
                />
              </div>

              {/* NOTICE */}
              {notice && (
                <div
                  role={noticeType === 'error' ? 'alert' : 'status'}
                  className={`flex items-start gap-2 rounded-xl p-4 text-sm ${
                    noticeType === 'error'
                      ? 'bg-red-50 text-red-800'
                      : 'bg-orange-50 text-slate-700'
                  }`}
                >
                  {noticeType === 'error' ? (
                    <AlertCircle size={20} className="shrink-0 text-red-600" />
                  ) : (
                    <CheckCircle size={20} className="shrink-0 text-green-600" />
                  )}
                  {notice}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#FF763E] px-6 py-5 text-lg font-extrabold text-white shadow-lg transition hover:-translate-y-1 hover:bg-orange-500 hover:shadow-xl"
              >
                <Send size={23} />
                {isSubmitting ? 'Sending…' : 'Send Message'}
              </button>

              <p className="flex items-center justify-center gap-2 text-center text-xs leading-5 text-slate-600">
                <Lock size={15} />
                Your message is delivered directly to the ImpanoLink team.
              </p>

            </form>
          </section>

        </div>
      </section>
  
{/* FOOTER */}
<footer className="relative mt-8 overflow-hidden bg-[#102A56] text-white">

  <div className="h-3 bg-[#FF763E]" />

  <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row sm:px-10">

    <p className="text-center font-semibold sm:text-left">
      <span className="text-xl font-extrabold text-[#FF763E]">
        ImpanoLink
      </span>

      <span className="mx-2">–</span>

      Connecting Skills with Opportunities / Rwanda
    </p>
<div className="flex items-center gap-5">

  {/* FACEBOOK */}
  <a
    href="https://facebook.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Facebook"
    className="flex h-11 w-11 items-center justify-center rounded-full bg-white transition hover:-translate-y-1 hover:bg-[#FF763E]"
  >
    <svg viewBox="0 0 24 24" width="25" height="25" fill="#102A56">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.8-.1-1.7-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.2H7.3V13h2.8v8h3.4z" />
    </svg>
  </a>

  {/* INSTAGRAM */}
  <a
    href="https://instagram.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Instagram"
    className="flex h-11 w-11 items-center justify-center rounded-full bg-white transition hover:-translate-y-1 hover:bg-[#FF763E]"
  >
    <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="#102A56" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="#102A56" stroke="none" />
    </svg>
  </a>

  {/* TIKTOK */}
  <a
    href="https://tiktok.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="TikTok"
    className="flex h-11 w-11 items-center justify-center rounded-full bg-white transition hover:-translate-y-1 hover:bg-[#FF763E]"
  >
    <svg viewBox="0 0 24 24" width="25" height="25" fill="#102A56">
      <path d="M19.6 7.2a5.8 5.8 0 0 1-4.1-1.7v8.1a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.1.1v3a2.6 2.6 0 1 0 1.5 2.4V2.5h3a5.7 5.7 0 0 0 4 4.1v.6z" />
    </svg>
  </a>

  {/* GITHUB */}
  <a
    href="https://github.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="GitHub"
    className="flex h-11 w-11 items-center justify-center rounded-full bg-white transition hover:-translate-y-1 hover:bg-[#FF763E]"
  >
    <svg viewBox="0 0 24 24" width="25" height="25" fill="#102A56">
      <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.3-4.5-1.1-4.5-5A3.9 3.9 0 0 1 6.7 9c-.1-.3-.6-1.3.1-2.7 0 0 .8-.3 2.8 1.1a9.7 9.7 0 0 1 5.1 0c2-1.4 2.8-1.1 2.8-1.1.7 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1.1 2.7c0 3.9-2.3 4.7-4.5 5 .4.3.7.9.7 1.8V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
    </svg>
  </a>

</div>

  </div>
</footer>

</main>
)
}
