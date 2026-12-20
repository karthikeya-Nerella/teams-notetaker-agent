'use strict';
const { parseTranscriptImport } = require('../src/transcript-import');
const { generateNotes } = require('../src/notes');

// Free transcript import: paste/upload a Teams .vtt or plain-text transcript.
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { transcript, filename, title } = req.body || {};
  if (!transcript) return res.status(400).json({ error: 'transcript is required' });
  const utterances = parseTranscriptImport(transcript, filename);
  return res.status(200).json({
    utterances,
    notes: generateNotes(utterances, title || 'Meeting notes'),
  });
};
