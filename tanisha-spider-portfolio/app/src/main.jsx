import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Mail, Download, ArrowUpRight, Sparkles, Database, Workflow, ShieldCheck, GraduationCap, BriefcaseBusiness, Send, ChevronLeft, ChevronRight, Copy, Check, MapPin, Globe, ShoppingBag, Layers, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import heroImage from './assets/hero-no-bg.png';
import resumePdf from "./assets/Tanisha_Thakur_Resume.pdf";
import './styles.css';

const CONTACT_EMAIL = 'tanishapatial04@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/tanisha-r04/';
const WHATSAPP_DISPLAY = '+91 6230 697 584';
const WHATSAPP_URL = 'https://wa.me/916230697584';

function LinkedInIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function WhatsAppIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24m-3.53 3.6c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.09 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35s-1.76-.87-2.03-.97c-.27-.1-.47-.15-.67.15-.2.29-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.29-.02-.45.13-.6.13-.13.3-.35.45-.52.15-.17.2-.29.3-.49.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51z" />
    </svg>
  );
}

const LOCATION_LABEL = 'Mohali, Punjab (Remote)';

const skillGroups = [
  {
    title: 'Funnels, CRM & Automation',
    items: [
      'GoHighLevel', 'Klaviyo', 'Mailchimp', 'Zapier', 'Make.com',
      'n8n', 'ClickFunnels', 'Webhooks', 'Email & SMS Follow-up',
      'A2P Registration Support'
    ]
  },
  {
    title: 'Websites & E-commerce',
    items: [
      'Websites', 'Landing Pages', 'Sales Funnels', 'Shopify',
      'Webflow', 'WooCommerce', 'WordPress', 'Elementor',
      'WPBakery', 'Divi', 'Gutenberg', 'ACF'
    ]
  },
  {
    title: 'Development & Integrations',
    items: [
      'PHP', 'MySQL', 'JavaScript', 'jQuery', 'AJAX', 'GraphQL',
      'REST APIs', 'Payment Integrations', 'Custom Plugins & Dashboards',
      'GitHub', 'VS Code', 'Postman', 'cPanel', 'DNS', 'SSL',
      'Hosting & Migrations'
    ]
  }
];

const services = [
  {
    icon: Globe,
    title: 'Websites & landing pages',
    desc: 'Lead generation websites, landing pages, custom builds and dashboards'
  },
  {
    icon: Layers,
    title: 'Sales funnels & GoHighLevel',
    desc: 'GoHighLevel funnels, CRM setup, pipelines and A2P registration support'
  },
  {
    icon: Mail,
    title: 'CRM & email automation',
    desc: 'Klaviyo email automation, Mailchimp automation, email and SMS follow-up'
  },
  {
    icon: Zap,
    title: 'Integrations & workflows',
    desc: 'Zapier, Make.com and n8n automation, APIs, webhooks and payment setup'
  },
  {
    icon: ShoppingBag,
    title: 'E-commerce & CMS builds',
    desc: 'Shopify, Webflow, WooCommerce, WordPress, PHP and custom plugins'
  },
  {
    icon: ShieldCheck,
    title: 'Care & fixes',
    desc: 'Speed, security, migrations, DNS, hosting and SSL'
  }
];

const experienceHighlights = [
  'Built custom WordPress websites, themes and plugins with PHP, JavaScript, AJAX and MySQL.',
  'Created landing pages, sales funnels and lead-generation systems connected to CRMs and payment gateways.',
  'Built automation workflows using GoHighLevel, Zapier, Make.com and n8n.',
  'Customised Shopify and Webflow sites; integrated third-party APIs and webhooks.',
  'Handled migrations, DNS, hosting, SSL, security, speed optimisation and production fixes.'
];

const projects = [
  {
    title: 'AI Blog Generator Plugin',
    type: 'WordPress Plugin',
    desc: 'WordPress plugin generating AI-powered blog posts from user-provided titles, with automated content workflows.',
    stack: ['WordPress', 'PHP', 'AI APIs', 'Admin UI']
  },
  {
    title: 'HR / Leave Management Plugin',
    type: 'Custom Plugin',
    desc: 'Employee leave management with frontend submissions, admin dashboard, task tracking and custom database features.',
    stack: ['PHP', 'MySQL', 'AJAX', 'WordPress']
  },
  {
    title: 'Funnel & Automation Systems',
    type: 'Automation Build',
    desc: 'CRM, email, payment and membership automations with webhook integrations, pipelines and lead tracking.',
    stack: ['GoHighLevel', 'Klaviyo', 'Mailchimp', 'Zapier', 'n8n']
  }
];

