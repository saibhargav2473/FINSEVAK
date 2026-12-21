import React, { useMemo, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import './Calculators.css';
import Icon from './Icon';

function formatCurrency(value) {
  if (Number.isNaN(value)) return '₹0';
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function updateNonNegative(setter, value) {
  if (value === '' || (Number.isFinite(Number(value)) && Number(value) >= 0)) setter(value);
}

function FDCalculator() {
  const [principal, setPrincipal] = useState('100000');
  const [rate, setRate] = useState('7');
  const [years, setYears] = useState('2');

  // Compound annually: A = P (1 + r/100)^t
  const maturity = useMemo(() => {
    const P = parseFloat(principal) || 0;
    const r = (parseFloat(rate) || 0) / 100;
    const t = parseFloat(years) || 0;
    const A = P * Math.pow(1 + r, t);
    return A;
  }, [principal, rate, years]);

  return (
    <div className="calc-card">
      <h3>Fixed Deposit (FD)</h3>
      <div className="grid">
        <label>
          Principal (₹)
          <input type="number" min="0" step="any" value={principal} onChange={e => updateNonNegative(setPrincipal, e.target.value)} />
        </label>
        <label>
          Rate (% p.a.)
          <input type="number" min="0" step="any" value={rate} onChange={e => updateNonNegative(setRate, e.target.value)} />
        </label>
        <label>
          Tenure (years)
          <input type="number" min="0" step="any" value={years} onChange={e => updateNonNegative(setYears, e.target.value)} />
        </label>
      </div>
      <div className="result">
        <div><span>Maturity Value</span><strong>{formatCurrency(Math.round(maturity))}</strong></div>
        <div><span>Total Interest</span><strong>{formatCurrency(Math.round(maturity - (parseFloat(principal) || 0)))}</strong></div>
      </div>
    </div>
  );
}

function RDCalculator() {
  const [monthly, setMonthly] = useState('5000');
  const [rate, setRate] = useState('7');
  const [years, setYears] = useState('2');

  // Recurring deposit with monthly compounding approximation:
  // FV = P * [ ((1 + r/12)^(n) - 1) / (r/12) ] * (1 + r/12)
  const maturity = useMemo(() => {
    const P = parseFloat(monthly) || 0;
    const r = (parseFloat(rate) || 0) / 100;
    const n = (parseFloat(years) || 0) * 12;
    if (r === 0) return P * n;
    const i = r / 12;
    const FV = P * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
    return FV;
  }, [monthly, rate, years]);

  return (
    <div className="calc-card">
      <h3>Recurring Deposit (RD)</h3>
      <div className="grid">
        <label>
          Monthly Deposit (₹)
          <input type="number" min="0" step="any" value={monthly} onChange={e => updateNonNegative(setMonthly, e.target.value)} />
        </label>
        <label>
          Rate (% p.a.)
          <input type="number" min="0" step="any" value={rate} onChange={e => updateNonNegative(setRate, e.target.value)} />
        </label>
        <label>
          Tenure (years)
          <input type="number" min="0" step="any" value={years} onChange={e => updateNonNegative(setYears, e.target.value)} />
        </label>
      </div>
      <div className="result">
        <div><span>Maturity Value</span><strong>{formatCurrency(Math.round(maturity))}</strong></div>
        <div><span>Total Deposit</span><strong>{formatCurrency((parseFloat(monthly) || 0) * ((parseFloat(years) || 0) * 12))}</strong></div>
      </div>
    </div>
  );
}

function LoanCalculator() {
  const [principal, setPrincipal] = useState('1000000');
  const [rate, setRate] = useState('9');
  const [years, setYears] = useState('5');

  // EMI formula: E = P r (1+r)^n / [(1+r)^n - 1]
  const { emi, totalInterest, totalPayment } = useMemo(() => {
    const P = parseFloat(principal) || 0;
    const annual = (parseFloat(rate) || 0) / 100;
    const r = annual / 12;
    const n = (parseFloat(years) || 0) * 12;
    if (r === 0 || n === 0) {
      const simpleEmi = n ? P / n : 0;
      return { emi: simpleEmi, totalInterest: 0, totalPayment: P };
    }
    const pow = Math.pow(1 + r, n);
    const E = (P * r * pow) / (pow - 1);
    const total = E * n;
    return { emi: E, totalInterest: total - P, totalPayment: total };
  }, [principal, rate, years]);

  return (
    <div className="calc-card">
      <h3>Loan EMI</h3>
      <div className="grid">
        <label>
          Loan Amount (₹)
          <input type="number" min="0" step="any" value={principal} onChange={e => updateNonNegative(setPrincipal, e.target.value)} />
        </label>
        <label>
          Interest Rate (% p.a.)
          <input type="number" min="0" step="any" value={rate} onChange={e => updateNonNegative(setRate, e.target.value)} />
        </label>
        <label>
          Tenure (years)
          <input type="number" min="0" step="any" value={years} onChange={e => updateNonNegative(setYears, e.target.value)} />
        </label>
      </div>
      <div className="result">
        <div><span>Monthly EMI</span><strong>{formatCurrency(Math.round(emi))}</strong></div>
        <div><span>Total Interest</span><strong>{formatCurrency(Math.round(totalInterest))}</strong></div>
        <div><span>Total Payment</span><strong>{formatCurrency(Math.round(totalPayment))}</strong></div>
      </div>
    </div>
  );
}

function SIPCalculator() {
  const [monthly, setMonthly] = useState('5000');
  const [rate, setRate] = useState('12');
  const [years, setYears] = useState('10');

  const { futureValue, invested } = useMemo(() => {
    const P = parseFloat(monthly) || 0;
    const annual = (parseFloat(rate) || 0) / 100;
    const months = (parseFloat(years) || 0) * 12;
    const r = annual / 12;
    const investedTotal = P * months;
    if (r === 0 || months === 0) {
      return { futureValue: investedTotal, invested: investedTotal };
    }
    const fv = P * ((Math.pow(1 + r, months) - 1) / r);
    return { futureValue: fv, invested: investedTotal };
  }, [monthly, rate, years]);

  return (
    <div className="calc-card">
      <h3>SIP (Mutual Funds)</h3>
      <div className="grid">
        <label>
          Monthly SIP (₹)
          <input type="number" min="0" step="any" value={monthly} onChange={e => updateNonNegative(setMonthly, e.target.value)} />
        </label>
        <label>
          Expected Return (% p.a.)
          <input type="number" min="0" step="any" value={rate} onChange={e => updateNonNegative(setRate, e.target.value)} />
        </label>
        <label>
          Investment Period (years)
          <input type="number" min="0" step="any" value={years} onChange={e => updateNonNegative(setYears, e.target.value)} />
        </label>
      </div>
      <div className="result">
        <div><span>Estimated Corpus</span><strong>{formatCurrency(Math.round(futureValue))}</strong></div>
        <div><span>Total Invested</span><strong>{formatCurrency(Math.round(invested))}</strong></div>
        <div><span>Wealth Gained</span><strong>{formatCurrency(Math.round(futureValue - invested))}</strong></div>
      </div>
    </div>
  );
}

function SimpleInterestCalculator() {
  const [principal, setPrincipal] = useState('100000');
  const [rate, setRate] = useState('8');
  const [years, setYears] = useState('3');

  const { amount, interest } = useMemo(() => {
    const P = parseFloat(principal) || 0;
    const R = parseFloat(rate) || 0;
    const T = parseFloat(years) || 0;
    const si = (P * R * T) / 100;
    return { amount: P + si, interest: si };
  }, [principal, rate, years]);

  return (
    <div className="calc-card">
      <h3>Simple Interest</h3>
      <div className="grid">
        <label>
          Principal (₹)
          <input type="number" min="0" step="any" value={principal} onChange={e => updateNonNegative(setPrincipal, e.target.value)} />
        </label>
        <label>
          Rate (% p.a.)
          <input type="number" min="0" step="any" value={rate} onChange={e => updateNonNegative(setRate, e.target.value)} />
        </label>
        <label>
          Time (years)
          <input type="number" min="0" step="any" value={years} onChange={e => updateNonNegative(setYears, e.target.value)} />
        </label>
      </div>
      <div className="result">
        <div><span>Maturity Amount</span><strong>{formatCurrency(Math.round(amount))}</strong></div>
        <div><span>Simple Interest</span><strong>{formatCurrency(Math.round(interest))}</strong></div>
      </div>
    </div>
  );
}

function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState('100000');
  const [rate, setRate] = useState('8');
  const [years, setYears] = useState('5');
  const [frequency, setFrequency] = useState('12');

  const { maturity, interest } = useMemo(() => {
    const P = parseFloat(principal) || 0;
    const annual = (parseFloat(rate) || 0) / 100;
    const t = parseFloat(years) || 0;
    const n = parseFloat(frequency) || 1;
    if (t === 0) return { maturity: P, interest: 0 };
    const A = P * Math.pow(1 + annual / n, n * t);
    return { maturity: A, interest: A - P };
  }, [principal, rate, years, frequency]);

  return (
    <div className="calc-card">
      <h3>Compound Interest</h3>
      <div className="grid">
        <label>
          Principal (₹)
          <input type="number" min="0" step="any" value={principal} onChange={e => updateNonNegative(setPrincipal, e.target.value)} />
        </label>
        <label>
          Rate (% p.a.)
          <input type="number" min="0" step="any" value={rate} onChange={e => updateNonNegative(setRate, e.target.value)} />
        </label>
        <label>
          Time (years)
          <input type="number" min="0" step="any" value={years} onChange={e => updateNonNegative(setYears, e.target.value)} />
        </label>
        <label>
          Compounding
          <select
            className="calc-select"
            value={frequency}
            onChange={e => updateNonNegative(setFrequency, e.target.value)}
          >
            <option value="1">Yearly</option>
            <option value="2">Half-yearly</option>
            <option value="4">Quarterly</option>
            <option value="12">Monthly</option>
          </select>
        </label>
      </div>
      <div className="result">
        <div><span>Maturity Amount</span><strong>{formatCurrency(Math.round(maturity))}</strong></div>
        <div><span>Compound Interest</span><strong>{formatCurrency(Math.round(interest))}</strong></div>
      </div>
    </div>
  );
}

function BudgetPlanner() {
  const [income, setIncome] = useState('65000');
  const [needs, setNeeds] = useState('30000');
  const [wants, setWants] = useState('12000');
  const [debt, setDebt] = useState('5000');
  const [savingsGoal, setSavingsGoal] = useState('12000');
  const plan = useMemo(() => {
    const monthlyIncome = Number(income) || 0;
    const totalExpenses = (Number(needs) || 0) + (Number(wants) || 0) + (Number(debt) || 0);
    const available = monthlyIncome - totalExpenses;
    return { totalExpenses, available, goalGap: available - (Number(savingsGoal) || 0), savingRate: monthlyIncome ? Math.max(0, Math.min(100, available / monthlyIncome * 100)) : 0 };
  }, [income, needs, wants, debt, savingsGoal]);
  const amount = value => `₹${Math.round(value).toLocaleString('en-IN')}`;
  return <div className="calc-card budget-planner-card"><h3>Monthly Budget Planner</h3><p className="budget-intro">Set your monthly amounts and see what remains for your goals.</p>
    <div className="grid"><label>Monthly take-home income<input type="number" min="0" step="100" value={income} onChange={e => updateNonNegative(setIncome, e.target.value)} /></label><label>Essential expenses<input type="number" min="0" step="100" value={needs} onChange={e => updateNonNegative(setNeeds, e.target.value)} /></label><label>Flexible spending<input type="number" min="0" step="100" value={wants} onChange={e => updateNonNegative(setWants, e.target.value)} /></label><label>Debt and EMI payments<input type="number" min="0" step="100" value={debt} onChange={e => updateNonNegative(setDebt, e.target.value)} /></label><label>Monthly savings target<input type="number" min="0" step="100" value={savingsGoal} onChange={e => updateNonNegative(setSavingsGoal, e.target.value)} /></label></div>
    <div className="result"><div><span>Monthly expenses</span><strong>{amount(plan.totalExpenses)}</strong></div><div><span>Available after expenses</span><strong className={plan.available < 0 ? 'negative-value' : ''}>{amount(plan.available)}</strong></div><div><span>Savings target</span><strong>{amount(Number(savingsGoal) || 0)}</strong></div><div><span>Target gap</span><strong className={plan.goalGap < 0 ? 'negative-value' : ''}>{amount(plan.goalGap)}</strong></div><div><span>Available / income</span><strong>{Math.round(plan.savingRate)}%</strong></div></div>
    <p className="budget-note">A negative target gap means your monthly surplus is below your target. This is a planning estimate, not financial advice.</p></div>;
}

const currencies = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'AUD', 'CAD', 'JPY', 'SGD', 'CNY', 'CHF', 'SAR'];
function CurrencySelect({ label, value, onChange }) {
  const [search, setSearch] = useState('');
  const options = currencies.filter(code => code.toLowerCase().includes(search.toLowerCase()));
  return <label>{label}<input aria-label={`Search ${label}`} placeholder="Search currency" value={search} onChange={e => setSearch(e.target.value)} /><select className="calc-select" value={value} onChange={e => onChange(e.target.value)}>{options.map(code => <option key={code} value={code}>{code}</option>)}</select></label>;
}
function CurrencyConverter() {
  const [amount, setAmount] = useState('1'); const [from, setFrom] = useState('INR'); const [to, setTo] = useState('USD');
  const [result, setResult] = useState(null); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const convert = async () => {
    const numeric = Number(amount);
    if (!amount.trim() || !Number.isFinite(numeric) || numeric <= 0) { setError('Enter an amount greater than zero.'); setResult(null); return; }
    setLoading(true); setError('');
    try {
      const apiBase = process.env.REACT_APP_API_URL || 'http://localhost:3000';
      const response = await fetch(`${apiBase}/api/exchange-rates?base=${from}&quote=${to}`);
      const data = await response.json();
      if (!response.ok) throw new Error('Exchange rate unavailable');
      setResult({ ...data, amount: numeric, converted: numeric * data.rate });
    } catch (e) { setError('We could not load the exchange rate right now. Please try again shortly.'); setResult(null); }
    finally { setLoading(false); }
  };
  const reset = () => { setAmount('1'); setFrom('INR'); setTo('USD'); setResult(null); setError(''); };
  return <div className="calc-card currency-card"><h3>Currency Converter</h3><p className="currency-intro">Convert using daily central-bank reference rates.</p>
    <div className="grid"><label>Amount<input type="number" min="0" step="any" value={amount} onChange={e => updateNonNegative(setAmount, e.target.value)} /></label><CurrencySelect label="From currency" value={from} onChange={setFrom} /><button type="button" className="currency-swap" aria-label="Swap currencies" onClick={() => { setFrom(to); setTo(from); setResult(null); }}>⇄</button><CurrencySelect label="To currency" value={to} onChange={setTo} /></div>
    <div className="currency-actions"><button className="currency-primary" type="button" onClick={convert} disabled={loading}>{loading ? 'Converting…' : 'Convert'}</button><button className="currency-reset" type="button" onClick={reset}>Reset</button></div>
    {error && <p className="currency-error" role="alert">{error}</p>}
    {result && <div className="result currency-result" aria-live="polite"><div><span>Converted amount</span><strong>{result.converted.toLocaleString(undefined, { maximumFractionDigits: 4 })} {result.quote}</strong></div><div><span>Exchange rate</span><strong>1 {result.base} = {result.rate.toLocaleString(undefined, { maximumFractionDigits: 6 })} {result.quote}</strong></div><div><span>Rate date / source</span><strong>{result.date} · {result.source}</strong></div>{result.stale && <p className="currency-warning">Using a saved, older rate because the latest rate could not be loaded.</p>}{result.cached && !result.stale && <p className="currency-note">Using a saved reference rate.</p>}</div>}
    <p className="currency-disclaimer">Frankfurter provides blended central-bank reference rates. Rates update as providers publish data; weekends and holidays may show the prior business day. Bank conversion rates and transaction fees may differ.</p>
  </div>;
}

