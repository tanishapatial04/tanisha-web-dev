import React, { useState } from 'react';
import { ArrowUp, Heart, Mail } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { LinkedInSvg, GitHubSvg } from '../ui/BrandIcons';

export default function Footer({ onSecretFound }: { onSecretFound?: () => void }) {
  const [revealed, setRevealed] = useState(false);

  const handleHeart = () => {
    setRevealed((r) => !r);
    onSecretFound?.();
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div>
            <span className="pixel-font" style={{ fontSize: 18, fontWeight: 700, color: 'var(--cream-blush)' }}>
              {PROFILE.brand}
            </span>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--cream-muted)' }}>
              {PROFILE.brandTagline}
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#experience">Journey</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="footer-socials">
            <a className="nav-icon-btn" href={`mailto:${PROFILE.email}`} aria-label="Email Tanisha">
              <Mail size={16} aria-hidden="true" />
            </a>
            <a className="nav-icon-btn" href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="Tanisha LinkedIn">
              <LinkedInSvg size={16} />
            </a>
            <a className="nav-icon-btn" href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="Tanisha GitHub">
              <GitHubSvg size={16} />
            </a>
            <a className="pixel-btn pixel-btn-secondary" href="#home" style={{ padding: '7px 12px', fontSize: 12 }} aria-label="Back to top">
              <ArrowUp size={14} aria-hidden="true" /> Top
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {PROFILE.name}. {PROFILE.footerNote}</span>
          <button
            type="button"
            className="secret-heart-btn"
            onClick={handleHeart}
            aria-label="Secret heart easter egg"
            title="Hmm?"
          >
            <Heart size={16} fill={revealed ? '#F3B8CA' : 'none'} aria-hidden="true" />
          </button>
        </div>

        {revealed && (
          <div className="secret-toast" role="status">
            {PROFILE.secretFooterMessage}
          </div>
        )}
      </div>
    </footer>
  );
}
