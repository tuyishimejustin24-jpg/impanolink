
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import { API_BASE_URL, apiRequest } from '../api'
import i18n from '../i18n'
import {
  Handshake,
  Search,
  Users,
  Send,
  Bell,
  Settings,
  HelpCircle,
  Plus,
  Phone,
  Video,
  MoreVertical,
  Smile,
  Paperclip,
  Image,
  Mic,
  Share2,
  Info,
  LogOut,
  X,
  MessageCircle,
  UserPlus,
  ArrowLeft,
} from 'lucide-react'
import './GroupChat.css'

const stickers = [
  '😂', '🤣', '😍', '🥰', '😘', '😎',
  '🤩', '🥳', '😭', '😅', '😇', '🤗',
  '❤️', '🧡', '💛', '💚', '💙', '💜',
  '💕', '💖', '💗', '💞', '💯', '💥',
  '👍', '👎', '👏', '🙌', '🤝', '🙏',
  '🔥', '🎉', '🎊', '🏆', '⭐', '🌟',
  '🚀', '💪', '🌹', '🌻', '🎵', '🎶',
  '🤔', '😴', '😱', '🥺', '😜', '🤪',
  '👋', '✌️', '🤞', '💃', '🕺', '🎂',
]

const defaultSettings = {
  displayName: '',
  talent: '',
  bio: '',
  language: 'Kinyarwanda',
  notifications: true,
  sounds: true,
  enterToSend: true,
  onlineStatus: true,
  privacy: 'Everyone',
}

function readSettings(storageKey, fallback) {
  try {
    const savedSettings = JSON.parse(localStorage.getItem(storageKey) || '{}')
    return { ...fallback, ...savedSettings }
  } catch {
    return fallback
  }
}

function readSessionUser() {
  try {
    const savedUser = sessionStorage.getItem('impanolink_user')
    return savedUser ? JSON.parse(savedUser) : null
  } catch {
    sessionStorage.removeItem('impanolink_user')
    return null
  }
}

function formatMessage(item, currentUserId) {
  const sentAt = new Date(item.created_at)

  return {
    id: item.id,
    group_id: item.group_id,
    sender_id: item.sender_id,
    created_at: item.created_at,
    name: item.sender_name || 'User',
    avatar: item.sender_id === currentUserId ? '👨🏽' : '👤',
    color: item.sender_id === currentUserId ? 'blue' : 'green',
    text: item.message,
    reactions: item.reactions || [],
    time: Number.isNaN(sentAt.getTime())
      ? ''
      : sentAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }
}

function formatDirectMessage(item, currentUserId) {
  const sentAt = new Date(item.created_at)

  return {
    ...item,
    own: item.sender_id === currentUserId,
    time: Number.isNaN(sentAt.getTime())
      ? ''
      : sentAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }
}

function formatGroup(group) {
  return {
    ...group,
    icon: '💬',
    members: group.member_count || 1,
    unread: 0,
    online: true,
  }
}

function mergeMessages(existing, incoming) {
  const byId = new Map(existing.map(item => [String(item.id), item]))
  incoming.forEach(item => byId.set(String(item.id), item))

  return [...byId.values()].sort(
    (left, right) =>
      new Date(left.created_at).getTime() - new Date(right.created_at).getTime()
  )
}

function playNotificationSound() {
  if (typeof window.AudioContext !== 'function') return

  const context = new window.AudioContext()
  const oscillator = context.createOscillator()
  const volume = context.createGain()
  const now = context.currentTime

  oscillator.frequency.setValueAtTime(660, now)
  volume.gain.setValueAtTime(0.08, now)
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
  oscillator.connect(volume)
  volume.connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + 0.18)
  oscillator.addEventListener('ended', () => context.close(), { once: true })
}

