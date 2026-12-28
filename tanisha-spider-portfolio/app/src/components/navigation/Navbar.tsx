import React from 'react';
import { Menu, X, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { PROFILE } from '../../data/profile';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' }
];

interface NavbarProps {
  activeSection: string;
  soundOn: boolean;
  onToggleSound: () => void;
  lowMotion: boolean;
  onToggleMotion: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
}

export default function Navbar({
  activeSection,
  soundOn,
  onToggleSound,
  lowMotion,
  onToggleMotion,
  mobileOpen,
  onToggleMobile,
  onCloseMobile
}: NavbarProps) {
  return (
    <>
      <header className="site-nav">
        <a href="#home" className="nav-brand" onClick={onCloseMobile}>
          <svg className="nav-brand-heart" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="2" y="3" width="5" height="4" fill="#F3B8CA" />
            <rect x="9" y="3" width="5" height="4" fill="#F3B8CA" />
            <rect x="1" y="5" width="14" height="4" fill="#DF91AB" />
            <rect x="3" y="4" width="2" height="2" fill="#FCE7E6" />
            <rect x="3" y="9" width="10" height="2" fill="#DF91AB" />
            <rect x="5" y="11" width="6" height="2" fill="#C4718E" />
            <rect x="7" y="13" width="2" height="1" fill="#C4718E" />
          </svg>
          <span>{PROFILE.brand}</span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${activeSection === item.id ? 'is-active' : ''}`}
              aria-current={activeSection === item.id ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`nav-icon-btn ${lowMotion ? '' : 'is-on'}`}
            onClick={onToggleMotion}
            aria-label={lowMotion ? 'Enable animations' : 'Switch to low motion mode'}
            title={lowMotion ? 'Motion: Reduced (Click to enable)' : 'Motion: On (Click to reduce)'}
          >
            <Sparkles size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`nav-icon-btn ${soundOn ? 'is-on' : ''}`}
            onClick={onToggleSound}
            aria-label={soundOn ? 'Mute soft click chimes' : 'Enable soft click chimes'}
            title={soundOn ? 'Sound: On' : 'Sound: Off'}
          >
            {soundOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
          </button>
          <a href="#contact" className="pixel-btn pixel-btn-primary nav-cta">
            Send Quest
          </a>
          <button
            type="button"
            className="nav-mobile-toggle"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={onToggleMobile}
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <nav className="nav-mobile-drawer" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeSection === item.id ? 'is-active' : ''}
              onClick={onCloseMobile}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
