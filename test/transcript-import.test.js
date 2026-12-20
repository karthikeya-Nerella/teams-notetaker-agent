'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { parseTranscriptImport } = require('../src/transcript-import');

const TEAMS_VTT = `WEBVTT

00:00:01.000 --> 00:00:04.000
<v Karthi>Thanks everyone, today we finalize the release plan.</v>

00:00:04.500 --> 00:00:07.000
<v Priya>We decided to go with the phased rollout</v>

00:00:07.000 --> 00:00:09.000
<v Priya>starting next Monday.</v>

00:00:10.000 --> 00:00:12.000
<v Marcus>Please review the API changes before Thursday.</v>
`;

test('parses Teams VTT with voice tags and merges fragmented cues', () => {
  const u = parseTranscriptImport(TEAMS_VTT, 'meeting.vtt');
  assert.strictEqual(u.length, 3);
  assert.deepStrictEqual(u[0], {
    speaker: 'Karthi',
    text: 'Thanks everyone, today we finalize the release plan.',
    start: 1,
  });
  assert.strictEqual(u[1].speaker, 'Priya');
  assert.strictEqual(u[1].text, 'We decided to go with the phased rollout starting next Monday.');
  assert.strictEqual(u[2].speaker, 'Marcus');
});

test('parses VTT cues without voice tags using Name: prefix', () => {
  const u = parseTranscriptImport('WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nKarthi: Hello team.\n');
  assert.deepStrictEqual(u, [{ speaker: 'Karthi', text: 'Hello team.', start: 1 }]);
});

test('parses plain Name: text lines', () => {
  const u = parseTranscriptImport('Karthi: We decided to ship Monday.\nPriya: I will update the checklist by Friday.');
  assert.strictEqual(u.length, 2);
  assert.strictEqual(u[1].speaker, 'Priya');
  assert.strictEqual(u[1].start, null);
});

test('parses timestamped plain lines and Teams header style', () => {
  const u = parseTranscriptImport('[00:01:23] Karthi: Hello.\nPriya 0:02\nWhat about load testing?');
  assert.strictEqual(u[0].speaker, 'Karthi');
  assert.strictEqual(u[0].start, 83);
  assert.strictEqual(u[1].speaker, 'Priya');
  assert.strictEqual(u[1].text, 'What about load testing?');
});

test('empty input returns no utterances', () => {
  assert.deepStrictEqual(parseTranscriptImport(''), []);
  assert.deepStrictEqual(parseTranscriptImport('   \n '), []);
});
