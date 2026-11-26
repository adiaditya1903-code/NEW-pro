import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';
import { portfolioData } from './data/portfolio';
import { AmbientCanvas } from './components/AmbientCanvas';
import { WelcomeScreen } from './components/WelcomeScreen';
import { GreetingTransition } from './components/GreetingTransition';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { EducationSection } from './components/EducationSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { GitHubSection } from './components/GitHubSection';
import { SocialProfilesSection } from './components/SocialProfilesSection';
import { ContactSection } from './components/ContactSection';
import { PuzzleGamesSection } from './components/PuzzleGamesSection';
import { VisitorNameModal } from './components/VisitorNameModal';
import { ResumeModal } from './components/ResumeModal';
import { AdminDashboard } from './components/AdminDashboard';
import { GitHubIcon, LinkedInIcon } from './components/BrandIcons';
import './App.css';

const VISITOR_STORAGE_KEY = 'aditya_vb_visitor_name';
const VISITOR_ID_STORAGE_KEY = 'aditya_vb_visitor_id';

type Stage = 'welcome' | 'greeting' | 'portfolio';

function loadStoredVisitorName(): string {
  try {
    return window.localStorage.getItem(VISITOR_STORAGE_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

function loadOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY)?.trim();
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `guest-${crypto.randomUUID()}`
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `guest-${Date.now()}`;
  }
}

function isAdminPath(): boolean {
  return window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');
}

export function App() {
  const [adminView, setAdminView] = useState<boolean>(() => isAdminPath());
  const [visitorName, setVisitorName] = useState<string>(() => loadStoredVisitorName());
  const [visitorId, setVisitorId] = useState<string>(() => loadOrCreateVisitorId());
  const [stage, setStage] = useState<Stage>(() =>
    loadStoredVisitorName() ? 'portfolio' : 'welcome'
  );
  const [nameModalOpen, setNameModalOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => setAdminView(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      if (visitorName) {
        window.localStorage.setItem(VISITOR_STORAGE_KEY, visitorName);
      } else {
        window.localStorage.removeItem(VISITOR_STORAGE_KEY);
      }
    } catch {
      // Storage unavailable
    }
  }, [visitorName]);

  useEffect(() => {
    try {
      if (visitorId) {
        window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, visitorId);
      }
    } catch {
      // Storage unavailable
    }
  }, [visitorId]);

  const handleBegin = (enteredNickname: string, registeredId?: string) => {
    setVisitorName(enteredNickname);
    if (registeredId) {
      setVisitorId(registeredId);
    }
    setStage('greeting');
  };

  const handleSkip = () => {
    setStage('portfolio');
  };

  const handleGreetingComplete = useCallback(() => {
    setStage('portfolio');
  }, []);

  if (adminView) {
    return (
      <div className="app-shell">
        <AmbientCanvas />
        <AdminDashboard
          onBackToPortfolio={() => {
            window.history.pushState({}, '', '/');
            setAdminView(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AmbientCanvas />

      <AnimatePresence mode="wait">
        {stage === 'welcome' && (
          <WelcomeScreen
            key="welcome-stage"
            initialNickname={visitorName}
            onBegin={handleBegin}
            onSkip={handleSkip}
          />
        )}

        {stage === 'greeting' && (
          <GreetingTransition
            key="greeting-stage"
            visitorName={visitorName}
            onComplete={handleGreetingComplete}
          />
        )}

        {stage === 'portfolio' && (
          <motion.div
            key="portfolio-stage"
            className="portfolio-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <Navbar
              visitorName={visitorName}
              onChangeVisitorName={() => setNameModalOpen(true)}
              onReplayEntry={() => setStage('welcome')}
            />

            <main>
              <HeroSection visitorName={visitorName} data={portfolioData} />
              <AboutSection
                about={portfolioData.about}
                onOpenResume={() => setResumeOpen(true)}
              />
              <EducationSection education={portfolioData.about.education} />
              <SkillsSection skills={portfolioData.skills} />
              <ProjectsSection projects={portfolioData.projects} />
              <CertificationsSection />
              <SocialProfilesSection socials={portfolioData.socials} />
              <GitHubSection
                username={portfolioData.githubUsername}
                initialUser={portfolioData.verifiedGitHubSnapshot.user}
                initialRepos={portfolioData.verifiedGitHubSnapshot.repos}
              />
              <ContactSection contact={portfolioData.contact} />
              <PuzzleGamesSection visitorId={visitorId} />
            </main>

            <footer className="site-footer">
              <div className="container footer-inner">
                <div className="footer-brand-block">
                  <strong className="footer-brand">{portfolioData.owner.name}</strong>
                  <p className="footer-tagline">
                    &ldquo;{portfolioData.owner.footerTagline}&rdquo;
                  </p>
                </div>

                <div className="footer-links-row" aria-label="Footer contact and social links">
                  <a
                    href={portfolioData.contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="u-btn u-btn--linkedin u-btn--sm"
                    aria-label="LinkedIn"
                  >
                    <LinkedInIcon size={16} />
                    <span>LinkedIn</span>
                  </a>

                  <a
                    href={portfolioData.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="u-btn u-btn--github u-btn--sm"
                    aria-label="GitHub"
                  >
                    <GitHubIcon size={16} />
                    <span>GitHub</span>
                  </a>

                  <a
                    href={`mailto:${portfolioData.contact.email}`}
                    className="u-btn u-btn--glass u-btn--sm"
                    aria-label="Email"
                  >
                    <Mail size={16} />
                    <span>Email</span>
                  </a>

                  <a
                    href={`tel:${portfolioData.contact.phone}`}
                    className="u-btn u-btn--glass u-btn--sm"
                    aria-label="Phone"
                  >
                    <Phone size={16} />
                    <span>{portfolioData.contact.phone}</span>
                  </a>
                </div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {nameModalOpen && (
          <VisitorNameModal
            currentName={visitorName}
            onSave={(nextName) => {
              setVisitorName(nextName);
              setNameModalOpen(false);
            }}
            onClose={() => setNameModalOpen(false)}
          />
        )}

        {resumeOpen && (
          <ResumeModal data={portfolioData} onClose={() => setResumeOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
