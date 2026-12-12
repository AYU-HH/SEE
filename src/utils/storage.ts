/**
 * Clean storage adapter wrapping localStorage so persistence can later be swapped
 * cleanly to Capacitor Preferences, IndexedDB, SQLite, or PostgreSQL without
 * changing store/component logic.
 */

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

class LocalStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota or private mode errors cleanly
    }
  }

  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }
}

export const storage: StorageAdapter = new LocalStorageAdapter();
