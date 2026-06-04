const API_BASE = import.meta.env.VITE_API_URL || ''

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const text = await response.text()
  const data = text ? JSON.parse(text) : {}
  if (!response.ok) {
    throw new Error(data.error || 'Request failed')
  }

  return data
}

export async function login(username, password) {
  return apiFetch('/api/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

export async function signup(username, password, role = 'user') {
  return apiFetch('/api/signup', {
    method: 'POST',
    body: JSON.stringify({ username, password, role }),
  })
}

export async function logout() {
  return apiFetch('/api/logout', {
    method: 'POST',
  })
}

export async function getProfile() {
  return apiFetch('/api/profile')
}

export async function getCustomers(search = '') {
  return apiFetch(`/api/customers?search=${encodeURIComponent(search)}`)
}

export async function createCustomer(customer) {
  return apiFetch('/api/customers', {
    method: 'POST',
    body: JSON.stringify(customer),
  })
}

export async function updateCustomer(nationalID, customer) {
  return apiFetch(`/api/customers/${encodeURIComponent(nationalID)}`, {
    method: 'PUT',
    body: JSON.stringify(customer),
  })
}

export async function deleteCustomer(nationalID) {
  return apiFetch(`/api/customers/${encodeURIComponent(nationalID)}`, {
    method: 'DELETE',
  })
}

export async function getVehicles(search = '') {
  return apiFetch(`/api/vehicles?search=${encodeURIComponent(search)}`)
}

export async function createVehicle(vehicle) {
  return apiFetch('/api/vehicles', {
    method: 'POST',
    body: JSON.stringify(vehicle),
  })
}

export async function updateVehicle(plateNumber, vehicle) {
  return apiFetch(`/api/vehicles/${encodeURIComponent(plateNumber)}`, {
    method: 'PUT',
    body: JSON.stringify(vehicle),
  })
}

export async function deleteVehicle(plateNumber) {
  return apiFetch(`/api/vehicles/${encodeURIComponent(plateNumber)}`, {
    method: 'DELETE',
  })
}

export async function getReservations(search = '') {
  return apiFetch(`/api/reservations?search=${encodeURIComponent(search)}`)
}

export async function createReservation(reservation) {
  return apiFetch('/api/reservations', {
    method: 'POST',
    body: JSON.stringify(reservation),
  })
}

export async function updateReservation(id, reservation) {
  return apiFetch(`/api/reservations/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(reservation),
  })
}

export async function deleteReservation(id) {
  return apiFetch(`/api/reservations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export async function getReport(search = '') {
  return apiFetch(`/api/report?search=${encodeURIComponent(search)}`)
}

export async function getUsers(search = '') {
  return apiFetch(`/api/users?search=${encodeURIComponent(search)}`)
}

export async function createUser(user) {
  return apiFetch('/api/users', {
    method: 'POST',
    body: JSON.stringify(user),
  })
}

export async function updateUser(username, user) {
  return apiFetch(`/api/users/${encodeURIComponent(username)}`, {
    method: 'PUT',
    body: JSON.stringify(user),
  })
}

export async function deleteUser(username) {
  return apiFetch(`/api/users/${encodeURIComponent(username)}`, {
    method: 'DELETE',
  })
}
