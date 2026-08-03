import type { User } from 'firebase/auth';
import type { ResumeData } from '../types/resume';
import type { ResumeMeta } from '../types/resumeManager';
import { defaultResume } from '../data/defaultResume';
import { validateResumeSize } from './resumeValidator';

const MOCK_DB_KEY = 'E2E_FIRESTORE_DB';

interface MockDB {
  resumes: Record<string, { meta: ResumeMeta; data: ResumeData }>;
  publicLinks: Record<string, { uid: string; resumeId: string }>;
  preferences: Record<string, any>;
}

export function isE2EMode(): boolean {
  return import.meta.env.DEV && typeof window !== 'undefined' && !!localStorage.getItem('E2E_MOCK_USER');
}

export function getE2EMockUser(): User | null {
  const userStr = localStorage.getItem('E2E_MOCK_USER');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
}

function getMockDB(): MockDB {
  const str = localStorage.getItem(MOCK_DB_KEY);
  if (str) {
    try {
      return JSON.parse(str) as MockDB;
    } catch {
      // Fallback on parse error
    }
  }
  return { resumes: {}, publicLinks: {}, preferences: {} };
}

function saveMockDB(db: MockDB): void {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

export async function e2eSaveResumeById(_uid: string, resumeId: string, data: ResumeData, title?: string): Promise<void> {
  const db = getMockDB();
  const existing = db.resumes[resumeId] || {
    meta: { id: resumeId, title: 'Untitled Resume', createdAt: Date.now(), updatedAt: Date.now() },
    data: { ...defaultResume }
  };
  
  const updatedMeta = {
    ...existing.meta,
    updatedAt: Date.now(),
    ...(title ? { title } : {}),
  };

  validateResumeSize(data);
  db.resumes[resumeId] = {
    meta: updatedMeta,
    data: JSON.parse(JSON.stringify(data)),
  };
  saveMockDB(db);
}

export async function e2eLoadResumeById(_uid: string, resumeId: string): Promise<ResumeData | null> {
  const db = getMockDB();
  const item = db.resumes[resumeId];
  return item ? item.data : null;
}

export async function e2eListResumes(_uid: string): Promise<ResumeMeta[]> {
  const db = getMockDB();
  const list = Object.values(db.resumes).map(r => r.meta);
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function e2eCreateNewResume(_uid: string, title = 'Untitled Resume'): Promise<string> {
  const db = getMockDB();
  const newId = `e2e-res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = Date.now();
  db.resumes[newId] = {
    meta: { id: newId, title, createdAt: now, updatedAt: now },
    data: JSON.parse(JSON.stringify(defaultResume)),
  };
  saveMockDB(db);
  return newId;
}

export async function e2eDuplicateResume(_uid: string, sourceResumeId: string, newTitle: string): Promise<string | null> {
  const db = getMockDB();
  const source = db.resumes[sourceResumeId];
  if (!source) return null;

  const newId = `e2e-res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = Date.now();
  const clonedData = JSON.parse(JSON.stringify(source.data)) as ResumeData;
  delete clonedData.publicLink;
  validateResumeSize(clonedData);

  db.resumes[newId] = {
    meta: { id: newId, title: newTitle, createdAt: now, updatedAt: now },
    data: clonedData,
  };
  saveMockDB(db);
  return newId;
}

export async function e2eRenameResume(_uid: string, resumeId: string, newTitle: string): Promise<void> {
  const db = getMockDB();
  if (!db.resumes[resumeId]) return;
  db.resumes[resumeId].meta.title = newTitle;
  db.resumes[resumeId].meta.updatedAt = Date.now();
  saveMockDB(db);
}

export async function e2eDeleteResumeById(_uid: string, resumeId: string): Promise<void> {
  const db = getMockDB();
  const item = db.resumes[resumeId];
  if (!item) return;
  
  const linkId = item.data.publicLink;
  if (linkId && db.publicLinks[linkId]) {
    delete db.publicLinks[linkId];
  }
  delete db.resumes[resumeId];
  saveMockDB(db);
}

export async function e2eCheckLinkAvailability(linkId: string): Promise<boolean> {
  const db = getMockDB();
  return !db.publicLinks[linkId];
}

export async function e2eCreatePublicLink(uid: string, resumeId: string, customLinkId: string): Promise<string> {
  if (!customLinkId) throw new Error('Link ID is required');
  const db = getMockDB();
  if (db.publicLinks[customLinkId]) throw new Error('This link is already taken');
  
  db.publicLinks[customLinkId] = { uid, resumeId };
  if (db.resumes[resumeId]) {
    db.resumes[resumeId].data.publicLink = customLinkId;
    db.resumes[resumeId].meta.publicLink = customLinkId;
  }
  saveMockDB(db);
  return customLinkId;
}

export async function e2eRemovePublicLink(_uid: string, resumeId: string, currentLinkId: string): Promise<void> {
  const db = getMockDB();
  delete db.publicLinks[currentLinkId];
  if (db.resumes[resumeId]) {
    delete db.resumes[resumeId].data.publicLink;
    delete db.resumes[resumeId].meta.publicLink;
  }
  saveMockDB(db);
}

export async function e2eLoadResumeByPublicLink(linkId: string): Promise<ResumeData | null> {
  const db = getMockDB();
  const link = db.publicLinks[linkId];
  if (!link) return null;
  return e2eLoadResumeById(link.uid, link.resumeId);
}

export async function e2eSaveUserPreferences(_uid: string, prefs: Record<string, any>): Promise<void> {
  const db = getMockDB();
  db.preferences = { ...prefs, updatedAt: Date.now() };
  saveMockDB(db);
}

export async function e2eLoadUserPreferences(_uid: string): Promise<Record<string, any> | null> {
  const db = getMockDB();
  return db.preferences.updatedAt ? db.preferences : null;
}
