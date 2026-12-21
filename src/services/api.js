// Fortress Advisory Frontend API Service Layer
// Interacts with the backend server (default https://fortress-advisory-backend.onrender.com/api)

const API_BASE = import.meta.env.VITE_API_URL || 'https://fortress-advisory-backend.onrender.com/api';
const TOKEN_KEY = 'fortress_admin_jwt_token';

// Helper for authorized headers
function getHeaders(isJson = true) {
  const headers = {};
  if (isJson) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // ---------------------------------------------------------------------------
  // Health & Server Status
  // ---------------------------------------------------------------------------
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return res.ok;
    } catch {
      return false;
    }
  },

  // ---------------------------------------------------------------------------
  // Authentication
  // ---------------------------------------------------------------------------
  async adminLogin(email, password) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
        if (data.admin?.email) {
          localStorage.setItem('fortress_admin_email', data.admin.email);
        }
      }
      return data;
    } catch (err) {
      console.warn('Backend offline, using fallback auth:', err.message);
      return { success: false, fallback: true };
    }
  },

  async changePassword(currentPassword, newPassword) {
    try {
      const res = await fetch(`${API_BASE}/auth/change-password`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ currentPassword, newPassword })
      });
      return await res.json();
    } catch (err) {
      console.warn('API error changing password:', err.message);
      return { success: false, fallback: true, message: 'Unable to reach server.' };
    }
  },

  async getAdminSettings() {
    try {
      const res = await fetch(`${API_BASE}/auth/settings`, {
        headers: getHeaders()
      });
      const data = await res.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.warn('API error fetching settings:', err.message);
      return null;
    }
  },

  async updateAdminSettings(settings) {
    try {
      const res = await fetch(`${API_BASE}/auth/settings`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
      }
      if (res.ok && data.data?.adminEmail) {
        localStorage.setItem('fortress_admin_email', data.data.adminEmail);
      }
      return data;
    } catch (err) {
      console.warn('API error saving settings:', err.message);
      return { success: false, fallback: true };
    }
  },

  async sendSignInEmail() {
    try {
      const res = await fetch(`${API_BASE}/auth/send-signin-email`, {
        method: 'POST',
        headers: getHeaders()
      });
      return await res.json();
    } catch (err) {
      console.warn('API error sending sign-in email:', err.message);
      return { success: false, fallback: true };
    }
  },

  async triggerSignInAlert() {
    try {
      const res = await fetch(`${API_BASE}/auth/signin-alert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return await res.json();
    } catch (err) {
      console.warn('API error triggering sign-in alert:', err.message);
      return { success: false, fallback: true };
    }
  },

  async verifyAuth() {
    try {
      const res = await fetch(`${API_BASE}/auth/verify`, {
        headers: getHeaders()
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
  },

  // ---------------------------------------------------------------------------
  // Contact Form
  // ---------------------------------------------------------------------------
  async submitContact(formData) {
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      return await res.json();
    } catch (err) {
      console.warn('API error submitting contact, fallback active:', err.message);
      return { success: false, fallback: true };
    }
  },

  async getContactMessages(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/contact/messages?${query}`, {
        headers: getHeaders()
      });
      const data = await res.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.warn('API error fetching messages:', err.message);
      return null;
    }
  },

  async updateMessageStatus(id, status) {
    try {
      const res = await fetch(`${API_BASE}/contact/messages/${id}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      return await res.json();
    } catch (err) {
      console.warn('API error updating status:', err.message);
      return null;
    }
  },

  async deleteContactMessage(id) {
    try {
      const res = await fetch(`${API_BASE}/contact/messages/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return await res.json();
    } catch (err) {
      console.warn('API error deleting message:', err.message);
      return null;
    }
  },

  async replyToContactMessage(id, replyData) {
    try {
      const res = await fetch(`${API_BASE}/contact/messages/${id}/reply`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(replyData)
      });
      return await res.json();
    } catch (err) {
      console.warn('API error replying to message:', err.message);
      return null;
    }
  },

  // ---------------------------------------------------------------------------
  // Newsletter
  // ---------------------------------------------------------------------------
  async subscribeNewsletter(email) {
    try {
      const res = await fetch(`${API_BASE}/newsletter/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      return await res.json();
    } catch (err) {
      console.warn('API error subscribing to newsletter, fallback active:', err.message);
      return { success: false, fallback: true };
    }
  },

  async getSubscribers(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/newsletter/subscribers?${query}`, {
        headers: getHeaders()
      });
      const data = await res.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.warn('API error fetching subscribers:', err.message);
      return null;
    }
  },

  async deleteSubscriber(id) {
    try {
      const res = await fetch(`${API_BASE}/newsletter/subscribers/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return await res.json();
    } catch (err) {
      console.warn('API error deleting subscriber:', err.message);
      return null;
    }
  },

  async broadcastNewsletter(broadcastData) {
    try {
      const res = await fetch(`${API_BASE}/newsletter/broadcast`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(broadcastData)
      });
      return await res.json();
    } catch (err) {
      console.warn('API error broadcasting newsletter:', err.message);
      return { success: false, message: 'Unable to reach server to broadcast newsletter.' };
    }
  },

  async sendTestNewsletter(testData) {
    try {
      const res = await fetch(`${API_BASE}/newsletter/test`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(testData)
      });
      return await res.json();
    } catch (err) {
      console.warn('API error sending test newsletter:', err.message);
      return { success: false, message: 'Unable to reach server.' };
    }
  },

  async unsubscribeNewsletter(email) {
    try {
      const res = await fetch(`${API_BASE}/newsletter/unsubscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      return await res.json();
    } catch (err) {
      console.warn('API error unsubscribing:', err.message);
      return { success: false, message: 'Unable to reach server.' };
    }
  },

  // ---------------------------------------------------------------------------
  // Blogs
  // ---------------------------------------------------------------------------
  async getPublishedBlogs(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/blogs?${query}`);
      const data = await res.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.warn('API error fetching blogs:', err.message);
      return null;
    }
  },

  async getBlogBySlug(slug) {
    try {
      const res = await fetch(`${API_BASE}/blogs/${slug}`);
      const data = await res.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.warn('API error fetching blog by slug:', err.message);
      return null;
    }
  },

  async getAllAdminBlogs(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/blogs/admin/all?${query}`, {
        headers: getHeaders()
      });
      const data = await res.json();
      return data.success ? data.data : null;
    } catch (err) {
      console.warn('API error fetching admin blogs:', err.message);
      return null;
    }
  },

  async saveAdminBlog(blog) {
    try {
      const isUpdate = Boolean(blog.id && !blog.id.startsWith('post-temp-'));
      const url = isUpdate ? `${API_BASE}/blogs/admin/${blog.id}` : `${API_BASE}/blogs/admin`;
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(blog)
      });
      return await res.json();
    } catch (err) {
      console.warn('API error saving blog:', err.message);
      return null;
    }
  },

  async deleteAdminBlog(id) {
    try {
      const res = await fetch(`${API_BASE}/blogs/admin/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return await res.json();
    } catch (err) {
      console.warn('API error deleting blog:', err.message);
      return null;
    }
  }
};
