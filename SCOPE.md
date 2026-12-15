# Forkcast: scope

**One line:** Judges scan a QR code and ask for a feature. A coding agent builds each request live in its own sandbox. Minutes later they're using the feature they asked for.

**The goal is an app that is fun to watch, meaningful, and clean.** Everything below is judged against what the judges see and feel during the demo. If they won't see it, it doesn't get built.

---

## 1. What makes it meaningful
The story we're telling: *the gap between "I wish it did X" and "it does X" is now a few minutes, and anyone can close it.*

- Judges don't watch a demo, they **direct** one. Their idea, their name, their feature.
- Every request ships, and each one is visibly safe: it's isolated in a sandbox, scanned for security issues, and comes with a record of how it was built.
- The ending makes it concrete: **"This is the app you built."**

## 2. What makes it fun to watch
- **Participation**: the judges are the cast. Their names are on screen.
- **Race tension**: several agents work at once, each with a timer, and you can see who finishes first.
- **Personality**: each agent has a one-line live commentary that's human and a little funny ("Fighting with CSS. CSS is winning."). We never show raw logs.
- **Payoff moments**: a tile turning green, a judge's phone buzzing with "Your feature is live," and the final merge where the main app changes in front of everyone.

## 3. What makes it clean
Design principles:
1. **One idea per screen.** The big screen shows progress, the phone shows *your* request, and nothing more.
2. **Readable from the back of the room.** Large type, high contrast, dark theme for the projector, no text under ~20px on the big screen.
3. **Calm by default, loud only at payoff.** Motion is subtle while agents work. Celebration (color, confetti, sound) is saved for "ready" and "merged."
4. **One accent color.** It marks state changes. Everything else is neutral.
5. **No terminal aesthetics.** No log dumps, no JSON, no stack traces. Progress is shown as named stages plus one sentence.
6. **Nothing technical needs explaining.** If a judge has to ask what something means, cut it or rename it.

---

## 4. The screens

