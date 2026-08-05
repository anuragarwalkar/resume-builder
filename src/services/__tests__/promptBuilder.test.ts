import { describe, it, expect } from 'vitest';
import { buildGenerateResumePrompt } from '../promptBuilder';
import { defaultResume } from '../../data/defaultResume';

describe('promptBuilder', () => {
  it('builds generate prompt with empty resume', () => {
    const userText = 'I am a software engineer';
    const prompt = buildGenerateResumePrompt(userText, defaultResume);
    expect(prompt).toContain(userText);
    expect(prompt).toContain('JSON');
    expect(prompt).toContain('personal');
    expect(prompt).toContain('experience');
  });

  it('builds generate prompt with existing resume and specific sections', () => {
    const instruction = 'Make it more professional';
    const sections = ['experience', 'skills'];
    const prompt = buildGenerateResumePrompt(instruction, defaultResume, sections);
    
    expect(prompt).toContain(instruction);
    expect(prompt).toContain(JSON.stringify(defaultResume, null, 2));
    expect(prompt).toContain('Focus your modifications strictly on these sections: experience, skills');
  });
});
