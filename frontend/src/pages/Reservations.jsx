import { useEffect, useState } from 'react'
import {
  createReservation,
  deleteReservation,
  getCustomers,
  getReservations,
  getVehicles,
  updateReservation,
} from '../services/api'

const defaultReservation = {
  CustomerNationalID: '',
  VehiclePlateNumber: '',
  ReservationDate: '',
  StartDate: '',
  EndDate: '',
  ReservationStatus: 'Pending',
  RentalDate: '',
  ReturnDate: '',
  RentalFee: '',
  RentalStatus: 'Pending',
}

export default function Reservations() {
  const [reservations, setReservations] = useState([])
  const [customers, setCustomers] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [search, setSearch] = useState('')
  const [reservationForm, setReservationForm] = useState(defaultReservation)
  const [editing, setEditing] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadPage()
  }, [])

  const loadPage = async () => {
    try {
      const [reservationData, customerData, vehicleData] = await Promise.all([
        getReservations(),
        getCustomers(),
        getVehicles(),
      ])
      setReservations(reservationData)
      setCustomers(customerData)
      setVehicles(vehicleData)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const loadReservations = async () => {
    try {
      const reservationData = await getReservations(search)
      setReservations(reservationData)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const saveReservation = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (editing) {
        await updateReservation(editing, reservationForm)
        setMessage('Reservation updated successfully.')
      } else {
        await createReservation(reservationForm)
        setMessage('Reservation created successfully.')
      }
      setReservationForm(defaultReservation)
      setEditing('')
      await loadPage()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const editReservation = (reservation) => {
    setReservationForm({
      CustomerNationalID: reservation.CustomerNationalID || '',
      VehiclePlateNumber: reservation.VehiclePlateNumber || '',
      ReservationDate: reservation.ReservationDate || '',
      StartDate: reservation.StartDate || '',
      EndDate: reservation.EndDate || '',
      ReservationStatus: reservation.ReservationStatus || 'Pending',
      RentalDate: reservation.RentalDate || '',
      ReturnDate: reservation.ReturnDate || '',
      RentalFee: reservation.RentalFee || '',
      RentalStatus: reservation.RentalStatus || 'Pending',
    })
    setEditing(reservation.ReservationID)
  }

  const removeReservation = async (reservation) => {
    if (!window.confirm('Delete reservation record?')) return
    try {
      await deleteReservation(reservation.ReservationID)
      setMessage('Reservation deleted successfully.')
      await loadPage()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h2>Reservation / Rental Management</h2>
          <p>Record reservations, rentals, returns, and fees.</p>
        </div>
      </div>
      {message && <div className="message">{message}</div>}
      <div className="grid-two">
        <div className="card">
          <h3>{editing ? 'Edit Reservation' : 'New Reservation'}</h3>
          <form onSubmit={saveReservation} className="form-grid">
            <label>
              Customer
              <select
                value={reservationForm.CustomerNationalID}
                onChange={(event) => setReservationForm({ ...reservationForm, CustomerNationalID: event.target.value })}
                required
              >
                <option value="">Select a customer</option>
                {customers.map((customer) => (
                  <option key={customer.NationalID} value={customer.NationalID}>
                    {customer.FullName} ({customer.NationalID})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Vehicle
              <select
                value={reservationForm.VehiclePlateNumber}
                onChange={(event) => setReservationForm({ ...reservationForm, VehiclePlateNumber: event.target.value })}
                required
              >
                <option value="">Select a vehicle</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.PlateNumber} value={vehicle.PlateNumber}>
                    {vehicle.Brand} {vehicle.Model} ({vehicle.PlateNumber})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Reservation Date
              <input
                type="date"
                value={reservationForm.ReservationDate}
                onChange={(event) => setReservationForm({ ...reservationForm, ReservationDate: event.target.value })}
                required
              />
            </label>
            <label>
              Start Date
              <input
                type="date"
                value={reservationForm.StartDate}
                onChange={(event) => setReservationForm({ ...reservationForm, StartDate: event.target.value })}
                required
              />
            </label>
            <label>
              End Date
              <input
                type="date"
                value={reservationForm.EndDate}
                onChange={(event) => setReservationForm({ ...reservationForm, EndDate: event.target.value })}
                required
              />
            </label>
            <label>
              Reservation Status
              <input
                value={reservationForm.ReservationStatus}
                onChange={(event) => setReservationForm({ ...reservationForm, ReservationStatus: event.target.value })}
              />
            </label>
            <label>
              Rental Date
              <input
                type="date"
                value={reservationForm.RentalDate}
                onChange={(event) => setReservationForm({ ...reservationForm, RentalDate: event.target.value })}
              />
            </label>
            <label>
              Return Date
              <input
                type="date"
                value={reservationForm.ReturnDate}
                onChange={(event) => setReservationForm({ ...reservationForm, ReturnDate: event.target.value })}
              />
            </label>
            <label>
              Rental Fee
              <input
                type="number"
                value={reservationForm.RentalFee}
                onChange={(event) => setReservationForm({ ...reservationForm, RentalFee: event.target.value })}
              />
            </label>
            <label>
              Rental Status
              <input
                value={reservationForm.RentalStatus}
                onChange={(event) => setReservationForm({ ...reservationForm, RentalStatus: event.target.value })}
              />
            </label>
            <div className="form-actions full-width">
              <button type="submit" className="primary-button" disabled={loading}>
                {editing ? 'Update Reservation' : 'Save Reservation'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setReservationForm(defaultReservation)
                  setEditing('')
                }}
              >
                Reset
              </button>
            </div>
          </form>
        </div>
        <div className="card">
          <div className="table-toolbar">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reservations"
            />
            <div>
              <button className="secondary-button" onClick={loadReservations}>
                Search
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setTimeout(loadReservations, 0)
                }}
              >
                Clear
              </button>
            </div>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Reservation</th>
                  <th>Period</th>
                  <th>Status</th>
                  <th>Rental</th>
                  <th>Fee</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.length === 0 ? (
                  <tr>
                    <td colSpan="8">No reservation records found.</td>
                  </tr>
                ) : (
                  reservations.map((reservation) => (
                    <tr key={reservation.ReservationID || `${reservation.CustomerNationalID}-${reservation.ReservationDate}`}>
                      <td>
                        {reservation.CustomerFullName || reservation.CustomerNationalID}
                        <div className="small-text">{reservation.CustomerPhone}</div>
                      </td>
                      <td>
                        {reservation.VehicleBrand} {reservation.VehicleModel}
                        <div className="small-text">{reservation.VehiclePlateNumber}</div>
                      </td>
                      <td>{reservation.ReservationDate}</td>
                      <td>
                        {reservation.StartDate} → {reservation.EndDate}
                      </td>
                      <td>{reservation.ReservationStatus}</td>
                      <td>
                        {reservation.RentalDate || '-'} → {reservation.ReturnDate || '-'}
                        <div className="small-text">{reservation.RentalStatus}</div>
                      </td>
                      <td>{reservation.RentalFee || '-'} RWF</td>
                      <td className="actions-cell">
                        <button className="small-button" onClick={() => editReservation(reservation)}>
                          Edit
                        </button>
                        <button className="small-button danger" onClick={() => removeReservation(reservation)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
