const API_BASE = import.meta.env.VITE_API_BASE || ''

async function parseError(res) {
  try {
    const data = await res.json()
    if (typeof data?.detail === 'string') return data.detail
    return JSON.stringify(data?.detail || data)
  } catch {
    return res.statusText || 'Request failed'
  }
}

export async function getHealth() {
  const res = await fetch(`${API_BASE}/health`)
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function extractTranscript(transcript) {
  const res = await fetch(`${API_BASE}/api/extract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function transcribeAndExtract(file, lang = 'amh_Ethi') {
  const form = new FormData()
  form.append('file', file, file.name || 'recording.webm')
  form.append('lang', lang)
  const res = await fetch(`${API_BASE}/api/transcribe-and-extract`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) {
    const err = new Error(await parseError(res))
    err.status = res.status
    throw err
  }
  return res.json()
}

export async function saveReport(payload) {
  const res = await fetch(`${API_BASE}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function listReports(limit = 50) {
  const res = await fetch(`${API_BASE}/api/reports?limit=${limit}`)
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function getReport(id) {
  const res = await fetch(`${API_BASE}/api/reports/${id}`)
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function chatReports(message, reportId = null) {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, report_id: reportId }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}
