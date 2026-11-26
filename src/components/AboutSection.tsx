import { motion } from 'framer-motion';
import { ArrowRight, Download, User } from 'lucide-react';
import { PortfolioData } from '../data/portfolio';
import './AboutSection.css';

interface AboutSectionProps {
  about: PortfolioData['about'];
  onOpenResume: () => void;
}

export function AboutSection({ about, onOpenResume }: AboutSectionProps) {
  const jumpToProjects = () => {
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="about" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">About Me</span>
          <h2 className="section-title">Profile &amp; Focus</h2>
        </motion.div>

        <motion.article
          className="glass-card glass-card--interactive about-card about-card--single"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <div className="about-card-head">
            <div className="about-icon-wrap">
              <User size={18} />
            </div>
            <span className="about-card-kicker">ADITYA V B</span>
          </div>

          <p className="about-card-body">{about.summary}</p>

          <ul className="about-interests" aria-label="Focus areas">
            {about.focusAreas.map((area) => (
              <li key={area} className="about-interest-chip">
                {area}
              </li>
            ))}
          </ul>

          <div className="about-actions">
            <button
              type="button"
              className="u-btn u-btn--aurora u-btn--sm"
              onClick={jumpToProjects}
            >
              <span>View My Work</span>
              <ArrowRight size={15} className="u-btn-arrow u-btn-arrow--right" />
            </button>

            <button
              type="button"
              className="u-btn u-btn--glass u-btn--sm"
              onClick={onOpenResume}
            >
              <Download size={15} />
              <span>Download Resume</span>
            </button>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
