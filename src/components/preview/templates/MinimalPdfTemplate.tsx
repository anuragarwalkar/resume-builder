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
    marginBottom: 24,
  },
  name: {
    fontSize: 28 * scale,
    fontWeight: 400,
    color: '#000000', // black
    marginBottom: 4,
  },
  title: {
    fontSize: 10 * scale,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  contactItem: {
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
    textDecoration: 'none',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeading: {
    fontSize: 8 * scale,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 12,
  },
  htmlContainer: {
    fontSize: 9 * scale,
    color: '#1f2937', // gray-800
    lineHeight: 1.5,
    fontStyle: 'italic',
  },
  experienceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  expLeft: {
    flex: 1,
    paddingRight: 16,
  },
  expRight: {
    width: 80,
    alignItems: 'flex-end',
  },
  role: {
    fontSize: 10 * scale,
    fontWeight: 700,
    color: '#111827', // gray-900
  },
  company: {
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
    marginTop: 2,
  },
  descriptionContainer: {
    marginTop: 6,
    fontSize: 8 * scale,
    color: '#1f2937', // gray-800
    lineHeight: 1.4,
  },
  date: {
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
  },
  technologies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 6,
  },
  techBadge: {
    fontSize: 7 * scale,
    color: '#6b7280', // gray-500
  },
  skillRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  skillCat: {
    width: 80,
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
  },
  skillList: {
    flex: 1,
    fontSize: 8 * scale,
    color: '#1f2937', // gray-800
  },
  certItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  certName: {
    fontSize: 8 * scale,
    fontWeight: 700,
    color: '#111827', // gray-900
  },
  certIssuer: {
    fontSize: 8 * scale,
    color: '#6b7280', // gray-500
    marginLeft: 4,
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

export function MinimalPdfTemplate({ resume, resolvedLayout, qrCodeUrl }: Props) {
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
        <View style={styles.header}>
          <Text style={styles.name}>{p.name || 'Your Name'}</Text>
          {p.title && <Text style={[styles.title, { color: themeColor }]}>{p.title}</Text>}
          <View style={styles.contactRow}>
            {p.email && <Link src={`mailto:${p.email}`} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfMailIcon size={8 * scale}/><Text>{p.email}</Text></Link>}
            {p.phone && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><PdfPhoneIcon size={8 * scale}/><Text style={styles.contactItem}>{p.phone}</Text></View>}
            {p.location && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><PdfMapPinIcon size={8 * scale}/><Text style={styles.contactItem}>{p.location}</Text></View>}
            {p.website && <Link src={p.website} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfGlobeIcon size={8 * scale}/><Text>{p.website.replace(/^https?:\/\//, '')}</Text></Link>}
            {p.linkedin && <Link src={p.linkedin} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfLinkedinIcon size={8 * scale}/><Text>LinkedIn</Text></Link>}
            {p.github && <Link src={p.github} style={[styles.contactItem, { flexDirection: 'row', alignItems: 'center', gap: 3 }]}><PdfGithubIcon size={8 * scale}/><Text>GitHub</Text></Link>}
          </View>
        </View>

        {/* Dynamic Sections */}
        {sections.filter(id => !hiddenSet.has(id)).map((sectionId) => {
          switch (sectionId) {
            case 'summary':
              return p.summary ? (
                <View key="summary" style={styles.section}>
                  <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(p.summary)}</Html>
                </View>
              ) : null;
            
            case 'experience':
              return experience.length > 0 ? (
                <View key="experience" style={styles.section}>
                  <Text style={[styles.sectionHeading, { color: themeColor }]}>Experience</Text>
                  {experience.map((exp) => (
                    <View key={exp.id} style={styles.experienceItem} wrap={false}>
                      <View style={styles.expLeft}>
                        <Text style={styles.role}>{exp.role}</Text>
                        <Text style={styles.company}>
                          {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                        </Text>
                        {exp.description && (
                          <View style={styles.descriptionContainer}>
                            <Html style={{ fontFamily: resume.fontFamily || 'Ubuntu' }} stylesheet={htmlStylesheet}>{cleanHtml(exp.description)}</Html>
                          </View>
                        )}
                        {exp.technologies.length > 0 && (
                          <View style={styles.technologies}>
                            {exp.technologies.map((t) => (
                              <Text key={t} style={styles.techBadge}>{t}</Text>
                            ))}
                          </View>
                        )}
                      </View>
                      <View style={styles.expRight}>
                        <Text style={styles.date}>{formatDate(exp.startDate)}</Text>
                        <Text style={styles.date}>{exp.current ? 'Present' : formatDate(exp.endDate)}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null;
            
            case 'education':
              return education.length > 0 ? (
                <View key="education" style={styles.section}>
                  <Text style={[styles.sectionHeading, { color: themeColor }]}>Education</Text>
                  {education.map((edu) => (
                    <View key={edu.id} style={styles.experienceItem} wrap={false}>
                      <View style={styles.expLeft}>
                        <Text style={styles.role}>{edu.institution}</Text>
                        <Text style={styles.company}>
                          {edu.degree}{edu.field ? ` · ${edu.field}` : ''}
                          {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                        </Text>
                        {edu.description && (
                          <View style={styles.descriptionContainer}>
                            <Html style={{ fontFamily: resume.fontFamily || 'Ubuntu' }} stylesheet={htmlStylesheet}>{cleanHtml(edu.description)}</Html>
                          </View>
                        )}
                      </View>
                      <View style={styles.expRight}>
                        <Text style={styles.date}>{formatDate(edu.startDate)}</Text>
                        <Text style={styles.date}>{formatDate(edu.endDate)}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null;
            
            case 'skills':
              return skills.length > 0 ? (
                <View key="skills" style={styles.section}>
                  <Text style={[styles.sectionHeading, { color: themeColor }]}>Skills</Text>
                  {skillCategories.map((cat) => (
                    <View key={cat} style={styles.skillRow} wrap={false}>
                      <Text style={styles.skillCat}>{cat}</Text>
                      {resume.skillsDisplayStyle === 'pills' ? (
                        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                          {skills.filter((s) => s.category === cat).map((s) => (
                            <Text key={s.id} style={{ fontSize: 7 * scale, paddingHorizontal: 4, paddingVertical: 2, borderRadius: 2, borderWidth: 1, borderColor: '#e5e7eb', color: '#6b7280' }}>
                              {s.name}
                            </Text>
                          ))}
                        </View>
                      ) : (
                        <Text style={styles.skillList}>
                          {skills.filter((s) => s.category === cat).map((s) => s.name).join(resume.skillsDisplayStyle === 'dots' ? ' · ' : ', ')}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              ) : null;
            
            case 'projects':
              return projects.length > 0 ? (
                <View key="projects" style={styles.section}>
                  <Text style={[styles.sectionHeading, { color: themeColor }]}>Projects</Text>
                  {projects.map((proj) => (
                    <View key={proj.id} style={{ marginBottom: 12 }} wrap={false}>
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                        <Text style={styles.role}>{proj.name}</Text>
                        {proj.liveUrl && <Link src={proj.liveUrl} style={styles.date}><PdfExternalLinkIcon color="#9ca3af" size={8 * scale} /></Link>}
                        {proj.githubUrl && <Link src={proj.githubUrl} style={styles.date}><PdfGithubIcon color="#9ca3af" size={8 * scale} /></Link>}
                      </View>
                      {proj.description && (
                        <View style={styles.descriptionContainer}>
                          <Html style={{ fontFamily: resume.fontFamily || 'Ubuntu' }} stylesheet={htmlStylesheet}>{cleanHtml(proj.description)}</Html>
                        </View>
                      )}
                      {proj.technologies.length > 0 && (
                        <View style={styles.technologies}>
                          {proj.technologies.map((t) => (
                            <Text key={t} style={styles.techBadge}>{t}</Text>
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
                  <Text style={[styles.sectionHeading, { color: themeColor }]}>Certifications</Text>
                  {certifications.map((c) => (
                    <View key={c.id} style={styles.certItem} wrap={false}>
                      <View style={{ flexDirection: 'row' }}>
                        <Text style={styles.certName}>{c.name}</Text>
                        {c.issuer && <Text style={styles.certIssuer}>· {c.issuer}</Text>}
                      </View>
                      <Text style={styles.date}>{formatDate(c.date)}</Text>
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
                    {customSection.items.map((item) => (
                      <View key={item.id} style={styles.experienceItem} wrap={false}>
                        <View style={styles.expLeft}>
                          {item.title && <Text style={styles.role}>{item.title}</Text>}
                          {item.subtitle && <Text style={styles.company}>{item.subtitle}</Text>}
                          {item.description && (
                            <View style={{ marginTop: 4 }}>
                              <Html style={[styles.htmlContainer, { fontFamily: resume.fontFamily || 'Ubuntu' }]} stylesheet={htmlStylesheet}>{cleanHtml(item.description)}</Html>
                            </View>
                          )}
                          {item.pills && item.pills.length > 0 && (
                            <View style={styles.technologies}>
                              {item.pills.map((pill) => (
                                <Text key={pill} style={[styles.techBadge, { paddingHorizontal: 4, paddingVertical: 2, borderWidth: 1, borderRadius: 2, borderColor: getLighterColor(themeColor, 0.4), color: themeColor }]}>
                                  {pill}
                                </Text>
                              ))}
                            </View>
                          )}
                        </View>
                        {(item.startDate || item.endDate) && (
                          <View style={styles.expRight}>
                            <Text style={styles.date}>{formatDate(item.startDate)}</Text>
                            {item.endDate && <Text style={styles.date}>{formatDate(item.endDate)}</Text>}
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
