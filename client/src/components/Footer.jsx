
import { Link } from 'react-router-dom'
import {
  FaFacebookF,
  FaInstagram,
  FaGithub,
} from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'

export default function Footer() {
  return (
    <footer className="bg-[#414141] px-4 py-10 text-white sm:px-6 sm:py-12 lg:px-10">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 sm:gap-10 md:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="flex flex-col justify-between gap-10">
          <div>
            <div className="flex items-center gap-3">
              <img src="/favicon.svg" alt="" className="h-11 w-11" />
              <h2 className="text-3xl font-extrabold tracking-wide text-white">
                Impano<span className="text-green-400">Link</span>
              </h2>
            </div>

            <p className="mt-5 text-sm leading-6 text-gray-300">
              Connecting Skills with Opportunities
              <br />
              Rwanda
            </p>
          </div>

          <p className="text-sm text-gray-300">
            © {new Date().getFullYear()} ImpanoLink. All rights reserved.
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col gap-6 md:pl-10">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-300">
            Contact Us
          </h3>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <span className="text-gray-300">Support</span>
            <Link to="/contact" className="text-gray-200 hover:text-orange-400">
              Contact Support
            </Link>

            <span className="text-gray-300">Inquiries</span>
            <Link to="/contact" className="text-gray-200 hover:text-orange-400">
              Send an Inquiry
            </Link>
          </div>

          {/* SOCIAL MEDIA */}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook" className="rounded-full bg-blue-600 p-3 text-white transition hover:scale-110 hover:bg-blue-500">
              <FaFacebookF size={20} />
            </a>

            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram" className="rounded-full bg-pink-600 p-3 text-white transition hover:scale-110 hover:bg-pink-500">
              <FaInstagram size={20} />
            </a>

            <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok" title="TikTok" className="rounded-full bg-black p-3 text-white transition hover:scale-110">
              <SiTiktok size={20} />
            </a>

            <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub" className="rounded-full bg-slate-700 p-3 text-white transition hover:scale-110 hover:bg-slate-600">
              <FaGithub size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
