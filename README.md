# Flags quiz

Three games for children, each on its own tab:

- **Flags**: guess the country from its flag, with Easy, Medium and Hard levels.
- **Phonics**: hear, find and build words of 3, 4 and then 5 letters, for ages 5 to 8.
- **Football**: name European football clubs from their badges and shirts, with each question harder than the last.

All three have points, stars and a top 10 leaderboard stored in the browser, and share the same players.

It runs only on the computer where you install it. It does not offer a public link, accounts, ads or payments. Names, scores and stickers never leave that browser. Clearing the browser store, or holding the reset control, removes them.

## Play

Double-click `Play Flags Quiz.command`. A terminal window opens, the game starts on this computer, and the browser opens. Leave that window open while playing. Close it to stop the game. The first start also downloads the club badges for the Football tab.

Node.js 22 is needed once. If it is missing, the window says so.

The same start from a terminal:

1. Run `npm install` the first time.
2. Run `npm run badges` the first time, to download the club badges.
3. Run `npm run dev`.
4. Open the local address the command prints.

Add a name, pick a level, and press a country name. There is no timer and no typing. A right answer makes the next flag harder. A miss makes it easier and takes no points. Eight of ten right earns a star.

## Phonics

Press the Phonics tab, pick a name, and pick a level. Every level is open.

| Level | Ages | Words | Points |
| --- | --- | --- | --- |
| 3 letters | 5 to 6 | Short sounds: cat, sun, pig | 10 a word |
| 4 letters | 6 to 7 | Sound pairs, blends and magic e: ship, frog, cake | 20 a word |
| 5 letters | 7 to 8 | Long sounds and vowel teams: train, sheep, snake | 30 a word |

Each round is ten words, and each word has a picture. The round climbs through four steps:

1. First sound: hear the word and press the sound it starts with.
2. Missing sound: one vowel sound is blank, such as c_t or tr_n. Press the sound that fills it.
3. Build the word: press the sound tiles in order. Longer words add spare tiles that do not belong.
4. Read it: the word shows with no voice help. Press its picture among words that look alike, such as house, horse and mouse.

Longer words also bring four choices instead of three. Three right answers in a row add 5 points. A miss takes no points and shows the word. A wrong tile stays in the tray, and the word still gets built, for no points.

Every word a child gets right becomes a sticker in their sticker book, with one sticker for each word in the game. Eight of ten right earns a star and suggests the next level. Holding the reset control also clears stickers.

## Football

Press the Football tab, pick a name, and pick a level. Every level is open.

| Level | Ages | Clubs | Choices | Points |
| --- | --- | --- | --- | --- |
| Easy | 5 to 6 | The 20 best-known clubs | 3, in shirt colours unlike the answer | 10 a question |
| Medium | 7 to 8 | 34 clubs | 4 | 20 a question |
| Hard | 9 to 10 | All 48 clubs | 4, in the answer's own shirt colours where it can | 30 a question |

The clubs come from England, Scotland, Spain, Italy, Germany, France, Portugal, the Netherlands, Belgium, Turkey and Greece, ranked from best known to least known. Each round is ten questions and gets harder as it goes:

1. Questions 1 to 4: a badge. Press the club it belongs to.
2. Questions 5 to 7: a home shirt and shorts. Press the club that wears it.
3. Questions 8 to 10: a club's name. Press its shirt among others.

Every question asks about a less well-known club than the one before, so a round starts with clubs like Manchester United and Liverpool and ends with the least known in its level. Two shirts drawn the same, such as Manchester United's and Benfica's, are never offered side by side.

After each answer the club's badge and shirt show together, with its country's flag. Three right answers in a row add 5 points. A miss takes no points. Eight of ten right earns a star and suggests the next level.

The badges are the clubs' official crests, taken from each club's English Wikipedia article. They belong to the clubs, so this project does not store them. The first start of `Play Flags Quiz.command` downloads them once into a `club-badges` folder on the computer where you play, and `npm run badges` downloads them again. A round still loads nothing from another site: the badges are built into the game like the flags. Until they are downloaded, for example with no internet, the game draws a stand-in badge from each club's colours, letters and best-known emblem.

The shirts are drawn by the game from each club's home colours.

## Music

An original funky 80s arcade tune plays through every game. It starts after the first press, because browsers start sound only after one. The browser makes the tune itself, so nothing is downloaded.

Press Music on the home screen to turn it off or back on. The choice is saved in the browser beside Sound and Voice. A browser that had Sound off before the music came starts with Music off. The music turns down while the voice reads, and pauses while the game's browser tab is hidden.

## Flag artwork

Flag images are the 4x3 set from flag-icons, bundled into the app so a round loads nothing from another site. flag-icons is MIT licensed.

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
