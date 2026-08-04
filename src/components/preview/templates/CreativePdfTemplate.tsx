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
  page: { backgroundColor: '#ffffff', padding: 36, flexDirection: 'column' },
  headerBox: { padding: 20, borderRadius: 12, backgroundColor: getLighterColor(themeColor, 0.12), border: '1 solid #f1f5f9', marginBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  name: { fontSize: 26 * scale, fontWeight: 700, color: '#0f172a' },
  titlePill: { marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: themeColor, alignSelf: 'flex-start' },
  titleText: { fontSize: 11 * scale, color: '#ffffff', fontWeight: 700 },
  contactBox: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  contactChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, backgroundColor: '#ffffff', border: '1 solid #e2e8f0', fontSize: 8.5 * scale, color: '#475569', textDecoration: 'none' },
  section: { marginTop: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitlePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: themeColor, marginRight: 8 },
  sectionTitleText: { fontSize: 9.5 * scale, fontWeight: 700, textTransform: 'uppercase', color: '#ffffff', letterSpacing: 1 },
  sectionLine: { flex: 1, borderBottomWidth: 1, borderBottomStyle: 'dashed', borderBottomColor: '#cbd5e1' },
  expCard: { padding: 12, borderRadius: 8, backgroundColor: '#f8fafc', border: '1 solid #f1f5f9', marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  roleText: { fontSize: 11 * scale, fontWeight: 700, color: '#0f172a' },
  companyText: { fontSize: 11 * scale, fontWeight: 700, color: themeColor },
  dateBadge: { fontSize: 8.5 * scale, color: '#64748b', backgroundColor: '#ffffff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, border: '1 solid #e2e8f0', fontWeight: 700 },
  descText: { fontSize: 9 * scale, color: '#475569', lineHeight: 1.4, marginTop: 6 },
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 },
  techPill: { fontSize: 8 * scale, color: themeColor, backgroundColor: getLighterColor(themeColor, 0.12), paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, fontWeight: 700 },
  skillCatTitle: { fontSize: 9.5 * scale, fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: 6 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  skillChip: { fontSize: 9 * scale, fontWeight: 700, color: themeColor, backgroundColor: getLighterColor(themeColor, 0.08), paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, border: '1 solid #f1f5f9' },
  projCard: { padding: 12, borderRadius: 8, backgroundColor: '#ffffff', border: '1 solid #e2e8f0', marginBottom: 10, borderLeftWidth: 3, borderLeftColor: themeColor }
});

function SectionHeading({ title, styles }: { title: string; styles: any }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitlePill}>
        <Text style={styles.sectionTitleText}>{title}</Text>
      </View>
      <View style={styles.sectionLine} />
    </View>
  );
}

