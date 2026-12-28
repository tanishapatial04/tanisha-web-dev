import React, { useState } from 'react';
import { Mail, MessageCircle, ArrowUpRight, Copy, Check, Send, Globe, Download } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { LinkedInSvg, GitHubSvg } from '../ui/BrandIcons';
import resumePdf from '../../assets/Tanisha_Thakur_Resume.pdf';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [mailtoHref, setMailtoHref] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (!cleanName) nextErrors.name = 'Please enter your name.';
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (cleanMsg.length < 10) nextErrors.message = 'Please add a short note about your project (10+ characters).';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      return;
    }

    setStatus('loading');
    const subject = `Quest Inquiry from ${cleanName}`;
    const body = `Hi Tanisha,\n\nName: ${cleanName}\nEmail: ${cleanEmail}\n\nMessage:\n${cleanMsg}`;
    const href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setTimeout(() => {
      setMailtoHref(href);
      setStatus('success');
      const link = document.createElement('a');
      link.href = href;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }, 320);
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="section-header reveal-up">
          <span className="section-tag">◇ Contact · Send Me a Quest</span>
          <h2 className="section-title">
            Ready to turn more visitors into leads?
            <br />
            <span style={{ color: 'var(--pastel-pink)' }}>Let&apos;s build something together. ♡</span>
          </h2>
          <p className="section-lead">{PROFILE.availabilityLong}</p>
        </div>

        <div className="contact-grid">
          <div className="contact-info-card voxel-card reveal-up">
            <p>
              Send over your website, funnel, CRM or automation brief. I work with business owners and marketing agencies across the US, UK, Australia, UAE and worldwide remote.
            </p>

            <div className="contact-channels">
              <a className="channel-link" href={`mailto:${PROFILE.email}`}>
                <span className="channel-icon"><Mail size={18} aria-hidden="true" /></span>
                <span className="channel-text">
                  <strong>Email</strong>
                  <span>{PROFILE.email}</span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a className="channel-link" href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
                <span className="channel-icon"><LinkedInSvg size={18} /></span>
                <span className="channel-text">
                  <strong>LinkedIn</strong>
                  <span>linkedin.com/in/tanisha-r04</span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a className="channel-link" href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <span className="channel-icon"><MessageCircle size={18} aria-hidden="true" /></span>
                <span className="channel-text">
                  <strong>WhatsApp</strong>
                  <span>{PROFILE.phoneDisplay}</span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a className="channel-link" href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
                <span className="channel-icon"><GitHubSvg size={18} /></span>
                <span className="channel-text">
                  <strong>GitHub</strong>
                  <span>github.com/tanishapatial04</span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a className="channel-link" href={PROFILE.portfolioUrl} target="_blank" rel="noopener noreferrer">
                <span className="channel-icon"><Globe size={18} aria-hidden="true" /></span>
                <span className="channel-text">
                  <strong>Portfolio</strong>
                  <span>tanisha-web-dev.vercel.app</span>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>

            <div className="copy-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="pixel-btn pixel-btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied ? 'Email copied!' : 'Copy email'}
              </button>
              <a
                href={resumePdf}
                download="Tanisha-Rajput-Resume.pdf"
                className="pixel-btn pixel-btn-ghost"
                aria-label="Download Tanisha Rajput resume PDF"
              >
                <Download size={14} aria-hidden="true" /> Resume PDF
              </a>
            </div>
          </div>

          <form className="contact-form voxel-card reveal-up" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="quest-name">Player Name</label>
              <input
                id="quest-name"
                name="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(errors.name)}
                required
              />
              {errors.name && <span className="form-error" role="alert">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="quest-email">Email</label>
              <input
                id="quest-email"
                name="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                required
              />
              {errors.email && <span className="form-error" role="alert">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="quest-message">Quest Details</label>
              <textarea
                id="quest-message"
                name="message"
                placeholder="Tell me about your website, funnel, CRM or automation goal..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={Boolean(errors.message)}
                required
              />
              {errors.message && <span className="form-error" role="alert">{errors.message}</span>}
            </div>

            <button type="submit" className="pixel-btn pixel-btn-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Preparing draft...' : 'Send Quest'} <Send size={15} aria-hidden="true" />
            </button>

            {status === 'success' && (
              <div className="form-feedback" role="status" aria-live="polite">
                Because no backend email API is wired here, this opens a pre-filled draft in your email app. If it did not open,{' '}
                <a href={mailtoHref}>open your pre-filled email draft</a>.
              </div>
            )}
            {status === 'error' && (
              <div className="form-feedback is-error" role="alert">
                Please fix the highlighted fields above and try again.
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
