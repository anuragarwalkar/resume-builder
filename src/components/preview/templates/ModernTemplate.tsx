import { Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../../shared/SocialIcons';
import type { ResumeData } from '../../../types/resume';

interface Props {
  resume: ResumeData;
}

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  const d = new Date(Number(year), Number(month) - 1);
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

export function ModernTemplate({ resume }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const skillCategories = [...new Set(skills.map((s) => s.category))];

  return (
    <div style={{ fontFamily }}>
      {/* Header */}
      <div className="px-10 py-8" style={{ background: themeColor }}>
        <h1 className="text-3xl font-bold text-white tracking-tight">{p.name || 'Your Name'}</h1>
        <p className="text-base font-medium mt-1" style={{ color: 'rgba(255,255,255,0.85)' }}>
          {p.title || 'Professional Title'}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <Mail size={11} className="shrink-0" /> <span>{p.email}</span>
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <Phone size={11} className="shrink-0" /> <span>{p.phone}</span>
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <MapPin size={11} className="shrink-0" /> <span>{p.location}</span>
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.85)' }}>
              <Globe size={11} className="shrink-0" /> <span>{p.website.replace(/^https?:\/\//, '')}</span>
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
        {/* Right sidebar */}
        <div className="w-64 shrink-0 bg-gray-50 px-6 py-7 flex flex-col gap-6 order-last">
          {resume.sectionOrder.filter(id => ['skills', 'education', 'certifications'].includes(id)).map((sectionId) => {
            switch (sectionId) {
              case 'skills':
                return skills.length > 0 ? (
                  <section key="skills">
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: themeColor }}>
                      Skills
                    </h3>
                    {skillCategories.map((cat) => (
                      <div key={cat} className="mb-3">
                        <div className="text-xs font-semibold text-gray-500 uppercase mb-1.5">{cat}</div>
                        {(!resume.skillsDisplayStyle || resume.skillsDisplayStyle === 'dots') && (
                          <div className="flex flex-col gap-1.5">
                            {skills
                              .filter((s) => s.category === cat)
                              .map((s) => (
                                <div key={s.id}>
                                  <div className="text-xs text-gray-700 font-medium">{s.name}</div>
                                  <SkillDots level={s.level} color={themeColor} />
                                </div>
                              ))}
                          </div>
                        )}
                        {resume.skillsDisplayStyle === 'comma' && (
                          <div className="text-xs text-gray-700 leading-relaxed">
                            {skills
                              .filter((s) => s.category === cat)
                              .map((s) => s.name)
                              .join(', ')}
                          </div>
                        )}
                        {resume.skillsDisplayStyle === 'pills' && (
                          <div className="flex flex-wrap gap-1.5">
                            {skills
                              .filter((s) => s.category === cat)
                              .map((s) => (
                                <span
                                  key={s.id}
                                  className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                  style={{ background: `${themeColor}15`, color: themeColor }}
                                >
                                  {s.name}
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
                    {education.map((edu) => (
                      <div key={edu.id} className="mb-4">
                        <div className="text-sm font-semibold text-gray-800 leading-tight">{edu.institution}</div>
                        <div className="text-xs text-gray-600 mt-0.5">{edu.degree}</div>
                        {edu.field && <div className="text-xs text-gray-500">{edu.field}</div>}
                        <div className="text-xs text-gray-400 mt-0.5">
                          {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                        </div>
                        {edu.gpa && <div className="text-xs text-gray-500 mt-0.5">GPA: {edu.gpa}</div>}
                      </div>
                    ))}
                  </section>
                ) : null;
              
              case 'certifications':
                return certifications.length > 0 ? (
                  <section key="certifications">
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: themeColor }}>
                      Certifications
                    </h3>
                    {certifications.map((c) => (
                      <div key={c.id} className="mb-3">
                        <div className="text-xs font-semibold text-gray-700 leading-tight">{c.name}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{c.issuer}</div>
                        <div className="text-xs text-gray-400">{formatDate(c.date)}</div>
                      </div>
                    ))}
                  </section>
                ) : null;
              
              default:
                return null;
            }
          })}
        </div>

        {/* Left column — main content */}
        <div className="flex-1 min-w-0 overflow-hidden px-8 py-7 flex flex-col gap-6">
          {resume.sectionOrder.filter(id => ['summary', 'experience', 'projects'].includes(id)).map((sectionId) => {
            switch (sectionId) {
              case 'summary':
                return p.summary ? (
                  <section key="summary">
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>
                      Summary
                    </h3>
                    <div className="w-8 h-0.5 mb-3" style={{ background: themeColor }} />
                    <div className="text-sm text-gray-600 leading-relaxed [overflow-wrap:anywhere] [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5" dangerouslySetInnerHTML={{ __html: p.summary }} />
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
                      {experience.map((exp) => (
                        <div key={exp.id} className="flex gap-4">
                          <div className="flex flex-col items-center w-[10px] shrink-0">
                            <div
                              className="w-[10px] h-[10px] rounded-full border-2 bg-white shrink-0 mt-1.5"
                              style={{ borderColor: themeColor }}
                            />
                            <div className="w-0.5 flex-1 mt-1" style={{ background: `${themeColor}40` }} />
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex justify-between gap-2 w-full">
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-bold text-gray-800 leading-tight">{exp.role}</div>
                                <div className="text-xs font-semibold mt-0.5" style={{ color: themeColor }}>
                                  {exp.company}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-xs text-gray-500 whitespace-nowrap">
                                  {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                                </div>
                                {exp.location && (
                                  <div className="text-xs text-gray-400 mt-0.5">{exp.location}</div>
                                )}
                              </div>
                            </div>
                            {exp.description && (
                              <div className="text-xs text-gray-600 mt-1.5 leading-relaxed [overflow-wrap:anywhere] [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" dangerouslySetInnerHTML={{ __html: exp.description }} />
                            )}
                            {exp.highlights.length > 0 && (
                              <ul className="mt-2 flex flex-col gap-1">
                                {exp.highlights.filter(Boolean).map((h, i) => (
                                  <li key={i} className="text-xs text-gray-600 flex gap-2">
                                    <span className="shrink-0 mt-1 w-1 h-1 rounded-full bg-gray-400" />
                                    <span className="[overflow-wrap:anywhere]">{h}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            {exp.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {exp.technologies.map((t) => (
                                  <span
                                    key={t}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                    style={{ background: `${themeColor}15`, color: themeColor }}
                                  >
                                    {t}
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
              case 'projects':
                return projects.length > 0 ? (
                  <section key="projects">
                    <h3 className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: themeColor }}>
                      Projects
                    </h3>
                    <div className="w-8 h-0.5 mb-4" style={{ background: themeColor }} />
                    <div className="flex flex-col gap-4">
                      {projects.map((proj) => (
                        <div key={proj.id}>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-800">{proj.name}</span>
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
                          <div className="text-xs text-gray-600 mt-0.5 leading-relaxed [overflow-wrap:anywhere] [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" dangerouslySetInnerHTML={{ __html: proj.description }} />
                          {proj.highlights.filter(Boolean).length > 0 && (
                            <ul className="mt-1.5 flex flex-col gap-1">
                              {proj.highlights.filter(Boolean).map((h, i) => (
                                <li key={i} className="text-xs text-gray-600 flex gap-2">
                                  <span className="shrink-0 mt-1 w-1 h-1 rounded-full bg-gray-400" />
                                  <span className="[overflow-wrap:anywhere]">{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {proj.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {proj.technologies.map((t) => (
                                <span
                                  key={t}
                                  className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                                  style={{ background: `${themeColor}15`, color: themeColor }}
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null;
              default:
                return null;
            }
          })}
        </div>
      </div>
    </div>
  );
}
