# Karthi's Meeting Facilitator Agent — 100% free

A Facilitator-style meeting agent for Microsoft Teams, built because Teams
Facilitator requires a Microsoft 365 Copilot premium license that Karthi's
company has not provided. Original code and branding — feature-equivalent,
not a Microsoft product and not affiliated with Microsoft.

**Cost: $0.** No paid services, no API keys, no bot joining the meeting.
Capture happens in your own browser or from a transcript you already have.

**Live:** https://teams-notetaker-agent-marvel-cf42.vercel.app (Vercel free tier)
**Repo:** https://github.com/karthikeya-Nerella/teams-notetaker-agent

## How capture works (all free)

1. **Listen free — Teams tab audio:** open the meeting in Chrome/Edge,
   click **🎧 Listen to Teams tab**, share the Teams tab/window and tick
   **“Share tab audio”**. The browser's built-in Web Speech API transcribes
   live into the notes. No bot appears in the meeting.
2. **Listen free — microphone:** **🎙 Microphone** transcribes your mic
   (your voice, or meeting audio played through speakers).
3. **Import transcript:** Teams already transcribes for free in many
   tenants — meeting chat → Recap → Transcript → Download (.vtt). Paste or
   upload the `.vtt`/`.txt` here and notes/agenda chat/recap fill in
   instantly, with real speaker names.
4. **Simulate / type lines** to try it with no meeting at all.

## Facilitator feature mapping

| Facilitator (Microsoft) | This agent | Status |
|---|---|---|
| Real-time AI notes everyone can see/edit | Live notes panel auto-updates per transcript line; every section is click-to-edit (edits pause auto-update for that section) | ✅ in web UI / Teams side panel |
| Decisions + open questions captured live | Captured the moment a line lands, with chat confirmations | ✅ |
| Agenda posted + tracked, per-topic countdown timers | Agenda panel: editable topics/minutes, start/pause, countdown, check-off, progress bar | ✅ |
| Midpoint + wrap-up time nudges | Banner + chat nudges at halfway, wrap-up, and time-up per topic | ✅ |
| @mention Q&A in meeting chat, answered from the meeting | `@Facilitator …` in the chat panel → `/api/ask`, extractive answers with speaker-line citations; commands: `add topic X 5 min`, `start timer`, `pause`, `next topic`, `create task …` | ✅ in web UI / side panel |
| Task/action tracking | Action items with owner + due date in live notes and recap; `create task` from chat | ✅ |
| End-of-meeting recap document | Recap card with agenda status, notes, decisions, tasks, questions, full transcript; download `.md` / copy | ✅ |
| Agent joins the meeting | Nothing joins — capture is your browser tab/mic or an imported transcript, so there is no bot to admit and nothing to pay for | ✅ by design |
| Notes/chat inside the Teams window | Installable Teams app package (`teams-app/`) adds a personal app + meeting side-panel tab | ✅ package ready — see INSTALL-TEAMS.md |

## Honest limits

- **No speaker diarization in browser capture:** live lines get one label
  (default “Meeting”, editable). Imported Teams transcripts keep real
  speaker names — import is the accurate path.
- **Chrome/Edge desktop is best** for live listening. Safari/iOS do not
  support browser speech recognition; tab-audio sharing also needs the
  “Share tab audio” tick. Some browsers transcribe the microphone input
  even during tab share — if lines don't appear, use speakers instead of
  headphones, the microphone option, or transcript import.
- **Browser speech is a vendor service:** Chrome/Edge recognition may send
  audio to the browser vendor's speech service. It is free, but it is not
  on-device. A fully local option later is Whisper running on your own
  machine — also free, just heavier to set up.
- **Answer quality:** Q&A and notes are offline/extractive (no API keys).
  `src/ask.js` is structured so a local/free LLM could replace the
  retrieval branch later while keeping mandatory citations.
- **Company meetings:** get manager/IT approval before capturing Baylor
  Scott & White Health meetings — recording/transcription policy and PHI
  risk apply even though nothing is paid and no bot joins. Only listen or
  record where allowed and participants know. Test on personal meetings.
- **Selling:** check STEM OPT self-employment limits before monetizing, and
  keep this fully separate from employer code, data, and time.

## Run it

```bash
npm test     # 14 tests: notes + @Facilitator Q&A + transcript import
npm run demo # sample transcript -> notes in terminal
npm start    # http://localhost:3000  (live meeting room UI)
```

Try it: **Simulate live meeting** → watch agenda timers, live notes and
chat captures → ask `@Facilitator what did we decide?` → **End meeting**
for the recap. Then try **Import transcript** with a real Teams `.vtt`.

## Deploy (Vercel free tier)

Static `index.html` + `config.html` + serverless `api/*.js` (`health`,
`notes`, `ask`, `import`). Deploy the repo root; no build step, no
dependencies, no environment variables. `public/index.html` is kept
identical to `index.html` for the local server — edit one, copy to the other.

## Architecture

```
Teams meeting (your browser tab / mic)
        │  free Web Speech API transcription
        ▼
live room UI: agenda+timers · live notes · @Facilitator chat ─> POST /api/ask
        ▲
Teams transcript (.vtt/.txt) ─> import parser ─> same notes pipeline
        │
        ▼
end meeting ─> recap .md (download / copy)
```
