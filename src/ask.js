'use strict';

// @Facilitator Q&A: answers questions from the meeting transcript so far.
//
// Offline extractive retrieval — no API keys needed. It reuses the notes
// engine for structured intents ("what did we decide", "action items",
// "summarize so far", "open questions") and falls back to keyword retrieval
// over transcript lines, always citing the speaker lines it used.
//
// Pluggable LLM later: replace answerQuestion()'s retrieval branch with an
// LLM call that receives the same { question, utterances } and must return
// the same { answer, citations, intent } shape. Keep citations mandatory —
// answers should never claim something nobody said.

const { parseTranscript, generateNotes } = require('./notes');

const STOPWORDS = new Set(('the a an and or of to in on for with is are was were be been ' +
  'what who whom when where why how which did do does done we you i he she they it this that ' +
  'about from at by as so far tell me please say said talk talked discuss discussed mention ' +
  'mentioned meeting facilitator').split(' '));

function stripMention(q) {
  return String(q || '').replace(/@facilitator\b/gi, '').replace(/\s+/g, ' ').trim();
}

function cite(u, idx) {
  return { speaker: u.speaker, text: u.text, line: idx + 1 };
}

function bulletList(items, fmt) {
  return items.map((it) => `- ${fmt(it)}`).join('\n');
}

function answerQuestion(question, transcript) {
  const q = stripMention(question);
  const utterances = parseTranscript(transcript);
  if (!q) return { answer: 'Ask me something about the meeting — e.g. "@Facilitator what did we decide?"', citations: [], intent: 'empty' };
  if (!utterances.length) {
    return { answer: "I don't have any transcript yet, so I can't answer from the meeting. Start the live transcript (or the simulation) and ask again.", citations: [], intent: 'no-context' };
  }

  const notes = generateNotes(utterances);
  const lower = q.toLowerCase();
  const lineOf = (s) => utterances.findIndex((u) => u.text.includes(s.text.replace(/[.!?]+$/, '')) || s.text.includes(u.text));

  // --- Structured intents -------------------------------------------------
  if (/\b(decide|decided|decision|decisions|agree|agreed)\b/.test(lower)) {
    if (!notes.decisions.length) return { answer: 'No decisions captured yet in this meeting.', citations: [], intent: 'decisions' };
    return {
      answer: `Decisions so far:\n${bulletList(notes.decisions, (d) => `${d.text} (${d.speaker})`)}`,
      citations: notes.decisions.map((d) => cite({ speaker: d.speaker, text: d.text }, Math.max(0, lineOf(d)))),
      intent: 'decisions',
    };
  }
  if (/\b(action|task|todo|to-do|follow[- ]?up|owner|assigned)\b/.test(lower)) {
    if (!notes.actionItems.length) return { answer: 'No action items captured yet. Try "@Facilitator create task ..." in chat to add one.', citations: [], intent: 'actions' };
    return {
      answer: `Action items so far:\n${bulletList(notes.actionItems, (a) => `${a.owner} — ${a.text}${a.due ? ` (due: ${a.due})` : ''}`)}`,
      citations: notes.actionItems.map((a) => cite({ speaker: a.speaker, text: a.text }, Math.max(0, lineOf(a)))),
      intent: 'actions',
    };
  }
  if (/\b(summar|recap|so far|catch me up|tldr|tl;dr)\b/.test(lower)) {
    const parts = [];
    if (notes.summary.length) parts.push(`Summary so far:\n${bulletList(notes.summary, (s) => s)}`);
    if (notes.decisions.length) parts.push(`Decisions: ${notes.decisions.length}. Action items: ${notes.actionItems.length}. Open questions: ${notes.openQuestions.length}.`);
    return {
      answer: parts.join('\n\n') || 'Not enough discussion yet to summarize.',
      citations: utterances.slice(0, 3).map((u, i) => cite(u, i)),
      intent: 'summary',
    };
  }
  if (/\b(open question|unanswered|pending question)\b/.test(lower)) {
    if (!notes.openQuestions.length) return { answer: 'No open questions captured yet.', citations: [], intent: 'questions' };
    return {
      answer: `Open questions:\n${bulletList(notes.openQuestions, (x) => `${x.text} (${x.speaker})`)}`,
      citations: notes.openQuestions.map((x) => cite({ speaker: x.speaker, text: x.text }, Math.max(0, lineOf(x)))),
      intent: 'questions',
    };
  }
  if (/\b(who (is|was) (here|in|attending)|attendees|participants)\b/.test(lower)) {
    return { answer: `Speakers so far: ${notes.attendees.join(', ') || 'none yet'}.`, citations: [], intent: 'attendees' };
  }

  // --- Keyword retrieval over transcript lines ----------------------------
  const terms = lower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
  const speakers = new Set(notes.attendees.map((s) => s.toLowerCase()));
  const scored = utterances.map((u, idx) => {
    const text = u.text.toLowerCase();
    let score = 0;
    for (const t of terms) {
      if (text.includes(t)) score += 2;
      if (speakers.has(t) && u.speaker.toLowerCase() === t) score += 3;
    }
    return { u, idx, score };
  }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);

  if (!scored.length) {
    return {
      answer: `I couldn't find anything about that in the meeting so far. Try asking about decisions, action items, or a specific topic or person.`,
      citations: [], intent: 'retrieval-miss',
    };
  }
  return {
    answer: `From the meeting:\n${bulletList(scored, (s) => `"${s.u.text}" — ${s.u.speaker}`)}`,
    citations: scored.map((s) => cite(s.u, s.idx)),
    intent: 'retrieval',
  };
}

module.exports = { answerQuestion, stripMention };
