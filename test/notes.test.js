'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { generateNotes, parseTranscript } = require('../src/notes');

const sample = [
  'Karthi: We decided to go with the phased rollout starting next Monday.',
  'Priya: I will update the deployment checklist by Friday.',
  'Marcus: What about the load testing results?',
].join('\n');

test('extracts decisions, actions with owner/due, and questions', () => {
  const n = generateNotes(sample, 'Sync');
  assert.deepStrictEqual(n.attendees, ['Karthi', 'Priya', 'Marcus']);
  assert.strictEqual(n.decisions.length, 1);
  assert.strictEqual(n.actionItems.length, 1);
  assert.strictEqual(n.actionItems[0].owner, 'Priya');
  assert.strictEqual(n.actionItems[0].due, 'Friday');
  assert.strictEqual(n.openQuestions.length, 1);
  assert.match(n.markdown, /## Action items/);
});

test('parses Recall.ai utterance arrays', () => {
  const u = parseTranscript([{ participant: { name: 'Karthi' }, words: [{ text: 'Hello' }, { text: 'team' }] }]);
  assert.deepStrictEqual(u, [{ speaker: 'Karthi', text: 'Hello team' }]);
});
