import { Mail, Phone, MapPin, Globe, ExternalLink } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { GithubIcon, LinkedinIcon } from '../../shared/SocialIcons';
import { InlineEditor } from '../InlineEditor';
import { setPersonal, updateExperience, updateEducation, updateProject, updateCertification, updateSkill, updateCustomItem } from '../../../store/resumeSlice';
import { useResolvedLayout } from '../../../hooks/useResolvedLayout';
import type { ResumeData, WorkExperience, Education, Skill, Project, Certification, CustomSection } from '../../../types/resume';
import { hexToRgba } from '../../../utils/color';
import { formatDate } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  isEditable?: boolean;
}

function SectionHeading({ title, color }: { title: string; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-[3px] h-4 shrink-0 rounded-sm" style={{ background: color }} />
      <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-gray-800">{title}</h3>
    </div>
  );
}

function ExecutiveHeader({ resume, isEditable }: Props) {
  const { personal: p, themeColor } = resume;
  const dispatch = useDispatch();
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));

  return (
    <div className="mb-6 pb-4 border-b" style={{ borderColor: hexToRgba(themeColor, 0.4) }}>
      <InlineEditor
        as="h1"
        value={p.name}
        onChange={v => setP('name', v)}
        isEditable={isEditable}
        placeholder="Your Name"
        className="text-4xl font-bold text-gray-900 tracking-tight"
      />
      {p.title && (
        <InlineEditor
          as="p"
          value={p.title}
          onChange={v => setP('title', v)}
          isEditable={isEditable}
          placeholder="Professional Title"
          className="text-sm font-semibold mt-1 uppercase tracking-wider block"
          style={{ color: themeColor }}
        />
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-gray-600 font-medium">
        {p.email && (
          <a href={`mailto:${p.email}`} className="flex items-center gap-1 hover:text-gray-900">
            <Mail size={11} className="shrink-0 text-gray-400" />
            <InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} />
          </a>
        )}
        {p.phone && (
          <span className="flex items-center gap-1">
            <Phone size={11} className="shrink-0 text-gray-400" />
            <InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} />
          </span>
        )}
        {p.location && (
          <span className="flex items-center gap-1">
            <MapPin size={11} className="shrink-0 text-gray-400" />
            <InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} />
          </span>
        )}
        {p.website && (
          <a href={p.website} className="flex items-center gap-1 hover:text-gray-900">
            <Globe size={11} className="shrink-0 text-gray-400" />
            <InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} />
          </a>
        )}
        {p.linkedin && (
          <a href={p.linkedin} className="flex items-center gap-1 hover:text-gray-900">
            <LinkedinIcon style={{ width: 11, height: 11 }} className="shrink-0 text-gray-400" />
            <span>LinkedIn</span>
          </a>
        )}
        {p.github && (
          <a href={p.github} className="flex items-center gap-1 hover:text-gray-900">
            <GithubIcon style={{ width: 11, height: 11 }} className="shrink-0 text-gray-400" />
            <span>GitHub</span>
          </a>
        )}
      </div>
    </div>
  );
}

