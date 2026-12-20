import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import type { ParticleEngine } from '../three/ParticleEngine';

interface ProjectsArchivePageProps {
  engine: ParticleEngine | null;
}

const FILTERS: Array<'All' | ProjectItem['domain']> = [
  'All',
  'Digital Design & VLSI',
  'Embedded Systems & IoT',
  'Electronics & Hardware',
  'Software & Tools',
];

export function ProjectsArchivePage({ engine }: ProjectsArchivePageProps) {
  const [filter, setFilter] = useState<'All' | ProjectItem['domain']>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    engine?.snapToFormation('experience', 4);
  }, [engine]);

  const filtered =
    filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.domain === filter);

  return (
    <main className="subpage">
      <div className="container">
        <Link to="/" className="minimal-link minimal-link-muted" style={{ fontSize: '0.78rem' }}>
          <ArrowLeft size={14} /> Back to portfolio
        </Link>

        <h1 className="display-heading section-heading" style={{ marginTop: '2rem' }}>
          <span className="text-outline">Project</span>{' '}
          <span className="accent-solid">archive.</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '56ch', fontSize: '1rem' }}>
          Verified hardware, semiconductor, embedded, and software repositories from GitHub.
        </p>

        <div className="filter-bar" role="tablist" aria-label="Filter projects by domain">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={filter === item}
              className={`filter-btn${filter === item ? ' active' : ''}`}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="archive-list">
          {filtered.map((project) => (
            <div key={project.id} className="archive-row">
              <span className="project-index">{project.index}</span>
              <div>
                <Link to={`/project/${project.slug}`} className="archive-title">
                  {project.title}
                </Link>
                <p className="archive-desc">{project.summary}</p>
              </div>
              <span className="archive-domain">{project.domain}</span>
              <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap' }}>
                <Link
                  to={`/project/${project.slug}`}
                  className="minimal-link"
                  style={{ fontSize: '0.76rem' }}
                >
                  Details <span className="arrow" aria-hidden="true">↗</span>
                </Link>
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="minimal-link minimal-link-muted"
                    style={{ fontSize: '0.76rem' }}
                  >
                    GitHub <span className="arrow" aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
