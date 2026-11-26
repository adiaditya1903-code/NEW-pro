import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ProjectItem } from '../data/portfolio';
import { GitHubIcon } from './BrandIcons';
import './ProjectsSection.css';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section id="projects" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Projects</span>
          <h2 className="section-title">Selected Work</h2>
        </motion.div>

        <div className="projects-grid">
          {projects.map((project, index) => (
            <motion.article
              key={project.id}
              className="glass-card glass-card--interactive project-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -5 }}
            >
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="project-preview-frame"
                aria-label={`Open ${project.title} live website`}
              >
                <div className="project-preview-chrome" aria-hidden="true">
                  <span className="chrome-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="chrome-url">{project.liveUrl.replace('https://', '')}</span>
                </div>
                <div className="project-image-wrap">
                  <img
                    src={project.imageUrl}
                    alt={project.imageAlt}
                    className="project-image"
                    loading="lazy"
                  />
                </div>
              </a>

              <div className="project-content">
                <div className="project-card-meta">
                  <span className="project-number">PROJECT {project.number}</span>
                </div>

                <h3 className="project-title">{project.title}</h3>

                <p className="project-description">{project.description}</p>

                <ul className="project-tags" aria-label="Verified technologies used">
                  {project.tags.map((tag) => (
                    <li key={tag} className="project-tag">
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="project-actions">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="u-btn u-btn--aurora u-btn--sm"
                  >
                    <span>View Live Project</span>
                    <ArrowUpRight size={15} className="u-btn-arrow u-btn-arrow--diag" />
                  </a>

                  {project.sourceUrl && (
                    <a
                      href={project.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="u-btn u-btn--glass u-btn--sm"
                    >
                      <GitHubIcon size={15} />
                      <span>Repository</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
