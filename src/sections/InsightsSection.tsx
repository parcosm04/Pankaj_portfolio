import { ArrowUpRight } from 'lucide-react';
import { InsightThumbnail } from '../components/InsightThumbnail';
import { INSIGHTS, SITE_PROFILE } from '../data/portfolio';

export function InsightsSection() {
  return (
    <section id="insights" className="section-band insights-section">
      <div className="container">
        <div className="section-meta-bar">
          <span className="section-meta-left">
            <span className="section-meta-num">06</span>
            <span className="section-meta-dot" aria-hidden="true" />
            <span>Technical Notes</span>
          </span>
          <a
            href={SITE_PROFILE.linkedinActivity}
            target="_blank"
            rel="noopener noreferrer"
            className="minimal-link"
            style={{ fontSize: '0.72rem' }}
          >
            More on LinkedIn <span className="arrow" aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="insights-header">
          <h2 className="display-heading section-heading" style={{ marginBottom: 0 }}>
            <span className="text-outline">Recent</span>{' '}
            <span className="accent-solid">insights.</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '38ch', fontSize: '0.94rem' }}>
            Short engineering notes covering pipelined processors, ASIC flows, and embedded hardware.
          </p>
        </div>

        <div className="insights-grid">
          {INSIGHTS.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="insight-card"
            >
              <div className="insight-thumb">
                <InsightThumbnail visual={item.visual} />
              </div>
              <div className="insight-meta">
                <span>{item.topic}</span>
                <span style={{ color: 'var(--text-dim)' }}>{item.date}</span>
              </div>
              <h3 className="insight-title">{item.title}</h3>
              <p className="insight-summary">{item.summary}</p>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--gold)',
                  marginTop: 'auto',
                }}
              >
                Read note <ArrowUpRight size={13} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
