import React from 'react';
import { ArrowDown, ArrowUpRight, MapPin, RotateCcw, RefreshCw, Gamepad2 } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import type { WorldTheme } from '../../three/textures/worldTextures';

interface HeroSectionProps {
  bubbleText: string;
  worldTheme: WorldTheme;
  isZombie: boolean;
  onReplayWave: () => void;
  onReplaySpin: () => void;
  onCureZombie: () => void;
  onOpenArcade: () => void;
}

/**
 * Open full-viewport Hero over the live 3D Minecraft world.
 * Left column holds typography & CTAs; right side stays completely open so Mini
 * stands, waves, tracks the cursor, and invites clicks directly in the 3D world.
 */
export default function HeroSection({
  bubbleText,
  worldTheme,
  isZombie,
  onReplayWave,
  onReplaySpin,
  onCureZombie,
  onOpenArcade
}: HeroSectionProps) {
  return (
    <section id="home" className="hero-section world-section-card-left">
      <div className="container hero-grid-world">
        <div className="hero-copy voxel-card hero-copy-panel">
          <div className="hero-status">
            <span className="status-dot" aria-hidden="true" />
            <span>
              {worldTheme === 'newyear'
                ? 'Happy New Year 2027 · Open for builds'
                : PROFILE.availability}
            </span>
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

        {/* Open viewport window framing Mini standing in the world */}
        <div className="hero-open-stage">
          <div
            className={`speech-bubble ${isZombie ? 'is-zombie' : ''}`}
            role="status"
            aria-live="polite"
            key={bubbleText}
          >
            {bubbleText}
          </div>

          <div className="hero-stage-controls">
            <span className="hero-stage-hint">
              {isZombie ? 'Oops! Zombie mode (10s)' : 'Scroll to walk · Click Mini 4x!'}
            </span>
            <div className="hero-stage-toolbar">
              {isZombie ? (
                <button
                  type="button"
                  className="stage-mini-btn is-cure"
                  onClick={onCureZombie}
                  aria-label="Cure Zombie Mini back to normal"
                >
                  Cure ♡
                </button>
              ) : (
                <button
                  type="button"
                  className="stage-mini-btn"
                  onClick={onReplayWave}
                  aria-label="Replay character wave animation"
                >
                  <RotateCcw size={12} aria-hidden="true" /> Wave
                </button>
              )}
              <button
                type="button"
                className="stage-mini-btn"
                onClick={onReplaySpin}
                aria-label="Spin character 360 degrees"
              >
                <RefreshCw size={12} aria-hidden="true" /> Spin
              </button>
              <button
                type="button"
                className="stage-mini-btn is-games"
                onClick={onOpenArcade}
                aria-label="Play Minecraft mini-games"
              >
                <Gamepad2 size={12} aria-hidden="true" /> Play
              </button>
            </div>
          </div>
        </div>
      </div>

      <a href="#about" className="scroll-cue" aria-label="Scroll to walk forward to About section">
        Scroll to walk with Mini <ArrowDown size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
