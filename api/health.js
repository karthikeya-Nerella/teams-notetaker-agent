'use strict';
const recall = require('../src/recall');
module.exports = (req, res) => {
  res.status(200).json({ ok: true, mode: recall.isLive() ? 'live' : 'demo', region: recall.REGION });
};
