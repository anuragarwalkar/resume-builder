import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import Html from 'react-pdf-html';
import { PdfMailIcon, PdfPhoneIcon, PdfMapPinIcon, PdfGlobeIcon, PdfLinkedinIcon, PdfGithubIcon, PdfExternalLinkIcon } from './PdfIcons';
import type { ResumeData } from '../../../types/resume';
import type { ResolvedLayout } from '../../../hooks/useResolvedLayout';

const createStyles = (scale: number) => StyleSheet.create({
  page: {
    paddingVertical: 24,
    paddingHorizontal: 30,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 2,
    alignItems: 'center',
  },
  name: {
    fontSize: 24 * scale,
    fontWeight: 700,
    color: '#000000', // black
    marginBottom: 4,
  },
  title: {
    fontSize: 12 * scale,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  contactItem: {
    fontSize: 9 * scale,
    color: '#374151', // gray-700
    textDecoration: 'none',
  },
  section: {
    marginBottom: 16,
  },
  sectionHeadingContainer: {
    marginBottom: 8,
  },
  sectionHeading: {
    fontSize: 10 * scale,
    fontWeight: 700,
    textTransform: 'uppercase',
    color: '#111827', // gray-900
    marginBottom: 4,
  },
  sectionHeadingLine: {
    height: 1,
  },
  experienceItem: {
    marginBottom: 12,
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
  issuer: {
    fontSize: 9 * scale,
    marginTop: 2,
  },
  date: {
    fontSize: 9 * scale,
    color: '#4b5563', // gray-600
  },
  description: {
    fontSize: 9 * scale,
    color: '#1f2937', // gray-800
    marginTop: 4,
    lineHeight: 1.4,
  },
  htmlContainer: {
    fontSize: 9 * scale,
    color: '#1f2937', // gray-800
    lineHeight: 1.4,
  },
  technologies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 6,
  },
  techBadge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderWidth: 1,
    borderRadius: 2,
    fontSize: 8 * scale,
  },
  skillRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  skillCat: {
    width: 100,
    fontSize: 9 * scale,
    fontWeight: 700,
    color: '#111827', // gray-900
  },
  skillList: {
    flex: 1,
    fontSize: 9 * scale,
    color: '#1f2937', // gray-800
  },
  qrFooter: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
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

export function ClassicPdfTemplate({ resume, resolvedLayout, qrCodeUrl }: Props) {
  const { personal: p, experience, education, skills, projects, certifications, themeColor, fontSize } = resume;
  const scale = fontSize === 'small' ? 0.9 : fontSize === 'large' ? 1.1 : 1;
  const styles = createStyles(scale);
  const sections = resolvedLayout?.columns[0]?.sectionIds ?? resume.sectionOrder ?? [];
  const hiddenSet = new Set(resolvedLayout?.hiddenSections ?? []);
  
  const skillCategories = [...new Set(skills.map((s) => s.category))];

  return (
    <Document>
      <Page size="A4" style={[styles.page, { fontFamily: resume.fontFamily || 'Ubuntu' }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: themeColor }]}>
          <Text style={styles.name}>{p.name || 'Your Name'}</Text>
          {p.title && (
            <Text style={[styles.title, { color: themeColor }]}>{p.title}</Text>
          )}
          <View style={styles.contactRow}>
            {p.email && <Link src={`mailto:${p.email}`} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfMailIcon size={9 * scale}/><Text>{p.email}</Text></Link>}
            {p.phone && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><PdfPhoneIcon size={9 * scale}/><Text style={styles.contactItem}>{p.phone}</Text></View>}
            {p.location && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><PdfMapPinIcon size={9 * scale}/><Text style={styles.contactItem}>{p.location}</Text></View>}
            {p.website && <Link src={p.website} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfGlobeIcon size={9 * scale}/><Text>{p.website.replace(/^https?:\/\//, '')}</Text></Link>}
            {p.linkedin && <Link src={p.linkedin} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfLinkedinIcon size={9 * scale}/><Text>LinkedIn</Text></Link>}
            {p.github && <Link src={p.github} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfGithubIcon size={9 * scale}/><Text>GitHub</Text></Link>}
          </View>
        </View>

        {/* Dynamic Sections */}
        {sections.filter(id => !hiddenSet.has(id)).map((sectionId) => {
          switch (sectionId) {
            case 'summary':
              return p.summary ? (
                <View key="summary" style={styles.section}>
                  <View style={styles.sectionHeadingContainer}>
                    <Text style={styles.sectionHeading}>Summary</Text>
                    <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                  </View>
                  <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(p.summary)}</Html>
                </View>
              ) : null;

            case 'skills':
              return skills.length > 0 ? (
                <View key="skills" style={styles.section}>
                  <View style={styles.sectionHeadingContainer}>
                    <Text style={styles.sectionHeading}>Skills</Text>
                    <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                  </View>
                  {skillCategories.map((cat) => (
                    <View key={cat} style={styles.skillRow} wrap={false}>
                      <Text style={styles.skillCat}>{cat}</Text>
                      {resume.skillsDisplayStyle === 'pills' ? (
                        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                          {skills.filter((s) => s.category === cat).map((s) => (
                            <Text key={s.id} style={{ fontSize: 8 * scale, paddingHorizontal: 4, paddingVertical: 2, borderRadius: 2, backgroundColor: '#f3f4f6', color: '#374151' }}>
                              {s.name}
                            </Text>
                          ))}
                        </View>
                      ) : (
                        <Text style={styles.skillList}>
                          {skills.filter((s) => s.category === cat).map((s) => s.name).join(resume.skillsDisplayStyle === 'comma' ? ', ' : ' · ')}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              ) : null;

            case 'experience':
              return experience.length > 0 ? (
                <View key="experience" style={styles.section}>
                  <View style={styles.sectionHeadingContainer}>
                    <Text style={styles.sectionHeading}>Experience</Text>
                    <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                  </View>
                  {experience.map((exp) => (
                    <View key={exp.id} style={styles.experienceItem} wrap={false}>
                      <View style={styles.rowBetween}>
                        <View>
                          <Text style={styles.role}>{exp.role}</Text>
                          <Text style={[styles.company, { color: themeColor }]}>
                            {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                          </Text>
                        </View>
                        <Text style={styles.date}>
                          {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                        </Text>
                      </View>
                      {exp.description && (
                        <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(exp.description)}</Html>
                      )}
                      {exp.technologies.length > 0 && (
                        <View style={styles.technologies}>
                          {exp.technologies.map((t) => (
                            <Text key={t} style={[styles.techBadge, { color: themeColor, borderColor: getLighterColor(themeColor, 0.4) }]}>
                              {t}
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
                <View key="education" style={styles.section}>
                  <View style={styles.sectionHeadingContainer}>
                    <Text style={styles.sectionHeading}>Education</Text>
                    <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                  </View>
                  {education.map((edu) => (
                    <View key={edu.id} style={styles.experienceItem} wrap={false}>
                      <View style={styles.rowBetween}>
                        <View>
                          <Text style={styles.role}>{edu.institution}</Text>
                          <Text style={styles.description}>
                            {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                          </Text>
                          {edu.gpa && <Text style={styles.description}>GPA: {edu.gpa}</Text>}
                        </View>
                        <Text style={styles.date}>
                          {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                        </Text>
                      </View>
                      {edu.description && (
                        <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(edu.description)}</Html>
                      )}
                    </View>
                  ))}
                </View>
              ) : null;

            case 'projects':
              return projects.length > 0 ? (
                <View key="projects" style={styles.section}>
                  <View style={styles.sectionHeadingContainer}>
                    <Text style={styles.sectionHeading}>Projects</Text>
                    <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                  </View>
                  {projects.map((proj) => (
                    <View key={proj.id} style={styles.experienceItem} wrap={false}>
                      <View style={styles.rowBetween}>
                        <Text style={styles.role}>{proj.name}</Text>
                        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                          {proj.liveUrl && <Link src={proj.liveUrl} style={styles.date}><PdfExternalLinkIcon color="#9ca3af" size={9 * scale} /></Link>}
                          {proj.githubUrl && <Link src={proj.githubUrl} style={styles.date}><PdfGithubIcon color="#9ca3af" size={9 * scale} /></Link>}
                        </View>
                      </View>
                      {proj.description && (
                        <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(proj.description)}</Html>
                      )}
                      {proj.technologies.length > 0 && (
                        <View style={styles.technologies}>
                          {proj.technologies.map((t) => (
                            <Text key={t} style={[styles.techBadge, { color: themeColor, borderColor: getLighterColor(themeColor, 0.4) }]}>
                              {t}
                            </Text>
                          ))}
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              ) : null;

            case 'certifications':
              return certifications.length > 0 ? (
                <View key="certifications" style={styles.section}>
                  <View style={styles.sectionHeadingContainer}>
                    <Text style={styles.sectionHeading}>Certifications</Text>
                    <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                  </View>
                  {certifications.map((c) => (
                    <View key={c.id} style={{ marginBottom: 6 }} wrap={false}>
                      <View style={styles.rowBetween}>
                        <View>
                          <Text style={styles.role}>{c.name}</Text>
                          <Text style={styles.issuer}>{c.issuer}</Text>
                        </View>
                        <Text style={styles.date}>{formatDate(c.date)}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null;

            default: {
              const customSection = resume.customSections?.find(s => s.id === sectionId);
              if (customSection && customSection.items.length > 0) {
                return (
                  <View key={customSection.id} style={styles.section}>
                    <View style={styles.sectionHeadingContainer}>
                      <Text style={styles.sectionHeading}>{customSection.name}</Text>
                      <View style={[styles.sectionHeadingLine, { backgroundColor: themeColor }]} />
                    </View>
                    {customSection.items.map((item) => (
                      <View key={item.id} style={styles.experienceItem} wrap={false}>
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
                          <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(item.description)}</Html>
                        )}
                        {item.pills && item.pills.length > 0 && (
                          <View style={styles.technologies}>
                            {item.pills.map((pill) => (
                              <Text key={pill} style={[styles.techBadge, { borderColor: getLighterColor(themeColor, 0.4), color: themeColor }]}>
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
