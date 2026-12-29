import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock3,
  Heart,
  ImagePlus,
  MessageCircle,
  Send,
  Trash2,
  Video,
  X,
} from 'lucide-react'
import { apiRequest } from '../api'
import './Status.css'

function readSessionUser() {
  try {
    const savedUser = sessionStorage.getItem('impanolink_user')
    return savedUser ? JSON.parse(savedUser) : null
  } catch {
    sessionStorage.removeItem('impanolink_user')
    return null
  }
}

function timeRemaining(expiresAt) {
  const remainingMs = new Date(expiresAt).getTime() - Date.now()
  if (remainingMs <= 0) return 'Expired'

  const hours = Math.floor(remainingMs / (60 * 60 * 1000))
  const minutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000))
  return hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`
}

export default function Status() {
  const navigate = useNavigate()
  const [currentUser] = useState(readSessionUser)
  const [statuses, setStatuses] = useState([])
  const [text, setText] = useState('')
  const [selectedMedia, setSelectedMedia] = useState(null)
  const [commentDrafts, setCommentDrafts] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [isPublishing, setIsPublishing] = useState(false)
  const [error, setError] = useState('')
  const mediaInputRef = useRef(null)

  useEffect(() => {
    if (!sessionStorage.getItem('impanolink_token') || !currentUser) {
      navigate('/login', { replace: true })
      return undefined
    }

    let isMounted = true
    const loadStatuses = async () => {
      try {
        const result = await apiRequest('/api/status')
        if (isMounted) setStatuses(result.statuses || [])
      } catch (requestError) {
        if (isMounted) setError(requestError.message)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadStatuses()
    const intervalId = window.setInterval(loadStatuses, 60_000)
    return () => {
      isMounted = false
      window.clearInterval(intervalId)
    }
  }, [currentUser, navigate])

  useEffect(() => {
    return () => {
      if (selectedMedia?.previewUrl) {
        URL.revokeObjectURL(selectedMedia.previewUrl)
      }
    }
  }, [selectedMedia])

  async function publishStatus(event) {
    event.preventDefault()
    const trimmedText = text.trim()
    if (!trimmedText && !selectedMedia) return

    setIsPublishing(true)
    setError('')
    try {
      const formData = new FormData()
      if (trimmedText) formData.append('text', trimmedText)
      if (selectedMedia) formData.append('media', selectedMedia.file)

      const result = await apiRequest('/api/status', {
        method: 'POST',
        body: formData,
      })
      setStatuses(previous => [result.status, ...previous])
      setText('')
      setSelectedMedia(null)
      if (mediaInputRef.current) mediaInputRef.current.value = ''
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsPublishing(false)
    }
  }

  async function toggleLike(status) {
    try {
      const result = await apiRequest(`/api/status/${status.id}/like`, {
        method: 'POST',
      })
      setStatuses(previous =>
        previous.map(item =>
          item.id === status.id
            ? { ...item, liked: result.liked, likes: result.likes }
            : item
        )
      )
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function sendComment(event, status) {
    event.preventDefault()
    const commentText = (commentDrafts[status.id] || '').trim()
    if (!commentText) return

    try {
      const result = await apiRequest(`/api/status/${status.id}/comments`, {
        method: 'POST',
        body: { text: commentText },
      })
      setStatuses(previous =>
        previous.map(item =>
          item.id === status.id
            ? {
                ...item,
                comments: [...item.comments, result.comment].slice(-20),
                comment_count: item.comment_count + 1,
              }
            : item
        )
      )
      setCommentDrafts(previous => ({ ...previous, [status.id]: '' }))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteStatus(status) {
    try {
      await apiRequest(`/api/status/${status.id}`, { method: 'DELETE' })
      setStatuses(previous => previous.filter(item => item.id !== status.id))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function chooseMedia(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 20 * 1024 * 1024) {
      setError('Status photos and videos must be 20 MB or smaller.')
      event.target.value = ''
      return
    }

    setError('')
    setSelectedMedia({
      file,
      previewUrl: URL.createObjectURL(file),
    })
  }

  return (
    <main className="status-page">
      <section className="status-shell">
        <header className="status-heading">
          <div>
            <p className="status-eyebrow">IMPANOLINK COMMUNITY</p>
            <h1>Status</h1>
            <p>Share a moment with ImpanoLink users. Status updates disappear after 24 hours.</p>
          </div>
          <span className="status-expiry-note"><Clock3 size={16} /> 24 hours</span>
        </header>

        {error && (
          <div className="status-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
              <X size={18} />
            </button>
          </div>
        )}

        <form className="status-composer" onSubmit={publishStatus}>
          <div className="status-composer-heading">
            <span className="status-avatar">{currentUser?.full_name?.[0]?.toUpperCase() || 'I'}</span>
            <div>
              <strong>Share a status</strong>
              <small>Visible to all signed-in ImpanoLink users</small>
            </div>
          </div>
          <textarea
            value={text}
            onChange={event => setText(event.target.value)}
            maxLength={500}
            placeholder="What would you like to share?"
            rows={3}
          />
          {selectedMedia?.previewUrl && (
            <div className="status-preview">
              {selectedMedia.file.type.startsWith('video/')
                ? <video src={selectedMedia.previewUrl} controls playsInline />
                : <img src={selectedMedia.previewUrl} alt="Status preview" />}
              <button
                type="button"
                aria-label="Remove selected media"
                onClick={() => {
                  setSelectedMedia(null)
                  if (mediaInputRef.current) mediaInputRef.current.value = ''
                }}
              >
                <X size={18} />
              </button>
            </div>
          )}
          <div className="status-composer-footer">
            <input
              ref={mediaInputRef}
              className="status-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
              onChange={chooseMedia}
            />
            <button
              type="button"
              className="status-media-button"
              onClick={() => mediaInputRef.current?.click()}
            >
              <ImagePlus size={18} /> Photo
              <Video size={17} /> Video
            </button>
            <span className="status-character-count">{text.length}/500</span>
            <button
              type="submit"
              className="status-publish-button"
              disabled={isPublishing || (!text.trim() && !selectedMedia)}
            >
              <Send size={17} /> {isPublishing ? 'Publishing…' : 'Share status'}
            </button>
          </div>
        </form>

        <section className="status-feed" aria-label="Recent statuses">
          <h2>Recent statuses</h2>
          {isLoading ? (
            <p className="status-empty">Loading statuses…</p>
          ) : statuses.length === 0 ? (
            <p className="status-empty">No statuses yet. Share the first one.</p>
          ) : (
            statuses.map(status => (
              <article className="status-card" key={status.id}>
                <header className="status-card-header">
                  <span className="status-avatar">{status.user.name?.[0]?.toUpperCase() || 'I'}</span>
                  <div className="status-author">
                    <strong>{status.user.name}</strong>
                    <small>
                      {new Date(status.created_at).toLocaleString()} · {timeRemaining(status.expires_at)}
                    </small>
                  </div>
                  {status.user.id === currentUser?.id && (
                    <button
                      type="button"
                      className="status-delete-button"
                      onClick={() => deleteStatus(status)}
                      aria-label="Delete status"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </header>
                {status.text && <p className="status-card-text">{status.text}</p>}
                {status.media_type === 'image' && (
                  <img className="status-card-media" src={status.media_url} alt={`Status by ${status.user.name}`} />
                )}
                {status.media_type === 'video' && (
                  <video className="status-card-media" src={status.media_url} controls playsInline />
                )}
                <div className="status-card-actions">
                  <button
                    type="button"
                    className={status.liked ? 'liked' : ''}
                    onClick={() => toggleLike(status)}
                  >
                    <Heart size={18} fill={status.liked ? 'currentColor' : 'none'} />
                    {status.likes} {status.likes === 1 ? 'like' : 'likes'}
                  </button>
                  <span><MessageCircle size={18} /> {status.comment_count} comments</span>
                </div>
                <div className="status-comments">
                  {status.comments.map(comment => (
                    <p className="status-comment" key={comment.id}>
                      <strong>{comment.user.name}</strong> {comment.text}
                    </p>
                  ))}
                  <form onSubmit={event => sendComment(event, status)}>
                    <input
                      value={commentDrafts[status.id] || ''}
                      onChange={event =>
                        setCommentDrafts(previous => ({
                          ...previous,
                          [status.id]: event.target.value,
                        }))
                      }
                      maxLength={500}
                      placeholder="Write a comment…"
                    />
                    <button
                      type="submit"
                      aria-label="Send comment"
                      disabled={!(commentDrafts[status.id] || '').trim()}
                    >
                      <Send size={17} />
                    </button>
                  </form>
                </div>
              </article>
            ))
          )}
        </section>
      </section>
    </main>
  )
}
