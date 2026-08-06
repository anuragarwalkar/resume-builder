import logger from '../utils/logger';
import { doc, setDoc, getDoc, collection, getDocsFromServer, deleteDoc, updateDoc, deleteField, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebaseConfig';
import type { ResumeData } from '../types/resume';
import type { ResumeMeta } from '../types/resumeManager';
import { defaultResume } from '../data/defaultResume';
import * as e2e from '../services/e2eMockService';
import { validateResumeSize } from '../services/resumeValidator';

const COLLECTION = 'users';
const RESUMES_COLLECTION = 'resumes';
const PREFERENCES_COLLECTION = 'preferences';

/**
 * Save the entire resume JSON to Firestore at `users/{uid}/resumes/{resumeId}`.
 */
export async function saveResumeById(uid: string, resumeId: string, data: ResumeData, title?: string): Promise<void> {
  if (e2e.isE2EMode()) return e2e.e2eSaveResumeById(uid, resumeId, data, title);
  const ref = doc(db, COLLECTION, uid, RESUMES_COLLECTION, resumeId);
  // Use JSON stringify/parse to deeply remove any undefined values which Firestore rejects
  const cleanData = JSON.parse(JSON.stringify(data));
  const updateData: any = { ...cleanData, updatedAt: Date.now() };
  if (title) {
    updateData.title = title;
  }
  updateData.sizeBytes = validateResumeSize(updateData);
  await setDoc(ref, updateData, { merge: true });
}

/**
 * Load the resume JSON from Firestore by resumeId.
 */
export async function loadResumeById(uid: string, resumeId: string): Promise<ResumeData | null> {
  if (e2e.isE2EMode()) return e2e.e2eLoadResumeById(uid, resumeId);
  const ref = doc(db, COLLECTION, uid, RESUMES_COLLECTION, resumeId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as ResumeData;

  // Auto-cleanup for corrupted data (e.g., from old JSON imports):
  // Verify that if a resume claims to have a public link, the link actually points back to it.
  if (data.publicLink) {
    try {
      const linkRef = doc(db, 'public_links', data.publicLink);
      const linkSnap = await getDoc(linkRef);
      let isValidLink = false;
      if (linkSnap.exists()) {
        const linkData = linkSnap.data();
        isValidLink = linkData.resumeId === resumeId || (!linkData.resumeId && linkData.uid === uid);
      }
      if (!isValidLink) {
        // Link doesn't exist or is owned by another resume. Clean it up.
        delete data.publicLink;
        // Asynchronously fix it in Firestore
        updateDoc(ref, { publicLink: deleteField() }).catch((e) => logger.warn('Failed to auto-cleanup link', e));
      }
    } catch (e) {
      logger.error('Error verifying link ownership:', e);
    }
  }

  return data;
}

/**
 * List all resumes for a user.
 */
export async function listResumes(uid: string): Promise<ResumeMeta[]> {
  if (e2e.isE2EMode()) return e2e.e2eListResumes(uid);
  const colRef = collection(db, COLLECTION, uid, RESUMES_COLLECTION);
  // Use getDocsFromServer to ensure we catch network failures instead of silently returning empty cache
  const snap = await getDocsFromServer(colRef);
  const resumes: ResumeMeta[] = [];
  snap.forEach(doc => {
    const data = doc.data();
    resumes.push({
      id: doc.id,
      title: data.title || 'Untitled Resume',
      createdAt: data.createdAt || Date.now(),
      updatedAt: data.updatedAt || Date.now(),
      publicLink: data.publicLink
    });
  });
  return resumes.sort((a, b) => b.updatedAt - a.updatedAt);
}

/**
 * Create a new resume.
 */
export async function createNewResume(uid: string, title: string = 'Untitled Resume'): Promise<string> {
  if (e2e.isE2EMode()) return e2e.e2eCreateNewResume(uid, title);
  const colRef = collection(db, COLLECTION, uid, RESUMES_COLLECTION);
  const newDocRef = doc(colRef);
  const now = Date.now();
  const data = {
    ...defaultResume,
    title,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(newDocRef, data);
  return newDocRef.id;
}

/**
 * Duplicate an existing resume in Firestore.
 */
export async function duplicateResumeById(uid: string, sourceResumeId: string, newTitle: string): Promise<string | null> {
  if (e2e.isE2EMode()) return e2e.e2eDuplicateResume(uid, sourceResumeId, newTitle);
  const sourceData = await loadResumeById(uid, sourceResumeId);
  if (!sourceData) return null;

  const colRef = collection(db, COLLECTION, uid, RESUMES_COLLECTION);
  const newDocRef = doc(colRef);
  const now = Date.now();
  const clonedData = JSON.parse(JSON.stringify(sourceData)) as ResumeData;
  delete clonedData.publicLink;

  const updateData: any = {
    ...clonedData,
    title: newTitle,
    createdAt: now,
    updatedAt: now,
  };
  updateData.sizeBytes = validateResumeSize(updateData);
  await setDoc(newDocRef, updateData);
  return newDocRef.id;
}

/**
 * Rename a resume.
 */
export async function renameResume(uid: string, resumeId: string, newTitle: string): Promise<void> {
  if (e2e.isE2EMode()) return e2e.e2eRenameResume(uid, resumeId, newTitle);
  const ref = doc(db, COLLECTION, uid, RESUMES_COLLECTION, resumeId);
  await setDoc(ref, { title: newTitle, updatedAt: Date.now() }, { merge: true });
}

/**
 * Delete a resume and its associated public link if one exists.
 */
export async function deleteResumeById(uid: string, resumeId: string): Promise<void> {
  if (e2e.isE2EMode()) return e2e.e2eDeleteResumeById(uid, resumeId);
  const ref = doc(db, COLLECTION, uid, RESUMES_COLLECTION, resumeId);
  const snap = await getDoc(ref);
  
  if (snap.exists()) {
    const data = snap.data();
    if (data.publicLink) {
      // Check if the public link actually belongs to this resume before deleting
      const linkRef = doc(db, 'public_links', data.publicLink);
      const linkSnap = await getDoc(linkRef);
      if (linkSnap.exists()) {
        const linkData = linkSnap.data();
        if (linkData.resumeId === resumeId || (!linkData.resumeId && linkData.uid === uid)) {
          await deleteDoc(linkRef);
        }
      }
    }
  }

  // Also query to catch any orphaned links that might have been disconnected
  // due to the old loadResumeById bug
  try {
    const q = query(collection(db, 'public_links'), where('resumeId', '==', resumeId));
    const querySnap = await getDocs(q);
    querySnap.forEach((docSnap) => {
      deleteDoc(docSnap.ref);
    });
  } catch (e) {
    logger.warn("Failed to cleanup orphaned public links by query", e);
  }
  
  await deleteDoc(ref);
}

/**
 * Check if a public link is available
 */
export async function checkLinkAvailability(linkId: string): Promise<boolean> {
  if (e2e.isE2EMode()) return e2e.e2eCheckLinkAvailability(linkId);
  const linkRef = doc(db, 'public_links', linkId);
  const snap = await getDoc(linkRef);
  return !snap.exists();
}

/**
 * Create a public link for a user's resume
 */
export async function createPublicLink(uid: string, resumeId: string, customLinkId: string): Promise<string> {
  if (e2e.isE2EMode()) return e2e.e2eCreatePublicLink(uid, resumeId, customLinkId);
  if (!customLinkId) {
    throw new Error('Link ID is required');
  }

  // 1. Check availability
  const isAvailable = await checkLinkAvailability(customLinkId);
  if (!isAvailable) {
    throw new Error('This link is already taken');
  }
  
  // 2. Create the link document
  const linkRef = doc(db, 'public_links', customLinkId);
  await setDoc(linkRef, {
    uid,
    resumeId,
    createdAt: Date.now()
  });

  // 3. Update the user's resume with the new linkId
  const userResumeRef = doc(db, COLLECTION, uid, RESUMES_COLLECTION, resumeId);
  const snap = await getDoc(userResumeRef);
  
  if (snap.exists()) {
    await setDoc(userResumeRef, { ...snap.data(), publicLink: customLinkId }, { merge: true });
  }

  return customLinkId;
}

export async function removePublicLink(uid: string, resumeId: string, currentLinkId: string): Promise<void> {
  if (e2e.isE2EMode()) return e2e.e2eRemovePublicLink(uid, resumeId, currentLinkId);
  // 1. Check if the public link actually belongs to this resume before deleting
  const linkRef = doc(db, 'public_links', currentLinkId);
  const linkSnap = await getDoc(linkRef);
  
  if (linkSnap.exists()) {
    const linkData = linkSnap.data();
    if (linkData.resumeId === resumeId || (!linkData.resumeId && linkData.uid === uid)) {
      await deleteDoc(linkRef);
    }
  }

  // 2. Update the user's resume to remove the linkId
  const userResumeRef = doc(db, COLLECTION, uid, RESUMES_COLLECTION, resumeId);
  await updateDoc(userResumeRef, {
    publicLink: deleteField()
  });
}

/**
 * Load a resume via a public link ID
 */
export async function loadResumeByPublicLink(linkId: string): Promise<ResumeData | null> {
  if (e2e.isE2EMode()) return e2e.e2eLoadResumeByPublicLink(linkId);
  // 1. Find the uid and resumeId from the public_links collection
  const linkRef = doc(db, 'public_links', linkId);
  const linkSnap = await getDoc(linkRef);
  
  if (!linkSnap.exists()) return null;
  
  const { uid, resumeId } = linkSnap.data() as { uid: string, resumeId?: string };
  if (!uid) return null;

  // 2. Load the resume using that uid and resumeId
  if (resumeId) {
    return loadResumeById(uid, resumeId);
  }
  
  // Fallback for older links without resumeId - they used to store at `data/resume`
  // We can try to load the first resume from the list
  const resumes = await listResumes(uid);
  if (resumes.length > 0) {
      return loadResumeById(uid, resumes[0].id);
  }
  
  return null;
}

/**
 * Save user preferences
 */
export async function saveUserPreferences(uid: string, prefs: Record<string, any>): Promise<void> {
  if (e2e.isE2EMode()) return e2e.e2eSaveUserPreferences(uid, prefs);
  const ref = doc(db, COLLECTION, uid, PREFERENCES_COLLECTION, 'general');
  await setDoc(ref, { ...prefs, updatedAt: Date.now() }, { merge: true });
}

/**
 * Load user preferences
 */
export async function loadUserPreferences(uid: string): Promise<Record<string, any> | null> {
  if (e2e.isE2EMode()) return e2e.e2eLoadUserPreferences(uid);
  const ref = doc(db, COLLECTION, uid, PREFERENCES_COLLECTION, 'general');
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data();
}
