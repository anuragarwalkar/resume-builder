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

function SidebarSectionTitle({ title }: { title: string }) {
  return (
    <div className="mb-2 pb-1 border-b border-white/20">
      <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-white/90">{title}</h3>
    </div>
  );
}

function MainSectionTitle({ title, color }: { title: string; color: string }) {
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
      <InlineEditor
        as="h1"
        value={p.name}
        onChange={v => setP('name', v)}
        isEditable={isEditable}
        placeholder="Your Name"
        className="text-2xl font-black text-white leading-tight"
      />
      {p.title && (
        <InlineEditor
          as="p"
          value={p.title}
          onChange={v => setP('title', v)}
          isEditable={isEditable}
          placeholder="Professional Title"
          className="text-xs font-semibold text-white/80 mt-1 block"
        />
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

function SidebarSkills({ skills, isEditable, displayStyle }: { skills: Skill[]; isEditable?: boolean; displayStyle?: string }) {
  const dispatch = useDispatch();
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <div className="mb-5">
      <SidebarSectionTitle title="Skills & Tools" />
      <div className="flex flex-col gap-3">
        {categories.map((cat, idx) => {
          const catSkills = skills.filter(s => s.category === cat);
          return (
            <div key={cat || idx}>
              <div className="text-[10px] font-bold text-white/70 uppercase tracking-wider mb-1">{cat}</div>
              {displayStyle === 'pills' || !displayStyle ? (
                <div className="flex flex-wrap gap-1">
                  {catSkills.map((s, i) => (
                    <span key={s.id || i} className="px-1.5 py-0.5 rounded bg-white/15 text-white text-[10px] font-semibold">
                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-[11px] text-white/90 leading-tight">
                  {catSkills.map((s, i, arr) => (
                    <span key={s.id || i}>
                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                      {i < arr.length - 1 ? (displayStyle === 'dots' ? ' · ' : ', ') : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SidebarEducation({ items, isEditable }: { items: Education[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div className="mb-5">
      <SidebarSectionTitle title="Education" />
      <div className="flex flex-col gap-3">
        {items.map((edu, idx) => (
          <div key={edu.id || idx} className="text-white/90">
            <InlineEditor as="div" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} className="text-xs font-bold text-white leading-snug block" />
            <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className="text-[11px] font-medium text-white/80 mt-0.5 block" />
            <div className="text-[10px] text-white/60 mt-0.5">
              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
            </div>
            {edu.gpa && <div className="text-[10px] text-white/70 mt-0.5">GPA: <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} /></div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function SidebarCerts({ items, isEditable }: { items: Certification[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div className="mb-5">
      <SidebarSectionTitle title="Certifications" />
      <div className="flex flex-col gap-2">
        {items.map((c, idx) => (
          <div key={c.id || idx} className="text-white/90">
            <InlineEditor as="div" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="text-xs font-bold text-white leading-snug block" />
            {c.issuer && <InlineEditor as="div" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} className="text-[10px] text-white/70 block" />}
            {c.date && <InlineEditor as="div" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} className="text-[10px] text-white/50" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function MainExperience({ items, themeColor, isEditable }: { items: WorkExperience[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div className="mb-5">
      <MainSectionTitle title="Work Experience" color={themeColor} />
      <div className="flex flex-col gap-4">
        {items.map((exp, idx) => (
          <div key={exp.id || idx} className="text-gray-800">
            <div className="flex justify-between items-baseline gap-2">
              <div>
                <InlineEditor as="span" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} className="text-xs font-bold text-gray-900" />
                <span className="mx-1 text-gray-400">|</span>
                <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} style={{ color: themeColor }} className="text-xs font-bold" />
              </div>
              <div className="text-[10px] font-semibold text-gray-500 shrink-0 whitespace-nowrap">
                <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
              </div>
            </div>
            {exp.description && (
              <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-[11px] text-gray-600 mt-1 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
            )}
            {exp.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {exp.technologies.map((t, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[9px] font-semibold text-gray-600 bg-gray-100 border border-gray-200">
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
  );
}

function MainProjects({ items, themeColor, isEditable }: { items: Project[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div className="mb-5">
      <MainSectionTitle title="Projects" color={themeColor} />
      <div className="flex flex-col gap-3">
        {items.map((proj, idx) => (
          <div key={proj.id || idx}>
            <div className="flex items-center gap-2">
              <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-xs font-bold text-gray-900" />
              {proj.liveUrl && <a href={proj.liveUrl} className="text-gray-400 hover:text-gray-600"><ExternalLink size={10} /></a>}
              {proj.githubUrl && <a href={proj.githubUrl} className="text-gray-400 hover:text-gray-600"><GithubIcon style={{ width: 10, height: 10 }} /></a>}
            </div>
            <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="text-[11px] text-gray-600 mt-0.5 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MainCustomSection({ section, themeColor, isEditable }: { section?: CustomSection; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (!section || section.items.length === 0) return null;

  return (
    <div className="mb-5" key={section.id}>
      <MainSectionTitle title={section.name} color={themeColor} />
      <div className="flex flex-col gap-3">
        {section.items.map((item, idx) => (
          <div key={item.id || idx}>
            <div className="flex justify-between items-baseline gap-2">
              <div>
                {item.title && <InlineEditor as="span" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, title: v } }))} isEditable={isEditable} className="text-xs font-bold text-gray-900" />}
                {item.subtitle && <span className="mx-1.5 text-gray-500 font-semibold text-[11px]">{item.subtitle}</span>}
              </div>
              {(item.startDate || item.endDate) && (
                <div className="text-[10px] font-semibold text-gray-500 shrink-0 whitespace-nowrap">
                  <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                  {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                </div>
              )}
            </div>
            {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-[11px] text-gray-600 mt-0.5 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CompactTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily: fontFamily || 'Inter' }} className="flex min-h-[600px] w-full bg-white text-gray-900">
      {/* Left Sidebar (40%) */}
      <div className="w-[35%] p-6 text-white shrink-0" style={{ background: themeColor }}>
        <SidebarHeader resume={resume} isEditable={isEditable} />
        
        {(resolvedLayout.columns[0]?.sectionIds || []).filter(id => !hiddenSet.has(id)).map((sectionId) => {
          if (sectionId === 'skills') return <SidebarSkills key={sectionId} skills={skills} isEditable={isEditable} displayStyle={resume.skillsDisplayStyle} />;
          if (sectionId === 'education') return <SidebarEducation key={sectionId} items={education} isEditable={isEditable} />;
          if (sectionId === 'certifications') return <SidebarCerts key={sectionId} items={certifications} isEditable={isEditable} />;
          return null;
        })}
      </div>

      {/* Main Content (65%) */}
      <div className="w-[65%] p-7 flex-1 min-w-0">
        {(resolvedLayout.columns[1]?.sectionIds || []).filter(id => !hiddenSet.has(id)).map((sectionId) => {
          if (sectionId === 'summary' && p.summary) {
            return (
              <div key="summary" className="mb-5">
                <MainSectionTitle title="Professional Summary" color={themeColor} />
                <InlineEditor
                  as="div"
                  rich
                  value={p.summary}
                  onChange={v => dispatch(setPersonal({ summary: v }))}
                  isEditable={isEditable}
                  className="text-[11px] font-normal text-gray-700 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4"
                />
              </div>
            );
          }
          if (sectionId === 'experience') return <MainExperience key={sectionId} items={experience} themeColor={themeColor} isEditable={isEditable} />;
          if (sectionId === 'projects') return <MainProjects key={sectionId} items={projects} themeColor={themeColor} isEditable={isEditable} />;
          
          const customSection = resume.customSections?.find(s => s.id === sectionId);
          return <MainCustomSection key={sectionId} section={customSection} themeColor={themeColor} isEditable={isEditable} />;
        })}
      </div>
    </div>
  );
}
