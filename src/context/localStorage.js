import { useSyncExternalStore } from 'react'

const sessionValues = new Map()
const subscribers = new Set()

function notify() {
  subscribers.forEach((subscriber) => subscriber())
}

function subscribe(subscriber) {
  subscribers.add(subscriber)
  window.addEventListener('storage', subscriber)
  window.addEventListener('pageshow', subscriber)
  return () => {
    subscribers.delete(subscriber)
    window.removeEventListener('storage', subscriber)
    window.removeEventListener('pageshow', subscriber)
  }
}

function read(key) {
  if (sessionValues.has(key)) return sessionValues.get(key)
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function decode(raw, fallback) {
  try {
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function useStoredValue(key, fallback, { legacyKey, legacyField } = {}) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null)
  const legacy = useSyncExternalStore(subscribe, () => legacyKey ? read(legacyKey) : null, () => null)
  const initial = decode(legacy, null)?.[legacyField] ?? fallback
  const value = decode(raw, initial)
  return [value, (next) => {
    const current = decode(read(key), initial)
    const serialized = JSON.stringify(typeof next === 'function' ? next(current) : next)
    try {
      window.localStorage.setItem(key, serialized)
      sessionValues.delete(key)
    } catch {
      sessionValues.set(key, serialized)
    }
    notify()
  }]
}
