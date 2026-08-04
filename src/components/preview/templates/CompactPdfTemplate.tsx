import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon } from './PdfIcons';
import type { ResumeData } from '../../../types/resume';
import type { ResolvedLayout } from '../../../hooks/useResolvedLayout';
import { formatDate, cleanHtml, getLighterColor } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
  resolvedLayout?: ResolvedLayout;
  qrCodeUrl?: string;
}

const createStyles = (scale: number, themeColor: string) => StyleSheet.create({
  page: { backgroundColor: '#ffffff', flexDirection: 'row' },
  sidebar: { width: '35%', backgroundColor: themeColor, padding: 24, color: '#ffffff' },
  main: { width: '65%', padding: 26, backgroundColor: '#ffffff', color: '#1f2937' },
  name: { fontSize: 22 * scale, fontWeight: 700, color: '#ffffff', marginBottom: 4 },
  title: { fontSize: 11 * scale, color: 'rgba(255,255,255,0.85)', marginBottom: 16, fontWeight: 700 },
  contactCol: { flexDirection: 'column', gap: 6, marginBottom: 20 },
  contactItem: { fontSize: 8.5 * scale, color: 'rgba(255,255,255,0.9)', textDecoration: 'none', flexDirection: 'row', alignItems: 'center', gap: 6 },
  sidebarTitle: { fontSize: 9.5 * scale, fontWeight: 700, textTransform: 'uppercase', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.3)', paddingBottom: 4, marginBottom: 8 },
  sidebarSection: { marginBottom: 16 },
  mainTitle: { fontSize: 11 * scale, fontWeight: 700, textTransform: 'uppercase', color: themeColor, borderBottomWidth: 1.5, borderBottomColor: getLighterColor(themeColor, 0.3), paddingBottom: 3, marginBottom: 10 },
  mainSection: { marginBottom: 16 },
  itemContainer: { marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  roleText: { fontSize: 10.5 * scale, fontWeight: 700, color: '#0f172a' },
  companyText: { fontSize: 10.5 * scale, fontWeight: 700, color: themeColor },
  dateText: { fontSize: 8.5 * scale, color: '#64748b', fontWeight: 700 },
  descText: { fontSize: 9 * scale, color: '#374151', lineHeight: 1.35, marginTop: 3 },
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginTop: 4 },
  techBadge: { fontSize: 7.5 * scale, color: '#475569', backgroundColor: '#f3f4f6', paddingHorizontal: 4, paddingVertical: 1.5, borderRadius: 2 },
  skillPill: { fontSize: 8 * scale, backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 2 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 }
});

