---
title: "RewindBPF"
summary: "Runs the agent on a disposable file system layer; when it is done you either throw the changes away or approve them."
what: "The agent works freely, and at the end you see what it changed as a diff and decide."
status: "shipped"
started: 2026-07-17
updated: 2026-07-22
stack: ["Go", "eBPF", "OverlayFS", "Landlock", "cgroup v2", "Codex"]
url: "https://rewind.cmlonder.com"
repo: "https://github.com/cmlonder/rewind-bpf"
event:
  name: "OpenAI Build Week"
  url: "https://devpost.com/software/rewindbpf"
metrics:
  - label: "Days"
    value: "6"
  - label: "Commits"
    value: "213"
  - label: "Fully enforced platforms"
    value: "1 / 3"
order: 7
---

A prototype I made for OpenAI Build Week in six days and 213 commits. It didn't become a product, but the idea stayed with me after that week.

## The problem

An agent that can write to the file system can delete a source folder without noticing, overwrite a config or read the `.env` file. The usual answer is a list of banned commands, but it is easy to get around that list, and copying the whole project before every run is expensive.

## The idea

RewindBPF puts the boundary somewhere else. The real workspace stays as an unchanged lower layer. The agent sees a normal folder, but every write and delete goes to a disposable upper layer. When the work is done, you either throw the upper layer away or run it through a conflict check and take it into the main folder. Reads are handled by a separate policy; instead of listing files like `.env` one by one, I block them by pattern.

It doesn't replace Git. Git protects the commit you make on purpose. Rewind protects the moment before anything is committed, including untracked files, binaries and temporary files.

![The RewindBPF site: the headline Let agents work, delete it, rewind it, and next to it an active run card, lower layer intact, a delete waiting in the upper layer](/projeler/rewindbpf/01-ana.webp "The project's site. The card on the right is the current state of a run.")

## What a run looks like

![The panel of a run: in the event timeline a denied read of .env, in the pending changes the src folder deleted and a new file, undo and approve buttons on the right](/projeler/rewindbpf/02-panel.webp "The agent ran rm -rf src and nothing happened to the real folder. The decision is still mine.")

For the demo I make the agent do something bad on purpose: it deletes the `src` folder and creates a file instead. The panel has three columns. On the left is the order of events: setup, the attempt to read `.env` and its denial, the shell starting, the exit. In the middle are the pending changes: `src/` deleted, `generated.txt` added, and `.env` marked as stopped by the read policy. Next to the lower layer it says "unchanged". On the right is the decision: undo or approve. If I want to approve, it first checks whether the target folder changed in the meantime, and if it did, the merge is refused.

Events are collected from the kernel with eBPF and each one gets a sequence number. Records are chained to each other with a hash, and the number of events dropped on the kernel side is also kept, so if the evidence is incomplete it doesn't hide that quietly. The agent's process starts inside a cgroup from the beginning, so limits on process count, memory and CPU can be set before the agent runs. If the main process dies or stops halfway, the run is not counted as healthy; the recovery command collects the leftover processes, deletes the temporary layer and doesn't touch the real folder. I can also export the diff without approving it, as JSON or as a Git patch.

## What it doesn't undo

It only undoes what happens inside the protected working folder. It doesn't undo database writes, cloud API calls, outgoing network requests or files outside the folder. If the agent sent a request out, deleting the upper layer doesn't bring that request back. Hackathon demos usually skip this part.

## Why "1 / 3 platforms"

The main platform is Linux. I use OverlayFS for copy on write, Landlock for read restrictions, eBPF for file system tracing and cgroup v2 for process isolation, and all the tests that need privileges run in an Ubuntu 24.04 virtual machine.

On macOS there is a path that works with APFS clones. The supervisor, the panel, the diff dump and undo work, but there is no kernel level enforcement. On Windows there is only a basic contract. That is why the metrics say 1 / 3 instead of "cross-platform".

## I built it with an agent

I built the project in Codex and used GPT for architecture and code review. I didn't write 172 Go files alone in six days, and hiding that in a project about agent safety would be strange.

What stayed with me from this project: when you put limits on an agent, before deciding which command to ban, look at where the things it writes end up. The rest follows from there.
