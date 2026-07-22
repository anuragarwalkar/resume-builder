import { useRef } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  ExternalLink,
  Calendar,
  Award,
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  Star,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../shared/SocialIcons';
import type { ResumeData } from '../../types/resume';

interface Props {
  resume: ResumeData;
}

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!month) return dateStr;
  const d = new Date(Number(year), Number(month) - 1);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function PortfolioView({ resume }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, customSections, themeColor, fontFamily } = resume;
  const contactRef = useRef<HTMLElement>(null);

  const skillCategories = [...new Set(skills.map((s) => s.category))];
  const featuredProjects = projects.filter((proj) => proj.featured);
  const otherProjects = projects.filter((proj) => !proj.featured);

  const scrollTo = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const bgLight = `${themeColor}15`;
  const bgMed = `${themeColor}25`;

  return (
    <div style={{ fontFamily }} className="min-h-screen bg-[#080810] text-slate-100 overflow-x-hidden">

      {/* ── HERO ── */}
      <section
        className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden py-20"
        style={{
          background: `radial-gradient(ellipse 120% 80% at 50% -10%, ${themeColor}35 0%, transparent 70%), #080810`,
        }}
      >
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `linear-gradient(${themeColor} 1px, transparent 1px), linear-gradient(90deg, ${themeColor} 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        {/* Glow blobs */}
        <div
          className="absolute top-20 right-20 w-72 h-72 rounded-full blur-3xl opacity-20"
          style={{ background: themeColor }}
        />
        <div
          className="absolute bottom-32 left-16 w-48 h-48 rounded-full blur-3xl opacity-10"
          style={{ background: themeColor }}
        />

        <div className="relative z-10 text-center px-4 md:px-6 w-full max-w-4xl mx-auto">
          {p.avatar && (
            <img
              src={p.avatar}
              alt={p.name}
              className="w-20 h-20 md:w-24 md:h-24 rounded-full mx-auto mb-6 border-2 object-cover"
              style={{ borderColor: `${themeColor}60` }}
            />
          )}

          {!p.avatar && (
            <div
              className="w-16 h-16 md:w-20 md:h-20 rounded-full mx-auto mb-6 flex items-center justify-center text-xl md:text-2xl font-bold text-white"
              style={{ background: `linear-gradient(135deg, ${themeColor}, ${themeColor}99)` }}
            >
              {p.name ? p.name.split(' ').map((n) => n[0]).join('').slice(0, 2) : 'ME'}
            </div>
          )}

          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] md:text-xs font-semibold mb-6 border"
            style={{ background: bgLight, borderColor: `${themeColor}40`, color: themeColor }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: themeColor }} />
            Open to opportunities
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-4 break-words">
            {p.name || 'Your Name'}
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl font-medium mb-6 break-words" style={{ color: `${themeColor}cc` }}>
            {p.title || 'Software Engineer'}
          </p>
          {p.summary && (
            <div className="w-full max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-slate-400 leading-relaxed mb-10 [&>p:not(:last-child)]:mb-4 [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6 text-left break-words whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: p.summary }} />
          )}

          <div className="flex flex-wrap gap-2.5 sm:gap-3 justify-center mb-10">
            {p.email && (
              <a
                href={`mailto:${p.email}`}
                className="flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium text-white transition-all hover:scale-105"
                style={{ background: themeColor, boxShadow: `0 4px 20px ${themeColor}50` }}
              >
                <Mail size={15} /> <span className="hidden sm:inline">{p.email}</span><span className="sm:hidden">Email</span>
              </a>
            )}
            {p.github && (
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all hover:scale-105 border border-slate-700 hover:border-slate-500 bg-white/5"
              >
                <GithubIcon style={{ width: 15, height: 15 }} /> GitHub
              </a>
            )}
            {p.linkedin && (
              <a
                href={p.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all hover:scale-105 border border-slate-700 hover:border-slate-500 bg-white/5"
              >
                <LinkedinIcon style={{ width: 15, height: 15 }} /> LinkedIn
              </a>
            )}
            {p.website && (
              <a
                href={p.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all hover:scale-105 border border-slate-700 hover:border-slate-500 bg-white/5"
              >
                <Globe size={15} /> Website
              </a>
            )}
          </div>

          <button
            onClick={() => scrollTo(contactRef)}
            className="text-slate-500 hover:text-slate-300 text-sm flex flex-col items-center gap-2 mx-auto transition-colors mt-auto"
          >
            Scroll to explore
            <div className="w-5 h-8 border border-slate-700 rounded-full flex items-start justify-center pt-1.5">
              <div className="w-1 h-2 rounded-full bg-slate-500 animate-bounce" />
            </div>
          </button>
        </div>
      </section>

      {/* ── EXPERIENCE ── */}
      {experience.length > 0 && (
        <section className="py-16 md:py-24 px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <div className="p-2 rounded-xl" style={{ background: bgLight }}>
              <Briefcase size={20} style={{ color: themeColor }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Experience</h2>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div
              className="absolute left-4 md:left-6 top-0 bottom-0 w-px -translate-x-1/2"
              style={{ background: `linear-gradient(to bottom, ${themeColor}60, transparent)` }}
            />

            <div className="flex flex-col gap-8 md:gap-10">
              {experience.map((exp) => (
                <div key={exp.id} className="relative pl-10 md:pl-16">
                  {/* Dot */}
                  <div
                    className="absolute left-4 md:left-6 top-1.5 w-4 h-4 rounded-full border-2 bg-[#080810] -translate-x-1/2"
                    style={{ borderColor: themeColor, boxShadow: `0 0 12px ${themeColor}60` }}
                  />

                  <div className="group bg-white/3 hover:bg-white/5 border border-white/8 hover:border-white/15 rounded-2xl p-5 md:p-6 transition-all duration-300">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="w-full sm:w-auto flex-1">
                        <h3 className="text-base md:text-lg font-bold text-white break-words">{exp.role}</h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-sm font-semibold" style={{ color: themeColor }}>
                            {exp.company}
                          </span>
                          {exp.location && (
                            <>
                              <span className="text-slate-600 hidden sm:inline">·</span>
                              <span className="text-xs md:text-sm text-slate-400 flex items-center gap-1 w-full sm:w-auto mt-1 sm:mt-0">
                                <MapPin size={12} /> {exp.location}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] md:text-xs font-medium shrink-0 mt-2 sm:mt-0 w-max"
                        style={{ background: bgLight, color: themeColor }}
                      >
                        <Calendar size={11} />
                        {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </div>
                    </div>

                    {exp.description && (
                      <div className="text-xs md:text-sm text-slate-400 leading-relaxed mt-4 [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5 break-words whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: exp.description }} />
                    )}



                    {exp.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 md:gap-2 mt-5">
                        {exp.technologies.map((t) => (
                          <span
                            key={t}
                            className="px-2 md:px-2.5 py-0.5 md:py-1 rounded-lg text-[10px] md:text-xs font-medium"
                            style={{ background: bgMed, color: themeColor }}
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
          </div>
        </section>
      )}

      {/* ── SKILLS ── */}
      {skills.length > 0 && (
        <section className="py-16 md:py-24 px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <div className="p-2 rounded-xl" style={{ background: bgLight }}>
              <Code2 size={20} style={{ color: themeColor }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Skills</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {skillCategories.map((cat) => (
              <div
                key={cat}
                className="bg-white/3 border border-white/8 rounded-2xl p-4 md:p-5"
              >
                <div className="text-[10px] md:text-xs font-bold uppercase tracking-widest mb-4" style={{ color: themeColor }}>
                  {cat}
                </div>
                <div className="flex flex-col gap-3">
                  {skills
                    .filter((s) => s.category === cat)
                    .map((s) => (
                      <div key={s.id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs md:text-sm text-slate-200 font-medium truncate pr-2">{s.name}</span>
                          <span className="text-[10px] md:text-xs text-slate-500 shrink-0">{s.level * 20}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${s.level * 20}%`,
                              background: `linear-gradient(90deg, ${themeColor}, ${themeColor}88)`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── PROJECTS ── */}
      {projects.length > 0 && (
        <section className="py-16 md:py-24 px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <div className="p-2 rounded-xl" style={{ background: bgLight }}>
              <FolderGit2 size={20} style={{ color: themeColor }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Projects</h2>
          </div>

          {featuredProjects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
              {featuredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="relative group bg-white/3 hover:bg-white/5 border border-white/8 hover:border-white/15 rounded-2xl p-5 md:p-6 transition-all duration-300 hover:-translate-y-1"
                >
                  <div
                    className="absolute top-4 right-4 flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] md:text-[10px] font-semibold"
                    style={{ background: '#f59e0b20', color: '#f59e0b' }}
                  >
                    <Star size={10} className="fill-current" /> Featured
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-white mb-2 pr-20 break-words">{proj.name}</h3>
                  <div className="text-xs md:text-sm text-slate-400 leading-relaxed mb-4 [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5 break-words whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: proj.description }} />

                  <div className="flex flex-wrap gap-1.5 md:gap-2 mb-4">
                    {proj.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 md:px-2 md:py-0.5 rounded-md text-[10px] md:text-xs font-medium"
                        style={{ background: bgMed, color: themeColor }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-[10px] md:text-xs font-medium text-white px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-lg transition-all"
                        style={{ background: themeColor }}
                      >
                        <ExternalLink size={12} /> Live Demo
                      </a>
                    )}
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-[10px] md:text-xs font-medium text-slate-300 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-lg border border-white/10 hover:border-white/20 transition-all"
                      >
                        <GithubIcon style={{ width: 12, height: 12 }} /> Source
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {otherProjects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="group bg-white/3 hover:bg-white/5 border border-white/8 hover:border-white/15 rounded-xl p-4 md:p-5 transition-all duration-300"
                >
                  <h3 className="text-sm font-bold text-white mb-1.5 break-words">{proj.name}</h3>
                  <div className="text-[11px] md:text-xs text-slate-500 leading-relaxed mb-3 line-clamp-3 [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 break-words" dangerouslySetInnerHTML={{ __html: proj.description }} />
                  <div className="flex flex-wrap gap-1 md:gap-1.5 mb-3">
                    {proj.technologies.slice(0, 4).map((t) => (
                      <span key={t} className="px-1.5 py-0.5 rounded text-[9px] md:text-[10px]" style={{ background: bgLight, color: themeColor }}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {proj.liveUrl && (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-white transition-colors">
                        <ExternalLink size={13} />
                      </a>
                    )}
                    {proj.githubUrl && (
                      <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-white transition-colors">
                        <GithubIcon style={{ width: 13, height: 13 }} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── EDUCATION ── */}
      {education.length > 0 && (
        <section className="py-16 md:py-24 px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <div className="p-2 rounded-xl" style={{ background: bgLight }}>
              <GraduationCap size={20} style={{ color: themeColor }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Education</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="bg-white/3 border border-white/8 rounded-2xl p-5 md:p-6"
              >
                <div className="text-lg md:text-xl font-bold text-white mb-1 break-words">{edu.institution}</div>
                <div className="text-xs md:text-sm font-semibold mb-1" style={{ color: themeColor }}>
                  {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                </div>
                <div className="text-[11px] md:text-xs text-slate-500 flex flex-wrap items-center gap-1 mb-3">
                  <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(edu.startDate)} – {formatDate(edu.endDate)}</span>
                  {edu.gpa && <span className="hidden sm:inline">· GPA: {edu.gpa}</span>}
                  {edu.gpa && <span className="sm:hidden w-full mt-1">GPA: {edu.gpa}</span>}
                </div>
                {edu.description && (
                  <div className="text-[11px] md:text-xs text-slate-400 leading-relaxed mt-2 [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 break-words whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: edu.description }} />
                )}

              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── CERTIFICATIONS ── */}
      {certifications.length > 0 && (
        <section className="py-16 md:py-24 px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <div className="p-2 rounded-xl" style={{ background: bgLight }}>
              <Award size={20} style={{ color: themeColor }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Certifications</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {certifications.map((c) => (
              <div
                key={c.id}
                className="bg-white/3 border border-white/8 rounded-xl p-4 flex flex-col gap-1"
              >
                <div className="text-xs md:text-sm font-semibold text-white leading-snug break-words">{c.name}</div>
                <div className="text-[11px] md:text-xs font-medium" style={{ color: themeColor }}>{c.issuer}</div>
                <div className="text-[10px] md:text-xs text-slate-500">{formatDate(c.date)}</div>
                {c.credentialUrl && (
                  <a
                    href={c.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] md:text-xs flex items-center gap-1 mt-1 hover:underline w-max"
                    style={{ color: themeColor }}
                  >
                    <ExternalLink size={10} /> Verify
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── CUSTOM SECTIONS ── */}
      {customSections?.map((section) => section.items.length > 0 && (
        <section key={section.id} className="py-16 md:py-24 px-4 md:px-6 max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-10 md:mb-14">
            <div className="p-2 rounded-xl" style={{ background: bgLight }}>
              <div className="w-5 h-5 rounded" style={{ background: themeColor, opacity: 0.8 }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">{section.name}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {section.items.map((item) => (
              <div
                key={item.id}
                className="bg-white/3 border border-white/8 rounded-2xl p-5 md:p-6"
              >
                {item.title && (
                  <div className="text-lg md:text-xl font-bold text-white mb-1 break-words">{item.title}</div>
                )}
                {item.subtitle && (
                  <div className="text-xs md:text-sm font-semibold mb-1" style={{ color: themeColor }}>
                    {item.subtitle}
                  </div>
                )}
                {(item.startDate || item.endDate) && (
                  <div className="text-[11px] md:text-xs text-slate-500 flex flex-wrap items-center gap-1 mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar size={11} /> {formatDate(item.startDate)} {item.endDate ? `– ${formatDate(item.endDate)}` : ''}
                    </span>
                  </div>
                )}
                {item.description && (
                  <div className="text-[11px] md:text-xs text-slate-400 leading-relaxed mt-2 [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4 break-words whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: item.description }} />
                )}
                {item.pills && item.pills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {item.pills.map((pill, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-full text-xs font-medium border bg-white/5 shadow-sm transition-colors hover:bg-white/10"
                        style={{ borderColor: `${themeColor}40`, color: themeColor }}
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* ── CONTACT FOOTER ── */}
      <section
        ref={contactRef}
        className="py-16 md:py-24 px-4 md:px-6"
        style={{ background: `radial-gradient(ellipse 100% 100% at 50% 100%, ${themeColor}20 0%, transparent 70%)` }}
      >
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 md:mb-4">Get in Touch</h2>
          <p className="text-sm md:text-base text-slate-400 mb-8 px-2 md:px-0">
            I'm always open to discussing new opportunities, interesting projects, or just a friendly chat.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center max-w-[280px] sm:max-w-none mx-auto">
            {p.email && (
              <a
                href={`mailto:${p.email}`}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-105"
                style={{ background: themeColor, boxShadow: `0 4px 20px ${themeColor}40` }}
              >
                <Mail size={15} /> Email Me
              </a>
            )}
            {p.phone && (
              <a
                href={`tel:${p.phone}`}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium border border-white/10 hover:border-white/20 bg-white/5 transition-all"
              >
                <Phone size={15} /> {p.phone}
              </a>
            )}
          </div>
          {p.location && (
            <div className="flex items-center justify-center gap-1.5 text-xs md:text-sm text-slate-500 mt-6 md:mt-8">
              <MapPin size={14} shrink-0 /> <span className="break-words">{p.location}</span>
            </div>
          )}
        </div>
      </section>

      {/* Footer bar */}
      <div className="border-t border-white/5 py-4 md:py-6 text-center text-[10px] md:text-xs text-slate-600 px-4">
        Crafted with ❤️ in India • By <a href="https://github.com/anuragarwalkar" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Anurag Arwalkar</a>
      </div>
    </div>
  );
}
