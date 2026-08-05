import { describe, it, expect, vi } from 'vitest';
import { createWebMCPTools } from '../webmcpService';
import { saveGuestProfile } from '../guestProfileService';

vi.mock('../guestProfileService', () => ({
  saveGuestProfile: vi.fn(),
}));

describe('webmcpService', () => {
  it('creates tools and executes login_as_guest', async () => {
    const store = { dispatch: vi.fn(), getState: vi.fn() };
    const navigate = vi.fn();
    
    const tools = createWebMCPTools(store as any, navigate as any);
    expect(tools.length).toBeGreaterThan(0);
    
    const loginTool = tools.find(t => t.name === 'login_as_guest');
    expect(loginTool).toBeDefined();

    const args = { name: 'Guest', age: '25-34', profession: 'Dev' };
    const result = await loginTool?.execute(args);

    expect(saveGuestProfile).toHaveBeenCalledWith(args);
    expect(store.dispatch).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/edit');
    expect(result).toContain('Successfully logged in');
  });

  it('executes create_resume for guest', async () => {
    const store = { dispatch: vi.fn(), getState: vi.fn() };
    const navigate = vi.fn();
    
    // Without uid
    const tools = createWebMCPTools(store as any, navigate as any);
    const tool = tools.find(t => t.name === 'create_resume');
    
    const result = await tool?.execute({ title: 'My Resume' });
    expect(store.dispatch).toHaveBeenCalled();
    expect(result).toContain('guest resume');
  });

  it('executes create_resume for authenticated user', async () => {
    const store = { dispatch: vi.fn(), getState: vi.fn() };
    const navigate = vi.fn();
    const createResumeAction = vi.fn().mockResolvedValue('res-123');
    
    // With uid
    const tools = createWebMCPTools(store as any, navigate as any, 'user123', createResumeAction);
    const tool = tools.find(t => t.name === 'create_resume');
    
    const result = await tool?.execute({ title: 'My Resume' });
    expect(createResumeAction).toHaveBeenCalledWith('My Resume');
    expect(result).toContain('Created new resume with ID: res-123');
  });
});
