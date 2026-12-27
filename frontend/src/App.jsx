import { useState, useEffect } from 'react'
import axios from 'axios'

import {
  Recycle,
  ScanSearch,
  Store,
  Leaf,
  ArrowRight,
  Sparkles,
  Menu,
  LogOut,
  User,
  RefreshCw,
  Package,
  CheckCircle,
  XCircle
} from 'lucide-react'

import Scanner from './components/Scanner'
import Marketplace from './components/Marketplace'
import ImpactDashboard from './components/ImpactDashboard'
import Auth from './components/Auth'

import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [showAuth, setShowAuth] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const handleLogin = (data) => {
    setUser(data.user)
    sessionStorage.setItem('user', JSON.stringify(data.user))
    setShowAuth(false)
  }

  const handleLogout = () => {
    sessionStorage.removeItem('user')
    sessionStorage.removeItem('access_token')
    setUser(null)
    setShowAuth(false)
  }

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">

        <a href="#home" className="logo" onClick={closeMenu}>
          <Recycle size={30} />
          <span>
            SecondLife<span className="logo-ai"> AI</span>
          </span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          <Menu size={25} />
        </button>

        <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>

          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#scanner" onClick={closeMenu}>AI Scanner</a>
          <a href="#marketplace" onClick={closeMenu}>Marketplace</a>
          <a href="#impact" onClick={closeMenu}>Impact</a>
          <a href="#about" onClick={closeMenu}>About</a>

          {user ? (
            <>
              <a href="#my-requests" onClick={closeMenu}>
                My Requests
              </a>

              <a href="#received-requests" onClick={closeMenu}>
                Received Requests
              </a>

              <span className="nav-user">
                <User size={16} />
                {user.name}
              </span>

              <button
                className="nav-button"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <button
              className="nav-button"
              onClick={() => {
                setShowAuth(true)
                closeMenu()
              }}
            >
              Login / Register
            </button>
          )}

        </div>
      </nav>

      {/* AUTHENTICATION */}
      {showAuth && (
        <Auth onLogin={handleLogin} />
      )}

      {/* HERO SECTION */}
      <section className="hero-section" id="home">

        <div className="hero-content">

          <span className="hero-tag">
            <Sparkles size={16} />
            AI POWERED SUSTAINABILITY
          </span>

          <h1>
            Don't Waste It.
            <br />
            <span>Reimagine It.</span>
          </h1>

          <p>
            Turn unwanted objects into valuable resources.
            Use AI to discover reuse possibilities, find reusable
            materials and make a positive environmental impact.
          </p>

          <div className="hero-buttons">

            <a href="#scanner" className="primary-button">
              Explore AI Scanner
              <ArrowRight size={19} />
            </a>

            <a href="#marketplace" className="secondary-button">
              Explore Marketplace
            </a>

          </div>

          <div className="hero-highlight">
            <Leaf size={18} />
            Building a world with less waste and more possibilities.
          </div>

        </div>

        <div className="hero-visual">
          <div className="hero-circle">
            <Recycle size={125} strokeWidth={1.3} />
          </div>

          <div className="floating-card">
            <Sparkles size={20} />
            <span>Give Every Object a Second Life</span>
          </div>
        </div>

      </section>

      {/* FEATURES SECTION */}
      <section className="features-section" id="features">

        <div className="section-heading">
          <span>OUR FEATURES</span>
          <h2>Smart Solutions for a Greener Future</h2>

          <p>
            Technology that helps people reuse resources
            instead of throwing them away.
          </p>
        </div>

        <div className="features-grid">

          <FeatureCard
            icon={<ScanSearch size={30} />}
            title="AI Object Scanner"
            description="Upload an object image and discover possible object identities using AI."
            link="#scanner"
          />

          <FeatureCard
            icon={<Store size={30} />}
            title="Reuse Marketplace"
            description="List reusable items and discover materials shared by other users."
            link="#marketplace"
          />

          <FeatureCard
            icon={<Leaf size={30} />}
            title="Impact Dashboard"
            description="Explore completed exchanges and estimated environmental impact."
            link="#impact"
          />

        </div>
      </section>

      {/* AI SCANNER */}
      <Scanner />

      {/* REUSE MARKETPLACE */}
      <Marketplace />

      {/* MY SENT EXCHANGE REQUESTS */}
      {user && <MyExchangeRequests />}

      {/* MY RECEIVED EXCHANGE REQUESTS */}
      {user && <MyReceivedRequests />}

      {/* IMPACT DASHBOARD */}
      <ImpactDashboard />

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">

        <div className="about-content">

          <span>ABOUT SECOND LIFE AI</span>

          <h2>
            Waste Is Not the End.
            <br />
            It Is a New Beginning.
          </h2>

          <p>
            SecondLife AI is designed to encourage a circular
            economy by connecting AI-powered object recognition
            with reuse recommendations and a reusable-item marketplace.
          </p>

          <p>
            Our goal is to reduce unnecessary waste, promote
            responsible reuse and help communities discover
            the value of everyday objects.
          </p>

          <a href="#scanner" className="primary-button">
            Start Reusing
            <ArrowRight size={18} />
          </a>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-logo">
          <Recycle size={25} />
          <span>SecondLife AI</span>
        </div>

        <p>
          Reuse More. Waste Less. Build a Better Future.
        </p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#scanner">AI Scanner</a>
          <a href="#marketplace">Marketplace</a>
          <a href="#impact">Impact</a>
          <a href="#about">About</a>
          {user && <a href="#my-requests">My Requests</a>}
          {user && <a href="#received-requests">Received Requests</a>}
        </div>

        <small>
          © 2026 SecondLife AI. Built for a sustainable future.
        </small>

      </footer>

    </div>
  )
}


