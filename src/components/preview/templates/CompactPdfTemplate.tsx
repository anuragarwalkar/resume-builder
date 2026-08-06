import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon } from './PdfIcons';
import type { ResumeData } from '../../../types/resume';
import { resolveLayout } from '../../../hooks/useResolvedLayout';
import { formatDate, cleanHtml, getLighterColor } from '../../../utils/templateHelpers';

interface Props {
  resume: ResumeData;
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
  mainTitle: { fontSize: 11 * scale, fontWeight: 700, textTransform: 'uppercase', color: themeColor, borderBottomWidth: 1.5, borderBottomColor: getLighterColor(themeColor, 0.3), paddingBottom: 3, marginBottom: 10 },
  
  section: { marginBottom: 16 },
  itemContainer: { marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  
  sidebarRoleText: { fontSize: 10.5 * scale, fontWeight: 700, color: '#ffffff' },
  sidebarCompanyText: { fontSize: 9.5 * scale, fontWeight: 700, color: 'rgba(255,255,255,0.8)' },
  sidebarDateText: { fontSize: 8.5 * scale, color: 'rgba(255,255,255,0.6)', fontWeight: 700 },
  sidebarDescText: { fontSize: 9 * scale, color: 'rgba(255,255,255,0.8)', lineHeight: 1.35, marginTop: 3 },
  sidebarTechBadge: { fontSize: 7.5 * scale, color: '#ffffff', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 4, paddingVertical: 1.5, borderRadius: 2 },
  
  mainRoleText: { fontSize: 10.5 * scale, fontWeight: 700, color: '#0f172a' },
  mainCompanyText: { fontSize: 10.5 * scale, fontWeight: 700, color: themeColor },
  mainDateText: { fontSize: 8.5 * scale, color: '#64748b', fontWeight: 700 },
  mainDescText: { fontSize: 9 * scale, color: '#374151', lineHeight: 1.35, marginTop: 3 },
  mainTechBadge: { fontSize: 7.5 * scale, color: '#475569', backgroundColor: '#f3f4f6', paddingHorizontal: 4, paddingVertical: 1.5, borderRadius: 2 },
  
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginTop: 4 },
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 },
  skillCatMain: { fontSize: 8.5 * scale, fontWeight: 700, color: '#6b7280', marginBottom: 3 },
  skillCatSide: { fontSize: 8.5 * scale, fontWeight: 700, color: 'rgba(255,255,255,0.7)', marginBottom: 3 }
});

