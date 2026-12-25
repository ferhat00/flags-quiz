# Flags quiz

Guess the country from its flag. The game is for children, with Easy, Medium and Hard levels, points, and a top 10 leaderboard stored in the browser.

It runs only on the computer where you install it. It does not offer a public link, accounts, ads or payments. Names and scores never leave that browser. Clearing the browser store, or holding the reset control, removes them.

## Play

Double-click `Play Flags Quiz.command`. A terminal window opens, the game starts on this computer, and the browser opens. Leave that window open while playing. Close it to stop the game.

Node.js 22 is needed once. If it is missing, the window says so.

The same start from a terminal:

1. Run `npm install` the first time.
2. Run `npm run dev`.
3. Open the local address the command prints.

Add a name, pick a level, and press a country name. There is no timer and no typing. A right answer makes the next flag harder. A miss makes it easier and takes no points. Eight of ten right earns a star.

## Flag artwork

Flag images are the 4x3 set from flag-icons, bundled into the app so a round loads nothing from another site. flag-icons is MIT licensed.

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
