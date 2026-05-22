import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Mail, Download, ArrowUpRight, Sparkles, Code2, Database, Workflow, ShieldCheck, GraduationCap, BriefcaseBusiness, Send, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import heroImage from './assets/hero-no-bg.png';
import resumePdf from './assets/Tanisha_Thakur_Resume.pdf';
import './styles.css';

const skills = [
  'WordPress', 'PHP', 'MySQL', 'JavaScript', 'jQuery', 'AJAX', 'GraphQL', 'REST API',
  'WooCommerce', 'ACF', 'Elementor', 'WPBakery', 'Divi', 'Webflow', 'Shopify',
  'GoHighLevel', 'Zapier', 'n8n', 'cPanel', 'DNS', 'SSL', 'Security Fixes'
];

const projects = [
  {
    title: 'AI Blog Generator Plugin',
    type: 'WordPress Plugin',
    desc: 'AI-powered blog generation flow with title-based content generation and pro feature-image concept.',
    stack: ['WordPress', 'PHP', 'AI APIs', 'Admin UI']
  },
  {
    title: 'HR / Leave Management Plugin',
    type: 'Custom Plugin',
    desc: 'Employee leave and task management with frontend submissions and admin-side visibility.',
    stack: ['PHP', 'MySQL', 'AJAX', 'WordPress']
  },
  {
    title: 'Funnel & Automation Systems',
    type: 'Automation Build',
    desc: 'Lead routing, CRM workflows, webhooks, email sequences, payments and community access automations.',
    stack: ['GHL', 'Zapier', 'n8n', 'Webhooks']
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
        alt="Hero image"
        initial={{ rotate: -3, y: -4 }}
        animate={{ rotate: [ -3, 3, -3 ], y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      />
    </div>
    <motion.div className="hero-copy" initial="hidden" animate="visible" variants={fadeUp}>
      <span className="eyebrow"><Sparkles size={16}/> WordPress • PHP • Automation</span>
      <h1>Tanisha <span>Thakur</span></h1>
      <p className="hero-lead">Spider-girl energy for websites that do not just sit pretty — they crawl through bugs, catch leads, and ship clean.</p>
      <div className="hero-actions">
        <a className="btn primary" href="#projects">See Projects <ArrowUpRight size={18}/></a>
        <a className="btn ghost" href={resumePdf} download>Resume <Download size={18}/></a>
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
    <button className="slider-btn prev" onClick={prev} aria-label="Previous"><ChevronLeft size={20}/></button>
    <div className="slider-window" ref={sliderWindowRef}>
      <div className="slider-track" style={{ transform: trackTransform, gap: `${trackGap}px`, '--visible': visible, '--gap': `${trackGap}px` }}>
        {projects.map((p, i) => (
          <article className="project-card slide" key={p.title} aria-hidden={i < index || i >= index + visible}>
            <span>0{i+1}</span>
            <p className="type">{p.type}</p>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <div>{p.stack.map(x => <em key={x}>{x}</em>)}</div>
            {p.url && <a className="btn ghost view-btn" href={p.url} target="_blank" rel="noopener noreferrer">View Site <ArrowUpRight size={14}/></a>}
          </article>
        ))}
      </div>
    </div>
    <button className="slider-btn next" onClick={next} aria-label="Next"><ChevronRight size={20}/></button>

    <div className="slider-dots">
      {Array.from({ length: maxIndex + 1 }).map((_, i) => (
        <button key={i} className={`dot ${i === index ? 'active' : ''}`} onClick={() => setIndex(i)} aria-label={`Go to slide ${i+1}`}></button>
      ))}
    </div>
  </div>;
}

function ContactForm() {
  const [status, setStatus] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus('Sending...');
    try {
      const res = await fetch(import.meta.env.VITE_API_URL || 'https://tanisha-web-dev.onrender.com/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(`Failed: ${res.status}`);
      form.reset();
      setStatus('Message saved. Your web is cast 🕸️');
    } catch (err) {
      console.error('Contact form error:', err);
      setStatus('Backend not connected yet. Add API or correct endpoint.');
    }
  };
  return <form className="contact-form" onSubmit={handleSubmit}>
    <input name="name" placeholder="Your name" required />
    <input name="email" type="email" placeholder="Email address" required />
    <select name="projectType" defaultValue="WordPress / Website Project">
      <option>WordPress / Website Project</option>
      <option>Automation Workflow</option>
      <option>Shopify / Webflow</option>
      <option>Custom Plugin</option>
    </select>
    <textarea name="message" placeholder="Tell me what we are building..." required />
    <button className="btn primary" type="submit">Send Message <Send size={18}/></button>
    {status && <p className="form-status">{status}</p>}
  </form>;
}

function App() {
  return <main>
    <nav className="nav"><a href="#home" className="brand">Tanisha</a><div><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#contact">Contact</a></div></nav>
    <Hero />
    <div className="marquee"><span>✦ CUSTOM THEMES ✦ WORDPRESS PLUGINS ✦ AUTOMATION SYSTEMS ✦ CLEAN PHP ✦ BUG HUNTER ✦ </span><span>✦ CUSTOM THEMES ✦ WORDPRESS PLUGINS ✦ AUTOMATION SYSTEMS ✦ CLEAN PHP ✦ BUG HUNTER ✦ </span></div>
    <Section id="about" kicker="About" title="I build sharp, secure, client-ready web systems.">
      <p className="wide-text">I’m a detail-oriented web developer specializing in WordPress, PHP, custom themes, plugins, admin dashboards, API integrations, migrations, hosting setup, DNS, SSL and advanced troubleshooting. Basically: if a site is haunted, I bring the digital exorcism kit.</p>
      <div className="stat-grid"><div><b>3+ yrs</b><span>hands-on dev experience</span></div><div><b>2023 – Now</b><span>Web Developer at Avaptech Solutions</span></div><div><b>MCA</b><span>Currently pursuing</span></div></div>
    </Section>
    <Section id="skills" kicker="Skills" title="My tech web — sticky in the best way.">
      <div className="skill-cloud">{skills.map(s => <span key={s}>{s}</span>)}</div>
      <div className="feature-grid"><article><Code2/><h3>Frontend + CMS</h3><p>Responsive websites with builders or fully custom code.</p></article><article><Database/><h3>Backend Logic</h3><p>PHP, MySQL, GraphQL and REST API integrations.</p></article><article><Workflow/><h3>Automation</h3><p>CRM workflows, Zapier, n8n, webhooks and funnel systems.</p></article><article><ShieldCheck/><h3>Security</h3><p>SSL, sanitization, escaping, malware cleanup and hardening.</p></article></div>
    </Section>
    <Section id="projects" kicker="Projects" title="Selected missions from the spider-verse.">
      <ProjectsSlider projects={projects} />
    </Section>
    <Section id="experience" kicker="Experience + Education" title="Built in real projects, upgraded through study.">
      <div className="timeline"><div><BriefcaseBusiness/><h3>Web Developer — Avaptech Solutions</h3><p>2023–Present · Responsive WordPress/PHP sites, server migrations, DNS, SSL, custom themes, ACF, plugins, admin dashboards and troubleshooting.</p></div><div><GraduationCap/><h3>BCA + MCA — IK Gujral Punjab Technical University</h3><p>BCA 2022–2025 · MCA pursuing 2025–Present.</p></div></div>
    </Section>
    <Section id="contact" kicker="Contact" title="Ready to launch something dangerously pretty?">
      <div className="contact-layout"><div><p className="wide-text">Send the brief. I’ll bring the strategy, clean code, and just enough spider energy to catch every broken edge case.</p><div className="socials"><a href="mailto:tanishapatial04@gmail.com"><Mail/> Email</a><a href="https://github.com/tanishapatial04" target="_blank"><Code2/> GitHub</a></div></div><ContactForm/></div>
    </Section>
    <footer>© {new Date().getFullYear()} Tanisha Thakur · Designed with dark pink webs and developer chaos.</footer>
  </main>;
}

export default App;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
