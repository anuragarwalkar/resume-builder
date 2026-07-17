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

function SectionHeading({ title, color }: { title: string; color: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-sm font-bold uppercase tracking-widest text-gray-700">{title}</h3>
      <div className="mt-1 h-0.5" style={{ background: color }} />
    </div>
  );
}

export function ClassicTemplate({ resume }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const skillCategories = [...new Set(skills.map((s) => s.category))];

  return (
    <div style={{ fontFamily }} className="px-10 py-8">
      {/* Header */}
      <div className="text-center mb-6 pb-5 border-b-2" style={{ borderColor: themeColor }}>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{p.name || 'Your Name'}</h1>
        {p.title && (
          <p className="text-base mt-1 font-medium" style={{ color: themeColor }}>
            {p.title}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-3">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <Mail size={11} className="shrink-0" /> <span>{p.email}</span>
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Phone size={11} className="shrink-0" /> <span>{p.phone}</span>
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <MapPin size={11} className="shrink-0" /> <span>{p.location}</span>
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
              <Globe size={11} className="shrink-0" /> <span>{p.website.replace(/^https?:\/\//, '')}</span>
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
      {resume.sectionOrder.map((sectionId) => {
        switch (sectionId) {
          case 'summary':
            return p.summary ? (
              <section key="summary" className="mb-5">
                <SectionHeading title="Summary" color={themeColor} />
                <div className="text-sm text-gray-600 leading-relaxed [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5" dangerouslySetInnerHTML={{ __html: p.summary }} />
              </section>
            ) : null;
          
          case 'skills':
            return skills.length > 0 ? (
              <section key="skills" className="mb-5">
                <SectionHeading title="Skills" color={themeColor} />
                <div className="flex flex-col gap-2">
                  {skillCategories.map((cat) => (
                    <div key={cat} className="flex gap-3 text-xs">
                      <span className="font-semibold text-gray-700 w-28 shrink-0">{cat}</span>
                      {resume.skillsDisplayStyle === 'pills' ? (
                        <div className="flex flex-wrap gap-1">
                          {skills.filter((s) => s.category === cat).map((s) => (
                            <span key={s.id} className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">{s.name}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-600">
                          {skills.filter((s) => s.category === cat).map((s) => s.name).join(resume.skillsDisplayStyle === 'comma' ? ', ' : ' · ')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          case 'experience':
            return experience.length > 0 ? (
              <section key="experience" className="mb-5">
                <SectionHeading title="Experience" color={themeColor} />
                <div className="flex flex-col gap-4">
                  {experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-sm font-bold text-gray-800">{exp.role}</div>
                          <div className="text-xs font-semibold mt-0.5" style={{ color: themeColor }}>
                            {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 whitespace-nowrap shrink-0">
                          {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                        </div>
                      </div>
                      {exp.description && (
                        <div className="text-xs text-gray-600 mt-1 leading-relaxed [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" dangerouslySetInnerHTML={{ __html: exp.description }} />
                      )}
                      {exp.highlights.filter(Boolean).length > 0 && (
                        <ul className="mt-1.5 flex flex-col gap-1">
                          {exp.highlights.filter(Boolean).map((h, i) => (
                            <li key={i} className="text-xs text-gray-600 flex gap-2">
                              <span className="shrink-0 mt-1.5 w-1 h-1 rounded-full" style={{ background: themeColor }} />
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                      {exp.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {exp.technologies.map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded text-[10px] font-medium border"
                              style={{ borderColor: `${themeColor}40`, color: themeColor }}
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

          case 'education':
            return education.length > 0 ? (
              <section key="education" className="mb-5">
                <SectionHeading title="Education" color={themeColor} />
                <div className="flex flex-col gap-3">
                  {education.map((edu) => (
                    <div key={edu.id} className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-bold text-gray-800">{edu.institution}</div>
                        <div className="text-xs text-gray-600 mt-0.5">
                          {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                        </div>
                        {edu.gpa && <div className="text-xs text-gray-500">GPA: {edu.gpa}</div>}
                        {edu.achievements.filter(Boolean).length > 0 && (
                          <ul className="mt-1">
                            {edu.achievements.filter(Boolean).map((a, i) => (
                              <li key={i} className="text-xs text-gray-600 flex gap-2">
                                <span className="shrink-0 mt-1.5 w-1 h-1 rounded-full" style={{ background: themeColor }} />
                                {a}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 whitespace-nowrap shrink-0">
                        {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null;

          case 'projects':
            return projects.length > 0 ? (
              <section key="projects" className="mb-5">
                <SectionHeading title="Projects" color={themeColor} />
                <div className="flex flex-col gap-3">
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
                      <div className="text-xs text-gray-600 mt-0.5 leading-relaxed [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" dangerouslySetInnerHTML={{ __html: proj.description }} />
                      {proj.highlights.filter(Boolean).length > 0 && (
                        <ul className="mt-1 flex flex-col gap-0.5">
                          {proj.highlights.filter(Boolean).map((h, i) => (
                            <li key={i} className="text-xs text-gray-600 flex gap-2">
                              <span className="shrink-0 mt-1.5 w-1 h-1 rounded-full" style={{ background: themeColor }} />
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                      {proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {proj.technologies.map((t) => (
                            <span key={t} className="px-1.5 py-0.5 rounded text-[10px] font-medium border" style={{ borderColor: `${themeColor}40`, color: themeColor }}>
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

          case 'certifications':
            return certifications.length > 0 ? (
              <section key="certifications">
                <SectionHeading title="Certifications" color={themeColor} />
                <div className="flex flex-col gap-2">
                  {certifications.map((c) => (
                    <div key={c.id} className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-gray-700">{c.name}</div>
                        <div className="text-xs text-gray-500">{c.issuer}</div>
                      </div>
                      <div className="text-xs text-gray-400 whitespace-nowrap shrink-0">{formatDate(c.date)}</div>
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
  );
}
