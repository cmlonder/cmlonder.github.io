---
title: "Harita"
summary: "A map game I made from the one we played on paper as kids, drawing lines and flipping a coin, so it can be played on a phone with friends or against the computer."
what: "You draw an arc from your border into a rival's land and a coin is flipped; heads, the land you drew is yours, tails, you lose its mirror image from your own land."
status: "building"
started: 2026-10-29
stack: ["React 19", "TypeScript", "Vite", "Cloudflare Workers", "Durable Objects"]
url: "https://harita.cemalonder1.workers.dev"
metrics:
  - label: "Players"
    value: "2–4"
  - label: "Moves per player"
    value: "10"
  - label: "Chance of heads"
    value: "35–65%"
order: 5
---

There was a game we played as kids. We drew a random map on a sheet of paper, everyone took a country, and then we played in turns. Say it is my turn: I draw a line from my border into a neighbour's land, as much land as I want. Then I flip a coin. If it is heads, the land I drew becomes mine. If it is tails, an area exactly the mirror image of what I drew goes from me to the country I attacked, so that country actually grows towards me.

Harita makes this playable on a phone. I made it for fun; I wanted something we could open with friends and finish in five or ten minutes. You open it from a link and play right away, no account needed.

## A squared notebook

![Harita's opening screen: squared notebook paper, a hand-drawn map, options for World, Story, Classic and Play with a friend](/projeler/harita/01-ana.webp "The opening screen. The look is a squared school notebook, a blue ballpoint and coloured pencils.") ![The start of a game in Classic mode: Pergel, Cetvel and You, each with 16.7 percent, mountains and a river between them](/projeler/harita/03-masa.webp "The first move of a game against the computer in Classic mode.")

The agents drew a few different directions for the look and I picked the squared school notebook: squared paper, a blue ballpoint pen, countries shaded with coloured pencils and a slightly shaky hand-drawn line. The computer opponents are named after things in a pencil case, like Pergel (compass) and Cetvel (ruler).

## The rule is one sentence, the rest is balance

![The second step of the how to play screen: heads wins the drawn land, tails gives the shape's twin on your side to the neighbour](/projeler/harita/02-kural.webp "The whole game is in these two boxes.") ![A preview while drawing: 60 percent chance of heads, heads wins 1.6 percent land, tails loses 1.5 percent](/projeler/harita/04-cizim.webp "Before you lift your finger, you see what you will win and lose.")

The rule is the same as on paper, but on the phone the area you will win and lose is painted while you draw, with its percentage. The mirror of the same shape shows as a dashed line. In the first version the coin was a flat fifty percent. Now the chance depends on the size of the drawing: on a small drawing the chance of heads is sixty-five percent, on the biggest one thirty-five. A small drawing is careful, a big one needs courage.

To find the balance I had agents play the game. One played full games on the live server at phone size, tapping with a finger, and recorded how many options it had on every move and who was pulling ahead. A simulation was also written that played twenty-four games of every rule variant with the game's own code. One of the findings was that fourteen percent of the moves had no risk at all: if your mirror fell outside the map or onto a third country, you lost nothing even on tails. A player starting at the edge was using this. The rule changed after that: your mirror has to stay in your own land. The things I got stuck on while playing went into the same list: small broken pieces left in the middle, not being able to tell my own country on the map, everyone starting next to each other, and the game getting flat after a while.

## The world and the terrain

![World mode: a real world map, Turkey selected, the rivals Iraq, Syria and Greece, choosing how many countries play](/projeler/harita/05-dunya.webp "In World mode you pick a real country and play against its neighbours.")

The first version was a game for two to four people on a generated map. Then the map grew and terrain came. A line going into mountains loses fifteen points of chance, attacking the biggest country adds ten, and the chance never goes below ten percent or above ninety. The part that spills into the sea is cut, and you can't cross a river. On your turn, instead of attacking, you can build a wall on your border; if a rival's line cuts the wall it counts as a catapult and their chance drops by twenty points. Every player has two "double or nothing" and two "flip again" turns. In every round the player with the smallest land plays first, so whoever is behind gets a little breathing room.

In World mode you pick a country from the real world map and your rivals are its neighbours. The countries you picked play their moves live on the map, and all the other countries play quickly at the end of the round. There is also a story mode that moves chapter by chapter.

## How it was made

This game was also an experiment for me. I explained the idea to the agents in my own words and asked them to run the rest: list the features, bring different designs, and I would judge and decide like a holding company owner. Every decision came to me as a short form with a few options: the starting map, the shape of a move, the coin rule, how many moves until the end. I picked, they built.

The first playable version came out in a single day. You joined a room with a link, a player who dropped out came back with the same link, every move had twenty seconds and the move was lost when time ran out. The room lives on the server as a Cloudflare Durable Object, and the rules are in code shared by the client and the server, so the numbers you see in the preview are the same as what the server calculates. Everything runs on the free plan; keeping the fixed monthly cost at zero was one of the conditions I set from the start.

The demo above is a small copy of the core move, played against one rival with five moves each. You can open the real game from the link.
