const TOKEN_KEY = 'quote-token'
const USER_KEY = 'quote-user'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  const serialized = localStorage.getItem(USER_KEY)
  if (!serialized) {
    return null
  }

  try {
    return JSON.parse(serialized)
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.message || 'Request failed')
  }
  return payload
}

export async function loginRequest(email, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  return parseResponse(response)
}

export async function registerRequest(fullName, email, password, role) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName, email, password, role }),
  })

  return parseResponse(response)
}

export async function forgotPasswordRequest(email) {
  const response = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })

  return parseResponse(response)
}

export async function updateProfileRequest(fullName, sex, notifications, region, company, currency, taxes) {
  const token = getStoredToken()
  const response = await fetch('/api/auth/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ fullName, sex, notifications, region, company, currency, taxes }),
  })

  return parseResponse(response)
}

export async function verifyRequest(token) {
  const response = await fetch('/api/auth/verify', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return parseResponse(response)
}
