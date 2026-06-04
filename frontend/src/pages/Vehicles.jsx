import { useEffect, useState } from 'react'
import { createVehicle, deleteVehicle, getVehicles, updateVehicle } from '../services/api'

const defaultVehicle = {
  PlateNumber: '',
  Brand: '',
  Model: '',
  Year: '',
  VehicleType: '',
  PurchasePrice: '',
  Status: '',
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([])
  const [search, setSearch] = useState('')
  const [vehicleForm, setVehicleForm] = useState(defaultVehicle)
  const [editing, setEditing] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadVehicles()
  }, [])

  const loadVehicles = async () => {
    try {
      const result = await getVehicles(search)
      setVehicles(result)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const saveVehicle = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (editing) {
        await updateVehicle(editing, vehicleForm)
        setMessage('Vehicle updated successfully.')
      } else {
        await createVehicle(vehicleForm)
        setMessage('Vehicle created successfully.')
      }
      setVehicleForm(defaultVehicle)
      setEditing('')
      await loadVehicles()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const editVehicle = (vehicle) => {
    setVehicleForm(vehicle)
    setEditing(vehicle.PlateNumber)
  }

  const removeVehicle = async (plateNumber) => {
    if (!window.confirm('Delete vehicle record?')) return
    try {
      await deleteVehicle(plateNumber)
      setMessage('Vehicle deleted successfully.')
      await loadVehicles()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h2>Vehicle Management</h2>
          <p>Manage vehicles, status, and inventory details.</p>
        </div>
      </div>
      {message && <div className="message">{message}</div>}
      <div className="grid-two">
        <div className="card">
          <h3>{editing ? 'Edit Vehicle' : 'New Vehicle'}</h3>
          <form onSubmit={saveVehicle} className="form-grid">
            <label>
              Plate Number
              <input
                value={vehicleForm.PlateNumber}
                onChange={(event) => setVehicleForm({ ...vehicleForm, PlateNumber: event.target.value })}
                required
                disabled={Boolean(editing)}
              />
            </label>
            <label>
              Brand
              <input
                value={vehicleForm.Brand}
                onChange={(event) => setVehicleForm({ ...vehicleForm, Brand: event.target.value })}
                required
              />
            </label>
            <label>
              Model
              <input
                value={vehicleForm.Model}
                onChange={(event) => setVehicleForm({ ...vehicleForm, Model: event.target.value })}
                required
              />
            </label>
            <label>
              Year
              <input
                type="number"
                value={vehicleForm.Year}
                onChange={(event) => setVehicleForm({ ...vehicleForm, Year: event.target.value })}
              />
            </label>
            <label>
              Type
              <input
                value={vehicleForm.VehicleType}
                onChange={(event) => setVehicleForm({ ...vehicleForm, VehicleType: event.target.value })}
              />
            </label>
            <label>
              Purchase Price
              <input
                type="number"
                value={vehicleForm.PurchasePrice}
                onChange={(event) => setVehicleForm({ ...vehicleForm, PurchasePrice: event.target.value })}
              />
            </label>
            <label>
              Status
              <input
                value={vehicleForm.Status}
                onChange={(event) => setVehicleForm({ ...vehicleForm, Status: event.target.value })}
              />
            </label>
            <div className="form-actions full-width">
              <button type="submit" className="primary-button" disabled={loading}>
                {editing ? 'Update Vehicle' : 'Add Vehicle'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setVehicleForm(defaultVehicle)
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
              placeholder="Search vehicles"
            />
            <div>
              <button className="secondary-button" onClick={loadVehicles}>
                Search
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setTimeout(loadVehicles, 0)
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
                  <th>Plate</th>
                  <th>Brand</th>
                  <th>Model</th>
                  <th>Year</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.length === 0 ? (
                  <tr>
                    <td colSpan="7">No vehicles found.</td>
                  </tr>
                ) : (
                  vehicles.map((vehicle) => (
                    <tr key={vehicle.PlateNumber}>
                      <td>{vehicle.PlateNumber}</td>
                      <td>{vehicle.Brand}</td>
                      <td>{vehicle.Model}</td>
                      <td>{vehicle.Year}</td>
                      <td>{vehicle.VehicleType}</td>
                      <td>{vehicle.Status}</td>
                      <td className="actions-cell">
                        <button className="small-button" onClick={() => editVehicle(vehicle)}>
                          Edit
                        </button>
                        <button className="small-button danger" onClick={() => removeVehicle(vehicle.PlateNumber)}>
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