export function CompactPdfTemplate({ resume, qrCodeUrl }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize, fontFamily = 'Inter' } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale, themeColor);
  const resolvedLayout = resolveLayout(resume);
  const hiddenSet = new Set(resolvedLayout.hiddenSections);
  const skillCategories = [...new Set(skills.map(s => s.category))];

  const renderSectionTitle = (title: string, isSidebar: boolean) => (
    <Text style={isSidebar ? styles.sidebarTitle : styles.mainTitle}>{title}</Text>
  );

  const renderSections = (colIdx: number, isSidebar: boolean) => {
    const colIds = resolvedLayout.columns[colIdx]?.sectionIds || [];
    
    return colIds.filter(id => !hiddenSet.has(id)).map((sectionId) => {
      switch (sectionId) {
        case 'summary':
          return p.summary ? (
            <View key="summary" style={styles.section}>
              {renderSectionTitle('Professional Summary', isSidebar)}
              <Html style={[isSidebar ? styles.sidebarDescText : styles.mainDescText, { fontFamily }]} stylesheet={{ p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } }}>{cleanHtml(p.summary)}</Html>
            </View>
          ) : null;

        case 'experience':
          return experience.length > 0 ? (
            <View key="experience" style={styles.section}>
              {renderSectionTitle('Work Experience', isSidebar)}
              {experience.map((exp, idx) => (
                <View key={exp.id || idx} style={styles.itemContainer} wrap={false}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                      <Text style={isSidebar ? styles.sidebarRoleText : styles.mainRoleText}>{exp.role}</Text>
                      <Text style={{ marginHorizontal: 4, color: isSidebar ? 'rgba(255,255,255,0.6)' : '#9ca3af' }}>|</Text>
                      <Text style={isSidebar ? styles.sidebarCompanyText : styles.mainCompanyText}>{exp.company}</Text>
                    </View>
                    <Text style={isSidebar ? styles.sidebarDateText : styles.mainDateText}>{formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}</Text>
                  </View>
                  {exp.description && <Html style={[isSidebar ? styles.sidebarDescText : styles.mainDescText, { fontFamily }]} stylesheet={{ p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } }}>{cleanHtml(exp.description)}</Html>}
                  {exp.technologies.length > 0 && (
                    <View style={styles.techRow}>
                      {exp.technologies.map(t => <Text key={t} style={isSidebar ? styles.sidebarTechBadge : styles.mainTechBadge}>{t}</Text>)}
                    </View>
                  )}
                </View>
              ))}
            </View>
          ) : null;

        case 'projects':
          return projects.length > 0 ? (
            <View key="projects" style={styles.section}>
              {renderSectionTitle('Projects', isSidebar)}
              {projects.map((proj, idx) => (
                <View key={proj.id || idx} style={styles.itemContainer} wrap={false}>
                  <View style={styles.rowBetween}>
                    <Text style={isSidebar ? styles.sidebarRoleText : styles.mainRoleText}>{proj.name}</Text>
                    {proj.liveUrl && <Link src={proj.liveUrl} style={isSidebar ? styles.sidebarDateText : styles.mainDateText}>Live Demo</Link>}
                  </View>
                  {proj.description && <Html style={[isSidebar ? styles.sidebarDescText : styles.mainDescText, { fontFamily }]} stylesheet={{ p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } }}>{cleanHtml(proj.description)}</Html>}
                </View>
              ))}
            </View>
          ) : null;

        case 'education':
          return education.length > 0 ? (
            <View key="education" style={styles.section}>
              {renderSectionTitle('Education', isSidebar)}
              {education.map((edu, idx) => (
                <View key={edu.id || idx} style={styles.itemContainer} wrap={false}>
                  <Text style={isSidebar ? styles.sidebarRoleText : styles.mainRoleText}>{edu.degree}</Text>
                  <Text style={isSidebar ? styles.sidebarCompanyText : styles.mainCompanyText}>{edu.institution}</Text>
                  <Text style={isSidebar ? styles.sidebarDateText : styles.mainDateText}>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</Text>
                  {edu.gpa && <Text style={isSidebar ? styles.sidebarDateText : styles.mainDateText}>GPA: {edu.gpa}</Text>}
                </View>
              ))}
            </View>
          ) : null;

        case 'skills':
          return skills.length > 0 ? (
            <View key="skills" style={styles.section}>
              {renderSectionTitle('Skills', isSidebar)}
              {skillCategories.map((cat, idx) => (
                <View key={cat || idx} style={{ marginBottom: 6 }} wrap={false}>
                  <Text style={isSidebar ? styles.skillCatSide : styles.skillCatMain}>{cat}</Text>
                  <View style={styles.skillRow}>
                    {skills.filter(s => s.category === cat).map(s => (
                      <Text key={s.id} style={isSidebar ? styles.sidebarTechBadge : styles.mainTechBadge}>{s.name}</Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ) : null;

        case 'certifications':
          return certifications.length > 0 ? (
            <View key="certifications" style={styles.section}>
              {renderSectionTitle('Certifications', isSidebar)}
              {certifications.map((c, idx) => (
                <View key={c.id || idx} style={{ marginBottom: 6 }} wrap={false}>
                  <Text style={isSidebar ? styles.sidebarRoleText : styles.mainRoleText}>{c.name}</Text>
                  {c.issuer && <Text style={isSidebar ? styles.sidebarCompanyText : styles.mainCompanyText}>{c.issuer}</Text>}
                  {c.date && <Text style={isSidebar ? styles.sidebarDateText : styles.mainDateText}>{formatDate(c.date)}</Text>}
                </View>
              ))}
            </View>
          ) : null;

        default: {
          const customSection = resume.customSections?.find(s => s.id === sectionId);
          if (!customSection || customSection.items.length === 0) return null;

          return (
            <View key={customSection.id} style={styles.section}>
              {renderSectionTitle(customSection.name, isSidebar)}
              {customSection.items.map((item, idx) => (
                <View key={item.id || idx} style={styles.itemContainer} wrap={false}>
                  {(item.title || item.subtitle || item.startDate || item.endDate) && (
                    <View style={styles.rowBetween}>
                      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                        {item.title && <Text style={isSidebar ? styles.sidebarRoleText : styles.mainRoleText}>{item.title}</Text>}
                        {item.title && item.subtitle && <Text style={{ marginHorizontal: 4, color: isSidebar ? 'rgba(255,255,255,0.6)' : '#9ca3af' }}>|</Text>}
                        {item.subtitle && <Text style={isSidebar ? styles.sidebarCompanyText : styles.mainCompanyText}>{item.subtitle}</Text>}
                      </View>
                      {(item.startDate || item.endDate) && (
                        <Text style={isSidebar ? styles.sidebarDateText : styles.mainDateText}>
                          {formatDate(item.startDate)} {item.endDate ? `– ${formatDate(item.endDate)}` : ''}
                        </Text>
                      )}
                    </View>
                  )}
                  {item.description && <Html style={[isSidebar ? styles.sidebarDescText : styles.mainDescText, { fontFamily }]} stylesheet={{ p: { margin: 0, padding: 0, marginBottom: 4 }, ul: { margin: 0, paddingLeft: 12 }, li: { marginBottom: 2 } }}>{cleanHtml(item.description)}</Html>}
                  {item.pills && item.pills.length > 0 && (
                    <View style={styles.techRow}>
                      {item.pills.map(t => <Text key={t} style={isSidebar ? styles.sidebarTechBadge : styles.mainTechBadge}>{t}</Text>)}
                    </View>
                  )}
                </View>
              ))}
            </View>
          );
        }
      }
    });
  };

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily }]}>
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

          {renderSections(0, true)}
        </View>
        <View style={styles.main}>
          {renderSections(1, false)}
        </View>
      </Page>
    </Document>
  );
}
