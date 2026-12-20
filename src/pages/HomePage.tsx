import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { FormationId } from '../data/portfolio';
import type { ParticleEngine } from '../three/ParticleEngine';
import { MarqueeBand } from '../components/MarqueeBand';
import { SectionRail } from '../components/SectionRail';
import { HeroSection } from '../sections/HeroSection';
import { AboutSection } from '../sections/AboutSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { SkillsSection } from '../sections/SkillsSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { InsightsSection } from '../sections/InsightsSection';
import { ConnectSection } from '../sections/ConnectSection';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  engine: ParticleEngine | null;
  onActiveSectionChange: (section: string) => void;
}

const SECTION_ANCHORS = [
  { id: 'home', stage: 0 },
  { id: 'about', stage: 1 },
  { id: 'projects', stage: 2 },
  { id: 'skills', stage: 3 },
  { id: 'experience', stage: 4 },
  { id: 'insights', stage: 4.55 },
  { id: 'connect', stage: 5 },
];

export function HomePage({ engine, onActiveSectionChange }: HomePageProps) {
  const [localActive, setLocalActive] = useState('home');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (!engine) return;

    let raf = 0;
    const computeStage = () => {
      const vh = window.innerHeight || 1;
      const viewCenter = window.scrollY + vh * 0.5;
      const anchors = SECTION_ANCHORS.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return { pos: 0, stage: s.stage };
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        return { pos: top + rect.height * 0.45, stage: s.stage };
      });

      let stage = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const scrollNorm = window.scrollY / maxScroll;

      if (scrollNorm >= 0.93) {
        // Guarantee exact lock onto the final Connect PP monogram formation
        stage = 5;
      } else if (viewCenter <= anchors[0].pos) {
        stage = 0;
      } else if (viewCenter >= anchors[anchors.length - 1].pos) {
        stage = 5;
      } else {
        for (let i = 0; i < anchors.length - 1; i++) {
          const a = anchors[i];
          const b = anchors[i + 1];
          if (viewCenter >= a.pos && viewCenter <= b.pos) {
            const span = Math.max(1, b.pos - a.pos);
            const t = (viewCenter - a.pos) / span;
            stage = a.stage + (b.stage - a.stage) * t;
            break;
          }
        }
      }

      engine.setScrollStage(stage, scrollNorm);
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(computeStage);
    };

    computeStage();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [engine]);

  useEffect(() => {
    const ids = ['home', 'about', 'projects', 'skills', 'experience', 'insights', 'connect'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const id = visible[0].target.id;
          setLocalActive(id);
          onActiveSectionChange(id);
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [onActiveSectionChange]);

  const handleSelectFormation = (id: FormationId) => {
    engine?.setProjectFormation(id);
  };

  const handleHighlightCluster = (cluster: number) => {
    engine?.setSkillHighlight(cluster);
  };

  return (
    <main>
      <SectionRail activeSection={localActive} />
      <HeroSection />
      <AboutSection />
      <MarqueeBand />
      <ProjectsSection onSelectFormation={handleSelectFormation} />
      <SkillsSection onHighlightCluster={handleHighlightCluster} />
      <ExperienceSection />
      <InsightsSection />
      <ConnectSection />
    </main>
  );
}
