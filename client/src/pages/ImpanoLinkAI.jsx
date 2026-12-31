
import { useState } from 'react'
import {
  Bot,
  Send,
  Sparkles,
  User,
  Plus,
  MessageCircle,
  Lightbulb,
  Heart,
  ArrowRight,
  Phone,
} from 'lucide-react'
import { apiRequest } from '../api'
import justinPhoto from '../assets/justin.webp'

const supportPhone = '+250723083227'

export default function ImpanoLinkAI() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [takingLonger, setTakingLonger] = useState(false)
  const [error, setError] = useState('')

  const suggestions = [
    'ImpanoLink ni iki?',
    'Ni nde washinze ImpanoLink?',
    'How can I add my service?',
    'How do I create an account?',
  ]

  async function sendMessage(text = input) {
    const question = text.trim()
    if (!question || loading) return

    const completedMessages = []
    for (let index = 0; index < messages.length - 1; index += 1) {
      if (
        messages[index].role === 'user' &&
        messages[index + 1].role === 'ai'
      ) {
        completedMessages.push(messages[index], messages[index + 1])
        index += 1
      }
    }

    const conversation = [...messages, { role: 'user', text: question }]
    const history = [
      ...completedMessages.slice(-8),
      conversation[conversation.length - 1],
    ]
      .map(message => ({
        role: message.role === 'ai' ? 'model' : 'user',
        text: message.text,
      }))
    if (history[0]?.role === 'model') history.shift()

    setMessages(conversation)
    setInput('')
    setError('')
    setLoading(true)
    const slowResponseTimer = window.setTimeout(
      () => setTakingLonger(true),
      2000
    )

    try {
      const result = await apiRequest('/api/ai/chat', {
        method: 'POST',
        auth: false,
        body: { messages: history },
      })

      if (typeof result?.answer !== 'string' || !result.answer.trim()) {
        throw new Error('ImpanoLink AI returned an empty response.')
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'ai',
          text: result.answer.trim(),
          sources: Array.isArray(result.sources) ? result.sources : [],
        },
      ])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      window.clearTimeout(slowResponseTimer)
      setLoading(false)
      setTakingLonger(false)
    }
  }

  function newChat() {
    setMessages([])
    setInput('')
    setError('')
  }

  return (
    <div className="h-dvh overflow-hidden bg-gradient-to-br from-pink-100 via-white to-purple-100 p-2 md:p-4">
      <div className="mx-auto flex h-full min-h-0 max-w-6xl overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-2xl">

        <aside className="hidden w-72 shrink-0 flex-col bg-gradient-to-b from-pink-600 to-purple-700 p-6 text-white md:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-3">
              <img src="/favicon.svg" alt="" className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold">ImpanoLink</h2>
              <p className="text-xs text-pink-100">AI Assistant</p>
            </div>
          </div>

          <button
            onClick={newChat}
            disabled={loading}
            className="mt-10 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 font-bold text-pink-700 transition hover:bg-pink-100"
          >
            <Plus size={19} /> New Chat
          </button>

          <div className="mt-10">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-pink-200">
              About ImpanoLink
            </p>
            <div className="space-y-4 text-sm text-white/90">
              <p className="flex items-center gap-3">
                <Heart size={17} /> Our Mission
              </p>
              <p className="flex items-center gap-3">
                <Sparkles size={17} /> Discover Talents
              </p>
              <p className="flex items-center gap-3">
                <MessageCircle size={17} /> Ask ImpanoLink AI
              </p>
            </div>
          </div>

          <div className="mt-auto rounded-2xl bg-white/15 p-4">
            <Sparkles size={22} className="mb-2" />
            <p className="text-sm font-bold">Your Talent Matters!</p>
            <p className="mt-1 text-xs text-pink-100">
              Connecting Skills with Opportunities.
            </p>
          </div>
        </aside>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-pink-100 px-5 py-4 md:px-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
                <Bot size={25} />
              </div>
              <div>
                <h1 className="font-extrabold text-gray-800">
                  ImpanoLink AI
                </h1>
                <p className="text-xs text-green-600">Gemini AI Assistant</p>
              </div>
            </div>

            <button
              onClick={newChat}
              disabled={loading}
              className="rounded-xl border border-pink-200 px-3 py-2 text-sm font-semibold text-pink-600 hover:bg-pink-50"
            >
              <span className="flex items-center gap-2">
                <Plus size={16} /> New Chat
              </span>
            </button>
          </header>

          <section className="min-h-0 flex flex-1 flex-col overflow-y-auto px-4 py-4 md:px-10 md:py-6">
            {messages.length === 0 ? (
              <div className="m-auto w-full max-w-2xl py-4 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-xl shadow-pink-200">
                  <Sparkles size={38} />
                </div>

                <p className="mb-2 text-sm font-bold text-pink-600">
                  WELCOME TO IMPANOLINK
                </p>

                <h2 className="text-3xl font-black text-gray-800 md:text-4xl">
                  Muraho! <span className="text-pink-600">How can I help you?</span>
                </h2>

                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-gray-500">
                  Ask in Kinyarwanda, English, French, Swahili, or another
                  language you prefer. I can guide you through ImpanoLink,
                  share what I know about its founder, and help with software
                  development questions.
                </p>

                <div className="mx-auto mt-6 flex max-w-sm items-center gap-4 rounded-2xl border border-pink-100 bg-white p-3 text-left shadow-sm">
                  <img
                    src={justinPhoto}
                    alt="Tuyishime Justin, founder of ImpanoLink"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-pink-600">
                      Founder of ImpanoLink
                    </p>
                    <p className="font-bold text-gray-800">Tuyishime Justin</p>
                    <p className="text-xs text-gray-500">Rwanda</p>
                  </div>
                </div>

                <div className="mt-9 grid gap-3 text-left sm:grid-cols-2">
                  {suggestions.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => sendMessage(item)}
                      className="group flex items-center justify-between rounded-2xl border border-pink-100 bg-pink-50/60 p-4 text-sm font-semibold text-gray-700 transition hover:-translate-y-1 hover:border-pink-300 hover:bg-pink-100"
                    >
                      {item}
                      <ArrowRight size={17} className="text-pink-500 transition group-hover:translate-x-1" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto w-full max-w-3xl space-y-6">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.role === 'ai' && (
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 p-2 text-white">
                        <Bot size={20} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                        message.role === 'user'
                          ? 'rounded-br-sm bg-pink-600 text-white'
                          : 'rounded-bl-sm border border-pink-100 bg-pink-50 text-gray-700'
                      } whitespace-pre-wrap`}
                    >
                      {message.text}
                      {message.sources?.length > 0 && (
                        <div className="mt-3 border-t border-pink-200 pt-2 text-xs">
                          <p className="mb-1 font-semibold">Sources</p>
                          <ul className="list-inside list-disc space-y-1">
                            {message.sources.map(source => (
                              <li key={source.url}>
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="break-all underline hover:text-pink-700"
                                >
                                  {source.title}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {message.role === 'user' && (
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-purple-100 p-2 text-purple-700">
                        <User size={20} />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div
                    role="status"
                    className="flex items-center gap-3 text-sm text-pink-600"
                  >
                    <Bot size={22} />
                    {takingLonger
                      ? 'This is taking longer than usual. I am preparing a concise answer...'
                      : 'ImpanoLink AI is thinking...'}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}
              </div>
            )}
          </section>

          <footer className="border-t border-pink-100 bg-white p-4 md:px-8">
            <div className="mx-auto max-w-3xl">
              <form
                onSubmit={event => {
                  event.preventDefault()
                  sendMessage()
                }}
                className="flex items-center gap-3 rounded-2xl border-2 border-pink-200 bg-pink-50/50 p-2 transition focus-within:border-pink-500"
              >
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  maxLength={2000}
                  placeholder="Ask in any language..."
                  aria-label="Ask ImpanoLink AI"
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                  className="rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 p-3 text-white shadow-lg transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={19} />
                </button>
              </form>

              <a
                href={`tel:${supportPhone}`}
                className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-pink-700 hover:text-purple-700"
              >
                <Phone size={16} />
                Need personal help? Call Justin: +250 723 083 227
              </a>

              <p className="mt-2 text-center text-xs leading-5 text-gray-500">
                Messages are sent to Google Gemini for replies. Do not share
                passwords, verification codes, or sensitive information. AI
                responses may be inaccurate.
              </p>

              <p className="mt-3 text-center text-xs text-gray-400">
                <Lightbulb size={13} className="mr-1 inline" />
                ImpanoLink AI • Connecting Skills with Opportunities
              </p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
