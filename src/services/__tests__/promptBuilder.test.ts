import { describe, it, expect } from 'vitest';
import { buildGenerateResumePrompt, buildRefineResumePrompt } from '../promptBuilder';
import { defaultResume } from '../../data/defaultResume';

describe('promptBuilder', () => {
  it('builds generate prompt', () => {
    const userText = 'I am a software engineer';
    const prompt = buildGenerateResumePrompt(userText);
    expect(prompt).toContain(userText);
    expect(prompt).toContain('JSON');
    expect(prompt).toContain('personal');
    expect(prompt).toContain('experience');
  });

  it('builds refine prompt', () => {
    const instruction = 'Make it more professional';
    const prompt = buildRefineResumePrompt(defaultResume, instruction);
    
    expect(prompt).toContain(instruction);
    expect(prompt).toContain(JSON.stringify(defaultResume, null, 2));
    expect(prompt).toContain('Apply relevant enhancements across any applicable section');
  });

  it('builds refine prompt with specific sections and job description', () => {
    const instruction = 'Make it more professional';
    const jd = 'Looking for a React developer';
    const sections = ['experience', 'skills'];
    const prompt = buildRefineResumePrompt(defaultResume, instruction, jd, sections);
    
    expect(prompt).toContain(instruction);
    expect(prompt).toContain(jd);
    expect(prompt).toContain('Focus your modifications strictly on these sections: experience, skills');
  });
});
