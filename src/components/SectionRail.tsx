const RAIL_ITEMS = [
  { id: 'home', num: '01', label: 'Intro' },
  { id: 'about', num: '02', label: 'About' },
  { id: 'projects', num: '03', label: 'Work' },
  { id: 'skills', num: '04', label: 'Skills' },
  { id: 'experience', num: '05', label: 'Journey' },
  { id: 'insights', num: '06', label: 'Insights' },
  { id: 'connect', num: '07', label: 'Connect' },
];

interface SectionRailProps {
  activeSection: string;
}

export function SectionRail({ activeSection }: SectionRailProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <aside className="section-rail" aria-label="Section index">
      {RAIL_ITEMS.map((item) => {
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`rail-item${active ? ' active' : ''}`}
            onClick={() => scrollTo(item.id)}
            aria-label={`Jump to ${item.label}`}
            aria-current={active ? 'true' : undefined}
          >
            <span className="rail-label">{item.label}</span>
            <span className="rail-tick" />
            <span className="rail-num">{item.num}</span>
          </button>
        );
      })}
    </aside>
  );
}
