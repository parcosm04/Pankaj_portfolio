import { SITE_PROFILE } from '../data/portfolio';

export function ConnectSection() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="connect" className="section-band connect-section">
      <div className="container">
        <div className="section-meta-bar" style={{ marginBottom: 0 }}>
          <span className="section-meta-left">
            <span className="section-meta-num">07</span>
            <span className="section-meta-dot" aria-hidden="true" />
            <span>Connect</span>
          </span>
          <span className="section-meta-right">Open to internships &amp; hardware projects</span>
        </div>
      </div>

      <div className="container connect-center">
        <h2 className="connect-heading">
          <span className="text-outline">Let&apos;s</span>{' '}
          <span className="text-gold">connect.</span>
        </h2>

        <p className="connect-sub">
          Available for VLSI, digital design, computer architecture, and embedded systems opportunities.
        </p>

        {SITE_PROFILE.email ? (
          <a href={`mailto:${SITE_PROFILE.email}`} className="connect-email">
            {SITE_PROFILE.email}
          </a>
        ) : (
          <a
            href={SITE_PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="connect-email"
          >
            Message via LinkedIn ↗
          </a>
        )}

        <div className="connect-links">
          <a
            href={SITE_PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="minimal-link"
          >
            LinkedIn <span className="arrow" aria-hidden="true">↗</span>
          </a>
          <a
            href={SITE_PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="minimal-link"
          >
            GitHub <span className="arrow" aria-hidden="true">↗</span>
          </a>
          <a
            href={SITE_PROFILE.resumeUrl || SITE_PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="minimal-link"
          >
            Resume <span className="arrow" aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            className="minimal-link minimal-link-muted"
          >
            Back to top <span className="arrow" aria-hidden="true">↑</span>
          </button>
        </div>
      </div>

      <div className="container">
        <footer className="site-footer">
          <span>{SITE_PROFILE.location}</span>
          <span>
            &copy; {new Date().getFullYear()} {SITE_PROFILE.name}
          </span>
        </footer>
      </div>
    </section>
  );
}
