import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Search,
  Plus,
  Recycle,
  Package,
  X,
  Sparkles,
  Send
} from 'lucide-react'

import './Marketplace.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const getEmoji = (material) => {
  const emojis = {
    Plastic: '🧴',
    Paper: '📄',
    Glass: '🫙',
    Metal: '🔩',
    Wood: '🪵',
    Cardboard: '📦'
  }

  return emojis[material] || '♻️'
}

function Marketplace() {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // MATCHING STATES
  const [matches, setMatches] = useState([])
  const [matchingItemId, setMatchingItemId] = useState(null)
  const [matchingItemName, setMatchingItemName] = useState('')
  const [matchLoading, setMatchLoading] = useState(false)

  // EXCHANGE REQUEST STATES
  const [requestItem, setRequestItem] = useState(null)
  const [exchangeMessage, setExchangeMessage] = useState('')
  const [exchangeLoading, setExchangeLoading] = useState(false)
  const [exchangeFeedback, setExchangeFeedback] = useState('')

  const [form, setForm] = useState({
    name: '',
    category: 'Plastic',
    condition: 'Good',
    location: ''
  })

  // LOAD ITEMS FROM DATABASE
  const fetchItems = async () => {
    try {
      setError('')

      const response = await axios.get(`${API_URL}/items`)

      const databaseItems = response.data.items.map((item) => ({
        ...item,
        category: item.material,
        emoji: getEmoji(item.material)
      }))

      setItems(databaseItems)
    } catch (err) {
      setError('Unable to load marketplace items. Check your backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  // SEARCH AND FILTER
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || item.category === category

    return matchesSearch && matchesCategory
  })

  // ADD ITEM WITH JWT AUTHENTICATION
  const addItem = async (event) => {
    event.preventDefault()

    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setError('Please log in before publishing an item.')
      setShowForm(false)
      return
    }

    try {
      setSaving(true)
      setError('')

      const response = await axios.post(
        `${API_URL}/items/create`,
        {
          name: form.name,
          material: form.category,
          condition: form.condition,
          location: form.location,
          description: ''
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const savedItem = response.data.item

      setItems((previous) => [
        {
          ...savedItem,
          category: savedItem.material,
          emoji: getEmoji(savedItem.material)
        },
        ...previous
      ])

      setForm({
        name: '',
        category: 'Plastic',
        condition: 'Good',
        location: ''
      })

      setShowForm(false)
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Your login session may have expired. Please log in again.')
      } else {
        setError(
          err.response?.data?.detail ||
          'Unable to publish item. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  // FIND MATCHING ITEMS
  const findMatches = async (item) => {
    try {
      setMatchLoading(true)
      setMatchingItemId(item.id)
      setMatchingItemName(item.name)
      setMatches([])
      setError('')
      setExchangeFeedback('')
      setRequestItem(null)

      const response = await axios.get(
        `${API_URL}/matching/${item.id}`
      )

      setMatches(response.data.matches)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to find matching items.'
      )
    } finally {
      setMatchLoading(false)
    }
  }

  // OPEN EXCHANGE REQUEST FORM
  const openExchangeForm = (item) => {
    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setExchangeFeedback('Please log in before requesting an exchange.')
      setRequestItem(null)
      return
    }

    setExchangeFeedback('')
    setExchangeMessage('')
    setRequestItem(item)
  }

  // SUBMIT EXCHANGE REQUEST
  const submitExchangeRequest = async (event) => {
    event.preventDefault()

    const token = sessionStorage.getItem('access_token')

    if (!token) {
      setExchangeFeedback('Please log in before requesting an exchange.')
      return
    }

    if (!requestItem) return

    try {
      setExchangeLoading(true)
      setExchangeFeedback('')

      await axios.post(
        `${API_URL}/exchanges/request`,
        {
          item_id: requestItem.id,
          message: exchangeMessage.trim() || null
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setExchangeFeedback(
        `Exchange request sent successfully for ${requestItem.name}!`
      )

      setRequestItem(null)
      setExchangeMessage('')
    } catch (err) {
      if (err.response?.status === 401) {
        setExchangeFeedback('Your login session expired. Please log in again.')
      } else {
        setExchangeFeedback(
          err.response?.data?.detail ||
          'Unable to send exchange request. Please try again.'
        )
      }
    } finally {
      setExchangeLoading(false)
    }
  }

  // CLOSE MATCHING RESULTS
  const closeMatches = () => {
    setMatches([])
    setMatchingItemId(null)
    setMatchingItemName('')
    setRequestItem(null)
    setExchangeFeedback('')
  }

  return (
    <section className="marketplace-section" id="marketplace">

      <div className="marketplace-heading">
        <span>SECOND LIFE MARKETPLACE</span>
        <h2>Give Unwanted Items a New Home</h2>
        <p>
          Discover reusable items or share things you no longer need.
        </p>
      </div>

      <div className="marketplace-toolbar">

        <div className="marketplace-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search reusable items..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          className="add-item-button"
          onClick={() => {
            if (!sessionStorage.getItem('access_token')) {
              setError('Please log in before publishing an item.')
              return
            }

            setError('')
            setShowForm(true)
          }}
        >
          <Plus size={19} />
          List an Item
        </button>

      </div>

      <div className="marketplace-filters">
        {[
          'All',
          'Plastic',
          'Paper',
          'Glass',
          'Metal',
          'Wood',
          'Cardboard'
        ].map((value) => (
          <button
            key={value}
            className={category === value ? 'active' : ''}
            onClick={() => setCategory(value)}
          >
            {value}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" style={{ color: 'red', textAlign: 'center' }}>
          {error}
        </p>
      )}

      {/* ADD ITEM FORM */}
      {showForm && (
        <div className="marketplace-modal">

          <form className="listing-form" onSubmit={addItem}>

            <button
              type="button"
              className="close-form"
              onClick={() => setShowForm(false)}
            >
              <X size={21} />
            </button>

            <h3>List a Reusable Item</h3>

            <label>Item Name</label>
            <input
              type="text"
              placeholder="Enter item name"
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              required
            />

            <label>Material</label>
            <select
              value={form.category}
              onChange={(event) =>
                setForm({ ...form, category: event.target.value })
              }
            >
              <option>Plastic</option>
              <option>Paper</option>
              <option>Glass</option>
              <option>Metal</option>
              <option>Wood</option>
              <option>Cardboard</option>
            </select>

            <label>Condition</label>
            <select
              value={form.condition}
              onChange={(event) =>
                setForm({ ...form, condition: event.target.value })
              }
            >
              <option>Excellent</option>
              <option>Good</option>
              <option>Fair</option>
            </select>

            <label>Location</label>
            <input
              type="text"
              placeholder="Enter your city"
              value={form.location}
              onChange={(event) =>
                setForm({ ...form, location: event.target.value })
              }
              required
            />

            <button
              className="submit-listing"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Publishing...' : 'Publish Listing'}
            </button>

          </form>
        </div>
      )}

      {/* MARKETPLACE ITEMS */}
      <div className="marketplace-grid">

        {loading ? (
          <p>Loading marketplace items...</p>
        ) : filteredItems.length > 0 ? (

          filteredItems.map((item) => (
            <div className="market-item-card" key={item.id}>

              <div className="market-item-image">
                <span>{item.emoji}</span>
              </div>

              <div className="market-item-details">

                <span className="material-tag">
                  {item.category}
                </span>

                <h3>{item.name}</h3>

                <p>Condition: {item.condition}</p>

                <p>Location: {item.location}</p>

                <button
                  className="item-interest-button"
                  onClick={() => findMatches(item)}
                  disabled={matchLoading}
                >
                  <Sparkles size={17} />

                  {matchLoading && matchingItemId === item.id
                    ? 'Finding Matches...'
                    : 'Find Matches'}
                </button>

              </div>
            </div>
          ))

        ) : (
          <div className="marketplace-empty">
            <Package size={35} />
            <h3>No items found</h3>
            <p>Try another search or material category.</p>
          </div>
        )}

      </div>

      {/* MATCHING RESULTS */}
      {matchingItemId !== null && (
        <div className="matching-results">

          <div className="marketplace-heading">
            <span>SECOND LIFE AI MATCHING</span>
            <h2>AI Matching Results</h2>
            <p>
              Similar items found for {matchingItemName}
            </p>
          </div>

          <button
            className="close-form"
            onClick={closeMatches}
            aria-label="Close matching results"
          >
            <X size={21} />
          </button>

          {matchLoading ? (
            <p>Finding similar items...</p>
          ) : matches.length > 0 ? (

            <div className="marketplace-grid">

              {matches.map((match) => (
                <div className="market-item-card" key={match.id}>

                  <div className="market-item-image">
                    <span>{getEmoji(match.material)}</span>
                  </div>

                  <div className="market-item-details">

                    <span className="material-tag">
                      {match.material}
                    </span>

                    <h3>{match.name}</h3>

                    <p>Condition: {match.condition}</p>
                    <p>Location: {match.location}</p>

                    <h4>
                      Match Score: {match.match_score}/100
                    </h4>

                    <p>
                      <strong>Why it matches:</strong>
                    </p>

                    <ul>
                      {match.reasons.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>

                    <button
                      className="item-interest-button"
                      onClick={() => openExchangeForm(match)}
                    >
                      <Send size={17} />
                      Request Exchange
                    </button>

                  </div>
                </div>
              ))}

            </div>

          ) : (
            <div className="marketplace-empty">
              <Package size={35} />
              <h3>No matching items found</h3>
              <p>Try checking another item.</p>
            </div>
          )}

          {/* EXCHANGE REQUEST FORM */}
          {requestItem && (
            <div className="marketplace-modal">
              <form
                className="listing-form"
                onSubmit={submitExchangeRequest}
              >
                <button
                  type="button"
                  className="close-form"
                  onClick={() => setRequestItem(null)}
                >
                  <X size={21} />
                </button>

                <h3>Request Exchange</h3>

                <p>
                  You are requesting: <strong>{requestItem.name}</strong>
                </p>

                <label>Optional Message</label>

                <textarea
                  placeholder="Write a message to the item owner..."
                  value={exchangeMessage}
                  onChange={(event) =>
                    setExchangeMessage(event.target.value)
                  }
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid #ccc',
                    resize: 'vertical',
                    marginBottom: '15px'
                  }}
                />

                <button
                  className="submit-listing"
                  type="submit"
                  disabled={exchangeLoading}
                >
                  {exchangeLoading
                    ? 'Sending Request...'
                    : 'Send Exchange Request'}
                </button>
              </form>
            </div>
          )}

          {exchangeFeedback && (
            <p
              role="status"
              style={{
                textAlign: 'center',
                color: exchangeFeedback.includes('successfully')
                  ? 'green'
                  : 'red',
                fontWeight: '600',
                marginTop: '20px'
              }}
            >
              {exchangeFeedback}
            </p>
          )}

        </div>
      )}

    </section>
  )
}

export default Marketplace
