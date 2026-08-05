import { describe, it, expect, vi } from 'vitest';
import { parseAIResumeResponse, testConnection, invokeModel } from '../langchainService';

describe('langchainService', () => {
  describe('parseAIResumeResponse', () => {
    it('parses valid JSON string', () => {
      const data = '{"personal": {"name": "John"}}';
      const parsed = parseAIResumeResponse(data);
      expect(parsed.personal?.name).toBe('John');
    });

    it('parses JSON with markdown blocks', () => {
      const data = '```json\n{"personal": {"name": "John"}}\n```';
      const parsed = parseAIResumeResponse(data);
      expect(parsed.personal?.name).toBe('John');
    });

    it('extracts JSON surrounded by text', () => {
      const data = 'Here is your resume: ```{"personal": {"name": "John"}}``` Hope you like it.';
      const parsed = parseAIResumeResponse(data);
      expect(parsed.personal?.name).toBe('John');
    });

    it('throws error for invalid JSON', () => {
      const data = 'This is not json';
      expect(() => parseAIResumeResponse(data)).toThrow('Failed to parse AI response as valid JSON.');
    });
  });

  // Note: testing createChatModel and other methods requires extensive mocking of Langchain modules.
  // We can mock it at module level if needed.
});
