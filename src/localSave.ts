import { useSyncExternalStore } from 'react'

export type SaveIssue = 'storage' | 'conflict' | 'damaged'

type Merge<T> = (draft: T) => T

// Keep ordinary single-tab edits synchronous, including the last edit before a reload.
// When another tab needs this slot, yield the lock and serialize subsequent writes.
// Messages only request a turn. Data and conflict checks stay in local storage.
function reserve(key: string) {
  if (!navigator.locks || typeof BroadcastChannel === 'undefined') return
  const channel = new BroadcastChannel('botquest.save.' + key)
  let release: (() => void) | undefined
  let generation = 0
  function relinquish() {
    generation++
    release?.()
    release = undefined
  }
  function visibility() {
    if (document.hidden) return relinquish()
    if (release) return
    const turn = ++generation
    channel.postMessage('open')
    void navigator.locks
      .request(key, () => {
        if (turn !== generation || document.hidden) return
        return new Promise<void>((resolve) => {
          release = resolve
        })
      })
      .catch(relinquish)
  }
  channel.onmessage = relinquish
  visibility()
  window.addEventListener('pagehide', relinquish)
  document.addEventListener('visibilitychange', visibility)
  return {
    held: () => !!release,
    request() {
      relinquish()
      channel.postMessage('write')
    },
    close() {
      relinquish()
      channel.close()
      window.removeEventListener('pagehide', relinquish)
      document.removeEventListener('visibilitychange', visibility)
    },
  }
}

// The text we loaded is the revision, including for saves made by older versions.
// Only adopt a newer revision if the caller can merge the specific change.
export class LocalSave<T> {
  readonly initial: T
  private raw: string | null | undefined
  private damaged = false
  private issue?: SaveIssue
  private merge?: Merge<T>
  private reservation?: ReturnType<typeof reserve>
  private listeners = new Set<() => void>()

  constructor(
    readonly key: string,
    blank: () => T,
    read: (raw: string, recover: boolean) => T,
    private readonly reconcile?: (before: string, after: string) => Merge<T> | undefined,
  ) {
    try {
      this.raw = localStorage.getItem(key)
    } catch {
      this.issue = 'storage'
    }
    if (this.raw != null) {
      try {
        this.initial = read(this.raw, false)
        return
      } catch {
        this.damaged = true
        this.issue = 'damaged'
        try {
          this.initial = read(this.raw, true)
          return
        } catch {
          // Even unparseable JSON must remain available to the player.
        }
      }
    }
    this.initial = blank()
  }

  get missing() {
    return this.raw === null
  }

  get original() {
    return this.damaged ? this.raw : null
  }

  get previous() {
    try {
      return localStorage.getItem(this.key + '.previous')
    } catch {
      return null
    }
  }

  status = () => this.issue

  current(value: T) {
    return this.merge ? this.merge(value) : value
  }

  private report(issue?: SaveIssue) {
    if (issue !== this.issue) {
      this.issue = issue
      for (const notify of this.listeners) notify()
    }
    return !issue
  }

  private check = () => {
    let stored
    try {
      if (this.raw === undefined) return this.report('storage')
      stored = localStorage.getItem(this.key)
    } catch {
      return this.report('storage')
    }
    if (stored === this.raw) return true
    if (stored !== null && !this.damaged && this.reconcile) {
      const merge = this.reconcile(this.raw ?? JSON.stringify(this.initial), stored)
      if (merge) {
        this.raw = stored
        this.merge = merge
        return true
      }
    }
    return this.report('conflict')
  }

  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    if (this.listeners.size === 1 && this.raw !== undefined) {
      try {
        this.reservation = reserve(this.key)
      } catch {
        // Some local files lack a broadcast channel. Acquire the lock per write.
      }
    }
    const changed = (event: StorageEvent) => {
      if (event.key === this.key || event.key === null) this.check()
    }
    window.addEventListener('storage', changed)
    window.addEventListener('pageshow', this.check)
    this.check()
    return () => {
      this.listeners.delete(notify)
      if (!this.listeners.size) {
        this.reservation?.close()
        this.reservation = undefined
      }
      window.removeEventListener('storage', changed)
      window.removeEventListener('pageshow', this.check)
    }
  }

  // Explicit imports and recoveries preserve the prior contents before replacing them.
  // In particular, quota errors while making that copy leave the live slot intact.
  private commit(value: T, replace: boolean) {
    if (!this.check()) return false
    if (this.damaged && !replace) return this.report('damaged')
    try {
      const next = JSON.stringify(replace ? value : this.current(value))
      if (next !== this.raw) {
        if (replace && this.raw != null) localStorage.setItem(this.key + '.previous', this.raw)
        localStorage.setItem(this.key, next)
        this.raw = next
      }
      if (replace) this.merge = undefined
      this.damaged = false
      return this.report()
    } catch {
      return this.report('storage')
    }
  }

  async write(value: T, replace = false) {
    // Serialize the read/compare/write across tabs where Web Locks are available.
    // Local files and older browsers still get the revision check.
    try {
      const commit = () => this.commit(value, replace)
      if (this.raw === undefined || !globalThis.navigator?.locks || this.reservation?.held()) return commit()
      this.reservation?.request()
      return await navigator.locks.request(this.key, commit)
    } catch {
      return this.report('storage')
    }
  }
}

export function useSaveIssue<T>(source: LocalSave<T>) {
  return useSyncExternalStore(source.subscribe, source.status)
}
