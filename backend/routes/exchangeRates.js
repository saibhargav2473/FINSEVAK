const express = require('express');

const router = express.Router();
const CACHE_TTL_MS = 60 * 60 * 1000;
const cache = new Map();
const allowedCurrencies = new Set(['INR', 'USD', 'EUR', 'GBP', 'AED', 'AUD', 'CAD', 'JPY', 'SGD', 'CNY', 'CHF', 'SAR']);

router.get('/', async (req, res) => {
  const base = String(req.query.base || '').toUpperCase();
  const quote = String(req.query.quote || '').toUpperCase();
  if (!allowedCurrencies.has(base) || !allowedCurrencies.has(quote)) {
    return res.status(400).json({ message: 'Choose one of the supported currencies.' });
  }
  if (base === quote) return res.json({ base, quote, rate: 1, date: new Date().toISOString().slice(0, 10), source: 'Frankfurter reference rates', cached: false });

  const key = `${base}:${quote}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return res.json({ ...cached.data, cached: true });
  }
  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rate/${base.toLowerCase()}/${quote.toLowerCase()}`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Rate provider returned ${response.status}`);
    const data = await response.json();
    if (!Number.isFinite(data.rate) || !data.date) throw new Error('Rate provider returned incomplete data');
    const result = { base: data.base, quote: data.quote, rate: data.rate, date: data.date, source: 'Frankfurter (blended central-bank reference rates)' };
    cache.set(key, { data: result, fetchedAt: Date.now() });
    return res.json({ ...result, cached: false });
  } catch (error) {
    if (cached) return res.json({ ...cached.data, cached: true, stale: true });
    return res.status(502).json({ message: 'Exchange rates are temporarily unavailable. Please try again later.' });
  }
});

module.exports = router;
