# Gym Heroes

Run with Node 24 using `node server.mjs` on a trusted host. PORT defaults to 3000. Run `node test.mjs` to check team joins, XP, rest, progression and history restore. The local server stores each squad in a private rooms/ file. Use one process. The hosted Worker uses a D1 DB binding and migrations from drizzle/. Build with node build.mjs after configuring .openai/hosting.json.

## Pairing

Both accounts must have access to the hosted Site. Pick Mike or Vickie and use Connect partner to share the private invite URL. Both players can control both profiles. Save this URL to reconnect after clearing browser storage. The site remembers the most recent squad per browser. On a new device or standalone browser, reopen the invite URL to use the same squad. Use More → Export log to migrate completed stations to an empty squad. Purchases and local check-ins are excluded.

## Gameplay

Finish a station for 20 gold and 1 XP per started 15 seconds. Overlap the same exercise for +50% station XP and double base damage. A late join starts from the remaining seconds. Each timer can then be paused separately. The next boss appears every 1000 damage. Quests reset in Pacific time. Level up every 200 XP. Completed stations power the ultimate. Save each desired exercise from Log to build a routine in the order saved.

## Limits

Stay online. Keep the app open for timers, high fives, challenges, sound and speech. The server reconciles expired stations on the next request. Check-ins and progress photos are device-local IndexedDB records shared by anyone with that browser profile. Audio and installation depend on browser support. The database stores each squad as one record. Long histories will eventually need pagination and separate rows.

## GitHub Pages
Run `node pages.mjs` after edits and commit docs/ with the changes. Publish main /docs via Settings → Pages. The static website may be public even if the repo is private. It includes the character art and names. No workout files are included. Browser-local saves are separate from the hosted Worker. Use More → Export log and restore to an empty local squad for completed stations. Two tabs in one browser profile can share a battle. Cross-phone sync needs a backend.