// Added projects with public URLs (store sites)
projects.push(
  {
    title: 'E-Commerce Store',
    type: 'Shopify Store',
    desc: 'Shopify-based online store with custom product pages, payment integration, and inventory management.',
    stack: ['Shopify', 'Liquid', 'Payments', 'Inventory'],
    url: 'https://cavanafashion.com/'
  },
  {
    title: 'Webflow CMS Platform',
    type: 'Webflow CMS',
    desc: 'Built a fully responsive Webflow website with an integrated CMS for managing blog content efficiently. Added region-based content structuring and a seamless language switcher to enhance accessibility for diverse audiences.',
    stack: ['Webflow', 'CMS', 'Responsive', 'Multilingual'],
    url: 'https://www.vaighai.com/'
  },
  {
    title: 'Webflow Form Integration',
    type: 'Webflow Platform',
    desc: 'Webflow site with form integration and custom submission handling.',
    stack: ['Webflow', 'Forms', 'Integrations'],
    url: 'https://supportingneeds.com.au/'
  }
);

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
};

function Hero() {
  return <section className="hero" id="home">
    <div className="hero-swinger">
      <span className="hero-swinger-line" />
      <motion.img
        className="hero-swinger-img"
        src={heroImage}
        alt="Tanisha Rajput, Web Developer and Automation Specialist illustration"
        width={864}
        height={2278}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        initial={{ rotate: -3, y: -4 }}
        animate={{ rotate: [ -3, 3, -3 ], y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      />
    </div>
    <motion.div className="hero-copy" initial="hidden" animate="visible" variants={fadeUp}>
      <span className="eyebrow"><Sparkles size={16} aria-hidden="true"/> Websites • Funnels • CRM • Automation</span>
      <h1>Tanisha <span>Rajput</span></h1>
      <p className="hero-lead">I help businesses and agencies turn visitors into leads with websites, funnels, CRM and automation.</p>
      <p className="hero-location"><MapPin size={15} aria-hidden="true"/> {LOCATION_LABEL}</p>
      <div className="hero-actions">
        <a className="btn primary" href="#projects">See Projects <ArrowUpRight size={18} aria-hidden="true"/></a>
        <a className="btn ghost" href={resumePdf} download aria-label="Download Tanisha Rajput resume PDF">Resume <Download size={18} aria-hidden="true"/></a>
      </div>
    </motion.div>
  </section>;
}

function Section({ id, kicker, title, children }) {
  return <motion.section id={id} className="section" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp}>
    <p className="section-kicker">{kicker}</p>
    <h2>{title}</h2>
    {children}
  </motion.section>;
}

function ProjectsSlider({ projects }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(typeof window !== 'undefined' && window.innerWidth >= 900 ? 3 : 1);
  const [paused, setPaused] = useState(false);
  const [sliderWidth, setSliderWidth] = useState(0);
  const autoplayRef = useRef(null);
  const sliderWindowRef = useRef(null);
  const slideGap = 28;

  useEffect(() => {
    const updateLayout = () => {
      setVisible(window.innerWidth >= 900 ? 3 : 1);
      setSliderWidth(sliderWindowRef.current?.clientWidth || 0);
    };
    updateLayout();
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  useEffect(() => {
    const maxIndex = Math.max(0, projects.length - visible);
    if (index > maxIndex) setIndex(0);
  }, [visible, projects.length]);

  const maxIndex = Math.max(0, projects.length - visible);
  const prev = () => setIndex(i => (i <= 0 ? maxIndex : i - 1));
  const next = () => setIndex(i => (i >= maxIndex ? 0 : i + 1));

  // autoplay
  useEffect(() => {
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    if (!paused) {
      autoplayRef.current = setInterval(() => {
        setIndex(i => (i >= maxIndex ? 0 : i + 1));
      }, 4500);
    }
    return () => { if (autoplayRef.current) clearInterval(autoplayRef.current); };
  }, [paused, maxIndex]);

  const isSingle = visible === 1;
  const slideShift = sliderWidth > 0 ? (sliderWidth - slideGap * (visible - 1)) / visible + slideGap : 0;
  const trackTransform = isSingle ? `translateX(-${index * 100}%)` : `translateX(-${index * slideShift}px)`;
  const trackGap = isSingle ? 0 : slideGap;

  return <div className="project-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <button type="button" className="slider-btn prev" onClick={prev} aria-label="Previous project"><ChevronLeft size={20} aria-hidden="true"/></button>
    <div className="slider-window" ref={sliderWindowRef}>
      <div className="slider-track" style={{ transform: trackTransform, gap: `${trackGap}px`, '--visible': visible, '--gap': `${trackGap}px` }}>
        {projects.map((p, i) => (
          <article className="project-card slide" key={p.title} aria-hidden={i < index || i >= index + visible}>
            <span>0{i+1}</span>
            <p className="type">{p.type}</p>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <div>{p.stack.map(x => <em key={x}>{x}</em>)}</div>
            {p.url && <a className="btn ghost view-btn" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`View live site: ${p.title}`}>View Site <ArrowUpRight size={14} aria-hidden="true"/></a>}
          </article>
        ))}
      </div>
    </div>
    <button type="button" className="slider-btn next" onClick={next} aria-label="Next project"><ChevronRight size={20} aria-hidden="true"/></button>

    <div className="slider-dots">
      {Array.from({ length: maxIndex + 1 }).map((_, i) => (
        <button type="button" key={i} className={`dot ${i === index ? 'active' : ''}`} onClick={() => setIndex(i)} aria-label={`Go to project slide ${i+1}`}></button>
      ))}
    </div>
  </div>;
}

function ContactForm() {
  const [status, setStatus] = useState('');
  const [mailtoHref, setMailtoHref] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const projectType = String(data.projectType || 'Website / Landing Page').trim();
    const message = String(data.message || '').trim();

    if (!name || !email || !message) {
      setStatus('Please fill in your name, email, and message.');
      setMailtoHref('');
      return;
    }

    const subject = `Portfolio Inquiry: ${projectType} - ${name}`;
    const body = `Hi Tanisha,\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType}\n\nMessage:\n${message}`;
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setMailtoHref(href);
    setStatus('Opening your email app. If it did not launch, use the link below or reach me on LinkedIn or WhatsApp.');

    const link = document.createElement('a');
    link.href = href;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return <form className="contact-form" onSubmit={handleSubmit}>
    <input name="name" placeholder="Your name" aria-label="Your name" required />
    <input name="email" type="email" placeholder="Email address" aria-label="Email address" required />
    <select name="projectType" aria-label="Project type" defaultValue="Website / Landing Page">
      <option>Website / Landing Page</option>
      <option>Sales Funnel &amp; GoHighLevel (incl. A2P)</option>
      <option>CRM &amp; Email Automation (Klaviyo / Mailchimp)</option>
      <option>Zapier / Make.com / n8n Automation</option>
      <option>Shopify / Webflow / WooCommerce / WordPress</option>
      <option>Custom Plugin, Dashboard or Fix</option>
    </select>
    <textarea name="message" placeholder="Tell me what we are building..." aria-label="Project details" required />
    <button className="btn primary" type="submit">Send via Email <Send size={18} aria-hidden="true"/></button>
    {status && (
      <p className="form-status" role="status">
        {status}{' '}
        {mailtoHref && (
          <a className="status-inline-link" href={mailtoHref}>Open email draft</a>
        )}
      </p>
    )}
  </form>;
}

function ContactLinks() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="socials">
        <a className="social-link email" href={`mailto:${CONTACT_EMAIL}`}>
          <span className="social-icon-wrap"><Mail size={19} aria-hidden="true" /></span>
          <span className="social-meta">
            <strong>Email</strong>
            <span>{CONTACT_EMAIL}</span>
          </span>
          <ArrowUpRight className="social-arrow" size={16} aria-hidden="true" />
        </a>
        <a className="social-link linkedin" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
          <span className="social-icon-wrap"><LinkedInIcon size={19} /></span>
          <span className="social-meta">
            <strong>LinkedIn</strong>
            <span>linkedin.com/in/tanisha-r04</span>
          </span>
          <ArrowUpRight className="social-arrow" size={16} aria-hidden="true" />
        </a>
        <a className="social-link whatsapp" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          <span className="social-icon-wrap"><WhatsAppIcon size={19} /></span>
          <span className="social-meta">
            <strong>WhatsApp</strong>
            <span>{WHATSAPP_DISPLAY}</span>
          </span>
          <ArrowUpRight className="social-arrow" size={16} aria-hidden="true" />
        </a>
      </div>
      <button type="button" className="copy-email-btn" onClick={handleCopyEmail}>
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        <span>{copied ? 'Email copied!' : 'Copy email address'}</span>
      </button>
    </div>
  );
}

