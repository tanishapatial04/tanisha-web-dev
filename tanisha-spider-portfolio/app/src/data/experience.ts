export interface JourneyEntry {
  id: string;
  level: string;
  kind: 'work' | 'education';
  title: string;
  organization: string;
  period: string;
  summary: string;
  highlights: string[];
}

export const JOURNEY: JourneyEntry[] = [
  {
    id: 'avaptech',
    level: 'LVL 03',
    kind: 'work',
    title: 'Web Developer',
    organization: 'Avaptech Solutions',
    period: 'Apr 2023 - Dec 2026',
    summary: 'Full-stack web development, funnels, e-commerce customization and business automation.',
    highlights: [
      'Built custom WordPress websites, themes and plugins with PHP, JavaScript, AJAX and MySQL.',
      'Created landing pages, sales funnels and lead-generation systems connected to CRMs and payment gateways.',
      'Built automation workflows using GoHighLevel, Zapier, Make.com and n8n.',
      'Customised Shopify and Webflow sites; integrated third-party APIs and webhooks.',
      'Handled migrations, DNS, hosting, SSL, security, speed optimisation and production fixes.'
    ]
  },
  {
    id: 'mca',
    level: 'LVL 02',
    kind: 'education',
    title: 'Master of Computer Applications (MCA)',
    organization: 'IK Gujral Punjab Technical University',
    period: '2025 - Present',
    summary: 'Continuing formal computer science and software engineering studies alongside real-world client work.',
    highlights: [
      'Currently pursuing postgraduate study in computer applications.'
    ]
  },
  {
    id: 'bca',
    level: 'LVL 01',
    kind: 'education',
    title: 'Bachelor of Computer Applications (BCA)',
    organization: 'IK Gujral Punjab Technical University',
    period: '2022 - 2025',
    summary: 'Built strong foundations in programming, databases and web technologies.',
    highlights: [
      'Completed undergraduate degree in computer applications while gaining hands-on agency experience.'
    ]
  }
];
