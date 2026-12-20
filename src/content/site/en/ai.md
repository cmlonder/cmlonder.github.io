---
title: 'AI usage'
description: 'What the "ai-written" label means on this site and which content an agent writes.'
updated: 2026-12-05
---

Posts without a label are mine; the ones with the "ai-written" label are written by an agent. The agent writes two things: the Radar issues and the aviation book under Books.

## What I write

Most of my posts start with me telling the story or roughly scribbling it, and AI puts it together into writing; then I read it and fix it. This page was written the same way. Since the idea and what is told are mine, I don't put a label on these posts. I took where I draw the line from [Simon Willison's post](https://simonwillison.net/2026/Mar/1/ai-writing/).

The English versions of my pages are translated from Turkish by an agent, using a profile of how I write in English. I read them after they go live.

## What the agent writes

An agent writes the Radar issues every day. I decided the topic, where to pick the sources from and the format; the sentences are its own. I have two rules here:

- Every claim has a numbered source in the text, with the link at the end of the page. I leave the checking to the reader.
- I don't trust the agent when it says "I verified it". Once it guessed the address of a page it couldn't open, wrapped it in a Google search link and wrote "taken from the profile". I can't fix this with instructions; if the agent can't open a page, it can't. That is why there is no word like "verified" in the text, only the claim and its source, and the reader does the checking.

## Where the label shows

On a page the agent wrote, there is an **ai-written** mark with a dashed border next to the date. The same mark shows on list cards and in the menu, and clicking it brings you to this page.

<figure class="ai-ornek" data-kim="biz">
  <div class="ornek-kart ornek-biz" aria-hidden="true">
    <span class="ornek-baslik"></span>
    <span class="ornek-kunye">21 September 2026 <span aria-hidden="true">·</span> <span class="ornek-pill">ai-written</span></span>
  </div>
  <figcaption>On this site the mark is in the byline, next to the date.</figcaption>
</figure>

There is the same thing for machines: `<meta name="ai-disclosure" content="ai-generated">` on marked pages, an `AI: ai-generated` line in the Markdown mirror, and IPTC's [`trainedAlgorithmicMedia`](http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia) in RSS and JSON-LD.

Meta and YouTube chose the same path; instead of hiding the content, they label where it came from ([Meta](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/), [YouTube](https://blog.youtube/news-and-events/disclosing-ai-generated-content/)).

## If you see a mistake

If you see wrong information in an issue or in the book, [open an issue on GitHub](https://github.com/cmlonder/cmlonder.github.io/issues) or leave a comment under the post. Every mistake the agent misses is an example for me to fix the rules.