function App() {
  return <main>
    <nav className="nav" aria-label="Main navigation">
      <a href="#home" className="brand">Tanisha</a>
      <div><a href="#services">Services</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#contact">Contact</a></div>
    </nav>
    <Hero />
    <div className="marquee" aria-hidden="true"><span>✦ WEBSITES &amp; LANDING PAGES ✦ SALES FUNNELS ✦ CRM &amp; AUTOMATION ✦ GOHIGHLEVEL &amp; A2P ✦ KLAVIYO &amp; MAILCHIMP ✦ ZAPIER • MAKE • N8N ✦ </span><span>✦ WEBSITES &amp; LANDING PAGES ✦ SALES FUNNELS ✦ CRM &amp; AUTOMATION ✦ GOHIGHLEVEL &amp; A2P ✦ KLAVIYO &amp; MAILCHIMP ✦ ZAPIER • MAKE • N8N ✦ </span></div>
    <Section id="about" kicker="Profile" title="Web Developer and Automation Specialist.">
      <p className="wide-text">I am a freelance web developer and automation specialist with 3+ years of experience building lead generation websites, landing pages, sales funnels, and custom dashboards, alongside Shopify, Webflow, WooCommerce, WordPress, PHP, and custom plugins.</p>
      <p className="wide-text">I work with business owners, coaches, clinics, real estate teams, e-commerce brands, and marketing agencies across the US, UK, Australia, UAE, and worldwide remote, including white-label web development for overflow work. From GoHighLevel, Klaviyo email automation, and Mailchimp automation to Zapier, Make.com, n8n, API and webhook integrations, payment setup, email and SMS follow-up, and A2P registration support, I help turn visitors into leads cleanly.</p>
      <div className="stat-grid">
        <div><b>3+ yrs</b><span>hands-on dev experience</span></div>
        <div><b>Apr 2023 - Dec 2026</b><span>Web Developer at Avaptech Solutions</span></div>
        <div><b>MCA</b><span>2025 - Present · IKGPTU</span></div>
      </div>
    </Section>
    <Section id="services" kicker="Services" title="Websites, funnels, CRM and automation built to work together.">
      <div className="services-grid">
        {services.map(({ icon: Icon, title, desc }) => (
          <article className="service-card" key={title}>
            <Icon aria-hidden="true" />
            <h3>{title}</h3>
            <p>{desc}</p>
          </article>
        ))}
      </div>
    </Section>
    <Section id="skills" kicker="Skills" title="Tools and platforms behind every build.">
      <div className="skill-groups">
        {skillGroups.map((group) => (
          <div className="skill-group" key={group.title}>
            <h3>{group.title}</h3>
            <div className="skill-cloud">{group.items.map((item) => <span key={item}>{item}</span>)}</div>
          </div>
        ))}
      </div>
      <div className="feature-grid"><article><Layers aria-hidden="true"/><h3>Websites &amp; Funnels</h3><p>Landing pages, lead generation websites and sales funnels built to convert.</p></article><article><Workflow aria-hidden="true"/><h3>CRM &amp; Automation</h3><p>GoHighLevel setup, Klaviyo, Mailchimp, email and SMS follow-up, and A2P support.</p></article><article><Database aria-hidden="true"/><h3>Integrations &amp; Backend</h3><p>Zapier, Make.com, n8n, APIs, webhooks, payments, PHP, MySQL and custom dashboards.</p></article><article><ShieldCheck aria-hidden="true"/><h3>Care &amp; Security</h3><p>Migrations, DNS, hosting, SSL, security and speed optimisation.</p></article></div>
    </Section>
    <Section id="projects" kicker="Selected Projects" title="Selected client builds and automation systems.">
      <ProjectsSlider projects={projects} />
    </Section>
    <Section id="experience" kicker="Experience + Education" title="Built in real projects, upgraded through study.">
      <div className="timeline">
        <div className="timeline-card">
          <div className="timeline-head">
            <BriefcaseBusiness aria-hidden="true" />
            <div>
              <h3>Web Developer - Avaptech Solutions</h3>
              <span className="timeline-date">Apr 2023 - Dec 2026</span>
            </div>
          </div>
          <ul className="timeline-list">
            {experienceHighlights.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
        <div className="timeline-card">
          <div className="timeline-head">
            <GraduationCap aria-hidden="true" />
            <div>
              <h3>IK Gujral Punjab Technical University</h3>
              <span className="timeline-date">Education</span>
            </div>
          </div>
          <div className="education-grid">
            <div className="edu-item">
              <span className="edu-date">2025 - Present</span>
              <h4>MCA</h4>
              <p>Master of Computer Applications</p>
            </div>
            <div className="edu-item">
              <span className="edu-date">2022 - 2025</span>
              <h4>BCA</h4>
              <p>Bachelor of Computer Applications</p>
            </div>
          </div>
        </div>
      </div>
    </Section>
    <Section id="contact" kicker="Contact" title="Ready to turn more visitors into leads?">
      <div className="contact-layout">
        <div>
          <p className="wide-text">Send the brief for your next website, funnel, CRM, or automation project. I take on freelance work and white-label development for agencies across the US, UK, Australia, UAE, and worldwide remote.</p>
          <p className="contact-location"><MapPin size={16} aria-hidden="true"/> {LOCATION_LABEL}</p>
          <ContactLinks />
        </div>
        <ContactForm/>
      </div>
    </Section>
    <footer>© {new Date().getFullYear()} Tanisha Rajput · Web Developer and Automation Specialist.</footer>
  </main>;
}

export default App;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
