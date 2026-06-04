import { useEffect, useState } from 'react'
import { getCustomers, getVehicles, getReservations } from '../services/api'

export default function Dashboard() {
  const [stats, setStats] = useState({
    customers: 0,
    vehicles: 0,
    reservations: 0,
    available: 0,
    rented: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [customers, vehicles, reservations] = await Promise.all([
          getCustomers(),
          getVehicles(),
          getReservations(),
        ])

        const available = vehicles.filter((vehicle) =>
          String(vehicle.Status || '').toLowerCase().includes('avail'),
        ).length
        const rented = vehicles.filter((vehicle) =>
          String(vehicle.Status || '').toLowerCase().includes('rent') ||
          String(vehicle.Status || '').toLowerCase().includes('booked'),
        ).length

        setStats({
          customers: customers.length,
          vehicles: vehicles.length,
          reservations: reservations.length,
          available,
          rented,
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h2>Dashboard</h2>
          <p>System overview and current rental statistics.</p>
        </div>
      </div>
      {error && <div className="message">{error}</div>}
      <div className="dashboard-grid">
        <div className="overview-card">
          <h3>Customers</h3>
          <p>{stats.customers}</p>
        </div>
        <div className="overview-card">
          <h3>Vehicles</h3>
          <p>{stats.vehicles}</p>
        </div>
        <div className="overview-card">
          <h3>Reservations</h3>
          <p>{stats.reservations}</p>
        </div>
        <div className="overview-card">
          <h3>Available Vehicles</h3>
          <p>{stats.available}</p>
        </div>
        <div className="overview-card">
          <h3>Rented Vehicles</h3>
          <p>{stats.rented}</p>
        </div>
      </div>
      {loading && <div className="message">Loading dashboard data...</div>}
    </section>
  )
}
