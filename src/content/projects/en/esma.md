---
title: "Esma"
summary: "A mobile app that brings the ninety-nine names of Allah, the Quran, prayer times, duas and dhikr together, with no ads and no need for internet."
what: "You learn the name of the day, listen to the Quran while following it word by word, and see prayer times and the qibla without internet."
status: "live"
started: 2026-08-05
updated: 2026-10-18
stack: ["React Native", "Expo", "TypeScript", "Zustand", "MMKV", "WidgetKit"]
url: "https://play.google.com/store/apps/details?id=com.cmlonder.esma"
metrics:
  - label: "Names, with audio"
    value: "99"
  - label: "Surahs, offline"
    value: "114"
  - label: "Rating on Play"
    value: "5.0"
order: 3
---

Esma is an app I started to learn the ninety-nine names of Allah, and it later grew with the Quran, prayer times, duas and dhikr. It is live on iOS and Android.

I had two rules from the start. First, no ads; no in-app purchases or subscriptions either, and there won't be any later. A banner appearing on the screen during dhikr always felt wrong to me. Second, no internet needed. All 114 surahs, the translations and the prayer time table are on the device, so it opens on a plane or somewhere with no signal. I don't ask for an account and the data stays on the device.

![Esma's name of the day card: El-Cebbâr, flip for the meaning, the dua of the day below](/projeler/esma/01-isim.webp "A name every morning. Flip the card and the meaning comes up.") ![Prayer times for Istanbul on the home screen and the time left until the evening prayer](/projeler/esma/02-vakit.webp "Times come from the table on the device, without internet.")

## No approximate values

The easiest mistake in this kind of app is to calculate the time "roughly" and show it. In Esma the rule works the other way: a feature doesn't go live until the right data source is connected; it waits. Prayer times come from Diyanet's table, and the explanations of the names show their source. Content updates also go out first through a separate channel to test devices, and only later to the app in the store.

## What is in it

Each name has its Arabic writing, transliteration, meaning, explanation and audio. Every morning one name comes as the "name of the day", and when you flip the card the meaning appears. The demo above is a small copy of that card and the tally counter, and the names and meanings come from the app's own data. In the Quran reader, the word being recited lights up while you listen, and tajweed is shown in colour.

![The Quran reader: Al-Fatiha, the Arabic, the transliteration and the translation, a listen to the surah bar below](/projeler/esma/03-kuran.webp "While you listen the recited word is followed, with the translation and transliteration below.")

Next to these there is a qibla compass, a Ramadan timetable, a log for missed prayers, a memorisation mode, spaced repetition and home screen widgets on both platforms.

## On the home screen

![The Esma widget on an Android home screen: Istanbul Arnavutköy, 2 hours 16 minutes to the evening prayer, all of the day's prayer times](/projeler/esma/04-widget.webp "The Android widget. The next prayer time and the time left, without opening the app.")

You don't even need to open the app to check the time. The widget on the home screen shows the next prayer time, the time left until it and all of the day's times, with the Hijri date in the corner. It works with WidgetKit on iOS and with a separately written widget on Android. If no city is chosen the widget doesn't stay empty, it asks you to pick a city.

Inside the app there are shortcuts I can arrange the way I want, several profiles, themes and a choice of Arabic fonts. On the learning side there are tests, flashcards and spaced repetition; while I memorise the names, the app remembers which one to repeat and when.

## Why I call it done

Everything I wanted to build in Esma is built and live. Updates still come out, but now I spend more time keeping it correct than adding new things. The hardest part of going live was Google Play's closed testing rule: keeping twelve people in the app for fourteen days was harder than I expected.
