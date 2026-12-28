import React from 'react';
import { ArrowDown, ArrowUpRight, MapPin, RotateCcw, RefreshCw } from 'lucide-react';
import { PROFILE } from '../../data/profile';

interface HeroSectionProps {
  bubbleText: string;
  onReplayWave: () => void;
  onReplaySpin: () => void;
}

/**
 * Open full-viewport Hero over the live 3D Minecraft cherry-blossom world.
 * Left column holds typography & CTAs; right side stays completely open so Pinkie
 * stands, waves, tracks the cursor, and invites clicks directly in the 3D world.
 */
export default function HeroSection({
  bubbleText,
  onReplayWave,
  onReplaySpin
}: HeroSectionProps) {
  return (
    <section id="home" className="hero-section world-section-card-left">
      <div className="container hero-grid-world">
        <div className="hero-copy voxel-card hero-copy-panel">
          <div className="hero-status">
            <span className="status-dot" aria-hidden="true" />
            <span>{PROFILE.availability}</span>
          </div>

          <p className="hero-eyebrow">{PROFILE.eyebrow}</p>

          <h1 className="hero-title">
            I build things
            <br />
            <span className="accent">for the web.</span>
          </h1>

          <div className="hero-identity">
            <span>{PROFILE.name}</span>
            <span className="sep" aria-hidden="true">/</span>
            <span className="role">{PROFILE.shortRole}</span>
          </div>

          <p className="hero-intro">{PROFILE.heroIntro}</p>

          <div className="hero-buttons">
            <a href="#about" className="pixel-btn pixel-btn-primary">
              Explore my world <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a href="#projects" className="pixel-btn pixel-btn-secondary">
              View projects <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="hero-meta-row">
            <span className="hero-meta-item">
              <MapPin size={14} aria-hidden="true" /> {PROFILE.location}
            </span>
            <span className="hero-meta-item">{PROFILE.brandTagline}</span>
          </div>
        </div>

        {/* Open viewport window framing Pinkie standing in the cherry-blossom valley */}
        <div className="hero-open-stage">
          <div className="speech-bubble" role="status" aria-live="polite" key={bubbleText}>
            {bubbleText}
          </div>

          <div className="hero-stage-controls">
            <span className="hero-stage-hint">Scroll to walk · Click Pinkie!</span>
            <div className="hero-stage-toolbar">
              <button
                type="button"
                className="stage-mini-btn"
                onClick={onReplayWave}
                aria-label="Replay character wave animation"
              >
                <RotateCcw size={12} aria-hidden="true" /> Wave
              </button>
              <button
                type="button"
                className="stage-mini-btn"
                onClick={onReplaySpin}
                aria-label="Spin character 360 degrees"
              >
                <RefreshCw size={12} aria-hidden="true" /> Spin
              </button>
            </div>
          </div>
        </div>
      </div>

      <a href="#about" className="scroll-cue" aria-label="Scroll to walk forward to About section">
        Scroll to walk with Pinkie <ArrowDown size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
