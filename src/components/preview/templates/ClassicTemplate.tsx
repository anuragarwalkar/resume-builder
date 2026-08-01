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

function SectionHeading({ title, color }: { title: string; color: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-sm font-bold uppercase tracking-widest text-gray-700">{title}</h3>
      <div className="mt-1 h-0.5" style={{ background: color }} />
    </div>
  );
}

export function ClassicTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const skillCategories = [...new Set(skills.map((s) => s.category))];
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily }} className="px-10 py-8">
      {/* Header */}
      <div className="text-center mb-6 pb-5 border-b-2" style={{ borderColor: themeColor }}>
        <InlineEditor as="h1" value={p.name} onChange={v => setP('name', v)} isEditable={isEditable} placeholder="Your Name" className="text-3xl font-bold text-gray-900 tracking-tight" />
        {p.title && (
          <InlineEditor as="p" value={p.title} onChange={v => setP('title', v)} isEditable={isEditable} placeholder="Professional Title" className="text-base mt-1 font-medium block" style={{ color: themeColor }} />
        )}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-3">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <Mail size={11} className="shrink-0" /> <InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} />
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Phone size={11} className="shrink-0" /> <InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} />
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <MapPin size={11} className="shrink-0" /> <InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} />
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <Globe size={11} className="shrink-0" /> <InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} />
            </a>
          )}
          {p.linkedin && (
            <a href={p.linkedin} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <LinkedinIcon style={{ width: 11, height: 11 }} className="shrink-0" /> <span>LinkedIn</span>
            </a>
          )}
          {p.github && (
            <a href={p.github} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <GithubIcon style={{ width: 11, height: 11 }} className="shrink-0" /> <span>GitHub</span>
            </a>
          )}
        </div>
      </div>

      {/* Dynamic Sections */}
      {resolvedLayout.columns[0].sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
        switch (sectionId) {
          case 'summary':
            return p.summary ? (
              <section key={sectionId} className="mb-5">
                <SectionHeading title="Summary" color={themeColor} />
                <InlineEditor as="div" rich value={p.summary} onChange={v => setP('summary', v)} isEditable={isEditable} className="text-sm text-gray-600 leading-relaxed break-words [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5" />
              </section>
            ) : null;

          case 'skills':
            return skills.length > 0 ? (
              <section key={sectionId} className="mb-5">
                <SectionHeading title="Skills" color={themeColor} />
                <div className="flex flex-col gap-2">
                  {skillCategories.map((cat, idx) => (
                    <div key={cat || idx} className="flex gap-3 text-xs">
                      <span className="font-semibold text-gray-700 w-28 shrink-0">{cat}</span>
                      {resume.skillsDisplayStyle === 'pills' ? (
                        <div className="flex flex-wrap gap-1">
                          {skills.filter((s) => s.category === cat).map((s, idx) => (
                            <span key={s.id || idx} className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
                              <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-600">
                          {skills.filter((s) => s.category === cat).map((s, idx, arr) => (
                            <span key={s.id || idx}>
                              <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                              {idx < arr.length - 1 ? (resume.skillsDisplayStyle === 'comma' ? ', ' : ' · ') : ''}
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          case 'experience':
            return experience.length > 0 ? (
              <section key={sectionId} className="mb-5">
                <SectionHeading title="Experience" color={themeColor} />
                <div className="flex flex-col gap-4">
                  {experience.map((exp, idx) => (
                    <div key={exp.id || idx}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <InlineEditor as="div" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-800" />
                          <div className="text-xs font-semibold mt-0.5" style={{ color: themeColor }}>
                            <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} />{exp.location ? <span> · <InlineEditor as="span" value={exp.location} onChange={v => dispatch(updateExperience({ ...exp, location: v }))} isEditable={isEditable} /></span> : ''}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 whitespace-nowrap shrink-0">
                          <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
                        </div>
                      </div>
                      {exp.description && (
                        <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                      )}

                      {exp.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {exp.technologies.map((t, i) => (
                            <span
                              key={i}
                              className="px-1.5 py-0.5 rounded text-[10px] font-medium border"
                              style={{ borderColor: hexToRgba(themeColor, 0.25), color: themeColor }}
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
                  ))}
                </div>
              </section>
            ) : null;

          case 'education':
            return education.length > 0 ? (
              <section key={sectionId} className="mb-5">
                <SectionHeading title="Education" color={themeColor} />
                <div className="flex flex-col gap-4">
                  {education.map((edu, idx) => (
                    <div key={edu.id || idx} className="flex items-start justify-between gap-4">
                      <div>
                        <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-800" />
                        <div className="text-xs text-gray-600 mt-0.5">
                          <InlineEditor as="span" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} />{edu.field ? <span> in <InlineEditor as="span" value={edu.field} onChange={v => dispatch(updateEducation({ ...edu, field: v }))} isEditable={isEditable} /></span> : ''}
                        </div>
                        {edu.gpa && <div className="text-xs text-gray-500">GPA: <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} /></div>}
                        {edu.description && (
                          <InlineEditor as="div" rich value={edu.description} onChange={v => dispatch(updateEducation({ ...edu, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                        )}

                      </div>
                      <div className="text-xs text-gray-500 whitespace-nowrap shrink-0">
                        <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          case 'projects':
            return projects.length > 0 ? (
              <section key={sectionId} className="mb-5">
                <SectionHeading title="Projects" color={themeColor} />
                <div className="flex flex-col gap-4">
                  {projects.map((proj, idx) => (
                    <div key={proj.id || idx}>
                      <div className="flex items-center gap-2">
                        <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-800" />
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
                        <div className="flex flex-wrap gap-1 mt-1">
                          {proj.technologies.map((t, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-medium border" style={{ borderColor: hexToRgba(themeColor, 0.25), color: themeColor }}>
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
              <section key={sectionId} className="mb-5">
                <SectionHeading title="Certifications" color={themeColor} />
                <div className="flex flex-col gap-2">
                  {certifications.map((c, idx) => (
                    <div key={c.id || idx} className="flex items-start justify-between gap-4">
                      <div>
                        <InlineEditor as="div" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="text-xs font-semibold text-gray-700" />
                        {c.issuer && <InlineEditor as="div" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} className="text-xs text-gray-500 mt-0.5" />}
                      </div>
                      {c.date && <InlineEditor as="div" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} className="text-xs text-gray-400 whitespace-nowrap shrink-0" />}
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          default: {
            const customSection = resume.customSections?.find(s => s.id === sectionId);
            if (customSection && customSection.items.length > 0) {
              return (
                <section key={customSection.id} className="mb-5">
                  <div className="mb-3">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-gray-700">
                      <InlineEditor as="span" value={customSection.name} onChange={v => dispatch(updateCustomSection({ ...customSection, name: v }))} isEditable={isEditable} />
                    </h3>
                    <div className="mt-1 h-0.5" style={{ background: themeColor }} />
                  </div>
                  <div className="flex flex-col gap-4">
                    {customSection.items.map((item, idx) => (
                      <div key={item.id || idx}>
                        {(item.title || item.subtitle || item.startDate || item.endDate) && (
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              {item.title && <InlineEditor as="div" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, title: v } }))} isEditable={isEditable} className="text-sm font-bold text-gray-800" />}
                              {item.subtitle && (
                                <div className="text-xs font-semibold mt-0.5" style={{ color: themeColor }}>
                                  <InlineEditor as="span" value={item.subtitle} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, subtitle: v } }))} isEditable={isEditable} />
                                </div>
                              )}
                            </div>
                            {(item.startDate || item.endDate) && (
                              <div className="text-xs text-gray-500 whitespace-nowrap shrink-0">
                                <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                                {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                              </div>
                            )}
                          </div>
                        )}
                        {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />}
                        {item.pills && item.pills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {item.pills.map((pill, i) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded text-[10px] font-medium border"
                                style={{ borderColor: hexToRgba(themeColor, 0.25), color: themeColor }}
                              >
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
                    ))}
                  </div>
                </section>
              );
            }
            return null;
          }
        }
      })}
    </div>
  );
}
