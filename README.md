# Riftboard Chess

[![Star Order and the Overworld facing off on two floating islands](art/banner.svg)](https://riftboard-chess.benclawbot.chatgpt.site/)

**[Play Riftboard Chess online →](https://riftboard-chess.benclawbot.chatgpt.site/)**

Play an original, unofficial two-realm chess duel. Command sculpted space-opera miniatures or a voxel kingdom with a crowned builder, cinder steed, quartz priest and stone keep. No franchise models, logos, soundtracks or game textures are included.

## Start a duel
1. Enter a callsign and choose **Create a duel**.
2. Copy the invitation link and send it privately to your opponent. They enter a name to take the second seat.
3. Tap a piece, then a marked square. **Field guide** identifies both armies. **Flip board** and **Rotate pieces** change the view. Local two-player practice is also available.

Names are display labels, not accounts. Keep the same browser and room URL to resume your seat. Clearing site data loses your seat. Anyone given an unclaimed invite can take the second seat. No clock, matchmaking, chat or spectator list. Recorded moves, player names and room state are stored on the game server. Threefold repetition and the 50-move rule are adjudicated automatically in this casual version.

## How it works
Original polygon models render in a lightweight Canvas 2D software 3D renderer (no WebGL or GPU requirement). Readable piece initials, a keyboard-accessible fallback board, reduced-motion support and phone-first layout. The engine and artwork are served locally, without external runtime CDNs. The Cloudflare Worker validates each move with chess.js and atomically commits it to D1. The client polls active rooms; a private per-seat token is separate from the shareable room link.

## Build
Node 24+, no npm dependencies required:
```sh
npm test
npm run build
npm run validate
```

Deploy the generated Worker and apply `drizzle/0000_rooms.sql` to a D1 database bound as `DB`. For a Node preview with persistent SQLite, run `npm run dev`. chess.js 1.4.0 is vendored under its BSD-2-Clause license; see `vendor/LICENSE-chess.txt`.

