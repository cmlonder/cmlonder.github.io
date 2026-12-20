---
title: "RIGGED"
summary: "A daily physics puzzle that runs inside a Reddit post, where the score depends on what the community predicts."
what: "One player builds a rig, the others guess whether it will work or not before it runs."
status: "shipped"
started: 2026-07-04
updated: 2026-07-19
stack: ["Devvit", "Phaser 4", "Matter.js", "TypeScript", "Hono", "Redis"]
url: "https://www.reddit.com/r/RiggerGame/comments/1uxg0xy/"
event:
  name: "Reddit — Games with a Hook"
  url: "https://devpost.com/software/rigged"
metrics:
  - label: "Physics pieces"
    value: "11"
  - label: "Days in rotation"
    value: "24"
  - label: "Levels cut for drift"
    value: "3"
order: 8
---

A daily physics puzzle I made for Reddit's "Games with a Hook" hackathon. The whole game runs inside a single Reddit post.

Every day a new scene comes with its obstacles and a target. The player builds a rig from 11 pieces, runs it and shares it, and the others see the rig frozen and guess whether it will work or fall apart. The simulation starts only after the guesses are in.

![RIGGED's home screen: the daily mission, streak, score and rank, Build a rig and Call it buttons, and below them practice, leaderboard, community and time machine](/projeler/rigged/01-ana.webp "The home screen that opens inside the Reddit post. The daily mission is at the top.") ![The rig building screen: knock down the target pin, ramps on the stage, a strip of pieces at the bottom with plank, spring, conveyor, weight and domino, simulate and submit buttons](/projeler/rigged/02-kur.webp "You build the rig and simulate it yourself first. If it works, you publish it.") ![The guessing screen: another player's frozen rig, the question whether it will reach the target, work and flop buttons](/projeler/rigged/03-tahmin.webp "Someone else's rig, frozen. Will it work or flop?")

The home screen has two big buttons. One is for building a rig, the other for guessing other people's rigs. While building, you pick pieces from the strip at the bottom and put them on the stage: a plank, a spring, a conveyor, a weight, a domino, a fan that blows a steady wind and a few others. Each piece opens a small card that explains what it does. To submit, the rig has to work in your own hands first. When you guess, you see who built the rig and which level it comes from, but you don't see it run. Streak, score and ranking sit at the top of the home screen. You can play the days you missed later from the time machine, and there is a separate practice mode to try things without worrying about the score.

What makes it more than a puzzle is the scoring. The builder gets points for solving the scene and also for how much they fooled the community. A rig that looks like it won't work but does brings the most points.

## The hard part: the same result for everyone

Scenes are not played back as recorded videos. A live simulation runs on the player's device, so the same rig has to give the same result in every browser and on every device. If it doesn't, the game has no point.

In a physics engine, two simulations that look the same can drift apart because of a small difference like the order in which objects were added to the scene. I didn't leave the simulation to the browser's frame loop and stepped it myself with fixed `1000 / 60` steps. A test tool running on the server also ran bot rigs in advance and checked that every level could really be solved.

That was not enough either. On three levels that needed very precise contact, a millimetre of drift could break a working rig. Instead of a game that sometimes gives inconsistent results, I chose to take those three levels out of the 24-day rotation.

## No free text

Players can share their own levels, but they can't type free text anywhere. Everything is picked from ready templates, the server simulates and checks every submission itself, and a level goes live only after its owner solves it. That way the moderation problem was solved before it appeared.

## What I learned

I designed the screens from the prototype's code and rules instead of looking at the running prototype, and I paid for it: CSS animations came out missing, some elements shifted, and the in-between screens that only appear while the game is running were skipped completely. Reading the code and watching the system run don't show the same thing. Now I put every screen next to the running prototype and check them side by side.
