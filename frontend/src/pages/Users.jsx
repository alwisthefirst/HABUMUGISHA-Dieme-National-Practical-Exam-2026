import { useEffect, useState } from 'react'
import { createUser, deleteUser, getUsers, updateUser } from '../services/api'

const defaultUser = { username: '', password: '', role: 'user' }

export default function Users() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [userForm, setUserForm] = useState(defaultUser)
  const [editing, setEditing] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const result = await getUsers(search)
      setUsers(result)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const saveUser = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (editing) {
        await updateUser(editing, {
          password: userForm.password,
          role: userForm.role,
        })
        setMessage('User updated successfully.')
      } else {
        await createUser(userForm)
        setMessage('User created successfully.')
      }
      setUserForm(defaultUser)
      setEditing('')
      await loadUsers()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const editUser = (user) => {
    setUserForm({ username: user.username, password: '', role: user.role })
    setEditing(user.username)
  }

  const removeUser = async (username) => {
    if (!window.confirm('Delete user account?')) return
    try {
      await deleteUser(username)
      setMessage('User deleted successfully.')
      await loadUsers()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h2>User Management</h2>
          <p>Manage application user accounts and roles.</p>
        </div>
      </div>
      {message && <div className="message">{message}</div>}
      <div className="grid-two">
        <div className="card">
          <h3>{editing ? 'Edit User' : 'New User'}</h3>
          <form onSubmit={saveUser} className="form-grid">
            <label>
              Username
              <input
                value={userForm.username}
                onChange={(event) => setUserForm({ ...userForm, username: event.target.value })}
                required
                disabled={Boolean(editing)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={userForm.password}
                onChange={(event) => setUserForm({ ...userForm, password: event.target.value })}
                placeholder={editing ? 'Leave blank to keep current password' : 'Enter password'}
                {...(editing ? {} : { required: true })}
              />
            </label>
            <label>
              Role
              <input
                value={userForm.role}
                onChange={(event) => setUserForm({ ...userForm, role: event.target.value })}
              />
            </label>
            <div className="form-actions full-width">
              <button type="submit" className="primary-button" disabled={loading}>
                {editing ? 'Update User' : 'Add User'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setUserForm(defaultUser)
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
              placeholder="Search users"
            />
            <div>
              <button className="secondary-button" onClick={loadUsers}>
                Search
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('')
                  setTimeout(loadUsers, 0)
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
                  <th>Username</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="3">No users found.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.username}>
                      <td>{user.username}</td>
                      <td>{user.role}</td>
                      <td className="actions-cell">
                        <button className="small-button" onClick={() => editUser(user)}>
                          Edit
                        </button>
                        <button className="small-button danger" onClick={() => removeUser(user.username)}>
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
