import { Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { GithubIcon, LinkedinIcon } from '../../shared/SocialIcons';
import { InlineEditor } from '../InlineEditor';
import { setPersonal, updateExperience, updateEducation, updateProject, updateCertification, updateSkill, updateCustomItem, updateCustomSection } from '../../../store/resumeSlice';
import { useResolvedLayout } from '../../../hooks/useResolvedLayout';
import type { ResumeData } from '../../../types/resume';
import { hexToRgba } from '../../../utils/color';
import { formatDate } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  isEditable?: boolean;
}

function SectionTitle({ title, color, isSidebar }: { title: string; color: string; isSidebar?: boolean }) {
  if (isSidebar) {
    return (
      <div className="mb-2 pb-1 border-b border-white/20">
        <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-white/90">{title}</h3>
      </div>
    );
  }
  return (
    <div className="mb-2.5 pb-1 border-b-2" style={{ borderColor: hexToRgba(color, 0.3) }}>
      <h3 className="text-xs font-black uppercase tracking-wider text-gray-800" style={{ color }}>{title}</h3>
    </div>
  );
}

function SidebarHeader({ resume, isEditable }: Props) {
  const { personal: p } = resume;
  const dispatch = useDispatch();
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));

  return (
    <div className="mb-6">
      <InlineEditor as="h1" value={p.name} onChange={v => setP('name', v)} isEditable={isEditable} placeholder="Your Name" className="text-2xl font-black text-white leading-tight" />
      {p.title && (
        <InlineEditor as="p" value={p.title} onChange={v => setP('title', v)} isEditable={isEditable} placeholder="Professional Title" className="text-xs font-semibold text-white/80 mt-1 block" />
      )}
      <div className="flex flex-col gap-1.5 mt-4 text-[11px] text-white/85 font-medium">
        {p.email && (
          <a href={`mailto:${p.email}`} className="flex items-center gap-2 hover:text-white truncate">
            <Mail size={12} className="shrink-0 text-white/60" />
            <InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} />
          </a>
        )}
        {p.phone && (
          <span className="flex items-center gap-2 truncate">
            <Phone size={12} className="shrink-0 text-white/60" />
            <InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} />
          </span>
        )}
        {p.location && (
          <span className="flex items-center gap-2 truncate">
            <MapPin size={12} className="shrink-0 text-white/60" />
            <InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} />
          </span>
        )}
        {p.website && (
          <a href={p.website} className="flex items-center gap-2 hover:text-white truncate">
            <Globe size={12} className="shrink-0 text-white/60" />
            <InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} />
          </a>
        )}
        {p.linkedin && (
          <a href={p.linkedin} className="flex items-center gap-2 hover:text-white truncate">
            <LinkedinIcon style={{ width: 12, height: 12 }} className="shrink-0 text-white/60" />
            <span>LinkedIn</span>
          </a>
        )}
        {p.github && (
          <a href={p.github} className="flex items-center gap-2 hover:text-white truncate">
            <GithubIcon style={{ width: 12, height: 12 }} className="shrink-0 text-white/60" />
            <span>GitHub</span>
          </a>
        )}
      </div>
    </div>
  );
}

