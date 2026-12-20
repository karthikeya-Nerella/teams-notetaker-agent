'use strict';
const { generateNotes } = require('./notes');

const sample = `
Karthi: Thanks everyone, today we need to finalize the release plan for the patient portal update.
Priya: We decided to go with the phased rollout starting next Monday.
Karthi: I will update the deployment checklist by Friday.
Marcus: Please review the API changes before Thursday.
Priya: What about the load testing results from last week?
Karthi: We agreed that the rollback plan is approved.
Marcus: I will schedule the stakeholder demo by tomorrow.
`.trim();

console.log(generateNotes(sample, 'Patient Portal Release Sync').markdown);
