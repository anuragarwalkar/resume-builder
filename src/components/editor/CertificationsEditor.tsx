import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { Input, Button } from '../shared/FormControls';
import type { Certification } from '../../types/resume';

function newCert(): Certification {
  return { id: `cert-${Date.now()}`, name: '', issuer: '', date: '', credentialUrl: '', expiryDate: '' };
}

export function CertificationsEditor() {
  const { resume, dispatch } = useResume();
  const [expanded, setExpanded] = useState<string | null>(null);

  const update = (c: Certification) => dispatch({ type: 'UPDATE_CERTIFICATION', payload: c });
  const toggle = (id: string) => setExpanded((p) => (p === id ? null : id));

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const c = newCert();
          dispatch({ type: 'ADD_CERTIFICATION', payload: c });
          setExpanded(c.id);
        }}
      >
        Add Certification
      </Button>

      {resume.certifications.map((cert) => (
        <div key={cert.id} className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--hover-overlay)] transition-colors"
            onClick={() => toggle(cert.id)}
          >
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[var(--text-primary)] truncate">{cert.name || 'New Certification'}</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">{cert.issuer || 'Issuer'}</div>
            </div>
            {expanded === cert.id ? <ChevronUp size={14} className="text-[var(--text-muted)]" /> : <ChevronDown size={14} className="text-[var(--text-muted)]" />}
          </button>

          {expanded === cert.id && (
            <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)] pt-3">
              <Input label="Certification Name" value={cert.name} onChange={(e) => update({ ...cert, name: e.target.value })} />
              <Input label="Issuing Organization" value={cert.issuer} onChange={(e) => update({ ...cert, issuer: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Issue Date" type="month" value={cert.date} onChange={(e) => update({ ...cert, date: e.target.value })} />
                <Input label="Expiry Date" type="month" value={cert.expiryDate} onChange={(e) => update({ ...cert, expiryDate: e.target.value })} />
              </div>
              <Input label="Credential URL" type="url" value={cert.credentialUrl} onChange={(e) => update({ ...cert, credentialUrl: e.target.value })} placeholder="https://..." />
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={13} />}
                onClick={() => {
                  dispatch({ type: 'DELETE_CERTIFICATION', payload: cert.id });
                  if (expanded === cert.id) setExpanded(null);
                }}
              >
                Remove
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
