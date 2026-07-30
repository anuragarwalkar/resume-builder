import React from 'react';
import { useGuestProfileForm } from '../../hooks/useGuestProfileForm';
import { Input, Button } from '../shared/FormControls';
import { User, Briefcase, Calendar } from 'lucide-react';

interface GuestProfileFormProps {
  onComplete: () => void;
  onBack: () => void;
}

export function GuestProfileForm({ onComplete, onBack }: GuestProfileFormProps) {
  const {
    name,
    setName,
    age,
    setAge,
    profession,
    setProfession,
    saving,
    error,
    isValid,
    handleSubmit,
  } = useGuestProfileForm(onComplete);

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4 animate-in slide-in-from-right-4 duration-200">
      <div className="text-center mb-2">
        <h3 className="text-lg font-bold text-[var(--text-primary)]">Guest Profile</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Tell us a bit about yourself to personalize your experience.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative">
          <Input
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={saving}
            required
            className="pl-9"
          />
          <User className="absolute left-3 top-2.5 text-[var(--text-muted)] w-4 h-4" />
        </div>

        <div className="relative">
          <select
            value={age}
            onChange={(e) => setAge(e.target.value)}
            disabled={saving}
            required
            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all appearance-none"
            style={{ color: age ? 'var(--text-primary)' : 'var(--text-muted)' }}
          >
            <option value="" disabled>Select Age Range</option>
            <option value="Under 18">Under 18</option>
            <option value="18-24">18-24</option>
            <option value="25-34">25-34</option>
            <option value="35-44">35-44</option>
            <option value="45-54">45-54</option>
            <option value="55+">55+</option>
          </select>
          <Calendar className="absolute left-3 top-2.5 text-[var(--text-muted)] w-4 h-4" />
        </div>

        <div className="relative">
          <Input
            placeholder="Profession (e.g., Software Engineer)"
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            disabled={saving}
            required
            className="pl-9"
          />
          <Briefcase className="absolute left-3 top-2.5 text-[var(--text-muted)] w-4 h-4" />
        </div>
      </div>

      {error && (
        <div className="text-xs text-red-400 mt-1">{error}</div>
      )}

      <div className="flex gap-3 mt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={saving}
          className="flex-1"
        >
          Back
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!isValid || saving}
          className="flex-1"
        >
          {saving ? 'Saving...' : 'Continue'}
        </Button>
      </div>
    </form>
  );
}
