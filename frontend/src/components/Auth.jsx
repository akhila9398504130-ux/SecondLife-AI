import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Recycle,
  Leaf,
  PackageCheck,
  TrendingUp
} from 'lucide-react'
import './ImpactDashboard.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function ImpactDashboard() {
  const [stats, setStats] = useState({
    reusedItems: 0,
    completedExchanges: 0,
    wasteDiverted: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchImpact = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${API_URL}/impact/dashboard`
        )

        const data = response.data

        setStats({
          reusedItems: data.total_completed_exchanges || 0,
          completedExchanges: data.total_completed_exchanges || 0,
          wasteDiverted: data.estimated_reused_kg || 0
        })

      } catch (err) {
        console.error('Impact dashboard error:', err)
        setError('Unable to load impact statistics.')
      } finally {
        setLoading(false)
      }
    }

    fetchImpact()
  }, [])

  return (
    <section className="impact-section" id="impact">

      <div className="impact-heading">
        <span>OUR ENVIRONMENTAL CONTRIBUTION</span>
        <h2>Every Reuse Makes a Difference</h2>
        <p>
          Track the positive impact created through
          successful reuse and exchanges.
        </p>
      </div>

      {loading ? (
        <p>Loading impact statistics...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="impact-grid">

          <div className="impact-card">
            <div className="impact-icon">
              <Recycle size={30} />
            </div>
            <h3>{stats.reusedItems}</h3>
            <p>Items Reused</p>
          </div>

          <div className="impact-card">
            <div className="impact-icon">
              <PackageCheck size={30} />
            </div>
            <h3>{stats.completedExchanges}</h3>
            <p>Completed Exchanges</p>
          </div>

          <div className="impact-card">
            <div className="impact-icon">
              <Leaf size={30} />
            </div>
            <h3>{stats.wasteDiverted} kg</h3>
            <p>Estimated Waste Diverted</p>
          </div>

        </div>
      )}

      <div className="impact-message">
        <TrendingUp size={25} />
        <div>
          <h3>Small Actions. Big Impact.</h3>
          <p>
            Reusing suitable items helps conserve resources
            and supports a circular economy.
          </p>
        </div>
      </div>

      <p className="impact-disclaimer">
        Impact statistics are calculated from completed
        exchanges. Reused weight is estimated, not measured.
      </p>

    </section>
  )
}

export default ImpactDashboard
