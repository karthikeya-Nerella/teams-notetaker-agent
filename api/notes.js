'use strict';
const { generateNotes } = require('../src/notes');
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { transcript, title } = req.body || {};
  if (!transcript) return res.status(400).json({ error: 'transcript is required' });
  return res.status(200).json(generateNotes(transcript, title || 'Meeting notes'));
};
