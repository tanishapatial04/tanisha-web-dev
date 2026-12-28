export type SkillCategory = 'All' | 'Frontend' | 'Backend' | 'CMS & E-commerce' | 'Automation';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  glyph: string;
  accent: string;
  description: string;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'All',
  'Frontend',
  'Backend',
  'CMS & E-commerce',
  'Automation'
];

export const SKILLS: SkillItem[] = [
  // Frontend
  { id: 'html', name: 'HTML', category: 'Frontend', glyph: '<>', accent: '#F3B8CA', description: 'Semantic, accessible markup structured cleanly for SEO and screen readers.' },
  { id: 'css', name: 'CSS', category: 'Frontend', glyph: '#', accent: '#DF91AB', description: 'Responsive layouts, fluid grids, custom design systems and smooth micro-interactions.' },
  { id: 'js', name: 'JavaScript', category: 'Frontend', glyph: 'JS', accent: '#FCE7E6', description: 'Interactive UI logic, AJAX flows, form validation and API integrations.' },
  { id: 'react', name: 'React', category: 'Frontend', glyph: 'Re', accent: '#F3B8CA', description: 'Component-driven interfaces, interactive apps and modern Vite frontends.' },

  // Backend
  { id: 'php', name: 'PHP', category: 'Backend', glyph: 'PHP', accent: '#DF91AB', description: 'Custom backend logic, WordPress themes, bespoke plugins and admin dashboards.' },
  { id: 'mysql', name: 'MySQL', category: 'Backend', glyph: 'DB', accent: '#F3B8CA', description: 'Relational schemas, custom tables and reliable data storage for web apps and plugins.' },
  { id: 'rest', name: 'REST APIs', category: 'Backend', glyph: 'API', accent: '#FCE7E6', description: 'Connecting forms, CRMs, payment gateways and third-party services via APIs and webhooks.' },

  // CMS & E-commerce
  { id: 'wordpress', name: 'WordPress', category: 'CMS & E-commerce', glyph: 'WP', accent: '#F3B8CA', description: 'Custom themes, bespoke plugins, dashboards, migrations, speed and security fixes.' },
  { id: 'shopify', name: 'Shopify', category: 'CMS & E-commerce', glyph: 'Sh', accent: '#DF91AB', description: 'Custom product pages, store updates, payment flows and Liquid customizations.' },
  { id: 'webflow', name: 'Webflow', category: 'CMS & E-commerce', glyph: 'Wf', accent: '#FCE7E6', description: 'Responsive builds, structured CMS collections, multilingual setups and custom forms.' },
  { id: 'woocommerce', name: 'WooCommerce', category: 'CMS & E-commerce', glyph: 'Wc', accent: '#F3B8CA', description: 'Online store builds, checkout flows, payment integrations and troubleshooting.' },
  { id: 'elementor', name: 'Elementor', category: 'CMS & E-commerce', glyph: 'El', accent: '#DF91AB', description: 'Fast, editable landing pages and modular client sites with custom styling.' },
  { id: 'acf', name: 'ACF', category: 'CMS & E-commerce', glyph: 'CF', accent: '#FCE7E6', description: 'Structured custom fields and clean editing experiences for client dashboards.' },

  // Automation
  { id: 'ghl', name: 'GoHighLevel', category: 'Automation', glyph: 'GHL', accent: '#F3B8CA', description: 'Funnels, landing pages, CRM pipelines, email/SMS follow-up and A2P registration support.' },
  { id: 'make', name: 'Make', category: 'Automation', glyph: 'Mk', accent: '#DF91AB', description: 'Multi-step visual automation scenarios connecting leads, apps and CRMs.' },
  { id: 'zapier', name: 'Zapier', category: 'Automation', glyph: 'Zp', accent: '#FCE7E6', description: 'Reliable lead routing, notifications, webhook triggers and workflow automation.' },
  { id: 'n8n', name: 'n8n', category: 'Automation', glyph: 'n8n', accent: '#F3B8CA', description: 'Custom workflow pipelines, API orchestration and automated data syncs.' },
  { id: 'kajabi', name: 'Kajabi', category: 'Automation', glyph: 'Kj', accent: '#DF91AB', description: 'Membership, course and funnel integrations connected with email workflows.' },
  { id: 'kit', name: 'Kit', category: 'Automation', glyph: 'Kt', accent: '#FCE7E6', description: 'Creator email automations, tagging sequences and lead capture integrations.' },
  { id: 'klaviyo', name: 'Klaviyo', category: 'Automation', glyph: 'Kl', accent: '#F3B8CA', description: 'E-commerce email flows, list setup, segmentation and store integrations.' },
  { id: 'mailchimp', name: 'Mailchimp', category: 'Automation', glyph: 'Mc', accent: '#DF91AB', description: 'Audience syncing, automated follow-up sequences and website form integrations.' }
];
