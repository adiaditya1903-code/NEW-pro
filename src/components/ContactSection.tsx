import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, ArrowUpRight, Copy, Check } from 'lucide-react';
import { ContactLinks } from '../data/portfolio';
import './ContactSection.css';

interface ContactSectionProps {
  contact: ContactLinks;
}

export function ContactSection({ contact }: ContactSectionProps) {
  const [copiedKey, setCopiedKey] = useState<'phone' | 'email' | null>(null);

  const handleCopy = async (key: 'phone' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <motion.div
          className="glass-card contact-shell"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
        >
          <div className="contact-header">
            <span className="section-eyebrow">Contact</span>
            <h2 className="section-title">Let&apos;s Connect</h2>
          </div>

          <div className="contact-grid">
            <div className="contact-card">
              <div className="contact-card-top">
                <span className="contact-icon">
                  <Phone size={20} />
                </span>
                <button
                  type="button"
                  className="contact-copy-btn"
                  onClick={() => handleCopy('phone', contact.phone)}
                  aria-label="Copy phone number"
                >
                  {copiedKey === 'phone' ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === 'phone' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="contact-card-info">
                <span className="contact-label">Phone</span>
                <a href={`tel:${contact.phone}`} className="contact-value-link">
                  {contact.phone}
                </a>
              </div>

              <a href={`tel:${contact.phone}`} className="u-btn u-btn--glass u-btn--sm contact-action-btn">
                <Phone size={15} />
                <span>Call Now</span>
                <ArrowUpRight size={15} className="u-btn-arrow u-btn-arrow--diag" />
              </a>
            </div>

            <div className="contact-card">
              <div className="contact-card-top">
                <span className="contact-icon">
                  <Mail size={20} />
                </span>
                <button
                  type="button"
                  className="contact-copy-btn"
                  onClick={() => handleCopy('email', contact.email)}
                  aria-label="Copy email address"
                >
                  {copiedKey === 'email' ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="contact-card-info">
                <span className="contact-label">Email</span>
                <a href={`mailto:${contact.email}`} className="contact-value-link">
                  {contact.email}
                </a>
              </div>

              <a href={`mailto:${contact.email}`} className="u-btn u-btn--aurora u-btn--sm contact-action-btn">
                <Mail size={15} />
                <span>Send Email</span>
                <ArrowUpRight size={15} className="u-btn-arrow u-btn-arrow--diag" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
