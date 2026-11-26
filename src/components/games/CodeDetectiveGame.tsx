import { useState } from 'react';
import { Bug, CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { Difficulty, GameCompletionResult } from './types';

interface CodeCase {
  title: string;
  language: string;
  lines: string[];
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

const CASES_BY_DIFFICULTY: Record<Difficulty, CodeCase[]> = {
  easy: [
    {
      title: 'Off-by-One Loop',
      language: 'JavaScript',
      lines: [
        'function sumArray(nums) {',
        '  let total = 0;',
        '  for (let i = 0; i <= nums.length; i++) {',
        '    total += nums[i];',
        '  }',
        '  return total;',
        '}',
      ],
      question: 'Why does sumArray([2, 4, 6]) return NaN?',
      options: [
        'Line 3 uses <= instead of <, reading nums[3] (undefined)',
        'Line 2 initializes total as 0 instead of null',
        'Line 4 should use =+ instead of +=',
        'Line 6 returns total before the loop finishes',
      ],
      correctIndex: 0,
      hint: 'Check the loop condition when i equals nums.length.',
      explanation: 'Array indices end at length - 1; adding undefined yields NaN.',
    },
    {
      title: 'Assignment vs Equality',
      language: 'TypeScript',
      lines: [
        'function isAdmin(role: string) {',
        '  if (role == "admin" || role === "owner") {',
        '    return true;',
        '  }',
        '  if ((role = "guest")) return false;',
        '  return false;',
        '}',
      ],
      question: 'Which bug hides on Line 5?',
      options: [
        'Missing curly braces around return false',
        'Single = assigns "guest" to role instead of comparing',
        'Strict equality === cannot compare strings',
        'Line 2 must use && instead of ||',
      ],
      correctIndex: 1,
      hint: 'Look closely at the operator inside the second if condition.',
      explanation: 'Using = inside an if condition mutates the variable rather than comparing it.',
    },
    {
      title: 'Missing Return',
      language: 'JavaScript',
      lines: [
        'const prices = [10, 20, 30];',
        'const doubled = prices.map((price) => {',
        '  price * 2;',
        '});',
      ],
      question: 'What does doubled evaluate to, and why?',
      options: [
        '[20, 40, 60] because arrow functions auto-return',
        '[undefined, undefined, undefined] because the block lacks return',
        'Throws TypeError because map requires index',
        '[10, 20, 30] because map mutates nothing',
      ],
      correctIndex: 1,
      hint: 'Curly braces {} in an arrow function require an explicit return.',
      explanation: 'Adding curly braces creates a function body block that returns undefined without return.',
    },
  ],
  medium: [
    {
      title: 'Async Stale Closure',
      language: 'React',
      lines: [
        'function Counter() {',
        '  const [count, setCount] = useState(0);',
        '  const handleTriple = () => {',
        '    setCount(count + 1);',
        '    setCount(count + 1);',
        '    setCount(count + 1);',
        '  };',
        '}',
      ],
      question: 'Clicking once increments count by 1 instead of 3. Why?',
      options: [
        'React batches all three calls using the same snapshot of count',
        'useState only supports string values',
        'setCount cannot be called inside arrow functions',
        'The component needs useEffect to update state',
      ],
      correctIndex: 0,
      hint: 'Functional updates like setCount(c => c + 1) read the latest queued state.',
      explanation: 'Each setCount(count + 1) reads the stale closure value 0; use prev => prev + 1.',
    },
    {
      title: 'Reference Mutation',
      language: 'TypeScript',
      lines: [
        'const base = { user: "Adi", tags: ["dev"] };',
        'const copy = { ...base };',
        'copy.tags.push("ui");',
        'console.log(base.tags.length);',
      ],
      question: 'What logs on Line 4 and why?',
      options: [
        '1 — spread creates a deep clone',
        '2 — spread is shallow, so copy.tags shares the same array reference',
        '0 — push clears the original array',
        'Throws TypeError on Line 3',
      ],
      correctIndex: 1,
      hint: 'Object spread ({ ...obj }) only copies top-level properties.',
      explanation: 'Nested arrays/objects keep shared references under shallow spread.',
    },
    {
      title: 'Floating Point Precision',
      language: 'JavaScript',
      lines: [
        'const a = 0.1;',
        'const b = 0.2;',
        'const isExact = (a + b) === 0.3;',
      ],
      question: 'Why is isExact false in IEEE-754 JavaScript?',
      options: [
        '=== cannot compare decimal numbers',
        '0.1 + 0.2 evaluates to 0.30000000000000004 in binary floating point',
        'const locks the precision to integers',
        'JavaScript rounds a + b down to 0.2',
      ],
      correctIndex: 1,
      hint: 'Base-2 floats cannot represent 0.1 and 0.2 with exact precision.',
      explanation: 'Compare floating point totals using a small epsilon tolerance or integer cents.',
    },
  ],
  hard: [
    {
      title: 'Prototype Pollution Vector',
      language: 'TypeScript',
      lines: [
        'function merge(target: any, source: any) {',
        '  for (const key in source) {',
        '    target[key] = source[key];',
        '  }',
        '  return target;',
        '}',
      ],
      question: 'What security risk arises if source comes from untrusted JSON?',
      options: [
        'for..in skips string keys completely',
        'Keys like "__proto__" or "constructor" can pollute Object.prototype',
        'return target creates an infinite recursion',
        'TypeScript strips all keys at runtime',
      ],
      correctIndex: 1,
      hint: 'Think about special property names in parsed JSON objects.',
      explanation: 'Guard against __proto__, constructor, and prototype or use Object.create(null).',
    },
    {
      title: 'Race Condition in Fetch',
      language: 'React / TypeScript',
      lines: [
        'useEffect(() => {',
        '  fetch(`/api/search?q=${query}`)',
        '    .then(r => r.json())',
        '    .then(data => setResults(data));',
        '}, [query]);',
      ],
      question: 'If a slow older request resolves after a fast newer one, what happens?',
      options: [
        'The older response overwrites newer results unless cancelled with AbortController',
        'React automatically discards older fetch promises',
        'useEffect blocks the UI thread until resolved',
        'fetch caches every query permanently',
      ],
      correctIndex: 0,
      hint: 'Look at the missing cleanup function in useEffect.',
      explanation: 'Use AbortController in the effect cleanup to cancel superseded requests.',
    },
    {
      title: 'Event Loop Ordering',
      language: 'JavaScript',
      lines: [
        'console.log("1");',
        'setTimeout(() => console.log("2"), 0);',
        'Promise.resolve().then(() => console.log("3"));',
        'console.log("4");',
      ],
      question: 'What is the exact console output order?',
      options: ['1, 2, 3, 4', '1, 4, 2, 3', '1, 4, 3, 2', '1, 3, 4, 2'],
      correctIndex: 2,
      hint: 'Microtasks (Promises) drain before macrotasks (setTimeout).',
      explanation: 'Synchronous logs run first (1, 4), then microtasks (3), then macrotasks (2).',
    },
  ],
};

interface CodeDetectiveGameProps {
  onComplete: (result: GameCompletionResult) => void;
}

export function CodeDetectiveGame({ onComplete }: CodeDetectiveGameProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [completed, setCompleted] = useState(false);

  const cases = CASES_BY_DIFFICULTY[difficulty];
  const current = cases[caseIndex];
  const pointsPerCase = difficulty === 'easy' ? 100 : difficulty === 'medium' ? 150 : 200;
  const maxScore = cases.length * pointsPerCase;
  const progressPct = Math.round(
    (((completed ? cases.length : caseIndex + (selectedOption !== null ? 1 : 0)) / cases.length) *
      100)
  );

  const resetGame = (nextDiff: Difficulty = difficulty) => {
    setDifficulty(nextDiff);
    setCaseIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setHintUsed(false);
    setCompleted(false);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || completed) return;
    setSelectedOption(idx);
    if (idx === current.correctIndex) {
      const penalty = hintUsed ? 25 : 0;
      const earned = Math.max(25, pointsPerCase - penalty);
      setScore((s) => s + earned);
      setCorrectCount((c) => c + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (caseIndex + 1 >= cases.length) {
      setCompleted(true);
      onComplete({
        gameId: 'code-detective',
        difficulty,
        score,
        maxScore,
        progressPct: 100,
      });
      return;
    }
    setCaseIndex((i) => i + 1);
    setSelectedOption(null);
    setHintUsed(false);
  };

  if (completed) {
    return (
      <div className="game-completion-card">
        <div className="completion-trophy">
          <Trophy size={30} />
        </div>
        <span className="completion-eyebrow">Investigation Complete · {difficulty.toUpperCase()}</span>
        <h4 className="completion-title">Code Detective Report</h4>
        <div className="completion-stats">
          <div className="completion-stat">
            <span>Final Score</span>
            <strong>{score} pts</strong>
          </div>
          <div className="completion-stat">
            <span>Cases Solved</span>
            <strong>
              {correctCount} / {cases.length}
            </strong>
          </div>
          <div className="completion-stat">
            <span>Accuracy</span>
            <strong>{Math.round((correctCount / cases.length) * 100)}%</strong>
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
        <div className="difficulty-pills" role="group" aria-label="Code Detective difficulty">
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
            Case {caseIndex + 1}/{cases.length}
          </span>
          <span className="metric-pill">Score: {score}</span>
          <span className="metric-pill">Streak: {streak}</span>
        </div>
      </div>

      <div className="progress-track" aria-label="Game progress">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="detective-case-head">
        <span className="case-badge">
          <Bug size={14} />
          {current.language} · {current.title}
        </span>
        {!hintUsed && selectedOption === null && (
          <button
            type="button"
            className="u-btn u-btn--glass u-btn--sm"
            onClick={() => setHintUsed(true)}
          >
            <Lightbulb size={14} />
            <span>Hint (-25 pts)</span>
          </button>
        )}
      </div>

      <pre className="code-inspector" aria-label="Code snippet">
        {current.lines.map((line, i) => (
          <div key={i} className="code-line">
            <span className="code-line-num">{i + 1}</span>
            <code>{line}</code>
          </div>
        ))}
      </pre>

      {hintUsed && <p className="game-hint-banner">Hint: {current.hint}</p>}

      <p className="game-question">{current.question}</p>

      <div className="options-grid">
        {current.options.map((opt, idx) => {
          const isPicked = selectedOption === idx;
          const isRight = idx === current.correctIndex;
          const showResult = selectedOption !== null;
          return (
            <button
              key={idx}
              type="button"
              disabled={showResult}
              onClick={() => handleSelectOption(idx)}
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

      {selectedOption !== null && (
        <div className="round-feedback">
          <p>{current.explanation}</p>
          <button type="button" className="u-btn u-btn--cosmos u-btn--sm" onClick={handleNext}>
            <span>{caseIndex + 1 >= cases.length ? 'Finish Investigation' : 'Next Case'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
