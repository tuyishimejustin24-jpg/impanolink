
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
} from 'lucide-react'

export default function ImpanoLinkAI() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  const suggestions = [
    'What is ImpanoLink?',
    'Who founded ImpanoLink?',
    'How can I add my service?',
    'How can I find talented people?',
  ]

  function getAnswer(question) {
    const q = question.toLowerCase()

    if (q.includes('what is impanolink')) {
      return 'ImpanoLink is a digital platform that connects talented people with opportunities and customers looking for different services. Its mission is to help people showcase their skills, grow, and access opportunities.'
    }

    if (
      q.includes('founder') ||
      q.includes('who made you') ||
      q.includes('who created impanolink')
    ) {
      return 'ImpanoLink was founded by Tuyishime Justin. The project aims to connect skills with opportunities and help talented people become visible.'
    }

    if (q.includes('service') || q.includes('add my service')) {
      return 'You can visit the Services section, explore available categories, and add your own service. This helps customers discover your skills and contact you.'
    }

    if (q.includes('register') || q.includes('sign up')) {
      return 'You can create an account through the Register page. Follow the registration steps to start using ImpanoLink.'
    }

    if (q.includes('talent') || q.includes('skill')) {
      return 'ImpanoLink helps talented people showcase their abilities, connect with customers, and discover new opportunities.'
    }

    if (q.includes('live') || q.includes('show')) {
      return 'The ImpanoLink Live Talent Show is designed to give performers an opportunity to showcase their talents and reach a wider audience.'
    }

    if (q.includes('mission') || q.includes('purpose')) {
      return 'Our mission is to connect skills with opportunities, promote talent, support creativity, and make it easier for people to find the services they need.'
    }

    if (q.includes('contact') || q.includes('support')) {
      return 'You can visit the Contact page on ImpanoLink to find ways to reach the platform team.'
    }

    return 'Thank you for your question! I am ImpanoLink AI. I can help explain the platform, its mission, services, registration, and talent opportunities. I do not have verified information about this particular question yet.'
  }

  function sendMessage(text = input) {
    const question = text.trim()
    if (!question || loading) return

    setMessages(prev => [...prev, { role: 'user', text: question }])
    setInput('')
    setLoading(true)

    setTimeout(() => {
      const answer = getAnswer(question)
      setMessages(prev => [...prev, { role: 'ai', text: answer }])
      setLoading(false)
    }, 700)
  }

  function newChat() {
    setMessages([])
    setInput('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-white to-purple-100 px-3 py-5 md:px-8">
      <div className="mx-auto flex min-h-[88vh] max-w-6xl overflow-hidden rounded-3xl border border-pink-100 bg-white shadow-2xl">

        <aside className="hidden w-72 flex-col bg-gradient-to-b from-pink-600 to-purple-700 p-6 text-white md:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-3">
              <Bot size={28} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold">ImpanoLink</h2>
              <p className="text-xs text-pink-100">AI Assistant</p>
            </div>
          </div>

          <button
            onClick={newChat}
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

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-pink-100 px-5 py-4 md:px-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-pink-100 p-3 text-pink-600">
                <Bot size={25} />
              </div>
              <div>
                <h1 className="font-extrabold text-gray-800">
                  ImpanoLink AI
                </h1>
                <p className="text-xs text-green-600">● AI Assistant</p>
              </div>
            </div>

            <button
              onClick={newChat}
              className="rounded-xl border border-pink-200 px-3 py-2 text-sm font-semibold text-pink-600 hover:bg-pink-50"
            >
              <span className="flex items-center gap-2">
                <Plus size={16} /> New Chat
              </span>
            </button>
          </header>

          <section className="flex flex-1 flex-col overflow-y-auto px-4 py-6 md:px-10">
            {messages.length === 0 ? (
              <div className="m-auto w-full max-w-2xl py-8 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-xl shadow-pink-200">
                  <Sparkles size={38} />
                </div>

                <p className="mb-2 text-sm font-bold text-pink-600">
                  WELCOME TO IMPANOLINK
                </p>

                <h2 className="text-3xl font-black text-gray-800 md:text-4xl">
                  Hello! <span className="text-pink-600">How can I help you?</span>
                </h2>

                <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-gray-500">
                  I am ImpanoLink AI. Ask me about our platform, services,
                  talents, opportunities, and how ImpanoLink works.
                </p>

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
                      }`}
                    >
                      {message.text}
                    </div>

                    {message.role === 'user' && (
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-purple-100 p-2 text-purple-700">
                        <User size={20} />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3 text-sm text-pink-600">
                    <Bot size={22} />
                    ImpanoLink AI is thinking...
                  </div>
                )}
              </div>
            )}
          </section>

          <footer className="border-t border-pink-100 bg-white p-4 md:px-8">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-center gap-3 rounded-2xl border-2 border-pink-200 bg-pink-50/50 p-2 transition focus-within:border-pink-500">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') sendMessage()
                  }}
                  placeholder="Ask anything about ImpanoLink..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                />

                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  className="rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 p-3 text-white shadow-lg transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={19} />
                </button>
              </div>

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
