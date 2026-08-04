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

function ProfessionalHeading({ title, color }: { title: string; color: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-xs font-black uppercase tracking-wider text-gray-800">{title}</h3>
      <div className="flex mt-1">
        <div className="w-12 h-[2px]" style={{ background: color }} />
        <div className="flex-1 h-[2px] bg-gray-200" />
      </div>
    </div>
  );
}

function ProfessionalHeader({ resume, isEditable }: Props) {
  const { personal: p, themeColor } = resume;
  const dispatch = useDispatch();
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));

  return (
    <div className="px-10 py-6 border-b border-gray-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4" style={{ backgroundColor: hexToRgba(themeColor, 0.08) }}>
      <div>
        <InlineEditor
          as="h1"
          value={p.name}
          onChange={v => setP('name', v)}
          isEditable={isEditable}
          placeholder="Your Name"
          className="text-3xl font-bold text-gray-900 tracking-tight"
        />
        {p.title && (
          <InlineEditor
            as="p"
            value={p.title}
            onChange={v => setP('title', v)}
            isEditable={isEditable}
            placeholder="Professional Title"
            className="text-sm font-semibold mt-0.5 block"
            style={{ color: themeColor }}
          />
        )}
      </div>

      <div className="flex flex-col items-start md:items-end gap-1 text-xs text-gray-600 font-medium shrink-0">
        {p.email && (
          <a href={`mailto:${p.email}`} className="flex items-center gap-1.5 hover:text-gray-900">
            <InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} />
            <Mail size={12} className="text-gray-400" />
          </a>
        )}
        {p.phone && (
          <span className="flex items-center gap-1.5">
            <InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} />
            <Phone size={12} className="text-gray-400" />
          </span>
        )}
        {p.location && (
          <span className="flex items-center gap-1.5">
            <InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} />
            <MapPin size={12} className="text-gray-400" />
          </span>
        )}
        <div className="flex gap-3 mt-1 pt-1 border-t border-gray-200/60 w-full justify-end text-[11px]">
          {p.website && (
            <a href={p.website} className="flex items-center gap-1 hover:text-gray-900">
              <Globe size={11} />
              <InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} />
            </a>
          )}
          {p.linkedin && (
            <a href={p.linkedin} className="flex items-center gap-1 hover:text-gray-900">
              <LinkedinIcon style={{ width: 11, height: 11 }} />
              <span>LinkedIn</span>
            </a>
          )}
          {p.github && (
            <a href={p.github} className="flex items-center gap-1 hover:text-gray-900">
              <GithubIcon style={{ width: 11, height: 11 }} />
              <span>GitHub</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfessionalExperience({ items, themeColor, isEditable }: { items: WorkExperience[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-5">
      <ProfessionalHeading title="Experience" color={themeColor} />
      <div className="flex flex-col gap-4">
        {items.map((exp, idx) => (
          <div key={exp.id || idx}>
            <div className="flex justify-between items-baseline gap-4">
              <div className="min-w-0 flex-1">
                <InlineEditor as="div" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-900 inline block" style={{ color: themeColor }} />
                <div className="text-xs font-bold text-gray-800 mt-0.5">
                  <InlineEditor as="span" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} />
                  {exp.location && <span className="text-gray-400 font-normal"> | <InlineEditor as="span" value={exp.location} onChange={v => dispatch(updateExperience({ ...exp, location: v }))} isEditable={isEditable} /></span>}
                </div>
              </div>
              <div className="text-xs text-gray-500 font-medium whitespace-nowrap shrink-0">
                <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
              </div>
            </div>
            {exp.description && (
              <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1.5 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
            )}
            {exp.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {exp.technologies.map((t, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-700 font-medium">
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

function ProfessionalSkills({ skills, themeColor, isEditable, displayStyle }: { skills: Skill[]; themeColor: string; isEditable?: boolean; displayStyle?: string }) {
  const dispatch = useDispatch();
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <section className="mb-5">
      <ProfessionalHeading title="Skills & Expertise" color={themeColor} />
      <div className="flex flex-col gap-2 text-xs">
        {categories.map((cat, idx) => {
          const catSkills = skills.filter(s => s.category === cat);
          return (
            <div key={cat || idx} className="flex gap-2">
              <span className="font-bold text-gray-800 w-28 shrink-0">{cat}:</span>
              {displayStyle === 'pills' ? (
                <div className="flex flex-wrap gap-1">
                  {catSkills.map((s, i) => (
                    <span key={s.id || i} className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px]">
                      <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-gray-600">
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

function ProfessionalEducation({ items, themeColor, isEditable }: { items: Education[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-5">
      <ProfessionalHeading title="Education" color={themeColor} />
      <div className="flex flex-col gap-3">
        {items.map((edu, idx) => (
          <div key={edu.id || idx} className="flex justify-between items-start">
            <div>
              <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-900" />
              <div className="text-xs text-gray-600 font-medium">
                <InlineEditor as="span" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} />{edu.field ? <span>, <InlineEditor as="span" value={edu.field} onChange={v => dispatch(updateEducation({ ...edu, field: v }))} isEditable={isEditable} /></span> : ''}
              </div>
            </div>
            <div className="text-xs text-gray-500 font-medium text-right">
              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProfessionalProjects({ items, themeColor, isEditable }: { items: Project[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-5">
      <ProfessionalHeading title="Projects" color={themeColor} />
      <div className="flex flex-col gap-3">
        {items.map((proj, idx) => (
          <div key={proj.id || idx}>
            <div className="flex items-center gap-2">
              <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-xs font-bold text-gray-900" />
              {proj.liveUrl && <a href={proj.liveUrl} className="text-gray-400 hover:text-gray-600"><ExternalLink size={11} /></a>}
              {proj.githubUrl && <a href={proj.githubUrl} className="text-gray-400 hover:text-gray-600"><GithubIcon style={{ width: 11, height: 11 }} /></a>}
            </div>
            <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
          </div>
        ))}
      </div>
    </section>
  );
}

function ProfessionalCerts({ items, themeColor, isEditable }: { items: Certification[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-5">
      <ProfessionalHeading title="Certifications" color={themeColor} />
      <div className="grid grid-cols-2 gap-2">
        {items.map((c, idx) => (
          <div key={c.id || idx} className="text-xs">
            <InlineEditor as="span" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="font-bold text-gray-800" />
            {c.issuer && <span className="text-gray-500 ml-1">({<InlineEditor as="span" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} />})</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

function ProfessionalCustom({ section, themeColor, isEditable }: { section?: CustomSection; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (!section || section.items.length === 0) return null;

  return (
    <section className="mb-5" key={section.id}>
      <ProfessionalHeading title={section.name} color={themeColor} />
      <div className="flex flex-col gap-3">
        {section.items.map((item, idx) => (
          <div key={item.id || idx}>
            <div className="flex justify-between items-baseline">
              <div className="font-bold text-xs text-gray-900">{item.title}</div>
              <div className="text-[11px] text-gray-500">{formatDate(item.startDate)} {item.endDate ? `– ${formatDate(item.endDate)}` : ''}</div>
            </div>
            {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-xs text-gray-600 mt-1 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />}
          </div>
        ))}
      </div>
    </section>
  );
}

export function ProfessionalTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily: fontFamily || 'Roboto' }} className="w-full bg-white text-gray-800 pb-10">
      <ProfessionalHeader resume={resume} isEditable={isEditable} />

      <div className="px-10 pt-6">
        {resolvedLayout.columns[0].sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
          if (sectionId === 'summary' && p.summary) {
            return (
              <section key="summary" className="mb-5">
                <ProfessionalHeading title="Professional Summary" color={themeColor} />
                <InlineEditor
                  as="div"
                  rich
                  value={p.summary}
                  onChange={v => dispatch(setPersonal({ summary: v }))}
                  isEditable={isEditable}
                  className="text-xs text-gray-700 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4"
                />
              </section>
            );
          }
          if (sectionId === 'experience') return <ProfessionalExperience key={sectionId} items={experience} themeColor={themeColor} isEditable={isEditable} />;
          if (sectionId === 'skills') return <ProfessionalSkills key={sectionId} skills={skills} themeColor={themeColor} isEditable={isEditable} displayStyle={resume.skillsDisplayStyle} />;
          if (sectionId === 'education') return <ProfessionalEducation key={sectionId} items={education} themeColor={themeColor} isEditable={isEditable} />;
          if (sectionId === 'projects') return <ProfessionalProjects key={sectionId} items={projects} themeColor={themeColor} isEditable={isEditable} />;
          if (sectionId === 'certifications') return <ProfessionalCerts key={sectionId} items={certifications} themeColor={themeColor} isEditable={isEditable} />;
          
          const customSection = resume.customSections?.find(s => s.id === sectionId);
          return <ProfessionalCustom key={sectionId} section={customSection} themeColor={themeColor} isEditable={isEditable} />;
        })}
      </div>
    </div>
  );
}
