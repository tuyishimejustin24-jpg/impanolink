
import { useState } from 'react'
import {
  Radio,
  CalendarDays,
  Clock,
  Users,
  Send,
  Share2,
  Play,
  Mic2,
} from 'lucide-react'

export default function LiveShow() {
  const [comment, setComment] = useState('')
  const [liveMode, setLiveMode] = useState('watch')

  const [floatingReactions, setFloatingReactions] = useState([])
  const [floatingComments, setFloatingComments] = useState([])

  const [comments, setComments] = useState([
    { id: 1, name: 'Aline', message: 'Turagushyigikiye! ❤️👏' },
    { id: 2, name: 'Patrick', message: 'Impano nziza cyane! 🔥' },
  ])

  const reactions = ['😂', '❤️', '👏', '🔥', '😍', '👍', '🎉', '💯']

  // REGISTERED PERFORMERS
  const [performers] = useState(() => {
    return JSON.parse(
      localStorage.getItem('impanoPerformers') || '[]'
    )
  })

  // VOTING SYSTEM
  const [votes, setVotes] = useState(() => {
    const saved = JSON.parse(
      localStorage.getItem('impanoVotes') || '{}'
    )

    // Remove old Singer and Dancer votes
    delete saved.singer
    delete saved.dancer

    return saved
  })

  const [voted, setVoted] = useState(() => {
    const saved = JSON.parse(
      localStorage.getItem('impanoVoted') || '{}'
    )

    delete saved.singer
    delete saved.dancer

    return saved
  })

  const voteFor = (performerId) => {
    if (voted[performerId]) {
      alert('You have already voted for this performer!')
      return
    }

    const updatedVotes = {
      ...votes,
      [performerId]: (votes[performerId] || 0) + 1,
    }

    const updatedVoted = {
      ...voted,
      [performerId]: true,
    }

    setVotes(updatedVotes)
    setVoted(updatedVoted)

    localStorage.setItem(
      'impanoVotes',
      JSON.stringify(updatedVotes)
    )

    localStorage.setItem(
      'impanoVoted',
      JSON.stringify(updatedVoted)
    )
  }

  const totalVotes = Object.values(votes).reduce(
    (total, count) => total + count,
    0
  )

  const resetVotes = () => {
    setVotes({})
    setVoted({})

    localStorage.removeItem('impanoVotes')
    localStorage.removeItem('impanoVoted')
  }

  // SEND REACTION
  const sendReaction = (emoji) => {
    const id = Date.now() + Math.random()

    setFloatingReactions((previous) => [
      ...previous,
      {
        id,
        emoji,
        left: `${20 + Math.random() * 60}%`,
      },
    ])
  }

  // SEND COMMENT
  const sendComment = (e) => {
    e.preventDefault()

    if (!comment.trim()) return

    const newComment = {
      id: Date.now(),
      name: 'Guest',
      message: comment,
    }

    setComments((previous) => [
      ...previous,
      newComment,
    ])

    setFloatingComments((previous) => [
      ...previous,
      newComment,
    ])

    setComment('')
  }

  // SHARE LIVE SHOW
  const shareLiveShow = async () => {
    const url = window.location.origin + '/live-show'

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'ImpanoLink Live Show',
          text: 'Join ImpanoLink Live Talent Show!',
          url,
        })
      } else {
        await navigator.clipboard.writeText(url)
        alert('Live Show link copied successfully!')
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        alert('Could not share the link. Please try again.')
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#C9D2FC] px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">

        {/* PAGE HEADER */}
        <div className="mb-8 text-center">
          <p className="font-bold tracking-widest text-orange-600">
            IMPANOLINK ENTERTAINMENT
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-5xl">
            Live Talent Show 🎤
          </h1>

          <p className="mt-3 text-slate-700">
            Discover talents, enjoy performances and support creators.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">

          {/* LEFT SECTION */}
          <section className="space-y-5 lg:col-span-2">

            {/* WATCH AND START LIVE */}
            <div className="mb-4 flex gap-3">
              <button
                type="button"
                onClick={() => setLiveMode('watch')}
                className={`flex-1 rounded-xl p-3 font-bold ${
                  liveMode === 'watch'
                    ? 'bg-[#FF763E] text-white'
                    : 'bg-white text-slate-700'
                }`}
              >
                <Play className="mr-2 inline" size={18} />
                Watch Live
              </button>

              <button
                type="button"
                onClick={() => setLiveMode('start')}
                className={`flex-1 rounded-xl p-3 font-bold ${
                  liveMode === 'start'
                    ? 'bg-[#FF763E] text-white'
                    : 'bg-white text-slate-700'
                }`}
              >
                <Radio className="mr-2 inline" size={18} />
                Start Live
              </button>
            </div>

            {/* PERFORMANCE STAGE */}
            <div className="overflow-hidden rounded-2xl bg-slate-950 shadow-xl">

              <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden text-white">

                <Radio size={55} className="mb-4 text-orange-400" />

                {/* FLOATING REACTIONS */}
                {floatingReactions.map((item) => (
                  <span
                    key={item.id}
                    className="pointer-events-none absolute bottom-4 z-20 animate-float-up text-4xl"
                    style={{ left: item.left }}
                  >
                    {item.emoji}
                  </span>
                ))}

                {/* FLOATING COMMENTS */}
                {floatingComments.map((item) => (
                  <div
                    key={item.id}
                    className="pointer-events-none absolute bottom-4 left-[10%] z-30 max-w-[80%] animate-float-up rounded-full bg-black/70 px-4 py-2 text-sm font-semibold text-white"
                  >
                    <span className="text-orange-400">
                      {item.name}:{' '}
                    </span>
                    {item.message}
                  </div>
                ))}

                {liveMode === 'watch' ? (
                  <>
                    <h2 className="mt-4 text-2xl font-bold">
                      Watch Live Performance
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      Live performances will appear here.
                    </p>

                    <Play
                      size={35}
                      className="mt-4 text-orange-400"
                    />
                  </>
                ) : (
                  <>
                    <h2 className="mt-4 text-2xl font-bold">
                      Start Your Performance 🎤
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      You are preparing to go live.
                    </p>

                    <button
                      type="button"
                      className="mt-4 rounded-xl bg-red-600 px-6 py-3 font-bold text-white"
                      onClick={() =>
                        alert('Live streaming will be available soon!')
                      }
                    >
                      <Radio className="mr-2 inline" size={18} />
                      Go Live
                    </button>
                  </>
                )}

              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-white">
                <div>
                  <h3 className="font-bold">
                    ImpanoLink Live Stage
                  </h3>

                  <p className="text-sm text-slate-400">
                    Weekly Talent Show
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Users size={18} />
                  0 viewers
                </div>
              </div>
            </div>

            {/* REACTIONS */}
            <div className="rounded-2xl bg-white p-5 shadow">
              <h3 className="mb-4 font-bold">
                Send a Reaction
              </h3>

              <div className="flex flex-wrap gap-3">
                {reactions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => sendReaction(emoji)}
                    className="rounded-xl bg-slate-100 p-3 text-2xl transition hover:scale-110 hover:bg-orange-100"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* COMMENTS */}
            <div className="rounded-2xl bg-white p-5 shadow">
              <h3 className="mb-4 font-bold">
                Comments 💬
              </h3>

              <div className="mb-4 max-h-64 space-y-3 overflow-y-auto">
                {comments.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-slate-100 p-3"
                  >
                    <p className="text-sm font-bold">
                      {item.name}
                    </p>

                    <p className="text-sm">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={sendComment}
                className="flex gap-2"
              >
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-orange-500"
                />

                <button
                  type="submit"
                  className="rounded-xl bg-[#FF763E] px-4 text-white"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>

          </section>

          {/* RIGHT SECTION */}
          <aside className="space-y-5">

            {/* SHOW SCHEDULE */}
            <div className="rounded-2xl bg-white p-5 shadow">
              <h3 className="mb-4 flex items-center gap-2 font-bold">
                <CalendarDays className="text-orange-500" />
                Show Schedule
              </h3>

              <p className="text-lg font-bold">
                Every Wednesday
              </p>

              <p className="mt-2 flex items-center gap-2 text-slate-600">
                <Clock size={18} />
                8:00 PM – Rwanda Time
              </p>

              <div className="mt-4 rounded-xl bg-orange-50 p-3 text-sm text-orange-800">
                Get ready for an evening full of talent!
              </div>
            </div>

            {/* UPCOMING PERFORMERS */}
            <div className="rounded-2xl bg-white p-5 shadow">

              <h3 className="mb-4 flex items-center gap-2 font-bold">
                <Mic2 className="text-orange-500" />
                Upcoming Performers
              </h3>

              {performers.length === 0 ? (
                <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-500">
                  No performers registered yet.
                </p>
              ) : (
                <div className="space-y-3">

                  {performers.map((performer) => {
                    const performerVotes =
                      votes[performer.id] || 0

                    const percentage =
                      totalVotes > 0
                        ? (performerVotes / totalVotes) * 100
                        : 0

                    return (
                      <div
                        key={performer.id}
                        className="rounded-xl bg-slate-100 p-3"
                      >
                        <div className="flex items-center justify-between gap-3">

                          <div>
                            <p className="font-semibold">
                              {performer.fullName}
                            </p>

                            <p className="text-sm text-orange-600">
                              {performer.talent}
                            </p>

                            <p className="text-xs text-slate-500">
                              {performerVotes} votes
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => voteFor(performer.id)}
                            disabled={!!voted[performer.id]}
                            className="rounded-lg bg-[#FF763E] px-4 py-2 text-sm font-bold text-white disabled:bg-slate-400"
                          >
                            {voted[performer.id]
                              ? 'Voted ✓'
                              : 'Vote'}
                          </button>

                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-purple-600 transition-all"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>

                      </div>
                    )
                  })}

                </div>
              )}

              {/* VOTING RESULTS */}
              <div className="mt-4 rounded-xl bg-purple-50 p-4">

                <h4 className="mb-3 font-bold text-slate-800">
                  🏆 Voting Results
                </h4>

                <p className="text-sm text-slate-600">
                  Total votes: {totalVotes}
                </p>

                {totalVotes === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">
                    No votes yet. Be the first to vote!
                  </p>
                ) : performers.length > 0 ? (
                  <p className="mt-2 font-bold text-green-700">
                    🏆 Currently leading:{' '}
                    {
                      performers.reduce((best, performer) =>
                        (votes[performer.id] || 0) >
                        (votes[best.id] || 0)
                          ? performer
                          : best
                      , performers[0]).fullName
                    }
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        'Are you sure you want to reset all votes?'
                      )
                    ) {
                      resetVotes()
                    }
                  }}
                  className="mt-4 w-full rounded-xl border border-red-300 bg-white px-4 py-3 font-bold text-red-600 hover:bg-red-50"
                >
                  Reset Votes
                </button>

              </div>

            </div>

            {/* SHARE LIVE SHOW */}
            <button
              type="button"
              onClick={shareLiveShow}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF763E] p-4 font-bold text-white"
            >
              <Share2 size={19} />
              Share Live Show
            </button>

          </aside>
        </div>
      </div>
    </main>
  )
}