// ------------------------------------------
// MY SENT EXCHANGE REQUESTS
// ------------------------------------------

function MyExchangeRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRequests = async () => {
    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setError('Please log in to view your requests.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        `${API_URL}/exchanges/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = response.data

      const requestList = Array.isArray(data)
        ? data
        : data.requests || data.exchanges || []

      setRequests(requestList)

    } catch (err) {
      if (err.response?.status === 401) {
        setError('Your login session has expired. Please log in again.')
      } else {
        setError(
          err.response?.data?.detail ||
          'Unable to load your exchange requests.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const getStatusColor = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'accepted':
        return '#23864b'
      case 'rejected':
        return '#d64545'
      case 'completed':
        return '#2675c5'
      default:
        return '#b7791f'
    }
  }

  return (
    <section
      id="my-requests"
      style={{
        padding: '70px 7%',
        background: '#f4f8f3',
        scrollMarginTop: '90px'
      }}
    >

      <div style={{ textAlign: 'center', marginBottom: '35px' }}>
        <span style={{ color: '#23864b', fontWeight: '700' }}>
          SECOND LIFE MARKETPLACE
        </span>

        <h2 style={{ color: '#183b2b', marginTop: '10px' }}>
          My Exchange Requests
        </h2>

        <p style={{ color: '#64746a' }}>
          Track the exchange requests you have sent.
        </p>

        <button
          onClick={fetchRequests}
          disabled={loading}
          style={{
            marginTop: '15px',
            padding: '10px 18px',
            border: 'none',
            borderRadius: '8px',
            background: '#23864b',
            color: '#fff',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <RefreshCw size={17} />
          {loading ? 'Refreshing...' : 'Refresh Requests'}
        </button>
      </div>

      {error && (
        <p style={{ color: '#d64545', textAlign: 'center' }}>
          {error}
        </p>
      )}

      {loading ? (
        <p style={{ textAlign: 'center' }}>
          Loading your requests...
        </p>
      ) : requests.length > 0 ? (

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '22px',
            maxWidth: '1100px',
            margin: 'auto'
          }}
        >

          {requests.map((request) => {
            const status = request.status || 'Pending'

            return (
              <div
                key={request.id}
                style={{
                  background: '#fff',
                  padding: '24px',
                  borderRadius: '14px',
                  boxShadow: '0 5px 20px rgba(0,0,0,0.06)'
                }}
              >

                <Package
                  size={30}
                  color="#23864b"
                />

                <h3 style={{ color: '#183b2b', marginTop: '12px' }}>
                  {request.item_name ||
                    request.item?.name ||
                    `Item #${request.item_id}`}
                </h3>

                <p style={{ color: '#64746a' }}>
                  Request ID: {request.id}
                </p>

                <p style={{ color: '#64746a' }}>
                  Message: {request.message || 'No message added'}
                </p>

                <p
                  style={{
                    color: getStatusColor(status),
                    fontWeight: '700',
                    marginTop: '15px'
                  }}
                >
                  Status: {status}
                </p>

                {request.created_at && (
                  <p style={{ color: '#849087', fontSize: '13px' }}>
                    Date: {new Date(request.created_at).toLocaleDateString()}
                  </p>
                )}

              </div>
            )
          })}

        </div>

      ) : !error ? (
        <div style={{ textAlign: 'center', color: '#64746a' }}>
          <Package size={40} />
          <h3>No exchange requests yet</h3>
          <p>Find matching items in the Marketplace and request an exchange.</p>
        </div>
      ) : null}

    </section>
  )
}


// ------------------------------------------
// MY RECEIVED EXCHANGE REQUESTS
// ------------------------------------------

function MyReceivedRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const token = sessionStorage.getItem('access_token')

  const fetchReceivedRequests = async () => {
    if (!token) {
      setError('Please log in to view received requests.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await axios.get(
        `${API_URL}/exchanges/received`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = response.data

      setRequests(
        Array.isArray(data)
          ? data
          : data.requests || []
      )

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load received requests.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReceivedRequests()
  }, [])

  const updateStatus = async (requestId, newStatus) => {
    try {
      setUpdatingId(requestId)
      setError('')
      setMessage('')

      await axios.put(
        `${API_URL}/exchanges/${requestId}`,
        {
          status: newStatus
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setMessage(
        `Request #${requestId} updated to ${newStatus}.`
      )

      await fetchReceivedRequests()

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to update request status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const getStatusColor = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'accepted':
        return '#23864b'
      case 'rejected':
        return '#d64545'
      case 'completed':
        return '#2675c5'
      default:
        return '#b7791f'
    }
  }

  return (
    <section
      id="received-requests"
      style={{
        padding: '70px 7%',
        background: '#ffffff',
        scrollMarginTop: '90px'
      }}
    >

      <div style={{ textAlign: 'center', marginBottom: '35px' }}>

        <span style={{ color: '#23864b', fontWeight: '700' }}>
          OWNER REQUEST MANAGEMENT
        </span>

        <h2 style={{ color: '#183b2b', marginTop: '10px' }}>
          My Received Requests
        </h2>

        <p style={{ color: '#64746a' }}>
          Manage people interested in your listed items.
        </p>

        <button
          onClick={fetchReceivedRequests}
          disabled={loading}
          style={{
            marginTop: '15px',
            padding: '10px 18px',
            border: 'none',
            borderRadius: '8px',
            background: '#23864b',
            color: '#fff',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <RefreshCw size={17} />
          {loading ? 'Refreshing...' : 'Refresh Requests'}
        </button>

      </div>

      {message && (
        <p style={{
          color: '#23864b',
          textAlign: 'center',
          fontWeight: '600'
        }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{
          color: '#d64545',
          textAlign: 'center'
        }}>
          {error}
        </p>
      )}

      {loading ? (

        <p style={{ textAlign: 'center', color: '#64746a' }}>
          Loading received requests...
        </p>

      ) : requests.length > 0 ? (

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '22px',
            maxWidth: '1100px',
            margin: 'auto'
          }}
        >

          {requests.map((request) => {
            const status = request.status || 'Pending'

            return (
              <div
                key={request.id}
                style={{
                  background: '#f4f8f3',
                  padding: '24px',
                  borderRadius: '14px',
                  boxShadow: '0 5px 20px rgba(0,0,0,0.06)'
                }}
              >

                <Package
                  size={32}
                  color="#23864b"
                />

                <h3 style={{
                  color: '#183b2b',
                  marginTop: '12px'
                }}>
                  {request.item_name || `Item #${request.item_id}`}
                </h3>

                <p style={{ color: '#64746a' }}>
                  Request ID: {request.id}
                </p>

                <p style={{ color: '#64746a' }}>
                  Material: {request.material || 'Not available'}
                </p>

                <p style={{ color: '#64746a' }}>
                  Requester: {request.requester_name || 'Unknown user'}
                </p>

                <p style={{ color: '#64746a' }}>
                  Message: {request.message || 'No message added'}
                </p>

                <p style={{ color: '#64746a' }}>
                  Location: {request.location || 'Not available'}
                </p>

                <p style={{
                  color: getStatusColor(status),
                  fontWeight: '700',
                  marginTop: '15px'
                }}>
                  Status: {status}
                </p>

                {request.created_at && (
                  <p style={{
                    color: '#849087',
                    fontSize: '13px'
                  }}>
                    Date: {new Date(request.created_at).toLocaleDateString()}
                  </p>
                )}

                {/* PENDING ACTIONS */}

                {status.toLowerCase() === 'pending' && (

                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    marginTop: '18px',
                    flexWrap: 'wrap'
                  }}>

                    <button
                      disabled={updatingId === request.id}
                      onClick={() => updateStatus(request.id, 'Accepted')}
                      style={{
                        flex: 1,
                        padding: '10px',
                        border: 'none',
                        borderRadius: '8px',
                        background: '#23864b',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      <CheckCircle size={16} />
                      Accept
                    </button>

                    <button
                      disabled={updatingId === request.id}
                      onClick={() => updateStatus(request.id, 'Rejected')}
                      style={{
                        flex: 1,
                        padding: '10px',
                        border: 'none',
                        borderRadius: '8px',
                        background: '#d64545',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      <XCircle size={16} />
                      Reject
                    </button>

                  </div>
                )}

                {/* ACCEPTED ACTION */}

                {status.toLowerCase() === 'accepted' && (

                  <button
                    disabled={updatingId === request.id}
                    onClick={() => updateStatus(request.id, 'Completed')}
                    style={{
                      width: '100%',
                      marginTop: '18px',
                      padding: '11px',
                      border: 'none',
                      borderRadius: '8px',
                      background: '#2675c5',
                      color: '#fff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '7px'
                    }}
                  >
                    <CheckCircle size={17} />
                    Mark as Completed
                  </button>
                )}

                {updatingId === request.id && (
                  <p style={{
                    textAlign: 'center',
                    color: '#64746a',
                    fontSize: '13px'
                  }}>
                    Updating request...
                  </p>
                )}

              </div>
            )
          })}

        </div>

      ) : !error ? (

        <div style={{
          textAlign: 'center',
          color: '#64746a'
        }}>
          <Package size={42} />
          <h3>No received requests yet</h3>
          <p>
            Requests from other users for your listed items will appear here.
          </p>
        </div>

      ) : null}

    </section>
  )
}


// ------------------------------------------
// FEATURE CARD
// ------------------------------------------

function FeatureCard({ icon, title, description, link }) {
  return (
    <a href={link} className="feature-card">

      <div className="feature-icon">
        {icon}
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      <span className="feature-link">
        Explore <ArrowRight size={16} />
      </span>

    </a>
  )
}

export default App
