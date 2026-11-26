import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { EducationEntry } from '../data/portfolio';
import './EducationSection.css';

interface EducationSectionProps {
  education: EducationEntry;
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section id="education" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Education</span>
          <h2 className="section-title">Academic Foundation</h2>
        </motion.div>

        <motion.article
          className="glass-card glass-card--interactive education-card"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          whileHover={{ y: -4 }}
        >
          <div className="education-icon-badge">
            <GraduationCap size={26} />
          </div>

          <div className="education-details">
            <h3 className="education-degree">{education.degree}</h3>
            <p className="education-college">{education.college}</p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
