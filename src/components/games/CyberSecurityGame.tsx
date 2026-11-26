import { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert, Trophy, XCircle } from 'lucide-react';
import { Difficulty, GameCompletionResult } from './types';

interface SecurityScenario {
  category: string;
  artifactTitle: string;
  artifactBody: string;
  question: string;
  options: string[];
  correctIndex: number;
  debrief: string;
}

const SCENARIOS: Record<Difficulty, SecurityScenario[]> = {
  easy: [
    {
      category: 'Phishing Detection',
      artifactTitle: 'Incoming Login Alert Email',
      artifactBody:
        'From: security@micros0ft-verify.support\nSubject: Urgent Password Reset Required\nLink: https://micros0ft-verify.support/login',
      question: 'What is the strongest indicator that this email is a phishing attempt?',
      options: [
        'Lookalike domain "micros0ft-verify.support" with zero instead of "o"',
        'It uses HTTPS in the link',
        'The email contains a Subject line',
        'It asks you to sign in',
      ],
      correctIndex: 0,
      debrief: 'Typosquatted domains mimic trusted brands; always verify the exact root domain.',
    },
    {
      category: 'Password Hygiene',
      artifactTitle: 'Account Security Audit',
      artifactBody:
        'Account A: "Aditya2026!" (reused across 4 websites)\nAccount B: Unique 16-character passphrase + Authenticator App MFA',
      question: 'Why is Account A high risk even with uppercase, digits, and a symbol?',
      options: [
        '11 characters cannot be stored in databases',
        'Password reuse leaves it vulnerable to credential stuffing breaches',
        'Exclamation marks are rejected by HTTPS',
        'Authenticator apps slow down login speed',
      ],
      correctIndex: 1,
      debrief: 'Unique passwords per service + MFA prevent one leaked database from compromising other accounts.',
    },
    {
      category: 'Secret Exposure',
      artifactTitle: 'Frontend Commit Review',
      artifactBody:
        '// src/config.ts\nexport const DB_SERVICE_KEY = "sb_secret_94a8f12c...";',
      question: 'What is wrong with placing DB_SERVICE_KEY inside src/config.ts?',
      options: [
        'export const should be export let',
        'Frontend code bundles are sent to every browser and expose secret keys publicly',
        'TypeScript ignores uppercase variable names',
        'Strings longer than 16 characters break Vite builds',
      ],
      correctIndex: 1,
      debrief: 'Secret keys and database credentials must live exclusively on private backend servers.',
    },
  ],
  medium: [
    {
      category: 'SQL Injection',
      artifactTitle: 'Search Endpoint Query',
      artifactBody:
        'const sql = `SELECT * FROM users WHERE nickname = \'${req.query.q}\'`;\ndb.exec(sql);',
      question: 'How should this backend database query be secured?',
      options: [
        'Convert req.query.q to lowercase first',
        'Use parameterized prepared statements (placeholders like ?) instead of string interpolation',
        'Hide the API endpoint name in comments',
        'Replace SELECT * with SELECT nickname',
      ],
      correctIndex: 1,
      debrief: 'Parameterized queries separate SQL structure from untrusted user input completely.',
    },
    {
      category: 'Cross-Site Scripting (XSS)',
      artifactTitle: 'Visitor Greeting Renderer',
      artifactBody:
        'element.innerHTML = `Welcome, ${visitorName}`;',
      question: 'What risk does innerHTML introduce when rendering visitor input?',
      options: [
        'Malicious script tags or event handlers in visitorName can execute in the browser',
        'innerHTML fails when strings contain spaces',
        'CSS styling stops applying to headings',
        'The page reloads on every keystroke',
      ],
      correctIndex: 0,
      debrief: 'Use safe textContent or framework auto-escaping (like React JSX) instead of raw innerHTML.',
    },
    {
      category: 'Session Cookie Hardening',
      artifactTitle: 'Admin Auth Cookie Header',
      artifactBody:
        'Set-Cookie: session=abc123; Path=/; Max-Age=28800',
      question: 'Which missing flag stops client-side JavaScript from reading the session cookie?',
      options: ['Domain=*', 'HttpOnly', 'Cache-Control', 'Allow-Origin'],
      correctIndex: 1,
      debrief: 'HttpOnly + SameSite=Strict (plus Secure over HTTPS) protect session tokens from XSS and CSRF.',
    },
  ],
  hard: [
    {
      category: 'Broken Object Level Authorization (BOLA)',
      artifactTitle: 'API Route Handler',
      artifactBody:
        'GET /api/orders/:orderId\nif (!req.user) return 401;\nreturn db.findOrderById(req.params.orderId);',
      question: 'Even though authentication is checked, what critical authorization flaw remains?',
      options: [
        'It does not verify that order.ownerId === req.user.id',
        'HTTP GET should be HTTP POST',
        'orderId must be an integer instead of a UUID',
        'db.findOrderById is synchronous',
      ],
      correctIndex: 0,
      debrief: 'Authentication proves who you are; authorization must verify ownership on every resource access.',
    },
    {
      category: 'Timing Attack Mitigation',
      artifactTitle: 'Admin Token Verification',
      artifactBody:
        'if (incomingSignature === expectedSignature) { grantAdmin(); }',
      question: 'Why should cryptographic signatures be compared with timingSafeEqual?',
      options: [
        'Standard === short-circuits on the first mismatching byte, leaking timing info',
        '=== is deprecated in Node.js ES modules',
        'timingSafeEqual automatically hashes passwords',
        'Standard === converts strings to numbers',
      ],
      correctIndex: 0,
      debrief: 'Constant-time comparison prevents attackers from deducing valid signatures byte by byte.',
    },
    {
      category: 'CORS Misconfiguration',
      artifactTitle: 'Private API Response Headers',
      artifactBody:
        'Access-Control-Allow-Origin: *\nAccess-Control-Allow-Credentials: true',
      question: 'Why is reflecting arbitrary Origin headers with Allow-Credentials dangerous?',
      options: [
        'It allows malicious external websites to make credentialed browser requests to your API',
        'It compresses JSON responses incorrectly',
        'It prevents mobile browsers from loading CSS',
        'It disables HTTPS certificates',
      ],
      correctIndex: 0,
      debrief: 'Never combine wildcard/untrusted origins with credentials; enforce an explicit origin allowlist.',
    },
  ],
};

