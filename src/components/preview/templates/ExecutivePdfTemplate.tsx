import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon } from './PdfIcons';
import type { ResumeData, WorkExperience, Education, Skill, Project, Certification } from '../../../types/resume';
import type { ResolvedLayout } from '../../../hooks/useResolvedLayout';
import { formatDate, cleanHtml } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  resolvedLayout?: ResolvedLayout;
  qrCodeUrl?: string;
}

const createStyles = (scale: number) => StyleSheet.create({
  page: { backgroundColor: '#ffffff', padding: 40, flexDirection: 'column' },
  header: { marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#cbd5e1', paddingBottom: 15 },
  name: { fontSize: 26 * scale, fontWeight: 700, color: '#0f172a', marginBottom: 4 },
  title: { fontSize: 13 * scale, textTransform: 'uppercase', marginBottom: 10, fontWeight: 700 },
  contactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  contactItem: { fontSize: 9 * scale, color: '#475569', textDecoration: 'none', flexDirection: 'row', alignItems: 'center', gap: 4 },
  section: { marginTop: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  sectionAccentBar: { width: 3, height: 12, marginRight: 6 },
  sectionTitle: { fontSize: 10 * scale, fontWeight: 700, textTransform: 'uppercase', color: '#1e293b', letterSpacing: 1.5 },
  itemContainer: { marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  roleText: { fontSize: 11 * scale, fontWeight: 700, color: '#0f172a' },
  companyText: { fontSize: 11 * scale, fontWeight: 700 },
  dateText: { fontSize: 9 * scale, color: '#64748b', fontWeight: 700 },
  descText: { fontSize: 9.5 * scale, color: '#334155', lineHeight: 1.4, marginTop: 4 },
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  techBadge: { fontSize: 8 * scale, color: '#475569', backgroundColor: '#f8fafc', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3, border: '1 solid #e2e8f0' },
  skillRow: { flexDirection: 'row', marginBottom: 6, fontSize: 9.5 * scale },
  skillCat: { fontWeight: 700, color: '#0f172a', width: 100 },
  skillList: { color: '#334155', flex: 1 },
  certRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, paddingLeft: 8, borderLeftWidth: 2, borderLeftColor: '#e2e8f0' },
});

function SectionHeading({ title, color, styles }: { title: string; color: string; styles: any }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={[styles.sectionAccentBar, { backgroundColor: color }]} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function ExecutivePdfExperience({ items, themeColor, fontFamily, styles }: { items: WorkExperience[]; themeColor: string; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <SectionHeading title="Professional Experience" color={themeColor} styles={styles} />
      {items.map((exp, idx) => (
        <View key={exp.id || idx} style={styles.itemContainer} wrap={false}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline' }}>
              <Text style={styles.roleText}>{exp.role}</Text>
              <Text style={[styles.roleText, { color: '#64748b', fontWeight: 400, marginHorizontal: 4 }]}>at</Text>
              <Text style={[styles.companyText, { color: themeColor }]}>{exp.company}</Text>
              {exp.location && <Text style={[styles.dateText, { marginLeft: 4 }]}>({exp.location})</Text>}
            </View>
            <Text style={styles.dateText}>
              {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
            </Text>
          </View>
          {exp.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(exp.description)}</Html>
          )}
          {exp.technologies.length > 0 && (
            <View style={styles.techRow}>
              {exp.technologies.map(t => <Text key={t} style={styles.techBadge}>{t}</Text>)}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

function ExecutivePdfSkills({ skills, themeColor, styles }: { skills: Skill[]; themeColor: string; styles: any }) {
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <View style={styles.section}>
      <SectionHeading title="Core Competencies & Skills" color={themeColor} styles={styles} />
      {categories.map((cat, idx) => (
        <View key={cat || idx} style={styles.skillRow}>
          <Text style={styles.skillCat}>{cat}:</Text>
          <Text style={styles.skillList}>{skills.filter(s => s.category === cat).map(s => s.name).join(', ')}</Text>
        </View>
      ))}
    </View>
  );
}

function ExecutivePdfEducation({ items, themeColor, styles }: { items: Education[]; themeColor: string; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeading title="Education" color={themeColor} styles={styles} />
      {items.map((edu, idx) => (
        <View key={edu.id || idx} style={styles.itemContainer} wrap={false}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.roleText}>{edu.institution}</Text>
              <Text style={styles.descText}>
                {edu.degree}{edu.field ? ` in ${edu.field}` : ''}{edu.gpa ? ` · GPA ${edu.gpa}` : ''}
              </Text>
            </View>
            <Text style={styles.dateText}>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function ExecutivePdfProjects({ items, themeColor, fontFamily, styles }: { items: Project[]; themeColor: string; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <SectionHeading title="Key Projects & Achievements" color={themeColor} styles={styles} />
      {items.map((proj, idx) => (
        <View key={proj.id || idx} style={styles.itemContainer} wrap={false}>
          <View style={styles.rowBetween}>
            <Text style={styles.roleText}>{proj.name}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {proj.liveUrl && <Link src={proj.liveUrl} style={styles.dateText}>Live Link</Link>}
              {proj.githubUrl && <Link src={proj.githubUrl} style={styles.dateText}>GitHub</Link>}
            </View>
          </View>
          {proj.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(proj.description)}</Html>
          )}
        </View>
      ))}
    </View>
  );
}

function ExecutivePdfCerts({ items, themeColor, styles }: { items: Certification[]; themeColor: string; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeading title="Certifications & Professional Credentials" color={themeColor} styles={styles} />
      {items.map((c, idx) => (
        <View key={c.id || idx} style={styles.certRow} wrap={false}>
          <View>
            <Text style={styles.roleText}>{c.name}</Text>
            {c.issuer && <Text style={[styles.dateText, { fontWeight: 400 }]}>{c.issuer}</Text>}
          </View>
          {c.date && <Text style={styles.dateText}>{formatDate(c.date)}</Text>}
        </View>
      ))}
    </View>
  );
}

export function ExecutivePdfTemplate({ resume, resolvedLayout, qrCodeUrl }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize, fontFamily = 'Georgia' } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale);
  const hiddenSet = new Set(resolvedLayout?.hiddenSections ?? []);
  const sections = resolvedLayout?.columns[0]?.sectionIds ?? ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'];
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily }]}>
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{p.name}</Text>
              {p.title && <Text style={[styles.title, { color: themeColor }]}>{p.title}</Text>}
            </View>
            {qrCodeUrl && <Image src={qrCodeUrl} style={{ width: 60, height: 60 }} />}
          </View>
          <View style={styles.contactRow}>
            {p.email && <View style={styles.contactItem}><PdfMailIcon color="#475569" size={9 * scale} /><Text>{p.email}</Text></View>}
            {p.phone && <View style={styles.contactItem}><PdfPhoneIcon color="#475569" size={9 * scale} /><Text>{p.phone}</Text></View>}
            {p.location && <View style={styles.contactItem}><PdfMapPinIcon color="#475569" size={9 * scale} /><Text>{p.location}</Text></View>}
            {p.website && <Link src={p.website} style={styles.contactItem}><PdfGlobeIcon color="#475569" size={9 * scale} /><Text>{p.website.replace(/^https?:\/\//, '')}</Text></Link>}
            {p.linkedin && <Link src={p.linkedin} style={styles.contactItem}><PdfLinkedinIcon color="#475569" size={9 * scale} /><Text>LinkedIn</Text></Link>}
            {p.github && <Link src={p.github} style={styles.contactItem}><PdfGithubIcon color="#475569" size={9 * scale} /><Text>GitHub</Text></Link>}
          </View>
        </View>

        {sections.filter(id => !hiddenSet.has(id)).map(sectionId => {
          if (sectionId === 'summary' && p.summary) {
            return (
              <View key="summary" style={styles.section}>
                <SectionHeading title="Executive Summary" color={themeColor} styles={styles} />
                <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(p.summary)}</Html>
              </View>
            );
          }
          if (sectionId === 'experience') return <ExecutivePdfExperience key={sectionId} items={experience} themeColor={themeColor} fontFamily={fontFamily} styles={styles} />;
          if (sectionId === 'skills') return <ExecutivePdfSkills key={sectionId} skills={skills} themeColor={themeColor} styles={styles} />;
          if (sectionId === 'education') return <ExecutivePdfEducation key={sectionId} items={education} themeColor={themeColor} styles={styles} />;
          if (sectionId === 'projects') return <ExecutivePdfProjects key={sectionId} items={projects} themeColor={themeColor} fontFamily={fontFamily} styles={styles} />;
          if (sectionId === 'certifications') return <ExecutivePdfCerts key={sectionId} items={certifications} themeColor={themeColor} styles={styles} />;
          return null;
        })}
      </Page>
    </Document>
  );
}
