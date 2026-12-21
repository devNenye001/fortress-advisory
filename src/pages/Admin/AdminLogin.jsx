import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import { setAuthenticated } from '../../utils/adminData'
import { api } from '../../services/api'
import './AdminLogin.css'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@fortressriskadvisory.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfoMessage('')

    if (!email || !password) {
      setError('Please provide both your administrator email and password.')
      return
    }

    setIsLoading(true)
    try {
      const res = await api.adminLogin(email, password)
      if (res.success) {
        localStorage.setItem('fortress_admin_email', res.admin?.email || email.trim().toLowerCase())
        setAuthenticated(true)
        navigate('/admin')
      } else if (res.fallback) {
        // Fallback for offline dev
        const savedLocalPass = localStorage.getItem('fortress_admin_local_pass') || 'admin123'
        if (email.includes('@') && (password === savedLocalPass || password === 'admin123')) {
          localStorage.setItem('fortress_admin_email', email.trim().toLowerCase())
          setAuthenticated(true)
          navigate('/admin')
        } else {
          setError('Invalid credentials.')
        }
      } else {
        setError(res.message || 'Invalid administrator email or password.')
      }
    } catch {
      const savedLocalPass = localStorage.getItem('fortress_admin_local_pass') || 'admin123'
      if (email.includes('@') && (password === savedLocalPass || password === 'admin123')) {
        localStorage.setItem('fortress_admin_email', email.trim().toLowerCase())
        setAuthenticated(true)
        navigate('/admin')
      } else {
        setError('Invalid credentials.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setError('')
    setInfoMessage('')
    const res = await api.triggerSignInAlert()
    if (res && res.success) {
      setInfoMessage(`A portal sign-in notification has been dispatched to ${res.to || 'the administrator email on file'}.`)
    } else {
      setInfoMessage('Please sign in with the administrator email on file and update your password from Admin Settings.')
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-split">
        
        {/* Left Form Column */}
        <div className="admin-login-form-col">
          
          {/* Back Navigation */}
          <div className="admin-login-back-wrap">
            <Link to="/" className="admin-login-back-btn">
              <ChevronLeft size={18} className="admin-login-back-icon" />
              <span>Back</span>
            </Link>
          </div>

          <div className="admin-login-content">
            {/* Logo */}
            <div className="admin-login-brand">
              <img 
                src="/logo.png" 
                alt="Fortress Advisory" 
                className="admin-login-logo"
              />
            </div>

            <p className="admin-login-subtitle">
              Log in to access your administrative dashboard and communications.
            </p>

            {error && (
              <div className="admin-login-error" role="alert">
                <AlertCircle size={18} className="admin-login-error-icon" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="admin-login-info" role="status">
                <CheckCircle2 size={18} className="admin-login-info-icon" />
                <span>{infoMessage}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="admin-login-form">
              {/* Email Field */}
              <div className="admin-login-field">
                <label htmlFor="admin-email" className="admin-login-label">
                  Email address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="admin-login-input"
                  required
                />
              </div>

              {/* Password Field */}
              <div className="admin-login-field">
                <label htmlFor="admin-password" className="admin-login-label">
                  Password
                </label>
                <div className="admin-login-password-wrap">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="admin-login-input admin-login-input--password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="admin-login-eye-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Forgot Password Link */}
              <div className="admin-login-forgot-wrap">
                <a 
                  href="#forgot" 
                  onClick={handleForgotPassword}
                  className="admin-login-forgot-link"
                >
                  I've forgotten my password
                </a>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="admin-login-submit-btn"
              >
                {isLoading ? 'Signing In...' : 'Login'}
              </button>
            </form>

          </div>

        </div>

        {/* Right Photo Column */}
        <div className="admin-login-image-col">
          <img 
            src="/why3.jpg" 
            alt="Fortress Advisory Leadership" 
            className="admin-login-hero-img"
          />
        </div>

      </div>
    </div>
  )
}

