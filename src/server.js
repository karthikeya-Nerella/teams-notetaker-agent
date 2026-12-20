'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { generateNotes } = require('./notes');
const { answerQuestion } = require('./ask');
const { parseTranscriptImport } = require('./transcript-import');

// 100% free: browser speech capture + transcript import. No paid services,
// no API keys, no bot joining the meeting.
const PORT = process.env.PORT || 3000;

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
    if (req.method === 'GET' && url.pathname === '/config.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(fs.readFileSync(path.join(__dirname, '..', 'public', 'config.html')));
    }
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, mode: 'free' });
    }
    if (req.method === 'POST' && url.pathname === '/api/notes') {
      const { transcript, title } = await readBody(req);
      if (!transcript) return sendJson(res, 400, { error: 'transcript is required' });
      return sendJson(res, 200, generateNotes(transcript, title || 'Meeting notes'));
    }
    if (req.method === 'POST' && url.pathname === '/api/import') {
      const { transcript, filename, title } = await readBody(req);
      if (!transcript) return sendJson(res, 400, { error: 'transcript is required' });
      const utterances = parseTranscriptImport(transcript, filename);
      return sendJson(res, 200, { utterances, notes: generateNotes(utterances, title || 'Meeting notes') });
    }
    if (req.method === 'POST' && url.pathname === '/api/ask') {
      const { question, transcript } = await readBody(req);
      if (!question) return sendJson(res, 400, { error: 'question is required' });
      return sendJson(res, 200, answerQuestion(question, transcript || ''));
    }
    return sendJson(res, 404, { error: 'not found' });
  } catch (err) {
    return sendJson(res, 500, { error: String(err.message || err) });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Meeting Facilitator Agent (100% free): http://localhost:${PORT}`);
  });
}
module.exports = server;
