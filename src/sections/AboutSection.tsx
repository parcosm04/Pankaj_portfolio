import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_PROFILE } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.82,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 72%',
          toggleActions: 'play none none reverse',
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={ref} className="section-band">
      <div className="container">
        <div className="section-meta-bar about-reveal">
          <span className="section-meta-left">
            <span className="section-meta-num">02</span>
            <span className="section-meta-dot" aria-hidden="true" />
            <span>Profile</span>
          </span>
          <span className="section-meta-right">Silicon · Architecture · Firmware</span>
        </div>

        <div className="about-grid">
          <div className="about-spacer" aria-hidden="true" />

          <div className="about-copy read-scrim-right">
            <h2 className="display-heading section-heading about-reveal">
              <span className="text-outline">About</span>{' '}
              <span className="accent-solid">me.</span>
            </h2>
            <p className="about-body about-reveal">{SITE_PROFILE.aboutBio}</p>

            <div className="about-meta-list about-reveal">
              <div className="about-meta-item">
                <span className="about-meta-label">Institute</span>
                <span className="about-meta-value">{SITE_PROFILE.institution}</span>
              </div>
              <div className="about-meta-item">
                <span className="about-meta-label">Discipline</span>
                <span className="about-meta-value">{SITE_PROFILE.degree}</span>
              </div>
              <div className="about-meta-item">
                <span className="about-meta-label">Leadership</span>
                <span className="about-meta-value">{SITE_PROFILE.roleHighlight}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