### A. Big screen (projector): "Mission Control"
```
┌──────────────────────────────────────────────────────────────────────┐
│  FORKCAST                                      ▣ QR   forkcast.live  │
│                                                                      │
│  ┌──────────────────────────┐   ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │                          │   │ Jugal    │ │ Muskan   │ │ Agam   │ │
│  │    THE LIVE GUESTBOOK    │   │ "Add     │ │ "Dark    │ │ "Make  │ │
│  │   (main branch, live)    │   │ emoji    │ │ mode"    │ │ it     │ │
│  │                          │   │ reacts"  │ │          │ │ snow"  │ │
│  │                          │   │ ●●●○ 1:12│ │ ●●●● ✓   │ │ tacos" │ │
│  │                          │   │ Wiring up│ │ Ready    │ │ ●○○○   │ │
│  │                          │   │ buttons… │ │ [preview]│ │ Thinking│ │
│  └──────────────────────────┘   └──────────┘ └──────────┘ └────────┘ │
│   Features shipped: 3        ·      Agents working: 4                │
└──────────────────────────────────────────────────────────────────────┘
```
- **Left (the hero):** the real, current app. It visibly changes when features merge.
- **Right:** one card per request. Each card shows the requester's name, the request in quotes, **4 stage dots** (Understanding → Building → Checking → Ready), a timer, and one live sentence.
- **Click a card** to expand it full screen with the live preview of that version of the app, plus two quiet badges: 🛡 *Security checked* and ⏪ *How it was built* (a short, readable summary of the agent's steps).
- **Empty state** before any requests: a big QR code and "Scan to tell the app what to do next."

### B. Judge's phone
Three states, one screen each:
1. **Ask**: name field (remembered), one big text box ("What should this app do next?"), and a single button. Example chips for anyone stuck: "Add emoji reactions", "Make it festive", "Show who's most active".
2. **Watching**: their request, the same 4 stage dots, and the live sentence. It feels like tracking a delivery.
3. **Live**: "Your feature is live." A button to open and try it on the phone, then a **vote** to merge it into the main app.

### C. The merge moment
Votes come in, the top features merge one by one, and the hero app on the big screen reloads with each one, with a brief highlight around what changed. Then the counter reads "Features shipped: N" and the closing line, *"This is the app you built."*

---

## 5. The base app (what's being changed)
**Decided: the Hackathon Guestbook** ([`forkcast-playground`](https://github.com/vitdetCpu/forkcast-playground), built by Vidit).
- Express `server.js` plus plain HTML/CSS/JS in `public/`. No build step, no framework. It runs with `node server.js` on `$PORT` (default 3000).
- Messages are stored in `messages.json`, which is gitignored and keeps the last 200.
- Its `CLAUDE.md` is the agent's rulebook: smallest change, under 10 edits, no new dependencies unless needed, no tests or docs, and don't touch `.git`/`.claude`/`.entire`. **The agent never commits or pushes; the orchestrator does.**

Why it works for the demo: everyone understands a guestbook instantly, and judges can **sign it first, then shape it**, so their names show up twice.

To make it look good on stage:
- **Seed messages.** Each sandbox starts with an empty `messages.json`, so a blank preview would look dead. Ship a seed (for example, `load()` falls back to a seed file) so every preview looks lived in.
- **Polish the starting look.** It's the hero of the big screen. Keep it plain enough that every change reads clearly, but make sure it's readable on a projector.
- **Steer requests toward visible changes**: reactions, themes, avatars, animations, counters. A backend-only change would leave its card looking like nothing happened.

## 6. The demo (~3 min)
| Time | Beat | What judges see |
|---|---|---|
| 0:00 | "You're the product team now." | Hero app plus a big QR code |
| 0:15 | Judges submit | Cards pop in with their names |
| 0:30–1:30 | Agents work | Stage dots advance, commentary lines change. We narrate the "why" over it. |
| 1:30 | First one ready | Card turns green, a judge's phone buzzes, they try it |
| 2:15 | Vote and merge | Hero app changes in front of them |
| 2:45 | Close | "Features shipped: N. This is the app you built." |

Backup: a pre-recorded full run, in case the network fails.

---

## 7. Under the hood (only what's needed to power the above)
- **Screens** (the Forkcast UI, separate from the guestbook): Vite + React. Big screen and phone are two routes. Updates are pushed live from the server.
- **Server**: a small Node service that queues requests, starts sandboxes, and turns agent activity into **stages and one-line commentary** (a fast LLM summarizes the activity every few seconds).
- **Each request (a "fork")**: a **Novita** sandbox, pre-loaded with `forkcast-playground` (with `npm i` done) → Claude Code builds the feature, following the repo's `CLAUDE.md` → a check that the app still runs (`node server.js` answers on `$PORT`) → **Snyk** security scan → the orchestrator commits to a `fork/<judge>-<slug>` branch (an **Entire** checkpoint records how it was built) → live preview link on `$PORT`.
- **Merge**: after the vote, an agent merges the winning branches into main, and the hero app reloads.
- **Guardrails** (invisible to judges): a filter that rejects harmful or off-topic requests, a 5-minute cap per agent, and a limit on how many run at once so the screen stays readable.

**Biggest unknown to verify first:** whether Novita sandboxes can serve a public preview URL that we can embed. Every preview depends on it.

## 8. Explicitly out of scope
Accounts and logins, settings, history pages, admin dashboards, raw logs, multi-room support, mobile-native apps, and anything judges won't see during those 3 minutes.

## 9. Build order (in priority order: stop anywhere and still have a demo)
0. ✅ Base app and agent rules (`forkcast-playground`).
1. One request end to end: phone → sandbox → agent → preview, shown on a single clean card.
2. Big-screen layout with the hero app, cards, stage dots, and QR code. Polish this early, because it's the whole first impression.
3. Several requests in parallel, plus live commentary.
4. Phone "watching" and "live" states.
5. Vote, merge, and the hero app updating.
6. Security and "how it was built" badges.
7. Celebration polish (sound, confetti) and the recorded backup.
