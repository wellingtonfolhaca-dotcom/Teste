// Fix: Add type definition for the 'sync' property on ServiceWorkerRegistration to fix a TypeScript error.
// The Background Sync API is not always included in default TypeScript DOM typings.
declare global {
  interface ServiceWorkerRegistration {
    sync: {
      register(tag: string): Promise<void>;
    };
  }
}

const DB_NAME = 'health-history-db';
const STORE_NAME = 'offline-actions';
const DB_VERSION = 1;

let db: IDBDatabase;

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const dbInstance = (event.target as IDBOpenDBRequest).result;
      if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
        dbInstance.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onerror = (event) => {
      reject('IndexedDB error: ' + (event.target as IDBOpenDBRequest).error);
    };
  });
};

export const queueAction = async (action: any): Promise<void> => {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  store.add(action);
  await new Promise<void>(resolve => tx.oncomplete = () => resolve());
  console.log('Action queued in IndexedDB:', action);
};

export const getAndClearActions = async (): Promise<any[]> => {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const actions = await new Promise<any[]>((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    if (actions.length > 0) {
      store.clear();
    }

    await new Promise<void>(resolve => tx.oncomplete = () => resolve());
    console.log('Retrieved and cleared actions from IndexedDB:', actions);
    return actions;
  } catch (error) {
    console.error("Error accessing IndexedDB:", error);
    return [];
  }
};

export const registerSync = async (): Promise<void> => {
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    try {
      const sw = await navigator.serviceWorker.ready;
      await sw.sync.register('sync-health-data');
      console.log('Background sync registered.');
    } catch (error) {
      console.error('Failed to register background sync:', error);
    }
  } else {
    console.log('Background Sync not supported.');
  }
};