// Storage can be missing or throw (private mode, blocked site data). The game must keep working: reads fall
// back to the default and failed writes are ignored.

const PREFIX = 'superfan:';

function store() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function load(key, fallback = null) {
  try {
    const raw = store()?.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

// Returns true when the value was stored.
export function save(key, value) {
  try {
    const target = store();
    if (!target) return false;
    target.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false; // Not saved; the game goes on.
  }
}