function SidebarContent({ resume, styles, scale, qrCodeUrl }: { resume: ResumeData; styles: any; scale: number; qrCodeUrl?: string }) {
  const { personal: p, skills, education, certifications } = resume;
  const categories = [...new Set(skills.map(s => s.category))];

  return (
    <View style={styles.sidebar}>
      {qrCodeUrl && <Image src={qrCodeUrl} style={{ width: 50, height: 50, marginBottom: 12, alignSelf: 'flex-start' }} />}
      <Text style={styles.name}>{p.name}</Text>
      {p.title && <Text style={styles.title}>{p.title}</Text>}

      <View style={styles.contactCol}>
        {p.email && <View style={styles.contactItem}><PdfMailIcon color="#ffffff" size={9 * scale} /><Text style={{ flex: 1 }}>{p.email}</Text></View>}
        {p.phone && <View style={styles.contactItem}><PdfPhoneIcon color="#ffffff" size={9 * scale} /><Text style={{ flex: 1 }}>{p.phone}</Text></View>}
        {p.location && <View style={styles.contactItem}><PdfMapPinIcon color="#ffffff" size={9 * scale} /><Text style={{ flex: 1 }}>{p.location}</Text></View>}
        {p.website && <Link src={p.website} style={styles.contactItem}><PdfGlobeIcon color="#ffffff" size={9 * scale} /><Text style={{ flex: 1 }}>{p.website.replace(/^https?:\/\//, '')}</Text></Link>}
        {p.linkedin && <Link src={p.linkedin} style={styles.contactItem}><PdfLinkedinIcon color="#ffffff" size={9 * scale} /><Text style={{ flex: 1 }}>LinkedIn</Text></Link>}
        {p.github && <Link src={p.github} style={styles.contactItem}><PdfGithubIcon color="#ffffff" size={9 * scale} /><Text style={{ flex: 1 }}>GitHub</Text></Link>}
      </View>

      {skills.length > 0 && (
        <View style={styles.sidebarSection}>
          <Text style={styles.sidebarTitle}>Skills</Text>
          {categories.map((cat, idx) => (
            <View key={cat || idx} style={{ marginBottom: 6 }}>
              <Text style={{ fontSize: 8.5 * scale, fontWeight: 700, opacity: 0.8, marginBottom: 3 }}>{cat}</Text>
              <View style={styles.skillRow}>
                {skills.filter(s => s.category === cat).map(s => (
                  <Text key={s.id} style={styles.skillPill}>{s.name}</Text>
                ))}
              </View>
            </View>
          ))}
        </View>
      )}

      {education.length > 0 && (
        <View style={styles.sidebarSection}>
          <Text style={styles.sidebarTitle}>Education</Text>
          {education.map((edu, idx) => (
            <View key={edu.id || idx} style={{ marginBottom: 8 }}>
              <Text style={{ fontSize: 9.5 * scale, fontWeight: 700 }}>{edu.degree}</Text>
              <Text style={{ fontSize: 8.5 * scale, opacity: 0.9 }}>{edu.institution}</Text>
              <Text style={{ fontSize: 7.5 * scale, opacity: 0.7 }}>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</Text>
            </View>
          ))}
        </View>
      )}

      {certifications.length > 0 && (
        <View style={styles.sidebarSection}>
          <Text style={styles.sidebarTitle}>Certifications</Text>
          {certifications.map((c, idx) => (
            <View key={c.id || idx} style={{ marginBottom: 6 }}>
              <Text style={{ fontSize: 9 * scale, fontWeight: 700 }}>{c.name}</Text>
              {c.issuer && <Text style={{ fontSize: 8 * scale, opacity: 0.8 }}>{c.issuer}</Text>}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function MainContent({ resume, styles, fontFamily }: { resume: ResumeData; styles: any; fontFamily: string }) {
  const { personal: p, experience, projects } = resume;
  const stylesheet = { p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } };

  return (
    <View style={styles.main}>
      {p.summary && (
        <View style={styles.mainSection}>
          <Text style={styles.mainTitle}>Professional Summary</Text>
          <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(p.summary)}</Html>
        </View>
      )}

      {experience.length > 0 && (
        <View style={styles.mainSection}>
          <Text style={styles.mainTitle}>Work Experience</Text>
          {experience.map((exp, idx) => (
            <View key={exp.id || idx} style={styles.itemContainer} wrap={false}>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <Text style={styles.roleText}>{exp.role}</Text>
                  <Text style={{ marginHorizontal: 4, color: '#9ca3af' }}>|</Text>
                  <Text style={styles.companyText}>{exp.company}</Text>
                </View>
                <Text style={styles.dateText}>{formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}</Text>
              </View>
              {exp.description && <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(exp.description)}</Html>}
              {exp.technologies.length > 0 && (
                <View style={styles.techRow}>
                  {exp.technologies.map(t => <Text key={t} style={styles.techBadge}>{t}</Text>)}
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {projects.length > 0 && (
        <View style={styles.mainSection}>
          <Text style={styles.mainTitle}>Projects</Text>
          {projects.map((proj, idx) => (
            <View key={proj.id || idx} style={styles.itemContainer} wrap={false}>
              <View style={styles.rowBetween}>
                <Text style={styles.roleText}>{proj.name}</Text>
                {proj.liveUrl && <Link src={proj.liveUrl} style={styles.dateText}>Live Demo</Link>}
              </View>
              {proj.description && <Html style={[styles.descText, { fontFamily }]} stylesheet={stylesheet}>{cleanHtml(proj.description)}</Html>}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export function CompactPdfTemplate({ resume, qrCodeUrl }: Props) {
  const { themeColor, fontSize, fontFamily = 'Inter' } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale, themeColor);

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily }]}>
        <SidebarContent resume={resume} styles={styles} scale={scale} qrCodeUrl={qrCodeUrl} />
        <MainContent resume={resume} styles={styles} fontFamily={fontFamily} />
      </Page>
    </Document>
  );
}
