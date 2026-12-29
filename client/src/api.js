export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : window.location.origin)
).replace(/\/+$/, '')

export async function apiRequest(
  path,
  { auth = true, headers = {}, ...options } = {}
) {
  const requestHeaders = new Headers(headers)
  const token = auth ? sessionStorage.getItem('impanolink_token') : null

  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`)
  }

  let body = options.body
  if (body && !(body instanceof FormData) && typeof body !== 'string') {
    requestHeaders.set('Content-Type', 'application/json')
    body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: requestHeaders,
      body,
    })
  } catch {
    throw new Error(
      `Cannot connect to the ImpanoLink server at ${API_BASE_URL}.`
    )
  }

  const text = await response.text()
  let payload = null

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      throw new Error('The server returned an invalid response.')
    }
  }

  if (!response.ok) {
    const error = new Error(payload?.error || 'The request failed.')
    error.status = response.status
    throw error
  }

  return payload
}

export function saveAuthSession({ token, user }) {
  if (!token || !user) {
    throw new Error('The server did not return a valid login session.')
  }

  sessionStorage.setItem('impanolink_token', token)
  sessionStorage.setItem('impanolink_user', JSON.stringify(user))
  sessionStorage.removeItem('impanolink_demo_logged_in')
  sessionStorage.removeItem('impanolink_demo_user')
  localStorage.removeItem('impanolink_demo_user')
}

export function getChatPathAfterAuth() {
  const inviteCode = sessionStorage.getItem('impanolink_pending_invite')
  sessionStorage.removeItem('impanolink_pending_invite')

  return inviteCode
    ? `/chat?invite=${encodeURIComponent(inviteCode)}`
    : '/chat'
}
