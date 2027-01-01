# Gym Heroes
Run with Node 24 using `node server.mjs` and visit http://localhost:3000. PORT overrides the default. Use a trusted network or private HTTPS host. Select a hero then Connect partner to share a private room link with the other phone. Both devices need the same reachable server. Anyone holding the link controls both profiles. The browser remembers the latest room. Keep the link for recovery.

Single process prototype, JSON files under rooms/ require persistent storage. No accounts, offline edits, or background alerts. The server reconciles expired countdowns on the next request. Matching exercise names with any active overlap unlock a station-wide bonus. One XP per started 15 seconds, 200 XP per level. Boss health cycles every 1000 damage.
