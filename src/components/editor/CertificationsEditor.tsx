import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addCertification, updateCertification, deleteCertification, reorderCertifications } from '../../store/resumeSlice';
import { Input, Button, MonthPicker } from '../shared/FormControls';
import { trackItemAction } from '../../services/analyticsService';
import type { Certification } from '../../types/resume';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function newCert(): Certification {
  return { id: `cert-${Date.now()}`, name: '', issuer: '', date: '', credentialUrl: '', expiryDate: '' };
}

function SortableCertCard({
  cert,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
}: {
  cert: Certification;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (c: Certification) => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cert.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden"
    >
      <div className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--hover-overlay)] transition-colors">
        {/* Drag handle */}
        <button
          className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-primary)] touch-none p-2 -ml-2"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>
        {/* Toggle */}
        <button className="flex-1 min-w-0 text-left" onClick={onToggle}>
          <div className="text-sm font-medium text-[var(--text-primary)] truncate">{cert.name || 'New Certification'}</div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">{cert.issuer || 'Issuer'}</div>
        </button>
        <button onClick={onToggle} className="text-[var(--text-muted)] p-2 -mr-2">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)] pt-3">
          <Input label="Certification Name" value={cert.name} onChange={(e) => onUpdate({ ...cert, name: e.target.value })} />
          <Input label="Issuing Organization" value={cert.issuer} onChange={(e) => onUpdate({ ...cert, issuer: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <MonthPicker label="Issue Date" value={cert.date} onChange={(val) => onUpdate({ ...cert, date: val })} />
            <MonthPicker label="Expiry Date" value={cert.expiryDate} onChange={(val) => onUpdate({ ...cert, expiryDate: val })} />
          </div>
          <Input label="Credential URL" type="url" value={cert.credentialUrl} onChange={(e) => onUpdate({ ...cert, credentialUrl: e.target.value })} placeholder="https://..." />
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 size={13} />}
            onClick={onDelete}
          >
            Remove
          </Button>
        </div>
      )}
    </div>
  );
}

export function CertificationsEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = resume.certifications.findIndex((c) => c.id === active.id);
      const newIndex = resume.certifications.findIndex((c) => c.id === over.id);
      dispatch(reorderCertifications(arrayMove(resume.certifications, oldIndex, newIndex)));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const c = newCert();
          dispatch(addCertification(c));
          trackItemAction('add', 'certification', resume.certifications.length + 1);
          setExpanded(c.id);
        }}
      >
        Add Certification
      </Button>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={resume.certifications.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {resume.certifications.map((cert) => (
              <SortableCertCard
                key={cert.id}
                cert={cert}
                isExpanded={expanded === cert.id}
                onToggle={() => setExpanded((prev) => (prev === cert.id ? null : cert.id))}
                onUpdate={(c) => dispatch(updateCertification(c))}
                onDelete={() => {
                  dispatch(deleteCertification(cert.id));
                  trackItemAction('delete', 'certification', resume.certifications.length - 1);
                  if (expanded === cert.id) setExpanded(null);
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
