import { useEffect, useState } from 'react'
import { getReport } from '../services/api'

export default function Reports() {
  const [report, setReport] = useState([])
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadReport()
  }, [])

  const loadReport = async () => {
    try {
      const result = await getReport(search)
      setReport(result)
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h2>Reports</h2>
          <p>Generate and review reservation and rental history.</p>
        </div>
      </div>
      {message && <div className="message">{message}</div>}
      <div className="card">
        <div className="table-toolbar">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search report"
          />
          <div>
            <button className="secondary-button" onClick={loadReport}>
              Generate Report
            </button>
            <button
              className="secondary-button"
              onClick={() => {
                setSearch('')
                setTimeout(loadReport, 0)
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
                <th>Reservation Dates</th>
                <th>Reservation Status</th>
                <th>Rental Dates</th>
                <th>Fee</th>
                <th>Rental Status</th>
              </tr>
            </thead>
            <tbody>
              {report.length === 0 ? (
                <tr>
                  <td colSpan="7">No report records found.</td>
                </tr>
              ) : (
                report.map((record) => (
                  <tr key={record.ReservationID || `${record.CustomerNationalID}-${record.ReservationDate}`}>
                    <td>
                      {record.CustomerFullName}
                      <div className="small-text">{record.CustomerNationalID}</div>
                      <div className="small-text">{record.CustomerPhone}</div>
                    </td>
                    <td>
                      {record.VehiclePlateNumber}
                      <div className="small-text">{record.VehicleBrand} {record.VehicleModel}</div>
                      <div className="small-text">{record.VehicleYear} • {record.VehicleType}</div>
                    </td>
                    <td>
                      {record.ReservationDate}
                      <div className="small-text">{record.StartDate} → {record.EndDate}</div>
                    </td>
                    <td>{record.ReservationStatus}</td>
                    <td>
                      {record.RentalDate || '-'}
                      <div className="small-text">{record.ReturnDate || '-'}</div>
                    </td>
                    <td>{record.RentalFee || '-'} RWF</td>
                    <td>{record.RentalStatus}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
