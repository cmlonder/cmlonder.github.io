---
title: "NotebookLM Chunker"
summary: "An open source tool that splits a long PDF at its headings, uploads the parts to NotebookLM as separate sources and then queues a report, slides, a quiz or an audio overview for each part."
what: "I give it a four-hundred-page book and get a notebook split into sources heading by heading, with separate outputs for every chapter."
status: "live"
started: 2026-03-07
updated: 2026-11-15
stack: ["Python", "PyMuPDF", "notebooklm-py", "Playwright", "Electron"]
url: "https://github.com/cmlonder/notebooklm-chunker/releases"
repo: "https://github.com/cmlonder/notebooklm-chunker"
metrics:
  - label: "Studio types"
    value: "9"
  - label: "Latest release"
    value: "0.7"
  - label: "Commits"
    value: "81"
order: 4
---

When you give NotebookLM a long book as a single file, it answers questions, but the outputs get scattered. Ask for a slide deck from a four-hundred-page book and it squeezes the whole book into one deck; no chapter gets its own deck. I wanted to study the book chapter by chapter, with each chapter's own report, its own quiz and its own audio overview. Doing that by hand, splitting the PDF, uploading the parts one by one and asking Studio for each of them separately, was endless work even for a single book. Chunker does the whole thing from start to finish.

It is open source, under the MIT license. The desktop app for macOS, Windows and Linux is in the releases on GitHub, and the command line version is on PyPI. I use it actively on my own computer too.

## Split at the headings

![Chunker's structure screen: a 417-page document, at least 2.5 and at most 4 pages per part, an estimated 128 parts, pages to skip at the start and the end](/projeler/notebooklm-chunker/01-parca.webp "Part size is set with a page range, and the cut point is picked from the headings.")

The core of the work is the splitting rule. If you cut by page count, a chapter ends up in the middle of two parts and both parts tell half a topic. Chunker takes a minimum and maximum page count per part, then picks where to cut from the heading boundaries that fall in that range. If the PDF has a table of contents, it reads the heading levels from there, and if there is a chapter start in the range it prefers it over a sub-heading. It cleans out header lines repeated at the top of every page, and I can skip the preface, the contents and the index at the start and the end.

The demo above is a simplified version of this rule. When you change the limits, the parts are cut again; if no heading fits in the range, the part is cut at a page and turns red.

## Look before uploading

![The sources screen: the list of parts on the left as drafts, the Markdown text of the selected part on the right, ready to edit](/projeler/notebooklm-chunker/02-kaynak.webp "Every part can be read before it is uploaded, and its title and text can be fixed.")

The split parts first sit in a catalogue as Markdown. I can search them, open and read them, and fix a title or the text. Seeing a badly cut part here is much easier than uploading it to NotebookLM and deleting it from there later. I can also keep more than one split version of a PDF, each with its own upload and Studio state.

The upload tracks every part separately. If the internet drops or the process stops halfway, it doesn't start over, it continues from where it left off. The splitting and editing part works offline too.

## Studio jobs get queued

![The NotebookLM screen: 170 synced sources in the Legacy Airline Domain notebook, report and slide deck options in the Studio builder on the right](/projeler/notebooklm-chunker/03-studio.webp "I select the sources and pick which Studio output to produce for each of them.")

When the notebook is full, I select the sources and pick what I want from Studio. All nine types are there: report, slide deck, quiz, flashcards, audio overview, video, infographic, mind map and data table. I can ask for one output for all the selected sources together, or one for each source. Each type's language, format and how many run at the same time come from the settings, and I keep the prompts I use often in a library.

![The queue screen: 332 jobs, 170 slide decks, 70 quizzes and 92 flashcard sets, a quota full error on the first slide job and a retry button](/projeler/notebooklm-chunker/04-kuyruk.webp "When the quota is full, that type waits and the others keep going.")

The notebook on the screen is the one I use for studying the airline domain: 170 sources, with a slide deck, a quiz and flashcards for each, 332 jobs in total in the queue. With that many jobs you always hit NotebookLM's quota. That is why the queue works by type; when the slide quota is full, only the slide jobs wait and retry on their own, while quizzes and cards keep flowing. Jobs that leave the queue keep being processed on the NotebookLM side, and I can open and check the finished ones inside the app.

## Command line and accounts

The same engine is on the command line as `nblm`. `nblm run` runs a workflow file from the start, `nblm resume` continues one that stopped halfway, and `nblm studios` adds new Studio outputs later to a notebook that was already uploaded. It can work with more than one Google account, and every command takes the profile it should run with.

NotebookLM has no official API, so Chunker sits on top of the open source `notebooklm-py` library and signs in from a browser window. Since version 0.7 the desktop app carries its own engine inside, so downloading and opening it is enough, without installing Python, pip or Playwright. The app isn't signed, so on macOS you have to allow it once in Privacy & Security on the first launch.
