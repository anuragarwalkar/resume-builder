import type { ResumeData } from '../types/resume';
import type { ATSResult, ATSSectionScore, ATSIssue, ATSSection } from '../types/ats';

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function calculateGrade(score: number): ATSResult['grade'] {
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function checkPersonal(resume: ResumeData): ATSSectionScore {
  const issues: ATSIssue[] = [];
  const { personal } = resume;
  let score = 0;
  let maxScore = 0;

  const addCheck = (passed: boolean, weight: number, issue: Omit<ATSIssue, 'id' | 'section'>) => {
    maxScore += weight;
    if (passed) {
      score += weight;
    } else {
      issues.push({ id: generateId(), section: 'personal', ...issue });
    }
  };

  addCheck(!!personal.name?.trim(), 15, {
    severity: 'critical',
    title: 'Missing Name',
    description: 'Your resume must include your full name.',
    fix: 'Add your full name to the personal information section.',
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  addCheck(!!personal.email?.trim() && emailRegex.test(personal.email), 15, {
    severity: 'critical',
    title: 'Missing or Invalid Email',
    description: 'A valid email address is required for employers to contact you.',
    fix: 'Add a valid email address (e.g., name@example.com).',
  });

  addCheck(!!personal.phone?.trim(), 15, {
    severity: 'critical',
    title: 'Missing Phone Number',
    description: 'A phone number is essential for recruiters to reach out.',
    fix: 'Add a valid phone number including country code if applicable.',
  });

  addCheck(!!personal.title?.trim(), 10, {
    severity: 'warning',
    title: 'Missing Professional Title',
    description: 'A professional title helps ATS categorize your profile immediately.',
    fix: 'Add a title that matches your target role (e.g., "Senior Software Engineer").',
  });

  addCheck(!!personal.location?.trim(), 10, {
    severity: 'warning',
    title: 'Missing Location',
    description: 'Many jobs filter candidates by location (city, state).',
    fix: 'Add your current location or "Remote".',
  });

  addCheck(!!personal.linkedin?.trim(), 5, {
    severity: 'suggestion',
    title: 'Missing LinkedIn Profile',
    description: 'LinkedIn is a standard way for recruiters to verify your professional background.',
    fix: 'Add your LinkedIn profile URL.',
  });

  addCheck(!!personal.github?.trim() || !!personal.website?.trim(), 5, {
    severity: 'suggestion',
    title: 'Missing Portfolio/GitHub',
    description: 'A portfolio or GitHub profile can significantly boost your credibility.',
    fix: 'Add a link to your GitHub, personal website, or portfolio.',
  });

  return { section: 'personal', score: (score / maxScore) * 100, maxScore: 100, issues };
}

function checkSummary(resume: ResumeData): ATSSectionScore {
  const issues: ATSIssue[] = [];
  const { summary } = resume.personal;
  let score = 0;
  let maxScore = 0;

  const addCheck = (passed: boolean, weight: number, issue: Omit<ATSIssue, 'id' | 'section'>) => {
    maxScore += weight;
    if (passed) {
      score += weight;
    } else {
      issues.push({ id: generateId(), section: 'summary', ...issue });
    }
  };

  const hasSummary = !!summary?.trim();
  addCheck(hasSummary, 20, {
    severity: 'critical',
    title: 'Missing Professional Summary',
    description: 'A summary section helps ATS understand your overall career trajectory and top skills.',
    fix: 'Add a 3-5 sentence professional summary highlighting your best achievements.',
  });

  if (hasSummary) {
    const charCount = summary.trim().length;
    addCheck(charCount >= 100, 10, {
      severity: 'warning',
      title: 'Summary Too Short',
      description: 'Your summary should be detailed enough to provide context.',
      fix: 'Expand your summary to at least 100 characters (2-3 sentences).',
    });
    
    addCheck(charCount <= 600, 5, {
      severity: 'suggestion',
      title: 'Summary Too Long',
      description: 'A summary should be concise. Very long summaries may not be fully parsed or read.',
      fix: 'Keep your summary under 600 characters.',
    });

    const hasNumbers = /\d/.test(summary);
    addCheck(hasNumbers, 5, {
      severity: 'suggestion',
      title: 'No Metrics in Summary',
      description: 'Measurable achievements stand out to both ATS and human reviewers.',
      fix: 'Include years of experience or key metrics in your summary.',
    });
  } else {
    // Penalize missing summary further in specific checks
    maxScore += 20; 
  }

  return { section: 'summary', score: (score / maxScore) * 100, maxScore: 100, issues };
}

function checkExperience(resume: ResumeData): ATSSectionScore {
  const issues: ATSIssue[] = [];
  const { experience } = resume;
  let score = 0;
  let maxScore = 0;

  const addCheck = (passed: boolean, weight: number, issue: Omit<ATSIssue, 'id' | 'section'>) => {
    maxScore += weight;
    if (passed) {
      score += weight;
    } else {
      issues.push({ id: generateId(), section: 'experience', ...issue });
    }
  };

  const hasExperience = experience.length > 0;
  addCheck(hasExperience, 30, {
    severity: 'critical',
    title: 'No Work Experience',
    description: 'Work experience is the most important section for most ATS systems.',
    fix: 'Add at least one relevant work experience entry.',
  });

  if (hasExperience) {
    let allHaveDates = true;
    let allHaveRoles = true;
    let allHaveDesc = true;
    let hasActionVerbs = false;
    let hasMetrics = false;

    const actionVerbs = ['developed', 'managed', 'led', 'created', 'designed', 'improved', 'increased', 'reduced', 'architected', 'built', 'spearheaded', 'optimized'];

    experience.forEach((exp) => {
      if (!exp.startDate || (!exp.endDate && !exp.current)) allHaveDates = false;
      if (!exp.role || !exp.company) allHaveRoles = false;
      if (!exp.description || exp.description.length < 50) allHaveDesc = false;
      
      const descLower = exp.description?.toLowerCase() || '';
      if (actionVerbs.some(verb => descLower.includes(verb))) hasActionVerbs = true;
      if (/\d+%|\$\d+|\d+x|\d+ \w+/i.test(descLower)) hasMetrics = true; // basic metric regex
    });

    addCheck(allHaveRoles, 15, {
      severity: 'warning',
      title: 'Missing Role or Company',
      description: 'Every experience entry must clearly state the job title and company name.',
      fix: 'Ensure all experience entries have a role and company specified.',
    });

    addCheck(allHaveDates, 15, {
      severity: 'warning',
      title: 'Missing Dates',
      description: 'Dates are crucial for ATS to calculate your total years of experience.',
      fix: 'Add start and end dates (or mark as "Present") for all roles.',
    });

    addCheck(allHaveDesc, 15, {
      severity: 'warning',
      title: 'Insufficient Descriptions',
      description: 'Job descriptions are where ATS systems look for keywords.',
      fix: 'Provide at least a few bullet points describing your responsibilities and impact for each role.',
    });

    addCheck(hasActionVerbs, 10, {
      severity: 'suggestion',
      title: 'Use Strong Action Verbs',
      description: 'Starting bullet points with action verbs (e.g., Developed, Led, Optimized) creates a stronger impact.',
      fix: 'Revise experience descriptions to start with strong action verbs.',
    });

    addCheck(hasMetrics, 10, {
      severity: 'suggestion',
      title: 'Quantify Achievements',
      description: 'Resumes with measurable results score higher.',
      fix: 'Add numbers, percentages, or dollar amounts to demonstrate your impact (e.g., "Increased sales by 20%").',
    });
  } else {
    maxScore += 65;
  }

  return { section: 'experience', score: (score / maxScore) * 100, maxScore: 100, issues };
}

function checkEducation(resume: ResumeData): ATSSectionScore {
  const issues: ATSIssue[] = [];
  const { education } = resume;
  let score = 0;
  let maxScore = 0;

  const addCheck = (passed: boolean, weight: number, issue: Omit<ATSIssue, 'id' | 'section'>) => {
    maxScore += weight;
    if (passed) {
      score += weight;
    } else {
      issues.push({ id: generateId(), section: 'education', ...issue });
    }
  };

  const hasEdu = education.length > 0;
  addCheck(hasEdu, 20, {
    severity: 'warning',
    title: 'No Education Listed',
    description: 'Many jobs require a specific degree level. Missing education can lead to automatic rejection.',
    fix: 'Add your highest level of education.',
  });

  if (hasEdu) {
    let allValid = true;
    education.forEach(edu => {
      if (!edu.institution || !edu.degree) allValid = false;
    });

    addCheck(allValid, 15, {
      severity: 'warning',
      title: 'Incomplete Education Details',
      description: 'Institution and degree are required fields.',
      fix: 'Ensure all education entries specify the institution and degree earned.',
    });
  }

  return { section: 'education', score: maxScore > 0 ? (score / maxScore) * 100 : 100, maxScore: 100, issues };
}

function checkSkills(resume: ResumeData): ATSSectionScore {
  const issues: ATSIssue[] = [];
  const { skills } = resume;
  let score = 0;
  let maxScore = 0;

  const addCheck = (passed: boolean, weight: number, issue: Omit<ATSIssue, 'id' | 'section'>) => {
    maxScore += weight;
    if (passed) {
      score += weight;
    } else {
      issues.push({ id: generateId(), section: 'skills', ...issue });
    }
  };

  addCheck(skills.length >= 5, 20, {
    severity: 'warning',
    title: 'Too Few Skills',
    description: 'The skills section is the primary source of keywords for ATS ranking.',
    fix: 'List at least 5-10 relevant hard skills.',
  });

  addCheck(skills.length <= 30, 5, {
    severity: 'suggestion',
    title: 'Too Many Skills',
    description: 'Listing too many skills can dilute your core competencies and look like keyword stuffing.',
    fix: 'Focus on the top 15-20 most relevant skills for your target role.',
  });

  const categories = new Set(skills.map(s => s.category).filter(Boolean));
  addCheck(categories.size > 0, 10, {
    severity: 'suggestion',
    title: 'Skills Not Categorized',
    description: 'Categorizing skills helps readability, especially for technical roles.',
    fix: 'Group your skills into categories (e.g., "Frontend", "Backend", "Tools").',
  });

  return { section: 'skills', score: maxScore > 0 ? (score / maxScore) * 100 : 100, maxScore: 100, issues };
}

function checkProjectsAndCerts(resume: ResumeData): {
  projectsSection: ATSSectionScore;
  certsSection: ATSSectionScore;
} {
  const projIssues: ATSIssue[] = [];
  let projScore = 0;
  const hasProjects = resume.projects.length > 0;
  
  if (!hasProjects) {
    projIssues.push({
      id: generateId(),
      section: 'projects',
      severity: 'suggestion',
      title: 'Consider Adding Projects',
      description: 'Personal or academic projects are great ways to showcase practical application of your skills.',
      fix: 'Add 1-2 relevant projects if you have them.',
    });
  } else {
    projScore = 100;
  }

  const certIssues: ATSIssue[] = [];
  let certScore = 0;
  const hasCerts = resume.certifications.length > 0;

  if (!hasCerts) {
    certIssues.push({
      id: generateId(),
      section: 'certifications',
      severity: 'suggestion',
      title: 'Consider Adding Certifications',
      description: 'Industry-recognized certifications can set you apart from other candidates.',
      fix: 'Add relevant certifications to boost credibility.',
    });
  } else {
    certScore = 100;
  }

  return {
    projectsSection: { section: 'projects', score: projScore, maxScore: 100, issues: projIssues },
    certsSection: { section: 'certifications', score: certScore, maxScore: 100, issues: certIssues },
  };
}

export function analyzeATS(resume: ResumeData): ATSResult {
  const sections: ATSSectionScore[] = [];
  let totalScore = 0;
  let totalWeights = 0;

  // Weightings for overall score
  const weights: Record<ATSSection, number> = {
    personal: 15,
    summary: 15,
    experience: 40,
    education: 10,
    skills: 15,
    projects: 5,
    certifications: 0, // Bonus essentially
  };

  const personal = checkPersonal(resume);
  const summary = checkSummary(resume);
  const experience = checkExperience(resume);
  const education = checkEducation(resume);
  const skills = checkSkills(resume);
  const { projectsSection, certsSection } = checkProjectsAndCerts(resume);

  sections.push(personal, summary, experience, education, skills, projectsSection, certsSection);

  for (const s of sections) {
    if (weights[s.section] > 0) {
      totalScore += (s.score * weights[s.section]) / 100;
      totalWeights += weights[s.section];
    }
  }

  // Normalize if some weights are 0
  let finalScore = totalWeights > 0 ? (totalScore / totalWeights) * 100 : 0;
  
  // Cap at 100
  finalScore = Math.min(Math.round(finalScore), 100);

  return {
    overallScore: finalScore,
    grade: calculateGrade(finalScore),
    sections,
    timestamp: Date.now(),
    isAIEnhanced: false,
  };
}
