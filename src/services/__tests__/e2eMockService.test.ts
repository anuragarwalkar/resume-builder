import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  e2eSaveResumeById,
  e2eLoadResumeById,
  e2eListResumes,
  e2eCreateNewResume,
  e2eDuplicateResume,
  e2eRenameResume,
  e2eDeleteResumeById,
  e2eCheckLinkAvailability,
  e2eCreatePublicLink,
  e2eRemovePublicLink,
  e2eLoadResumeByPublicLink,
  e2eSaveUserPreferences,
  e2eLoadUserPreferences,
} from '../e2eMockService';
import { defaultResume } from '../../data/defaultResume';

describe('e2eMockService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('creates and loads a new resume', async () => {
    const newId = await e2eCreateNewResume('test-uid', 'My New Resume');
    expect(newId).toBeDefined();

    const loaded = await e2eLoadResumeById('test-uid', newId);
    expect(loaded).toBeDefined();
    expect(loaded?.personal).toEqual(defaultResume.personal);

    const list = await e2eListResumes('test-uid');
    expect(list).toHaveLength(1);
    expect(list[0].title).toBe('My New Resume');
  });

  it('saves and updates resume', async () => {
    const newId = await e2eCreateNewResume('test-uid', 'My Resume');
    const resume = await e2eLoadResumeById('test-uid', newId);
    
    if (resume) {
      resume.personal.name = 'Updated Name';
      await e2eSaveResumeById('test-uid', newId, resume, 'Updated Title');
      
      const updated = await e2eLoadResumeById('test-uid', newId);
      expect(updated?.personal.name).toBe('Updated Name');

      const list = await e2eListResumes('test-uid');
      expect(list[0].title).toBe('Updated Title');
    }
  });

  it('duplicates resume', async () => {
    const sourceId = await e2eCreateNewResume('test-uid', 'Source');
    const newId = await e2eDuplicateResume('test-uid', sourceId, 'Duplicated');
    
    expect(newId).not.toBeNull();
    const list = await e2eListResumes('test-uid');
    expect(list).toHaveLength(2);
    expect(list.find(r => r.id === newId)?.title).toBe('Duplicated');
  });

  it('renames resume', async () => {
    const id = await e2eCreateNewResume('test-uid', 'Old');
    await e2eRenameResume('test-uid', id, 'New');
    
    const list = await e2eListResumes('test-uid');
    expect(list[0].title).toBe('New');
  });

  it('deletes resume', async () => {
    const id = await e2eCreateNewResume('test-uid', 'To Delete');
    await e2eDeleteResumeById('test-uid', id);
    
    const list = await e2eListResumes('test-uid');
    expect(list).toHaveLength(0);
  });

  it('manages public links', async () => {
    const id = await e2eCreateNewResume('test-uid', 'Link Test');
    
    let available = await e2eCheckLinkAvailability('my-link');
    expect(available).toBe(true);
    
    await e2eCreatePublicLink('test-uid', id, 'my-link');
    
    available = await e2eCheckLinkAvailability('my-link');
    expect(available).toBe(false);

    const loaded = await e2eLoadResumeByPublicLink('my-link');
    expect(loaded).toBeDefined();

    await e2eRemovePublicLink('test-uid', id, 'my-link');
    
    available = await e2eCheckLinkAvailability('my-link');
    expect(available).toBe(true);
  });

  it('manages user preferences', async () => {
    await e2eSaveUserPreferences('test-uid', { theme: 'dark' });
    const prefs = await e2eLoadUserPreferences('test-uid');
    expect(prefs?.theme).toBe('dark');
  });
});
