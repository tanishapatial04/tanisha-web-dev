export type ProjectCategory = 'All' | 'Plugins & PHP' | 'Automation' | 'Shopify & Webflow';

export interface ProjectItem {
  id: string;
  title: string;
  type: string;
  role: string;
  category: Exclude<ProjectCategory, 'All'>;
  description: string;
  problem?: string;
  solution?: string;
  stack: string[];
  liveUrl?: string;
  githubUrl?: string;
  accentGlyph: string;
  previewTheme: 'rose' | 'mocha' | 'blush';
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Plugins & PHP',
  'Automation',
  'Shopify & Webflow'
];

// Only verified projects from the existing portfolio (tanisha-web-dev)
// Note: Add screenshots or GitHub links here whenever ready.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-blog-generator',
    title: 'AI Blog Generator Plugin',
    type: 'WordPress Plugin',
    role: 'Plugin Developer',
    category: 'Plugins & PHP',
    description:
      'WordPress plugin generating AI-powered blog posts from user-provided titles, with automated content workflows.',
    problem: 'Creating and publishing draft articles manually slowed down content teams.',
    solution: 'Built an admin UI inside WordPress powered by PHP and AI APIs to generate drafts directly from titles.',
    stack: ['WordPress', 'PHP', 'AI APIs', 'Admin UI'],
    accentGlyph: 'AI',
    previewTheme: 'rose'
  },
  {
    id: 'hr-leave-management',
    title: 'HR / Leave Management Plugin',
    type: 'Custom Plugin',
    role: 'Plugin & Dashboard Developer',
    category: 'Plugins & PHP',
    description:
      'Employee leave management with frontend submissions, admin dashboard, task tracking and custom database features.',
    problem: 'Tracking team leave requests and tasks across disconnected sheets lacked clear visibility.',
    solution: 'Engineered a custom PHP, MySQL and AJAX WordPress plugin with frontend forms and a unified admin view.',
    stack: ['PHP', 'MySQL', 'AJAX', 'WordPress'],
    accentGlyph: 'HR',
    previewTheme: 'mocha'
  },
  {
    id: 'funnel-automation-systems',
    title: 'Funnel & Automation Systems',
    type: 'Automation Build',
    role: 'Funnel Builder & CRM Automation Specialist',
    category: 'Automation',
    description:
      'CRM, email, payment and membership automations with webhook integrations, pipelines and lead tracking.',
    problem: 'Incoming enquiries needed consistent follow-up across forms, payments and CRM pipelines.',
    solution: 'Connected GoHighLevel, Klaviyo, Mailchimp, Zapier, Make.com and n8n workflows using webhooks for automated routing.',
    stack: ['GoHighLevel', 'Klaviyo', 'Mailchimp', 'Zapier', 'Make.com', 'n8n'],
    accentGlyph: '⚡',
    previewTheme: 'blush'
  },
  {
    id: 'cavana-fashion',
    title: 'E-Commerce Store',
    type: 'Shopify Store',
    role: 'Shopify Store Developer & Customiser',
    category: 'Shopify & Webflow',
    description:
      'Shopify-based online store with custom product pages, payment integration and inventory management.',
    problem: 'The storefront needed tailored product pages, smooth payment handling and clear inventory management.',
    solution: 'Customised the Shopify store using Liquid, connected payment integrations and configured inventory workflows.',
    stack: ['Shopify', 'Liquid', 'Payments', 'Inventory'],
    liveUrl: 'https://cavanafashion.com/',
    accentGlyph: 'Sh',
    previewTheme: 'rose'
  },
  {
    id: 'vaighai-webflow',
    title: 'Webflow CMS Platform',
    type: 'Webflow CMS',
    role: 'Webflow & CMS Developer',
    category: 'Shopify & Webflow',
    description:
      'Fully responsive Webflow website with an integrated CMS for blog content, region-based structuring and a language switcher for diverse audiences.',
    problem: 'Publishing regional blog content for diverse audiences needed a structured, easy-to-manage CMS.',
    solution: 'Built a responsive Webflow CMS setup with region-based collections and a clean language switcher.',
    stack: ['Webflow', 'CMS', 'Responsive', 'Multilingual'],
    liveUrl: 'https://www.vaighai.com/',
    accentGlyph: 'Wf',
    previewTheme: 'mocha'
  },
  {
    id: 'supporting-needs',
    title: 'Webflow Form Integration',
    type: 'Webflow Platform',
    role: 'Webflow Developer & Integrations Specialist',
    category: 'Shopify & Webflow',
    description:
      'Webflow site with form integration and custom submission handling.',
    problem: 'Site enquiries needed reliable form capture and custom submission handling.',
    solution: 'Configured Webflow forms with custom integration routing so submissions are handled cleanly.',
    stack: ['Webflow', 'Forms', 'Integrations'],
    liveUrl: 'https://supportingneeds.com.au/',
    accentGlyph: 'FM',
    previewTheme: 'blush'
  }
];
