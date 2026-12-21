import { useMemo, useState } from 'react';
import axios from 'axios';
import './AskAI.css';
import Icon from './Icon';

const quickQuestions = [
  'How much should I save each month?',
  'Help me build an emergency fund',
  'How can I reduce my monthly expenses?'
];
const money = value => `₹${Math.round(value).toLocaleString('en-IN')}`;

function AskAI() {
  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState('');
  const [goal, setGoal] = useState('');
  const [currentSavings, setCurrentSavings] = useState('');
  const [monthlyDebt, setMonthlyDebt] = useState('');
  const [goalTimeline, setGoalTimeline] = useState('');
  const [occupation, setOccupation] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const summary = useMemo(() => {
    const monthlyIncome = Number(income) || 0;
    const monthlyExpenses = Number(expenses) || 0;
    const monthlyGoal = Number(goal) || 0;
    const surplus = monthlyIncome - monthlyExpenses;
    return {
      surplus,
      savingsRate: monthlyIncome > 0 ? Math.max(0, Math.min(100, (surplus / monthlyIncome) * 100)) : 0,
      goalProgress: monthlyGoal > 0 ? Math.max(0, Math.min(100, (surplus / monthlyGoal) * 100)) : 0
    };
  }, [income, expenses, goal]);

  const updateNonNegativeAmount = (setter, value) => {
    if (value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0)) setter(value);
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setError('');
    setResponse('');
    if (!income || !expenses) {
      setError('Add your monthly income and expenses to get a useful plan.');
      return;
    }
    if (Number(expenses) > Number(income)) {
      setError('Your expenses are higher than your income. You can still ask for help; check the figures and continue.');
    }
    setLoading(true);
    try {
      const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:3000';
      const res = await axios.post(`${apiBase}/api/ask`, { income, expenses, goal, currentSavings, monthlyDebt, goalTimeline, occupation, customQuestion });
      setResponse(res.data.answer);
    } catch (err) {
      setError('We could not prepare your guidance right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIncome(''); setExpenses(''); setGoal(''); setCurrentSavings(''); setMonthlyDebt(''); setGoalTimeline(''); setOccupation(''); setCustomQuestion(''); setResponse(''); setError('');
  };

  return (
    <main className="advisor-page">
      <form className="ask-container" onSubmit={handleSubmit}>
        <header className="advisor-header">
          <div><span className="advisor-kicker">YOUR PERSONAL MONEY PLAN</span><h1>Financial Advisor</h1><p>Share a few details to get practical guidance for your next step.</p></div>
          <span className="advisor-icon"><Icon name="lightbulb" size={25} /></span>
        </header>

        <div className="advisor-layout">
          <section className="advisor-form-fields" aria-label="Your monthly finances">
            <div className="advisor-input-grid">
              <label className="advisor-field">Monthly income <span>(₹)</span>
                <input type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 65,000" value={income} onChange={e => updateNonNegativeAmount(setIncome, e.target.value)} />
              </label>
              <label className="advisor-field">Monthly expenses <span>(₹)</span>
                <input type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 38,000" value={expenses} onChange={e => updateNonNegativeAmount(setExpenses, e.target.value)} />
              </label>
              <label className="advisor-field advisor-goal-field">Monthly savings goal <span>(₹)</span>
                <input type="number" min="0" step="any" inputMode="decimal" placeholder="Optional" value={goal} onChange={e => updateNonNegativeAmount(setGoal, e.target.value)} />
              </label>
              <label className="advisor-field">Current savings <span>(₹, optional)</span>
                <input type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 25,000" value={currentSavings} onChange={e => updateNonNegativeAmount(setCurrentSavings, e.target.value)} />
              </label>
              <label className="advisor-field">Monthly debt payments <span>(₹, optional)</span>
                <input type="number" min="0" step="any" inputMode="decimal" placeholder="Loans, EMIs, cards" value={monthlyDebt} onChange={e => updateNonNegativeAmount(setMonthlyDebt, e.target.value)} />
              </label>
              <label className="advisor-field">Main goal timeline
                <select value={goalTimeline} onChange={e => setGoalTimeline(e.target.value)}><option value="">Choose a timeline</option><option>Within 1 year</option><option>1–3 years</option><option>3–5 years</option><option>More than 5 years</option></select>
              </label>
              <label className="advisor-field">Work situation
                <select value={occupation} onChange={e => setOccupation(e.target.value)}><option value="">Choose an option</option><option>Salaried</option><option>Self-employed</option><option>Student</option><option>Homemaker</option><option>Retired</option><option>Other</option></select>
              </label>
            </div>

            <div className="advisor-question-head"><label className="advisor-field" htmlFor="advisor-question">What would you like help with?</label><button type="button" className="advisor-clear" onClick={resetForm}>Clear form</button></div>
            <textarea id="advisor-question" rows={3} maxLength={500} placeholder="Add context, a goal, or a question…" value={customQuestion} onChange={e => setCustomQuestion(e.target.value)} />
            <div className="advisor-question-footer"><span>Choose a prompt or write your own.</span><span>{customQuestion.length}/500</span></div>
            <div className="advisor-prompts" aria-label="Suggested questions">{quickQuestions.map(question => <button type="button" key={question} onClick={() => setCustomQuestion(question)}>{question}</button>)}</div>
            <button className="advisor-submit" type="submit" disabled={loading}>{loading ? <><span className="advisor-spinner" /> Preparing your plan…</> : 'Get my financial plan'}</button>
          </section>

          <aside className="advisor-snapshot" aria-live="polite">
            <h2>Your monthly snapshot</h2>
            <p className="snapshot-help">Updates as you enter your numbers.</p>
            <div className="snapshot-item"><span>Estimated surplus</span><strong className={summary.surplus < 0 ? 'is-negative' : ''}>{income || expenses ? money(summary.surplus) : '—'}</strong></div>
            <div className="snapshot-item"><span>Surplus vs. income</span><strong>{income && Number(income) > 0 ? `${Math.round(summary.savingsRate)}%` : '—'}</strong></div>
            <div className="snapshot-progress"><div><span>Goal coverage</span><strong>{goal && income && expenses ? `${Math.round(summary.goalProgress)}%` : '—'}</strong></div><div className="snapshot-track"><span style={{ width: `${summary.goalProgress}%` }} /></div><small>{goal ? `Goal: ${money(Number(goal))} per month` : 'Add a savings goal to track progress'}</small></div>
            <p className="snapshot-note">This snapshot is a simple estimate, not investment or tax advice.</p>
          </aside>
        </div>
        {error && <div className="advisor-feedback advisor-error" role="alert">{error}</div>}
        {response && <section className="advisor-response" aria-live="polite"><div className="response-title"><span><Icon name="lightbulb" size={20} /> Your guidance</span><button type="button" onClick={() => navigator.clipboard?.writeText(response)}>Copy response</button></div><p>{response}</p><small>Use this as general guidance and verify decisions that affect your finances.</small></section>}
      </form>
    </main>
  );
}

export default AskAI;
