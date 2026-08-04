import { useDispatch } from 'react-redux';
import { InlineEditor } from '../InlineEditor';
import { setPersonal, updateExperience, updateEducation, updateProject, updateCertification, updateSkill, updateCustomItem } from '../../../store/resumeSlice';
import { useResolvedLayout } from '../../../hooks/useResolvedLayout';
import type { ResumeData, WorkExperience, Education, Skill, Project, Certification, CustomSection } from '../../../types/resume';
import { formatDate } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  isEditable?: boolean;
}

function AtsHeading({ title }: { title: string }) {
  return (
    <div className="mt-4 mb-2 border-b border-black pb-0.5">
      <h3 className="text-xs font-bold uppercase tracking-normal text-black">{title}</h3>
    </div>
  );
}

function AtsHeader({ resume, isEditable }: Props) {
  const { personal: p } = resume;
  const dispatch = useDispatch();
  const setP = (field: string, val: string) => dispatch(setPersonal({ [field]: val }));

  return (
    <div className="text-center mb-4">
      <InlineEditor
        as="h1"
        value={p.name}
        onChange={v => setP('name', v)}
        isEditable={isEditable}
        placeholder="Your Name"
        className="text-2xl font-bold text-black uppercase"
      />
      {p.title && (
        <InlineEditor
          as="div"
          value={p.title}
          onChange={v => setP('title', v)}
          isEditable={isEditable}
          placeholder="Professional Title"
          className="text-sm font-semibold text-black mt-0.5 block"
        />
      )}
      <div className="text-xs text-black mt-1.5 flex flex-wrap justify-center items-center gap-x-2">
        {p.email && (
          <span><InlineEditor as="span" value={p.email} onChange={v => setP('email', v)} isEditable={isEditable} /></span>
        )}
        {p.phone && (
          <><span>|</span><span><InlineEditor as="span" value={p.phone} onChange={v => setP('phone', v)} isEditable={isEditable} /></span></>
        )}
        {p.location && (
          <><span>|</span><span><InlineEditor as="span" value={p.location} onChange={v => setP('location', v)} isEditable={isEditable} /></span></>
        )}
        {p.website && (
          <><span>|</span><a href={p.website} className="underline text-black"><InlineEditor as="span" value={p.website.replace(/^https?:\/\//, '')} onChange={v => setP('website', v)} isEditable={isEditable} /></a></>
        )}
        {p.linkedin && (
          <><span>|</span><a href={p.linkedin} className="underline text-black">LinkedIn</a></>
        )}
        {p.github && (
          <><span>|</span><a href={p.github} className="underline text-black">GitHub</a></>
        )}
      </div>
    </div>
  );
}

function AtsExperience({ items, isEditable }: { items: WorkExperience[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div>
      <AtsHeading title="Professional Experience" />
      <div className="flex flex-col gap-3.5">
        {items.map((exp, idx) => (
          <div key={exp.id || idx}>
            <div className="flex justify-between items-baseline font-bold text-xs text-black">
              <div>
                <InlineEditor as="span" value={exp.company} onChange={v => dispatch(updateExperience({ ...exp, company: v }))} isEditable={isEditable} />
                {exp.location ? <span> — <InlineEditor as="span" value={exp.location} onChange={v => dispatch(updateExperience({ ...exp, location: v }))} isEditable={isEditable} /></span> : ''}
              </div>
              <div>
                <InlineEditor as="span" value={formatDate(exp.startDate)} onChange={v => dispatch(updateExperience({ ...exp, startDate: v }))} isEditable={isEditable} /> – {exp.current ? 'Present' : <InlineEditor as="span" value={formatDate(exp.endDate)} onChange={v => dispatch(updateExperience({ ...exp, endDate: v }))} isEditable={isEditable} />}
              </div>
            </div>
            <div className="text-xs italic text-black font-semibold mt-0.5">
              <InlineEditor as="span" value={exp.role} onChange={v => dispatch(updateExperience({ ...exp, role: v }))} isEditable={isEditable} />
            </div>
            {exp.description && (
              <InlineEditor as="div" rich value={exp.description} onChange={v => dispatch(updateExperience({ ...exp, description: v }))} isEditable={isEditable} className="text-xs text-black mt-1 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5" />
            )}
            {exp.technologies.length > 0 && (
              <div className="text-xs text-black mt-1">
                <span className="font-bold">Technologies: </span>
                {exp.technologies.join(', ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AtsSkills({ skills, isEditable }: { skills: Skill[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <div>
      <AtsHeading title="Technical Skills" />
      <div className="flex flex-col gap-1 text-xs text-black">
        {categories.map((cat, idx) => {
          const catSkills = skills.filter(s => s.category === cat);
          return (
            <div key={cat || idx} className="flex">
              <span className="font-bold w-32 shrink-0">{cat}:</span>
              <span>
                {catSkills.map((s, i, arr) => (
                  <span key={s.id || i}>
                    <InlineEditor as="span" value={s.name} onChange={v => dispatch(updateSkill({ ...s, name: v }))} isEditable={isEditable} />
                    {i < arr.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AtsEducation({ items, isEditable }: { items: Education[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div>
      <AtsHeading title="Education" />
      <div className="flex flex-col gap-2">
        {items.map((edu, idx) => (
          <div key={edu.id || idx} className="flex justify-between items-baseline text-xs text-black">
            <div>
              <span className="font-bold"><InlineEditor as="span" value={edu.institution} onChange={v => dispatch(updateEducation({ ...edu, institution: v }))} isEditable={isEditable} /></span>
              <span> — <InlineEditor as="span" value={edu.degree} onChange={v => dispatch(updateEducation({ ...edu, degree: v }))} isEditable={isEditable} />{edu.field ? ` in ${edu.field}` : ''}</span>
              {edu.gpa ? <span> (GPA: <InlineEditor as="span" value={edu.gpa} onChange={v => dispatch(updateEducation({ ...edu, gpa: v }))} isEditable={isEditable} />)</span> : ''}
            </div>
            <div className="whitespace-nowrap font-semibold">
              <InlineEditor as="span" value={formatDate(edu.startDate)} onChange={v => dispatch(updateEducation({ ...edu, startDate: v }))} isEditable={isEditable} /> – <InlineEditor as="span" value={formatDate(edu.endDate)} onChange={v => dispatch(updateEducation({ ...edu, endDate: v }))} isEditable={isEditable} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AtsProjects({ items, isEditable }: { items: Project[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div>
      <AtsHeading title="Projects" />
      <div className="flex flex-col gap-3">
        {items.map((proj, idx) => (
          <div key={proj.id || idx} className="text-xs text-black">
            <div className="font-bold">
              <InlineEditor as="span" value={proj.name} onChange={v => dispatch(updateProject({ ...proj, name: v }))} isEditable={isEditable} />
              {proj.liveUrl && <span className="font-normal"> ({proj.liveUrl})</span>}
            </div>
            {proj.description && <InlineEditor as="div" rich value={proj.description} onChange={v => dispatch(updateProject({ ...proj, description: v }))} isEditable={isEditable} className="mt-0.5 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-5" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function AtsCerts({ items, isEditable }: { items: Certification[]; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (items.length === 0) return null;

  return (
    <div>
      <AtsHeading title="Certifications" />
      <div className="flex flex-col gap-1 text-xs text-black">
        {items.map((c, idx) => (
          <div key={c.id || idx} className="flex justify-between items-baseline">
            <div>
              <span className="font-bold"><InlineEditor as="span" value={c.name} onChange={v => dispatch(updateCertification({ ...c, name: v }))} isEditable={isEditable} /></span>
              {c.issuer && <span> — <InlineEditor as="span" value={c.issuer} onChange={v => dispatch(updateCertification({ ...c, issuer: v }))} isEditable={isEditable} /></span>}
            </div>
            {c.date && <div className="font-semibold"><InlineEditor as="span" value={formatDate(c.date)} onChange={v => dispatch(updateCertification({ ...c, date: v }))} isEditable={isEditable} /></div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function AtsCustom({ section, isEditable }: { section?: CustomSection; isEditable?: boolean }) {
  const dispatch = useDispatch();
  if (!section || section.items.length === 0) return null;

  return (
    <div key={section.id}>
      <AtsHeading title={section.name} />
      <div className="flex flex-col gap-2.5 text-xs text-black">
        {section.items.map((item, idx) => (
          <div key={item.id || idx}>
            <div className="flex justify-between items-baseline font-bold">
              <div>
                {item.title && <InlineEditor as="span" value={item.title} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, title: v } }))} isEditable={isEditable} />}
                {item.subtitle && <span> — {item.subtitle}</span>}
              </div>
              {(item.startDate || item.endDate) && (
                <div className="font-semibold">
                  <InlineEditor as="span" value={formatDate(item.startDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, startDate: v } }))} isEditable={isEditable} />
                  {item.endDate && <> – <InlineEditor as="span" value={formatDate(item.endDate)} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, endDate: v } }))} isEditable={isEditable} /></>}
                </div>
              )}
            </div>
            {item.description && <InlineEditor as="div" rich value={item.description} onChange={v => dispatch(updateCustomItem({ sectionId: section.id, item: { ...item, description: v } }))} isEditable={isEditable} className="mt-0.5 leading-normal break-words [&>p:not(:last-child)]:mb-1 [&>ul]:list-disc [&>ul]:ml-5" />}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AtsPureTemplate({ resume, isEditable = false }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, fontFamily } = resume;
  const dispatch = useDispatch();
  const resolvedLayout = useResolvedLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);

  return (
    <div style={{ fontFamily: fontFamily || 'Georgia, Times New Roman, serif' }} className="px-14 py-12 w-full bg-white text-black leading-normal">
      <AtsHeader resume={resume} isEditable={isEditable} />

      {resolvedLayout.columns[0].sectionIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
        if (sectionId === 'summary' && p.summary) {
          return (
            <div key="summary">
              <AtsHeading title="Summary" />
              <InlineEditor
                as="div"
                rich
                value={p.summary}
                onChange={v => dispatch(setPersonal({ summary: v }))}
                isEditable={isEditable}
                className="text-xs text-black leading-normal break-words [&>p:not(:last-child)]:mb-1.5 [&>ul]:list-disc [&>ul]:ml-5"
              />
            </div>
          );
        }
        if (sectionId === 'experience') return <AtsExperience key={sectionId} items={experience} isEditable={isEditable} />;
        if (sectionId === 'skills') return <AtsSkills key={sectionId} skills={skills} isEditable={isEditable} />;
        if (sectionId === 'education') return <AtsEducation key={sectionId} items={education} isEditable={isEditable} />;
        if (sectionId === 'projects') return <AtsProjects key={sectionId} items={projects} isEditable={isEditable} />;
        if (sectionId === 'certifications') return <AtsCerts key={sectionId} items={certifications} isEditable={isEditable} />;
        
        const customSection = resume.customSections?.find(s => s.id === sectionId);
        return <AtsCustom key={sectionId} section={customSection} isEditable={isEditable} />;
      })}
    </div>
  );
}
