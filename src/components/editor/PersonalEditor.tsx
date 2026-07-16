import { useResume } from '../../context/ResumeContext';
import { Input, Textarea } from '../shared/FormControls';

export function PersonalEditor() {
  const { resume, dispatch } = useResume();
  const p = resume.personal;

  const set = (key: string, value: string) =>
    dispatch({ type: 'SET_PERSONAL', payload: { [key]: value } });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4">
        <Input label="Full Name" value={p.name} onChange={(e) => set('name', e.target.value)} placeholder="John Doe" />
        <Input label="Professional Title" value={p.title} onChange={(e) => set('title', e.target.value)} placeholder="Senior Software Engineer" />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <Input label="Email" type="email" value={p.email} onChange={(e) => set('email', e.target.value)} placeholder="john@email.com" />
        <Input label="Phone" type="tel" value={p.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+1 (555) 123-4567" />
        <Input label="Location" value={p.location} onChange={(e) => set('location', e.target.value)} placeholder="San Francisco, CA" />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <Input label="Website" type="url" value={p.website} onChange={(e) => set('website', e.target.value)} placeholder="https://yoursite.com" />
        <Input label="LinkedIn URL" type="url" value={p.linkedin} onChange={(e) => set('linkedin', e.target.value)} placeholder="https://linkedin.com/in/you" />
        <Input label="GitHub URL" type="url" value={p.github} onChange={(e) => set('github', e.target.value)} placeholder="https://github.com/you" />
      </div>
      <Textarea
        label="Professional Summary"
        value={p.summary}
        onChange={(e) => set('summary', e.target.value)}
        rows={5}
        placeholder="Write a compelling 2-4 sentence summary of your background and goals..."
      />
    </div>
  );
}
