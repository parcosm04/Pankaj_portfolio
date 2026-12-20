import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SITE_PROFILE } from '../data/portfolio';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-line-inner', {
        yPercent: 110,
        duration: 0.95,
        ease: 'power4.out',
        stagger: 0.085,
        delay: 0.06,
      });
      gsap.from('.hero-fade', {
        y: 18,
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.32,
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const scrollToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" ref={heroRef} className="section-band hero-section">
      <div className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div className="hero-grid">
          <div className="hero-copy read-scrim-left">
            <p className="eyebrow hero-eyebrow-row hero-fade">
              <span className="hero-eyebrow-rule" aria-hidden="true" />
              <span>{SITE_PROFILE.name}</span>
            </p>

            <h1 className="hero-title">
              <span className="hero-title-line">
                <span className="hero-line-inner hero-outline">Digital</span>
              </span>
              <span className="hero-title-line">
                <span className="hero-line-inner hero-solid">Design &amp;</span>
              </span>
              <span className="hero-title-line">
                <span className="hero-line-inner hero-solid">Embedded</span>
              </span>
              <span className="hero-title-line">
                <span className="hero-line-inner hero-accent">Systems.</span>
              </span>
            </h1>

            <p className="hero-summary hero-fade">
              Building digital circuits, RISC-V architectures, and connected embedded hardware from the ground up.
            </p>

            <div className="hero-actions hero-fade">
              <a href="#projects" onClick={scrollToProjects} className="minimal-link">
                Explore work <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <a
                href={SITE_PROFILE.resumeUrl || SITE_PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="minimal-link minimal-link-muted arrow-down"
              >
                {SITE_PROFILE.resumeUrl ? 'Download resume' : 'Resume / LinkedIn'}{' '}
                <span className="arrow" aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div aria-hidden="true" />
        </div>

        <div className="hero-bottom-bar hero-fade">
          <div className="hero-bottom-meta">
            <span>VLSI · Computer Architecture · Embedded</span>
            <span style={{ color: 'var(--text-dim)' }}>/</span>
            <span>{SITE_PROFILE.location}</span>
          </div>

          <div className="hero-scroll-hint" aria-hidden="true">
            <span className="scroll-line" />
            <span>Scroll to explore</span>
          </div>
        </div>
      </div>
    </section>
  );
}
