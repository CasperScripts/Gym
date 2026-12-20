// Date helpers.
// Days are stored as "YYYY-MM-DD" strings in the user's local time zone.
// Using plain strings avoids time zone bugs (a workout at 11pm stays on the
// right day) and makes them easy to use as object keys.

const LOCALE = 'en-AU'

export function toKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toKey()

export function addDays(key, amount) {
  const date = fromKey(key)
  date.setDate(date.getDate() + amount)
  return toKey(date)
}

/** The 7 day keys (Monday to Sunday) of the week containing `key`. */
export function weekKeys(key = todayKey()) {
  const offsetFromMonday = (fromKey(key).getDay() + 6) % 7
  const monday = addDays(key, -offsetFromMonday)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export function formatDate(key, options = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return fromKey(key).toLocaleDateString(LOCALE, options)
}

export function shortDay(key) {
  return fromKey(key).toLocaleDateString(LOCALE, { weekday: 'narrow' })
}

export function daysBetween(fromKeyStr, toKeyStr) {
  return Math.round((fromKey(toKeyStr) - fromKey(fromKeyStr)) / 86_400_000)
}

export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  const mm = String(m).padStart(h ? 2 : 1, '0')
  const ss = String(s).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}