export function CompactTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);
  const skillCategories = [...new Set(skills.map(s => s.category))];

  return (
    <div style={{ fontFamily: fontFamily || 'Inter' }} className="flex min-h-[600px] w-full bg-white text-gray-900">
      {resolvedLayout.columns.map((col, colIdx) => {
        const isSidebar = colIdx === 0;
        
        return (
          <div 
            key={colIdx} 
            className={isSidebar ? "w-[35%] p-6 text-white shrink-0" : `w-[65%] p-7 flex-1 min-w-0 ${resume.showQrCode !== false && resume.publicLink ? 'pb-24' : ''}`}
            style={isSidebar ? { background: themeColor } : undefined}
          >
            {isSidebar && <SidebarHeader resume={resume} isEditable={isEditable} />}
            
            {col.sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
              switch (sectionId) {
                case 'summary':
                  return p.summary ? (
                    <div key="summary" className="mb-5">
                      <SectionTitle title="Professional Summary" color={themeColor} isSidebar={isSidebar} />
                      <InlineEditor
                        as="div"
                        rich
                        value={p.summary}
                        onChange={v => dispatch(setPersonal({ summary: v }))}
                        isEditable={isEditable}
                        className={`text-[11px] leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 ${isSidebar ? 'text-white/90' : 'font-normal text-gray-700'}`}
                      />
                    </div>
                  ) : null;

                case 'experience':
                  return experience.length > 0 ? (
                    <div key="experience" className="mb-5">
                      <SectionTitle title="Work Experience" color={themeColor} isSidebar={isSidebar} />
                      <div className="flex flex-col gap-4">
                        {experience.map((exp, idx) => (
                          <div key={exp.id || idx}>
                            <div className="flex justify-between items-baseline gap-2">
                              <div>
                                <InlineEditor as="span" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} className={`text-xs font-bold ${isSidebar ? 'text-white' : 'text-gray-900'}`} />
                                <span className={`mx-1 ${isSidebar ? 'text-white/60' : 'text-gray-400'}`}>|</span>
                                <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} style={!isSidebar ? { color: themeColor } : undefined} className={`text-xs font-bold ${isSidebar ? 'text-white/90' : ''}`} />
                              </div>
                              <div className={`text-[10px] font-semibold shrink-0 whitespace-nowrap ${isSidebar ? 'text-white/60' : 'text-gray-500'}`}>
                                <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
                              </div>
                            </div>
                            {exp.description && (
                              <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className={`text-[11px] mt-1 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 ${isSidebar ? 'text-white/80' : 'text-gray-600'}`} />
                            )}
                            {exp.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {exp.technologies.map((t, i) => (
                                  <span key={i} className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${isSidebar ? 'bg-white/15 text-white' : 'bg-gray-100 border border-gray-200 text-gray-600'}`}>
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
                    </div>
                  ) : null;

                case 'projects':
                  return projects.length > 0 ? (
                    <div key="projects" className="mb-5">
                      <SectionTitle title="Projects" color={themeColor} isSidebar={isSidebar} />
                      <div className="flex flex-col gap-3">
                        {projects.map((proj, idx) => (
                          <div key={proj.id || idx}>
                            <div className="flex items-center gap-2">
                              <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className={`text-xs font-bold ${isSidebar ? 'text-white' : 'text-gray-900'}`} />
                              {proj.liveUrl && <a href={proj.liveUrl} className={`hover:text-gray-600 ${isSidebar ? 'text-white/60 hover:text-white' : 'text-gray-400'}`}><ExternalLink size={10} /></a>}
                              {proj.githubUrl && <a href={proj.githubUrl} className={`hover:text-gray-600 ${isSidebar ? 'text-white/60 hover:text-white' : 'text-gray-400'}`}><GithubIcon style={{ width: 10, height: 10 }} /></a>}
                            </div>
                            <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className={`text-[11px] mt-0.5 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 ${isSidebar ? 'text-white/80' : 'text-gray-600'}`} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null;

                case 'education':
                  return education.length > 0 ? (
                    <div key="education" className="mb-5">
                      <SectionTitle title="Education" color={themeColor} isSidebar={isSidebar} />
                      <div className="flex flex-col gap-3">
                        {education.map((edu, idx) => (
                          <div key={edu.id || idx}>
                            <InlineEditor as="div" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} className={`text-xs font-bold leading-snug block ${isSidebar ? 'text-white' : 'text-gray-900'}`} />
                            <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className={`text-[11px] font-medium mt-0.5 block ${isSidebar ? 'text-white/80' : 'text-gray-600'}`} />
                            <div className={`text-[10px] mt-0.5 ${isSidebar ? 'text-white/60' : 'text-gray-500'}`}>
                              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
                            </div>
                            {edu.gpa && <div className={`text-[10px] mt-0.5 ${isSidebar ? 'text-white/70' : 'text-gray-500'}`}>GPA: <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} /></div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null;

                case 'skills':
                  return skills.length > 0 ? (
                    <div key="skills" className="mb-5">
                      <SectionTitle title="Skills & Tools" color={themeColor} isSidebar={isSidebar} />
                      <div className="flex flex-col gap-3">
                        {skillCategories.map((cat, idx) => {
                          const catSkills = skills.filter(s => s.category === cat);
                          return (
                            <div key={cat || idx}>
                              <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isSidebar ? 'text-white/70' : 'text-gray-500'}`}>{cat}</div>
                              {resume.skillsDisplayStyle === 'pills' || !resume.skillsDisplayStyle ? (
                                <div className="flex flex-wrap gap-1">
                                  {catSkills.map((s, i) => (
                                    <span key={s.id || i} className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${isSidebar ? 'bg-white/15 text-white' : 'bg-gray-100 border border-gray-200 text-gray-600'}`}>
                                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div className={`text-[11px] leading-tight ${isSidebar ? 'text-white/90' : 'text-gray-800'}`}>
                                  {catSkills.map((s, i, arr) => (
                                    <span key={s.id || i}>
                                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                                      {i < arr.length - 1 ? (resume.skillsDisplayStyle === 'dots' ? ' · ' : ', ') : ''}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null;

                case 'certifications':
                  return certifications.length > 0 ? (
                    <div key="certifications" className="mb-5">
                      <SectionTitle title="Certifications" color={themeColor} isSidebar={isSidebar} />
                      <div className="flex flex-col gap-2">
                        {certifications.map((c, idx) => (
                          <div key={c.id || idx}>
                            <InlineEditor as="div" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className={`text-xs font-bold leading-snug block ${isSidebar ? 'text-white' : 'text-gray-900'}`} />
                            {c.issuer && <InlineEditor as="div" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} className={`text-[10px] block ${isSidebar ? 'text-white/70' : 'text-gray-500 mt-0.5'}`} />}
                            {c.date && <InlineEditor as="div" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} className={`text-[10px] ${isSidebar ? 'text-white/50' : 'text-gray-400 mt-0.5'}`} />}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null;

                default: {
                  const customSection = resume.customSections?.find(s => s.id === sectionId);
                  if (!customSection || customSection.items.length === 0) return null;

                  return (
                    <div className="mb-5" key={customSection.id}>
                      {isSidebar ? (
                        <div className="mb-2 pb-1 border-b border-white/20">
                          <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-white/90">
                            <InlineEditor as="span" value={customSection.name} onChange={v => dispatch(updateCustomSection({ ...customSection, name: v }))} isEditable={isEditable} />
                          </h3>
                        </div>
                      ) : (
                        <div className="mb-2.5 pb-1 border-b-2" style={{ borderColor: hexToRgba(themeColor, 0.3) }}>
                          <h3 className="text-xs font-black uppercase tracking-wider text-gray-800" style={{ color: themeColor }}>
                            <InlineEditor as="span" value={customSection.name} onChange={v => dispatch(updateCustomSection({ ...customSection, name: v }))} isEditable={isEditable} />
                          </h3>
                        </div>
                      )}
                      
                      <div className="flex flex-col gap-3">
                        {customSection.items.map((item, idx) => (
                          <div key={item.id || idx}>
                            <div className="flex justify-between items-baseline gap-2">
                              <div>
                                {item.title && <InlineEditor as="span" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, title: v } }))} isEditable={isEditable} className={`text-xs font-bold ${isSidebar ? 'text-white' : 'text-gray-900'}`} />}
                                {item.subtitle && <span className={`mx-1.5 font-semibold text-[11px] ${isSidebar ? 'text-white/80' : 'text-gray-500'}`}>{item.subtitle}</span>}
                              </div>
                              {(item.startDate || item.endDate) && (
                                <div className={`text-[10px] font-semibold shrink-0 whitespace-nowrap ${isSidebar ? 'text-white/60' : 'text-gray-500'}`}>
                                  <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                                  {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                                </div>
                              )}
                            </div>
                            {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: customSection.id, item: { ...item, description: v } }))} isEditable={isEditable} className={`text-[11px] mt-0.5 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 ${isSidebar ? 'text-white/80' : 'text-gray-600'}`} />}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
              }
            })}
          </div>
        );
      })}
    </div>
  );
}
