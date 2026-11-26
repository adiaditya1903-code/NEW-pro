import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Sparkles } from 'lucide-react';
import { PortfolioData } from '../data/portfolio';
import './HeroSection.css';

interface HeroSectionProps {
  visitorName: string;
  data: PortfolioData;
}

export function HeroSection({ visitorName, data }: HeroSectionProps) {
  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {visitorName && (
            <div className="hero-session-badge">
              <Sparkles size={13} className="hero-session-icon" />
              <span>Hey {visitorName}, welcome</span>
            </div>
          )}

          <p className="hero-greeting">Hello, I&apos;m</p>

          <h1 className="hero-name">{data.owner.name}</h1>

          <p className="hero-role">{data.owner.role}</p>

          <p className="hero-intro">{data.owner.heroIntro}</p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="u-btn u-btn--cosmos"
              onClick={() => jumpTo('projects')}
            >
              <span>Explore My Projects</span>
              <ArrowDownRight size={17} className="u-btn-arrow u-btn-arrow--down" />
            </button>

            <button
              type="button"
              className="u-btn u-btn--glass"
              onClick={() => jumpTo('contact')}
            >
              <span>Contact Me</span>
              <ArrowRight size={16} className="u-btn-arrow u-btn-arrow--right" />
            </button>
          </div>
        </motion.div>

        <motion.div
          className="hero-portrait-column"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-portrait-glow" aria-hidden="true" />
          <div className="hero-portrait-ring">
            <div className="hero-portrait-frame">
              <img
                src="/aditya-profile.png"
                alt="Portrait of Aditya V B"
                className="hero-portrait-img"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
