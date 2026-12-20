# Install My Facilitator in Microsoft Teams

Yes — this can be installed in Teams as a custom app. The package is
`teams-app/my-facilitator-teams-app.zip` (manifest + icons). It adds:

- A **personal app** ("My Facilitator") in your Teams app bar
- A **meeting side-panel tab** — in a meeting, Apps → My Facilitator → Save,
  and the live notes / agenda / chat room opens inside the meeting window

## Option A — Sideload it yourself (fastest, if allowed)

Works only if your tenant allows custom app upload:

1. Download `my-facilitator-teams-app.zip`
2. In Teams: **Apps → Manage your apps → Upload an app → Upload a custom app**
3. Pick the zip, then **Add**
4. In a scheduled meeting: **Apps** (top bar) → **My Facilitator** → **Save**

If "Upload a custom app" is missing or blocked, your company admin has
disabled sideloading — use Option B.

## Option B — Company install (Baylor Scott & White)

Healthcare tenants almost always require this path:

1. Send the zip + this repo link to IT / Teams admin
2. Admin uploads it to the **org app catalog** (Teams admin center →
   Teams apps → Manage apps → Upload) after their security review
3. Admin sets an app permission/setup policy so it appears for your team

Be upfront in the request: it is a personal Facilitator-style agent, the UI
runs on Vercel's free tier, it costs $0, no bot joins meetings and no paid
transcription service is used — capture is browser speech recognition or an
imported Teams transcript. That honesty is what gets it approved.

## What installing does / doesn't do yet

- ✅ Facilitator room inside Teams: live notes, agenda timers, @Facilitator
  chat, recap — 100% free, no paid services or API keys
- ✅ Live capture free: share the Teams tab with audio (Chrome/Edge) or use
  the microphone; or import the Teams transcript (.vtt) for real speaker
  names. Note: inside the Teams desktop app there is no tab to share, so
  live listening works best with the meeting open in a browser tab next to
  the side panel, and browser speech recognition may send audio to the
  browser vendor's speech service
- ⏳ @mention in the actual Teams meeting chat: needs an Azure Bot
  registration + admin consent; today's @Facilitator chat lives in the
  side panel

## Rebuild the package

Edit `teams-app/manifest.json` if the Vercel domain changes, then re-zip
`manifest.json`, `color.png`, `outline.png` at the zip root (no folder).
