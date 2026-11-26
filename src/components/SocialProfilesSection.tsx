import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { SocialProfile } from '../data/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import './SocialProfilesSection.css';

interface SocialProfilesSectionProps {
  socials: SocialProfile[];
}

export function SocialProfilesSection({ socials }: SocialProfilesSectionProps) {
  return (
    <section id="profiles" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Profiles</span>
          <h2 className="section-title">Social Links</h2>
        </motion.div>

        <div className="social-cards-grid">
          {socials.map((profile, idx) => {
            const isLinkedIn = profile.id === 'linkedin';
            return (
              <motion.a
                key={profile.id}
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`glass-card glass-card--interactive social-profile-card social-profile-card--${profile.id}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08, duration: 0.45 }}
                whileHover={{ y: -4 }}
              >
                <div className="social-card-top">
                  <div className="social-brand-badge">
                    {isLinkedIn ? <LinkedInIcon size={22} /> : <GitHubIcon size={22} />}
                  </div>
                  <span
                    className={`u-btn u-btn--sm ${
                      isLinkedIn ? 'u-btn--linkedin' : 'u-btn--github'
                    }`}
                  >
                    <span>{profile.platform}</span>
                    <ArrowUpRight size={15} className="u-btn-arrow u-btn-arrow--diag" />
                  </span>
                </div>

                <div className="social-card-body">
                  <h3 className="social-platform">{profile.platform}</h3>
                  <span className="social-handle">{profile.handle}</span>
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
