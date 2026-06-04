import { useState } from 'react'
import { Link } from 'react-router-dom'
import { login } from '../services/api'

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const user = await login(form.username, form.password)
      onLogin(user)
    } catch (error) {
      setMessage(error.message)
    }

    setLoading(false)
  }

  return (
    <div className="login-screen">
      <div className="login-panel">
        <h1>SwiftWheels VRS</h1>
        <p>Sign in to manage vehicles, customers, reservations, and reports.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Username
            <input
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              required
              placeholder="Enter your username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              placeholder="Enter your password"
            />
          </label>
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="auth-switch">
          <Link to="/signup" className="tab">
            Create account
          </Link>
        </div>
        {message && <div className="message">{message}</div>}
        <div className="login-note">
            
        </div>
      </div>
    </div>
  )
}
