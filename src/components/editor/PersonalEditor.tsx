import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { setPersonal } from '../../store/resumeSlice';
import { Input, RichTextEditor } from '../shared/FormControls';

export function PersonalEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const p = resume.personal;

  const set = (key: string, value: string) =>
    dispatch(setPersonal({ [key]: value }));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4">
        <Input label="Full Name" name="name" autoComplete="name" value={p.name} onChange={(e) => set('name', e.target.value)} placeholder="John Doe" />
        <Input label="Professional Title" name="title" autoComplete="organization-title" value={p.title} onChange={(e) => set('title', e.target.value)} placeholder="Senior Software Engineer" />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <Input label="Email" type="email" name="email" autoComplete="email" value={p.email} onChange={(e) => set('email', e.target.value)} placeholder="john@email.com" />
        <Input label="Phone" type="tel" name="phone" autoComplete="tel" value={p.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+1 (555) 123-4567" />
        <Input label="Location" name="location" autoComplete="address-level2" value={p.location} onChange={(e) => set('location', e.target.value)} placeholder="San Francisco, CA" />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <Input label="Website" type="url" name="website" autoComplete="nope" value={p.website} onChange={(e) => set('website', e.target.value)} placeholder="https://yoursite.com" />
        <Input label="LinkedIn URL" type="url" name="linkedin" autoComplete="nope" value={p.linkedin} onChange={(e) => set('linkedin', e.target.value)} placeholder="https://linkedin.com/in/you" />
        <Input label="GitHub URL" type="url" name="github" autoComplete="nope" value={p.github} onChange={(e) => set('github', e.target.value)} placeholder="https://github.com/you" />
      </div>
      <RichTextEditor
        label="Professional Summary"
        value={p.summary}
        onChange={(val) => set('summary', val)}
        placeholder="Write a compelling 2-4 sentence summary of your background and goals..."
      />
    </div>
  );
}
