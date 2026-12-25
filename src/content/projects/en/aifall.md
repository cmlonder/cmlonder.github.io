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

![The Dawn Cart table: five animals sit side by side, Nurcan tells what they shout on the street, twelve cards are face down](/projeler/aifall/04-masa-en.webp "The cards are face down. You choose who answers the next question.") ![The decision screen: the light is on Ferda, the cards are open, the word Simit is picked and it asks if this is your answer](/projeler/aifall/05-karar-en.webp "You open the cards and decide. You can look again at what Ferda said.") ![The result screen: Ferda with hands up, labelled as the spy, three stars and the line that gave them away underlined](/projeler/aifall/06-sonuc-en.webp "At the end it shows which line gave them away.")

In Şafak Arabası, The Dawn Cart in English, there are five people at the table and the topic is food. At this table the twelve cards start face down. You have nine questions, you choose who answers each one, and once you open the cards you can't ask any more. Tap a person to read what they said before and put a question mark on them, and turn over the cards that don't fit. If you get stuck, Otto removes a few wrong cards, but it costs you a star. The demo above is a shortened version of this case.

Not every table has the same rule. The first ones are plain. Further along the road there are tables where the word is open from the start, where the cards start face down, or where half of the lines are lost in the noise.

## Every line rests on a fact

In the first versions an LLM wrote the lines and I accepted them as long as they sounded "believable". Then I noticed something: if the player can't tell whether a sentence is true or false, they don't deduce anything, they just trust the tone. When the spy said something wrong, there was no record to show it, and the game was solved only by gut feeling.

So I changed the rule. Every line has to be tied to a fact on one of the board cards, and a line that can't be tied doesn't get through the pipeline. The facts come from sources like Wikidata. The spy doesn't talk nonsense either; they only make believable mistakes using the cards on the table. In the demo above, Ferda saying "it gets boiled" is an example: that step belongs to the bagel, not simit. When the table ends you see which line gave the spy away and what the right fact was, so even if you lose you learn something.

## Who writes the cases

I don't write the cases by hand. There is a command line tool called `forge` and an agent skill: it picks the word and the board, writes the lines tied to facts and then runs them through a gate. The gate rejects a line that gives away the word on its own in an early round, because a case that tells the answer in the first round isn't fun to play. 172 cases are live now, each in Turkish and English.

Agents run most of the rest of the work too. There are agents in developer, content producer and product manager roles. They take work from a board, and three times a week one of them plays both apps live and gives notes. I am more on the deciding side: things like the store name, the age band and in-app purchases wait for me.

## A table every day

![Bilmino's home screen: rank, stars and the road of tables at the top, the first table First Watch in the middle](/projeler/aifall/07-ana-en.webp "The next table waits on the home screen.") ![Today's table: a staircase with the flags of rival clubs at the top, the table of the day and the days of the week below](/projeler/aifall/08-bugun-en.webp "At today's table you play against a rival club.")

The home screen opens the next table. Tables are lined up along a road, you collect stars as you solve them, and your rank goes up from trainee. In the Today tab there is a new table every day, and you face a rival club. If you find the word using fewer lines than they do, you climb a step on the staircase.

The third tab is the club. After a table where you find who doesn't know the word, that member brings something to the club's room, so a room that starts empty fills up. The card collection is there too.

## A separate game for kids

With the same engine I also made a kids mode. There is a detective dog, the concepts are concrete things like fruit, farm animals and city vehicles, and the path has sixteen stops. The music and typewriter sounds are not played from files. They are generated in code with Web Audio, so the app stays light.

## Where it is

The web version is open, you can play it. I am in the last stretch before App Store and Google Play. It will come out as two apps, one for the detective game and one for kids mode. Most of the work left before the stores is forms and decisions now; there isn't much left in the code.
