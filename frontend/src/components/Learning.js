import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import './Learning.css';
import Icon from './Icon';
import {
  QUESTIONS,
  ROADMAP_STEPS,
  BADGES,
  DIFFICULTY_ORDER,
  DIFFICULTY_LABEL,
  pointsForDifficulty,
  levelFromPoints,
  nextLevelThreshold
} from '../data/learningContent';

const LS_GUEST_POINTS = 'finsevak_guest_learning_points';
const LS_BADGES = 'finsevak_learning_badges';
const LS_ROADMAP = 'finsevak_guest_roadmap_done';
const LS_BOARD = 'finsevak_leaderboard';
const QUIZ_LEN = 10;

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function progressErrorMessage(error) {
  if (error?.response?.status === 401) {
    return 'Your sign-in has expired. Please sign in again to save your learning progress.';
  }
  if (!error?.response) {
    return 'We could not connect right now. Your lessons are still available; please try syncing your progress again later.';
  }
  if (error.response.status >= 500) {
    return 'We could not load your learning progress right now. Please try again shortly.';
  }
  return 'We could not update your learning progress. Please try again.';
}

function initialMediumQuestion() {
  const u = new Set();
  const pool = QUESTIONS.filter((q) => q.difficulty === DIFFICULTY_ORDER[1]);
  const q = pool[Math.floor(Math.random() * pool.length)];
  u.add(q.id);
  return { usedIds: u, currentQuestion: q };
}

function parseJwtEmail(token) {
  try {
    const payload = token.split('.')[1];
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return json.email || null;
  } catch {
    return null;
  }
}

function displayNameFromToken() {
  const token = localStorage.getItem('finsevak_token');
  if (!token) return 'Learner';
  const email = parseJwtEmail(token);
  if (!email) return 'Learner';
  return email.split('@')[0];
}

function loadPoints() {
  if (localStorage.getItem('finsevak_guest') !== 'true') return 0;
  const n = parseInt(localStorage.getItem(LS_GUEST_POINTS) || '0', 10);
  return Number.isFinite(n) ? n : 0;
}

