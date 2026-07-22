import { Document, Page, Text, View, StyleSheet, Link } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon, PdfExternalLinkIcon } from './PdfIcons';
import type { ResumeData } from '../../../types/resume';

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
    paddingVertical: 21,
    paddingHorizontal: 24,
  },
  rightSidebar: {
    width: 200,
    backgroundColor: '#f9fafb', // gray-50
    paddingVertical: 21,
    paddingHorizontal: 18,
  },
  section: {
    marginBottom: 20,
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
    marginBottom: 16,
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
    marginBottom: 12,
  },
  sidebarSection: {
    marginBottom: 20,
  },
  sidebarCat: {
    fontSize: 8 * scale,
    fontWeight: 700,
    color: '#4b5563', // gray-600
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  skillRow: {
    marginBottom: 6,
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
    marginBottom: 12,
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
    marginBottom: 8,
  },
  certIssuer: {
    fontSize: 9 * scale,
    color: '#4b5563', // gray-600
    marginTop: 2,
  },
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
}

export function ModernPdfTemplate({ resume }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale);
  
  const skillCategories = [...new Set(skills.map((s) => s.category))];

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
          <View style={styles.leftColumn}>
            {resume.sectionOrder?.filter(id => ['summary', 'experience', 'projects'].includes(id) || id.startsWith('custom-')).map((sectionId) => {
              switch (sectionId) {
                case 'summary':
                  return p.summary ? (
                    <View key="summary" style={styles.section}>
                      <Text style={[styles.sectionHeading, { color: themeColor }]}>Summary</Text>
                      <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                      <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(p.summary)}</Html>
                    </View>
                  ) : null;
                case 'experience':
                  return experience.length > 0 ? (
                    <View key="experience" style={styles.section}>
                      <Text style={[styles.sectionHeading, { color: themeColor }]}>Experience</Text>
                      <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                      
                      {experience.map((exp) => (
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
                                {exp.technologies.map((t) => (
                                  <Text key={t} style={[styles.techBadge, { color: themeColor, backgroundColor: getLighterColor(themeColor, 0.15) }]}>
                                    {t}
                                  </Text>
                                ))}
                              </View>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : null;
                case 'projects':
                  return projects.length > 0 ? (
                    <View key="projects" style={styles.section}>
                      <Text style={[styles.sectionHeading, { color: themeColor }]}>Projects</Text>
                      <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                      {projects.map((proj) => (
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
                              {proj.technologies.map((t) => (
                                <Text key={t} style={[styles.techBadge, { color: themeColor, backgroundColor: getLighterColor(themeColor, 0.15) }]}>
                                  {t}
                                </Text>
                              ))}
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  ) : null;
                default: {
                  const customSection = resume.customSections?.find(s => s.id === sectionId);
                  if (customSection && customSection.items.length > 0) {
                    return (
                      <View key={customSection.id} style={styles.section}>
                        <Text style={[styles.sectionHeading, { color: themeColor }]}>{customSection.name}</Text>
                        <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                        {customSection.items.map((item) => (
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
                                {item.pills.map((pill) => (
                                  <Text key={pill} style={[styles.techBadge, { borderColor: `${themeColor}40`, color: themeColor }]}>
                                    {pill}
                                  </Text>
                                ))}
                              </View>
                            )}
                          </View>
                        ))}
                      </View>
                    );
                  }
                  return null;
                }
              }
            })}
          </View>

          {/* Right sidebar */}
          <View style={styles.rightSidebar}>
            {resume.sectionOrder?.filter(id => ['skills', 'education', 'certifications'].includes(id)).map((sectionId) => {
              switch (sectionId) {
                case 'skills':
                  return skills.length > 0 ? (
                    <View key="skills" style={styles.sidebarSection}>
                      <Text style={[styles.sectionHeading, { color: themeColor }]}>Skills</Text>
                      {skillCategories.map((cat) => (
                        <View key={cat} style={{ marginBottom: 12 }}>
                          <Text style={styles.sidebarCat}>{cat}</Text>
                          {(!resume.skillsDisplayStyle || resume.skillsDisplayStyle === 'dots') && (
                            <View>
                              {skills
                                .filter((s) => s.category === cat)
                                .map((s) => (
                                  <View key={s.id} style={styles.skillRow}>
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
                      ))}
                    </View>
                  ) : null;
                case 'education':
                  return education.length > 0 ? (
                    <View key="education" style={styles.sidebarSection}>
                      <Text style={[styles.sectionHeading, { color: themeColor }]}>Education</Text>
                      {education.map((edu) => (
                        <View key={edu.id} style={styles.eduItem}>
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
                      ))}
                    </View>
                  ) : null;
                case 'certifications':
                  return certifications.length > 0 ? (
                    <View key="certifications" style={styles.sidebarSection}>
                      <Text style={[styles.sectionHeading, { color: themeColor }]}>Certifications</Text>
                      {certifications.map((c) => (
                        <View key={c.id} style={styles.certItem}>
                          <Text style={{ fontSize: 9 * scale, fontWeight: 700, color: '#111827' }}>{c.name}</Text>
                          <Text style={styles.certIssuer}>{c.issuer}</Text>
                          <Text style={styles.eduDate}>{formatDate(c.date)}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null;
                default:
                  return null;
              }
            })}
          </View>
        </View>
      </Page>
    </Document>
  );
}
