import React from 'react';
import { BriefcaseBusiness, GraduationCap } from 'lucide-react';
import { JOURNEY } from '../../data/experience';

export default function ExperienceSection() {
  return (
    <section id="experience" className="section">
      <div className="container">
        <div className="section-header reveal-up">
          <span className="section-tag">◇ Experience · My Journey</span>
          <h2 className="section-title">Quest log &amp; progression.</h2>
          <p className="section-lead">
            Real agency work and formal study side by side, built one shipped project at a time.
          </p>
        </div>

        <div className="quest-timeline">
          {JOURNEY.map((entry) => (
            <article
              key={entry.id}
              className={`quest-entry voxel-card reveal-up ${entry.kind === 'education' ? 'is-edu' : ''}`}
            >
              <span className="quest-marker" aria-hidden="true">
                {entry.kind === 'work' ? <BriefcaseBusiness size={13} /> : <GraduationCap size={13} />}
              </span>
              <div className="quest-meta">
                <span className="quest-level">{entry.level}</span>
                <span className="quest-period">{entry.period}</span>
              </div>
              <h3>{entry.title}</h3>
              <p className="quest-org">{entry.organization}</p>
              <p className="quest-summary">{entry.summary}</p>
              <ul className="quest-list">
                {entry.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
