import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon, PdfExternalLinkIcon } from './PdfIcons';
import type { ResumeData } from '../../../types/resume';
import type { ResolvedLayout } from '../../../hooks/useResolvedLayout';

const createStyles = (scale: number) => StyleSheet.create({
  page: {
    backgroundColor: '#ffffff',
    flexDirection: 'column',
  },
  header: {
    paddingVertical: 24,
    paddingHorizontal: 30,
  },
  name: {
    fontSize: 24 * scale,
    fontWeight: 700,
    color: '#ffffff',
    marginBottom: 4,
  },
  title: {
    fontSize: 12 * scale,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  contactItem: {
    fontSize: 9 * scale,
    color: 'rgba(255,255,255,0.85)',
    textDecoration: 'none',
  },
  mainBody: {
    flexDirection: 'row',
    flexGrow: 1,
  },
  leftColumn: {
    flex: 1,
    paddingTop: 4,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  rightSidebar: {
    backgroundColor: '#f9fafb', // gray-50
    paddingTop: 4,
    paddingBottom: 24,
    paddingHorizontal: 18,
  },
  section: {
    marginTop: 20,
  },
  sectionHeading: {
    fontSize: 9 * scale,
    fontWeight: 700,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  sectionHeadingLine: {
    height: 2,
    width: 32,
    marginBottom: 12,
  },
  htmlContainer: {
    fontSize: 9 * scale,
    color: '#1f2937', // gray-800
    lineHeight: 1.4,
  },
  experienceItem: {
    flexDirection: 'row',
    marginTop: 16,
  },
  expTimeline: {
    width: 10,
    alignItems: 'center',
    marginRight: 12,
  },
  expDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: '#ffffff',
    marginTop: 2,
  },
  expLine: {
    width: 1.5,
    flex: 1,
    marginTop: 4,
  },
  expContent: {
    flex: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  role: {
    fontSize: 11 * scale,
    fontWeight: 700,
    color: '#111827', // gray-900
  },
  company: {
    fontSize: 9 * scale,
    fontWeight: 700,
    marginTop: 2,
  },
  date: {
    fontSize: 9 * scale,
    color: '#4b5563', // gray-600
  },
  location: {
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
    marginTop: 2,
    textAlign: 'right',
  },
  technologies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 6,
  },
  techBadge: {
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 2,
    fontSize: 7 * scale,
  },
  projItem: {
    marginTop: 12,
  },
  sidebarSection: {
    marginTop: 20,
  },
  sidebarCat: {
    fontSize: 8 * scale,
    fontWeight: 700,
    color: '#4b5563', // gray-600
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  skillRow: {
    marginTop: 6,
  },
  skillName: {
    fontSize: 9 * scale,
    color: '#111827', // gray-900
    fontWeight: 700,
    marginBottom: 2,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  eduItem: {
    marginTop: 12,
  },
  eduInst: {
    fontSize: 10 * scale,
    fontWeight: 700,
    color: '#111827', // gray-900
  },
  eduDeg: {
    fontSize: 9 * scale,
    color: '#1f2937', // gray-800
    marginTop: 2,
  },
  eduDate: {
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
    marginTop: 2,
  },
  certItem: {
    marginTop: 4,
  },
  certIssuer: {
    fontSize: 9 * scale,
    color: '#4b5563', // gray-600
    marginTop: 2,
  },
  qrFooter: {
    position: 'absolute',
    bottom: 24,
    left: 30,
    right: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  qrText: {
    fontSize: 8 * scale,
    color: '#6b7280',
    maxWidth: 200,
  }
});

const htmlStylesheet = StyleSheet.create({
  p: {
    margin: 0,
    marginBottom: 4,
  },
  ul: {
    margin: 0,
    paddingLeft: 12,
  },
  ol: {
    margin: 0,
    paddingLeft: 12,
  },
  li: {
    margin: 0,
    marginBottom: 2,
  }
});

function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!month) return dateStr;
  const d = new Date(Number(year), Number(month) - 1);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function cleanHtml(html: string) {
  if (!html) return '';
  return html.replace(/style=["'][^"']*["']/gi, '').replace(/class=["'][^"']*["']/gi, '');
}

function getLighterColor(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  
  const mixedR = Math.round(r * alpha + 255 * (1 - alpha));
  const mixedG = Math.round(g * alpha + 255 * (1 - alpha));
  const mixedB = Math.round(b * alpha + 255 * (1 - alpha));
  
  return `#${mixedR.toString(16).padStart(2, '0')}${mixedG.toString(16).padStart(2, '0')}${mixedB.toString(16).padStart(2, '0')}`;
}


interface Props {
  resume: ResumeData;
  resolvedLayout?: ResolvedLayout;
  qrCodeUrl?: string;
}

export function ModernPdfTemplate({ resume, resolvedLayout, qrCodeUrl }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale);
  
  const skillCategories = [...new Set(skills.map((s) => s.category))];
  const mainSections = resolvedLayout?.columns[0]?.sectionIds ?? ['summary', 'experience', 'projects'];
  const sidebarSections = resolvedLayout?.columns[1]?.sectionIds ?? ['skills', 'education', 'certifications'];
  const hiddenSet = new Set(resolvedLayout?.hiddenSections ?? []);

  const renderSection = (sectionId: string, isSidebar: boolean) => {
    switch (sectionId) {
      case 'summary':
        return p.summary ? (
          <View key="summary" style={styles.section}>
            <Text style={[styles.sectionHeading, { color: themeColor }]}>Summary</Text>
            {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
            <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(p.summary)}</Html>
          </View>
        ) : null;
      case 'experience': {
        if (experience.length === 0) return null;
        const renderExp = (exp: any) => (
          <View key={exp.id} style={styles.experienceItem} wrap={false}>
            <View style={styles.expTimeline}>
              <View style={[styles.expDot, { borderColor: themeColor }]} />
              <View style={[styles.expLine, { backgroundColor: getLighterColor(themeColor, 0.4) }]} />
            </View>
            <View style={styles.expContent}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.role}>{exp.role}</Text>
                  <Text style={[styles.company, { color: themeColor }]}>{exp.company}</Text>
                </View>
                <View style={{ width: 80, alignItems: 'flex-end' }}>
                  <Text style={styles.date}>
                    {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                  </Text>
                  {exp.location && <Text style={styles.location}>{exp.location}</Text>}
                </View>
              </View>
              {exp.description && (
                <View style={{ marginTop: 6 }}>
                  <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(exp.description)}</Html>
                </View>
              )}
              {exp.technologies.length > 0 && (
                <View style={styles.technologies}>
                  {exp.technologies.map((t: string) => (
                    <Text key={t} style={[styles.techBadge, { color: themeColor, backgroundColor: getLighterColor(themeColor, 0.15) }]}>
                      {t}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          </View>
        );
        return (
          <View key="experience" style={styles.section}>
            <View wrap={false}>
              <Text style={[styles.sectionHeading, { color: themeColor }]}>Experience</Text>
              {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
              {renderExp(experience[0])}
            </View>
            {experience.slice(1).map(renderExp)}
          </View>
        );
      }
      case 'projects': {
        if (projects.length === 0) return null;
        const renderProj = (proj: any) => (
          <View key={proj.id} style={styles.projItem} wrap={false}>
            <View style={styles.rowBetween}>
              <Text style={styles.role}>{proj.name}</Text>
              <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                {proj.liveUrl && <Link src={proj.liveUrl} style={styles.date}><PdfExternalLinkIcon color="#9ca3af" size={9 * scale} /></Link>}
                {proj.githubUrl && <Link src={proj.githubUrl} style={styles.date}><PdfGithubIcon color="#9ca3af" size={9 * scale} /></Link>}
              </View>
            </View>
            {proj.description && (
              <View style={{ marginTop: 4 }}>
                <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(proj.description)}</Html>
              </View>
            )}
            {proj.technologies.length > 0 && (
              <View style={styles.technologies}>
                {proj.technologies.map((t: string) => (
                  <Text key={t} style={[styles.techBadge, { color: themeColor, backgroundColor: getLighterColor(themeColor, 0.15) }]}>
                    {t}
                  </Text>
                ))}
              </View>
            )}
          </View>
        );
        return (
          <View key="projects" style={styles.section}>
            <View wrap={false}>
              <Text style={[styles.sectionHeading, { color: themeColor }]}>Projects</Text>
              {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
              {renderProj(projects[0])}
            </View>
            {projects.slice(1).map(renderProj)}
          </View>
        );
      }
      case 'skills': {
        if (skillCategories.length === 0) return null;
        const renderCat = (cat: string) => (
          <View key={cat} style={{ marginTop: 12 }}>
            <Text style={styles.sidebarCat}>{cat}</Text>
            {(!resume.skillsDisplayStyle || resume.skillsDisplayStyle === 'dots') && (
              <View>
                {skills
                  .filter((s) => s.category === cat)
                  .map((s) => (
                    <View key={s.id} style={styles.skillRow} wrap={false}>
                      <Text style={styles.skillName}>{s.name}</Text>
                      <View style={styles.dotsRow}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <View
                            key={i}
                            style={[
                              styles.dot,
                              { backgroundColor: i < s.level ? themeColor : '#e2e8f0' }
                            ]}
                          />
                        ))}
                      </View>
                    </View>
                  ))}
              </View>
            )}
            {resume.skillsDisplayStyle === 'comma' && (
              <Text style={{ fontSize: 9 * scale, color: '#1f2937', lineHeight: 1.4, marginTop: 2 }}>
                {skills.filter((s) => s.category === cat).map((s) => s.name).join(', ')}
              </Text>
            )}
            {resume.skillsDisplayStyle === 'pills' && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                {skills.filter((s) => s.category === cat).map((s) => (
                  <Text key={s.id} style={[styles.techBadge, { color: themeColor, backgroundColor: getLighterColor(themeColor, 0.15) }]}>
                    {s.name}
                  </Text>
                ))}
              </View>
            )}
          </View>
        );
        return (
          <View key="skills" style={styles.section}>
            <View wrap={false}>
              <Text style={[styles.sectionHeading, { color: themeColor }]}>Skills</Text>
              {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
              {renderCat(skillCategories[0])}
            </View>
            {skillCategories.slice(1).map(renderCat)}
          </View>
        );
      }
      case 'education': {
        if (education.length === 0) return null;
        const renderEdu = (edu: any) => (
          <View key={edu.id} style={styles.eduItem} wrap={false}>
            <Text style={styles.eduInst}>{edu.institution}</Text>
            <Text style={styles.eduDeg}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</Text>
            <Text style={styles.eduDate}>
              {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
            </Text>
            {edu.gpa && <Text style={styles.eduDate}>GPA: {edu.gpa}</Text>}
            {edu.description && (
              <View style={{ marginTop: 2 }}>
                <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(edu.description)}</Html>
              </View>
            )}
          </View>
        );
        return (
          <View key="education" style={styles.section}>
            <View wrap={false}>
              <Text style={[styles.sectionHeading, { color: themeColor }]}>Education</Text>
              {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
              {renderEdu(education[0])}
            </View>
            {education.slice(1).map(renderEdu)}
          </View>
        );
      }
      case 'certifications': {
        if (certifications.length === 0) return null;
        const renderCert = (c: any) => (
          <View key={c.id} style={styles.certItem} wrap={false}>
            <Text style={{ fontSize: 9 * scale, fontWeight: 700, color: '#111827' }}>{c.name}</Text>
            <Text style={styles.certIssuer}>{c.issuer}</Text>
            <Text style={styles.eduDate}>{formatDate(c.date)}</Text>
          </View>
        );
        return (
          <View key="certifications" style={styles.section}>
            <View wrap={false}>
              <Text style={[styles.sectionHeading, { color: themeColor }]}>Certifications</Text>
              {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
              {renderCert(certifications[0])}
            </View>
            {certifications.slice(1).map(renderCert)}
          </View>
        );
      }
      default: {
        const customSection = resume.customSections?.find(s => s.id === sectionId);
        if (customSection && customSection.items.length > 0) {
          const renderCustom = (item: any) => (
            <View key={item.id} style={styles.projItem} wrap={false}>
              {(item.title || item.subtitle || item.startDate || item.endDate) && (
                <View style={styles.rowBetween}>
                  <View>
                    {item.title && <Text style={styles.role}>{item.title}</Text>}
                    {item.subtitle && <Text style={[styles.company, { color: themeColor }]}>{item.subtitle}</Text>}
                  </View>
                  {(item.startDate || item.endDate) && (
                    <Text style={styles.date}>
                      {formatDate(item.startDate)} {item.endDate ? `– ${formatDate(item.endDate)}` : ''}
                    </Text>
                  )}
                </View>
              )}
              {item.description && (
                <View style={{ marginTop: 4 }}>
                  <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(item.description)}</Html>
                </View>
              )}
              {item.pills && item.pills.length > 0 && (
                <View style={styles.technologies}>
                  {item.pills.map((pill: string) => (
                    <Text key={pill} style={[styles.techBadge, { color: themeColor, backgroundColor: getLighterColor(themeColor, 0.15) }]}>
                      {pill}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          );
          return (
            <View key={customSection.id} style={styles.section}>
              <View wrap={false}>
                <Text style={[styles.sectionHeading, { color: themeColor }]}>{customSection.name}</Text>
                {!isSidebar && <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />}
                {renderCustom(customSection.items[0])}
              </View>
              {customSection.items.slice(1).map(renderCustom)}
            </View>
          );
        }
        return null;
      }
    }
  };

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily: resume.fontFamily || 'Ubuntu' }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: themeColor }]}>
          <Text style={styles.name}>{p.name || 'Your Name'}</Text>
          {p.title && <Text style={styles.title}>{p.title}</Text>}
          <View style={styles.contactRow}>
            {p.email && <Link src={`mailto:${p.email}`} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfMailIcon size={9 * scale} color="rgba(255,255,255,0.85)"/><Text>{p.email}</Text></Link>}
            {p.phone && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><PdfPhoneIcon size={9 * scale} color="rgba(255,255,255,0.85)"/><Text style={styles.contactItem}>{p.phone}</Text></View>}
            {p.location && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><PdfMapPinIcon size={9 * scale} color="rgba(255,255,255,0.85)"/><Text style={styles.contactItem}>{p.location}</Text></View>}
            {p.website && <Link src={p.website} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfGlobeIcon size={9 * scale} color="rgba(255,255,255,0.85)"/><Text>{p.website.replace(/^https?:\/\//, '')}</Text></Link>}
            {p.linkedin && <Link src={p.linkedin} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfLinkedinIcon size={9 * scale} color="rgba(255,255,255,0.85)"/><Text>LinkedIn</Text></Link>}
            {p.github && <Link src={p.github} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfGithubIcon size={9 * scale} color="rgba(255,255,255,0.85)"/><Text>GitHub</Text></Link>}
          </View>
        </View>

        <View style={styles.mainBody}>
          {/* Left column — main content */}
          <View style={[styles.leftColumn, { flex: resolvedLayout?.columnWidthRatios[0] ?? 2 }]}>
            {mainSections.filter(id => !hiddenSet.has(id)).map(id => renderSection(id, false))}
          </View>

          {/* Right sidebar */}
          <View style={[styles.rightSidebar, { flex: resolvedLayout?.columnWidthRatios[1] ?? 1 }]}>
            {sidebarSections.filter(id => !hiddenSet.has(id)).map(id => renderSection(id, true))}
          </View>
        </View>

        {/* QR Code Footer */}
        {qrCodeUrl && (
          <View style={styles.qrFooter} fixed render={({ pageNumber, totalPages }) => (
            pageNumber === totalPages ? (
              <>
                <Image src={qrCodeUrl} style={{ width: 40, height: 40 }} />
                <Text style={styles.qrText}>
                  Scan this QR code or open{' '}
                  <Link src={`https://zapcv.web.app/s/${resume.publicLink}`} style={{ color: themeColor, textDecoration: 'none' }}>
                    zapcv.web.app/s/{resume.publicLink}
                  </Link>
                  {' '}to view the live, up-to-date version of my portfolio.
                </Text>
              </>
            ) : null
          )} />
        )}
      </Page>
    </Document>
  );
}
