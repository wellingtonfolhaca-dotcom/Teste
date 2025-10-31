import { UserProfile, HealthRecord, Doctor, Medication, SymptomLog, Appointment, AnalysisHistoryItem } from '../types';

const DB_NAME = 'HealthHistoryDB';
const DB_VERSION = 1;

const STORES = [
    'profiles', 'healthRecords', 'doctors', 'medications', 'symptomLogs', 'appointments', 'analysisHistory', 'settings', 'vaccineRecords', 'medicationLogs', 'growthRecords', 'wellbeingLogs', 'foodLogs'
];

interface Setting {
    key: string;
    value: any;
}

let db: IDBDatabase;

const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        if (db) {
            return resolve(db);
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const dbInstance = (event.target as IDBOpenDBRequest).result;
            STORES.forEach(storeName => {
                if (!dbInstance.objectStoreNames.contains(storeName)) {
                    const keyPath = storeName === 'settings' ? 'key' : 'id';
                    dbInstance.createObjectStore(storeName, { keyPath });
                }
            });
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

const performTransaction = <T>(storeName: string, mode: IDBTransactionMode, action: (store: IDBObjectStore) => Promise<T>): Promise<T> => {
    return openDB().then(db => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, mode);
            const store = transaction.objectStore(storeName);
            let result: T;

            action(store).then(res => result = res).catch(reject);

            transaction.oncomplete = () => resolve(result);
            transaction.onerror = () => reject(transaction.error);
        });
    });
};

export const getAll = <T>(storeName: string): Promise<T[]> => {
    return performTransaction(storeName, 'readonly', store => {
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    });
};

export const add = <T>(storeName: string, item: T): Promise<IDBValidKey> => {
    return performTransaction(storeName, 'readwrite', store => {
        return new Promise((resolve, reject) => {
            const request = store.add(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    });
};

export const put = <T>(storeName: string, item: T): Promise<IDBValidKey> => {
    return performTransaction(storeName, 'readwrite', store => {
        return new Promise((resolve, reject) => {
            const request = store.put(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    });
};

export const remove = (storeName: string, id: string): Promise<void> => {
    return performTransaction(storeName, 'readwrite', store => {
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    });
};

export const getSetting = async (key: string): Promise<any | null> => {
    const setting = await performTransaction<Setting>('settings', 'readonly', store => {
        return new Promise((resolve, reject) => {
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    });
    return setting ? setting.value : null;
};

export const setSetting = (key: string, value: any): Promise<IDBValidKey> => {
    return put('settings', { key, value });
};


export const migrateFromLocalStorage = async (data: Record<string, any[]>): Promise<void> => {
    const db = await openDB();
    const transaction = db.transaction(STORES, 'readwrite');

    const promises = Object.entries(data).map(([storeName, items]) => {
        return new Promise<void>((resolve, reject) => {
            if (!STORES.includes(storeName) || !Array.isArray(items)) {
                return resolve();
            }
            const store = transaction.objectStore(storeName);
            items.forEach(item => store.add(item));
            resolve();
        });
    });

    await Promise.all(promises);

    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
};