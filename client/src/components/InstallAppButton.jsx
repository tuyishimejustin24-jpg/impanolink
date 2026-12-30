import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'

const apkUrl =
  'https://github.com/tuyishimejustin24-jpg/impanolink/releases/latest/download/ImpanoLink.apk'
const apkBuildsUrl =
  'https://github.com/tuyishimejustin24-jpg/impanolink/actions/workflows/android-apk.yml'

export default function InstallAppButton({ compact = false }) {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [showInstructions, setShowInstructions] = useState(false)
  const [isInstalled, setIsInstalled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(display-mode: standalone)').matches
  )

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const handleInstalled = () => {
      setIsInstalled(true)
      setInstallPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const installApp = async () => {
    if (!installPrompt) {
      setShowInstructions(true)
      return
    }

    await installPrompt.prompt()
    setInstallPrompt(null)
  }

  if (isInstalled) return null

  return (
    <>
      <button
        type="button"
        onClick={installApp}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#FF763E]/50 px-3 py-2 text-sm font-semibold text-[#FFAD86] transition hover:bg-[#FF763E]/10 ${
          compact ? 'w-full' : ''
        }`}
      >
        <Download size={17} />
        Install app
      </button>

      {showInstructions && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowInstructions(false)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-app-title"
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 text-white shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close installation instructions"
              onClick={() => setShowInstructions(false)}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-300 hover:bg-white/10"
            >
              <X size={18} />
            </button>
            <h2 id="install-app-title" className="pr-10 text-xl font-bold">
              Install ImpanoLink
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-6 text-gray-300">
              <p>
                <strong className="text-white">Android:</strong> use Chrome’s
                menu and choose “Install app” or “Add to Home screen”.
              </p>
              <p>
                <strong className="text-white">iPhone:</strong> in Safari, tap
                Share, then “Add to Home Screen”.
              </p>
            </div>
            <a
              href={apkUrl}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF763E] px-4 py-3 font-bold text-[#111111] transition hover:bg-orange-300"
            >
              <Download size={18} />
              Download Android APK
            </a>
            <a
              href={apkBuildsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-center text-sm text-[#FFAD86] underline underline-offset-4 hover:text-white"
            >
              View APK build downloads
            </a>
            <p className="mt-3 text-xs leading-5 text-gray-400">
              Only install APK files you trust. Android may ask you to allow
              installation from your browser.
            </p>
          </section>
        </div>
      )}
    </>
  )
}
