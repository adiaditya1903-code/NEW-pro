import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import './Modals.css';

interface VisitorNameModalProps {
  currentName: string;
  onSave: (newName: string) => void;
  onClose: () => void;
}

export function VisitorNameModal({ currentName, onSave, onClose }: VisitorNameModalProps) {
  const [name, setName] = useState(currentName);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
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
      aria-labelledby="visitor-modal-title"
    >
      <motion.div
        className="glass-card modal-panel modal-panel--sm"
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div className="modal-head-title">
            <Sparkles size={16} className="modal-icon" />
            <h3 id="visitor-modal-title">Your Nickname</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label className="modal-field">
            <span>What should I call you?</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your nickname..."
              maxLength={36}
              autoFocus
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="u-btn u-btn--glass u-btn--sm" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="u-btn u-btn--cosmos u-btn--sm"
              disabled={!name.trim()}
            >
              Save
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
