'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { generateNotes } = require('./notes');
const { answerQuestion } = require('./ask');
const recall = require('./recall');

const PORT = process.env.PORT || 3000;
const events = []; // webhook events, newest first (prototype in-memory store)

function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 2_000_000) req.destroy(); });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html')));
    }
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, mode: recall.isLive() ? 'live' : 'demo', region: recall.REGION });
    }
    if (req.method === 'POST' && url.pathname === '/api/bots') {
      const { meetingUrl, botName, joinAt } = await readBody(req);
      if (!meetingUrl || !/^https:\/\//.test(meetingUrl)) {
        return sendJson(res, 400, { error: 'Paste a valid https meeting link.' });
      }
      const isTeams = /teams\.(microsoft|live)\.com/.test(meetingUrl);
      const bot = await recall.createBot({ meetingUrl, botName, joinAt });
      return sendJson(res, 201, { ...bot, platform: isTeams ? 'Microsoft Teams' : 'other (Zoom/Meet also supported)' });
    }
    if (req.method === 'POST' && url.pathname === '/api/notes') {
      const { transcript, title } = await readBody(req);
      if (!transcript) return sendJson(res, 400, { error: 'transcript is required' });
      return sendJson(res, 200, generateNotes(transcript, title || 'Meeting notes'));
    }
    if (req.method === 'POST' && url.pathname === '/api/ask') {
      const { question, transcript } = await readBody(req);
      if (!question) return sendJson(res, 400, { error: 'question is required' });
      return sendJson(res, 200, answerQuestion(question, transcript || ''));
    }
    if (req.method === 'POST' && url.pathname === '/api/webhooks/recall') {
      const event = await readBody(req);
      events.unshift({ receivedAt: new Date().toISOString(), event });
      // TODO production: verify Svix signature, on transcript.done fetch the
      // transcript, run generateNotes(), and deliver by email/Teams/Notion.
      return sendJson(res, 200, { received: true });
    }
    if (req.method === 'GET' && url.pathname === '/api/events') {
      return sendJson(res, 200, events.slice(0, 20));
    }
    return sendJson(res, 404, { error: 'not found' });
  } catch (err) {
    return sendJson(res, 500, { error: String(err.message || err) });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Teams Notetaker Agent: http://localhost:${PORT} (${recall.isLive() ? 'LIVE' : 'DEMO'} mode)`);
  });
}
module.exports = server;
