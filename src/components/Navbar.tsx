import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SITE_PROFILE } from '../data/portfolio';

interface NavbarProps {
  activeSection: string;
}

const NAV_ITEMS = [
  { label: 'Projects', hash: 'projects' },
  { label: 'Skills', hash: 'skills' },
  { label: 'Experience', hash: 'experience' },
  { label: 'Connect', hash: 'connect' },
];

function MonogramMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M5 26V6h7.2c3.8 0 6.1 2.2 6.1 5.7 0 3.5-2.3 5.7-6.1 5.7H8.8V26H5zm3.8-11.9h3.1c1.6 0 2.6-.9 2.6-2.4s-1-2.4-2.6-2.4H8.8v4.8z"
        fill="#E8EFFF"
      />
      <path
        d="M15.6 26V6h7.2c3.8 0 6.1 2.2 6.1 5.7 0 3.5-2.3 5.7-6.1 5.7h-3.4V26h-3.8zm3.8-11.9h3.1c1.6 0 2.6-.9 2.6-2.4s-1-2.4-2.6-2.4h-3.1v4.8z"
        fill="#FFB43B"
      />
    </svg>
  );
}

export function Navbar({ activeSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const resumeHref = SITE_PROFILE.resumeUrl || SITE_PROFILE.linkedin;
  const resumeExternal = true;

  return (
    <>
      <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
        <div className="container site-nav-inner">
          <Link
            to="/"
            className="brand-mark"
            aria-label="Pankaj Pandit — Home"
            onClick={(e) => {
              if (location.pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            <MonogramMark />
            <span className="brand-name">{SITE_PROFILE.name}</span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.hash}
                href={`#${item.hash}`}
                className={`nav-link${
                  location.pathname === '/' && activeSection === item.hash ? ' active' : ''
                }`}
                onClick={(e) => handleSectionClick(e, item.hash)}
              >
                {item.label}
              </a>
            ))}
            <a
              href={resumeHref}
              target={resumeExternal ? '_blank' : undefined}
              rel={resumeExternal ? 'noopener noreferrer' : undefined}
              className="nav-link nav-resume"
              title={SITE_PROFILE.resumeUrl ? 'Open Resume' : 'View Profile & Resume on LinkedIn'}
            >
              Resume <ArrowUpRight size={13} strokeWidth={1.8} />
            </a>
          </nav>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div className={`mobile-drawer${menuOpen ? ' open' : ''}`} aria-hidden={!menuOpen}>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.hash}
            href={`#${item.hash}`}
            className={location.pathname === '/' && activeSection === item.hash ? 'active' : ''}
            onClick={(e) => handleSectionClick(e, item.hash)}
          >
            {item.label}
          </a>
        ))}
        <Link to="/projects" onClick={() => setMenuOpen(false)}>
          Archive
        </Link>
        <a
          href={resumeHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--gold)' }}
          onClick={() => setMenuOpen(false)}
        >
          Resume ↗
        </a>
      </div>
    </>
  );
}
