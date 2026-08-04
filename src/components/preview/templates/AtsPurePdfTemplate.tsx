import { Document, Page, Text, View, StyleSheet, Link } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import type { ResumeData, WorkExperience, Education, Skill, Project, Certification } from '../../../types/resume';
import type { ResolvedLayout } from '../../../hooks/useResolvedLayout';
import { formatDate, cleanHtml } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  resolvedLayout?: ResolvedLayout;
  qrCodeUrl?: string;
}

const createStyles = (scale: number) => StyleSheet.create({
  page: { backgroundColor: '#ffffff', padding: 48, flexDirection: 'column', color: '#000000' },
  header: { marginBottom: 16, alignItems: 'center' },
  name: { fontSize: 20 * scale, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontSize: 12 * scale, fontWeight: 700, marginBottom: 6 },
  contactLine: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, fontSize: 9.5 * scale },
  link: { color: '#000000', textDecoration: 'underline' },
  section: { marginTop: 14 },
  sectionTitle: { fontSize: 11 * scale, fontWeight: 700, textTransform: 'uppercase', borderBottomWidth: 1, borderBottomColor: '#000000', paddingBottom: 2, marginBottom: 8 },
  item: { marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  boldText: { fontSize: 10 * scale, fontWeight: 700 },
  italicRole: { fontSize: 10 * scale, fontStyle: 'italic', marginTop: 1 },
  dateText: { fontSize: 9.5 * scale, fontWeight: 700 },
  descText: { fontSize: 9.5 * scale, lineHeight: 1.35, marginTop: 3 },
  skillRow: { flexDirection: 'row', marginBottom: 4, fontSize: 9.5 * scale },
  skillCat: { fontWeight: 700, width: 120 }
});

function AtsPdfExperience({ items, fontFamily, styles }: { items: WorkExperience[]; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Professional Experience</Text>
      {items.map((exp, idx) => (
        <View key={exp.id || idx} style={styles.item} wrap={false}>
          <View style={styles.rowBetween}>
            <Text style={styles.boldText}>{exp.company}{exp.location ? ` — ${exp.location}` : ''}</Text>
            <Text style={styles.dateText}>
              {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
            </Text>
          </View>
          <Text style={styles.italicRole}>{exp.role}</Text>
          {exp.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(exp.description)}</Html>
          )}
          {exp.technologies.length > 0 && (
            <Text style={[styles.descText, { marginTop: 2 }]}>
              <Text style={{ fontWeight: 700 }}>Technologies: </Text>{exp.technologies.join(', ')}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

function AtsPdfSkills({ skills, styles }: { skills: Skill[]; styles: any }) {
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Technical Skills</Text>
      {categories.map((cat, idx) => (
        <View key={cat || idx} style={styles.skillRow}>
          <Text style={styles.skillCat}>{cat}:</Text>
          <Text style={{ flex: 1 }}>{skills.filter(s => s.category === cat).map(s => s.name).join(', ')}</Text>
        </View>
      ))}
    </View>
  );
}

function AtsPdfEducation({ items, styles }: { items: Education[]; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Education</Text>
      {items.map((edu, idx) => (
        <View key={edu.id || idx} style={styles.item} wrap={false}>
          <View style={styles.rowBetween}>
            <Text style={styles.boldText}>
              {edu.institution} — <Text style={{ fontWeight: 400 }}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}{edu.gpa ? ` (GPA: ${edu.gpa})` : ''}</Text>
            </Text>
            <Text style={styles.dateText}>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function AtsPdfProjects({ items, fontFamily, styles }: { items: Project[]; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Projects</Text>
      {items.map((proj, idx) => (
        <View key={proj.id || idx} style={styles.item} wrap={false}>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'baseline' }}>
            <Text style={styles.boldText}>{proj.name}</Text>
            {proj.liveUrl && <Link src={proj.liveUrl} style={styles.link}>{proj.liveUrl}</Link>}
          </View>
          {proj.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(proj.description)}</Html>
          )}
        </View>
      ))}
    </View>
  );
}

function AtsPdfCerts({ items, styles }: { items: Certification[]; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Certifications</Text>
      {items.map((c, idx) => (
        <View key={c.id || idx} style={[styles.rowBetween, { marginBottom: 4 }]} wrap={false}>
          <Text style={styles.boldText}>{c.name}{c.issuer ? ` — ${c.issuer}` : ''}</Text>
          {c.date && <Text style={styles.dateText}>{formatDate(c.date)}</Text>}
        </View>
      ))}
    </View>
  );
}

export function AtsPurePdfTemplate({ resume, resolvedLayout }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, fontSize, fontFamily = 'Georgia' } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale);
  const hiddenSet = new Set(resolvedLayout?.hiddenSections ?? []);
  const sections = resolvedLayout?.columns[0]?.sectionIds ?? ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'];
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily }]}>
        <View style={styles.header}>
          <Text style={styles.name}>{p.name}</Text>
          {p.title && <Text style={styles.title}>{p.title}</Text>}
          <View style={styles.contactLine}>
            {p.email && <Text>{p.email}</Text>}
            {p.phone && <Text> | {p.phone}</Text>}
            {p.location && <Text> | {p.location}</Text>}
            {p.website && <Text> | <Link src={p.website} style={styles.link}>{p.website.replace(/^https?:\/\//, '')}</Link></Text>}
          </View>
        </View>

        {sections.filter(id => !hiddenSet.has(id)).map(sectionId => {
          if (sectionId === 'summary' && p.summary) {
            return (
              <View key="summary" style={styles.section}>
                <Text style={styles.sectionTitle}>Summary</Text>
                <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(p.summary)}</Html>
              </View>
            );
          }
          if (sectionId === 'experience') return <AtsPdfExperience key={sectionId} items={experience} fontFamily={fontFamily} styles={styles} />;
          if (sectionId === 'skills') return <AtsPdfSkills key={sectionId} skills={skills} styles={styles} />;
          if (sectionId === 'education') return <AtsPdfEducation key={sectionId} items={education} styles={styles} />;
          if (sectionId === 'projects') return <AtsPdfProjects key={sectionId} items={projects} fontFamily={fontFamily} styles={styles} />;
          if (sectionId === 'certifications') return <AtsPdfCerts key={sectionId} items={certifications} styles={styles} />;
          return null;
        })}
      </Page>
    </Document>
  );
}