function CalculatorsOverview() {
  return (
    <div className="calcs-page main-content">
      <h2 className="calcs-title">Financial Calculators</h2>
      <p className="calcs-sub">Choose a calculator to get started.</p>
      <div className="overview-grid">
        <div className="overview-card">
          <div className="card-head">
            <h3>Fixed Deposit (FD)</h3>
            <Icon name="bank" size={26} />
          </div>
          <p>Estimate your FD maturity and interest earned using annual compounding.</p>
          <Link className="overview-btn" to="fd">Open FD Calculator</Link>
        </div>
        <div className="overview-card"><div className="card-head"><h3>Currency Converter</h3><Icon name="repeat" size={26} /></div><p>Convert major currencies using dated reference exchange rates.</p><Link className="overview-btn" to="currency">Open Currency Converter</Link></div>
        <div className="overview-card"><div className="card-head"><h3>Monthly Budget</h3><Icon name="calculator" size={26} /></div><p>Compare everyday expenses with your savings target and see what remains.</p><Link className="overview-btn" to="budget">Plan a monthly budget</Link></div>
        <div className="overview-card">
          <div className="card-head">
            <h3>Recurring Deposit (RD)</h3>
            <Icon name="chart" size={26} />
          </div>
          <p>Project RD maturity with monthly contributions and compounding.</p>
          <Link className="overview-btn" to="rd">Open RD Calculator</Link>
        </div>
        <div className="overview-card">
          <div className="card-head">
            <h3>Loan EMI</h3>
            <Icon name="card" size={26} />
          </div>
          <p>Calculate monthly EMI, total interest, and total payment for your loan.</p>
          <Link className="overview-btn" to="loan">Open Loan Calculator</Link>
        </div>
        <div className="overview-card">
          <div className="card-head">
            <h3>SIP</h3>
            <Icon name="chart" size={26} />
          </div>
          <p>Project mutual fund SIP corpus with expected annual returns.</p>
          <Link className="overview-btn" to="sip">Open SIP Calculator</Link>
        </div>
        <div className="overview-card">
          <div className="card-head">
            <h3>Simple Interest</h3>
            <Icon name="calculator" size={26} />
          </div>
          <p>Compute maturity and interest on a lump sum at a flat yearly rate.</p>
          <Link className="overview-btn" to="simple-interest">Open Simple Interest</Link>
        </div>
        <div className="overview-card">
          <div className="card-head">
            <h3>Compound Interest</h3>
            <Icon name="repeat" size={26} />
          </div>
          <p>See how different compounding frequencies affect growth on a lump sum.</p>
          <Link className="overview-btn" to="compound-interest">Open Compound Interest</Link>
        </div>
      </div>
    </div>
  );
}

