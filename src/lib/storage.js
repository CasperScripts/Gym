// Storage layer
// -------------
// Every part of the app saves data through this file, never by calling
// localStorage directly. That keeps one place to change when cloud sync
// (Firebase / Supabase) is added later.
//
// How cloud sync can plug in later:
// 1. Keep localStorage as the fast offline copy (the app stays offline-first).
// 2. Call `storage.onChange(listener)` from a sync module. The listener gets
//    `(key, value)` after every save and can push it to the cloud.
// 3. On login, download the cloud copy and call `storage.save` for each key.

const PREFIX = 'forge:'
const listeners = new Set()

export const storage = {
  /** Read a value, or `fallback` if nothing is saved yet (or the data is broken). */
  load(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch (error) {
      console.warn(`[storage] Could not read "${key}"`, error)
      return fallback
    }
  },

  /** Save a value. Returns false if the browser refused (usually storage is full). */
  save(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
      listeners.forEach((listener) => listener(key, value))
      return true
    } catch (error) {
      console.error(`[storage] Could not save "${key}"`, error)
      return false
    }
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key)
  },

  /** Every Forge key currently saved (without the prefix). */
  keys() {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => k.slice(PREFIX.length))
  },

  /** Subscribe to saves. Returns an unsubscribe function. */
  onChange(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
