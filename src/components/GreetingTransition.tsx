import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import './GreetingTransition.css';

interface GreetingTransitionProps {
  visitorName: string;
  onComplete: () => void;
}

export function GreetingTransition({ visitorName, onComplete }: GreetingTransitionProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.section
      className="greeting-transition"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
    >
      <div className="greeting-inner">
        <motion.h2
          className="greeting-headline"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          Hey <span className="greeting-name">{visitorName}</span>!
        </motion.h2>

        <motion.p
          className="greeting-subline"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.65 }}
        >
          Welcome to ADITYA V B&apos;s world.
        </motion.p>

        <motion.div
          className="greeting-progress-track"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div
            className="greeting-progress-fill"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          />
        </motion.div>

        <motion.button
          type="button"
          className="u-btn u-btn--skip greeting-skip"
          onClick={onComplete}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
        >
          <span>Continue</span>
          <ArrowRight size={14} className="u-btn-arrow u-btn-arrow--right" />
        </motion.button>
      </div>
    </motion.section>
  );
}
