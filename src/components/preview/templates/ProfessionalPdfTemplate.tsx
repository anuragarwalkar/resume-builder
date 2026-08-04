import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon } from './PdfIcons';
import type { ResumeData, WorkExperience, Education, Skill, Project, Certification } from '../../../types/resume';
import type { ResolvedLayout } from '../../../hooks/useResolvedLayout';
import { formatDate, cleanHtml, getLighterColor } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  resolvedLayout?: ResolvedLayout;
  qrCodeUrl?: string;
}

const createStyles = (scale: number, themeColor: string) => StyleSheet.create({
  page: { backgroundColor: '#ffffff', flexDirection: 'column', paddingBottom: 40 },
  header: { paddingVertical: 24, paddingHorizontal: 36, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', backgroundColor: getLighterColor(themeColor, 0.08), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 24 * scale, fontWeight: 700, color: '#0f172a', marginBottom: 4 },
  title: { fontSize: 12 * scale, color: themeColor, fontWeight: 700 },
  contactCol: { alignItems: 'flex-end', gap: 4 },
  contactItem: { fontSize: 8.5 * scale, color: '#475569', textDecoration: 'none', flexDirection: 'row', alignItems: 'center', gap: 5 },
  body: { paddingHorizontal: 36, paddingTop: 16 },
  section: { marginTop: 14 },
  sectionHeader: { marginBottom: 10 },
  sectionTitle: { fontSize: 10.5 * scale, fontWeight: 700, textTransform: 'uppercase', color: '#1e293b', marginBottom: 3 },
  doubleLineContainer: { flexDirection: 'row' },
  doubleLineLeft: { height: 2, width: 40, backgroundColor: themeColor },
  doubleLineRight: { height: 2, flex: 1, backgroundColor: '#e2e8f0' },
  itemContainer: { marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  roleText: { fontSize: 10.5 * scale, fontWeight: 700, color: '#1e293b' },
  companyText: { fontSize: 11 * scale, fontWeight: 700, color: themeColor },
  dateText: { fontSize: 8.5 * scale, color: '#64748b', fontWeight: 700 },
  descText: { fontSize: 9.5 * scale, color: '#334155', lineHeight: 1.4, marginTop: 4 },
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 5 },
  techBadge: { fontSize: 8 * scale, color: '#475569', backgroundColor: '#f1f5f9', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3 },
  skillRow: { flexDirection: 'row', marginBottom: 6, fontSize: 9.5 * scale },
  skillCat: { fontWeight: 700, color: '#1e293b', width: 110 },
  skillList: { color: '#475569', flex: 1 },
  certGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  certItem: { width: '47%', marginBottom: 6 }
});

function SectionHeading({ title, styles }: { title: string; styles: any }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.doubleLineContainer}>
        <View style={styles.doubleLineLeft} />
        <View style={styles.doubleLineRight} />
      </View>
    </View>
  );
}

