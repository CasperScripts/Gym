// Global app state.
// ----------------
// All data lives in one React state object, split into "slices"
// (profile, sessions, nutrition, ...). Any component can read it with
// `useStore()` and change one slice with `update(slice, updater)`.
// Whenever a slice changes it is saved automatically.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { storage } from '../lib/storage'
import { DEFAULT_STATE } from './defaults'

const StoreContext = createContext(null)
const SLICES = Object.keys(DEFAULT_STATE)

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

// Fill in any settings added in newer versions of the app, so old saved data
// still has every field.
function withDefaults(saved, defaults) {
  if (!isPlainObject(defaults) || !isPlainObject(saved)) return saved ?? defaults
  const merged = { ...defaults, ...saved }
  for (const key of Object.keys(defaults)) {
    if (isPlainObject(defaults[key]) && Object.keys(defaults[key]).length) {
      merged[key] = withDefaults(saved[key], defaults[key])
    }
  }
  return merged
}

function loadState() {
  return Object.fromEntries(SLICES.map((slice) => [slice, withDefaults(storage.load(slice, undefined), DEFAULT_STATE[slice])]))
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [saveError, setSaveError] = useState(false)
  const lastSaved = useRef(state)

  // Save only the slices that actually changed.
  useEffect(() => {
    let failed = false
    for (const slice of SLICES) {
      if (state[slice] !== lastSaved.current[slice] && !storage.save(slice, state[slice])) failed = true
    }
    lastSaved.current = state
    setSaveError(failed)
  }, [state])

  /** update('meals', meals => [...meals, newMeal]) or update('profile', {...}) */
  const update = useCallback((slice, updater) => {
    setState((prev) => ({
      ...prev,
      [slice]: typeof updater === 'function' ? updater(prev[slice]) : updater,
    }))
  }, [])

  /** Replace everything, e.g. when importing a backup file. */
  const replaceAll = useCallback((data) => {
    setState(Object.fromEntries(SLICES.map((slice) => [slice, withDefaults(data?.[slice], DEFAULT_STATE[slice])])))
  }, [])

  const resetAll = useCallback(() => replaceAll({}), [replaceAll])

  const value = useMemo(
    () => ({ state, update, replaceAll, resetAll, saveError }),
    [state, update, replaceAll, resetAll, saveError],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside <StoreProvider>')
  return context
}
