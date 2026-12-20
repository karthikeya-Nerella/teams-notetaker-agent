'use strict';

// Sends a visible notetaker bot into a Microsoft Teams meeting via Recall.ai.
// Without RECALL_API_KEY this runs in demo mode and simulates the bot, so the
// full flow can be tested before signing up for anything.
// Docs: POST https://<region>.recall.ai/api/v1/bot/  (Authorization: Token <key>)

const REGION = process.env.RECALL_REGION || 'us-west-2'; // pay-as-you-go region
const API_KEY = process.env.RECALL_API_KEY || '';

function isLive() { return Boolean(API_KEY); }

async function createBot({ meetingUrl, botName = "Karthi's Notetaker", joinAt } = {}) {
  if (!meetingUrl) throw new Error('meetingUrl is required');
  if (!isLive()) {
    return {
      mode: 'demo',
      id: 'demo-' + Date.now().toString(36),
      bot_name: botName,
      meeting_url: meetingUrl,
      status: 'simulated — set RECALL_API_KEY to send a real bot',
      join_at: joinAt || null,
    };
  }
  const body = {
    meeting_url: meetingUrl,
    bot_name: botName,
    metadata: { source: 'teams-notetaker-agent', owner: 'karthi' },
    recording_config: {
      transcript: {
        provider: { recallai_streaming: {} },
        diarization: { use_separate_streams_when_available: true },
      },
    },
  };
  if (joinAt) body.join_at = joinAt; // schedule >=10 min ahead in production
  const res = await fetch(`https://${REGION}.recall.ai/api/v1/bot/`, {
    method: 'POST',
    headers: { Authorization: `Token ${API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Recall create bot failed (${res.status}): ${JSON.stringify(data).slice(0, 300)}`);
  return { mode: 'live', ...data };
}

async function getBot(botId) {
  if (!isLive()) return { mode: 'demo', id: botId, status: 'simulated' };
  const res = await fetch(`https://${REGION}.recall.ai/api/v1/bot/${botId}/`, {
    headers: { Authorization: `Token ${API_KEY}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Recall get bot failed (${res.status})`);
  return data;
}

// After the meeting, the transcript download URL lives under
// recordings[].media_shortcuts.transcript.data.download_url
function transcriptDownloadUrl(bot) {
  for (const rec of bot.recordings || []) {
    const url = rec.media_shortcuts && rec.media_shortcuts.transcript &&
      rec.media_shortcuts.transcript.data && rec.media_shortcuts.transcript.data.download_url;
    if (url) return url;
  }
  return null;
}

module.exports = { createBot, getBot, transcriptDownloadUrl, isLive, REGION };
