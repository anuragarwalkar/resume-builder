import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';
import type { ResumeData } from '../types/resume';

const COLLECTION = 'users';
const DOC_ID = 'resume';

/**
 * Save the entire resume JSON to Firestore at `users/{uid}/resume`.
 */
export async function saveResume(uid: string, data: ResumeData): Promise<void> {
  const ref = doc(db, COLLECTION, uid, 'data', DOC_ID);
  await setDoc(ref, data);
}

/**
 * Load the resume JSON from Firestore. Returns `null` if no saved data exists.
 */
export async function loadResume(uid: string): Promise<ResumeData | null> {
  const ref = doc(db, COLLECTION, uid, 'data', DOC_ID);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as ResumeData;
}
