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
  X, 
  ChevronRight,
  Sparkles,
  ArrowUpRight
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

export default function AdminDashboard() {
  const navigate = useNavigate()

  // Authentication check
  useEffect(() => {
    if (!isUserAuthenticated()) {
      navigate('/admin/login')
    }
  }, [navigate])

  // Active Tab: 'overview' | 'blogs' | 'messages' | 'newsletter'
  const [activeTab, setActiveTab] = useState('overview')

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
  const [broadcastSent, setBroadcastSent] = useState(false)
  const [newsletterSubTab, setNewsletterSubTab] = useState('templates') // 'templates' | 'subscribers'
  const [customEmailData, setCustomEmailData] = useState({
    subject: '',
    headline: '',
    lead: '',
    ctaText: ''
  })

  // Load initial data
  useEffect(() => {
    setBlogs(getAdminBlogs())
    setMessages(getContactMessages())
    setSubscribers(getSubscribers())
  }, [])

  // Sync newsletter custom form when template changes
  useEffect(() => {
    if (selectedTemplate) {
      setCustomEmailData({
        subject: selectedTemplate.defaultSubject,
        headline: selectedTemplate.defaultHeadline,
        lead: selectedTemplate.defaultLead,
        ctaText: selectedTemplate.ctaText
      })
    }
  }, [selectedTemplate])

  // Logout handler
  const handleLogout = () => {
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
      readTime: '5 min read',
      excerpt: '',
      status: 'Published',
      image: '/service5.jpg'
    })
    setBlogModalOpen(true)
  }

  const handleEditBlog = (blog) => {
    setEditingBlog({ ...blog })
    setBlogModalOpen(true)
  }

  const handleSaveBlog = (e) => {
    e.preventDefault()
    if (!editingBlog.title || !editingBlog.excerpt) return

    const slug = editingBlog.slug || editingBlog.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    const updated = saveAdminBlog({
      ...editingBlog,
      slug
    })
    setBlogs(updated)
    setBlogModalOpen(false)
    setEditingBlog(null)
  }

  const handleDeleteBlog = (id) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      const updated = deleteAdminBlog(id)
      setBlogs(updated)
    }
  }

  // Message handlers
  const handleStatusChange = (id, newStatus) => {
    const updated = updateMessageStatus(id, newStatus)
    setMessages(updated)
    if (activeMessageDetail && activeMessageDetail.id === id) {
      setActiveMessageDetail(prev => ({ ...prev, status: newStatus }))
    }
  }

  const handleDeleteMessage = (id) => {
    if (window.confirm('Delete this message?')) {
      const updated = deleteContactMessage(id)
      setMessages(updated)
      if (activeMessageDetail && activeMessageDetail.id === id) {
        setActiveMessageDetail(null)
      }
    }
  }

  // Subscriber handlers
  const handleDeleteSubscriber = (id) => {
    if (window.confirm('Remove subscriber from the newsletter list?')) {
      const updated = removeSubscriber(id)
      setSubscribers(updated)
    }
  }

  // Newsletter Actions
  const handleCopyHtml = () => {
    const html = generateEmailHtml(selectedTemplate, customEmailData)
    navigator.clipboard?.writeText(html)
    setCopiedHtml(true)
    setTimeout(() => setCopiedHtml(false), 2500)
  }

  const handleSendBroadcast = () => {
    const html = generateEmailHtml(selectedTemplate, customEmailData)
    api.broadcastNewsletter({
      subject: customEmailData.subject,
      headline: customEmailData.headline,
      lead: customEmailData.lead,
      ctaText: customEmailData.ctaText,
      templateId: selectedTemplate.id,
      htmlContent: html
    }).catch(err => console.warn('Newsletter broadcast error:', err))
    setBroadcastSent(true)
    setTimeout(() => setBroadcastSent(false), 3500)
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
              <span className="admin-header__user-email">admin@fortressadvisory.com</span>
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
                  {messages.slice(0, 3).map(msg => (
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
                        <span className="admin-recent-row__meta">{msg.organisation} &bull; {msg.date}</span>
                      </div>
                      <span className={`admin-status-badge admin-status-badge--${msg.status.toLowerCase()}`}>
                        {msg.status}
                      </span>
                    </div>
                  ))}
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
                    <label className="admin-control-label">Primary Button Text</label>
                    <input
                      type="text"
                      value={customEmailData.ctaText}
                      onChange={(e) => setCustomEmailData({ ...customEmailData, ctaText: e.target.value })}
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
                      onClick={handleSendBroadcast}
                      className="admin-btn admin-btn--primary"
                    >
                      <Send size={18} />
                      <span>{broadcastSent ? 'Broadcast Dispatched!' : `Send to ${subscribers.length} Subscribers`}</span>
                    </button>
                  </div>

                  {broadcastSent && (
                    <div className="admin-broadcast-success">
                      <Check size={18} />
                      <span>Simulated broadcast successfully queued for {subscribers.length} verified executive subscribers.</span>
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
                            {selectedTemplate.defaultTakeaways.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="email-preview-cta-wrap">
                          <a 
                            href={selectedTemplate.ctaUrl} 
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
                <div className="admin-toolbar">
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
                </div>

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
                  rows="4"
                  value={editingBlog.excerpt}
                  onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  placeholder="Summary text displayed on blog overview and card previews..."
                  className="admin-form-textarea"
                  required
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

