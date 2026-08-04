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

function CreativeTitle({ title, color }: { title: string; color: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <h3 className="text-sm font-extrabold uppercase tracking-widest px-3 py-1 rounded-full text-white" style={{ background: color }}>
        {title}
      </h3>
      <div className="flex-1 border-b-2 border-dotted border-gray-300" />
    </div>
  );
}

function CreativeHeader({ resume, isEditable }: Props) {
  const { personal: p, themeColor } = resume;
  const dispatch = useDispatch();
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));

  return (
    <div className="mb-8 p-6 rounded-2xl border border-gray-100 shadow-sm" style={{ background: `linear-gradient(135deg, ${hexToRgba(themeColor, 0.12)} 0%, rgba(255,255,255,0) 100%)` }}>
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <InlineEditor
            as="h1"
            value={p.name}
            onChange={v => setP('name', v)}
            isEditable={isEditable}
            placeholder="Your Name"
            className="text-4xl font-extrabold text-gray-900 tracking-tight"
          />
          {p.title && (
            <div className="inline-block mt-2 px-3 py-0.5 rounded-md text-sm font-bold text-white" style={{ background: themeColor }}>
              <InlineEditor as="span" value={p.title} onChange={v => setP('title', v)} isEditable={isEditable} placeholder="Professional Title" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
          {p.email && (
            <a href={`mailto:${p.email}`} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 shadow-xs hover:border-gray-300">
              <Mail size={12} style={{ color: themeColor }} />
              <InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} />
            </a>
          )}
          {p.phone && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 shadow-xs">
              <Phone size={12} style={{ color: themeColor }} />
              <InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} />
            </span>
          )}
          {p.location && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 shadow-xs">
              <MapPin size={12} style={{ color: themeColor }} />
              <InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} />
            </span>
          )}
          {p.website && (
            <a href={p.website} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 shadow-xs hover:border-gray-300">
              <Globe size={12} style={{ color: themeColor }} />
              <InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} />
            </a>
          )}
          {p.linkedin && (
            <a href={p.linkedin} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 shadow-xs hover:border-gray-300">
              <LinkedinIcon style={{ width: 12, height: 12, color: themeColor }} />
              <span>LinkedIn</span>
            </a>
          )}
          {p.github && (
            <a href={p.github} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-gray-200 shadow-xs hover:border-gray-300">
              <GithubIcon style={{ width: 12, height: 12, color: themeColor }} />
              <span>GitHub</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function CreativeExperience({ items, themeColor, isEditable }: { items: WorkExperience[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <CreativeTitle title="Experience" color={themeColor} />
      <div className="flex flex-col gap-4">
        {items.map((exp, idx) => (
          <div key={exp.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors">
            <div className="flex justify-between items-baseline gap-2 mb-1">
              <div>
                <InlineEditor as="span" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} className="text-base font-bold text-gray-900" />
                <span className="text-gray-400 mx-1.5">@</span>
                <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} style={{ color: themeColor }} className="text-sm font-extrabold" />
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 shrink-0">
                <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
              </span>
            </div>
            {exp.description && (
              <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-2 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
            )}
            {exp.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {exp.technologies.map((t, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: hexToRgba(themeColor, 0.12), color: themeColor }}>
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

function CreativeSkills({ skills, themeColor, isEditable }: { skills: Skill[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <section className="mb-6">
      <CreativeTitle title="Skills & Tools" color={themeColor} />
      <div className="flex flex-col gap-3">
        {categories.map((cat, idx) => (
          <div key={cat || idx} className="flex flex-col gap-1.5">
            <span className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">{cat}</span>
            <div className="flex flex-wrap gap-2">
              {skills.filter(s => s.category === cat).map((s, i) => (
                <span key={s.id || i} className="px-3 py-1 rounded-lg text-xs font-bold shadow-xs border border-gray-100" style={{ background: hexToRgba(themeColor, 0.08), color: themeColor }}>
                  <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CreativeProjects({ items, themeColor, isEditable }: { items: Project[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <CreativeTitle title="Featured Projects" color={themeColor} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((proj, idx) => (
          <div key={proj.id || idx} className="p-4 rounded-xl border-2 bg-white flex flex-col justify-between" style={{ borderColor: idx === 0 ? themeColor : '#e5e7eb' }}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} className="text-sm font-extrabold text-gray-900" />
                <div className="flex gap-2">
                  {proj.liveUrl && <a href={proj.liveUrl} className="text-gray-400 hover:text-gray-700"><ExternalLink size={13} /></a>}
                  {proj.githubUrl && <a href={proj.githubUrl} className="text-gray-400 hover:text-gray-700"><GithubIcon style={{ width: 13, height: 13 }} /></a>}
                </div>
              </div>
              <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="text-xs text-gray-600 mt-2 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4 [&>ol]:list-decimal [&>ol]:ml-4" />
            </div>
            {proj.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3 pt-2 border-t border-gray-100">
                {proj.technologies.map((t, i) => (
                  <span key={i} className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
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

function CreativeEducation({ items, themeColor, isEditable }: { items: Education[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <CreativeTitle title="Education" color={themeColor} />
      <div className="flex flex-col gap-3">
        {items.map((edu, idx) => (
          <div key={edu.id || idx} className="flex justify-between items-center p-3.5 rounded-xl bg-gray-50 border border-gray-100">
            <div>
              <InlineEditor as="div" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} className="text-sm font-bold text-gray-900" />
              <InlineEditor as="div" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} className="text-xs font-semibold text-gray-600 mt-0.5" />
            </div>
            <span className="text-xs font-bold text-gray-500">
              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CreativeCerts({ items, themeColor, isEditable }: { items: Certification[]; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <CreativeTitle title="Certifications" color={themeColor} />
      <div className="flex flex-wrap gap-3">
        {items.map((c, idx) => (
          <div key={c.id || idx} className="p-3 rounded-xl border border-gray-200 bg-white flex flex-col gap-1 min-w-[200px]">
            <InlineEditor as="span" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} className="text-xs font-bold text-gray-900" />
            {c.issuer && <InlineEditor as="span" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} className="text-[11px] text-gray-500" />}
          </div>
        ))}
      </div>
    </section>
  );
}

function CreativeCustom({ section, themeColor, isEditable }: { section?: CustomSection; themeColor: string; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (!section || section.items.length === 0) return null;

  return (
    <section className="mb-6" key={section.id}>
      <CreativeTitle title={section.name} color={themeColor} />
      <div className="flex flex-col gap-4">
        {section.items.map((item, idx) => (
          <div key={item.id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/40">
            <div className="flex justify-between items-baseline gap-2 mb-1">
              <div className="font-bold text-base text-gray-900">
                {item.title && <InlineEditor as="span" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, title: v } }))} isEditable={isEditable} />}
                {item.subtitle && <span className="text-sm text-gray-600 font-semibold ml-1.5">({item.subtitle})</span>}
              </div>
              {(item.startDate || item.endDate) && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600">
                  <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                  {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                </span>
              )}
            </div>
            {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, description: v } }))} isEditable={isEditable} className="text-xs text-gray-600 mt-2 leading-relaxed break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-4" />}
          </div>
        ))}
      </div>
    </section>
  );
}

export function CreativeTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontFamily } = resume;
  const dispatch = useDispatch();
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily: fontFamily || 'Outfit, Inter' }} className="px-10 py-10 w-full bg-white text-gray-800">
      <CreativeHeader resume={resume} isEditable={isEditable} />

      {resolvedLayout.columns[0].sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
        if (sectionId === 'summary' && p.summary) {
          return (
            <section key="summary" className="mb-6">
              <CreativeTitle title="About Me" color={themeColor} />
              <InlineEditor
                as="div"
                rich
                value={p.summary}
                onChange={v => dispatch(setPersonal({ summary: v }))}
                isEditable={isEditable}
                className="text-sm font-medium text-gray-700 leading-relaxed break-words [&>p:not(:last-child)]:mb-2"
              />
            </section>
          );
        }
        if (sectionId === 'experience') return <CreativeExperience key={sectionId} items={experience} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'skills') return <CreativeSkills key={sectionId} skills={skills} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'projects') return <CreativeProjects key={sectionId} items={projects} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'education') return <CreativeEducation key={sectionId} items={education} themeColor={themeColor} isEditable={isEditable} />;
        if (sectionId === 'certifications') return <CreativeCerts key={sectionId} items={certifications} themeColor={themeColor} isEditable={isEditable} />;
        
        const customSection = resume.customSections?.find(s => s.id === sectionId);
        return <CreativeCustom key={sectionId} section={customSection} themeColor={themeColor} isEditable={isEditable} />;
      })}
    </div>
  );
}
