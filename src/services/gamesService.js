import { addDoc, collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { getDb } from './firebase';

const COLLECTION = 'games';
const REQUEST_TIMEOUT_MS = 10000; // Firestore waits forever when offline, so we stop waiting after 10 s
const HISTORY_LIMIT = 50;

/** Rejects if `promise` takes longer than REQUEST_TIMEOUT_MS (e.g. no internet). */
function withTimeout(promise) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Request timed out')), REQUEST_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** Converts a Firestore document into a plain object with a real Date. */
function toGame(snapshot) {
  const data = snapshot.data();
  return { id: snapshot.id, ...data, createdAt: data.createdAt?.toDate?.() ?? null };
}

/**
 * Saves one finished game. NEVER throws: the game must keep working offline.
 * @param {object} record from buildGameRecord()
 * @returns {Promise<{ok: boolean, error?: string}>}
 */
export async function saveGame(record) {
  try {
    const db = getDb();
    if (!db) return { ok: false, error: 'Firebase is not configured' };
    await withTimeout(addDoc(collection(db, COLLECTION), { ...record, createdAt: serverTimestamp() }));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error?.message ?? 'Unknown error' };
  }
}

/**
 * Loads past games, newest first. Throws on failure so the screen can show an error state.
 * @returns {Promise<Array>}
 */
export async function fetchGames() {
  const db = getDb();
  if (!db) throw new Error('Firebase is not configured');
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'), limit(HISTORY_LIMIT));
  const snapshot = await withTimeout(getDocs(q));
  return snapshot.docs.map(toGame);
}

/**
 * Loads one game by id for the details screen.
 * @param {string} id
 * @returns {Promise<object|null>} null if it does not exist
 */
export async function fetchGame(id) {
  const db = getDb();
  if (!db) throw new Error('Firebase is not configured');
  const snapshot = await withTimeout(getDoc(doc(db, COLLECTION, id)));
  return snapshot.exists() ? toGame(snapshot) : null;
}