function loadBadges() {
  try {
    const j = JSON.parse(localStorage.getItem(`${LS_BADGES}:${learningScope()}`) || '[]');
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
}

function learningScope() {
  if (localStorage.getItem('finsevak_guest') === 'true') return 'guest';
  try {
    const token = localStorage.getItem('finsevak_token') || '';
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.sub || payload.email || 'signed-in';
  } catch {
    return 'signed-in';
  }
}

function loadRoadmapDone() {
  if (localStorage.getItem('finsevak_guest') !== 'true') return {};
  try {
    const j = JSON.parse(localStorage.getItem(LS_ROADMAP) || '{}');
    return typeof j === 'object' && j !== null ? j : {};
  } catch {
    return {};
  }
}

function loadLeaderboard() {
  try {
    const j = JSON.parse(localStorage.getItem(LS_BOARD) || '[]');
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
}

function saveLeaderboardEntry(totalPoints) {
  const email = parseJwtEmail(localStorage.getItem('finsevak_token') || '') || 'guest@local';
  const name = displayNameFromToken();
  const board = loadLeaderboard();
  const i = board.findIndex((e) => e.email === email);
  const entry = { email, name, points: totalPoints, updated: Date.now() };
  if (i >= 0) {
    board[i] = { ...board[i], ...entry, points: Math.max(board[i].points || 0, totalPoints) };
  } else {
    board.push(entry);
  }
  board.sort((a, b) => (b.points || 0) - (a.points || 0));
  localStorage.setItem(LS_BOARD, JSON.stringify(board.slice(0, 15)));
}

function evaluateBadges({
  totalPoints,
  roadmapDoneCount,
  roadmapTotal,
  hardStreakInRound,
  completedAnyQuiz
}) {
  const earned = new Set(loadBadges());
  if (completedAnyQuiz) earned.add('first_quiz');
  if (totalPoints >= 100) earned.add('points_100');
  if (totalPoints >= 500) earned.add('points_500');
  if (hardStreakInRound >= 3) earned.add('hard_streak');
  if (roadmapDoneCount >= roadmapTotal) earned.add('roadmap_done');
  localStorage.setItem(`${LS_BADGES}:${learningScope()}`, JSON.stringify([...earned]));
}

function RoadmapSection({ done, setDone, onProgressError, points }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const completedCount = ROADMAP_STEPS.filter((step) => done[step.id]).length;
  const visibleSteps = ROADMAP_STEPS.filter((step) => {
    const matchesSearch = `${step.title} ${step.summary}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'done' ? done[step.id] : !done[step.id]);
    return matchesSearch && matchesFilter;
  });

  const updateRoadmapBadge = (next) => {
    const count = ROADMAP_STEPS.filter((step) => next[step.id]).length;
    evaluateBadges({
      totalPoints: points,
      roadmapDoneCount: count,
      roadmapTotal: ROADMAP_STEPS.length,
      hardStreakInRound: 0,
      completedAnyQuiz: loadBadges().includes('first_quiz')
    });
  };

  const toggle = async (id) => {
    const nextDone = !done[id];
    if (localStorage.getItem('finsevak_guest') === 'true') {
      const next = { ...done, [id]: nextDone };
      setDone(next);
      localStorage.setItem(LS_ROADMAP, JSON.stringify(next));
      updateRoadmapBadge(next);
      return;
    }

    try {
      const token = localStorage.getItem('finsevak_token');
      const res = await axios.post(
        `${API_BASE}/api/learning/roadmap/toggle`,
        { stepId: id, done: nextDone },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = Object.fromEntries((res.data.roadmapDone || []).map((stepId) => [stepId, true]));
      setDone(updated);
      updateRoadmapBadge(updated);
      onProgressError?.('');
    } catch (error) {
      onProgressError?.(progressErrorMessage(error));
    }
  };

  return (
    <div className="learning-section learning-roadmap">
      <h2>Financial roadmap</h2>
      <p className="learning-lead">
        Follow these topics in order—or jump to what you need. Mark a module done when you have finished the
        video.
      </p>
      <div className="roadmap-progress-panel">
        <div className="roadmap-progress-copy">
          <strong>{completedCount} of {ROADMAP_STEPS.length} lessons complete</strong>
          <span>Open a video, learn at your pace, and mark lessons complete.</span>
        </div>
        <div
          className="roadmap-progress-track"
          role="progressbar"
          aria-label="Course completion"
          aria-valuemin="0"
          aria-valuemax={ROADMAP_STEPS.length}
          aria-valuenow={completedCount}
        >
          <span style={{ width: `${(completedCount / ROADMAP_STEPS.length) * 100}%` }} />
        </div>
      </div>
      <div className="roadmap-controls">
        <label className="roadmap-search-label">
          <span>Find a lesson</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Try saving, borrowing, or digital payments"
          />
        </label>
        <div className="roadmap-filters" aria-label="Filter lessons">
          {[['all', 'All lessons'], ['todo', 'To do'], ['done', 'Completed']].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={filter === value ? 'active' : ''}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {visibleSteps.length === 0 && <p className="roadmap-empty">No lessons match that search and filter.</p>}
      <ol className="roadmap-list">
        {visibleSteps.map((step, idx) => (
          <li key={step.id} className="roadmap-item">
            <div className="roadmap-index">{idx + 1}</div>
            <div className="roadmap-body">
              <div className="roadmap-head">
                <h3>{step.title}</h3>
                <label className="roadmap-check">
                  <input
                    type="checkbox"
                    checked={!!done[step.id]}
                    onChange={() => toggle(step.id)}
                  />
                  <span>Done</span>
                </label>
              </div>
              <p className="roadmap-summary">{step.summary}</p>
              <details className="video-lesson">
                <summary>Watch lesson video <span>{step.source || step.durationHint}</span></summary>
                <div className="video-wrap">
                  <iframe
                    title={step.title}
                    src={`https://www.youtube-nocookie.com/embed/${step.videoId}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </details>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function AdaptiveQuiz({ onPointsChange, onPointsError, points }) {
  const init = useMemo(() => initialMediumQuestion(), []);
  const [round, setRound] = useState(0);
  const [diffIndex, setDiffIndex] = useState(1);
  const [streak, setStreak] = useState(0);
  const [usedIds, setUsedIds] = useState(() => new Set(init.usedIds));
  const [currentQuestion, setCurrentQuestion] = useState(() => init.currentQuestion);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [roundScore, setRoundScore] = useState(0);
  const [sessionPointsEarned, setSessionPointsEarned] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const hardStreakRef = useRef(0);
  const [maxHardStreak, setMaxHardStreak] = useState(0);

  const pickNext = useCallback(
    (nextUsed) => {
      const tier = DIFFICULTY_ORDER[diffIndex];
      const pool = QUESTIONS.filter((q) => q.difficulty === tier);
      const fresh = pool.filter((q) => !nextUsed.has(q.id));
      const source = fresh.length ? fresh : pool;
      if (!source.length) return null;
      const q = source[Math.floor(Math.random() * source.length)];
      nextUsed.add(q.id);
      return q;
    },
    [diffIndex]
  );

  const currentDiffLabel = DIFFICULTY_LABEL[DIFFICULTY_ORDER[diffIndex]];

  const handleOptionClick = (index) => {
    if (showAnswer) return;
    setSelectedOption(index);
  };

  const fetchExplanation = async (q, wrongIdx) => {
    setAiLoading(true);
    setAiExplanation('');
    try {
      const res = await axios.post(`${API_BASE}/api/learning/explain`, {
        question: q.question,
        options: q.options,
        correctIndex: q.answerIndex,
        selectedIndex: wrongIdx
      });
      setAiExplanation(res.data?.explanation || '');
    } catch {
      const correct = q.options[q.answerIndex];
      setAiExplanation(
        `The correct answer is: "${correct}". Review the concept and try another question at this difficulty.`
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleCheckAnswer = async () => {
    if (selectedOption === null || !currentQuestion) return;
    const correct = selectedOption === currentQuestion.answerIndex;
    if (correct) {
      const pts = pointsForDifficulty(currentQuestion.difficulty);
      setRoundScore((s) => s + 1);
      if (localStorage.getItem('finsevak_guest') === 'true') {
        const nextPoints = loadPoints() + pts;
        localStorage.setItem(LS_GUEST_POINTS, String(nextPoints));
        setSessionPointsEarned((earned) => earned + pts);
        onPointsChange?.(nextPoints);
      } else {
        try {
          const token = localStorage.getItem('finsevak_token');
          const res = await axios.post(
            `${API_BASE}/api/learning/points/award`,
            { difficulty: currentQuestion.difficulty },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setSessionPointsEarned((earned) => earned + pts);
          onPointsChange?.(res.data.points);
          onPointsError?.('');
        } catch (error) {
          onPointsError?.(progressErrorMessage(error));
        }
      }

      setStreak((s) => {
        const ns = s + 1;
        if (ns >= 2) {
          setDiffIndex((d) => Math.min(2, d + 1));
          return 0;
        }
        return ns;
      });

      if (currentQuestion.difficulty === 'hard') {
        hardStreakRef.current += 1;
        setMaxHardStreak((m) => Math.max(m, hardStreakRef.current));
      } else {
        hardStreakRef.current = 0;
      }
    } else {
      setStreak(0);
      setDiffIndex((d) => Math.max(0, d - 1));
      hardStreakRef.current = 0;
      fetchExplanation(currentQuestion, selectedOption);
    }
    setShowAnswer(true);
  };

  const goNext = () => {
    setSelectedOption(null);
    setShowAnswer(false);
    setAiExplanation('');
    setAiLoading(false);

    if (round >= QUIZ_LEN - 1) {
      const totalPts = points;
      const roadmapDone = ROADMAP_STEPS.filter((s) => loadRoadmapDone()[s.id]).length;
      evaluateBadges({
        totalPoints: totalPts,
        roadmapDoneCount: roadmapDone,
        roadmapTotal: ROADMAP_STEPS.length,
        hardStreakInRound: maxHardStreak,
        completedAnyQuiz: true
      });
      saveLeaderboardEntry(totalPts);
      onPointsChange?.();
      setQuizCompleted(true);
      return;
    }

    const nextRound = round + 1;
    setRound(nextRound);
    const nextSet = new Set(usedIds);
    let q = pickNext(nextSet);
    if (!q) {
      q = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
      nextSet.add(q.id);
    }
    setCurrentQuestion(q);
    setUsedIds(nextSet);
  };

  const handleRetry = () => {
    const { usedIds: u, currentQuestion: q } = initialMediumQuestion();
    setRound(0);
    setDiffIndex(1);
    setStreak(0);
    setUsedIds(u);
    setCurrentQuestion(q);
    setSelectedOption(null);
    setShowAnswer(false);
    setRoundScore(0);
    setSessionPointsEarned(0);
    setQuizCompleted(false);
    setAiExplanation('');
    setAiLoading(false);
    hardStreakRef.current = 0;
    setMaxHardStreak(0);
  };

  if (quizCompleted) {
    const pct = Math.round((roundScore / QUIZ_LEN) * 100);
    return (
      <div className="quiz-inner">
        <div className="quiz-card">
          <div className="quiz-results">
            <h2>Round complete</h2>
            <div className="score-display">
              {roundScore}/{QUIZ_LEN}
            </div>
            <div className="score-message">
              {pct >= 80 ? 'Excellent work.' : pct >= 60 ? 'Nice progress.' : 'Keep practicing.'}
            </div>
            <div className="score-percentage">
              {pct}% correct · +{sessionPointsEarned} pts this round
            </div>
            <p className="adaptive-hint">Next round adapts again from medium difficulty.</p>
            <button type="button" className="retry-btn" onClick={handleRetry}>
              Play again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-inner">
      <div className="quiz-meta-bar">
        <span>
          Question {round + 1} / {QUIZ_LEN}
        </span>
        <span className="diff-pill">Adaptive: {currentDiffLabel}</span>
        <span className="streak-pill">Streak to level up: {streak}/2</span>
      </div>
      <div className="quiz-card">
        <p className="question">{currentQuestion.question}</p>
        <div className="options">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              type="button"
              className={`option-btn ${selectedOption === idx ? 'selected' : ''} ${
                showAnswer
                  ? idx === currentQuestion.answerIndex
                    ? 'correct'
                    : selectedOption === idx
                      ? 'wrong'
                      : ''
                  : ''
              }`}
              onClick={() => handleOptionClick(idx)}
              disabled={showAnswer}
            >
              {option}
            </button>
          ))}
        </div>

        {showAnswer && selectedOption !== currentQuestion.answerIndex && (
          <div className="ai-explain">
            <h4>Why this was tricky</h4>
            {aiLoading && <p className="ai-loading">Getting a short explanation…</p>}
            {!aiLoading && aiExplanation && <p className="ai-text">{aiExplanation}</p>}
          </div>
        )}

        {!showAnswer && (
          <button
            type="button"
            className="check-btn"
            onClick={handleCheckAnswer}
            disabled={selectedOption === null}
          >
            Check answer
          </button>
        )}

        {showAnswer && (
          <button type="button" className="next-btn" onClick={goNext}>
            {round >= QUIZ_LEN - 1 ? 'View results' : 'Next question'}
          </button>
        )}
      </div>
    </div>
  );
}

function ProgressSection({ points, level }) {
  const badges = loadBadges();
  const board = loadLeaderboard();
  const nextAt = nextLevelThreshold(level);

  return (
    <div className="learning-section learning-progress">
      <h2>Progress & leaderboard</h2>
      <div className="progress-hero">
        <div>
          <div className="stat-big">{points}</div>
          <div className="stat-label">Learning points</div>
        </div>
        <div>
          <div className="stat-big">Level {level}</div>
          <div className="stat-label">
            Next level at {nextAt} pts
          </div>
        </div>
      </div>
      <div className="level-bar-outer">
        <div
          className="level-bar-inner"
          style={{ width: `${Math.min(100, (points / nextAt) * 100)}%` }}
        />
      </div>

      <h3 className="subh">Badges</h3>
      <div className="badge-grid">
        {BADGES.map((b) => {
          const on = badges.includes(b.id);
          return (
            <div key={b.id} className={`badge-card ${on ? 'earned' : 'locked'}`}>
              <span className="badge-icon"><Icon name={b.icon} size={32} /></span>
              <div className="badge-name">{b.name}</div>
              <div className="badge-desc">{b.desc}</div>
            </div>
          );
        })}
      </div>

      <h3 className="subh">Leaderboard</h3>
      <p className="board-note">Scores are stored on this device for demo purposes.</p>
      <table className="leader-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Learner</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          {board.length === 0 && (
            <tr>
              <td colSpan={3}>Complete a quiz to appear here.</td>
            </tr>
          )}
          {board.map((row, i) => (
            <tr key={row.email + i}>
              <td>{i + 1}</td>
              <td>{row.name || row.email}</td>
              <td>{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Learning() {
  const [tab, setTab] = useState('roadmap');
  const [points, setPoints] = useState(loadPoints);
  const [roadmapDone, setRoadmapDone] = useState(loadRoadmapDone);
  const [pointsError, setPointsError] = useState('');

  const level = useMemo(() => levelFromPoints(points), [points]);

  const refreshPoints = useCallback(async (nextPoints) => {
    if (localStorage.getItem('finsevak_guest') === 'true') {
      setPoints(typeof nextPoints === 'number' ? nextPoints : loadPoints());
      setRoadmapDone(loadRoadmapDone());
      return;
    }

    const token = localStorage.getItem('finsevak_token');
    if (!token) return;
    try {
      const res = await axios.get(`${API_BASE}/api/learning/progress`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPoints(res.data.points);
      setRoadmapDone(Object.fromEntries((res.data.roadmapDone || []).map((stepId) => [stepId, true])));
      setPointsError('');
    } catch (error) {
      setPointsError(progressErrorMessage(error));
    }
  }, []);

  useEffect(() => {
    refreshPoints();
  }, [refreshPoints]);

  return (
    <div className="learning-hub">
      <header className="learning-top">
        <div>
          <h1 className="learning-title">Learning hub</h1>
          <p className="learning-sub">Roadmap, adaptive quiz, and rewards.</p>
        </div>
        <div className="learning-mini-stats">
          <span className="mini-stat">
            Level <strong>{level}</strong>
          </span>
          <span className="mini-stat">
            <strong>{points}</strong> pts
          </span>
        </div>
      </header>
      {pointsError && <p className="learning-error" role="alert">{pointsError}</p>}

      <nav className="learning-nav" aria-label="Learning sections">
        <button
          type="button"
          className={tab === 'roadmap' ? 'active' : ''}
          onClick={() => setTab('roadmap')}
        >
          Roadmap
        </button>
        <button
          type="button"
          className={tab === 'quiz' ? 'active' : ''}
          onClick={() => setTab('quiz')}
        >
          Adaptive quiz
        </button>
        <button
          type="button"
          className={tab === 'progress' ? 'active' : ''}
          onClick={() => setTab('progress')}
        >
          Progress
        </button>
      </nav>

      {tab === 'roadmap' && (
        <RoadmapSection done={roadmapDone} setDone={setRoadmapDone} onProgressError={setPointsError} points={points} />
      )}
      {tab === 'quiz' && (
        <div className="learning-quiz-wrap">
          <p className="learning-lead quiz-intro">
            Choose the best answer and check the explanation to strengthen your understanding.
          </p>
          <AdaptiveQuiz onPointsChange={refreshPoints} onPointsError={setPointsError} points={points} />
        </div>
      )}
      {tab === 'progress' && <ProgressSection points={points} level={level} />}
    </div>
  );
}
