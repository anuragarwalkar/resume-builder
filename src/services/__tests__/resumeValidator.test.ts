import { describe, it, expect } from 'vitest';
import { validateResumeSize, MAX_RESUME_SIZE_BYTES } from '../resumeValidator';
import { defaultResume } from '../../data/defaultResume';

describe('validateResumeSize', () => {
  it('allows standard normal resume data well under 300 KB', () => {
    expect(() => validateResumeSize(defaultResume)).not.toThrow();
  });

  it('throws an error when textual resume payload exceeds 300 KB limit', () => {
    const hugeSummary = 'a'.repeat(MAX_RESUME_SIZE_BYTES + 5000);
    const oversizedResume = {
      ...defaultResume,
      personal: {
        ...defaultResume.personal,
        summary: hugeSummary,
      },
    };

    expect(() => validateResumeSize(oversizedResume)).toThrow(
      /Resume size exceeds maximum limit of 300 KB/
    );
  });
});
