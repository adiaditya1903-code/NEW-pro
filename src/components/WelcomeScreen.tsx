import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Phone, ShieldCheck, User } from 'lucide-react';
import { validateIndianPhone, validateNickname } from '../utils/validation';
import './WelcomeScreen.css';

interface WelcomeScreenProps {
  initialNickname?: string;
  onBegin: (nickname: string, visitorId?: string) => void;
  onSkip: () => void;
}

export function WelcomeScreen({
  initialNickname = '',
  onBegin,
  onSkip,
}: WelcomeScreenProps) {
  const [nickname, setNickname] = useState(initialNickname);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneConsent, setPhoneConsent] = useState(false);
  const [nicknameError, setNicknameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [consentError, setConsentError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nicknameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      nicknameRef.current?.focus();
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  const hasPhoneInput = phoneNumber.trim().length > 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const nickCheck = validateNickname(nickname);
    if (!nickCheck.valid || !nickCheck.value) {
      setNicknameError(nickCheck.error || 'Please enter a valid nickname.');
      nicknameRef.current?.focus();
      return;
    }
    setNicknameError('');

    const phoneCheck = validateIndianPhone(phoneNumber);
    if (!phoneCheck.valid) {
      setPhoneError(phoneCheck.error || 'Please enter a valid 10-digit mobile number.');
      return;
    }
    setPhoneError('');

    if (phoneCheck.value && !phoneConsent) {
      setConsentError('Please check consent above to save your phone number, or leave it blank.');
      return;
    }
    setConsentError('');

    setSubmitting(true);
    try {
      const res = await fetch('/api/user-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: nickCheck.value,
          phoneNumber: phoneCheck.value || null,
          phoneConsent: Boolean(phoneCheck.value && phoneConsent),
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; field?: string };
        if (data.field === 'nickname') {
          setNicknameError(data.error || 'Please enter a valid nickname.');
        } else if (data.field === 'phoneNumber') {
          setPhoneError(data.error || 'Please enter a valid 10-digit mobile number.');
        } else {
          setSubmitError(data.error || 'Could not save details. Please try again.');
        }
        return;
      }

      const saved = (await res.json().catch(() => ({}))) as { id?: string };
      setPhoneNumber('');
      setPhoneConsent(false);
      onBegin(nickCheck.value, saved.id);
    } catch {
      setSubmitError('Unable to reach the server. Please verify the backend service is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.main
      className="welcome-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.985, filter: 'blur(8px)' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="welcome-halo" aria-hidden="true" />

      <motion.div
        className="welcome-stage"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.h1
          className="welcome-brand"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          ADITYA V B
        </motion.h1>

        <motion.p
          className="welcome-tagline"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.65 }}
        >
          &ldquo;Welcome to my <span className="serif-accent">world.</span>&rdquo;
        </motion.p>

        <motion.p
          className="welcome-subtagline"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.6 }}
        >
          Let&apos;s get to know each other.
        </motion.p>

        <motion.div
          className="welcome-card glass-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="welcome-prompt">What should I call you?</p>

          <form onSubmit={handleSubmit} className="welcome-form" noValidate>
            <div className="welcome-field">
              <div className="welcome-label-row">
                <label htmlFor="visitor-nickname-input" className="welcome-label">
                  Your Nickname
                </label>
                <span className="welcome-required-tag">Required</span>
              </div>
              <div className={`welcome-input-shell ${nicknameError ? 'has-error' : ''}`}>
                <User size={16} className="welcome-input-icon" aria-hidden="true" />
                <input
                  ref={nicknameRef}
                  id="visitor-nickname-input"
                  type="text"
                  className="welcome-input"
                  placeholder="Enter your nickname..."
                  value={nickname}
                  maxLength={50}
                  autoComplete="nickname"
                  aria-invalid={Boolean(nicknameError)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setNickname(next);
                    if (nicknameError) {
                      const check = validateNickname(next);
                      setNicknameError(check.valid ? '' : check.error || '');
                    }
                  }}
                />
              </div>
              {nicknameError && (
                <p className="welcome-error" role="alert">
                  {nicknameError}
                </p>
              )}
            </div>

            <div className="welcome-field">
              <div className="welcome-label-row">
                <label htmlFor="visitor-number-input" className="welcome-label">
                  Your Phone Number
                </label>
                <span className="welcome-optional-tag">Optional</span>
              </div>
              <div className={`welcome-input-shell ${phoneError ? 'has-error' : ''}`}>
                <Phone size={16} className="welcome-input-icon" aria-hidden="true" />
                <input
                  id="visitor-number-input"
                  type="tel"
                  inputMode="tel"
                  className="welcome-input"
                  placeholder="Enter your mobile number"
                  value={phoneNumber}
                  maxLength={16}
                  autoComplete="off"
                  aria-invalid={Boolean(phoneError)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPhoneNumber(next);
                    if (!next.trim()) {
                      setPhoneError('');
                      setConsentError('');
                      setPhoneConsent(false);
                    } else if (phoneError) {
                      const check = validateIndianPhone(next);
                      setPhoneError(check.valid ? '' : check.error || '');
                    }
                  }}
                />
              </div>
              {phoneError && (
                <p className="welcome-error" role="alert">
                  {phoneError}
                </p>
              )}
            </div>

            {hasPhoneInput && (
              <div className="welcome-consent-box">
                <label className="welcome-consent-label">
                  <input
                    type="checkbox"
                    checked={phoneConsent}
                    onChange={(e) => {
                      setPhoneConsent(e.target.checked);
                      if (e.target.checked) setConsentError('');
                    }}
                  />
                  <span>
                    I consent to saving my phone number privately so Aditya V B can contact me.
                  </span>
                </label>
                {consentError && (
                  <p className="welcome-error" role="alert">
                    {consentError}
                  </p>
                )}
              </div>
            )}

            <div className="welcome-privacy-notice">
              <ShieldCheck size={15} className="welcome-privacy-icon" aria-hidden="true" />
              <span>
                Your nickname personalizes this visit. Submitted details are stored privately for the site
                owner only and are never displayed publicly.
              </span>
            </div>

            {submitError && (
              <p className="welcome-error" role="alert">
                {submitError}
              </p>
            )}

            <div className="welcome-actions">
              <button
                type="submit"
                className="u-btn u-btn--cosmos welcome-submit"
                disabled={submitting}
              >
                <span>{submitting ? 'Entering...' : "Let's Begin"}</span>
                <ArrowRight size={17} className="u-btn-arrow u-btn-arrow--right" />
              </button>

              <button
                type="button"
                className="u-btn u-btn--skip welcome-skip"
                onClick={() => {
                  setPhoneNumber('');
                  setPhoneConsent(false);
                  onSkip();
                }}
              >
                <span>Skip</span>
                <ArrowRight size={14} className="u-btn-arrow u-btn-arrow--right" />
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </motion.main>
  );
}
