import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, PROJECT_CATEGORIES, type ProjectCategory, type ProjectItem } from '../../data/projects';

function ProjectCard({ project }: { project: ProjectItem }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5, ry: px * 5 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <article
      className="project-card voxel-card reveal-up"
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
      style={{
        transform:
          tilt.rx !== 0 || tilt.ry !== 0
            ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
            : undefined
      }}
    >
      <div className={`project-preview theme-${project.previewTheme}`}>
        <div className="preview-top">
          <span className="preview-type">{project.type}</span>
          <span className="preview-glyph" aria-hidden="true">{project.accentGlyph}</span>
        </div>
        <span className="pixel-font" style={{ fontSize: 12, color: 'var(--cream-muted)' }}>
          {project.liveUrl ? 'LIVE PROJECT ↗' : 'CUSTOM BUILD'}
        </span>
      </div>

      <div className="project-body">
        <h3>{project.title}</h3>
        <p className="project-role"><strong>Role:</strong> {project.role}</p>
        <p className="project-desc">{project.description}</p>

        {project.problem && project.solution && (
          <div className="project-ps">
            <div><strong>Problem:</strong> {project.problem}</div>
            <div style={{ marginTop: 4 }}><strong>Solution:</strong> {project.solution}</div>
          </div>
        )}

        <div className="project-tags">
          {project.stack.map((tech) => (
            <span className="pixel-tag" key={tech}>{tech}</span>
          ))}
        </div>

        <div className="project-links">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn pixel-btn-primary"
              aria-label={`View live project: ${project.title}`}
            >
              View live <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="project-note">Demo details available on request</span>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn pixel-btn-secondary"
              aria-label={`View GitHub repository for ${project.title}`}
            >
              GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProjectsSection() {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const filtered = category === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === category);

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section-header reveal-up">
          <span className="section-tag">◇ Projects · Things I&apos;ve Built</span>
          <h2 className="section-title">Selected builds &amp; client launches.</h2>
          <p className="section-lead">
            Verified builds from my portfolio, covering custom plugins, automation pipelines, Shopify storefronts and Webflow platforms.
          </p>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter projects by category">
          {PROJECT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`filter-tab ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
