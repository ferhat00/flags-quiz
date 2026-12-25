# Flags quiz

A local browser game. It is not published to a public address. Names and scores stay in the browser where the game is opened.

## Gate

From a clean checkout, with Node.js 22:

1. `npm install`
2. `npm run build`
3. `npm test`
4. `npm run test:e2e`

The Playwright journey uses Chromium. Install it with `npx playwright install chromium` if the browser is missing.

## Play

`npm run dev` prints a local address. Open that address in a browser on the same computer.
