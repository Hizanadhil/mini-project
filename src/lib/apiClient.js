import { getStoredToken } from './authClient'

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.message || 'Request failed')
  }
  return payload
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(path, {
    ...options,
    headers,
  })

  return parseResponse(response)
}

export function getRequest(path) {
  return apiRequest(path)
}

export function postRequest(path, body) {
  return apiRequest(path, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function putRequest(path, body) {
  return apiRequest(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteRequest(path) {
  return apiRequest(path, {
    method: 'DELETE',
  })
}
