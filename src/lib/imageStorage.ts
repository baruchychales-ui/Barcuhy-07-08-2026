/**
 * Reliable IndexedDB storage for chalet gallery & hero images.
 * Provides hundreds of megabytes of persistent storage in the browser,
 * avoiding the 5MB quota limits of localStorage.
 */

const DB_NAME = "BaruchyChalesDB";
const DB_VERSION = 1;
const STORE_NAME = "image_store";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB is not supported in this browser"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Save image array or string to IndexedDB and fallback to localStorage.
 */
export async function saveImagesToDB(key: string, data: any): Promise<void> {
  // 1. Try saving to IndexedDB
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("IndexedDB save warning:", err);
  }

  // 2. Also attempt localStorage as quick cache
  try {
    localStorage.setItem(key, typeof data === "string" ? data : JSON.stringify(data));
  } catch (e) {
    console.warn("localStorage quota reached, stored safely in IndexedDB instead.", e);
  }
}

/**
 * Load image array or string from IndexedDB or localStorage fallback.
 */
export async function loadImagesFromDB<T = any>(key: string): Promise<T | null> {
  // 1. Check IndexedDB first
  try {
    const db = await openDB();
    const data = await new Promise<T | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
      req.onerror = () => resolve(null);
    });

    if (data !== null) return data;
  } catch (err) {
    console.warn("IndexedDB load warning:", err);
  }

  // 2. Fallback to localStorage
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      if (stored.startsWith("[") || stored.startsWith("{")) {
        return JSON.parse(stored) as T;
      }
      return stored as unknown as T;
    }
  } catch (e) {
    console.warn("localStorage read warning:", e);
  }

  return null;
}
