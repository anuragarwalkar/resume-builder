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

/**
 * Generate a random 8-character string for public links
 */
function generateId(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Create a public link for a user's resume
 */
export async function createPublicLink(uid: string): Promise<string> {
  const linkId = generateId();
  
  // 1. Create the link document
  const linkRef = doc(db, 'public_links', linkId);
  await setDoc(linkRef, {
    uid,
    createdAt: Date.now()
  });

  // 2. Update the user's resume with the new linkId
  const userResumeRef = doc(db, COLLECTION, uid, 'data', DOC_ID);
  const snap = await getDoc(userResumeRef);
  
  if (snap.exists()) {
    await setDoc(userResumeRef, { ...snap.data(), publicLink: linkId }, { merge: true });
  }

  return linkId;
}

/**
 * Load a resume via a public link ID
 */
export async function loadResumeByPublicLink(linkId: string): Promise<ResumeData | null> {
  // 1. Find the uid from the public_links collection
  const linkRef = doc(db, 'public_links', linkId);
  const linkSnap = await getDoc(linkRef);
  
  if (!linkSnap.exists()) return null;
  
  const { uid } = linkSnap.data() as { uid: string };
  if (!uid) return null;

  // 2. Load the resume using that uid
  return loadResume(uid);
}
