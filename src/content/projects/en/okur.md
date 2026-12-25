---
title: "OKUR"
summary: "An app that teaches the \"superhuman\" skills from TV shows, from memory palaces and mental math to remembering faces and breaking ciphers, in five minutes a day."
what: "You pick a field, every day you do a short lesson, a practice and a review, and you see your progress with your own measurement."
status: "building"
started: 2026-11-08
updated: 2026-12-25
stack: ["JavaScript", "PWA", "Cloudflare Workers", "D1", "Python"]
metrics:
  - label: "Skill fields"
    value: "23"
  - label: "Lessons"
    value: "1096"
  - label: "Prototypes"
    value: "26"
order: 2
---

The starting point for OKUR is Patrick Jane from The Mentalist. Most of what he does are things you can actually learn, like looking at a room and noticing what moved, or remembering a list in order. The app splits these skills into twenty-three fields and teaches each one as a five-minute lesson, a practice and a review every day.

## You see your own score first

There is no account or intro screen at the start, there is a small experiment. You memorise ten words the way you normally would, then another ten by placing them along a path inside your home. The two scores come up side by side. The demo above is the six-word version of it. The reason I put this first is simple: seeing that a memory palace works in your own result is more convincing than hearing it from me.

![OKUR's opening: first a small experiment, memorising ten words by rote and with a memory palace and comparing the two scores](/projeler/okur/01-deney.webp "The opening. It takes a minute or two and doesn't ask for an account.") ![Choosing a field: Memory, Detective, People, Math, Attention and Reading](/projeler/okur/02-alan.webp "After the experiment you pick which field you want to work on first.")

This approach spread through the whole app. Every field has a measurement, and after four weeks you compare it with your first day's score. Techniques with weak evidence are labelled as such, so you don't see a sentence like "scientifically proven", you see which source it is based on.

## Five minutes a day

![The home page of the Memory field: today's five minutes, a lesson and a practice, the four-week measurement and courses below](/projeler/okur/03-hafiza.webp "The field you picked becomes your home page. Today's five minutes is at the top.")

The field you pick becomes your home page, and you can switch to the others whenever you want. If you picked Memory, the palaces, pegs and card decks are there. "Today's five minutes" is always at the top; for example a lesson and a practice, building your first palace and memorising a list with it. Below that is your first measurement, and after four weeks you take the same measurement again and compare it with the first day. Courses are longer paths that teach a topic in order from start to finish. Your progress stays only on your device.

## What it doesn't teach

Persuasion, scams, cold reading and social engineering are in the app too, but always told from the side of recognising them and protecting yourself: what it looks like, why it works, what to do so you don't fall for it. There is no recipe to use on someone, no pickpocketing and no cheating technique. That is also why some of the skills closest to Patrick Jane, like sleight of hand, are left out for now.

## Twenty-six prototypes

I grew OKUR as single-file HTML prototypes. Each prototype was one round: it starts with a plan, agents write the content and screens, a separate review agent checks them, I look at it and we move to the next round. By the twenty-sixth prototype there was nothing left waiting on the roadmap. The parts that needed a server, payments or the camera were simulated in the prototype and labelled that way, so most of the move to real code was porting.

Now there is a web beta with real code, on Cloudflare Workers and D1. Agents still write the content: a writer agent writes a course, Codex reviews the diff, and for sensitive courses another agent checks the sources one by one. At most four courses come out a day.

## Where it is

The beta doesn't ask for an invite code, but I haven't announced its address yet and the name isn't final. OKUR is a working name; I am looking for a name with Turkish roots that also sticks in English. I will put the link here once the legal texts and the name are settled.
