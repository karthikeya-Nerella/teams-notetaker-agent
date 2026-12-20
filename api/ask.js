'use strict';
const { answerQuestion } = require('../src/ask');
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { question, transcript } = req.body || {};
  if (!question) return res.status(400).json({ error: 'question is required' });
  return res.status(200).json(answerQuestion(question, transcript || ''));
};
