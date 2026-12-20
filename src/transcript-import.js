'use strict';

// Free transcript import parser — no paid services, no API keys.
// Handles:
//  - Teams .vtt transcript downloads (WEBVTT cues, <v Speaker> voice tags)
//  - Plain text "Name: text" lines, optionally prefixed with [hh:mm:ss]
//  - Teams-style "Name 0:01" header lines followed by the spoken text
// Returns [{ speaker, text, start }] where start is seconds or null.
// The browser UI carries an inline copy of this parser — keep them in sync.

function isVtt(input, filename) {
  if (filename && /\.vtt$/i.test(filename)) return true;
  const head = String(input || '').slice(0, 500);
  return /^\s*WEBVTT\b/.test(head) || /\d{1,2}:\d{2}:\d{2}[.,]\d{3}\s*-->/.test(head);
}

function parseTimestamp(ts) {
  const m = String(ts).trim().match(/(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?/);
  if (!m) return null;
  return (Number(m[1] || 0) * 3600) + (Number(m[2]) * 60) + Number(m[3]) +
    (m[4] ? Number(m[4].padEnd(3, '0')) / 1000 : 0);
}

function cleanText(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function pushUtterance(out, speaker, text, start) {
  text = cleanText(text);
  if (!text) return;
  speaker = cleanText(speaker) || 'Unknown';
  const prev = out[out.length - 1];
  // Teams cues fragment sentences; merge consecutive lines from one speaker.
  if (prev && prev.speaker === speaker) {
    prev.text = (prev.text + ' ' + text).replace(/\s+/g, ' ').trim();
  } else {
    out.push({ speaker, text, start: start == null ? null : start });
  }
}

function parseVtt(input) {
  const out = [];
  const blocks = String(input || '').replace(/\r\n?/g, '\n').split(/\n{2,}/);
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const cueIdx = lines.findIndex((l) => l.includes('-->'));
    if (cueIdx === -1) continue; // WEBVTT header, NOTE, STYLE blocks
    const start = parseTimestamp(lines[cueIdx].split('-->')[0]);
    const payload = lines.slice(cueIdx + 1).join(' ');
    if (!payload) continue;
    const voice = payload.match(/<v(?:\.[^>\s]+)*\s+([^>]+)>([\s\S]*?)(?:<\/v>|$)/i);
    if (voice) {
      pushUtterance(out, voice[1], voice[2], start);
      continue;
    }
    const named = cleanText(payload).match(/^([^:]{1,60}):\s*(.+)$/);
    if (named) pushUtterance(out, named[1], named[2], start);
    else pushUtterance(out, 'Unknown', payload, start);
  }
  return out;
}

function parsePlain(input) {
  const out = [];
  const lines = String(input || '').replace(/\r\n?/g, '\n').split('\n');
  let pending = null; // { speaker, start } from a "Name 0:01" header line
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    // [00:01:23] Name: text   |   00:01 Name: text
    let m = line.match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+([^:]{1,60}):\s*(.+)$/);
    if (m) { pushUtterance(out, m[2], m[3], parseTimestamp(m[1])); pending = null; continue; }
    // Name 0:01  (header; spoken text on following lines) — check before
    // "Name: text" so the timestamp colon is not mistaken for a separator.
    m = line.match(/^(.{1,60}?)\s+(\d{1,2}:\d{2}(?::\d{2})?)$/);
    if (m && !m[1].includes(':')) { pending = { speaker: m[1].trim(), start: parseTimestamp(m[2]) }; continue; }
    // Name: text
    m = line.match(/^([^:]{1,60}):\s*(.+)$/);
    if (m && !/^\d+$/.test(m[1].trim())) { pushUtterance(out, m[1], m[2], null); pending = null; continue; }
    if (pending) { pushUtterance(out, pending.speaker, line, pending.start); continue; }
    // Continuation of the previous speaker, or unattributed text.
    const prev = out[out.length - 1];
    pushUtterance(out, prev ? prev.speaker : 'Unknown', line, null);
  }
  return out;
}

function parseTranscriptImport(input, filename) {
  if (!input || !String(input).trim()) return [];
  return isVtt(input, filename) ? parseVtt(input) : parsePlain(input);
}

module.exports = { parseTranscriptImport, parseVtt, parsePlain, isVtt, parseTimestamp };
