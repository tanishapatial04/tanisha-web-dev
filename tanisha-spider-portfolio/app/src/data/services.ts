export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: 'globe' | 'layers' | 'shoppingBag' | 'code' | 'plug' | 'wrench';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'websites',
    title: 'Website Design & Development',
    description: 'Clean, responsive websites and landing pages structured to guide visitors straight into enquiries.',
    icon: 'globe'
  },
  {
    id: 'funnels-ghl',
    title: 'GHL Setup & Funnel Development',
    description: 'GoHighLevel funnels, CRM pipelines, email and SMS follow-up, and A2P registration support.',
    icon: 'layers'
  },
  {
    id: 'automation',
    title: 'Business Automation & APIs',
    description: 'Zapier, Make.com, n8n, Klaviyo, Mailchimp, webhooks and payment integrations that remove manual busywork.',
    icon: 'plug'
  },
  {
    id: 'wordpress-php',
    title: 'Custom WordPress, PHP & Plugins',
    description: 'Bespoke themes, custom PHP plugins, ACF dashboards and WooCommerce builds tailored to your workflow.',
    icon: 'code'
  },
  {
    id: 'shopify-webflow',
    title: 'Shopify & Webflow Builds',
    description: 'Custom Shopify storefronts, responsive Webflow CMS builds, multilingual structures and form integrations.',
    icon: 'shoppingBag'
  },
  {
    id: 'maintenance',
    title: 'Website Maintenance & Fixes',
    description: 'Migrations, DNS, hosting, SSL, security hardening, speed optimisation and production bug fixes.',
    icon: 'wrench'
  }
];
