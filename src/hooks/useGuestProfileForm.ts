import logger from '../utils/logger';
import { useState } from 'react';
import type { GuestProfile } from '../types/guest';
import { saveGuestProfile } from '../services/guestProfileService';
import { setGuestUserProperties, trackGuestSignup } from '../services/analyticsService';
import { useDispatch } from 'react-redux';
import { setPersonal } from '../store/resumeSlice';

export function useGuestProfileForm(onComplete: () => void) {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [profession, setProfession] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isValid = name.trim().length > 0 && profession.trim().length > 0 && age !== '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setSaving(true);
    setError('');

    const profile: GuestProfile = {
      name: name.trim(),
      age,
      profession: profession.trim(),
    };

    try {
      await saveGuestProfile(profile);
      setGuestUserProperties(profile);
      trackGuestSignup(profile);
      dispatch(setPersonal({ name: profile.name }));
      onComplete();
    } catch (err) {
      logger.error('Failed to save guest profile', err);
      setError('Failed to save profile. Please try again.');
      setSaving(false);
    }
  };

  return {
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
  };
}
