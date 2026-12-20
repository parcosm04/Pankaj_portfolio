import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FEATURED_PROJECTS, type FormationId } from '../data/portfolio';

interface ProjectsSectionProps {
  onSelectFormation: (id: FormationId) => void;
}

export function ProjectsSection({ onSelectFormation }: ProjectsSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeProject = FEATURED_PROJECTS[activeIdx];

  const activate = (idx: number) => {
    const nextIdx = (idx + FEATURED_PROJECTS.length) % FEATURED_PROJECTS.length;
    setActiveIdx(nextIdx);
    onSelectFormation(FEATURED_PROJECTS[nextIdx].formation);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activate(idx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activate(idx - 1);
    }
  };

  return (
    <section id="projects" className="section-band projects-section">
      <div className="container">
        <div className="section-meta-bar">
          <span className="section-meta-left">
            <span className="section-meta-num">03</span>
            <span className="section-meta-dot" aria-hidden="true" />
            <span>Selected Work</span>
          </span>
          <Link to="/projects" className="minimal-link" style={{ fontSize: '0.72rem' }}>
            View full archive <span className="arrow" aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="projects-layout">
          <div className="projects-list-wrap read-scrim-left">
            <ul className="project-selector-list" role="tablist" aria-label="Featured projects">
              {FEATURED_PROJECTS.map((project, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <li key={project.id} className="project-selector-item">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`project-panel-${project.id}`}
                      className={`project-selector-btn${isActive ? ' active' : ''}`}
                      onClick={() => activate(idx)}
                      onMouseEnter={() => activate(idx)}
                      onFocus={() => activate(idx)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                    >
                      <span className="project-index">{project.index}</span>
                      <span className="project-selector-title">{project.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            id={`project-panel-${activeProject.id}`}
            role="tabpanel"
            aria-label={activeProject.title}
            className="project-active-panel"
          >
            <div className="project-active-header">
              <p className="project-domain-tag">{activeProject.domain}</p>
              <span className="project-status-tag">{activeProject.status}</span>
            </div>
            <p className="project-active-desc">{activeProject.summary}</p>
            <p className="project-tech-line">{activeProject.technologies.join(' · ')}</p>
            <div className="project-active-links">
              <Link to={`/project/${activeProject.slug}`} className="minimal-link">
                View project <span className="arrow" aria-hidden="true">↗</span>
              </Link>
              {activeProject.github && (
                <a
                  href={activeProject.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="minimal-link minimal-link-muted"
                >
                  GitHub <span className="arrow" aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
