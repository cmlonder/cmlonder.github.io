---
title: "Bilmino"
summary: "A mobile game where I turned Spyfall into a single-player detective game: you try to find the spy and the secret word from what the people at the table say."
what: "You read the transcript of five people talking among themselves, catch the one who doesn't know the word and say what the word is."
status: "building"
started: 2026-07-12
updated: 2026-12-25
stack: ["React 19", "TypeScript", "Vite", "Capacitor", "Web Audio", "Cloudflare Workers"]
url: "https://aifall.cemalonder1.workers.dev"
metrics:
  - label: "Cases live"
    value: "172"
  - label: "Commits"
    value: "1334"
  - label: "Stops in kids mode"
    value: "16"
order: 1
---

In Spyfall everyone at the table knows a secret location except one person, and you try to catch that person from the way they talk. I wanted to turn this into something you play alone, whenever you want. It was called aifall at first, now it is Bilmino. In Bilmino you are not at the table. The conversation has already happened and its transcript is in front of you.

In every case five people ask each other questions about a secret word. One of them doesn't know the word but talks as if they do. There are twelve cards on the board and the word is one of them. You read the lines one by one, mark the suspects, eliminate cards, and at the end you name the spy and the word. It is over in three rounds, so it fits into a coffee break.

![The case file for Şafak Arabası: five animal suspects, a traditional food to find, who the five people at the table are and 12 cards on the board](/projeler/aifall/02-dosya.webp "When the file opens it says who sits at the table and what you are looking for.") ![The table screen: Nurcan asks Kerem who does this job now, Kerem says the municipality does it too](/projeler/aifall/03-masa.webp "Lines come one by one. At the bottom: board, suspects, hint and the decision button.")

In the file you first meet the people at the table. In Şafak Arabası there is the owner of a breakfast café, the municipality's food inspector, a street vendor with a tray, a tea garden waiter and a neighbourhood baker, and you are looking for a traditional food. At the table the conversation flows line by line. Tap a person to mark them suspicious or clean, and eliminate the cards on the board one by one. If you get stuck you have three hints, but each one costs points. The demo above is a shortened version of this case.

## Every line rests on a fact

In the first versions an LLM wrote the lines and I accepted them as long as they sounded "believable". Then I noticed something: if the player can't tell whether a sentence is true or false, they don't deduce anything, they just trust the tone. When the spy said something wrong, there was no record to show it, and the game was solved only by gut feeling.

So I changed the rule. Every line has to be tied to a fact on one of the board cards, and a line that can't be tied doesn't get through the pipeline. The facts come from sources like Wikidata. The spy doesn't talk nonsense either; they only make believable mistakes using the cards on the table. In the demo above, Ferda saying "it gets boiled" is an example: that step belongs to the bagel, not simit. When the game ends you can see what every sentence was based on, so even if you lose you learn something.

## Who writes the cases

I don't write the cases by hand. There is a command line tool called `forge` and an agent skill: it picks the word and the board, writes the lines tied to facts and then runs them through a gate. The gate rejects a line that gives away the word on its own in an early round, because a case that tells the answer in the first round isn't fun to play. 172 cases are live now, each in Turkish and English.

Agents run most of the rest of the work too. There are agents in developer, content producer and product manager roles. They take work from a board, and three times a week one of them plays both apps live and gives notes. I am more on the deciding side: things like the store name, the age band and in-app purchases wait for me.

## A case every day

![aifall's home screen: the tutorial file, the Journey card, the daily case that is the same for everyone and the card collection](/projeler/aifall/01-ana.webp "The home screen. Journey is single-player progress, the daily case is the same for everyone.")

The home screen has three paths. On the first launch a tutorial file sits you at the table and shows step by step how a spy is caught. Journey is a single-player path that moves stop by stop, and every stop is a case. There is also the daily case: everyone plays the same case that day, and playing every day keeps a streak. The cards of the cases you solve pile up in a collection, and your rank goes up from intern.

## A separate game for kids

With the same engine I also made a kids mode. There is a detective dog, the concepts are concrete things like fruit, farm animals and city vehicles, and the path has sixteen stops. The music and typewriter sounds are not played from files. They are generated in code with Web Audio, so the app stays light.

## Where it is

The web version is open, you can play it. I am in the last stretch before App Store and Google Play. It will come out as two apps, one for the detective game and one for kids mode. Most of the work left before the stores is forms and decisions now; there isn't much left in the code.
