import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addSkill, updateSkill, deleteSkill, reorderSkills } from '../../store/resumeSlice';
import type { Skill } from '../../types/resume';
import { trackItemAction } from '../../services/analyticsService';

const DEFAULT_CATEGORIES = [
  'Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Cloud',
  'DevOps',
  'Architecture',
  'AI',
  'Tools',
  'Other',
];

export const levelLabels = [
  '',
  'Beginner',
  'Elementary',
  'Intermediate',
  'Advanced',
  'Expert',
];

function newSkill(): Skill {
  return { id: `sk-${Date.now()}`, name: '', level: 3, category: 'Languages' };
}

export function useSkillsEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  
  const [newCat, setNewCat] = useState('Languages');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');

  const allCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...resume.skills.map((s) => s.category)])
  ).filter(Boolean);

  const grouped = allCategories.reduce<Record<string, Skill[]>>((acc, cat) => {
    acc[cat] = resume.skills.filter((s) => s.category === cat);
    return acc;
  }, {});

  const update = (skill: Skill) => dispatch(updateSkill(skill));

  const handleReorder = (reorderedInCategory: Skill[], category: string) => {
    // Walk the full skills array, replace the category block with the reordered version
    const result: Skill[] = [];
    let catInserted = false;
    for (const s of resume.skills) {
      if (s.category === category) {
        if (!catInserted) {
          result.push(...reorderedInCategory);
          catInserted = true;
        }
      } else {
        result.push(s);
      }
    }
    dispatch(reorderSkills(result));
  };

  const handleAdd = () => {
    const finalCat = isCustomCategory ? customCategoryName.trim() : newCat;
    if (!finalCat) return;

    dispatch(addSkill({ ...newSkill(), category: finalCat }));
    trackItemAction('add', 'skill', resume.skills.length + 1);

    if (isCustomCategory) {
      setNewCat(finalCat);
      setIsCustomCategory(false);
      setCustomCategoryName('');
    }
  };

  const handleDelete = (id: string) => {
    dispatch(deleteSkill(id));
    trackItemAction('delete', 'skill', resume.skills.length - 1);
  };

  const handleCategoryChange = (val: string) => {
    if (val === '__custom__') {
      setIsCustomCategory(true);
      setCustomCategoryName('');
    } else {
      setNewCat(val);
    }
  };

  const cancelCustomCategory = () => {
    setIsCustomCategory(false);
    setNewCat('Languages');
    setCustomCategoryName('');
  };

  return {
    newCat,
    isCustomCategory,
    customCategoryName,
    setCustomCategoryName,
    allCategories,
    grouped,
    update,
    handleAdd,
    handleDelete,
    handleReorder,
    handleCategoryChange,
    cancelCustomCategory,
  };
}
