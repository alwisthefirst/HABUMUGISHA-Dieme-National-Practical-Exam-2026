import { useEffect, useState } from 'react'
import { createCustomer, deleteCustomer, getCustomers, updateCustomer } from '../services/api'

const defaultCustomer = { FullName: '', NationalID: '', Phone: '', Email: '', Address: '' }

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [customerForm, setCustomerForm] = useState(defaultCustomer)
  const [editing, setEditing] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    try {
      const result = await getCustomers(search)
      setCustomers(result)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const saveCustomer = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (editing) {
        await updateCustomer(editing, customerForm)
        setMessage('Customer updated successfully.')
      } else {
        await createCustomer(customerForm)
        setMessage('Customer created successfully.')
      }
      setCustomerForm(defaultCustomer)
      setEditing('')
      await loadCustomers()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const editCustomer = (customer) => {
    setCustomerForm(customer)
    setEditing(customer.NationalID)
  }

  const removeCustomer = async (nationalID) => {
    if (!window.confirm('Delete customer record?')) return
    try {
      await deleteCustomer(nationalID)
      setMessage('Customer deleted successfully.')
      await loadCustomers()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h2>Customer Management</h2>
          <p>Create, update, delete, and search customer records.</p>
        </div>
      </div>
      {message && <div className="message">{message}</div>}
      <div className="grid-two">
        <div className="card">
          <h3>{editing ? 'Edit Customer' : 'New Customer'}</h3>
          <form onSubmit={saveCustomer} className="form-grid">
            <label>
              Full Name
              <input
                value={customerForm.FullName}
                onChange={(event) => setCustomerForm({ ...customerForm, FullName: event.target.value })}
                required
              />
            </label>
            <label>
              National ID
              <input
                value={customerForm.NationalID}
                onChange={(event) => setCustomerForm({ ...customerForm, NationalID: event.target.value })}
                required
                disabled={Boolean(editing)}
              />
            </label>
            <label>
              Phone
              <input
                value={customerForm.Phone}
                onChange={(event) => setCustomerForm({ ...customerForm, Phone: event.target.value })}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={customerForm.Email}
                onChange={(event) => setCustomerForm({ ...customerForm, Email: event.target.value })}
              />
            </label>
            <label className="full-width">
              Address
              <input
                value={customerForm.Address}
                onChange={(event) => setCustomerForm({ ...customerForm, Address: event.target.value })}
              />
            </label>
            <div className="form-actions full-width">
              <button type="submit" className="primary-button" disabled={loading}>
                {editing ? 'Update Customer' : 'Add Customer'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setCustomerForm(defaultCustomer)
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
              placeholder="Search customers"
            />
            <div>
              <button className="secondary-button" onClick={loadCustomers}>
                Search
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setTimeout(loadCustomers, 0)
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
                  <th>Full Name</th>
                  <th>National ID</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="6">No customers found.</td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.NationalID}>
                      <td>{customer.FullName}</td>
                      <td>{customer.NationalID}</td>
                      <td>{customer.Phone}</td>
                      <td>{customer.Email}</td>
                      <td>{customer.Address}</td>
                      <td className="actions-cell">
                        <button className="small-button" onClick={() => editCustomer(customer)}>
                          Edit
                        </button>
                        <button className="small-button danger" onClick={() => removeCustomer(customer.NationalID)}>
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
