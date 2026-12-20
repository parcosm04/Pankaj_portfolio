import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { EXPERIENCE_ITEMS } from '../data/portfolio';

export function ExperienceSection() {
  const [openId, setOpenId] = useState<string>(EXPERIENCE_ITEMS[0].id);

  return (
    <section id="experience" className="section-band experience-section">
      <div className="container">
        <div className="section-meta-bar">
          <span className="section-meta-left">
            <span className="section-meta-num">05</span>
            <span className="section-meta-dot" aria-hidden="true" />
            <span>Leadership &amp; Milestones</span>
          </span>
          <span className="section-meta-right">Click any row for details</span>
        </div>

        <h2 className="display-heading section-heading">
          <span className="text-outline">My</span>{' '}
          <span className="accent-solid">journey.</span>
        </h2>

        <div className="experience-list read-scrim-left">
          {EXPERIENCE_ITEMS.map((item) => {
            const expanded = openId === item.id;
            return (
              <div
                key={item.id}
                className={`experience-row${expanded ? ' expanded' : ''}`}
              >
                <button
                  type="button"
                  className="experience-trigger"
                  aria-expanded={expanded}
                  onClick={() => setOpenId(expanded ? '' : item.id)}
                >
                  <span className="experience-role">{item.role}</span>
                  <span className="experience-org">{item.organization}</span>
                  <span className="experience-period">
                    {item.period}
                    {expanded ? <Minus size={14} /> : <Plus size={14} />}
                  </span>
                </button>

                {expanded && (
                  <div className="experience-detail">
                    <p>{item.summary}</p>
                    {item.details.length > 0 && (
                      <ul>
                        {item.details.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
