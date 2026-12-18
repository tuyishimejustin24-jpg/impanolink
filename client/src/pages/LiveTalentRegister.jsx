
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Upload,
  Video,
  User,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'

export default function LiveTalentRegister() {
  const [form, setForm] = useState({
    fullName: '',
    talent: '',
    description: '',
    location: '',
    phone: '',
    email: '',
  })

  const [media, setMedia] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

const handleSubmit = (e) => {
  e.preventDefault()

  const existingPerformers = JSON.parse(
    localStorage.getItem('impanoPerformers') || '[]'
  )

  const newPerformer = {
    id: Date.now(),
    fullName: form.fullName,
    talent: form.talent,
    description: form.description,
    location: form.location,
    phone: `${form.phoneCode || '+250'} ${form.phone}`,
    email: form.email,
    mediaName: media?.name || '',
  }

  const updatedPerformers = [
    ...existingPerformers,
    newPerformer,
  ]

  localStorage.setItem(
    'impanoPerformers',
    JSON.stringify(updatedPerformers)
  )

  setSubmitted(true)
}

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500"

  return (
    <main className="min-h-screen bg-[#C9D2FC] px-4 py-5 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-4xl">

        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-orange-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mb-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
            <Sparkles size={25} />
          </div>

          <p className="mt-2 text-xs font-bold uppercase tracking-widest text-orange-600">
            ImpanoLink Live Talent
          </p>

          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Register to Perform
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Share your talent in our weekly show every Wednesday.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-2xl border border-green-300 bg-white p-6 text-center shadow-sm">
            <CheckCircle2 size={45} className="mx-auto text-green-500" />

            <h2 className="mt-3 text-xl font-bold">
              Form Completed!
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              This is a frontend demonstration. Your registration
              has not yet been saved on the server.
            </p>

            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-4 rounded-lg bg-[#FF763E] px-5 py-2.5 text-sm font-bold text-black hover:bg-orange-400"
            >
              Submit Another Form
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid gap-4 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-lg sm:grid-cols-2 sm:p-6"
          >

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-slate-400" size={17} />
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Your full name"
                  required
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                What is your talent? *
              </label>
              <select
                name="talent"
                value={form.talent}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Choose your talent</option>
                <option value="Dancing">Dancing</option>
                <option value="Singing">Singing</option>
                <option value="Comedy">Comedy</option>
                <option value="Music">Music</option>
                <option value="Poetry">Poetry</option>
                <option value="Art">Art and Drawing</option>
                <option value="Sports">Sports</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-semibold">
                Describe your talent *
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Tell us what you will perform..."
                rows={2}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Location *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-slate-400" size={17} />
                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="District or town"
                  required
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Phone Number *
              </label>
          
<div className="flex gap-2">
  <select
    name="phoneCode"
    value={form.phoneCode || '+250'}
    onChange={handleChange}
    className="w-28 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900"
  >
    <option value="+250">🇷🇼 +250</option>
    <option value="+256">🇺🇬 +256</option>
    <option value="+254">🇰🇪 +254</option>
    <option value="+255">🇹🇿 +255</option>
    <option value="+257">🇧🇮 +257</option>
    <option value="+243">🇨🇩 +243</option>
    <option value="+1">🇺🇸 +1</option>
    <option value="+44">🇬🇧 +44</option>
  </select>

  <div className="relative flex-1">
    <Phone className="absolute left-3 top-3 text-slate-400" size={17} />
    <input
      type="tel"
      name="phone"
      value={form.phone}
      onChange={handleChange}
      placeholder="Phone number"
      required
      className={`${inputClass} pl-10`}
    />
  </div>
</div>
</div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-semibold">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400" size={17} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-semibold">
                Upload Photo or Performance Video
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 transition hover:border-orange-400">
                <Upload size={25} className="shrink-0 text-orange-500" />

                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {media ? media.name : 'Choose your talent sample'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Image or video file
                  </p>
                </div>

                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) =>
                    setMedia(e.target.files?.[0] || null)
                  }
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <p className="mb-3 text-xs text-slate-500">
                Only provide contact information you are comfortable sharing.
              </p>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF763E] px-5 py-3 font-bold text-black transition hover:bg-orange-400"
              >
                <Video size={19} />
                Submit Registration
              </button>
            </div>

          </form>
        )}
      </div>
    </main>
  )
}
