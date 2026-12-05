async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  if (response.status === 204) return null

  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || 'The practice server did not respond.')
  return body
}

export const getState = () => request('/api/state')

export const createSession = (payload) =>
  request('/api/sessions', { method: 'POST', body: JSON.stringify(payload) })

export const deleteSession = (id) =>
  request(`/api/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' })

export async function updateLesson(id, completedSteps) {
  const body = await request(`/api/lessons/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ completedSteps }),
  })
  return body.completedSteps
}
