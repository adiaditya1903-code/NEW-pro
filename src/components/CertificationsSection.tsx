import { motion } from 'framer-motion';
import { Award } from 'lucide-react';
import './CertificationsSection.css';

export function CertificationsSection() {
  return (
    <section id="certifications" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">Certifications</span>
          <h2 className="section-title">Credentials</h2>
        </motion.div>

        <motion.div
          className="glass-card cert-vault-card"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <div className="cert-vault-icon">
            <Award size={24} />
          </div>
          <div>
            <h3 className="cert-vault-title">Verified Certifications</h3>
            <p className="cert-vault-text">
              Verified certificates and completed course credentials will be published here.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
