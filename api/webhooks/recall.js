'use strict';
// Recall.ai webhook receiver. Production TODO: verify the Svix signature,
// then on transcript.done fetch the transcript, generate notes, and deliver.
module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  console.log('Recall webhook:', JSON.stringify(req.body || {}).slice(0, 500));
  return res.status(200).json({ received: true });
};
