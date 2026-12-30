# Flags quiz

Two games for children, each on its own tab:

- **Flags**: guess the country from its flag, with Easy, Medium and Hard levels.
- **Phonics**: hear, find and build words of 3, 4 and then 5 letters, for ages 5 to 8.

Both have points, stars and a top 10 leaderboard stored in the browser, and share the same players.

It runs only on the computer where you install it. It does not offer a public link, accounts, ads or payments. Names, scores and stickers never leave that browser. Clearing the browser store, or holding the reset control, removes them.

## Play

Double-click `Play Flags Quiz.command`. A terminal window opens, the game starts on this computer, and the browser opens. Leave that window open while playing. Close it to stop the game.

Node.js 22 is needed once. If it is missing, the window says so.

The same start from a terminal:

1. Run `npm install` the first time.
2. Run `npm run dev`.
3. Open the local address the command prints.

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

## Flag artwork

Flag images are the 4x3 set from flag-icons, bundled into the app so a round loads nothing from another site. flag-icons is MIT licensed.

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