function ExperienceSection({ items, themeColor, isEditable }: { items: WorkExperience[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <SectionHeading title="Professional Experience" color={themeColor} />
      <div className="flex flex-col gap-4">
        {items.map((exp, idx) => (
          <div key={exp.id || idx}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-bold text-gray-900 flex flex-wrap items-baseline gap-1.5">
                  <InlineEditor as="span" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} />
                  <span className="font-normal text-gray-400">at</span>
                  <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} style={{ color: themeColor }} className="font-semibold" />
                  {exp.location && (
                    <span className="text-xs text-gray-400 font-normal">
                      ({<InlineEditor as="span" value={exp.location} onChange={v => dispatch(updateExperience({ ...exp, location: v }))} isEditable={isEditable} />})
                    </span>
                  )}
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-600 whitespace-nowrap shrink-0">
                <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
              </div>
            </div>
            {exp.description && (
              <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-gray-700 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
            )}
            {exp.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {exp.technologies.map((t, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-medium border bg-gray-50 text-gray-700 border-gray-200">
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
  );
}

function SkillsSection({ skills, themeColor, isEditable, displayStyle }: { skills: Skill[]; themeColor: string; isEditable?: boolean; displayStyle?: string }) {
  const dispatch = useDispatch();
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <section className="mb-6">
      <SectionHeading title="Core Competencies & Skills" color={themeColor} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-6 text-xs">
        {categories.map((cat, idx) => {
          const catSkills = skills.filter(s => s.category === cat);
          return (
            <div key={cat || idx} className="flex gap-2">
              <span className="font-bold text-gray-900 shrink-0 min-w-[90px]">{cat}:</span>
              {displayStyle === 'pills' ? (
                <div className="flex flex-wrap gap-1">
                  {catSkills.map((s, i) => (
                    <span key={s.id || i} className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-800 text-[10px] font-medium">
                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-gray-700 leading-relaxed">
                  {catSkills.map((s, i, arr) => (
                    <span key={s.id || i}>
                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                      {i < arr.length - 1 ? (displayStyle === 'dots' ? ' · ' : ', ') : ''}
                    </span>
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EducationSection({ items, themeColor, isEditable }: { items: Education[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <SectionHeading title="Education" color={themeColor} />
      <div className="flex flex-col gap-3">
        {items.map((edu, idx) => (
          <div key={edu.id || idx} className="flex items-start justify-between gap-4">
            <div>
              <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-900" />
              <div className="text-xs text-gray-700 font-medium mt-0.5">
                <InlineEditor as="span" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} />
                {edu.field ? <span> in <InlineEditor as="span" value={edu.field} onChange={v => dispatch(updateEducation({ ...edu, field: v }))} isEditable={isEditable} /></span> : ''}
                {edu.gpa ? <span className="text-gray-500"> · GPA <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} /></span> : ''}
              </div>
              {edu.description && (
                <InlineEditor as="div" rich value={edu.description} onChange={v => dispatch(updateEducation({ ...edu, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1 leading-relaxed [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
              )}
            </div>
            <div className="text-xs font-semibold text-gray-600 whitespace-nowrap shrink-0">
              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectsSection({ items, themeColor, isEditable }: { items: Project[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <SectionHeading title="Key Projects & Achievements" color={themeColor} />
      <div className="flex flex-col gap-4">
        {items.map((proj, idx) => (
          <div key={proj.id || idx}>
            <div className="flex items-center gap-2">
              <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-900" />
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
            <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="text-xs text-gray-700 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
            {proj.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {proj.technologies.map((t, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-medium border bg-gray-50 text-gray-700 border-gray-200">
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
  );
}

function CertificationsSection({ items, themeColor, isEditable }: { items: Certification[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <SectionHeading title="Certifications & Professional Credentials" color={themeColor} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((c, idx) => (
          <div key={c.id || idx} className="flex justify-between items-start border-l-2 pl-3 py-0.5 border-gray-200">
            <div>
              <InlineEditor as="div" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="text-xs font-bold text-gray-900" />
              {c.issuer && <InlineEditor as="div" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-0.5" />}
            </div>
            {c.date && <InlineEditor as="div" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} className="text-xs text-gray-500 font-medium whitespace-nowrap shrink-0" />}
          </div>
        ))}
      </div>
    </section>
  );
}

function CustomSectionRenderer({ section, themeColor, isEditable }: { section?: CustomSection; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (!section || section.items.length === 0) return null;

  return (
    <section className="mb-6" key={section.id}>
      <SectionHeading title={section.name} color={themeColor} />
      <div className="flex flex-col gap-4">
        {section.items.map((item, idx) => (
          <div key={item.id || idx}>
            <div className="flex items-start justify-between gap-4">
              <div>
                {item.title && <InlineEditor as="div" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, title: v } }))} isEditable={isEditable} className="text-sm font-bold text-gray-900" />}
                {item.subtitle && (
                  <InlineEditor as="div" value={item.subtitle} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, subtitle: v } }))} isEditable={isEditable} className="text-xs font-semibold mt-0.5 text-gray-700" />
                )}
              </div>
              {(item.startDate || item.endDate) && (
                <div className="text-xs font-semibold text-gray-600 whitespace-nowrap shrink-0">
                  <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                  {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                </div>
              )}
            </div>
            {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-xs text-gray-700 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />}
            {item.pills && item.pills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {item.pills.map((pill, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-medium border bg-gray-50 text-gray-700 border-gray-200">
                    <InlineEditor as="span" value={pill} onChange={v => {
                      const newPills = [...item.pills!];
                      newPills[i] = v;
                      dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, pills: newPills } }));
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

export function ExecutiveTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily: fontFamily || 'Georgia' }} className="px-12 py-10 text-gray-900 bg-white">
      <ExecutiveHeader resume={resume} isEditable={isEditable} />
      
      {resolvedLayout.columns[0].sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
        if (sectionId === 'summary' && p.summary) {
          return (
            <section key="summary" className="mb-6">
              <SectionHeading title="Executive Summary" color={themeColor} />
              <InlineEditor
                as="div"
                rich
                value={p.summary}
                onChange={v => dispatch(setPersonal({ summary: v }))}
                isEditable={isEditable}
                className="text-xs font-normal text-gray-800 leading-relaxed break-words [&>p:not(:last-child)]:mb-2 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5"
              />
            </section>
          );
        }
        if (sectionId === 'experience') return <ExperienceSection key={sectionId} items={experience} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'skills') return <SkillsSection key={sectionId} skills={skills} themeColor={themeColor} isEditable={isEditable} displayStyle={resume.skillsDisplayStyle} />;
        if (sectionId === 'education') return <EducationSection key={sectionId} items={education} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'projects') return <ProjectsSection key={sectionId} items={projects} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'certifications') return <CertificationsSection key={sectionId} items={certifications} themeColor={themeColor} isEditable={isEditable} />;
        
        const customSection = resume.customSections?.find(s => s.id === sectionId);
        return <CustomSectionRenderer key={sectionId} section={customSection} themeColor={themeColor} isEditable={isEditable} />;
      })}
    </div>
  );
}