interface CyberSecurityGameProps {
  onComplete: (result: GameCompletionResult) => void;
}

export function CyberSecurityGame({ onComplete }: CyberSecurityGameProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [roundIdx, setRoundIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [neutralized, setNeutralized] = useState(0);
  const [completed, setCompleted] = useState(false);

  const rounds = SCENARIOS[difficulty];
  const current = rounds[roundIdx];
  const pointsPerRound = difficulty === 'easy' ? 100 : difficulty === 'medium' ? 150 : 200;
  const maxScore = rounds.length * pointsPerRound;
  const progressPct = Math.round(
    (((completed ? rounds.length : roundIdx + (selected !== null ? 1 : 0)) / rounds.length) * 100)
  );

  const resetGame = (nextDiff: Difficulty = difficulty) => {
    setDifficulty(nextDiff);
    setRoundIdx(0);
    setSelected(null);
    setScore(0);
    setNeutralized(0);
    setCompleted(false);
  };

  const handleChoose = (idx: number) => {
    if (selected !== null || completed) return;
    setSelected(idx);
    if (idx === current.correctIndex) {
      setScore((s) => s + pointsPerRound);
      setNeutralized((n) => n + 1);
    }
  };

  const handleNext = () => {
    if (roundIdx + 1 >= rounds.length) {
      setCompleted(true);
      onComplete({
        gameId: 'cyber-security',
        difficulty,
        score,
        maxScore,
        progressPct: 100,
      });
      return;
    }
    setRoundIdx((i) => i + 1);
    setSelected(null);
  };

  if (completed) {
    return (
      <div className="game-completion-card">
        <div className="completion-trophy">
          <Trophy size={30} />
        </div>
        <span className="completion-eyebrow">Security Audit Complete · {difficulty.toUpperCase()}</span>
        <h4 className="completion-title">Defense Assessment</h4>
        <div className="completion-stats">
          <div className="completion-stat">
            <span>Security Score</span>
            <strong>{score} pts</strong>
          </div>
          <div className="completion-stat">
            <span>Threats Mitigated</span>
            <strong>
              {neutralized} / {rounds.length}
            </strong>
          </div>
          <div className="completion-stat">
            <span>Pass Rate</span>
            <strong>{Math.round((neutralized / rounds.length) * 100)}%</strong>
          </div>
        </div>
        <div className="completion-actions">
          <button type="button" className="u-btn u-btn--cosmos u-btn--sm" onClick={() => resetGame()}>
            <RotateCcw size={15} />
            <span>Play Again</span>
          </button>
          {difficulty !== 'hard' && (
            <button
              type="button"
              className="u-btn u-btn--aurora u-btn--sm"
              onClick={() => resetGame(difficulty === 'easy' ? 'medium' : 'hard')}
            >
              <span>Try {difficulty === 'easy' ? 'Medium' : 'Hard'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="game-play-wrap">
      <div className="game-toolbar">
        <div className="difficulty-pills" role="group" aria-label="Cyber Security difficulty">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              className={`diff-pill ${difficulty === d ? 'is-active' : ''}`}
              onClick={() => resetGame(d)}
            >
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </button>
          ))}
        </div>

        <div className="game-metrics">
          <span className="metric-pill">
            Threat {roundIdx + 1}/{rounds.length}
          </span>
          <span className="metric-pill">Score: {score}</span>
        </div>
      </div>

      <div className="progress-track" aria-label="Challenge progress">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="detective-case-head">
        <span className="case-badge">
          <ShieldAlert size={14} />
          {current.category}
        </span>
      </div>

      <div className="security-artifact">
        <div className="security-artifact-title">{current.artifactTitle}</div>
        <pre className="security-artifact-body">{current.artifactBody}</pre>
      </div>

      <p className="game-question">{current.question}</p>

      <div className="options-grid">
        {current.options.map((opt, idx) => {
          const isPicked = selected === idx;
          const isRight = idx === current.correctIndex;
          const showResult = selected !== null;
          return (
            <button
              key={idx}
              type="button"
              disabled={showResult}
              onClick={() => handleChoose(idx)}
              className={`option-card ${
                showResult && isRight
                  ? 'is-correct'
                  : showResult && isPicked && !isRight
                  ? 'is-wrong'
                  : ''
              }`}
            >
              <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
              <span className="option-text">{opt}</span>
              {showResult && isRight && <CheckCircle2 size={17} className="option-status-icon" />}
              {showResult && isPicked && !isRight && (
                <XCircle size={17} className="option-status-icon" />
              )}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="round-feedback">
          <p>{current.debrief}</p>
          <button type="button" className="u-btn u-btn--cosmos u-btn--sm" onClick={handleNext}>
            <span>{roundIdx + 1 >= rounds.length ? 'View Security Score' : 'Next Threat'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
