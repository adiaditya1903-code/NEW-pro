import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Globe, Wrench } from 'lucide-react';
import { SkillCategory, SkillItem } from '../data/portfolio';
import './SkillsSection.css';

interface SkillsSectionProps {
  skills: SkillItem[];
}

const CATEGORIES: { id: 'all' | SkillCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'languages', label: 'Languages' },
  { id: 'web', label: 'Web' },
  { id: 'tools', label: 'Tools' },
];

function getCategoryIcon(category: SkillCategory) {
  switch (category) {
    case 'languages':
      return <Code2 size={17} />;
    case 'web':
      return <Globe size={17} />;
    case 'tools':
      return <Wrench size={17} />;
  }
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [filter, setFilter] = useState<'all' | SkillCategory>('all');

  const visibleSkills =
    filter === 'all' ? skills : skills.filter((skill) => skill.category === filter);

  return (
    <section id="skills" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Skills</span>
          <h2 className="section-title">Technical Toolkit</h2>
        </motion.div>

        <div className="skills-tabs" role="tablist" aria-label="Skill categories">
          {CATEGORIES.map((cat) => {
            const active = filter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`skills-tab ${active ? 'is-active' : ''}`}
                onClick={() => setFilter(cat.id)}
              >
                {active && (
                  <motion.span
                    layoutId="skills-tab-pill"
                    className="skills-tab-bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
                <span className="skills-tab-label">{cat.label}</span>
              </button>
            );
          })}
        </div>

        <motion.div layout className="skills-grid">
          <AnimatePresence mode="popLayout">
            {visibleSkills.map((skill) => (
              <motion.div
                layout
                key={skill.id}
                className="glass-card glass-card--interactive skill-card"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25 }}
              >
                <span className="skill-icon">{getCategoryIcon(skill.category)}</span>
                <div className="skill-meta">
                  <h3 className="skill-name">{skill.name}</h3>
                  <span className="skill-focus">{skill.focus}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
