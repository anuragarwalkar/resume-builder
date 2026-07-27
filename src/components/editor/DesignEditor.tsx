import { useDispatch } from 'react-redux';
import { resetResume } from '../../store/resumeSlice';
import { Button } from '../shared/FormControls';
import { LayoutCustomizer } from '../shared/LayoutCustomizer';
import {
  TemplateSelector,
  AccentColorSelector,
  FontFamilySelector,
  FontSizeSelector,
  SkillsLayoutSelector,
  ShowQrCodeSelector
} from '../shared/DesignSelectors';

export function DesignEditor() {
  const dispatch = useDispatch();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Template
        </label>
        <TemplateSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Accent Color
        </label>
        <AccentColorSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Family
        </label>
        <FontFamilySelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Size
        </label>
        <FontSizeSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Skills Layout
        </label>
        <SkillsLayoutSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Layout
        </label>
        <LayoutCustomizer />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Features
        </label>
        <ShowQrCodeSelector />
      </div>

      <div className="pt-2 border-t border-[var(--border-color)]">
        <Button
          variant="danger"
          size="sm"
          className="w-full justify-center"
          onClick={() => dispatch(resetResume())}
        >
          Reset to Default
        </Button>
      </div>
    </div>
  );
}
