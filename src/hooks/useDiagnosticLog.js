import { useEffect, useState, useCallback } from 'react'

// Module-level event log. Any component can push a line via logEvent();
// the DiagnosticTerminal subscribes through useDiagnosticLog(). Lines are
// mirrored to localStorage so the session log survives reloads — this is
// our "no-database" persistence layer.

const STORAGE_KEY = 'ddd.log.v1'
const MAX_LINES = 400

let entries = load()
const listeners = new Set()

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-MAX_LINES)))
  } catch {
    /* storage may be full or blocked — log still works in-memory */
  }
}

function emit() {
  for (const l of listeners) l(entries)
}

// level: 'info' | 'ok' | 'warn' | 'crit'
export function logEvent(message, level = 'info', source = 'system') {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ts: new Date().toISOString(),
    t: Date.now(),
    level,
    source,
    message,
  }
  entries = [...entries, entry].slice(-MAX_LINES)
  persist()
  emit()
  return entry
}

export function clearLog() {
  entries = []
  persist()
  emit()
}

export function getEntries() {
  return entries
}

export function useDiagnosticLog() {
  const [list, setList] = useState(entries)
  useEffect(() => {
    const fn = (next) => setList(next)
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, [])
  const log = useCallback((m, lvl, src) => logEvent(m, lvl, src), [])
  return { entries: list, log, clear: clearLog }
}
