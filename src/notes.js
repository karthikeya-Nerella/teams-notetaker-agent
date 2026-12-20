'use strict';

// Turns a meeting transcript into structured notes: summary, decisions,
// action items (with owners), and open questions.
// Works offline with extractive rules so the prototype runs with no API keys.
// Swap generateNotes() for an LLM call later for higher-quality summaries.

function parseTranscript(input) {
  if (Array.isArray(input)) {
    // Utterance array format: [{ speaker, text }] or [{ participant: { name }, words: [{ text }] }]
    return input.map((u) => {
      const speaker = (u.participant && u.participant.name) || u.speaker || 'Unknown';
      const text = u.text || (u.words || []).map((w) => w.text).join(' ');
      return { speaker, text: String(text || '').trim() };
    }).filter((u) => u.text);
  }
  return String(input || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const clean = line.replace(/^\[?\d{1,2}:\d{2}(:\d{2})?\]?\s*/, '');
      const m = clean.match(/^([^:]{1,60}):\s*(.+)$/);
      return m ? { speaker: m[1].trim(), text: m[2].trim() } : { speaker: 'Unknown', text: clean };
    });
}

function sentencesOf(utterances) {
  const out = [];
  for (const u of utterances) {
    const parts = u.text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [u.text];
    for (const p of parts) {
      const text = p.trim();
      if (text.length > 12) out.push({ speaker: u.speaker, text });
    }
  }
  return out;
}

const DECISION_RE = /\b(decided|decision|agreed|we(?:'ll| will) go with|approved|final call|let'?s go with|confirmed that)\b/i;
const ACTION_RE = /\b(i(?:'ll| will)|action item|to-?do|please|follow up|assigned to|owner:)\b/i;
const DUE_RE = /\b(by|before|due)\s+((?:mon|tues|wednes|thurs|fri|satur|sun)day|tomorrow|next week|eod|end of (?:day|week)|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i;

function generateNotes(input, title = 'Meeting notes') {
  const utterances = parseTranscript(input);
  const sentences = sentencesOf(utterances);
  const attendees = [...new Set(utterances.map((u) => u.speaker).filter((s) => s !== 'Unknown'))];

  const decisions = [];
  const actionItems = [];
  const openQuestions = [];
  const seen = new Set();

  for (const s of sentences) {
    const key = s.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    if (s.text.endsWith('?')) { openQuestions.push(s); continue; }
    if (DECISION_RE.test(s.text)) decisions.push(s);
    else if (ACTION_RE.test(s.text)) {
      const due = s.text.match(DUE_RE);
      actionItems.push({ ...s, owner: s.speaker, due: due ? due[2] : null });
    }
  }

  const summaryPool = sentences.filter((s) => !s.text.endsWith('?') && s.text.length > 40);
  const summary = summaryPool.slice(0, 3).map((s) => s.text);

  const notes = { title, attendees, summary, decisions, actionItems, openQuestions, utteranceCount: utterances.length };
  notes.markdown = toMarkdown(notes);
  return notes;
}

function toMarkdown(n) {
  const lines = [`# ${n.title}`, ''];
  if (n.attendees.length) lines.push(`**Attendees:** ${n.attendees.join(', ')}`, '');
  lines.push('## Summary');
  lines.push(...(n.summary.length ? n.summary.map((s) => `- ${s}`) : ['- (no summary extracted)']), '');
  lines.push('## Decisions');
  lines.push(...(n.decisions.length ? n.decisions.map((d) => `- ${d.text} (${d.speaker})`) : ['- None recorded']), '');
  lines.push('## Action items');
  lines.push(...(n.actionItems.length
    ? n.actionItems.map((a) => `- [ ] **${a.owner}** — ${a.text}${a.due ? ` (due: ${a.due})` : ''}`)
    : ['- None recorded']), '');
  lines.push('## Open questions');
  lines.push(...(n.openQuestions.length ? n.openQuestions.map((q) => `- ${q.text} (${q.speaker})`) : ['- None']), '');
  return lines.join('\n');
}

module.exports = { parseTranscript, generateNotes };
