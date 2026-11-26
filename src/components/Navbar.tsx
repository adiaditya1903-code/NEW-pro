import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, UserCheck, RotateCcw } from 'lucide-react';
import './Navbar.css';

export interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'profiles', label: 'Profiles' },
  { id: 'contact', label: 'Contact' },
  { id: 'games', label: 'Games' },
];

interface NavbarProps {
  visitorName: string;
  onChangeVisitorName: () => void;
  onReplayEntry: () => void;
}

export function Navbar({ visitorName, onChangeVisitorName, onReplayEntry }: NavbarProps) {
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const scrollPos = window.scrollY + 140;

      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveId(NAV_ITEMS[i].id);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`navbar-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container navbar-inner">
        <a
          href="#home"
          className="navbar-brand"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
        >
          <span className="navbar-brand-dot" aria-hidden="true" />
          <span>ADITYA V B</span>
        </a>

        <nav className="navbar-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`navbar-link ${isActive ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="navbar-link-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="navbar-link-text">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="visitor-chip"
            onClick={onChangeVisitorName}
            title="Change nickname"
          >
            <UserCheck size={14} className="visitor-chip-icon" />
            <span className="visitor-chip-name">{visitorName || 'Guest'}</span>
            <span className="visitor-chip-edit">Edit</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onReplayEntry}
            title="Replay welcome"
            aria-label="Replay welcome screen"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            <div className="container mobile-drawer-inner">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`mobile-nav-link ${activeId === item.id ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                >
                  {item.label}
                </a>
              ))}
              <div className="mobile-drawer-footer">
                <button
                  type="button"
                  className="u-btn u-btn--glass u-btn--sm mobile-visitor-btn"
                  onClick={() => {
                    setMobileOpen(false);
                    onChangeVisitorName();
                  }}
                >
                  <UserCheck size={15} />
                  <span>{visitorName ? `${visitorName} · Change` : 'Set Nickname'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