function FDPage() {
  const navigate = useNavigate();
  return (
    <div className="calcs-page main-content">
      <button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button>
      <FDCalculator />
    </div>
  );
}

function RDPage() {
  const navigate = useNavigate();
  return (
    <div className="calcs-page main-content">
      <button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button>
      <RDCalculator />
    </div>
  );
}

function LoanPage() {
  const navigate = useNavigate();
  return (
    <div className="calcs-page main-content">
      <button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button>
      <LoanCalculator />
    </div>
  );
}

function SIPPage() {
  const navigate = useNavigate();
  return (
    <div className="calcs-page main-content">
      <button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button>
      <SIPCalculator />
    </div>
  );
}

function SimpleInterestPage() {
  const navigate = useNavigate();
  return (
    <div className="calcs-page main-content">
      <button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button>
      <SimpleInterestCalculator />
    </div>
  );
}

function CompoundInterestPage() {
  const navigate = useNavigate();
  return (
    <div className="calcs-page main-content">
      <button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button>
      <CompoundInterestCalculator />
    </div>
  );
}
function CurrencyConverterPage() { const navigate = useNavigate(); return <div className="calcs-page main-content"><button className="back-link" onClick={() => navigate('/calculators')}>← All Calculators</button><CurrencyConverter /></div>; }

function BudgetPlannerPage() { const navigate = useNavigate(); return <div className="calcs-page main-content"><button className="back-link" onClick={() => navigate('/calculators')}>Back to calculators</button><BudgetPlanner /></div>; }

function Calculators() {
  return (
    <Routes>
      <Route index element={<CalculatorsOverview />} />
      <Route path="fd" element={<FDPage />} />
      <Route path="rd" element={<RDPage />} />
      <Route path="loan" element={<LoanPage />} />
      <Route path="sip" element={<SIPPage />} />
      <Route path="simple-interest" element={<SimpleInterestPage />} />
      <Route path="compound-interest" element={<CompoundInterestPage />} />
      <Route path="currency" element={<CurrencyConverterPage />} />
      <Route path="budget" element={<BudgetPlannerPage />} />
    </Routes>
  );
}

export default Calculators;


