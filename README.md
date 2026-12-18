# Riftboard Chess

[![The Star Order faces the Overworld above the Confluence](art/menu/riftboard-title-wide.webp)](https://riftboard-chess.benclawbot.chatgpt.site/)

**[Play Riftboard Chess online →](https://riftboard-chess.benclawbot.chatgpt.site/)**

Play an original, unofficial two-realm chess duel. Command sculpted space-opera miniatures or a voxel kingdom with a crowned builder, saddled pig, village scribe and blue-bannered keep. No franchise models, logos, soundtracks or game textures are included.

The title illustration was drawn for Riftboard in separate [wide](art/menu/riftboard-title-wide.svg) and [portrait](art/menu/riftboard-title-portrait.svg) compositions. The banner above is the wide artwork, not a gameplay screenshot.

## Start a duel

- **Online:** choose **Play online**, enter your callsign and select **Create duel**. Open **Menu → Copy invite link** and send the link to a friend. They choose a callsign to join.
- **On one device:** choose **Pass & play**. No callsign needed.
- **On the board:** tap a piece, then a marked square. The board fills the available viewport, leaving just **Menu** over the arena. On a phone, drag with two fingers to orbit and tilt, and pinch to zoom. On desktop, drag and scroll.
- **Back to the menu:** tap **Menu** or press **Escape**. **Resume game** restores your position and camera, including your seat online. Your opponent can still play while your menu is open. Find the move log, invite, sound, camera reset, board flip and save options here. **Leave match** is separate and asks for confirmation.
- **Explore the pieces:** choose **Field guide** to inspect the twelve high-detail sculpts. Drag to rotate each piece or use the turn buttons.

Names are display labels, not accounts. Keep the same browser and room URL to resume your seat. Clearing site data loses your seat. Anyone given an unclaimed invite can take the second seat. No clock, matchmaking, chat or spectator list. Recorded moves, player names and room state are stored on the game server. Threefold repetition and the 50-move rule are adjudicated automatically in this casual version.

## How it works
The board uses Three.js, with MIT-licensed board and animation systems adapted from [King’s Gambit](https://github.com/ade5791/rork-medieval-3d-chess). All twelve playable role designs and the sculpture turntable were authored for Riftboard; there is no dependency on imported game models. The GPU board uses shared game-resolution geometry, while the detail view renders each much denser master with a depth buffer off the UI thread. If WebGL is unavailable the playable board falls back to perspective rendering with continuously projected tiles and cached, camera-dependent renders of those original sculpts. Readable piece initials, a keyboard-accessible fallback board, reduced-motion support and phone-first layout. The engine and artwork are served locally, without external runtime CDNs. The Cloudflare Worker validates each move with chess.js and atomically commits it to D1. The client polls active rooms; a private per-seat token is separate from the shareable room link.

## The Confluence arena
The board sits on a broken basalt island above a cloud sea. Star Order’s half has iron docking terraces, crimson vents and signal spires. On the Overworld side you can spot a timber cottage with a lantern, voxel cedars, a ruined arch and water spilling off mossy rock. The original terrain and landmarks rotate with the board; sunrise and distant skylines wrap through 360 degrees, with no flat interior walls. At shallow angles, scenery never covers playable squares or figures. Desktop WebGL batches the terrain into one mesh. The software renderer reuses the same geometry and caches the background when the camera is still. All arena geometry and the build-time cloud panorama were authored for Riftboard.

[![The Confluence floating chess arena in the live game](art/screenshots/confluence-arena.png)](art/screenshots/confluence-arena.png)

*Arena detail captured in the previous layout; the current game opens edge-to-edge with only Menu visible.*

## Inside the Foundry

[![All twelve original playable sculptures, with studio lighting and surface finishes](art/screenshots/foundry-studies.jpg)](art/screenshots/foundry-studies.jpg)

Inspect the large studio sculpts under **Field guide**. The saddled pig is the Overworld knight; the Azure Keep and the Nightwatch tower are the two rooks. The online board keeps lighter versions for phone play rather than drawing all thirty-two at showcase density.

[![Earlier studio board, captured with the software fallback renderer](art/screenshots/foundry-board.png)](art/screenshots/foundry-board.png)

*Earlier studio setting, shown for comparison. The current arena is The Confluence, above.*

## Material studio
Eight original surface finishes share paired 2,048 × 1,024 color and packed height/roughness atlases (512 × 512 texels per swatch). The close camera and baked figure portraits sample the full master maps. The board GPU loads downfiltered 512 × 256 derivatives. No textures, models or sound effects from either franchise or reference game were used. Selected Kenney CC0 audio and attribution files are in `vendor/sfx`; upstream licenses remain in `vendor/kings` and `vendor/three`.

## Build
Node 24+, no npm dependencies required:
```sh
npm test
npm run build
npm run validate
```

Deploy the generated Worker and apply `drizzle/0000_rooms.sql` to a D1 database bound as `DB`. For a Node preview with persistent SQLite, run `npm run dev`. chess.js 1.4.0 is vendored under its BSD-2-Clause license; see `vendor/LICENSE-chess.txt`.