function CreativePdfExperience({ items, fontFamily, styles }: { items: WorkExperience[]; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <SectionHeading title="Experience" styles={styles} />
      {items.map((exp, idx) => (
        <View key={exp.id || idx} style={styles.expCard} wrap={false}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={styles.roleText}>{exp.role}</Text>
              <Text style={{ marginHorizontal: 4, color: '#94a3b8' }}>@</Text>
              <Text style={styles.companyText}>{exp.company}</Text>
            </View>
            <Text style={styles.dateBadge}>
              {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
            </Text>
          </View>
          {exp.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(exp.description)}</Html>
          )}
          {exp.technologies.length > 0 && (
            <View style={styles.techRow}>
              {exp.technologies.map(t => <Text key={t} style={styles.techPill}>{t}</Text>)}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

function CreativePdfSkills({ skills, styles }: { skills: Skill[]; styles: any }) {
  if (skills.length === 0) return null;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <View style={styles.section}>
      <SectionHeading title="Skills & Tools" styles={styles} />
      {categories.map((cat, idx) => (
        <View key={cat || idx} wrap={false}>
          <Text style={styles.skillCatTitle}>{cat}</Text>
          <View style={styles.skillRow}>
            {skills.filter(s => s.category === cat).map(s => <Text key={s.id} style={styles.skillChip}>{s.name}</Text>)}
          </View>
        </View>
      ))}
    </View>
  );
}

function CreativePdfProjects({ items, fontFamily, styles }: { items: Project[]; fontFamily: string; styles: any }) {
  if (items.length === 0) return null;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.section}>
      <SectionHeading title="Featured Projects" styles={styles} />
      {items.map((proj, idx) => (
        <View key={proj.id || idx} style={styles.projCard} wrap={false}>
          <View style={styles.rowBetween}>
            <Text style={styles.roleText}>{proj.name}</Text>
            {proj.liveUrl && <Link src={proj.liveUrl} style={{ fontSize: 9, color: '#64748b' }}>Live Demo</Link>}
          </View>
          {proj.description && (
            <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(proj.description)}</Html>
          )}
        </View>
      ))}
    </View>
  );
}

function CreativePdfEducation({ items, styles }: { items: Education[]; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeading title="Education" styles={styles} />
      {items.map((edu, idx) => (
        <View key={edu.id || idx} style={[styles.expCard, { marginBottom: 8 }]} wrap={false}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.roleText}>{edu.degree}</Text>
              <Text style={{ fontSize: 9.5, color: '#475569', fontWeight: 700, marginTop: 2 }}>{edu.institution}</Text>
            </View>
            <Text style={styles.dateBadge}>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function CreativePdfCerts({ items, styles }: { items: Certification[]; styles: any }) {
  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeading title="Certifications" styles={styles} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {items.map((c, idx) => (
          <View key={c.id || idx} style={[styles.projCard, { width: '48%', marginBottom: 0 }]}>
            <Text style={styles.roleText}>{c.name}</Text>
            {c.issuer && <Text style={{ fontSize: 8.5, color: '#64748b', marginTop: 2 }}>{c.issuer}</Text>}
          </View>
        ))}
      </View>
    </View>
  );
}

export function CreativePdfTemplate({ resume, resolvedLayout, qrCodeUrl }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize, fontFamily = 'Inter' } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale, themeColor);
  const hiddenSet = new Set(resolvedLayout?.hiddenSections ?? []);
  const sections = resolvedLayout?.columns[0]?.sectionIds ?? ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'];
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily }]}>
        <View style={styles.headerBox}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{p.name}</Text>
            {p.title && (
              <View style={styles.titlePill}>
                <Text style={styles.titleText}>{p.title}</Text>
              </View>
            )}
            <View style={styles.contactBox}>
              {p.email && <View style={styles.contactChip}><PdfMailIcon color={themeColor} size={9 * scale} /><Text>{p.email}</Text></View>}
              {p.phone && <View style={styles.contactChip}><PdfPhoneIcon color={themeColor} size={9 * scale} /><Text>{p.phone}</Text></View>}
              {p.location && <View style={styles.contactChip}><PdfMapPinIcon color={themeColor} size={9 * scale} /><Text>{p.location}</Text></View>}
              {p.website && <Link src={p.website} style={styles.contactChip}><PdfGlobeIcon color={themeColor} size={9 * scale} /><Text>{p.website.replace(/^https?:\/\//, '')}</Text></Link>}
              {p.linkedin && <Link src={p.linkedin} style={styles.contactChip}><PdfLinkedinIcon color={themeColor} size={9 * scale} /><Text>LinkedIn</Text></Link>}
              {p.github && <Link src={p.github} style={styles.contactChip}><PdfGithubIcon color={themeColor} size={9 * scale} /><Text>GitHub</Text></Link>}
            </View>
          </View>
          {qrCodeUrl && <Image src={qrCodeUrl} style={{ width: 60, height: 60, marginLeft: 16 }} />}
        </View>

        {sections.filter(id => !hiddenSet.has(id)).map(sectionId => {
          if (sectionId === 'summary' && p.summary) {
            return (
              <View key="summary" style={styles.section}>
                <SectionHeading title="About Me" styles={styles} />
                <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(p.summary)}</Html>
              </View>
            );
          }
          if (sectionId === 'experience') return <CreativePdfExperience key={sectionId} items={experience} fontFamily={fontFamily} styles={styles} />;
          if (sectionId === 'skills') return <CreativePdfSkills key={sectionId} skills={skills} styles={styles} />;
          if (sectionId === 'projects') return <CreativePdfProjects key={sectionId} items={projects} fontFamily={fontFamily} styles={styles} />;
          if (sectionId === 'education') return <CreativePdfEducation key={sectionId} items={education} styles={styles} />;
          if (sectionId === 'certifications') return <CreativePdfCerts key={sectionId} items={certifications} styles={styles} />;
          return null;
        })}
      </Page>
    </Document>
  );
}
