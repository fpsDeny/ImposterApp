// ─────────────────────────────────────────────────────────────
//  FIREBASE STORE  — read/write game state to Firestore
// ─────────────────────────────────────────────────────────────

import { db } from './firebase';
import {
  doc, setDoc, getDoc, onSnapshot, updateDoc
} from 'firebase/firestore';

const COLLECTION = 'games';

// Create a new game document
export async function createGame(gameState) {
  const ref = doc(db, COLLECTION, gameState.code);
  await setDoc(ref, gameState);
  return gameState.code;
}

// Overwrite entire game state
export async function saveGame(gameState) {
  const ref = doc(db, COLLECTION, gameState.code);
  await setDoc(ref, gameState);
}

// Partial update
export async function updateGame(code, patch) {
  const ref = doc(db, COLLECTION, code);
  await updateDoc(ref, patch);
}

// One-time fetch
export async function fetchGame(code) {
  const ref = doc(db, COLLECTION, code);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data();
}

// Real-time listener — returns unsubscribe fn
export function listenToGame(code, callback) {
  const ref = doc(db, COLLECTION, code);
  return onSnapshot(ref, snap => {
    if (snap.exists()) callback(snap.data());
  });
}
