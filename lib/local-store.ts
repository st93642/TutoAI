// Keep a stable snapshot for useSyncExternalStore, even when storage is disabled or full.
export function createLocalStore<T>(key: string, initial: T, parse: (raw: string | null) => T) {
  const serverSnapshot = { value: initial, storageError: false };
  let snapshot = serverSnapshot;
  let cachedRaw: string | null | undefined;
  const listeners = new Set<() => void>();

  function getSnapshot() {
    if (typeof window === 'undefined' || snapshot.storageError) return snapshot;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== cachedRaw) {
        snapshot = { value: parse(raw), storageError: false };
        cachedRaw = raw;
      }
    } catch {
      snapshot = { ...snapshot, storageError: true };
    }
    return snapshot;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  function update(updater: (value: T) => T) {
    const prev = getSnapshot();
    const value = updater(prev.value);
    if (value === prev.value && !prev.storageError) return;
    try {
      const raw = value === initial ? null : JSON.stringify(value);
      if (raw === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, raw);
      cachedRaw = raw;
      snapshot = { value, storageError: false };
    } catch {
      // A stale read after a failed write would otherwise undo a keystroke.
      snapshot = { value, storageError: true };
    }
    listeners.forEach((listener) => listener());
  }

  return { getSnapshot, getServerSnapshot: () => serverSnapshot, subscribe, update };
}