export default function GroupChat() {
  const navigate = useNavigate()
  const [currentUser] = useState(readSessionUser)
  const token = sessionStorage.getItem('impanolink_token')
  const settingsStorageKey = `impanolink_chat_settings_${currentUser?.id || currentUser?.email || 'user'}`
  const mutedStorageKey = `impanolink_muted_groups_${currentUser?.id || currentUser?.email || 'user'}`
  const userSettingsFallback = {
    ...defaultSettings,
    displayName: currentUser?.full_name || 'ImpanoLink User',
  }
  const [activeTab, setActiveTab] = useState('chat')
  const [activeCall, setActiveCall] = useState(null) // 'Voice Call' | 'Video Call' | null
  const [groups, setGroups] = useState([])
  const [activeGroup, setActiveGroup] = useState(null)
  const [messages, setMessages] = useState([])
  const [directConversations, setDirectConversations] = useState([])
  const [activeDirectUser, setActiveDirectUser] = useState(null)
  const [directMessages, setDirectMessages] = useState([])
  const [directDraft, setDirectDraft] = useState('')
  const [isLoadingDirect, setIsLoadingDirect] = useState(false)
  const [groupMembers, setGroupMembers] = useState([])
  const [onlineUserIds, setOnlineUserIds] = useState([])
  const [userSettings, setUserSettings] = useState(() =>
    readSettings(settingsStorageKey, userSettingsFallback)
  )
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [isLoadingGroups, setIsLoadingGroups] = useState(true)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [connectionState, setConnectionState] = useState('connecting')
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState([])
  const [userNotifications, setUserNotifications] = useState([])
  const [showInfo, setShowInfo] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newGroup, setNewGroup] = useState('')
  const [showProfile, setShowProfile] = useState(null)
  const [showMenu, setShowMenu] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [showStickers, setShowStickers] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const [showAddMembers, setShowAddMembers] = useState(false)
  const [showGroupDetails, setShowGroupDetails] = useState(false)
  const [showGroupActions, setShowGroupActions] = useState(false)
  const [mutedGroups, setMutedGroups] = useState(() =>
    readSettings(mutedStorageKey, {})
  )
  const socketRef = useRef(null)
  const activeDirectUserRef = useRef(null)

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(search.toLowerCase())
  )
  const selectedGroup = activeGroup || {
    id: null,
    name: 'Select a group',
    icon: '💬',
    members: 0,
  }
  const muted = Boolean(mutedGroups[activeGroup?.id])
  const unreadDirectCount = directConversations.reduce(
    (total, conversation) => total + (conversation.unread_count || 0),
    0
  )

  const handleRequestError = useCallback(error => {
    setNotice(error.message)

    if (error.status === 401) {
      sessionStorage.removeItem('impanolink_token')
      sessionStorage.removeItem('impanolink_user')
      navigate('/login', { replace: true })
    }
  }, [navigate])

  function selectTab(tab) {
    setActiveTab(tab)
    setShowSidebar(false)
  }

  useEffect(() => {
    activeDirectUserRef.current = activeDirectUser
  }, [activeDirectUser])

  useEffect(() => {
    if (!token || !currentUser) {
      const inviteCode = new URLSearchParams(window.location.search).get('invite')
      if (inviteCode) {
        sessionStorage.setItem('impanolink_pending_invite', inviteCode)
      }
      navigate('/login', { replace: true })
      return
    }

    let isMounted = true
    const loadGroups = async () => {
      setIsLoadingGroups(true)
      const inviteCode = new URLSearchParams(window.location.search).get('invite')
      let joinedGroupId = null

      if (inviteCode) {
        try {
          const joinResult = await apiRequest('/api/chat/groups/join', {
            method: 'POST',
            body: { invite_code: inviteCode },
          })
          joinedGroupId = joinResult.group.id
          if (isMounted) setNotice('You joined the group.')
        } catch (error) {
          if (isMounted) handleRequestError(error)
        }
      }

      try {
        const result = await apiRequest('/api/chat/groups')
        if (!isMounted) return

        const loadedGroups = (result.groups || []).map(formatGroup)
        setGroups(loadedGroups)
        setActiveGroup(previous =>
          loadedGroups.find(group => group.id === joinedGroupId) ||
          loadedGroups.find(group => group.id === previous?.id) ||
          loadedGroups[0] ||
          null
        )
        if (inviteCode) navigate('/chat', { replace: true })
      } catch (error) {
        if (isMounted) handleRequestError(error)
      } finally {
        if (isMounted) setIsLoadingGroups(false)
      }
    }

    loadGroups()
    return () => {
      isMounted = false
    }
  }, [token, currentUser, handleRequestError, navigate])

  useEffect(() => {
    if (!token || !currentUser) return undefined
    let isMounted = true

    apiRequest('/api/auth/me')
      .then(result => {
        if (!isMounted) return
        const serverSettings = result.user?.chat_settings || {}
        setUserSettings(previous => ({
          ...previous,
          ...serverSettings,
          displayName:
            serverSettings.displayName ||
            result.user?.full_name ||
            previous.displayName,
        }))
        const languageCode =
          serverSettings.language === 'English' ? 'en' : 'rw'
        i18n.changeLanguage(languageCode)
        localStorage.setItem('impanolink_language', languageCode)
      })
      .catch(error => {
        if (isMounted) handleRequestError(error)
      })

    return () => {
      isMounted = false
    }
  }, [token, currentUser, handleRequestError])

  useEffect(() => {
    if (!token || !currentUser) return undefined
    let isMounted = true

    Promise.all([
      apiRequest('/api/chat/direct'),
      apiRequest('/api/notifications'),
    ])
      .then(([directResult, notificationResult]) => {
        if (!isMounted) return
        setDirectConversations(directResult.conversations || [])
        setUserNotifications(notificationResult.notifications || [])
      })
      .catch(error => {
        if (isMounted) handleRequestError(error)
      })

    return () => {
      isMounted = false
    }
  }, [token, currentUser, handleRequestError])

  useEffect(() => {
    if (!activeGroup?.id || !token) {
      return
    }

    let isMounted = true

    const loadGroupData = async () => {
      setIsLoadingMessages(true)
      try {
        const [messageResult, memberResult] = await Promise.all([
          apiRequest(`/api/chat/groups/${activeGroup.id}/messages`),
          apiRequest(`/api/chat/groups/${activeGroup.id}/members`),
        ])

        if (!isMounted) return

        const loadedMessages = (messageResult.messages || []).map(item =>
          formatMessage(item, currentUser?.id)
        )
        setMessages(previous => mergeMessages(previous, loadedMessages))
        setGroupMembers(memberResult.members || [])
      } catch (error) {
        if (isMounted) handleRequestError(error)
      } finally {
        if (isMounted) setIsLoadingMessages(false)
      }
    }

    loadGroupData()
    return () => {
      isMounted = false
    }
  }, [activeGroup?.id, currentUser?.id, handleRequestError, token])

  useEffect(() => {
    if (!token || !currentUser) return undefined

    const groupId = activeGroup?.id
    const socket = io(API_BASE_URL, { auth: { token } })
    socketRef.current = socket

    socket.on('connect', () => {
      if (!groupId) return
      setConnectionState('connected')
      socket.emit('group:join', groupId, result => {
        if (result?.error) {
          setConnectionState('error')
          setNotice(result.error)
          return
        }
        setOnlineUserIds(result.online_user_ids || [])

        apiRequest(`/api/chat/groups/${groupId}/messages`)
          .then(messageResult => {
            const restoredMessages = (messageResult.messages || []).map(item =>
              formatMessage(item, currentUser?.id)
            )
            setMessages(previous => mergeMessages(previous, restoredMessages))
          })
          .catch(handleRequestError)
      })
    })

    socket.on('group:message', item => {
      if (!groupId || item.group_id !== groupId) return
      const incomingMessage = formatMessage(item, currentUser?.id)
      setMessages(previous => mergeMessages(previous, [incomingMessage]))
      if (
        item.sender_id !== currentUser?.id &&
        userSettings.notifications &&
        !mutedGroups[groupId]
      ) {
        if (userSettings.sounds) playNotificationSound()
        setNotifications(previous => [
          {
            id: item.id,
            groupId,
            groupName: activeGroup.name,
            text: item.message,
            createdAt: item.created_at,
          },
          ...previous,
        ].slice(0, 30))
      }
    })

    socket.on('group:presence', update => {
      if (!groupId) return
      if (update.online) {
        setOnlineUserIds(previous =>
          previous.includes(update.user_id)
            ? previous
            : [...previous, update.user_id]
        )
      } else {
        setOnlineUserIds(previous =>
          previous.filter(userId => userId !== update.user_id)
        )
      }
    })

    socket.on('group:members:updated', update => {
      if (!groupId || update.id !== groupId) return
      setGroups(previous =>
        previous.map(group =>
          group.id === update.id
            ? { ...group, members: update.member_count }
            : group
        )
      )
      setActiveGroup(previous =>
        previous?.id === update.id
          ? { ...previous, members: update.member_count }
          : previous
      )
      apiRequest(`/api/chat/groups/${groupId}/members`)
        .then(result => setGroupMembers(result.members || []))
        .catch(handleRequestError)
    })

    socket.on('group:message:reactions', update => {
      if (!groupId || update.group_id !== groupId) return
      setMessages(previous =>
        previous.map(item =>
          String(item.id) === String(update.message_id)
            ? { ...item, reactions: update.reactions }
            : item
        )
      )
    })

    socket.on('direct:message', item => {
      const otherUserId =
        item.sender_id === currentUser.id ? item.recipient_id : item.sender_id
      const otherUser =
        item.sender_id === currentUser.id ? item.recipient : item.sender

      if (otherUser) {
        const isOpen = activeDirectUserRef.current?.id === otherUserId
        setDirectConversations(previous => {
          const existing = previous.find(item => item.user?.id === otherUserId)
          const conversation = {
            id: item.conversation_id,
            user: otherUser,
            last_message: item.message,
            last_message_at: item.created_at,
            unread_count:
              item.recipient_id === currentUser.id && !isOpen
                ? (existing?.unread_count || 0) + 1
                : existing?.unread_count || 0,
          }
          return [
            conversation,
            ...previous.filter(item => item.user?.id !== otherUserId),
          ]
        })
      }

      if (activeDirectUserRef.current?.id === otherUserId) {
        setDirectMessages(previous =>
          mergeMessages(previous, [
            formatDirectMessage(item, currentUser.id),
          ])
        )
        if (item.recipient_id === currentUser.id) {
          apiRequest(`/api/chat/direct/${otherUserId}/read`, { method: 'POST' })
            .then(() => {
              setDirectConversations(previous =>
                previous.map(conversation =>
                  conversation.user?.id === otherUserId
                    ? { ...conversation, unread_count: 0 }
                    : conversation
                )
              )
            })
            .catch(handleRequestError)
        }
      }
    })

    socket.on('direct:read', update => {
      setDirectMessages(previous =>
        previous.map(item =>
          item.conversation_id === update.conversation_id &&
          item.sender_id === currentUser.id
            ? { ...item, read_at: item.read_at || new Date().toISOString() }
            : item
        )
      )
    })

    socket.on('notification:new', item => {
      setUserNotifications(previous => [
        item,
        ...previous.filter(notification => notification.id !== item.id),
      ].slice(0, 100))
      if (userSettings.notifications && userSettings.sounds) {
        playNotificationSound()
      }
    })

    socket.on('disconnect', () => setConnectionState('reconnecting'))
    socket.on('connect_error', error => {
      setConnectionState('offline')
      setNotice(error.message)
    })

    return () => {
      if (groupId) socket.emit('group:leave', groupId)
      socket.disconnect()
      if (socketRef.current === socket) socketRef.current = null
    }
  }, [
    activeGroup?.id,
    activeGroup?.name,
    currentUser,
    currentUser?.id,
    mutedGroups,
    token,
    handleRequestError,
    userSettings.notifications,
    userSettings.sounds,
  ])

  async function postMessage(text) {
    const trimmedMessage = text.trim()
    if (!trimmedMessage || !activeGroup?.id) return

    setIsSaving(true)
    try {
      const result = await apiRequest(
        `/api/chat/groups/${activeGroup.id}/messages`,
        { method: 'POST', body: { message: trimmedMessage } }
      )
      const savedMessage = formatMessage(result.data, currentUser?.id)
      setMessages(previous => mergeMessages(previous, [savedMessage]))
      setMessage('')
      setShowEmoji(false)
      setShowStickers(false)
    } catch (error) {
      handleRequestError(error)
    } finally {
      setIsSaving(false)
    }
  }

  async function saveSettings(event) {
    event.preventDefault()
    setIsSaving(true)
    try {
      const result = await apiRequest('/api/auth/me/settings', {
        method: 'PATCH',
        body: userSettings,
      })
      setUserSettings(previous => ({ ...previous, ...result.settings }))
      const languageCode =
        result.settings.language === 'English' ? 'en' : 'rw'
      i18n.changeLanguage(languageCode)
      localStorage.setItem('impanolink_language', languageCode)
      setNotice('Settings saved to your account.')
    } catch (error) {
      handleRequestError(error)
    } finally {
      setIsSaving(false)
    }
  }

  function sendMessage(e) {
    e.preventDefault()
    postMessage(message)
  }

  async function openDirectConversation(user) {
    if (!user?.id || user.id === currentUser?.id) return

    setActiveTab('dm')
    setActiveDirectUser(user)
    setDirectMessages([])
    setIsLoadingDirect(true)
    setShowProfile(null)
    setShowSidebar(false)

    try {
      const result = await apiRequest(
        `/api/chat/direct/${encodeURIComponent(user.id)}/messages`
      )
      const selectedUser = result.user || user
      setActiveDirectUser(selectedUser)
      setDirectMessages(
        (result.messages || []).map(item =>
          formatDirectMessage(item, currentUser?.id)
        )
      )
      await apiRequest(
        `/api/chat/direct/${encodeURIComponent(user.id)}/read`,
        { method: 'POST' }
      )
      setDirectConversations(previous => {
        const existing = previous.find(item => item.user?.id === user.id)
        if (!result.conversation_id && !existing) return previous
        return [
          {
            id: result.conversation_id || existing.id,
            user: selectedUser,
            last_message: existing?.last_message || '',
            last_message_at: existing?.last_message_at || null,
            unread_count: 0,
          },
          ...previous.filter(item => item.user?.id !== user.id),
        ]
      })
    } catch (error) {
      setNotice(error.message)
      if (error.status === 401) handleRequestError(error)
    } finally {
      setIsLoadingDirect(false)
    }
  }

  async function sendDirectMessage(event) {
    event.preventDefault()
    const text = directDraft.trim()
    if (!text || !activeDirectUser?.id) return

    setIsSaving(true)
    try {
      const result = await apiRequest(
        `/api/chat/direct/${encodeURIComponent(activeDirectUser.id)}/messages`,
        {
          method: 'POST',
          body: { message: text },
        }
      )
      setDirectMessages(previous =>
        mergeMessages(previous, [
          formatDirectMessage(result.data, currentUser?.id),
        ])
      )
      setDirectConversations(previous => [
        result.conversation,
        ...previous.filter(
          item => item.user?.id !== activeDirectUser.id
        ),
      ])
      setDirectDraft('')
      if (result.notification_sent === false) {
        setNotice('Message sent, but the recipient notification could not be saved.')
      }
    } catch (error) {
      setNotice(error.message)
      if (error.status === 401) handleRequestError(error)
    } finally {
      setIsSaving(false)
    }
  }

  async function openNotification(item) {
    if (item.systemNotification) {
      try {
        await apiRequest(`/api/notifications/${encodeURIComponent(item.id)}/read`, {
          method: 'POST',
        })
        setUserNotifications(previous =>
          previous.map(notification =>
            notification.id === item.id
              ? { ...notification, read: true }
              : notification
          )
        )
      } catch (error) {
        setNotice(error.message)
        if (error.status === 401) handleRequestError(error)
        return
      }

      if (item.show_id) {
        navigate(`/live-show?show=${encodeURIComponent(item.show_id)}`)
      } else if (item.related_user) {
        openDirectConversation(item.related_user)
      }
      return
    }

    const group = groups.find(entry => entry.id === item.groupId)
    if (group) selectGroup(group)
    setActiveTab('chat')
  }

  async function createGroup(e) {
    e.preventDefault()
    if (!newGroup.trim()) return

    setIsSaving(true)
    try {
      const result = await apiRequest('/api/chat/groups', {
        method: 'POST',
        body: { name: newGroup.trim() },
      })
      const group = formatGroup(result.group)
      setGroups(previous => [group, ...previous])
      setActiveGroup(group)
      setMessages([])
      setGroupMembers([])
      setOnlineUserIds([])
      setMessage('')
      setConnectionState('connecting')
      setNewGroup('')
      setShowCreate(false)
      setNotice('Group created successfully.')
    } catch (error) {
      handleRequestError(error)
    } finally {
      setIsSaving(false)
    }
  }

  async function addMember(e) {
    e.preventDefault()
    if (!memberEmail.trim() || !activeGroup?.id) return

    setIsSaving(true)
    try {
      const result = await apiRequest(
        `/api/chat/groups/${activeGroup.id}/members`,
        { method: 'POST', body: { email: memberEmail.trim() } }
      )
      setGroupMembers(previous =>
        previous.some(member => member.id === result.member.id)
          ? previous
          : [...previous, result.member]
      )
      setGroups(previous =>
        previous.map(group =>
          group.id === result.group.id
            ? { ...group, members: result.group.member_count }
            : group
        )
      )
      setActiveGroup(previous =>
        previous?.id === result.group.id
          ? { ...previous, members: result.group.member_count }
          : previous
      )
      setMemberEmail('')
      setNotice(`${result.member.name} added to the group.`)
    } catch (error) {
      handleRequestError(error)
    } finally {
      setIsSaving(false)
    }
  }

  async function shareGroup() {
    if (!activeGroup?.id) return

    try {
      const result = await apiRequest(
        `/api/chat/groups/${activeGroup.id}/invite`,
        { method: 'POST' }
      )
      const link = `${window.location.origin}/chat?invite=${encodeURIComponent(result.invite_code)}`

      if (navigator.share) {
        await navigator.share({
          title: activeGroup.name,
          text: `Join ${activeGroup.name} on ImpanoLink`,
          url: link,
        })
      } else {
        await navigator.clipboard.writeText(link)
        setNotice('Group invite link copied.')
      }
    } catch (error) {
      if (error.name !== 'AbortError') handleRequestError(error)
    }
  }

  function toggleGroupMute() {
    if (!activeGroup?.id) return

    const nextMuted = !muted
    const nextMutedGroups = {
      ...mutedGroups,
      [activeGroup.id]: nextMuted,
    }
    setMutedGroups(previous => ({
      ...previous,
      [activeGroup.id]: nextMuted,
    }))
    try {
      localStorage.setItem(mutedStorageKey, JSON.stringify(nextMutedGroups))
    } catch {
      setNotice('Mute preference could not be saved on this device.')
      return
    }
    setNotice(nextMuted ? 'Group notifications muted.' : 'Group notifications enabled.')
    setShowGroupActions(false)
  }

  async function leaveGroup() {
    if (!activeGroup?.id) return
    if (!window.confirm(`Leave ${activeGroup.name}?`)) return

    try {
      await apiRequest(`/api/chat/groups/${activeGroup.id}/members/me`, {
        method: 'DELETE',
      })
      const remainingGroups = groups.filter(group => group.id !== activeGroup.id)
      setGroups(remainingGroups)
      setActiveGroup(remainingGroups[0] || null)
      setMessages([])
      setGroupMembers([])
      setOnlineUserIds([])
      setMessage('')
      setShowGroupActions(false)
      setShowMenu(false)
      setNotice(`You left ${activeGroup.name}.`)
    } catch (error) {
      handleRequestError(error)
    }
  }


  function showCall(type) {
    setActiveCall(type === 'video' ? 'Video Call' : 'Voice Call')
  }

  function selectGroup(group) {
    setActiveGroup(group)
    setMessages([])
    setGroupMembers([])
    setOnlineUserIds([])
    setMessage('')
    setConnectionState('connecting')
    setShowInfo(false)
    setShowSidebar(false)
    setActiveTab('chat')
    setNotice('')
  }

  function logout() {
    sessionStorage.removeItem('impanolink_token')
    sessionStorage.removeItem('impanolink_user')
    navigate('/login', { replace: true })
  }

  async function addReaction(id, emoji) {
    if (!activeGroup?.id) return

    try {
      const result = await apiRequest(
        `/api/chat/groups/${activeGroup.id}/messages/${id}/reactions`,
        { method: 'POST', body: { emoji } }
      )
      setMessages(previous =>
        previous.map(item =>
          String(item.id) === String(result.message_id)
            ? { ...item, reactions: result.reactions }
            : item
        )
      )
    } catch (error) {
      handleRequestError(error)
    }
  }

  return (
    <main className="group-chat-page">

      {/* LEFT SIDEBAR */}
      <aside className={`chat-sidebar ${showSidebar ? 'mobile-open' : ''}`}>
        <Link className="chat-brand" to="/" aria-label="Return to ImpanoLink home">
          <div className="brand-logo"><Handshake size={34} /></div>
          <div>
            <h1>Impano<span>Link</span></h1>
            <p>Connecting Skills with Opportunities</p>
          </div>
        </Link>

        <div className="chat-search">
          <Search size={19} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search groups..."
          />
        </div>

        <nav className="chat-navigation">
          <button
            className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => selectTab('chat')}
          >
            <Users size={21} /> All Groups <span>{groups.length}</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'dm' ? 'active' : ''}`}
            onClick={() => selectTab('dm')}
          >
            <MessageCircle size={21} /> Direct Messages
            {unreadDirectCount > 0 && <span>{unreadDirectCount}</span>}
          </button>
          <button
            className={`nav-item ${activeTab === 'notif' ? 'active' : ''}`}
            onClick={() => selectTab('notif')}
          >
            <Bell size={21} /> Notifications
            {notifications.length + userNotifications.filter(item => !item.read).length > 0 && (
              <span>
                {notifications.length + userNotifications.filter(item => !item.read).length}
              </span>
            )}
          </button>
          <button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => selectTab('settings')}
          >
            <Settings size={21} /> Settings
          </button>
          <button
            className={`nav-item ${activeTab === 'help' ? 'active' : ''}`}
            onClick={() => selectTab('help')}
          >
            <HelpCircle size={21} /> Help & Support
          </button>
        </nav>

        <button className="create-group-button" onClick={() => setShowCreate(true)}>
          <Plus size={22} /> Create Group
        </button>

        <h3 className="your-groups-title">Your Groups</h3>

        <div className="group-list">
          {filteredGroups.map(group => (
            <button
              key={group.id}
              onClick={() => selectGroup(group)}
              className={`group-list-item ${activeGroup?.id === group.id ? 'selected' : ''}`}
            >
              <div className="group-list-icon">{group.icon}</div>
              <div className="group-list-text">
                <strong>{group.name}</strong>
                <small>
                  {group.members} {group.members === 1 ? 'member' : 'members'}
                </small>
              </div>
            </button>
          ))}

          {isLoadingGroups && <p className="empty-groups">Loading groups...</p>}
          {!isLoadingGroups && filteredGroups.length === 0 && (
            <p className="empty-groups">
              {search ? 'Nta group yabonetse.' : 'You have not joined a group yet.'}
            </p>
          )}
        </div>

        <button className="nav-item sign-out-button" onClick={logout}>
          <LogOut size={20} /> Sign out
        </button>
      </aside>
      {showSidebar && (
        <button
          type="button"
          className="mobile-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* MAIN CHAT */}
      <section className="chat-main">
        {activeTab === 'chat' ? (
          <>
        <header className="chat-header">
          <button
            className="mobile-back"
            onClick={() => setShowSidebar(true)}
            aria-label="Open navigation"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="header-group-icon">{selectedGroup.icon}</div>

          <div className="header-group-details">
            <h2>{selectedGroup.name}</h2>
            <p>
              {selectedGroup.members} {selectedGroup.members === 1 ? 'member' : 'members'} ·
              {' '}{onlineUserIds.length} online
              {activeGroup &&
                ` · ${
                  connectionState === 'connected'
                    ? 'Live'
                    : connectionState === 'offline'
                      ? 'Offline'
                      : connectionState === 'error'
                        ? 'Connection error'
                      : 'Connecting...'
                }`}
            </p>
          </div>

          <div className="header-actions">
            <button onClick={() => showCall('voice')} title="Voice Call" disabled={!activeGroup}>
              <Phone size={20} /> <span>Voice Call</span>
            </button>
            <button onClick={() => showCall('video')} title="Video Call" disabled={!activeGroup}>
              <Video size={20} /> <span>Video Call</span>
            </button>
            <button className="more-button" onClick={() => setShowMenu(!showMenu)} disabled={!activeGroup}>
              <MoreVertical size={22} />
            </button>
          </div>

          {showMenu && (
            <div className="chat-dropdown">
              <button onClick={() => {
                if (window.matchMedia('(max-width: 650px)').matches) {
                  setShowGroupDetails(true)
                } else {
                  setShowInfo(!showInfo)
                }
                setShowMenu(false)
              }}>
                <Info size={17} /> Group Info
              </button>
              <button onClick={() => { setShowAddMembers(true); setShowMenu(false) }}><UserPlus size={17} /> Add Members</button>
              <button onClick={() => { setShowGroupDetails(true); setShowMenu(false) }}><Info size={17} /> Group Details</button>
              <button onClick={toggleGroupMute}><Bell size={17} /> {muted ? 'Unmute Group' : 'Mute Group'}</button>
              <button onClick={() => { setShowMenu(false); shareGroup() }}><Share2 size={17} /> Share Group</button>
              <button onClick={() => { setShowMenu(false); leaveGroup() }}><LogOut size={17} /> Leave Group</button>
            </div>
          )}
        </header>

        <div className="messages-area">
          <div className="date-divider"><span>Today</span></div>

          {isLoadingMessages && <p className="empty-groups">Loading messages...</p>}
          {!isLoadingMessages && messages.length === 0 && activeGroup && (
            <p className="empty-groups">No messages yet. Start the conversation.</p>
          )}

          {messages.map(item => (
            <div
              key={item.id}
              className={`message-row ${item.sender_id === currentUser?.id ? 'own-message' : ''}`}
            >
              <button
                className={`message-avatar avatar-${item.color}`}
                onClick={() =>
                  setShowProfile(
                    groupMembers.find(member => member.id === item.sender_id) || {
                      id: item.sender_id,
                      name: item.name,
                      avatar: item.avatar,
                    }
                  )
                }
                title={`View ${item.name} profile`}
              >
                {item.avatar}
              </button>

              <div className="message-content">
                <div className="message-bubble">
                  <strong className={`sender-${item.color}`}>{item.name}</strong>
                  {item.sticker ? (
                    <div className="sent-sticker">{item.sticker}</div>
                  ) : (
                    <p>{item.text}</p>
                  )}

                  <time>{item.time}</time>
                </div>

                {item.reactions?.length > 0 && (
                  <div className="message-reactions">
                    {item.reactions.map(reaction => (
                      <button
                        key={reaction.emoji}
                        className={reaction.reacted ? 'reacted' : ''}
                        onClick={() => addReaction(item.id, reaction.emoji)}
                        aria-label={`${reaction.emoji} reaction, ${reaction.count} total`}
                      >
                        {reaction.emoji} {reaction.count}
                      </button>
                    ))}
                  </div>
                )}

                <div className="quick-reactions">
                  {['❤️', '😂', '👍', '🔥'].map(emoji => (
                    <button key={emoji} onClick={() => addReaction(item.id, emoji)}>
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}

        </div>

        {/* MESSAGE INPUT */}

{showStickers && (
  <div className="sticker-picker">
    <div className="sticker-picker-header">
      <div>
        <h3>Choose a Sticker</h3>
        <p>Hitamo sticker wohereza muri group.</p>
      </div>

      <button
        type="button"
        onClick={() => setShowStickers(false)}
      >
        <X size={20} />
      </button>
    </div>

    <div className="sticker-grid">
      {stickers.map((sticker, index) => (
        <button
          type="button"
          key={`${sticker}-${index}`}
          className="sticker-item"
          onClick={() => postMessage(sticker)}
        >
          {sticker}
        </button>
      ))}
    </div>
  </div>
)}

        <form className="message-composer" onSubmit={sendMessage}>
          <button type="button" className="composer-icon" onClick={() => setShowEmoji(!showEmoji)}>
            <Smile size={23} />
          </button>

          {showEmoji && (
            <div className="emoji-picker">
              {['😀', '😂', '❤️', '😍', '👍', '🔥', '👏', '🎉', '🙏'].map(emoji => (
                <button
                  type="button"
                  key={emoji}
                  onClick={() => {
                    setMessage(prev => prev + emoji)
                    setShowEmoji(false)
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                if (userSettings.enterToSend) sendMessage(e)
              }
            }}
            placeholder="Type a message..."
            disabled={!activeGroup || isSaving}
          />

          <button
            type="button"
            className="composer-icon"
            onClick={() => setNotice('File sharing is not configured on the server yet.')}
            title="File sharing is unavailable"
          >
            <Paperclip size={23} />
          </button>

          <button
            type="button"
            className="composer-icon"
            onClick={() => setNotice('Image sharing is not configured on the server yet.')}
            title="Image sharing is unavailable"
          >
            <Image size={23} />
          </button>

          <button
            type="button"
            className="composer-icon"
            onClick={() => setNotice('Voice messages need an audio storage service, which is not configured yet.')}
            title="Voice messages are unavailable"
          >
            <Mic size={23} />
          </button>

          <button type="submit" className="send-button" disabled={!activeGroup || isSaving}>
            <Send size={22} />
          </button>
        </form>
          </>
        ) : (
          <section className="chat-tab-panel">
            <header className="chat-header">
              <button
                className="mobile-back"
                onClick={() => setShowSidebar(true)}
                aria-label="Open navigation"
              >
                <ArrowLeft size={20} />
              </button>
              <h2>
                {activeTab === 'dm' && 'Direct Messages'}
                {activeTab === 'notif' && 'Notifications'}
                {activeTab === 'settings' && 'Settings'}
                {activeTab === 'help' && 'Help & Support'}
              </h2>
            </header>
            <div className="messages-area">
              {activeTab === 'settings' && (
                <form
                  className="settings-box"
                  onSubmit={saveSettings}
                >
                  <label>
                    Display name
                    <input
                      className="settings-input"
                      value={userSettings.displayName}
                      maxLength={100}
                      onChange={event =>
                        setUserSettings(previous => ({
                          ...previous,
                          displayName: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Talent
                    <input
                      className="settings-input"
                      value={userSettings.talent}
                      maxLength={100}
                      onChange={event =>
                        setUserSettings(previous => ({
                          ...previous,
                          talent: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Bio
                    <textarea
                      className="settings-input"
                      value={userSettings.bio}
                      maxLength={500}
                      onChange={event =>
                        setUserSettings(previous => ({
                          ...previous,
                          bio: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Language
                    <select
                      className="settings-input"
                      value={userSettings.language}
                      onChange={event => {
                        const language = event.target.value
                        const languageCode = language === 'English' ? 'en' : 'rw'
                        setUserSettings(previous => ({
                          ...previous,
                          language,
                        }))
                        i18n.changeLanguage(languageCode)
                        try {
                          localStorage.setItem('impanolink_language', languageCode)
                        } catch {
                          setNotice('Language preference could not be saved on this device.')
                        }
                      }}
                    >
                      <option>Kinyarwanda</option>
                      <option>English</option>
                    </select>
                  </label>
                  <label>
                    Privacy
                    <select
                      className="settings-input"
                      value={userSettings.privacy}
                      onChange={event =>
                        setUserSettings(previous => ({
                          ...previous,
                          privacy: event.target.value,
                        }))
                      }
                    >
                      <option>Everyone</option>
                      <option>Group members</option>
                      <option>Nobody</option>
                    </select>
                  </label>
                  {[
                    ['notifications', 'Notifications'],
                    ['sounds', 'Sounds'],
                    ['enterToSend', 'Enter to send'],
                    ['onlineStatus', 'Show online status'],
                  ].map(([key, label]) => (
                    <div className="settings-row" key={key}>
                      <span>{label}</span>
                      <button
                        type="button"
                        className={`toggle-btn ${userSettings[key] ? 'on' : 'off'}`}
                        aria-pressed={userSettings[key]}
                        onClick={() =>
                          setUserSettings(previous => ({
                            ...previous,
                            [key]: !previous[key],
                          }))
                        }
                      >
                        {userSettings[key] ? 'On' : 'Off'}
                      </button>
                    </div>
                  ))}
                  <button className="modal-submit" type="submit" disabled={isSaving}>
                    Save settings
                  </button>
                  <button
                    className="reset-settings-button"
                    type="button"
                    onClick={() => setUserSettings(userSettingsFallback)}
                  >
                    Reset to account defaults
                  </button>
                </form>
              )}
              {activeTab === 'notif' && (
                <div className="settings-box">
                  <h2>Notifications</h2>
                  {notifications.length + userNotifications.length === 0 ? (
                    <p>You are all caught up.</p>
                  ) : (
                    [
                      ...userNotifications.map(item => ({
                        ...item,
                        systemNotification: true,
                        groupName: item.title,
                        text: item.message,
                        createdAt: item.created_at,
                      })),
                      ...notifications.map(item => ({
                        ...item,
                        systemNotification: false,
                      })),
                    ]
                      .sort(
                        (left, right) =>
                          new Date(right.createdAt).getTime() -
                          new Date(left.createdAt).getTime()
                      )
                      .map(item => (
                      <button
                        className="settings-row notification-item"
                        key={`${item.systemNotification ? 'system' : 'group'}-${item.id}`}
                        onClick={() => openNotification(item)}
                      >
                        <span>
                          <strong>{item.groupName}</strong>
                          <br />
                          {item.text}
                        </span>
                        <time>
                          {new Date(item.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </time>
                      </button>
                      ))
                  )}
                </div>
              )}
              {activeTab === 'dm' && (
                <div className="settings-box direct-inbox">
                  {!activeDirectUser ? (
                    <>
                      <h2>Your inbox</h2>
                      <p>Choose someone you have messaged, or open a group member’s profile to start a private chat.</p>
                      {directConversations.length === 0 ? (
                        <p className="direct-empty">No private messages yet.</p>
                      ) : (
                        <div className="direct-conversation-list">
                          {directConversations.map(conversation => (
                            <button
                              type="button"
                              className="direct-conversation-item"
                              key={conversation.id}
                              onClick={() => openDirectConversation(conversation.user)}
                            >
                              <span className="contact-avatar">👤</span>
                              <span className="direct-conversation-copy">
                                <strong>{conversation.user?.name || 'ImpanoLink user'}</strong>
                                <small>{conversation.last_message}</small>
                              </span>
                              {conversation.unread_count > 0 && (
                                <span className="direct-unread-count">
                                  {conversation.unread_count}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="direct-thread-heading">
                        <button
                          type="button"
                          className="direct-back-button"
                          onClick={() => {
                            setActiveDirectUser(null)
                            setDirectMessages([])
                          }}
                        >
                          <ArrowLeft size={18} /> Inbox
                        </button>
                        <div>
                          <h2>{activeDirectUser.name}</h2>
                          {activeDirectUser.talent && <small>{activeDirectUser.talent}</small>}
                        </div>
                      </div>
                      <div className="direct-thread-messages" aria-live="polite">
                        {isLoadingDirect ? (
                          <p className="direct-empty">Loading messages…</p>
                        ) : directMessages.length === 0 ? (
                          <p className="direct-empty">Start a private conversation.</p>
                        ) : (
                          directMessages.map(item => (
                            <article
                              className={`direct-message ${item.own ? 'own' : ''}`}
                              key={item.id}
                            >
                              <p>{item.message}</p>
                              <small>
                                {item.time}
                                {item.own && item.read_at ? ' · Seen' : ''}
                              </small>
                            </article>
                          ))
                        )}
                      </div>
                      <form className="direct-message-form" onSubmit={sendDirectMessage}>
                        <input
                          value={directDraft}
                          onChange={event => setDirectDraft(event.target.value)}
                          maxLength={5000}
                          placeholder={`Message ${activeDirectUser.name}…`}
                          disabled={isSaving || isLoadingDirect}
                        />
                        <button
                          type="submit"
                          className="send-button"
                          disabled={isSaving || isLoadingDirect || !directDraft.trim()}
                        >
                          <Send size={20} />
                        </button>
                      </form>
                    </>
                  )}
                </div>
              )}
              {activeTab === 'help' && (
                <div className="settings-box">
                  <h2>Using ImpanoLink chat</h2>
                  <p>Create a group, invite members by their account email, and send messages in real time.</p>
                  <p>Messages are available to signed-in members of each group.</p>
                  <a className="modal-submit" href="mailto:support@impanolink.com">
                    Contact support
                  </a>
                </div>
              )}
            </div>
          </section>
        )}
      </section>

      {/* RIGHT GROUP INFO */}
      {showInfo && activeTab === 'chat' && activeGroup && (
        <aside className="group-info-sidebar">
          <button className="close-info" onClick={() => setShowInfo(false)}>
            <X size={20} />
          </button>

          <div className="info-logo">{selectedGroup.icon}</div>
          <h2>{selectedGroup.name}</h2>
          <p className="info-subtitle">Connecting Skills with Opportunities</p>

          <div className="info-actions">
            <button onClick={() => setShowAddMembers(true)} disabled={!activeGroup}>
              <UserPlus size={21} />
              <span>Add</span>
            </button>
            <button onClick={shareGroup} disabled={!activeGroup}>
              <Share2 size={21} />
              <span>Share</span>
            </button>
            <button onClick={() => setShowGroupDetails(true)} disabled={!activeGroup}>
              <Info size={21} />
              <span>Info</span>
            </button>
            <button onClick={() => setShowGroupActions(!showGroupActions)} disabled={!activeGroup}>
              <MoreVertical size={21} />
              <span>More</span>
            </button>
          </div>

          {showGroupActions && (
            <div className="group-more-menu">
              <button onClick={toggleGroupMute}>
                🔔 {muted ? 'Unmute Group' : 'Mute Group'}
              </button>
              <button onClick={() => setShowGroupDetails(true)}>
                ℹ️ Group Details
              </button>
              <button onClick={leaveGroup}>
                🚪 Leave Group
              </button>
            </div>
          )}

          <div className="info-section">
            <h3>Members ({groupMembers.length})</h3>
            <div className="group-members-list">
              {groupMembers.map(member => (
                <button
                  className="group-member"
                  key={member.id}
                  type="button"
                  onClick={() => setShowProfile(member)}
                >
                  <span className="contact-avatar">👤</span>
                  <span>{member.name}</span>
                  {member.id === currentUser?.id && <small>You</small>}
                  {member.id !== currentUser?.id && (
                    <small>{onlineUserIds.includes(member.id) ? 'Online' : 'Offline'}</small>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="info-section features-section">
            <h3>Group Features</h3>
            <button type="button" onClick={() => setShowStickers(!showStickers)}>
              😊 <span>Send Stickers</span>
            </button>
            <button
              type="button"
              onClick={() => setNotice('File sharing is not configured on the server yet.')}
            >
              📎 <span>Share Files</span>
            </button>
            <button type="button" onClick={() => showCall('video')}>
              🎥 <span>Video Calls</span>
            </button>
            <button
              type="button"
              onClick={() => setNotice('Voice messages need an audio storage service, which is not configured yet.')}
            >
              🎙️ <span>Voice Messages</span>
            </button>
            <button
              type="button"
              onClick={() => setNotice('Polls are not configured on the server yet.')}
            >
              📊 <span>Polls</span>
            </button>
          </div>

          <button className="leave-group-button" onClick={leaveGroup}>
            <LogOut size={19} /> Leave Group
          </button>
        </aside>
      )}

      {/* CREATE GROUP MODAL */}
      {showCreate && (
        <div className="chat-modal-overlay">
          <form className="chat-modal" onSubmit={createGroup}>
            <button type="button" className="modal-close" onClick={() => setShowCreate(false)}>
              <X size={20} />
            </button>
            <div className="modal-icon"><Users size={28} /></div>
            <h2>Create New Group</h2>
            <p>Tangira group nshya kuri ImpanoLink.</p>
            <input
              value={newGroup}
              onChange={e => setNewGroup(e.target.value)}
              maxLength={100}
              placeholder="Andika izina rya group..."
              autoFocus
            />
            <button type="submit" className="modal-submit" disabled={isSaving}>
              {isSaving ? 'Creating...' : 'Create Group'}
            </button>
          </form>
        </div>
      )}

      {/* USER PROFILE MODAL */}
      {showProfile && (
        <div className="chat-modal-overlay" onClick={() => setShowProfile(null)}>
          <div className="profile-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowProfile(null)}>
              <X size={20} />
            </button>
            <div className="profile-avatar">{showProfile.avatar || '👤'}</div>
            <h2>{showProfile.name}</h2>
            <p>Member of {selectedGroup.name}</p>
            {(showProfile.talent || showProfile.bio) && (
              <div className="profile-details">
                {showProfile.talent && (
                  <p><strong>Talent:</strong> {showProfile.talent}</p>
                )}
                {showProfile.bio && <p>{showProfile.bio}</p>}
              </div>
            )}
            {showProfile.id !== currentUser?.id && (
              <button
                className="modal-submit"
                onClick={() => openDirectConversation(showProfile)}
              >
                <MessageCircle size={18} /> Message privately
              </button>
            )}
            <button className="modal-secondary" onClick={() => setShowProfile(null)}>
              Close Profile
            </button>
          </div>
        </div>
      )}
      {/* NOTICE */}
      {notice && (
        <div className="chat-notice">
          <span>{notice}</span>
          <button onClick={() => setNotice('')}><X size={17} /></button>
        </div>
      )}

      {/* ADD MEMBERS MODAL */}
      {showAddMembers && (
        <div className="chat-modal-overlay">
          <form className="chat-modal" onSubmit={addMember}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowAddMembers(false)}
            >
              <X size={20} />
            </button>

            <div className="modal-icon">
              <UserPlus size={28} />
            </div>

            <h2>Add Members</h2>
            <p>Enter the email address used by an existing ImpanoLink account.</p>
            <input
              type="email"
              value={memberEmail}
              onChange={event => setMemberEmail(event.target.value)}
              placeholder="person@example.com"
              required
            />
            <div className="suggested-contacts">
              {groupMembers.map(member => (
                <div className="suggested-contact" key={member.id}>
                  <span className="contact-avatar">👤</span>
                  <strong>{member.name}</strong>
                  {member.id === currentUser?.id && <small>You</small>}
                </div>
              ))}
            </div>
            <button className="modal-submit" type="submit" disabled={isSaving}>
              {isSaving ? 'Adding...' : 'Add member'}
            </button>
          </form>
        </div>
      )}

      {showGroupDetails && activeGroup && (
        <div className="chat-modal-overlay">
          <div className="chat-modal">
            <button
              className="modal-close"
              onClick={() => setShowGroupDetails(false)}
              aria-label="Close group details"
            >
              <X size={20} />
            </button>
            <div className="info-logo">{selectedGroup.icon}</div>
            <h2>{selectedGroup.name}</h2>
            <p>ImpanoLink community group</p>
            <div className="profile-details">
              <p><strong>Members:</strong> {selectedGroup.members}</p>
              <p><strong>Connection:</strong> {connectionState}</p>
              <p><strong>Notifications:</strong> {muted ? 'Muted' : 'Enabled'}</p>
              <p><strong>Created by:</strong> {activeGroup.created_by === currentUser?.id ? 'You' : 'A group member'}</p>
            </div>
            <button
              className="modal-submit"
              onClick={() => setShowGroupDetails(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {activeCall && (
        <div className="chat-modal-overlay">
          <div className="call-screen">
            <div className="call-pulse">
              {activeCall === 'Video Call' ? <Video size={35} /> : <Phone size={35} />}
            </div>
            <h2>{activeCall}</h2>
            <p>{selectedGroup.name}</p>
            <p>
              Real-time group messaging is connected. Audio and video calls need
              WebRTC signaling and are not enabled yet.
            </p>
            <div className="call-controls">
              <button className="end-call-btn" onClick={() => setActiveCall(null)}>
                End
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  )
}
