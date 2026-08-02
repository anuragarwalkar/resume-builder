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

export function MinimalTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const skillCategories = [...new Set(skills.map((s) => s.category))];
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily }} className="px-12 py-10">
      {/* Header */}
      <div className="mb-8">
        <InlineEditor as="h1" value={p.name} onChange={v => setP('name', v)} isEditable={isEditable} placeholder="Your Name" className="text-4xl font-light text-gray-900 tracking-tight" />
        {p.title && (
          <InlineEditor as="p" value={p.title} onChange={v => setP('title', v)} isEditable={isEditable} placeholder="Professional Title" className="text-sm mt-1 font-medium tracking-wide uppercase block" style={{ color: themeColor }} />
        )}
        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-xs text-gray-400">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1.5 hover:text-gray-600">
              <Mail size={10} className="shrink-0" /> <InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} />
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1.5">
              <Phone size={10} className="shrink-0" /> <InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} />
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1.5">
              <MapPin size={10} className="shrink-0" /> <InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} />
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1.5 hover:text-gray-600">
              <Globe size={10} className="shrink-0" /> <InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} />
            </a>
          )}
          {p.linkedin && (
            <a href={p.linkedin} className="flex items-center gap-1.5 hover:text-gray-600">
              <LinkedinIcon style={{ width: 10, height: 10 }} className="shrink-0" /> <span>LinkedIn</span>
            </a>
          )}
          {p.github && (
            <a href={p.github} className="flex items-center gap-1.5 hover:text-gray-600">
              <GithubIcon style={{ width: 10, height: 10 }} className="shrink-0" /> <span>GitHub</span>
            </a>
          )}
        </div>
      </div>

      {/* Dynamic Sections */}
      {resolvedLayout.columns[0].sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
        switch (sectionId) {
          case 'summary':
            return p.summary ? (
              <section key="summary" className="mb-7">
                <InlineEditor as="div" rich value={p.summary} onChange={v => setP('summary', v)} isEditable={isEditable} className="text-sm text-gray-500 leading-relaxed italic break-words [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5" />
              </section>
            ) : null;
          
          case 'experience':
            return experience.length > 0 ? (
              <section key="experience" className="mb-7">
                <h3
                  className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
                  style={{ color: themeColor }}
                >
                  Experience
                </h3>
                <div className="flex flex-col gap-5">
                  {experience.map((exp, idx) => (
                    <div key={exp.id || idx} className="grid grid-cols-[1fr_auto] gap-6 items-start">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-800">
                          <InlineEditor as="div" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} />
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} />{exp.location ? <span> · <InlineEditor as="span" value={exp.location} onChange={v => dispatch(updateExperience({ ...exp, location: v }))} isEditable={isEditable} /></span> : ''}
                        </div>
                        {exp.description && (
                          <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-gray-500 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                        )}

                        {exp.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {exp.technologies.map((t, i) => (
                              <span key={i} className="text-[10px] text-gray-400">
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
                      <div className="text-[10px] text-gray-400 whitespace-nowrap text-right pt-0.5">
                        <InlineEditor as="div" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /><br />
                        {exp.current ? 'Present' : <InlineEditor as="div" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null;
          
          case 'education':
            return education.length > 0 ? (
              <section key="education" className="mb-7">
                <h3
                  className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
                  style={{ color: themeColor }}
                >
                  Education
                </h3>
                <div className="flex flex-col gap-3">
                  {education.map((edu, idx) => (
                    <div key={edu.id || idx} className="grid grid-cols-[1fr_auto] gap-6 items-start">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-800">
                          <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} />
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          <InlineEditor as="span" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} />{edu.field ? <span> · <InlineEditor as="span" value={edu.field} onChange={v => dispatch(updateEducation({ ...edu, field: v }))} isEditable={isEditable} /></span> : ''}
                          {edu.gpa ? <span> · GPA <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} /></span> : ''}
                        </div>
                        {edu.description && (
                          <InlineEditor as="div" rich value={edu.description} onChange={v => dispatch(updateEducation({ ...edu, description: v }))} isEditable={isEditable} className="text-xs text-gray-500 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                        )}
                      </div>
                      <div className="text-[10px] text-gray-400 whitespace-nowrap text-right pt-0.5">
                        <InlineEditor as="div" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /><br />
                        <InlineEditor as="div" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null;
          
          case 'skills':
            return skills.length > 0 ? (
              <section key="skills" className="mb-7">
                <h3
                  className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
                  style={{ color: themeColor }}
                >
                  Skills
                </h3>
                <div className="flex flex-col gap-1.5">
                  {skillCategories.map((cat, idx) => (
                    <div key={cat || idx} className="flex gap-3 text-xs">
                      <span className="text-gray-400 w-24 shrink-0">{cat}</span>
                      {resume.skillsDisplayStyle === 'pills' ? (
                        <div className="flex flex-wrap gap-1">
                          {skills.filter((s) => s.category === cat).map((s, idx) => (
                            <span key={s.id || idx} className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ background: hexToRgba(themeColor, 0.1), color: themeColor }}>
                              <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-600">
                          {skills.filter((s) => s.category === cat).map((s, idx, arr) => (
                            <span key={s.id || idx}>
                              <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                              {idx < arr.length - 1 ? (resume.skillsDisplayStyle === 'dots' ? ' · ' : ', ') : ''}
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ) : null;
          
          case 'projects':
            return projects.length > 0 ? (
              <section key="projects" className="mb-7">
                <h3
                  className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
                  style={{ color: themeColor }}
                >
                  Projects
                </h3>
                <div className="flex flex-col gap-3">
                  {projects.map((proj, idx) => (
                    <div key={proj.id || idx}>
                      <div className="flex items-center gap-2">
                        <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-sm font-semibold text-gray-800" />
                        {proj.liveUrl && (
                          <a href={proj.liveUrl} className="text-gray-300 hover:text-gray-500">
                            <ExternalLink size={10} />
                          </a>
                        )}
                        {proj.githubUrl && (
                          <a href={proj.githubUrl} className="text-gray-300 hover:text-gray-500">
                            <GithubIcon style={{ width: 10, height: 10 }} />
                          </a>
                        )}
                      </div>
                      {proj.description && (
                        <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="text-xs text-gray-500 mt-0.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                      )}
                      {proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {proj.technologies.map((t, i) => (
                            <span key={i} className="text-[10px] text-gray-400">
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
                <h3
                  className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
                  style={{ color: themeColor }}
                >
                  Certifications
                </h3>
                <div className="flex flex-col gap-2">
                  {certifications.map((c, idx) => (
                    <div key={c.id || idx} className="flex justify-between items-start gap-4">
                      <div>
                        <InlineEditor as="span" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="font-medium text-gray-700" />
                        {c.issuer && <span className="text-gray-400 ml-2">· <InlineEditor as="span" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} /></span>}
                      </div>
                      {c.date && <InlineEditor as="span" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} className="text-gray-400 text-[10px]" />}
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          default: {
            const customSection = resume.customSections?.find(s => s.id === sectionId);
            if (customSection && customSection.items.length > 0) {
              return (
                <section key={customSection.id} className="mb-7">
                  <h3
                    className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4"
                    style={{ color: themeColor }}
                  >
                    <InlineEditor as="span" value={customSection.name} onChange={v => dispatch(updateCustomSection({ ...customSection, name: v }))} isEditable={isEditable} />
                  </h3>
                  <div className="flex flex-col gap-5">
                    {customSection.items.map((item, idx) => (
                      <div key={item.id || idx} className="grid grid-cols-[1fr_auto] gap-x-6">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-800">
                            <InlineEditor as="div" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, title: v } }))} isEditable={isEditable} />
                          </div>
                          {item.subtitle && (
                            <div className="text-xs text-gray-400 mt-0.5">
                              <InlineEditor as="span" value={item.subtitle} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, subtitle: v } }))} isEditable={isEditable} />
                            </div>
                          )}
                          {item.description && (
                            <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-xs text-gray-500 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
                          )}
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
                        {(item.startDate || item.endDate) && (
                          <div className="text-[10px] text-gray-400 whitespace-nowrap text-right pt-0.5">
                            <InlineEditor as="div" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                            {item.endDate && <><br /><InlineEditor as="div" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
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
