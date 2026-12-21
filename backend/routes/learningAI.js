const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');
const authenticateToken = require('../middleware/authenticateToken');
require('dotenv').config();

const POINTS_BY_DIFFICULTY = { easy: 10, medium: 20, hard: 35 };
const ROADMAP_IDS = new Set([
  'saving', 'budgeting', 'investing', 'tax', 'emergency-fund', 'borrowing',
  'responsible-borrowing', 'digital-payments'
]);

router.get('/progress', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('learningPoints roadmapDone');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ points: user.learningPoints || 0, roadmapDone: user.roadmapDone || [] });
  } catch (error) {
    console.error('Learning progress error:', error);
    return res.status(500).json({ message: 'Could not load learning progress' });
  }
});

router.post('/roadmap/toggle', authenticateToken, async (req, res) => {
  const { stepId, done } = req.body || {};
  if (!ROADMAP_IDS.has(stepId) || typeof done !== 'boolean') {
    return res.status(400).json({ message: 'Invalid roadmap update' });
  }

  try {
    const update = done
      ? { $addToSet: { roadmapDone: stepId } }
      : { $pull: { roadmapDone: stepId } };
    const user = await User.findByIdAndUpdate(req.userId, update, {
      new: true,
      projection: 'roadmapDone'
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ roadmapDone: user.roadmapDone || [] });
  } catch (error) {
    console.error('Roadmap progress update error:', error);
    return res.status(500).json({ message: 'Could not save roadmap progress' });
  }
});

router.post('/points/award', authenticateToken, async (req, res) => {
  const points = POINTS_BY_DIFFICULTY[req.body?.difficulty];
  if (!points) return res.status(400).json({ message: 'Invalid question difficulty' });

  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { $inc: { learningPoints: points } },
      { new: true, runValidators: true, projection: 'learningPoints' }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ points: user.learningPoints });
  } catch (error) {
    console.error('Learning points award error:', error);
    return res.status(500).json({ message: 'Could not save learning points' });
  }
});

router.post('/explain', async (req, res) => {
  try {
    const { question, options, correctIndex, selectedIndex } = req.body;
    if (
      typeof question !== 'string' ||
      !Array.isArray(options) ||
      typeof correctIndex !== 'number' ||
      typeof selectedIndex !== 'number'
    ) {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: 'AI explanations are not configured' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

    const labels = ['A', 'B', 'C', 'D'];
    const optionLines = options.map((o, i) => `${labels[i]}) ${o}`).join('\n');

    const prompt = `You are a concise financial literacy tutor.

Question: ${question}

Options:
${optionLines}

The correct answer is option ${labels[correctIndex]}.
The learner chose option ${labels[selectedIndex]} (incorrect).

Write 2–4 short sentences in plain English: explain why the correct answer is right, and briefly what the wrong choice confuses. No markdown, no bullet points, no greeting.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    res.json({ explanation: text.trim() });
  } catch (error) {
    console.error('Learning explain error:', error);
    res.status(500).json({ error: error.message || 'Explanation failed' });
  }
});

module.exports = router;
