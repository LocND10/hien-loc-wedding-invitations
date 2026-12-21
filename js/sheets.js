// Google Sheets integration for the RSVP (Tham dự) and Guestbook (Sổ lưu bút)
// forms. The backend is a Google Apps Script Web App — see
// google-apps-script/README.md for deployment. Configure the URL via the
// VITE_SHEETS_URL environment variable (.env file).

const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbwL3jv2OxaqgGXf24UWvBPSisKHRpn_iGnlBzdriaVBxVNL5W3F7y2tug1PP5aBF0AI6g/exec'

export const isSheetsConfigured = Boolean(SHEETS_URL)

// POST JSON as text/plain so the browser does NOT send a CORS preflight
// (OPTIONS) request — Apps Script Web Apps can't respond to preflight.
async function postToSheet(payload) {
  if (!SHEETS_URL) throw new Error('Chưa cấu hình Google Sheet (VITE_SHEETS_URL).')
  const res = await fetch(SHEETS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || 'Gửi không thành công, vui lòng thử lại.')
  }
  return data
}

/** Append an RSVP row. */
export function submitRsvp({ name, guests, message }) {
  return postToSheet({ type: 'rsvp', name, guests, message })
}

export function submitRsvpWedding({ name, guests, message, phone, events }) {
  return postToSheet({ type: 'Wedding', name, guests, message, phone, events})
}

/** Append a guestbook wish. Returns { record: { name, text, timestamp } }. */
export function submitWish({ name, message }) {
  return postToSheet({ type: 'wish', name, message })
}

/** Load all guestbook wishes (newest first). Returns [] if not configured. */
export async function fetchWishes() {
  if (!SHEETS_URL) return []
  const url = `${SHEETS_URL}?type=guestbook&t=${Date.now()}`
  const res = await fetch(url, { redirect: 'follow' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || 'Không tải được sổ lưu bút.')
  }
  return Array.isArray(data.wishes) ? data.wishes : []
}

/** Vietnamese relative time, e.g. "vừa xong", "5 phút trước", "2 ngày trước". */
export function timeAgo(input) {
  const then = input instanceof Date ? input : new Date(input)
  if (isNaN(then.getTime())) return ''
  const sec = Math.max(0, Math.floor((Date.now() - then.getTime()) / 1000))
  if (sec < 60) return 'vừa xong'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} phút trước`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} giờ trước`
  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} ngày trước`
  const month = Math.floor(day / 30)
  if (month < 12) return `${month} tháng trước`
  return `${Math.floor(month / 12)} năm trước`
}
