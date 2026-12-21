import { api } from '../services/api'

// Fortress Advisory Admin Data Storage (Hybrid: API first with localStorage cache & fallback)

const BLOGS_KEY = 'fortress_admin_blogs'
const MESSAGES_KEY = 'fortress_contact_messages'
const SUBSCRIBERS_KEY = 'fortress_newsletter_subscribers'
const AUTH_KEY = 'fortress_admin_auth'

// Initial Blog Seed Data
const defaultBlogs = [
  {
    id: 'post-1',
    slug: 'building-a-culture-of-integrity',
    title: 'Building a Culture of Integrity: Why Ethical Leadership Matters in Every Organisation',
    category: 'Ethics & Integrity',
    date: 'November 11, 2026',
    readTime: '5 min read',
    excerpt: 'Organisational integrity starts with ethical leadership, responsible decisions and a workplace culture built on trust and accountability. Discover how these values shape stronger organisations.',
    status: 'Published',
    image: '/service5.jpg',
    views: 1420
  },
  {
    id: 'post-2',
    slug: 'governance-and-compliance',
    title: 'Governance & Compliance: Frameworks for Boardroom Accountability',
    category: 'Governance & Compliance',
    date: 'October 28, 2026',
    readTime: '6 min read',
    excerpt: 'Perspectives on corporate governance, regulatory responsibilities and organisational accountability in fast-evolving sectors.',
    status: 'Published',
    image: '/why2.jpg',
    views: 980
  },
  {
    id: 'post-3',
    slug: 'fraud-risk-and-investigations',
    title: 'Fraud Risk & Investigations: Early Detection and Control Mechanisms',
    category: 'Fraud Risk & Investigations',
    date: 'October 15, 2026',
    readTime: '4 min read',
    excerpt: 'Understanding fraud risks, internal controls, investigations and prevention strategies for executive leadership teams.',
    status: 'Published',
    image: '/why1.jpg',
    views: 1150
  },
  {
    id: 'post-4',
    slug: 'managing-conflicts-of-interest',
    title: 'Managing Conflict of Interest in High-Stakes Procurement',
    category: 'Governance & Compliance',
    date: 'September 30, 2026',
    readTime: '5 min read',
    excerpt: 'Practical advisory on disclosure protocols, oversight bodies, and transparent vendor evaluations.',
    status: 'Draft',
    image: '/service3.jpg',
    views: 0
  }
]

// Initial Contact Messages Seed Data (empty — populated from live submissions)
const defaultMessages = []

// Initial Newsletter Subscribers Seed Data (empty — populated from live subscriptions)
const defaultSubscribers = []

const LEGACY_DUMMY_MESSAGE_IDS = new Set(['msg-1', 'msg-2', 'msg-3'])
const LEGACY_DUMMY_SUBSCRIBER_IDS = new Set(['sub-1', 'sub-2', 'sub-3', 'sub-4'])

// Auth helpers
export function isUserAuthenticated() {
  try {
    return localStorage.getItem(AUTH_KEY) === 'true'
  } catch {
    return false
  }
}

export function setAuthenticated(val) {
  try {
    localStorage.setItem(AUTH_KEY, val ? 'true' : 'false')
  } catch (err) {
    console.error('Error saving auth:', err)
  }
}

// Blog helpers
export function getAdminBlogs() {
  try {
    const data = localStorage.getItem(BLOGS_KEY)
    if (!data) {
      localStorage.setItem(BLOGS_KEY, JSON.stringify(defaultBlogs))
      return defaultBlogs
    }
    return JSON.parse(data)
  } catch {
    return defaultBlogs
  }
}

export function saveAdminBlog(blog) {
  try {
    const blogs = getAdminBlogs()
    const index = blogs.findIndex(b => b.id === blog.id)
    if (index >= 0) {
      blogs[index] = blog
    } else {
      blogs.unshift({
        ...blog,
        id: 'post-' + Date.now(),
        views: 0
      })
    }
    localStorage.setItem(BLOGS_KEY, JSON.stringify(blogs))
    // Sync with backend API
    api.saveAdminBlog(blog).catch(() => {})
    return blogs
  } catch (err) {
    console.error('Error saving blog:', err)
    return getAdminBlogs()
  }
}

export function deleteAdminBlog(id) {
  try {
    const blogs = getAdminBlogs().filter(b => b.id !== id)
    localStorage.setItem(BLOGS_KEY, JSON.stringify(blogs))
    // Sync with backend API
    api.deleteAdminBlog(id).catch(() => {})
    return blogs
  } catch (err) {
    console.error('Error deleting blog:', err)
    return getAdminBlogs()
  }
}

// Contact messages helpers
export function getContactMessages() {
  try {
    const data = localStorage.getItem(MESSAGES_KEY)
    if (!data) {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(defaultMessages))
      return defaultMessages
    }
    const parsed = JSON.parse(data)
    const cleaned = parsed.filter(m => !LEGACY_DUMMY_MESSAGE_IDS.has(m.id))
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(cleaned))
    }
    return cleaned
  } catch {
    return defaultMessages
  }
}

export function addContactMessage(msg) {
  try {
    const messages = getContactMessages()
    const newMsg = {
      ...msg,
      id: 'msg-' + Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: 'New'
    }
    messages.unshift(newMsg)
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages))
    // Sync with backend API
    api.submitContact(msg).catch(() => {})
    return messages
  } catch (err) {
    console.error('Error adding message:', err)
    return getContactMessages()
  }
}

export function updateMessageStatus(id, status) {
  try {
    const messages = getContactMessages()
    const msg = messages.find(m => m.id === id)
    if (msg) {
      msg.status = status
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages))
      // Sync with backend API
      api.updateMessageStatus(id, status).catch(() => {})
    }
    return messages
  } catch (err) {
    console.error('Error updating message status:', err)
    return getContactMessages()
  }
}

export function deleteContactMessage(id) {
  try {
    const messages = getContactMessages().filter(m => m.id !== id)
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages))
    // Sync with backend API
    api.deleteContactMessage(id).catch(() => {})
    return messages
  } catch (err) {
    console.error('Error deleting message:', err)
    return getContactMessages()
  }
}

// Newsletter subscribers helpers
export function getSubscribers() {
  try {
    const data = localStorage.getItem(SUBSCRIBERS_KEY)
    if (!data) {
      localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(defaultSubscribers))
      return defaultSubscribers
    }
    const parsed = JSON.parse(data)
    const cleaned = parsed.filter(s => !LEGACY_DUMMY_SUBSCRIBER_IDS.has(s.id))
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(cleaned))
    }
    return cleaned
  } catch {
    return defaultSubscribers
  }
}

export function addSubscriber(email) {
  try {
    const subscribers = getSubscribers()
    if (!subscribers.some(s => s.email.toLowerCase() === email.toLowerCase())) {
      subscribers.unshift({
        id: 'sub-' + Date.now(),
        email: email.trim(),
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        status: 'Active'
      })
      localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(subscribers))
      // Sync with backend API
      api.subscribeNewsletter(email).catch(() => {})
    }
    return subscribers
  } catch (err) {
    console.error('Error adding subscriber:', err)
    return getSubscribers()
  }
}

export function removeSubscriber(id) {
  try {
    const subscribers = getSubscribers().filter(s => s.id !== id)
    localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(subscribers))
    // Sync with backend API
    api.deleteSubscriber(id).catch(() => {})
    return subscribers
  } catch (err) {
    console.error('Error removing subscriber:', err)
    return getSubscribers()
  }
}

