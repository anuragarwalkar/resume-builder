import type { ResumeData } from '../types/resume';

export const defaultResume: ResumeData = {
  personal: {
    name: 'Alex Johnson',
    title: 'Senior Software Engineer',
    email: 'alex.johnson@email.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    website: 'https://alexjohnson.dev',
    linkedin: 'https://linkedin.com/in/alexjohnson',
    github: 'https://github.com/alexjohnson',
    summary:
      'Passionate Software Engineer with 7+ years of experience building scalable web applications and distributed systems. Proven track record of leading cross-functional teams, shipping high-impact features, and championing engineering excellence. Deeply experienced in React, Node.js, TypeScript, and cloud infrastructure.',
    avatar: '',
  },
  experience: [
    {
      id: 'exp-1',
      company: 'Stripe',
      role: 'Senior Software Engineer',
      startDate: '2021-03',
      endDate: '',
      current: true,
      location: 'San Francisco, CA (Hybrid)',
      description:
        'Leading development of the merchant dashboard and payment analytics platform serving 2M+ businesses globally.',
      highlights: [
        'Architected a real-time analytics pipeline processing 50M+ events/day using Kafka and ClickHouse',
        'Led a team of 5 engineers to deliver a new onboarding flow that increased merchant activation by 34%',
        'Reduced dashboard load time from 4.2s to 0.8s through code splitting and edge caching strategies',
        'Mentored 3 junior engineers, 2 of whom received promotions within 18 months',
      ],
      technologies: ['React', 'TypeScript', 'Ruby on Rails', 'Kafka', 'ClickHouse', 'AWS'],
    },
    {
      id: 'exp-2',
      company: 'Airbnb',
      role: 'Software Engineer II',
      startDate: '2018-07',
      endDate: '2021-02',
      current: false,
      location: 'San Francisco, CA',
      description:
        'Built and maintained core product features for the host experience platform used by 4M+ hosts worldwide.',
      highlights: [
        'Developed a smart pricing recommendation engine that increased host revenue by an average of 18%',
        'Rebuilt the calendar sync system handling 500K+ reservation conflicts, reducing errors by 92%',
        'Collaborated with design to launch a redesigned listing page that improved booking conversion by 12%',
      ],
      technologies: ['React', 'GraphQL', 'Python', 'Django', 'PostgreSQL', 'Redis'],
    },
    {
      id: 'exp-3',
      company: 'Palantir Technologies',
      role: 'Software Engineer',
      startDate: '2016-06',
      endDate: '2018-06',
      current: false,
      location: 'New York, NY',
      description:
        'Developed data visualization and analysis tools for government and financial clients on the Palantir Gotham platform.',
      highlights: [
        'Built interactive data visualization components used by analysts at 3 major financial institutions',
        'Improved query performance on large datasets by 4x through query optimization and indexing strategies',
      ],
      technologies: ['Java', 'TypeScript', 'D3.js', 'Apache Spark', 'Cassandra'],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startDate: '2012-08',
      endDate: '2016-05',
      gpa: '3.8',
      achievements: [
        "Dean's List (all semesters)",
        'ACM ICPC Regional Finalist',
        'Thesis: "Efficient Graph Algorithms for Social Network Analysis"',
      ],
    },
  ],
  skills: [
    { id: 'sk-1', name: 'TypeScript', level: 5, category: 'Languages' },
    { id: 'sk-2', name: 'React', level: 5, category: 'Frontend' },
    { id: 'sk-3', name: 'Node.js', level: 4, category: 'Backend' },
    { id: 'sk-4', name: 'Python', level: 4, category: 'Languages' },
    { id: 'sk-5', name: 'GraphQL', level: 4, category: 'Backend' },
    { id: 'sk-6', name: 'PostgreSQL', level: 4, category: 'Databases' },
    { id: 'sk-7', name: 'AWS', level: 4, category: 'Cloud' },
    { id: 'sk-8', name: 'Docker / Kubernetes', level: 3, category: 'DevOps' },
    { id: 'sk-9', name: 'System Design', level: 5, category: 'Architecture' },
    { id: 'sk-10', name: 'Ruby on Rails', level: 3, category: 'Backend' },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'OpenMetrics',
      description:
        'An open-source observability platform for tracking application performance metrics with real-time alerting.',
      technologies: ['Go', 'React', 'Prometheus', 'Grafana', 'Kubernetes'],
      liveUrl: 'https://openmetrics.dev',
      githubUrl: 'https://github.com/alexjohnson/openmetrics',
      highlights: [
        '2,400+ GitHub stars, 180+ contributors',
        'Processes 10M+ metrics/minute with sub-100ms query latency',
        'Featured in CNCF Landscape',
      ],
      featured: true,
    },
    {
      id: 'proj-2',
      name: 'CodeCollab',
      description:
        'Real-time collaborative code editor with AI-powered code completion and integrated video chat.',
      technologies: ['React', 'Node.js', 'WebRTC', 'OpenAI API', 'Monaco Editor'],
      liveUrl: 'https://codecollab.io',
      githubUrl: 'https://github.com/alexjohnson/codecollab',
      highlights: ['Used by 5,000+ developers for pair programming', 'Sub-20ms latency with WebSocket CRDT sync'],
      featured: true,
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Solutions Architect – Professional',
      issuer: 'Amazon Web Services',
      date: '2023-04',
      credentialUrl: 'https://aws.amazon.com/verify',
      expiryDate: '2026-04',
    },
    {
      id: 'cert-2',
      name: 'Certified Kubernetes Administrator (CKA)',
      issuer: 'Cloud Native Computing Foundation',
      date: '2022-09',
      credentialUrl: 'https://cncf.io/verify',
      expiryDate: '2025-09',
    },
  ],
  themeColor: '#6366f1',
  fontFamily: 'Inter',
};
