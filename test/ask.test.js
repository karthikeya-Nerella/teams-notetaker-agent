'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { answerQuestion, stripMention } = require('../src/ask');

const transcript = [
  'Karthi: Thanks everyone, today we finalize the patient portal release plan.',
  'Priya: We decided to go with the phased rollout starting next Monday.',
  'Karthi: I will update the deployment checklist by Friday.',
  'Marcus: The load testing showed the API handles peak traffic fine.',
  'Priya: What about the rollback plan for the database migration?',
].join('\n');

test('strips the @Facilitator mention', () => {
  assert.strictEqual(stripMention('@Facilitator what did we decide?'), 'what did we decide?');
});

test('answers "what did we decide" with citations', () => {
  const r = answerQuestion('@Facilitator what did we decide?', transcript);
  assert.strictEqual(r.intent, 'decisions');
  assert.match(r.answer, /phased rollout/);
  assert.strictEqual(r.citations[0].speaker, 'Priya');
  assert.strictEqual(r.citations[0].line, 2);
});

test('answers action items with owner and due date', () => {
  const r = answerQuestion('what are the action items?', transcript);
  assert.strictEqual(r.intent, 'actions');
  assert.match(r.answer, /Karthi/);
  assert.match(r.answer, /Friday/);
});

test('summarizes so far', () => {
  const r = answerQuestion('@Facilitator summarize so far', transcript);
  assert.strictEqual(r.intent, 'summary');
  assert.match(r.answer, /Summary so far/);
});

test('retrieves lines by keyword with speaker citation', () => {
  const r = answerQuestion('what was said about load testing?', transcript);
  assert.strictEqual(r.intent, 'retrieval');
  assert.match(r.answer, /Marcus/);
  assert.match(r.answer, /peak traffic/);
});

test('admits when the meeting has not covered a topic', () => {
  const r = answerQuestion('what about the marketing budget?', transcript);
  assert.strictEqual(r.intent, 'retrieval-miss');
  assert.deepStrictEqual(r.citations, []);
});

test('handles empty transcript honestly', () => {
  const r = answerQuestion('@Facilitator what did we decide?', '');
  assert.strictEqual(r.intent, 'no-context');
});
