import { Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { GithubIcon, LinkedinIcon } from '../../shared/SocialIcons';
import { InlineEditor } from '../InlineEditor';
import { setPersonal, updateExperience, updateEducation, updateProject, updateCertification, updateSkill, updateCustomSection, updateCustomItem } from '../../../store/resumeSlice';
import { useResolvedLayout } from '../../../hooks/useResolvedLayout';
import type { ResumeData } from '../../../types/resume';
import { hexToRgba } from '../../../utils/color';

interface Props {
  resume: ResumeData;
  isEditable?: boolean;
}

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!month) return dateStr;
  const d = new Date(Number(year), Number(month) - 1);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function SkillDots({ level, color }: { level: number; color: string }) {
  return (
    <div className="flex gap-0.5 mt-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: i < level ? color : '#e2e8f0' }}
        />
      ))}
    </div>
  );
}

export function ModernTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const skillCategories = [...new Set(skills.map((s) => s.category))];
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));

  return (
    <div style={{ fontFamily }}>
      {/* Header */}
      <div className="px-10 py-8" style={{ background: themeColor }}>
        <InlineEditor
          as="h1"
          value={p.name}
          onChange={(v) => setP('name', v)}
          placeholder="Your Name"
          isEditable={isEditable}
          className="text-3xl font-bold text-white tracking-tight"
        />
        <InlineEditor
          as="p"
          value={p.title}
          onChange={(v) => setP('title', v)}
          placeholder="Professional Title"
          isEditable={isEditable}
          className="text-base font-medium mt-1 block"
          style={{ color: 'rgba(255,255,255,0.85)' }}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <Mail size={11} className="shrink-0" /> <InlineEditor value={p.email} onChange={(v) => setP('email', v)} isEditable={isEditable} />
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <Phone size={11} className="shrink-0" /> <InlineEditor value={p.phone} onChange={(v) => setP('phone', v)} isEditable={isEditable} />
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <MapPin size={11} className="shrink-0" /> <InlineEditor value={p.location} onChange={(v) => setP('location', v)} isEditable={isEditable} />
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <Globe size={11} className="shrink-0" /> <InlineEditor value={p.website.replace(/^https?:\/\//, '')} onChange={(v) => setP('website', v)} isEditable={isEditable} />
            </a>
          )}
          {p.linkedin && (
            <a href={p.linkedin} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <LinkedinIcon style={{ width: 11, height: 11 }} className="shrink-0" /> <span>LinkedIn</span>
            </a>
          )}
          {p.github && (
            <a href={p.github} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <GithubIcon style={{ width: 11, height: 11 }} className="shrink-0" /> <span>GitHub</span>
            </a>
          )}
        </div>
      </div>

      <div className="flex">
        {/* Render columns based on resolved layout */}
        {resolvedLayout.columns.map((col, colIdx) => {
          const isLast = colIdx === resolvedLayout.columns.length - 1;
          const flexValue = resolvedLayout.columnWidthRatios[colIdx] ?? 1;
          const isSidebar = resolvedLayout.columns.length > 1 && isLast;

          return (
            <div
              key={colIdx}
              className={`flex flex-col gap-6 ${
                isSidebar
                  ? 'bg-gray-50 px-6 py-7 order-last'
                  : 'min-w-0 px-8 py-7'
              }`}
              style={{
                flex: flexValue,
              }}
            >
              {col.sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
                switch (sectionId) {
                  case 'summary':
                    return p.summary ? (
                      <section key="summary">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>
                          Summary
                        </h3>
                        <div className="w-8 h-0.5 mb-3" style={{ background: themeColor }} />
                        <InlineEditor
                          as="div"
                          rich
                          value={p.summary}
                          onChange={(v) => setP('summary', v)}
                          isEditable={isEditable}
                          className="text-sm text-gray-600 leading-relaxed break-words [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5"
                        />
                      </section>
                    ) : null;

                  case 'experience':
                    return experience.length > 0 ? (
                      <section key="experience">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>
                          Experience
                        </h3>
                        <div className="w-8 h-0.5 mb-4" style={{ background: themeColor }} />
                        <div className="flex flex-col gap-5">
                          {experience.map((exp, idx) => (
                            <div key={exp.id || idx} className="flex gap-4">
                              <div className="flex flex-col items-center w-[10px] shrink-0">
                                <div
                                  className="w-[10px] h-[10px] rounded-full border-2 bg-white shrink-0 mt-1.5"
                                  style={{ borderColor: themeColor }}
                                />
                                <div className="w-0.5 flex-1 mt-1" style={{ background: hexToRgba(themeColor, 0.25) }} />
                              </div>
                              <div className="flex-1 min-w-0 pb-4">
                                <div className="flex justify-between gap-2 w-full">
                                  <div className="min-w-0 flex-1">
                                    <InlineEditor as="div" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-800 leading-tight block" />
                                    <InlineEditor as="div" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} className="text-xs font-semibold mt-0.5 block" style={{ color: themeColor }} />
                                  </div>
                                  <div className="text-right shrink-0">
                                    <div className="text-xs text-gray-500 whitespace-nowrap">
                                      <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
                                    </div>
                                    {exp.location && (
                                      <InlineEditor as="div" value={exp.location} onChange={v => dispatch(updateExperience({ ...exp, location: v }))} isEditable={isEditable} className="text-xs text-gray-400 mt-0.5 block" />
                                    )}
                                  </div>
                                </div>
                                {exp.description && (
                                  <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                                )}
                                {exp.technologies.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-2">
                                    {exp.technologies.map((t, i) => (
                                      <span
                                        key={i}
                                        className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                        style={{ background: hexToRgba(themeColor, 0.08), color: themeColor }}
                                      >
                                        <InlineEditor as="span" value={t} onChange={v => {
                                          const newT = [...exp.technologies];
                                          newT[i] = v;
                                          dispatch(updateExperience({ ...exp, technologies: newT }));
                                        }} isEditable={isEditable} />
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null;

                  case 'skills':
                    return skills.length > 0 ? (
                      <section key="skills">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: themeColor }}>
                          Skills
                        </h3>
                        {skillCategories.map((cat, idx) => (
                          <div key={cat || idx} className="mb-3">
                            <div className="text-xs font-semibold text-gray-500 uppercase mb-1.5">{cat}</div>
                            {(!resume.skillsDisplayStyle || resume.skillsDisplayStyle === 'dots') && (
                              <div className="flex flex-col gap-1.5">
                                {skills
                                  .filter((s) => s.category === cat)
                                  .map((s, idx) => (
                                    <div key={s.id || idx}>
                                      <InlineEditor as="div" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} className="text-xs text-gray-700 font-medium block" />
                                      <SkillDots level={s.level} color={themeColor} />
                                    </div>
                                  ))}
                              </div>
                            )}
                            {resume.skillsDisplayStyle === 'comma' && (
                              <div className="text-xs text-gray-700 leading-relaxed">
                                {skills
                                  .filter((s) => s.category === cat)
                                  .map((s, idx, arr) => (
                                    <span key={s.id || idx}>
                                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                                      {idx < arr.length - 1 ? ', ' : ''}
                                    </span>
                                  ))}
                              </div>
                            )}
                            {resume.skillsDisplayStyle === 'pills' && (
                              <div className="flex flex-wrap gap-1.5">
                                {skills
                                  .filter((s) => s.category === cat)
                                  .map((s, idx) => (
                                    <span
                                      key={s.id || idx}
                                      className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                      style={{ background: hexToRgba(themeColor, 0.08), color: themeColor }}
                                    >
                                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                                    </span>
                                  ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </section>
                    ) : null;

                  case 'education':
                    return education.length > 0 ? (
                      <section key="education">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: themeColor }}>
                          Education
                        </h3>
                        {education.map((edu, idx) => (
                          <div key={edu.id || idx} className="mb-4">
                            <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className="text-sm font-semibold text-gray-800 leading-tight block" />
                            <InlineEditor as="div" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-0.5 block" />
                            {edu.field && <InlineEditor as="div" value={edu.field} onChange={v => dispatch(updateEducation({ ...edu, field: v }))} isEditable={isEditable} className="text-xs text-gray-500 block" />}
                            <div className="text-xs text-gray-400 mt-0.5">
                              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
                            </div>
                            {edu.gpa && <div className="text-xs text-gray-500 mt-0.5">GPA: <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} /></div>}
                            {edu.description && (
                              <InlineEditor as="div" rich value={edu.description} onChange={v => dispatch(updateEducation({ ...edu, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1 leading-relaxed [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                            )}
                          </div>
                        ))}
                      </section>
                    ) : null;

                  case 'projects':
                    return projects.length > 0 ? (
                      <section key="projects">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>
                          Projects
                        </h3>
                        <div className="w-8 h-0.5 mb-4" style={{ background: themeColor }} />
                        <div className="flex flex-col gap-4">
                          {projects.map((proj, idx) => (
                            <div key={proj.id || idx}>
                              <div className="flex items-center gap-2">
                                <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-800 inline-block" />
                                {proj.liveUrl && (
                                  <a href={proj.liveUrl} className="text-gray-400 hover:text-gray-600">
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                                {proj.githubUrl && (
                                  <a href={proj.githubUrl} className="text-gray-400 hover:text-gray-600">
                                    <GithubIcon style={{ width: 11, height: 11 }} />
                                  </a>
                                )}
                              </div>
                              <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-0.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                              {proj.technologies.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                  {proj.technologies.map((t, i) => (
                                    <span
                                      key={i}
                                      className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                      style={{ background: hexToRgba(themeColor, 0.08), color: themeColor }}
                                    >
                                      <InlineEditor as="span" value={t} onChange={v => {
                                        const newT = [...proj.technologies];
                                        newT[i] = v;
                                        dispatch(updateProject({ ...proj, technologies: newT }));
                                      }} isEditable={isEditable} />
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null;

                  case 'certifications':
                    return certifications.length > 0 ? (
                      <section key="certifications">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: themeColor }}>
                          Certifications
                        </h3>
                        {certifications.map((c, idx) => (
                          <div key={c.id || idx} className="mb-1.5">
                            <InlineEditor as="div" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="text-xs font-semibold text-gray-700 leading-tight block" />
                            {c.issuer && <InlineEditor as="div" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} className="text-xs text-gray-500 mt-0.5 block" />}
                            {c.date && <InlineEditor as="div" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} className="text-xs text-gray-400 mt-0.5" />}
                          </div>
                        ))}
                      </section>
                    ) : null;

                  default: {
                    const customSection = resume.customSections?.find(s => s.id === sectionId);
                    if (!customSection || customSection.items.length === 0) return null;
                    return (
                      <section key={customSection.id}>
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>
                          <InlineEditor as="span" value={customSection.name} onChange={v => dispatch(updateCustomSection({ ...customSection, name: v }))} isEditable={isEditable} />
                        </h3>
                        <div className="w-8 h-0.5 mb-4" style={{ background: themeColor }} />
                        <div className="flex flex-col gap-5">
                          {customSection.items.map((item, idx) => (
                            <div key={item.id || idx} className="flex gap-4">
                              <div className="flex flex-col items-center w-[10px] shrink-0">
                                <div className="w-[10px] h-[10px] rounded-full border-2 bg-white shrink-0 mt-1.5" style={{ borderColor: themeColor }} />
                                <div className="w-0.5 flex-1 mt-1" style={{ background: hexToRgba(themeColor, 0.25) }} />
                              </div>
                              <div className="flex-1 min-w-0 pb-4">
                                {(item.title || item.subtitle || item.startDate || item.endDate) && (
                                  <div className="flex justify-between gap-2 w-full">
                                    <div className="min-w-0 flex-1">
                                      {item.title && <InlineEditor as="div" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, title: v } }))} isEditable={isEditable} className="text-sm font-bold text-gray-800 leading-tight block" />}
                                      {item.subtitle && (
                                        <InlineEditor as="div" value={item.subtitle} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, subtitle: v } }))} isEditable={isEditable} className="text-xs font-semibold mt-0.5 block" style={{ color: themeColor }} />
                                      )}
                                    </div>
                                    {(item.startDate || item.endDate) && (
                                      <div className="text-right shrink-0">
                                        <div className="text-xs text-gray-500 whitespace-nowrap">
                                          <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                                          {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                                {item.description && (
                                  <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                                )}
                                {item.pills && item.pills.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-2">
                                    {item.pills.map((pill, i) => (
                                      <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ background: hexToRgba(themeColor, 0.08), color: themeColor }}>
                                        <InlineEditor as="span" value={pill} onChange={v => {
                                          const newPills = [...item.pills!];
                                          newPills[i] = v;
                                          dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, pills: newPills } }));
                                        }} isEditable={isEditable} />
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  }
                }
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
