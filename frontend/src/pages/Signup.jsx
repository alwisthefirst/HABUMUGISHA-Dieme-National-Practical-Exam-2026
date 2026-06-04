import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../services/api'

export default function Signup() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      await signup(form.username, form.password)
      navigate('/login', { replace: true })
    } catch (error) {
      setMessage(error.message)
    }

    setLoading(false)
  }

  return (
    <div className="login-screen">
      <div className="login-panel">
        <h1>Create SwiftWheels Account</h1>
        <p>Register a new user to access the rental system.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Username
            <input
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              required
              placeholder="Enter a username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              placeholder="Create a password"
            />
          </label>
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
        {message && <div className="message">{message}</div>}
        <div className="auth-switch">
          <Link to="/login" className="tab">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
