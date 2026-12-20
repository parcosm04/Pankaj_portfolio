import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import type { ParticleEngine } from '../three/ParticleEngine';

interface ProjectDetailPageProps {
  engine: ParticleEngine | null;
}

export function ProjectDetailPage({ engine }: ProjectDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const projectIndex = PROJECTS.findIndex((p) => p.slug === slug);
  const project = projectIndex >= 0 ? PROJECTS[projectIndex] : undefined;
  const nextProject =
    projectIndex >= 0 ? PROJECTS[(projectIndex + 1) % PROJECTS.length] : PROJECTS[0];

  useEffect(() => {
    window.scrollTo(0, 0);
    if (project) {
      engine?.snapToFormation(project.formation, 2);
    }
  }, [engine, project]);

  if (!project) {
    return (
      <main className="subpage">
        <div className="container">
          <p className="eyebrow eyebrow-gold">Not Found</p>
          <h1 className="display-heading section-heading">Project unavailable.</h1>
          <Link to="/projects" className="minimal-link">
            Return to archive <span className="arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="subpage">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
          <Link to="/projects" className="minimal-link minimal-link-muted" style={{ fontSize: '0.78rem' }}>
            <ArrowLeft size={14} /> All projects
          </Link>
          <span className="eyebrow eyebrow-gold">{project.domain}</span>
        </div>

        <h1 className="display-heavy section-heading" style={{ marginTop: '2rem', maxWidth: '16ch' }}>
          {project.title}
        </h1>

        <p style={{ fontSize: 'clamp(1.08rem, 1.4vw, 1.28rem)', color: 'rgba(245,245,245,0.88)', maxWidth: '58ch', lineHeight: 1.68 }}>
          {project.description}
        </p>

        <div className="detail-grid">
          <div>
            <div className="detail-section-block">
              <p className="eyebrow eyebrow-gold">Engineering Highlights</p>
              <ul className="detail-list">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="detail-section-block">
              <p className="eyebrow eyebrow-gold">Architecture Breakdown</p>
              <div style={{ marginTop: '0.75rem' }}>
                {project.architecture.map((block) => (
                  <div key={block.label} className="detail-arch-item">
                    <p className="detail-arch-label">{block.label}</p>
                    <p className="detail-arch-copy">{block.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside>
            <div className="detail-section-block">
              <p className="eyebrow">Metadata</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', marginTop: '1rem' }}>
                <div>
                  <p className="about-meta-label">Status</p>
                  <p className="about-meta-value">{project.status}</p>
                </div>
                <div>
                  <p className="about-meta-label">Year</p>
                  <p className="about-meta-value">{project.year}</p>
                </div>
                <div>
                  <p className="about-meta-label">Technologies</p>
                  <p className="about-meta-value" style={{ color: 'var(--text-muted)' }}>
                    {project.technologies.join(' · ')}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem', marginTop: '2rem' }}>
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="minimal-link"
                  >
                    Source on GitHub <span className="arrow" aria-hidden="true">↗</span>
                  </a>
                )}
                {project.linkedin && (
                  <a
                    href={project.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="minimal-link minimal-link-muted"
                  >
                    LinkedIn updates <span className="arrow" aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>

            <div className="detail-section-block">
              <p className="eyebrow">Next project</p>
              <Link
                to={`/project/${nextProject.slug}`}
                className="display-heading"
                style={{
                  display: 'inline-block',
                  marginTop: '0.75rem',
                  fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
                  color: 'var(--text)',
                }}
              >
                {nextProject.title} ↗
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
