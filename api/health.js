'use strict';
// 100% free: no paid services, no API keys, nothing to configure.
module.exports = (req, res) => {
  res.status(200).json({ ok: true, mode: 'free' });
};
