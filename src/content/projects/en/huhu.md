---
title: "Huhu"
summary: "A game of riddles, songs and first words for ages 2-6. It has 270 cards that look like cut paper, and no ads or subscription."
what: "The child listens to a riddle, taps the card for a new clue each time, and says the answer out loud at the end."
status: "building"
started: 2026-12-08
updated: 2026-12-24
stack: ["React Native", "Expo", "TypeScript", "Skia", "Reanimated"]
url: "https://huhu.kids/en/"
metrics:
  - label: "Cards, each with its own song"
    value: "270"
  - label: "Decks"
    value: "37"
  - label: "Languages"
    value: "22"
order: 0
---

Huhu is a riddle game I made for children between 2 and 6. The card comes closed, somebody is hiding behind the paper bushes, and the narrator reads a riddle. Every time the child taps the card there is a new clue, and some of the bushes go away. The card above is from the free Farm deck of the game, with the same riddles, voices and songs as in the app.

It is coming to the App Store and Google Play soon. Until then its website is [huhu.kids](https://huhu.kids/en/).

![A two minute film of Huhu: riddle cards, songs, mini games, the story, the bedtime scene and the parent area](/projeler/huhu/tanitim-en.mp4 "The whole game in two minutes. Watch it with the sound on, there are songs in it.")

## How a round works

Every card has three clues. The first two are riddles, and if the card has a sound, the third one is that sound, so the cow says moo. The face stays covered until the end. When the child knows it, they say the answer and press the "Got it" button, the cover goes away and the animal comes out of the card.

There is no microphone, and the app doesn't listen to the answer or mark it as right or wrong. The adult next to the child hears it, so it is a game to play together.

![Game screen: a goat is hiding behind the bushes, only its legs and tail are visible](/projeler/huhu/en-ipucu.webp "The legs and the tail are out. Who is it?") ![The cow card is open, with confetti around it](/projeler/huhu/en-bulundu.webp "The card opens when they know it.") ![Home screen: the Vehicles deck in the middle, six families above, album, play and other buttons below](/projeler/huhu/en-ana.webp "Decks slide with a finger and their names are read aloud.")

The 37 decks are in six families: animals, food, home, outside, the child's own world, and music and play. There are vehicles, feelings and space too. The child doesn't need to read, because everything is spoken, from the deck names to the riddles.

## Every card has a song

When a card is open, the note in its corner plays the song of that card, and the lyrics follow line by line. There are 270 cards, so there are 270 songs. A found card goes into the album with its song, and the child can open the album and listen again at any time.

After three cards a game called "Find it" opens. A sound comes from a closed card, and the child picks the right one from three cards. If the pick is wrong, the sound plays once more and that is all. There are also shadow matching, a jigsaw, a sliding puzzle, an odd one out game and a scene the child can build.

![Songs screen: the cow is on the stage with the lyrics below](/projeler/huhu/en-sarki.webp "The card dances while the song plays.") ![Find it: a closed card in the middle, puppy, sheep and cow cards below](/projeler/huhu/en-sesinden.webp "Whose sound is it? One of the three.") ![Story screen: the cow walks in a farm landscape made of paper](/projeler/huhu/en-masal.webp "A one minute story with the cards found that day.")

## The owl says the word in another language

The texts of the game are in 22 languages. There is also a second language. You choose it in the parent area, and when a card opens the owl comes out of the corner and says the word in that language too. The child plays in their own language and also hears the first words of a new one.

The voices are not at the same stage in every language. Narration and songs are complete in Turkish and English, and recordings for the other languages are being added one by one.

![Second language: the cow card is open and the owl says "Kuh!" from the corner](/projeler/huhu/en-ikinci-dil.webp "The card is in English, the owl speaks German.") ![Language screen: the owl asks which language to speak](/projeler/huhu/en-dil.webp "The owl asks for the language on the first start.")

## A game that ends by itself

The parent chooses how many cards can be played in a day, and can also set a bedtime. After that time the scene turns to night, the owl says good night and the game ends after one round. There are no notifications, no leaderboard and no streaks, so nothing calls the child back to the screen.

There is also a Little ones mode for the youngest. It has no riddles and no text. They tap anywhere on the screen, the card opens and says its name and its sound.

![Bedtime scene: the owl sleeps with a nightcap, the cow, the sheep and the duck found that day are below](/projeler/huhu/en-uyku.webp "The cards found that day sleep too.") ![Little ones mode: a puppy inside a frame with flowers](/projeler/huhu/en-minik.webp "Little ones mode. One tap opens the card.") ![Parent area: daily limit, stats, bedtime, decks, languages and safety](/projeler/huhu/en-ebeveyn.webp "The parent area is behind a lock.")

There are no ads, no accounts and no data collection. The progress stays only on the device, and after the sounds are downloaded once it doesn't need the internet. Farm and Fruits are free, which is 24 cards with all the features of the game. The other decks open with a one-time payment, there is no subscription.

## It has cartoons too

I also make short cartoons in the same paper world. The main character is a little elephant called Fimik. In the first episode Fimik thinks the moon has fallen into the water and tries to save it, but the hippo is having a bath at that moment. In the second one Fimik calls out to a mountain and gets upset, because the mountain repeats every word.

![Episode 1, The Moon Fell In: the little elephant by a pond at night, a hippo with a lily pad on its head in front](/projeler/huhu/youtube:Mfr0r-wfubM "Episode 1, The Moon Fell In") ![Episode 2, The Mountain Answered: the little elephant is thinking in front of the mountain](/projeler/huhu/youtube:uTcn2a2z2rA "Episode 2, The Mountain Answered")

New episodes are added to the [YouTube channel](https://www.youtube.com/@huhuoyun).

## How it is made

The app is written with React Native and Expo, so iOS and Android come from the same code. I produce the drawings, the narration and the songs with AI tools. The cards are made of layers: the sky, the far hills, the animal and the grass in front are separate pieces. When you tilt the phone or slide a finger, the card turns and you can see that depth.
