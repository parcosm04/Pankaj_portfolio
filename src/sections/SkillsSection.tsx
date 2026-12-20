import { useState } from 'react';
import { SKILL_GROUPS } from '../data/portfolio';

interface SkillsSectionProps {
  onHighlightCluster: (cluster: number) => void;
}

export function SkillsSection({ onHighlightCluster }: SkillsSectionProps) {
  const [activeCluster, setActiveCluster] = useState<number>(-1);

  const handleEnter = (cluster: number) => {
    setActiveCluster(cluster);
    onHighlightCluster(cluster);
  };

  const handleLeave = () => {
    setActiveCluster(-1);
    onHighlightCluster(-1);
  };

  return (
    <section id="skills" className="section-band">
      <div className="container">
        <div className="section-meta-bar">
          <span className="section-meta-left">
            <span className="section-meta-num">04</span>
            <span className="section-meta-dot" aria-hidden="true" />
            <span>Capabilities</span>
          </span>
          <span className="section-meta-right">Hover to illuminate cluster</span>
        </div>

        <div className="skills-layout">
          <div className="read-scrim-left">
            <h2 className="display-heading section-heading">
              <span className="text-outline">Area of</span>{' '}
              <span className="accent-solid">expertise.</span>
            </h2>

            <div className="skills-groups" onMouseLeave={handleLeave}>
              {SKILL_GROUPS.map((group) => {
                const isActive = activeCluster === group.clusterIndex;
                return (
                  <div
                    key={group.id}
                    className={`skill-row${isActive ? ' active' : ''}`}
                    tabIndex={0}
                    onMouseEnter={() => handleEnter(group.clusterIndex)}
                    onFocus={() => handleEnter(group.clusterIndex)}
                    onBlur={handleLeave}
                  >
                    <div className="skill-row-head">
                      <span className="project-index">{group.index}</span>
                      <h3 className="skill-row-title">{group.title}</h3>
                    </div>
                    <p className="skill-row-desc">{group.description}</p>
                    <p className="skill-row-items">{group.items.join(' · ')}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
