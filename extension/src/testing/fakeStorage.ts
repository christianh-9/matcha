type Listener = (changes: Record<string, unknown>) => void

export function fakeStorage(stored: Record<string, unknown> = {}) {
  const listeners = new Set<Listener>()
  return {
    stored,
    local: {
      get: async (key: string) => ({ [key]: stored[key] }),
      set: async (items: Record<string, unknown>) => {
        Object.assign(stored, items)
        listeners.forEach((listener) => listener(items))
      },
      onChanged: {
        addListener: (listener: Listener) => listeners.add(listener),
        removeListener: (listener: Listener) => listeners.delete(listener),
      },
    },
  }
}
