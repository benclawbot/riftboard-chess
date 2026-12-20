# Riftboard Chess

[![Riftboard Chess: the Star Order and Overworld meet across a violet rift](assets/project-house-game-hero.webp)](https://riftboard-chess.benclawbot.chatgpt.site/)

**[Play Riftboard Chess online →](https://riftboard-chess.benclawbot.chatgpt.site/)**

Play an original, unofficial two-realm chess duel. Command sculpted space-opera miniatures or a voxel kingdom with a crowned builder, saddled pig, village scribe and blue-bannered keep. No franchise models, logos, soundtracks or game textures are included.

The banner above is the main-menu artwork, not a gameplay screenshot. The in-game board and figures are rendered live.

## The main menu, on desktop and phone

<a href="art/screenshots/title-desktop.jpg"><img src="art/screenshots/title-desktop.jpg?v=12" alt="Desktop: the two armies fill the screen, with Play online and Solo over the board" width="74%"></a>
<a href="art/screenshots/title-phone.jpg"><img src="art/screenshots/title-phone.jpg?v=12" alt="Portrait: the Riftboard title, diamond fighter and both play buttons fill the phone screen" width="23%"></a>

The artwork fills the title screen edge to edge. **Play online**, **Solo** and **Field guide** sit over it, not below it. On a narrow phone the composition moves closer to the diamond fighter while the title stays readable. Starting a match replaces the artwork with the live 3D board.

These are browser captures at 1,363 × 936 and 390 × 844. [See the landscape phone layout at 844 × 390.](art/screenshots/title-landscape.jpg)

## Start a duel

- **Online:** choose **Play online**, enter a callsign and create a duel. Share **Menu → Copy invite link** with a friend. The game randomly assigns the creator one side; the guest takes the other. White (Star Order) always moves first. Reopening the same room in the original browser keeps your seat.
- **Solo:** choose **Solo**, pick Star Order (White) or Overworld (Black), then choose a difficulty from **1 to 10**. No callsign or second player is needed. White moves first, so choosing Black lets the computer open; otherwise it replies after you move.
- **On the board:** tap a piece, then a marked square. The board fills the available viewport, leaving just **Menu** over the arena. On a phone, drag with two fingers to orbit and tilt, and pinch to zoom. On desktop, drag and scroll.
- **Back to the menu:** tap **Menu** or press **Escape**. **Resume game** restores your position and camera, including your seat online. The menu pauses the computer in Solo. Your online opponent can still play while your menu is open. Find the move log, invite, sound, camera reset, board flip and save options here. **Leave match** is separate and asks for confirmation.
- **Explore the pieces:** choose **Field guide** to inspect the twelve high-detail sculpts. Drag to rotate each piece or use the turn buttons.

Names are display labels, not accounts. Keep the same browser and room URL to resume your seat. Clearing site data loses your seat. Anyone given an unclaimed invite can take the second seat. No clock, matchmaking, chat or spectator list. For online matches, moves, player names and room state are stored on the game server. Solo positions stay in the browser. Threefold repetition and the 50-move rule are adjudicated automatically in this casual version.

## How it works
The board uses Three.js, with MIT-licensed board and animation systems adapted from [King’s Gambit](https://github.com/ade5791/rork-medieval-3d-chess). All twelve playable role designs and the sculpture turntable were authored for Riftboard; there is no dependency on imported game models. The GPU board uses shared game-resolution geometry, while the detail view renders each much denser master with a depth buffer off the UI thread. If WebGL is unavailable the playable board falls back to perspective rendering with continuously projected tiles and cached, camera-dependent renders of those original sculpts. Readable piece initials, a keyboard-accessible fallback board, reduced-motion support and phone-first layout. The engine and artwork are served locally, without external runtime CDNs. The Cloudflare Worker validates each move with chess.js and atomically commits it to D1. The client polls active rooms; a private per-seat token is separate from the shareable room link.

## The Solo opponent

Solo uses the actual MIT-licensed [js-chess-engine](https://github.com/josefjadrny/js-chess-engine/tree/25c8a1f077b81999faa78d504c74ec42639903b1) 2.4.6 by Josef Jadrny, packaged locally in a dedicated module Web Worker. The ten casual levels adjust the search depth (1–5 plies), capture search (0–4 extra plies), move variety (250–0 centipawns) and thinking budget (280–1,900 ms). These are not Elo ratings; on slower devices the strongest levels use the best completed search. The opponent plays White's opening automatically when you choose Overworld. Human promotions offer four choices; the engine promotes to a queen. All returned moves are independently checked with chess.js. The computer never acts in multiplayer. Solo progress is saved in this browser when local storage is available.

Bundled upstream MIT notice: [vendor/solo/LICENSE](vendor/solo/LICENSE); also served at `/licenses/solo-engine.txt`. To reproduce the dependency, download `js-chess-engine@2.4.6` using `npm pack`, verify the tarball SHA-256 `4c90d2e165a8143b05433f0e490b596f75f569808f3af20a57e5d0bb7c934ee6`, extract it, then run `node scripts/bundle-solo.mjs /path/to/extracted/package` in this checkout. The normal game build remains dependency-free.

## The Confluence arena
The board sits on a broken basalt island above a cloud sea. Star Order’s half has iron docking terraces, crimson vents and signal spires. On the Overworld side you can spot a timber cottage with a lantern, voxel cedars, a ruined arch and water spilling off mossy rock. The original terrain and landmarks rotate with the board; sunrise and distant skylines wrap through 360 degrees, with no flat interior walls. At shallow angles, scenery never covers playable squares or figures. Desktop WebGL batches the terrain into one mesh. The software renderer reuses the same geometry and caches the background when the camera is still. All arena geometry and the build-time cloud panorama were authored for Riftboard.

### Turf and blackened steel
The light squares are meadow turf with mottled sod and individually drawn grass blades. Dark squares are matte, powder-coated steel with a recessed edge and four inset fasteners. The original land textures follow the orientation of rock, timber, foliage and metal faces in both renderers. Look for ledges in the basalt, timber and tile courses on the cottage, and observation windows on the spires.

The match opens on a short loading screen until the first textured 3D frame is ready. If WebGL, an asset, or the renderer fails to become ready within 6.5 seconds of active waiting, the software renderer takes over instead. Slow startup never swaps an already-visible fallback to the GPU scene.

On a laptop trackpad, slide two fingers horizontally to orbit or vertically to tilt, and pinch over a piece to zoom. Desktop touchscreens use the same direct two-finger gestures as phones. A mouse click still selects, dragging orbits and a notched wheel zooms. Browsers do not identify wheel hardware: over the board, **Shift + scroll** forces orbit/tilt and **Ctrl + scroll** forces zoom. No modifiers are needed for a standard trackpad.

The zoom range is **0.67× to 4.5×** relative to the opening view. Spread two fingers around a piece, or scroll the mouse wheel over it, to inspect that part of the board. Pinch inward or use Menu → Reset view for the full position.

## The figures up close

[![Live Solo match: the two detailed armies on the turf-and-steel board](art/screenshots/v9-live-duel.webp)](art/screenshots/v9-live-duel.webp)

*Actual gameplay, captured from a public Solo match after White played b4. This 1,363 × 936 board export shows the browser’s software renderer from the Overworld side, not a mockup or GPU performance test.*

Rotate behind the Star Order to see the Eclipse Lord’s mantle trim and the Vanguard’s ceramic field pack. On the opposite side, the pig now wears saddle straps and the Diamond Builder has a stepped cloak insignia. A warm key casts the shadows. Soft fill and a cool rim follow the camera as you orbit, to keep dark armour legible against the steel squares.

The starting position uses **126,434 figure triangles** (119,528 in the previous release). When a figure is large enough on screen, the WebGL renderer can swap in a **4,100–14,158-triangle close sculpt**, prioritising the selected piece. A background worker builds these meshes; identical pieces share them. Small viewports can show up to four close figures with 24,000 extra triangles in total; wider views can show seven with 42,000 extra. The software renderer also uses higher-resolution views of the close sculpts: 260 × 317 pixels instead of 156 × 190.

## Inside the Foundry

Inspect the large studio sculpts under **Field guide**. The saddled pig is the Overworld knight; the Azure Keep and the Nightwatch tower are the two rooks. The online board keeps lighter versions for phone play rather than drawing all thirty-two at showcase density.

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

