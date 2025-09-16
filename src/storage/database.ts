import { openDB, type DBSchema } from 'idb';
import type { TestRecord, WordProgress } from '../types';

const DB_NAME = 'yingyubeidanzi';
const DB_VERSION = 1;

interface AppDB extends DBSchema {
  wordProgress: {
    key: string;
    value: WordProgress;
    indexes: { nextReviewTime: string };
  };
  testRecords: {
    key: string;
    value: TestRecord;
  };
}

const dbPromise = openDB<AppDB>(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('wordProgress')) {
      const store = db.createObjectStore('wordProgress', { keyPath: 'wordId' });
      store.createIndex('nextReviewTime', 'nextReviewTime');
    }

    if (!db.objectStoreNames.contains('testRecords')) {
      db.createObjectStore('testRecords', { keyPath: 'testId' });
    }
  },
});

export async function getAllWordProgress(): Promise<WordProgress[]> {
  return (await dbPromise).getAll('wordProgress');
}

export async function getWordProgress(wordId: string): Promise<WordProgress | undefined> {
  return (await dbPromise).get('wordProgress', wordId);
}

export async function upsertWordProgress(progress: WordProgress): Promise<void> {
  await (await dbPromise).put('wordProgress', progress);
}

export async function bulkUpsertWordProgress(progresses: WordProgress[]): Promise<void> {
  const db = await dbPromise;
  const tx = db.transaction('wordProgress', 'readwrite');
  const store = tx.objectStore('wordProgress');
  await Promise.all(progresses.map((progress) => store.put(progress)));
  await tx.done;
}

export async function clearWordProgress(): Promise<void> {
  const db = await dbPromise;
  const tx = db.transaction('wordProgress', 'readwrite');
  await tx.store.clear();
  await tx.done;
}

export async function getAllTestRecords(): Promise<TestRecord[]> {
  return (await dbPromise).getAll('testRecords');
}

export async function addTestRecord(record: TestRecord): Promise<void> {
  await (await dbPromise).put('testRecords', record);
}

export async function clearTestRecords(): Promise<void> {
  const db = await dbPromise;
  const tx = db.transaction('testRecords', 'readwrite');
  await tx.store.clear();
  await tx.done;
}

export async function resetDatabase(): Promise<void> {
  await clearWordProgress();
  await clearTestRecords();
}
