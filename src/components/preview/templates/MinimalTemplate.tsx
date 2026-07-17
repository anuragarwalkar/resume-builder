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

export function MinimalTemplate({ resume }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const skillCategories = [...new Set(skills.map((s) => s.category))];

  return (
    <div style={{ fontFamily }} className="px-12 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-light text-gray-900 tracking-tight">{p.name || 'Your Name'}</h1>
        {p.title && (
          <p className="text-sm mt-1 font-medium tracking-wide uppercase" style={{ color: themeColor }}>
            {p.title}
          </p>
        )}
        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-xs text-gray-400">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1.5 hover:text-gray-600">
              <Mail size={10} className="shrink-0" /> <span>{p.email}</span>
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1.5">
              <Phone size={10} className="shrink-0" /> <span>{p.phone}</span>
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1.5">
              <MapPin size={10} className="shrink-0" /> <span>{p.location}</span>
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1.5 hover:text-gray-600">
              <Globe size={10} className="shrink-0" /> <span>{p.website.replace(/^https?:\/\//, '')}</span>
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
      {resume.sectionOrder?.map((sectionId) => {
        switch (sectionId) {
          case 'summary':
            return p.summary ? (
              <section key="summary" className="mb-7">
                <div className="text-sm text-gray-500 leading-relaxed italic [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5" dangerouslySetInnerHTML={{ __html: p.summary }} />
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
                  {experience.map((exp) => (
                    <div key={exp.id} className="grid grid-cols-[1fr_auto] gap-x-6">
                      <div>
                        <div className="text-sm font-semibold text-gray-800">{exp.role}</div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                        </div>
                        {exp.description && (
                          <div className="text-xs text-gray-500 mt-1.5 leading-relaxed [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" dangerouslySetInnerHTML={{ __html: exp.description }} />
                        )}
                        {exp.highlights.filter(Boolean).length > 0 && (
                          <ul className="mt-2 flex flex-col gap-1">
                            {exp.highlights.filter(Boolean).map((h, i) => (
                              <li key={i} className="text-xs text-gray-500 flex gap-2">
                                <span className="shrink-0 mt-1.5 w-0.5 h-0.5 rounded-full bg-gray-400" />
                                {h}
                              </li>
                            ))}
                          </ul>
                        )}
                        {exp.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {exp.technologies.map((t) => (
                              <span key={t} className="text-[10px] text-gray-400">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-400 whitespace-nowrap text-right pt-0.5">
                        {formatDate(exp.startDate)}<br />
                        {exp.current ? 'Present' : formatDate(exp.endDate)}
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
                  {education.map((edu) => (
                    <div key={edu.id} className="grid grid-cols-[1fr_auto] gap-x-6">
                      <div>
                        <div className="text-sm font-semibold text-gray-800">{edu.institution}</div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {edu.degree}{edu.field ? ` · ${edu.field}` : ''}
                          {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                        </div>
                      </div>
                      <div className="text-[10px] text-gray-400 whitespace-nowrap text-right pt-0.5">
                        {formatDate(edu.startDate)}<br />
                        {formatDate(edu.endDate)}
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
                  {skillCategories.map((cat) => (
                    <div key={cat} className="flex gap-3 text-xs">
                      <span className="text-gray-400 w-24 shrink-0">{cat}</span>
                      {resume.skillsDisplayStyle === 'pills' ? (
                        <div className="flex flex-wrap gap-1">
                          {skills.filter((s) => s.category === cat).map((s) => (
                            <span key={s.id} className="px-1.5 py-0.5 rounded border border-gray-200 text-[10px] text-gray-500">{s.name}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-600">
                          {skills.filter((s) => s.category === cat).map((s) => s.name).join(resume.skillsDisplayStyle === 'dots' ? ' · ' : ', ')}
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
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">{proj.name}</span>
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
                        <div className="text-xs text-gray-500 mt-0.5 leading-relaxed [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" dangerouslySetInnerHTML={{ __html: proj.description }} />
                      )}
                      {proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {proj.technologies.map((t) => (
                            <span key={t} className="text-[10px] text-gray-400">{t}</span>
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
                  {certifications.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-medium text-gray-700">{c.name}</span>
                        {c.issuer && <span className="text-gray-400 ml-2">· {c.issuer}</span>}
                      </div>
                      <span className="text-gray-400 text-[10px]">{formatDate(c.date)}</span>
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
