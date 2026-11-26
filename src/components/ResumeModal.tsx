import { motion } from 'framer-motion';
import { Printer, X, Download } from 'lucide-react';
import { PortfolioData } from '../data/portfolio';
import './Modals.css';

interface ResumeModalProps {
  data: PortfolioData;
  onClose: () => void;
}

export function ResumeModal({ data, onClose }: ResumeModalProps) {
  const handleDownloadHtmlResume = () => {
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${data.owner.name} — Resume</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; color: #111827; max-width: 780px; margin: 40px auto; padding: 0 24px; line-height: 1.55; }
    h1 { margin: 0 0 4px; font-size: 28px; letter-spacing: 0.04em; }
    .role { color: #2563eb; font-weight: 600; margin: 0 0 10px; }
    .meta { font-size: 14px; color: #4b5563; margin-bottom: 24px; }
    h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; color: #2563eb; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; margin: 24px 0 12px; }
    .item { margin-bottom: 14px; }
    .item-title { font-weight: 600; }
    .tags { font-size: 13px; color: #4b5563; }
    a { color: #2563eb; text-decoration: none; }
  </style>
</head>
<body>
  <h1>${data.owner.name}</h1>
  <p class="role">${data.owner.role}</p>
  <p class="meta">Phone: ${data.contact.phone} · Email: ${data.contact.email}<br/>GitHub: ${data.contact.github} · LinkedIn: ${data.contact.linkedin}</p>
  <h2>Education</h2>
  <div class="item"><div class="item-title">${data.about.education.degree}</div><div>${data.about.education.college}</div></div>
  <h2>Skills</h2>
  <p>${data.skills.map((s) => s.name).join(' · ')}</p>
  <h2>Projects</h2>
  ${data.projects
    .map(
      (p) => `<div class="item"><div class="item-title">${p.title}</div><div>${p.description}</div><div class="tags">${p.tags.join(' · ')} — <a href="${p.liveUrl}">${p.liveUrl}</a></div></div>`
    )
    .join('')}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ADITYA-VB-Resume.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <motion.div
        className="glass-card modal-panel modal-panel--lg"
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h3 id="resume-modal-title">{data.owner.name} — Resume Summary</h3>
            <p className="modal-sub">{data.owner.role}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close resume">
            <X size={16} />
          </button>
        </div>

        <div className="resume-sheet">
          <div className="resume-block">
            <span className="resume-kicker">Education</span>
            <strong>{data.about.education.degree}</strong>
            <span>{data.about.education.college}</span>
          </div>

          <div className="resume-block">
            <span className="resume-kicker">Projects</span>
            {data.projects.map((p) => (
              <div key={p.id} className="resume-project">
                <strong>{p.title}</strong>
                <span>{p.description}</span>
                <small>{p.tags.join(' · ')}</small>
              </div>
            ))}
          </div>

          <div className="resume-block">
            <span className="resume-kicker">Skills</span>
            <span>{data.skills.map((s) => s.name).join(' · ')}</span>
          </div>

          <div className="resume-block">
            <span className="resume-kicker">Contact</span>
            <span>
              {data.contact.phone} · {data.contact.email}
            </span>
          </div>
        </div>

        <div className="modal-actions" style={{ marginTop: 20 }}>
          <button
            type="button"
            className="u-btn u-btn--glass u-btn--sm"
            onClick={() => window.print()}
          >
            <Printer size={15} />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            className="u-btn u-btn--cosmos u-btn--sm"
            onClick={handleDownloadHtmlResume}
          >
            <Download size={15} />
            <span>Download Resume</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
