import './Auth.css'
import { useState } from 'react'
import axios from 'axios'
import { User, Mail, Lock } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (isLogin) {
        const response = await axios.post(`${API_URL}/auth/login`, {
          email,
          password
        })

        sessionStorage.setItem(
          'access_token',
          response.data.access_token
        )

        setMessage('Login successful!')
        onLogin?.(response.data)
      } else {
        await axios.post(`${API_URL}/auth/register`, {
          name,
          email,
          password
        })

        setMessage('Registration successful! Please log in.')
        setIsLogin(true)
      }
    } catch (error) {
      setMessage(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>

        <p>
          {isLogin
            ? 'Login to your SecondLife AI account'
            : 'Join the SecondLife AI community'}
        </p>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="auth-input">
              <User size={18} />
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-input">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-input">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Login'
                : 'Register'}
          </button>
        </form>

        {message && <p className="auth-message">{message}</p>}

        <p className="auth-switch">
          {isLogin
            ? "Don't have an account?"
            : 'Already have an account?'}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setMessage('')
            }}
          >
            {isLogin ? ' Register' : ' Login'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Auth
