# Karthi's Teams Notetaker Agent

A personal AI agent that joins a Microsoft Teams meeting as a visible
participant ("Karthi's Notetaker"), records and transcribes it with speaker
names, and returns structured notes: summary, decisions, action items with
owners/due dates, and open questions.

Built because Teams Facilitator requires a Microsoft 365 Copilot premium
license that Karthi's company has not provided.

## Status: working prototype (demo mode)

- ✅ Web UI: paste a Teams link, name the bot, send it
- ✅ Notes engine: transcript → summary / decisions / actions / questions
  (offline, no API keys needed; tested)
- ✅ Recall.ai bot integration code (create bot, get bot, transcript URL)
- ⏳ Live bot joins: needs a free Recall.ai account + API key (first 5
  recording hours free, then ~$0.65/hr including transcription)
- ⏳ Webhook → auto-deliver notes by email/Teams after the meeting
- ⏳ Calendar auto-join (Outlook/Google), LLM-quality summaries

## Run it

```bash
npm test     # notes engine tests
npm run demo # sample transcript -> notes in terminal
npm start    # http://localhost:3000
```

## Go live (real bot in a real Teams meeting)

1. Create a free Recall.ai account (pay-as-you-go region: `us-west-2`).
2. Create an API key in the Recall dashboard. Never paste it in chat —
   store it in secure storage / environment only.
3. Run with the key:
   ```bash
   RECALL_API_KEY=... RECALL_REGION=us-west-2 npm start
   ```
4. Paste a Teams meeting link in the UI and send the bot. The host admits
   it from the lobby like any guest. Schedule with `join_at` at least
   10 minutes ahead for reliable joins in production.

## Rules before using it at work

- Only record meetings where recording is allowed and everyone can see the
  bot. Never covert recording.
- Company (healthcare) meetings: get manager/IT approval first. Meeting
  audio leaving the company tenant to an external service can violate
  policy and create PHI risk. Test on personal meetings first.
- If this ever becomes a product to sell: check STEM OPT self-employment
  limits with an immigration attorney/DSO before monetizing, and keep it
  fully separate from employer code, data, and time.

## Architecture

```
Teams link ─> POST /api/bots ─> Recall.ai bot joins meeting
                                      │ records + transcribes
        webhook /api/webhooks/recall <┘ (transcript.done)
                                      │
              notes engine ─> summary / decisions / actions / questions
                                      │
                        deliver: email / Teams chat / Notion (next)
```