function ProfessionalPdfExperience({ items, fontFamily, styles }: { items: WorkExperience[]; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <SectionHeading title="Experience" styles={styles} />
      {items.map((exp, idx) => (
        <View key={exp.id || idx} style={styles.itemContainer} wrap={false}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.companyText}>{exp.company}</Text>
              <Text style={styles.roleText}>{exp.role}{exp.location ? ` | ${exp.location}` : ''}</Text>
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

function ProfessionalPdfSkills({ skills, styles }: { skills: Skill[]; styles: any }) {
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <View style={styles.section}>
      <SectionHeading title="Skills & Expertise" styles={styles} />
      {categories.map((cat, idx) => (
        <View key={cat || idx} style={styles.skillRow}>
          <Text style={styles.skillCat}>{cat}:</Text>
          <Text style={styles.skillList}>{skills.filter(s => s.category === cat).map(s => s.name).join(', ')}</Text>
        </View>
      ))}
    </View>
  );
}

function ProfessionalPdfEducation({ items, styles }: { items: Education[]; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeading title="Education" styles={styles} />
      {items.map((edu, idx) => (
        <View key={edu.id || idx} style={styles.itemContainer} wrap={false}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.roleText}>{edu.institution}</Text>
              <Text style={styles.descText}>
                {edu.degree}{edu.field ? `, ${edu.field}` : ''}{edu.gpa ? ` (GPA: ${edu.gpa})` : ''}
              </Text>
            </View>
            <Text style={styles.dateText}>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function ProfessionalPdfProjects({ items, fontFamily, styles }: { items: Project[]; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <SectionHeading title="Projects" styles={styles} />
      {items.map((proj, idx) => (
        <View key={proj.id || idx} style={styles.itemContainer} wrap={false}>
          <View style={styles.rowBetween}>
            <Text style={styles.roleText}>{proj.name}</Text>
            {proj.liveUrl && <Link src={proj.liveUrl} style={styles.dateText}>Live Link</Link>}
          </View>
          {proj.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(proj.description)}</Html>
          )}
        </View>
      ))}
    </View>
  );
}

function ProfessionalPdfCerts({ items, styles }: { items: Certification[]; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeading title="Certifications" styles={styles} />
      <View style={styles.certGrid}>
        {items.map((c, idx) => (
          <View key={c.id || idx} style={styles.certItem}>
            <Text style={styles.roleText}>{c.name}</Text>
            {c.issuer && <Text style={styles.dateText}>{c.issuer}</Text>}
          </View>
        ))}
      </View>
    </View>
  );
}

export function ProfessionalPdfTemplate({ resume, resolvedLayout, qrCodeUrl }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize, fontFamily = 'Roboto' } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale, themeColor);
  const hiddenSet = new Set(resolvedLayout?.hiddenSections ?? []);
  const sections = resolvedLayout?.columns[0]?.sectionIds ?? ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'];
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily }]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{p.name}</Text>
            {p.title && <Text style={styles.title}>{p.title}</Text>}
          </View>
          <View style={styles.contactCol}>
            {qrCodeUrl && <Image src={qrCodeUrl} style={{ width: 45, height: 45, marginBottom: 4 }} />}
            {p.email && <View style={styles.contactItem}><Text>{p.email}</Text><PdfMailIcon color="#475569" size={9 * scale} /></View>}
            {p.phone && <View style={styles.contactItem}><Text>{p.phone}</Text><PdfPhoneIcon color="#475569" size={9 * scale} /></View>}
            {p.location && <View style={styles.contactItem}><Text>{p.location}</Text><PdfMapPinIcon color="#475569" size={9 * scale} /></View>}
            {p.website && <Link src={p.website} style={styles.contactItem}><Text>{p.website.replace(/^https?:\/\//, '')}</Text><PdfGlobeIcon color="#475569" size={9 * scale} /></Link>}
            {p.linkedin && <Link src={p.linkedin} style={styles.contactItem}><Text>LinkedIn</Text><PdfLinkedinIcon color="#475569" size={9 * scale} /></Link>}
            {p.github && <Link src={p.github} style={styles.contactItem}><Text>GitHub</Text><PdfGithubIcon color="#475569" size={9 * scale} /></Link>}
          </View>
        </View>

        <View style={styles.body}>
          {sections.filter(id => !hiddenSet.has(id)).map(sectionId => {
            if (sectionId === 'summary' && p.summary) {
              return (
                <View key="summary" style={styles.section}>
                  <SectionHeading title="Professional Summary" styles={styles} />
                  <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(p.summary)}</Html>
                </View>
              );
            }
            if (sectionId === 'experience') return <ProfessionalPdfExperience key={sectionId} items={experience} fontFamily={fontFamily} styles={styles} />;
            if (sectionId === 'skills') return <ProfessionalPdfSkills key={sectionId} skills={skills} styles={styles} />;
            if (sectionId === 'education') return <ProfessionalPdfEducation key={sectionId} items={education} styles={styles} />;
            if (sectionId === 'projects') return <ProfessionalPdfProjects key={sectionId} items={projects} fontFamily={fontFamily} styles={styles} />;
            if (sectionId === 'certifications') return <ProfessionalPdfCerts key={sectionId} items={certifications} styles={styles} />;
            return null;
          })}
        </View>
      </Page>
    </Document>
  );
}
