import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { 
  FileText, 
  MessageSquare, 
  Mail, 
  LayoutDashboard, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  LogOut, 
  Search, 
  Check, 
  Copy, 
  Smartphone, 
  Monitor, 
  Send, 
  Eye, 
  EyeOff,
  X, 
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Settings,
  Lock,
  Bell,
  Shield,
  Download
} from 'lucide-react'
import { 
  isUserAuthenticated, 
  setAuthenticated,
  getAdminBlogs,
  saveAdminBlog,
  deleteAdminBlog,
  getContactMessages,
  updateMessageStatus,
  deleteContactMessage,
  getSubscribers,
  removeSubscriber
} from '../../utils/adminData'
import { api } from '../../services/api'
import { newsletterTemplates, generateEmailHtml } from './newsletterTemplatesData'
import './AdminDashboard.css'

export default function AdminDashboard({ initialTab = 'overview' }) {
  const navigate = useNavigate()

  // Authentication check
  useEffect(() => {
    if (!isUserAuthenticated()) {
      navigate('/admin/login')
    }
  }, [navigate])

  // Active Tab: 'overview' | 'blogs' | 'messages' | 'newsletter' | 'settings'
  const [activeTab, setActiveTab] = useState(initialTab)

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab)
  }, [initialTab])

  // Admin Profile & Settings States
  const [adminEmail, setAdminEmail] = useState(
    () => {
      const stored = localStorage.getItem('fortress_admin_email')
      if (!stored || stored === 'admin@fortressadvisory.com' || stored === 'admin@fortressriskadvisory.com') {
        return 'Mondemag@yahoo.com'
      }
      return stored
    }
  )
  const [settingsForm, setSettingsForm] = useState({
    adminDisplayName: 'Monde Sikopo Magolo',
    adminEmail: (() => {
      const stored = localStorage.getItem('fortress_admin_email')
      if (!stored || stored === 'admin@fortressadvisory.com' || stored === 'admin@fortressriskadvisory.com') {
        return 'Mondemag@yahoo.com'
      }
      return stored
    })(),
    notifyOnSignIn: true,
    contactNotificationEmail: 'info@fortressriskadvisory.com',
    notifyOnContact: true,
    autoAcknowledgeClient: true,
    sendNewsletterWelcome: true,
    defaultAuthor: 'Fortress Advisory',
    defaultReadTime: '5 min read'
  })
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('')
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [signInTestMsg, setSignInTestMsg] = useState('')
  const [sendingSignInTest, setSendingSignInTest] = useState(false)

  // Change Password States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' })
  const [passwordSaving, setPasswordSaving] = useState(false)

  // Data states
  const [blogs, setBlogs] = useState([])
  const [messages, setMessages] = useState([])
  const [subscribers, setSubscribers] = useState([])

  // Search & Filter states
  const [blogSearch, setBlogSearch] = useState('')
  const [messageSearch, setMessageSearch] = useState('')
  const [subscriberSearch, setSubscriberSearch] = useState('')
  const [messageFilter, setMessageFilter] = useState('All')

  // Modals & Drawers
  const [blogModalOpen, setBlogModalOpen] = useState(false)
  const [editingBlog, setEditingBlog] = useState(null)
  const [activeMessageDetail, setActiveMessageDetail] = useState(null)

  // Newsletter Template State
  const [selectedTemplate, setSelectedTemplate] = useState(newsletterTemplates[0])
  const [previewDevice, setPreviewDevice] = useState('desktop') // 'desktop' | 'mobile'
  const [copiedHtml, setCopiedHtml] = useState(false)
  const [broadcastSending, setBroadcastSending] = useState(false)
  const [broadcastTesting, setBroadcastTesting] = useState(false)
  const [broadcastStatus, setBroadcastStatus] = useState({ type: '', text: '' })
  const [newSubscriberEmail, setNewSubscriberEmail] = useState('')
  const [subscriberFeedback, setSubscriberFeedback] = useState('')
  const [newsletterSubTab, setNewsletterSubTab] = useState('templates') // 'templates' | 'subscribers'
  const [customEmailData, setCustomEmailData] = useState({
    subject: '',
    headline: '',
    lead: '',
    takeaways: [],
    ctaText: '',
    ctaUrl: ''
  })

  // Direct Contact Reply State
  const [replyText, setReplyText] = useState('')
  const [replySending, setReplySending] = useState(false)
  const [replyFeedback, setReplyFeedback] = useState({ type: '', text: '' })

  // Load initial data (from live backend with localStorage fallback)
  useEffect(() => {
    setBlogs(getAdminBlogs())
    setMessages(getContactMessages())
    setSubscribers(getSubscribers())

    async function syncFromBackend() {
      const [remoteBlogs, remoteMessages, remoteSubscribers, remoteSettings] = await Promise.all([
        api.getAllAdminBlogs(),
        api.getContactMessages(),
        api.getSubscribers(),
        api.getAdminSettings()
      ])
      if (Array.isArray(remoteBlogs)) {
        setBlogs(remoteBlogs)
        try { localStorage.setItem('fortress_admin_blogs', JSON.stringify(remoteBlogs)) } catch {}
      }
      if (Array.isArray(remoteMessages)) {
        setMessages(remoteMessages)
        try { localStorage.setItem('fortress_contact_messages', JSON.stringify(remoteMessages)) } catch {}
      }
      if (Array.isArray(remoteSubscribers)) {
        setSubscribers(remoteSubscribers)
        try { localStorage.setItem('fortress_newsletter_subscribers', JSON.stringify(remoteSubscribers)) } catch {}
      }
      if (remoteSettings) {
        setSettingsForm(prev => ({ ...prev, ...remoteSettings }))
        if (remoteSettings.adminEmail) {
          setAdminEmail(remoteSettings.adminEmail)
          localStorage.setItem('fortress_admin_email', remoteSettings.adminEmail)
        }
      }
    }
    syncFromBackend()
  }, [])

  // Sync newsletter custom form when template changes
  useEffect(() => {
    if (selectedTemplate) {
      setCustomEmailData({
        subject: selectedTemplate.defaultSubject,
        headline: selectedTemplate.defaultHeadline,
        lead: selectedTemplate.defaultLead,
        takeaways: selectedTemplate.defaultTakeaways || [],
        ctaText: selectedTemplate.ctaText,
        ctaUrl: selectedTemplate.ctaUrl
      })
    }
  }, [selectedTemplate])

  // Logout handler
  const handleLogout = () => {
    api.logout()
    setAuthenticated(false)
    navigate('/admin/login')
  }

  // Blog CRUD handlers
  const handleOpenNewBlog = () => {
    setEditingBlog({
      id: null,
      title: '',
      slug: '',
      category: 'Governance & Compliance',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      readTime: settingsForm.defaultReadTime || '5 min read',
      excerpt: '',
      content: '',
      status: 'Published',
      image: '/service5.jpg'
    })
    setBlogModalOpen(true)
  }

  const handleEditBlog = (blog) => {
    setEditingBlog({ content: '', ...blog })
    setBlogModalOpen(true)
  }

  const handleSaveBlog = async (e) => {
    e.preventDefault()
    if (!editingBlog.title || !editingBlog.excerpt) return

    const slug = editingBlog.slug || editingBlog.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    const payload = { ...editingBlog, slug }
    const res = await api.saveAdminBlog(payload)
    if (res && res.success && res.data) {
      const freshBlogs = await api.getAllAdminBlogs()
      if (Array.isArray(freshBlogs)) {
        setBlogs(freshBlogs)
        try { localStorage.setItem('fortress_admin_blogs', JSON.stringify(freshBlogs)) } catch {}
      } else {
        setBlogs(prev => {
          const exists = prev.some(b => b.id === res.data.id)
          return exists ? prev.map(b => b.id === res.data.id ? res.data : b) : [res.data, ...prev]
        })
      }
    } else {
      const updated = saveAdminBlog(payload)
      setBlogs(updated)
    }
    setBlogModalOpen(false)
    setEditingBlog(null)
  }

  const handleDeleteBlog = async (id) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      const res = await api.deleteAdminBlog(id)
      if (res && res.success) {
        const updated = blogs.filter(b => b.id !== id)
        setBlogs(updated)
        try { localStorage.setItem('fortress_admin_blogs', JSON.stringify(updated)) } catch {}
      } else {
        const updated = deleteAdminBlog(id)
        setBlogs(updated)
      }
    }
  }

  // Message handlers
  const handleStatusChange = async (id, newStatus) => {
    const res = await api.updateMessageStatus(id, newStatus)
    if (res && res.success) {
      const updated = messages.map(m => m.id === id ? { ...m, status: newStatus } : m)
      setMessages(updated)
      try { localStorage.setItem('fortress_contact_messages', JSON.stringify(updated)) } catch {}
    } else {
      const updated = updateMessageStatus(id, newStatus)
      setMessages(updated)
    }
    if (activeMessageDetail && activeMessageDetail.id === id) {
      setActiveMessageDetail(prev => ({ ...prev, status: newStatus }))
    }
  }

  const handleDeleteMessage = async (id) => {
    if (window.confirm('Delete this message?')) {
      const res = await api.deleteContactMessage(id)
      if (res && res.success) {
        const updated = messages.filter(m => m.id !== id)
        setMessages(updated)
        try { localStorage.setItem('fortress_contact_messages', JSON.stringify(updated)) } catch {}
      } else {
        const updated = deleteContactMessage(id)
        setMessages(updated)
      }
      if (activeMessageDetail && activeMessageDetail.id === id) {
        setActiveMessageDetail(null)
      }
    }
  }

  // Subscriber handlers
  const handleAddSubscriber = async (e) => {
    e.preventDefault()
    setSubscriberFeedback('')
    const trimmed = newSubscriberEmail.trim()
    if (!trimmed || !trimmed.includes('@')) return

    const res = await api.subscribeNewsletter(trimmed)
    if (res && res.success) {
      const fresh = await api.getSubscribers()
      if (Array.isArray(fresh)) {
        setSubscribers(fresh)
        try { localStorage.setItem('fortress_newsletter_subscribers', JSON.stringify(fresh)) } catch {}
      }
      setNewSubscriberEmail('')
      setSubscriberFeedback(res.message || `Added ${trimmed} to subscribers.`)
      setTimeout(() => setSubscriberFeedback(''), 4000)
    } else {
      setSubscriberFeedback(res?.message || 'Unable to add subscriber right now.')
    }
  }

  const handleDeleteSubscriber = async (id) => {
    if (window.confirm('Remove subscriber from the newsletter list?')) {
      const res = await api.deleteSubscriber(id)
      if (res && res.success) {
        const updated = subscribers.filter(s => s.id !== id)
        setSubscribers(updated)
        try { localStorage.setItem('fortress_newsletter_subscribers', JSON.stringify(updated)) } catch {}
      } else {
        const updated = removeSubscriber(id)
        setSubscribers(updated)
      }
    }
  }

  // Newsletter Actions
  const handleCopyHtml = () => {
    const html = generateEmailHtml(selectedTemplate, customEmailData)
    navigator.clipboard?.writeText(html)
    setCopiedHtml(true)
    setTimeout(() => setCopiedHtml(false), 2500)
  }

  const handleSendTestNewsletter = async () => {
    setBroadcastStatus({ type: '', text: '' })
    setBroadcastTesting(true)
    const html = generateEmailHtml(selectedTemplate, customEmailData)
    const res = await api.sendTestNewsletter({
      testEmail: adminEmail,
      subject: customEmailData.subject,
      headline: customEmailData.headline,
      lead: customEmailData.lead,
      ctaText: customEmailData.ctaText,
      ctaLink: customEmailData.ctaUrl,
      htmlContent: html
    })
    if (res && res.success) {
      setBroadcastStatus({ type: 'success', text: res.message || `Test email sent to ${adminEmail}.` })
    } else {
      setBroadcastStatus({ type: 'error', text: res?.message || 'Failed to send test newsletter.' })
    }
    setBroadcastTesting(false)
  }

  const handleSendBroadcast = async () => {
    setBroadcastStatus({ type: '', text: '' })
    if (subscribers.length === 0) {
      setBroadcastStatus({ type: 'error', text: 'No active subscribers found. Add subscribers or wait for readers to subscribe first.' })
      return
    }

    setBroadcastSending(true)
    const html = generateEmailHtml(selectedTemplate, customEmailData)
    const res = await api.broadcastNewsletter({
      subject: customEmailData.subject,
      headline: customEmailData.headline,
      lead: customEmailData.lead,
      ctaText: customEmailData.ctaText,
      ctaLink: customEmailData.ctaUrl,
      templateId: selectedTemplate.id,
      htmlContent: html
    })
    if (res && res.success) {
      setBroadcastStatus({ type: 'success', text: res.message || `Broadcast sent to ${subscribers.length} subscriber(s).` })
    } else {
      setBroadcastStatus({ type: 'error', text: res?.message || 'Failed to broadcast newsletter. Please check your session or Resend configuration.' })
    }
    setBroadcastSending(false)
  }

  // Contact direct reply via Resend
  const handleSendDirectReply = async (e) => {
    e.preventDefault()
    if (!activeMessageDetail || !replyText.trim()) return
    setReplySending(true)
    setReplyFeedback({ type: '', text: '' })
    const res = await api.replyToContactMessage(activeMessageDetail.id, {
      subject: `Re: Your enquiry to Fortress Advisory`,
      replyBody: replyText.trim(),
      clientEmail: activeMessageDetail.email,
      clientName: activeMessageDetail.fullName
    })
    if (res && res.success) {
      setReplyFeedback({ type: 'success', text: res.message || `Reply sent to ${activeMessageDetail.email}.` })
      setReplyText('')
      const updated = messages.map(m => m.id === activeMessageDetail.id ? { ...m, status: 'Replied' } : m)
      setMessages(updated)
      setActiveMessageDetail(prev => ({ ...prev, status: 'Replied' }))
      try { localStorage.setItem('fortress_contact_messages', JSON.stringify(updated)) } catch {}
    } else {
      setReplyFeedback({ type: 'error', text: res?.message || 'Failed to send reply email.' })
    }
    setReplySending(false)
  }

  // Settings Handlers
  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPasswordStatus({ type: '', text: '' })

    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({ type: 'error', text: 'New password must be at least 6 characters long.' })
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ type: 'error', text: 'New password and confirmation do not match.' })
      return
    }

    setPasswordSaving(true)
    const res = await api.changePassword(passwordForm.currentPassword, passwordForm.newPassword)
    if (res && res.success) {
      localStorage.setItem('fortress_admin_local_pass', passwordForm.newPassword)
      setPasswordStatus({ type: 'success', text: 'Password updated successfully.' })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } else if (res && res.fallback) {
      const savedLocalPass = localStorage.getItem('fortress_admin_local_pass') || 'admin123'
      if (passwordForm.currentPassword === savedLocalPass || passwordForm.currentPassword === 'admin123') {
        localStorage.setItem('fortress_admin_local_pass', passwordForm.newPassword)
        setPasswordStatus({ type: 'success', text: 'Password updated locally (offline mode).' })
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        setPasswordStatus({ type: 'error', text: 'Current password is incorrect.' })
      }
    } else {
      setPasswordStatus({ type: 'error', text: res?.message || 'Failed to update password.' })
    }
    setPasswordSaving(false)
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    setSettingsSaving(true)
    setSettingsSavedMsg('')
    const res = await api.updateAdminSettings(settingsForm)
    if (res && res.success) {
      if (settingsForm.adminEmail) {
        setAdminEmail(settingsForm.adminEmail)
        localStorage.setItem('fortress_admin_email', settingsForm.adminEmail)
      }
      setSettingsSavedMsg('Settings saved successfully.')
    } else {
      try {
        localStorage.setItem('fortress_admin_settings', JSON.stringify(settingsForm))
      } catch {}
      setSettingsSavedMsg('Settings saved.')
    }
    setSettingsSaving(false)
    setTimeout(() => setSettingsSavedMsg(''), 4000)
  }

  const handleSendTestSignInEmail = async () => {
    setSendingSignInTest(true)
    setSignInTestMsg('')
    const res = await api.sendSignInEmail()
    if (res && res.success) {
      setSignInTestMsg(`Sign-in notification dispatched to ${res.to || adminEmail}.`)
    } else {
      setSignInTestMsg('Unable to connect to mail service right now.')
    }
    setSendingSignInTest(false)
    setTimeout(() => setSignInTestMsg(''), 5000)
  }

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      blogs,
      messages,
      subscribers,
      settings: settingsForm
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fortress-advisory-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Metrics
  const totalViews = blogs.reduce((sum, b) => sum + (b.views || 0), 0)
  const newMessagesCount = messages.filter(m => m.status === 'New').length

  // Filtered lists
  const filteredBlogs = blogs.filter(b => 
    b.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
    b.category.toLowerCase().includes(blogSearch.toLowerCase())
  )

  const filteredMessages = messages.filter(m => {
    const matchSearch = 
      m.fullName.toLowerCase().includes(messageSearch.toLowerCase()) ||
      m.organisation.toLowerCase().includes(messageSearch.toLowerCase()) ||
      m.message.toLowerCase().includes(messageSearch.toLowerCase())
    if (messageFilter === 'All') return matchSearch
    return matchSearch && m.status === messageFilter
  })

  const filteredSubscribers = subscribers.filter(s =>
    s.email.toLowerCase().includes(subscriberSearch.toLowerCase())
  )

  return (
    <div className="admin-app">
      {/* ------------------------------------------------------------------
          TOP NAVBAR
          ------------------------------------------------------------------ */}
      <header className="admin-header">
        <div className="admin-header__inner">
          <div className="admin-header__brand">
            <Link to="/admin" className="admin-header__logo-link">
              <img src="/logo.png" alt="Fortress Advisory" className="admin-header__logo" />
            </Link>
            <span className="admin-header__badge">Management Console</span>
          </div>

          <div className="admin-header__actions">
            <Link to="/" target="_blank" rel="noopener noreferrer" className="admin-header__view-site-btn">
              <span>View Live Website</span>
              <ArrowUpRight size={16} />
            </Link>

            <div className="admin-header__user">
              <span className="admin-header__user-email">{adminEmail}</span>
              <button 
                type="button" 
                onClick={handleLogout} 
                className="admin-header__logout-btn"
                title="Log out"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------
          TAB NAVIGATION BAR
          ------------------------------------------------------------------ */}
      <nav className="admin-nav">
        <div className="admin-nav__inner">
          <button 
            type="button" 
            onClick={() => setActiveTab('overview')}
            className={`admin-nav__btn ${activeTab === 'overview' ? 'admin-nav__btn--active' : ''}`}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>

          <button 
            type="button" 
            onClick={() => setActiveTab('blogs')}
            className={`admin-nav__btn ${activeTab === 'blogs' ? 'admin-nav__btn--active' : ''}`}
          >
            <FileText size={18} />
            <span>Blog Articles ({blogs.length})</span>
          </button>

          <button 
            type="button" 
            onClick={() => setActiveTab('messages')}
            className={`admin-nav__btn ${activeTab === 'messages' ? 'admin-nav__btn--active' : ''}`}
          >
            <MessageSquare size={18} />
            <span>Contact Enquiries</span>
            {newMessagesCount > 0 && (
              <span className="admin-nav__counter">{newMessagesCount}</span>
            )}
          </button>

          <button 
            type="button" 
            onClick={() => setActiveTab('newsletter')}
            className={`admin-nav__btn ${activeTab === 'newsletter' ? 'admin-nav__btn--active' : ''}`}
          >
            <Mail size={18} />
            <span>Newsletter &amp; Templates</span>
          </button>

          <button 
            type="button" 
            onClick={() => setActiveTab('settings')}
            className={`admin-nav__btn ${activeTab === 'settings' ? 'admin-nav__btn--active' : ''}`}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* ------------------------------------------------------------------
          MAIN CONTENT AREA
          ------------------------------------------------------------------ */}
      <main className="admin-main">
        
        {/* ================================================================
            TAB 1: OVERVIEW
            ================================================================ */}
        {activeTab === 'overview' && (
          <section className="admin-section">
            <div className="admin-section__head">
              <h1 className="admin-section__title">Executive Operations Overview</h1>
              <p className="admin-section__desc">
                Summary of public communications, incoming advisory inquiries, and published integrity insights.
              </p>
            </div>

            {/* Metric Stat Cards */}
            <div className="admin-stats-grid">
              <div className="admin-stat-card" onClick={() => setActiveTab('blogs')}>
                <div className="admin-stat-card__icon admin-stat-card__icon--navy">
                  <FileText size={22} />
                </div>
                <div className="admin-stat-card__data">
                  <span className="admin-stat-card__label">Published Insights</span>
                  <span className="admin-stat-card__val">{blogs.filter(b => b.status === 'Published').length}</span>
                  <span className="admin-stat-card__sub">{totalViews.toLocaleString()} total article reads</span>
                </div>
              </div>

              <div className="admin-stat-card" onClick={() => setActiveTab('messages')}>
                <div className="admin-stat-card__icon admin-stat-card__icon--blue">
                  <MessageSquare size={22} />
                </div>
                <div className="admin-stat-card__data">
                  <span className="admin-stat-card__label">Contact Enquiries</span>
                  <span className="admin-stat-card__val">{messages.length}</span>
                  <span className="admin-stat-card__sub">{newMessagesCount} require executive review</span>
                </div>
              </div>

              <div className="admin-stat-card" onClick={() => setActiveTab('newsletter')}>
                <div className="admin-stat-card__icon admin-stat-card__icon--gold">
                  <Mail size={22} />
                </div>
                <div className="admin-stat-card__data">
                  <span className="admin-stat-card__label">Active Subscribers</span>
                  <span className="admin-stat-card__val">{subscribers.length}</span>
                  <span className="admin-stat-card__sub">3 corporate email templates ready</span>
                </div>
              </div>
            </div>

            {/* Recent Enquiries & Recent Articles Quick Peek */}
            <div className="admin-overview-grid">
              {/* Recent Messages */}
              <div className="admin-panel">
                <div className="admin-panel__head">
                  <h2 className="admin-panel__title">Recent Contact Enquiries</h2>
                  <button type="button" onClick={() => setActiveTab('messages')} className="admin-panel__link-btn">
                    <span>View all</span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="admin-panel__body">
                  {messages.length === 0 ? (
                    <p className="admin-panel__empty">
                      No contact enquiries received yet.
                    </p>
                  ) : (
                    messages.slice(0, 3).map(msg => (
                      <div 
                        key={msg.id} 
                        className="admin-recent-row"
                        onClick={() => {
                          setActiveMessageDetail(msg)
                          setActiveTab('messages')
                        }}
                      >
                        <div className="admin-recent-row__info">
                          <span className="admin-recent-row__title">{msg.fullName}</span>
                          <span className="admin-recent-row__meta">{msg.organisation || 'Individual Inquiry'} &bull; {msg.date}</span>
                        </div>
                        <span className={`admin-status-badge admin-status-badge--${msg.status.toLowerCase()}`}>
                          {msg.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Blog Posts */}
              <div className="admin-panel">
                <div className="admin-panel__head">
                  <h2 className="admin-panel__title">Recent Published Insights</h2>
                  <button type="button" onClick={() => setActiveTab('blogs')} className="admin-panel__link-btn">
                    <span>Manage all</span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="admin-panel__body">
                  {blogs.slice(0, 3).map(blog => (
                    <div 
                      key={blog.id} 
                      className="admin-recent-row"
                      onClick={() => handleEditBlog(blog)}
                    >
                      <div className="admin-recent-row__info">
                        <span className="admin-recent-row__title">{blog.title}</span>
                        <span className="admin-recent-row__meta">{blog.category} &bull; {blog.date}</span>
                      </div>
                      <span className="admin-status-badge admin-status-badge--published">
                        {blog.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}


        {/* ================================================================
            TAB 2: BLOG POSTS
            ================================================================ */}
        {activeTab === 'blogs' && (
          <section className="admin-section">
            <div className="admin-section__head-row">
              <div>
                <h1 className="admin-section__title">Blog Articles &amp; Insights</h1>
                <p className="admin-section__desc">
                  Create, publish, and edit thought leadership articles for the Fortress Advisory blog.
                </p>
              </div>

              <button 
                type="button" 
                onClick={handleOpenNewBlog} 
                className="admin-btn admin-btn--primary"
              >
                <Plus size={18} />
                <span>New Article</span>
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="admin-toolbar">
              <div className="admin-search-wrap">
                <Search size={18} className="admin-search-icon" />
                <input 
                  type="text" 
                  value={blogSearch}
                  onChange={(e) => setBlogSearch(e.target.value)}
                  placeholder="Search articles by title or category..."
                  className="admin-search-input"
                />
              </div>
            </div>

            {/* Blogs Table */}
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Article Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Reads</th>
                    <th className="admin-table__th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBlogs.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="admin-table__empty">No articles match your search criteria.</td>
                    </tr>
                  ) : (
                    filteredBlogs.map((post) => (
                      <tr key={post.id}>
                        <td>
                          <div className="admin-table__title-cell">
                            <strong>{post.title}</strong>
                            <span className="admin-table__slug">/blog/{post.slug}</span>
                          </div>
                        </td>
                        <td>
                          <span className="admin-cat-pill">{post.category}</span>
                        </td>
                        <td className="admin-table__nowrap">{post.date}</td>
                        <td>
                          <span className={`admin-status-badge admin-status-badge--${post.status.toLowerCase()}`}>
                            {post.status}
                          </span>
                        </td>
                        <td>{post.views ? post.views.toLocaleString() : '—'}</td>
                        <td className="admin-table__actions-cell">
                          <Link 
                            to={`/blog/${post.slug}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="admin-table__action-btn"
                            title="View live article"
                          >
                            <ExternalLink size={16} />
                          </Link>
                          <button 
                            type="button" 
                            onClick={() => handleEditBlog(post)} 
                            className="admin-table__action-btn"
                            title="Edit article"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleDeleteBlog(post.id)} 
                            className="admin-table__action-btn admin-table__action-btn--delete"
                            title="Delete article"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}


        {/* ================================================================
            TAB 3: CONTACT ENQUIRIES
            ================================================================ */}
        {activeTab === 'messages' && (
          <section className="admin-section">
            <div className="admin-section__head-row">
              <div>
                <h1 className="admin-section__title">Contact Form Enquiries</h1>
                <p className="admin-section__desc">
                  Incoming advisory inquiries, investigation requests, and training consultations submitted via the contact form.
                </p>
              </div>

              <div className="admin-pill-group">
                {['All', 'New', 'Reviewed', 'Replied'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setMessageFilter(st)}
                    className={`admin-filter-pill ${messageFilter === st ? 'admin-filter-pill--active' : ''}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="admin-toolbar">
              <div className="admin-search-wrap">
                <Search size={18} className="admin-search-icon" />
                <input 
                  type="text" 
                  value={messageSearch}
                  onChange={(e) => setMessageSearch(e.target.value)}
                  placeholder="Search enquiries by client name, organisation or content..."
                  className="admin-search-input"
                />
              </div>
            </div>

            {/* Messages Table */}
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client Name</th>
                    <th>Organisation</th>
                    <th>Email Address</th>
                    <th>Date Received</th>
                    <th>Status</th>
                    <th className="admin-table__th-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMessages.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="admin-table__empty">No contact enquiries found.</td>
                    </tr>
                  ) : (
                    filteredMessages.map((msg) => (
                      <tr 
                        key={msg.id}
                        className={activeMessageDetail?.id === msg.id ? 'admin-table__row--selected' : ''}
                      >
                        <td>
                          <strong>{msg.fullName}</strong>
                        </td>
                        <td>{msg.organisation || 'Independent / Individual'}</td>
                        <td>
                          <a href={`mailto:${msg.email}`} className="admin-table__link">
                            {msg.email}
                          </a>
                        </td>
                        <td className="admin-table__nowrap">{msg.date}</td>
                        <td>
                          <span className={`admin-status-badge admin-status-badge--${msg.status.toLowerCase()}`}>
                            {msg.status}
                          </span>
                        </td>
                        <td className="admin-table__actions-cell">
                          <button
                            type="button"
                            onClick={() => setActiveMessageDetail(msg)}
                            className="admin-table__view-btn"
                          >
                            <Eye size={16} />
                            <span>Review</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="admin-table__action-btn admin-table__action-btn--delete"
                            title="Delete enquiry"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}


        {/* ================================================================
            TAB 4: NEWSLETTER & TEMPLATES
            ================================================================ */}
        {activeTab === 'newsletter' && (
          <section className="admin-section">
            <div className="admin-section__head-row">
              <div>
                <h1 className="admin-section__title">Newsletter &amp; Email Communications</h1>
                <p className="admin-section__desc">
                  Design executive briefings using Fortress Advisory templates, and manage verified subscriber lists.
                </p>
              </div>

              <div className="admin-pill-group">
                <button
                  type="button"
                  onClick={() => setNewsletterSubTab('templates')}
                  className={`admin-filter-pill ${newsletterSubTab === 'templates' ? 'admin-filter-pill--active' : ''}`}
                >
                  Newsletter Templates
                </button>
                <button
                  type="button"
                  onClick={() => setNewsletterSubTab('subscribers')}
                  className={`admin-filter-pill ${newsletterSubTab === 'subscribers' ? 'admin-filter-pill--active' : ''}`}
                >
                  Subscribers List ({subscribers.length})
                </button>
              </div>
            </div>

            {/* Sub-tab 1: Design Templates */}
            {newsletterSubTab === 'templates' && (
              <div className="admin-templates-layout">
                
                {/* Left Controls & Customizer */}
                <div className="admin-templates-sidebar">
                  
                  {/* Template Picker */}
                  <div className="admin-control-group">
                    <label className="admin-control-label">Select Template Style</label>
                    <div className="admin-template-cards">
                      {newsletterTemplates.map((tpl) => (
                        <div
                          key={tpl.id}
                          onClick={() => setSelectedTemplate(tpl)}
                          className={`admin-template-card ${selectedTemplate.id === tpl.id ? 'admin-template-card--active' : ''}`}
                        >
                          <div className="admin-template-card__header">
                            <span className="admin-template-card__cat">{tpl.category}</span>
                            {selectedTemplate.id === tpl.id && (
                              <Check size={16} className="admin-template-card__check" />
                            )}
                          </div>
                          <h4 className="admin-template-card__name">{tpl.name}</h4>
                          <p className="admin-template-card__desc">{tpl.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Live Editor Inputs */}
                  <div className="admin-control-group">
                    <label className="admin-control-label">Email Subject Line</label>
                    <input
                      type="text"
                      value={customEmailData.subject}
                      onChange={(e) => setCustomEmailData({ ...customEmailData, subject: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-control-group">
                    <label className="admin-control-label">Headline</label>
                    <input
                      type="text"
                      value={customEmailData.headline}
                      onChange={(e) => setCustomEmailData({ ...customEmailData, headline: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-control-group">
                    <label className="admin-control-label">Executive Lead Paragraph</label>
                    <textarea
                      rows="3"
                      value={customEmailData.lead}
                      onChange={(e) => setCustomEmailData({ ...customEmailData, lead: e.target.value })}
                      className="admin-form-textarea"
                    />
                  </div>

                  <div className="admin-control-group">
                    <label className="admin-control-label">Key Strategic Points (One per line)</label>
                    <textarea
                      rows="4"
                      value={(customEmailData.takeaways || []).join('\n')}
                      onChange={(e) => setCustomEmailData({
                        ...customEmailData,
                        takeaways: e.target.value.split('\n').filter(line => line.trim() !== '')
                      })}
                      className="admin-form-textarea"
                    />
                  </div>

                  <div className="admin-control-group">
                    <label className="admin-control-label">Primary Button Text</label>
                    <input
                      type="text"
                      value={customEmailData.ctaText}
                      onChange={(e) => setCustomEmailData({ ...customEmailData, ctaText: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-control-group">
                    <label className="admin-control-label">Button Destination URL</label>
                    <input
                      type="url"
                      value={customEmailData.ctaUrl}
                      onChange={(e) => setCustomEmailData({ ...customEmailData, ctaUrl: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="admin-template-actions">
                    <button
                      type="button"
                      onClick={handleCopyHtml}
                      className="admin-btn admin-btn--outline"
                    >
                      {copiedHtml ? <Check size={18} color="#10b981" /> : <Copy size={18} />}
                      <span>{copiedHtml ? 'HTML Copied to Clipboard!' : 'Copy Production HTML'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendTestNewsletter}
                      disabled={broadcastTesting}
                      className="admin-btn admin-btn--outline"
                    >
                      <Mail size={18} />
                      <span>{broadcastTesting ? 'Sending Test...' : `Send Test to ${adminEmail}`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendBroadcast}
                      disabled={broadcastSending}
                      className="admin-btn admin-btn--primary"
                    >
                      <Send size={18} />
                      <span>
                        {broadcastSending
                          ? 'Sending Broadcast...'
                          : `Send to ${subscribers.length} Subscriber${subscribers.length === 1 ? '' : 's'}`}
                      </span>
                    </button>
                  </div>

                  {broadcastStatus.text && (
                    <div className={`admin-settings-alert admin-settings-alert--${broadcastStatus.type}`}>
                      <span>{broadcastStatus.text}</span>
                    </div>
                  )}

                </div>

                {/* Right Live Preview Frame */}
                <div className="admin-templates-preview-pane">
                  
                  {/* Device Switcher */}
                  <div className="admin-preview-toolbar">
                    <span className="admin-preview-label">Live Template Preview</span>

                    <div className="admin-device-toggle">
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('desktop')}
                        className={`admin-device-btn ${previewDevice === 'desktop' ? 'admin-device-btn--active' : ''}`}
                        title="Desktop Preview"
                      >
                        <Monitor size={18} />
                        <span>Desktop</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewDevice('mobile')}
                        className={`admin-device-btn ${previewDevice === 'mobile' ? 'admin-device-btn--active' : ''}`}
                        title="Mobile Preview"
                      >
                        <Smartphone size={18} />
                        <span>Mobile</span>
                      </button>
                    </div>
                  </div>

                  {/* Preview Container Frame */}
                  <div className={`admin-preview-frame admin-preview-frame--${previewDevice}`}>
                    <div className="email-preview-card">
                      {/* Email Header */}
                      <div className="email-preview-header">
                        <div className="email-preview-logo-row">
                          <img src="/logo-light.png" alt="Fortress Advisory" className="email-preview-logo" />
                        </div>
                        <p className="email-preview-tagline">
                          Safeguarding Integrity. Enabling Ethical Leadership.
                        </p>
                      </div>

                      {/* Email Body */}
                      <div className="email-preview-body">
                        <span className="email-preview-cat">{selectedTemplate.category}</span>
                        <h2 className="email-preview-title">{customEmailData.headline}</h2>
                        <p className="email-preview-p">{customEmailData.lead}</p>

                        <div className="email-preview-highlight">
                          <h4 className="email-preview-highlight-title">Key Strategic Points &amp; Radar Items</h4>
                          <ul className="email-preview-list">
                            {(customEmailData.takeaways && customEmailData.takeaways.length > 0
                              ? customEmailData.takeaways
                              : selectedTemplate.defaultTakeaways
                            ).map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="email-preview-cta-wrap">
                          <a 
                            href={customEmailData.ctaUrl || selectedTemplate.ctaUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="email-preview-cta-btn"
                          >
                            {customEmailData.ctaText}
                          </a>
                        </div>
                      </div>

                      {/* Email Footer */}
                      <div className="email-preview-footer">
                        <p>You are receiving this executive briefing as a verified subscriber of Fortress Advisory.</p>
                        <p>&copy; 2026 Fortress Advisory. All rights reserved.</p>
                        <p>
                          <a href="#privacy">Privacy Statement</a> &bull; <a href="#unsubscribe">Unsubscribe</a>
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* Sub-tab 2: Subscribers List */}
            {newsletterSubTab === 'subscribers' && (
              <div>
                <div className="admin-toolbar" style={{ flexWrap: 'wrap', gap: '12px' }}>
                  <div className="admin-search-wrap">
                    <Search size={18} className="admin-search-icon" />
                    <input 
                      type="text" 
                      value={subscriberSearch}
                      onChange={(e) => setSubscriberSearch(e.target.value)}
                      placeholder="Search subscribers by email address..."
                      className="admin-search-input"
                    />
                  </div>

                  <form onSubmit={handleAddSubscriber} style={{ display: 'flex', gap: '10px', flex: '1 1 320px', maxWidth: '460px' }}>
                    <input
                      type="email"
                      value={newSubscriberEmail}
                      onChange={(e) => setNewSubscriberEmail(e.target.value)}
                      placeholder="Add subscriber email..."
                      className="admin-form-input"
                      required
                    />
                    <button type="submit" className="admin-btn admin-btn--primary" style={{ whiteSpace: 'nowrap' }}>
                      <Plus size={18} />
                      <span>Add</span>
                    </button>
                  </form>
                </div>

                {subscriberFeedback && (
                  <div className="admin-settings-alert admin-settings-alert--success" style={{ marginBottom: '16px' }}>
                    <span>{subscriberFeedback}</span>
                  </div>
                )}

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Subscriber Email</th>
                        <th>Subscription Date</th>
                        <th>Status</th>
                        <th className="admin-table__th-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSubscribers.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="admin-table__empty">No subscribers found.</td>
                        </tr>
                      ) : (
                        filteredSubscribers.map((sub) => (
                          <tr key={sub.id}>
                            <td>
                              <strong>{sub.email}</strong>
                            </td>
                            <td>{sub.date}</td>
                            <td>
                              <span className="admin-status-badge admin-status-badge--active">
                                {sub.status}
                              </span>
                            </td>
                            <td className="admin-table__actions-cell">
                              <button
                                type="button"
                                onClick={() => handleDeleteSubscriber(sub.id)}
                                className="admin-table__action-btn admin-table__action-btn--delete"
                                title="Remove subscriber"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </section>
        )}

        {/* ================================================================
            TAB 5: ADMIN SETTINGS
            ================================================================ */}
        {activeTab === 'settings' && (
          <section className="admin-section">
            <div className="admin-section__head">
              <h1 className="admin-section__title">Portal &amp; Security Settings</h1>
              <p className="admin-section__desc">
                Update administrator credentials, configure sign-in security alerts, and manage inquiry and newsletter preferences.
              </p>
            </div>

            <div className="admin-settings-grid">
              
              {/* Card 1: Change Password */}
              <div className="admin-settings-card">
                <div className="admin-settings-card__head">
                  <div className="admin-settings-card__icon">
                    <Lock size={20} />
                  </div>
                  <div>
                    <h2 className="admin-settings-card__title">Security &amp; Password</h2>
                    <p className="admin-settings-card__sub">Update your administrator login password.</p>
                  </div>
                </div>

                {passwordStatus.text && (
                  <div className={`admin-settings-alert admin-settings-alert--${passwordStatus.type}`}>
                    <span>{passwordStatus.text}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="admin-settings-form">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="current-password">Current Password</label>
                    <div className="admin-pw-wrap">
                      <input
                        id="current-password"
                        type={showCurrentPw ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        placeholder="Enter current password"
                        className="admin-form-input admin-pw-input"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPw(!showCurrentPw)}
                        className="admin-pw-toggle"
                        aria-label={showCurrentPw ? 'Hide password' : 'Show password'}
                      >
                        {showCurrentPw ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="new-password">New Password</label>
                    <div className="admin-pw-wrap">
                      <input
                        id="new-password"
                        type={showNewPw ? 'text' : 'password'}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        placeholder="Minimum 6 characters"
                        className="admin-form-input admin-pw-input"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPw(!showNewPw)}
                        className="admin-pw-toggle"
                        aria-label={showNewPw ? 'Hide password' : 'Show password'}
                      >
                        {showNewPw ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="confirm-password">Confirm New Password</label>
                    <input
                      id="confirm-password"
                      type={showNewPw ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Re-enter new password"
                      className="admin-form-input"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="admin-btn admin-btn--primary"
                  >
                    {passwordSaving ? 'Updating Password...' : 'Update Password'}
                  </button>
                </form>
              </div>

              {/* Card 2: Sign-In & Administrator Profile */}
              <form onSubmit={handleSaveSettings} className="admin-settings-card">
                <div className="admin-settings-card__head">
                  <div className="admin-settings-card__icon">
                    <Shield size={20} />
                  </div>
                  <div>
                    <h2 className="admin-settings-card__title">Administrator Profile &amp; Sign-In Alerts</h2>
                    <p className="admin-settings-card__sub">Manage login email and automated sign-in notifications.</p>
                  </div>
                </div>

                {settingsSavedMsg && (
                  <div className="admin-settings-alert admin-settings-alert--success">
                    <span>{settingsSavedMsg}</span>
                  </div>
                )}

                {signInTestMsg && (
                  <div className="admin-settings-alert admin-settings-alert--success">
                    <span>{signInTestMsg}</span>
                  </div>
                )}

                <div className="admin-settings-form">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="admin-display-name">Administrator Name</label>
                    <input
                      id="admin-display-name"
                      type="text"
                      value={settingsForm.adminDisplayName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, adminDisplayName: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="admin-login-email">Administrator Login Email</label>
                    <input
                      id="admin-login-email"
                      type="email"
                      value={settingsForm.adminEmail}
                      onChange={(e) => setSettingsForm({ ...settingsForm, adminEmail: e.target.value })}
                      className="admin-form-input"
                      required
                    />
                  </div>

                  <label className="admin-toggle-row">
                    <div className="admin-toggle-copy">
                      <span className="admin-toggle-title">Sign-In Email Notification</span>
                      <span className="admin-toggle-desc">Send a security notification email whenever the admin logs in.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm.notifyOnSignIn)}
                      onChange={(e) => setSettingsForm({ ...settingsForm, notifyOnSignIn: e.target.checked })}
                      className="admin-toggle-checkbox"
                    />
                  </label>

                  <div className="admin-settings-actions-row">
                    <button
                      type="submit"
                      disabled={settingsSaving}
                      className="admin-btn admin-btn--primary"
                    >
                      {settingsSaving ? 'Saving...' : 'Save Profile Settings'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSendTestSignInEmail}
                      disabled={sendingSignInTest}
                      className="admin-btn admin-btn--outline"
                    >
                      <Mail size={16} />
                      <span>{sendingSignInTest ? 'Sending...' : 'Send Sign-In Email'}</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Card 3: Inquiry & Newsletter Notifications */}
              <form onSubmit={handleSaveSettings} className="admin-settings-card">
                <div className="admin-settings-card__head">
                  <div className="admin-settings-card__icon">
                    <Bell size={20} />
                  </div>
                  <div>
                    <h2 className="admin-settings-card__title">Notifications &amp; Communications</h2>
                    <p className="admin-settings-card__sub">Control where contact alerts are routed and automated client replies.</p>
                  </div>
                </div>

                <div className="admin-settings-form">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="contact-routing-email">Contact Inquiry Alert Email</label>
                    <input
                      id="contact-routing-email"
                      type="email"
                      value={settingsForm.contactNotificationEmail}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contactNotificationEmail: e.target.value })}
                      placeholder="info@fortressriskadvisory.com"
                      className="admin-form-input"
                    />
                  </div>

                  <label className="admin-toggle-row">
                    <div className="admin-toggle-copy">
                      <span className="admin-toggle-title">New Contact Inquiry Alerts</span>
                      <span className="admin-toggle-desc">Notify advisory inbox immediately when a visitor submits the contact form.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm.notifyOnContact)}
                      onChange={(e) => setSettingsForm({ ...settingsForm, notifyOnContact: e.target.checked })}
                      className="admin-toggle-checkbox"
                    />
                  </label>

                  <label className="admin-toggle-row">
                    <div className="admin-toggle-copy">
                      <span className="admin-toggle-title">Client Auto-Acknowledgement</span>
                      <span className="admin-toggle-desc">Automatically send confirmation email to clients after form submission.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm.autoAcknowledgeClient)}
                      onChange={(e) => setSettingsForm({ ...settingsForm, autoAcknowledgeClient: e.target.checked })}
                      className="admin-toggle-checkbox"
                    />
                  </label>

                  <label className="admin-toggle-row">
                    <div className="admin-toggle-copy">
                      <span className="admin-toggle-title">Newsletter Welcome Email</span>
                      <span className="admin-toggle-desc">Send Executive Insights welcome email to newly subscribed readers.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm.sendNewsletterWelcome)}
                      onChange={(e) => setSettingsForm({ ...settingsForm, sendNewsletterWelcome: e.target.checked })}
                      className="admin-toggle-checkbox"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={settingsSaving}
                    className="admin-btn admin-btn--primary"
                  >
                    {settingsSaving ? 'Saving...' : 'Save Notification Settings'}
                  </button>
                </div>
              </form>

              {/* Card 4: Editorial Defaults & Data Backup */}
              <form onSubmit={handleSaveSettings} className="admin-settings-card">
                <div className="admin-settings-card__head">
                  <div className="admin-settings-card__icon">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="admin-settings-card__title">Editorial Defaults &amp; Data Export</h2>
                    <p className="admin-settings-card__sub">Configure default article metadata and download portal backups.</p>
                  </div>
                </div>

                <div className="admin-settings-form">
                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="default-author">Default Article Author</label>
                    <input
                      id="default-author"
                      type="text"
                      value={settingsForm.defaultAuthor}
                      onChange={(e) => setSettingsForm({ ...settingsForm, defaultAuthor: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label" htmlFor="default-read-time">Default Read Time</label>
                    <input
                      id="default-read-time"
                      type="text"
                      value={settingsForm.defaultReadTime}
                      onChange={(e) => setSettingsForm({ ...settingsForm, defaultReadTime: e.target.value })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-settings-actions-row">
                    <button
                      type="submit"
                      disabled={settingsSaving}
                      className="admin-btn admin-btn--primary"
                    >
                      {settingsSaving ? 'Saving...' : 'Save Editorial Defaults'}
                    </button>

                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="admin-btn admin-btn--outline"
                    >
                      <Download size={16} />
                      <span>Export JSON Backup</span>
                    </button>
                  </div>
                </div>
              </form>

            </div>
          </section>
        )}

      </main>

      {/* ------------------------------------------------------------------
          MODAL: CREATE / EDIT BLOG POST
          ------------------------------------------------------------------ */}
      {blogModalOpen && editingBlog && (
        <div className="admin-modal-backdrop" onClick={() => setBlogModalOpen(false)}>
          <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2 className="admin-modal-title">
                {editingBlog.id ? 'Edit Thought Leadership Post' : 'Create Thought Leadership Post'}
              </h2>
              <button 
                type="button" 
                onClick={() => setBlogModalOpen(false)} 
                className="admin-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="admin-modal-form">
              <div className="admin-form-group">
                <label className="admin-form-label">Article Title</label>
                <input
                  type="text"
                  value={editingBlog.title}
                  onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                  placeholder="e.g. Building a Culture of Integrity: Why Ethical Leadership Matters"
                  className="admin-form-input"
                  required
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Category</label>
                  <select
                    value={editingBlog.category}
                    onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })}
                    className="admin-form-select"
                  >
                    <option value="Ethics & Integrity">Ethics &amp; Integrity</option>
                    <option value="Governance & Compliance">Governance &amp; Compliance</option>
                    <option value="Fraud Risk & Investigations">Fraud Risk &amp; Investigations</option>
                    <option value="Leadership Coaching">Leadership Coaching</option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Publication Status</label>
                  <select
                    value={editingBlog.status}
                    onChange={(e) => setEditingBlog({ ...editingBlog, status: e.target.value })}
                    className="admin-form-select"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Estimated Read Time</label>
                  <input
                    type="text"
                    value={editingBlog.readTime}
                    onChange={(e) => setEditingBlog({ ...editingBlog, readTime: e.target.value })}
                    placeholder="e.g. 5 min read"
                    className="admin-form-input"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Featured Image</label>
                  <select
                    value={editingBlog.image}
                    onChange={(e) => setEditingBlog({ ...editingBlog, image: e.target.value })}
                    className="admin-form-select"
                  >
                    <option value="/service5.jpg">Contract Review (service5.jpg)</option>
                    <option value="/why2.jpg">Boardroom Meeting (why2.jpg)</option>
                    <option value="/why1.jpg">Investigation Clipboard (why1.jpg)</option>
                    <option value="/why3.jpg">Executive Coffee (why3.jpg)</option>
                    <option value="/service4.jpg">Trust Scrabble Tiles (service4.jpg)</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Article Summary / Excerpt</label>
                <textarea
                  rows="3"
                  value={editingBlog.excerpt}
                  onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  placeholder="Summary text displayed on blog overview and card previews..."
                  className="admin-form-textarea"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Full Article Body</label>
                <textarea
                  rows="6"
                  value={editingBlog.content || ''}
                  onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })}
                  placeholder="Write the full article content here (use ### for section headings)..."
                  className="admin-form-textarea"
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  onClick={() => setBlogModalOpen(false)}
                  className="admin-btn admin-btn--outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn--primary"
                >
                  Save &amp; Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------
          DRAWER / DETAIL MODAL: CONTACT ENQUIRY DETAIL
          ------------------------------------------------------------------ */}
      {activeMessageDetail && (
        <div className="admin-modal-backdrop" onClick={() => setActiveMessageDetail(null)}>
          <div className="admin-drawer-box" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer-header">
              <div>
                <span className={`admin-status-badge admin-status-badge--${activeMessageDetail.status.toLowerCase()}`}>
                  {activeMessageDetail.status}
                </span>
                <h2 className="admin-drawer-title">{activeMessageDetail.fullName}</h2>
                <p className="admin-drawer-meta">
                  {activeMessageDetail.organisation || 'Individual Inquiry'} &bull; Received {activeMessageDetail.date}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveMessageDetail(null)}
                className="admin-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-drawer-body">
              <div className="admin-drawer-field">
                <span className="admin-drawer-label">Sender Email</span>
                <a href={`mailto:${activeMessageDetail.email}`} className="admin-drawer-email-link">
                  {activeMessageDetail.email}
                </a>
              </div>

              <div className="admin-drawer-field">
                <span className="admin-drawer-label">Organisation / Entity</span>
                <span className="admin-drawer-val">{activeMessageDetail.organisation || 'None provided'}</span>
              </div>

              <div className="admin-drawer-field">
                <span className="admin-drawer-label">Enquiry Message</span>
                <div className="admin-drawer-message-box">
                  {activeMessageDetail.message}
                </div>
              </div>

              <div className="admin-drawer-field">
                <span className="admin-drawer-label">Update Status</span>
                <div className="admin-drawer-status-buttons">
                  {['New', 'Reviewed', 'Replied'].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(activeMessageDetail.id, st)}
                      className={`admin-status-select-btn ${activeMessageDetail.status === st ? 'admin-status-select-btn--active' : ''}`}
                    >
                      Mark as {st}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSendDirectReply} className="admin-drawer-field" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '18px' }}>
                <label className="admin-drawer-label" htmlFor="direct-reply-body">
                  Send Direct Reply (via Resend)
                </label>
                {replyFeedback.text && (
                  <div className={`admin-settings-alert admin-settings-alert--${replyFeedback.type}`}>
                    <span>{replyFeedback.text}</span>
                  </div>
                )}
                <textarea
                  id="direct-reply-body"
                  rows="4"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Write your reply to ${activeMessageDetail.fullName}...`}
                  className="admin-form-textarea"
                  required
                />
                <div>
                  <button
                    type="submit"
                    disabled={replySending}
                    className="admin-btn admin-btn--primary"
                  >
                    <Send size={16} />
                    <span>{replySending ? 'Sending Reply...' : 'Send Reply Email'}</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="admin-drawer-footer">
              <a
                href={`mailto:${activeMessageDetail.email}?subject=Regarding your enquiry to Fortress Advisory&body=Dear ${activeMessageDetail.fullName},%0D%0A%0D%0AThank you for contacting Fortress Advisory.`}
                className="admin-btn admin-btn--primary"
              >
                <Mail size={18} />
                <span>Reply via Email Client</span>
              </a>

              <button
                type="button"
                onClick={() => handleDeleteMessage(activeMessageDetail.id)}
                className="admin-btn admin-btn--outline"
              >
                <Trash2 size={18} />
                <span>Delete Enquiry</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

