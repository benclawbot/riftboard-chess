# Riftboard Chess

[![Star Order and the Overworld facing off on two floating islands](art/banner.svg)](https://riftboard-chess.benclawbot.chatgpt.site/)

**[Play Riftboard Chess online →](https://riftboard-chess.benclawbot.chatgpt.site/)**

Play an original, unofficial two-realm chess duel. Command sculpted space-opera miniatures or a voxel kingdom with a crowned builder, cinder steed, quartz priest and stone keep. No franchise models, logos, soundtracks or game textures are included.

## Start a duel
1. Enter a callsign and choose **Create a duel**.
2. Copy the invitation link and send it privately to your opponent. They enter a name to take the second seat.
3. Tap a piece, then a marked square. **Field guide** identifies both armies. Use the camera controls to change the view. Local two-player practice is also available.

Names are display labels, not accounts. Keep the same browser and room URL to resume your seat. Clearing site data loses your seat. Anyone given an unclaimed invite can take the second seat. No clock, matchmaking, chat or spectator list. Recorded moves, player names and room state are stored on the game server. Threefold repetition and the 50-move rule are adjudicated automatically in this casual version.

## The gallery board

A perspective camera looks across a raised, beveled wooden board in a torchlit hall. All twelve faction-and-role combinations have original geometry. Look for the Ivory Vanguard's helmet, the Scout Walker's jointed legs and the Orbital Spire on one side; the crowned Diamond Builder, Village Scribe and stacked Redstone Keep on the other.

[![The gallery board in the game’s fallback renderer](art/screenshots/gallery.webp)](art/screenshots/gallery.webp)

*The board pictured in its fallback renderer. WebGL-capable devices use a lit, depth-buffered 3D scene.*

[View all twelve game miniatures side by side](art/screenshots/sculpt-lineup.png).

## Rendering and movement

The gallery runs on [Three.js](https://threejs.org/) with the hall, board, highlights, tween scheduler, stride curves and strike effects adapted from [King's Gambit](https://github.com/ade5791/rork-medieval-3d-chess). Its presentation follows the game state; it does not resolve moves. Walking units step, knights arc to their destination, and captures end with a short flash. Reduced-motion mode skips travel and capture effects. Riftboard supplies the original character sculpts and the game and room logic. See the [King's Gambit MIT notice](vendor/kings/LICENSE) and [Three.js MIT notice](vendor/three/LICENSE).

### Capture cutaways and sound

Riftboard’s capture vignette shows the two sculpts and their role-specific effect. Sound uses short CC0 samples by Kenney; see [file-by-file credits and licenses](vendor/sfx/README.md). Reduced-motion play keeps the resulting board readable without the choreography.

## Rules and multiplayer
The engine and artwork are served locally, without external runtime CDNs. The Cloudflare Worker validates each move with chess.js and atomically commits it to D1. The client polls active rooms; a private per-seat token is separate from the shareable room link.

## Build
Node 24+, no npm dependencies required:
```sh
npm test
npm run build
npm run validate
```

Deploy the generated Worker and apply `drizzle/0000_rooms.sql` to a D1 database bound as `DB`. For a Node preview with persistent SQLite, run `npm run dev`. [chess.js](https://github.com/jhlywa/chess.js) 1.4.0 is vendored under its BSD-2-Clause license; see `vendor/LICENSE-chess.txt`.

