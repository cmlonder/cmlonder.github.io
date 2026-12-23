---
title: "quotaboard"
summary: "A board that runs on my own computer and shows the quota, spending and fallback plan of every AI tool I use on one page."
what: "At a glance I see which quota will run out and when it refills, and where the agents will move in the meantime."
status: "building"
started: 2026-11-01
updated: 2026-12-05
stack: ["Python", "HTML", "launchd", "MCP"]
metrics:
  - label: "Providers tracked"
    value: "7"
  - label: "External dependencies"
    value: "0"
  - label: "Commits"
    value: "36"
order: 6
---

At some point I was using Claude Code, Codex, Antigravity with two accounts, OpenRouter, NotebookLM, GitHub Copilot and Higgsfield at the same time. Each of their quotas fills in a different window: Claude every five hours, Antigravity both every five hours and weekly, Codex monthly, OpenRouter daily. I couldn't keep in my head which one would run out when, and every time I checked five different apps. quotaboard came out of answering that question on one page.

It isn't ready to open to everyone yet. The repo exists, but some parts are written with my machine's assumptions, and I don't want to share a link before someone else can install and use it. The screens here are from the live page on my computer.

## The first question is "what will run out"

![quotaboard's overview: five quotas will run out before they reset, the closest one is Claude's five-hour window, in one hour thirty-eight minutes](/projeler/quotaboard/01-genel.webp "When the page opens, first comes one sentence and a countdown.") ![Quota strips on a single time axis: Claude, two Antigravity accounts and Higgsfield, each showing when it runs out and when it refills](/projeler/quotaboard/02-kota.webp "The last hours of every quota and where it is heading at this pace, on the same axis.")

When the page opens I see a sentence, not a chart: how many quotas will run out before they reset, which one goes first, when it runs out and when it comes back. Below it there is a countdown. After that come the "fuel strips": one row for each window of each provider, all on the same time axis. Each row draws how much was spent in the last hours, where it is heading at this pace, the stretch where it will be empty and the moment it refills. The one that runs out first is at the top.

The pace is estimated from readings taken since the last reset, and the page labels it as an "estimate". I have one rule on the board: every number says where it came from. If Claude's percentage comes from Claude Code's own status line, it says so, and if it is estimating from spending before a reading arrives, it says that too. A provider isn't shown as connected just because it has a plugin; it shows up only if there is a quota that can really be read.

## Fallbacks

The real reason for all this is the agents. When I built this I had agents running on Multica in roles like developer, content producer and reviewer, and they worked at night too. So that work doesn't stop when one model's quota runs out, every agent has a fallback chain.

![The fallbacks screen: the Developer agent on its own model Claude, in its chain Codex and two Antigravity accounts in order, each with the percentage left](/projeler/quotaboard/03-yedek.webp "Every agent's chain and where it runs right now. The red row is a suggestion for an agent whose own quota will run out before it resets.")

The screen shows each agent's own model, its next fallbacks and how much room is left on each one. If Developer is on its own model but that quota will run out before it resets, the page says so in red and suggests the fallback with the most room. From here I can move the agent to a fallback or bring it back with one click, and I can edit the chain here too.

I decided this from the start: quotaboard doesn't move anyone anywhere on its own. Every action on the page asks for confirmation first, and the page never deletes data or spends money. Automatic switching is done by a separate watchdog script; the board shows its state and calls its commands. There is also a balancing job that runs every six hours. It reorders the chain so the fallback with the most room before its reset comes first, and leaves a fifteen-point margin so it doesn't keep flipping back and forth. It never adds a paid tier to the chain.

The demo above is a small copy of it. The starting values are from that night's reading; when you fast-forward the clock, Claude's window runs out, Developer moves to Codex, and when Claude refills it goes back to its own model.

## Where the money goes

![The spending screen: an hour-by-hour heat map of the last seven days, bars by day and type of work, model split day by day](/projeler/quotaboard/04-harcama.webp "In the last seven days, which hours burned the most, which work burned it and which model.")

The spending screen has three charts. The heat map at the top shows the last seven days hour by hour, so I can see when I work hard and when the agents burn quota at night. The bars in the middle split each day by type of work: Multica agents, long-running sessions, sessions I worked in interactively and scheduled jobs. The one at the bottom shows how much each model took day by day. There is also a per-session table that flags waste with simple rules; for example, if a single session did most of the day's spending on its own, it adds a note saying "start a new session".

If a quota will be left unused before it resets, a macOS notification comes too. For weekly and monthly windows, three days, one day, six hours and one hour before the reset, if at least twenty-five percent is still empty. It comes even when the page is closed.

## How it works

It is just a small server written with Python's standard library and a single HTML page. There is no build step, and it doesn't call any outside library or CDN. It listens only on `127.0.0.1` and doesn't ask for an account or API key of its own; it reads the command line tools and files that are already on the machine. It gets Codex's limits from Codex's own server without calling a model, Antigravity's from the `agy` tool for each account, and Copilot's through `gh`; the board never sees the token.

So agents can read the same information, there is a small MCP server next to it. The page is in Turkish and English, with light and dark themes, and keys `1` to `5` move between sections.

What I need to finish before opening it is the setup. Right now most of the config follows my own setup; someone else should be able to connect their own tools and see which ones can really be read. When that part is done I will make the repo public and put the link here.
