# Karthi's Meeting Facilitator Agent

A Facilitator-style meeting agent for Microsoft Teams, built because Teams
Facilitator requires a Microsoft 365 Copilot premium license that Karthi's
company has not provided. Original code and branding — feature-equivalent,
not a Microsoft product and not affiliated with Microsoft.

**Live:** https://teams-notetaker-agent-marvel-cf42.vercel.app (demo mode)
**Repo:** https://github.com/karthikeya-Nerella/teams-notetaker-agent

## Facilitator feature mapping

| Facilitator (Microsoft) | This agent | Status |
|---|---|---|
| Real-time AI notes everyone can see/edit | Live notes panel auto-updates per transcript line; every section is click-to-edit (edits pause auto-update for that section) | ✅ in web UI |
| Decisions + open questions captured live | Captured the moment a line lands, with chat confirmations | ✅ |
| Agenda posted + tracked, per-topic countdown timers | Agenda panel: editable topics/minutes, start/pause, countdown, check-off, progress bar | ✅ |
| Midpoint + wrap-up time nudges | Banner + chat nudges at halfway, wrap-up, and time-up per topic | ✅ |
| @mention Q&A in meeting chat, answered from the meeting | `@Facilitator …` in the chat panel → `/api/ask`, extractive answers with speaker-line citations; commands: `add topic X 5 min`, `start timer`, `pause`, `next topic`, `create task …` | ✅ in web UI |
| Task/action tracking | Action items with owner + due date in live notes and recap; `create task` from chat | ✅ |
| End-of-meeting recap document | Recap card with agenda status, notes, decisions, tasks, questions, full transcript; download `.md` / copy | ✅ |
| Bot joins the Teams meeting | Recall.ai bot ("Karthi's Notetaker") via `/api/bots` | ⏳ demo until Recall API key added |
| Notes/chat inside the Teams window (Notes tab, meeting chat) | Needs a Teams app + tenant admin consent | ❌ gap — see below |

## Honest gaps

- **In-Teams surface:** the live room currently lives in this web app, not
  inside the Teams meeting window. Embedding in Teams chat / a Notes tab
  requires building a Teams app and getting tenant-admin approval.
- **Live transcript streaming:** today the transcript is simulated or typed.
  Next step is wiring Recall.ai real-time transcript webhooks
  (`api/webhooks/recall.js`) so real meeting lines stream into the notes.
- **Answer quality:** Q&A and notes are offline/extractive (no API keys).
  `src/ask.js` is structured so an LLM can replace the retrieval branch
  later while keeping mandatory citations.
- **Company meetings:** get manager/IT approval before using any external
  bot in Baylor Scott & White Health meetings — meeting audio leaving the
  company tenant can violate policy and create PHI risk. Test on personal
  meetings first. Only record where recording is allowed and visible.
- **Selling:** check STEM OPT self-employment limits before monetizing, and
  keep this fully separate from employer code, data, and time.

## Run it

```bash
npm test     # 9 tests: notes engine + @Facilitator Q&A
npm run demo # sample transcript -> notes in terminal
npm start    # http://localhost:3000  (live meeting room UI)
```

Try it: **Simulate live meeting** → watch agenda timers, live notes and
chat captures → ask `@Facilitator what did we decide?` → **End meeting**
for the recap.

## Deploy (Vercel)

Static `index.html` + serverless `api/*.js` (`health`, `bots`, `notes`,
`ask`, `webhooks/recall`). Deploy the repo root; no build step, no
dependencies. `public/index.html` is kept identical to `index.html` for
the local server — edit one, copy to the other.

## Go live (real bot in a real Teams meeting)

1. Create a free Recall.ai account (pay-as-you-go region: `us-west-2`;
   first 5 recording hours free, then ~$0.65/hr incl. transcription).
2. Create an API key. Never paste it in chat or commit it — set it as an
   environment variable only (`RECALL_API_KEY`, optional `RECALL_REGION`)
   locally and in Vercel project settings.
3. Paste a Teams meeting link in the UI and send the bot; the host admits
   it from the lobby like any guest. Schedule with `join_at` ≥10 minutes
   ahead for reliable joins in production.

## Architecture

```
Teams link ─> POST /api/bots ─> Recall.ai bot joins meeting
                                      │ records + transcribes
        webhook /api/webhooks/recall <┘ (transcript streaming: next)
                                      │
   live room UI: agenda+timers · live notes · chat ─> POST /api/ask
                                      │
              end meeting ─> recap .md (download / copy)
```
