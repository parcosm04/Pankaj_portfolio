import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const WORDS = ['SELECTED WORK', 'SELECTED WORK', 'SELECTED WORK', 'SELECTED WORK', 'SELECTED WORK'];

export function MarqueeBand() {
  const bandRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const band = bandRef.current;
    const track = trackRef.current;
    if (!band || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        track,
        { xPercent: -4 },
        {
          xPercent: -34,
          ease: 'none',
          scrollTrigger: {
            trigger: band,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );
    }, band);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={bandRef} className="marquee-band" aria-hidden="true">
      <div ref={trackRef} className="marquee-track">
        {WORDS.map((word, idx) => (
          <div
            key={idx}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '2.2rem' }}
          >
            <span className={`marquee-item ${idx % 2 === 0 ? 'text-outline' : 'text-solid'}`}>
              {word}
            </span>
            <span className="marquee-dash" />
          </div>
        ))}
      </div>
    </div>
  );
}
