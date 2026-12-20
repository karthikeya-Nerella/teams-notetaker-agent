'use strict';
const recall = require('../src/recall');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const { meetingUrl, botName, joinAt } = req.body || {};
    if (!meetingUrl || !/^https:\/\//.test(meetingUrl)) {
      return res.status(400).json({ error: 'Paste a valid https meeting link.' });
    }
    const bot = await recall.createBot({ meetingUrl, botName, joinAt });
    const isTeams = /teams\.(microsoft|live)\.com/.test(meetingUrl);
    return res.status(201).json({ ...bot, platform: isTeams ? 'Microsoft Teams' : 'other (Zoom/Meet also supported)' });
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) });
  }
};
