export function fakeStorage(stored: Record<string, unknown> = {}) {
  return {
    stored,
    local: {
      get: async (key: string) => ({ [key]: stored[key] }),
      set: async (items: Record<string, unknown>) => {
        Object.assign(stored, items)
      },
    },
  }
}
