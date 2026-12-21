import React, { useMemo, useState } from 'react';
import { schemes, schemeCategories } from '../data/governmentSchemes';
import './GovernmentSchemes.css';

const states = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi'];
function GovernmentSchemes() {
  const [query, setQuery] = useState(''); const [category, setCategory] = useState(''); const [government, setGovernment] = useState('');
  const [age, setAge] = useState(''); const [occupation, setOccupation] = useState(''); const [income, setIncome] = useState(''); const [state, setState] = useState(''); const [selected, setSelected] = useState(null);
  const filtered = useMemo(() => schemes.filter(s => {
    const text = `${s.name} ${s.description} ${s.category} ${s.department}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (!category || s.category === category) && (!government || s.government === government)
      && (!age || ((!s.minAge || Number(age) >= s.minAge) && (!s.maxAge || Number(age) <= s.maxAge)))
      && (!occupation || !s.occupations || s.occupations.includes('All') || s.occupations.includes(occupation));
  }), [query, category, government, age, occupation]);
  const reset = () => { setQuery(''); setCategory(''); setGovernment(''); setAge(''); setOccupation(''); setIncome(''); setState(''); };
  return <main className="schemes-page">
    <header className="schemes-header"><p className="eyebrow">FINANCIAL SUPPORT, MADE EASIER TO FIND</p><h1>Government Schemes</h1><p>Explore official programmes for households, students, farmers and entrepreneurs.</p></header>
    <section className="scheme-tools" aria-label="Scheme search and filters">
      <label className="scheme-search">Search schemes<input type="search" placeholder="Try PM-KISAN, scholarship, pension…" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <div className="scheme-filters"><label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{schemeCategories.map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Government<select value={government} onChange={e => setGovernment(e.target.value)}><option value="">Central and State</option><option>Central Government</option><option>State Government</option></select></label></div>
      <details className="discover"><summary>Personalise discovery</summary><div className="discover-grid">
        <label>Age<input type="number" min="0" max="120" step="1" value={age} onChange={e => { const value = e.target.value; if (value === '' || (Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 120)) setAge(value); }} placeholder="Your age" /></label>
        <label>Occupation<select value={occupation} onChange={e => setOccupation(e.target.value)}><option value="">Any occupation</option>{['Farmer', 'Student', 'Entrepreneur', 'Self-employed', 'Artisan', 'Worker', 'Street vendor'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Annual household income<select value={income} onChange={e => setIncome(e.target.value)}><option value="">Any income</option><option>Below ₹1 lakh</option><option>₹1–3 lakh</option><option>₹3–6 lakh</option><option>Above ₹6 lakh</option></select></label>
        <label>State / UT<select value={state} onChange={e => setState(e.target.value)}><option value="">Any state / UT</option>{states.map(x => <option key={x}>{x}</option>)}</select></label>
      </div><p className="discover-note">Discovery matches only the age and occupation rules recorded here. Income and state refine future catalogue coverage; verify each scheme’s complete rules at its official portal.</p></details>
      <div className="scheme-count"><span>{filtered.length} schemes</span><button type="button" className="text-button" onClick={reset}>Clear filters</button></div>
    </section>
    {filtered.length ? <section className="scheme-grid">{filtered.map(s => <article className="scheme-card" key={s.name}><div className="scheme-card-top"><span className="scheme-category">{s.category}</span><span className="scheme-level">{s.government}</span></div><h2>{s.name}</h2><p>{s.description}</p><div className="scheme-benefit"><strong>Support</strong><span>{s.benefit}</span></div><div className="scheme-actions"><button type="button" onClick={() => setSelected(s)}>View details</button><a href={s.officialUrl} target="_blank" rel="noreferrer">Apply / official site ↗</a></div></article>)}</section> : <div className="scheme-empty">No schemes match these filters. Try clearing one or more filters.</div>}
    <p className="scheme-disclaimer">Information summaries were checked against the linked official portals on 21 Dec 2026. Eligibility and benefits can change. Final eligibility is determined by the relevant government authority.</p>
    {selected && <div className="scheme-modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="scheme-modal" role="dialog" aria-modal="true" aria-labelledby="scheme-modal-title" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close details">×</button><span className="scheme-category">{selected.category}</span><h2 id="scheme-modal-title">{selected.name}</h2><p>{selected.description}</p><dl><dt>Department</dt><dd>{selected.department}</dd><dt>Eligibility summary</dt><dd>{selected.eligibility}</dd><dt>Financial benefit</dt><dd>{selected.benefit}</dd><dt>Documents to check</dt><dd>{selected.documents.join('; ')}</dd><dt>How to apply</dt><dd>{selected.procedure}</dd><dt>Last verified</dt><dd>{selected.verified}</dd></dl><a className="scheme-apply" href={selected.officialUrl} target="_blank" rel="noreferrer">Open official scheme website ↗</a><p className="scheme-disclaimer">Final eligibility is determined by the relevant government authority.</p></section></div>}
  </main>;
}
export default GovernmentSchemes;
