
# Runeveil Chess 2.2.0

## Start playing

Open the APK on an Android phone with an up-to-date Android System WebView, or open the single HTML file locally in a recent desktop browser. No account, network, server or asset download is needed. Use an ordinary browser window with local storage enabled. File previews and private browsing can restrict JavaScript, workers or saves.

On the main menu select **Play chess**, then choose Computer or Two players. Pick White, Black or Random against the computer. The default game is untimed. Tap a piece and its target square or drag the piece from its base. A ring marks a capture. Use **Hint** for a suggested move. Change **2D** to **3D** at any time. In 3D the middle control selects Low, Table or High. Flip works in either view. Battery saver lowers rendering resolution and limits scene updates.

For a quick fight, choose **Two players** and play e2 to e4, d7 to d5, then e4 takes d5. Try **2×** during the fight. **Skip this fight** closes only that scene. **Skip all animations** applies to future moves until switched off. In the desktop version Space finishes a scene, and Escape closes a dialog or goes back.

The first four computer levels use Runeveil’s local chess engine. Master runs Stockfish.js Lite 17.1 at skill 13 with a 1.05-second search. Grandmaster uses skill 20 and a 4.2-second search. Initialization may take extra time. These names describe game settings. There is no official Elo rating. Adaptive difficulty adjusts the next computer game by one level after a win or loss.

## Fight on board

In a 3D game, **Fight on board** is enabled by default. Use the switch below the board, during a capture or in **Settings → Battles**. Turn it off for the original separate arena. In 2D, animated captures continue to use the arena. **Skip all animations** takes priority over animated live captures. Each local profile keeps its own preferences.

The action uses the real position before the capture. Other pieces stay in place while the two fighters act on their squares. The board zooms back out as the attacker takes its destination. **Fixed** keeps all 64 squares in view. **Cinematic** tracks the two participants and **Random** varies the magnification. Switch between board and arena without restarting the animation. Replay old captures with your current preference and the recorded pieces, effect and sequence. The same switch controls **Watch fight** in the army gallery, which uses a sample position.

## Watch the 15 armies

The 75-second showcase uses the game’s 3D board and capture renderer with the Low angle and Cinematic camera. Each five-second chapter shows one legal capture between both colors of the featured set. It adds labels and a soundtrack. The games are separate examples, and the sequence choices are scripted. Open **Armies → choose a set → choose a piece → Fight variety → Watch fight** to try other matchups.

| Start | Army | Capture effect | Fight | Move |
| --- | --- | --- | --- | --- |
| 0:00 | Classic | Arcane Strike | Rook takes knight | 4. Rxd4 |
| 0:05 | Dragonforge | Dragonfire | Dragon takes queen | 4. Nxd5 |
| 0:10 | Frostcourt | Ice Prison | Bishop takes ice stag | 3. Bxd5 |
| 0:15 | Thornwood | Thorn Snare | Queen takes unicorn | 3. Qxd4 |
| 0:20 | Nightfall | Void Rift | Wraith takes bishop | 4. Nxd4 |
| 0:25 | Sunspire | Solar Blades | Phoenix takes sun tower | 6. Nxd4 |
| 0:30 | Crown Guard | Steel Duel | Spearman takes knight | 3. exd5 |
| 0:35 | Drakebound | Stormcall | Dragon takes wizard | 5. Rxe4 |
| 0:40 | Astral Academy | Starfall | Star weaver takes sky racer | 4. Qxd5 |
| 0:45 | Hollow Court | Soul Harvest | Lich queen takes grave knight | 3. Qxd4 |
| 0:50 | Tideborn | Tidal Crush | Kraken takes seahorse | 4. Rxd4 |
| 0:55 | Clockwork Order | Gearstorm | Brass knight takes time weaver | 4. Nxd5 |
| 1:00 | Celestial Legion | Heaven’s Light | Archangel takes winged lancer | 8. Kxg4 |
| 1:05 | Infernal Dominion | Hellfire | Fire giant takes flame priest | 5. Rxe4 |
| 1:10 | Shogun Dynasty | Moon Slash | Samurai takes mountain monk | 4. Nxd4 |

## Armies, boards and captures

Choose an army independently for White and Black. Crown Guard has human fighters, Drakebound includes mages and dragons, and Astral Academy is an original magic school. To see them before a game, open **Armies**, choose a set and a piece, then **Fight variety** and **Watch fight**. Change the two roles using the arrows and cycle the capture effect. Apply the effect to save that preference, then equip the army. The board gallery has 12 materials. The **Style** button opens the gallery during a game, with the army picker in the bottom navigation.

Each of 30 ordered attacker and defender pairings has an independent shuffle, shared by both colors. The 1–10 setting limits that pairing to the first N sequences. **Set all** replaces all pair limits. Live captures exhaust a shuffled pool before recycling, avoiding immediate repeats if the pool has multiple entries. Kings can attack and cannot be captured. All 15 armies use articulated 3D combat models on the board. Classic, Dragonforge, Frostcourt, Thornwood, Nightfall and Sunspire keep their sculpted chess shapes between moves. Both fighters take their animated forms during captures and the survivor returns to its original shape. These six armies use the same new articulated models in the separate arena. The other nine use animated pose atlases there. All pairings draw from the same ten choreographies, adapted to the roles, camera and chosen effects. A recorded move retains its original fight selection. Choose **Moves** to replay captures even when live animations are disabled.

## Progress and rules

The game recognizes checks, mate, stalemate, common insufficient material, promotion to any legal piece, en passant and castling. It automatically draws at threefold repetition or 100 half-moves without a pawn move or capture. A timer can use increment. The active clock pauses off the board or in dialogs. By default both clocks pause during combat. The optional running-clock setting charges fight time to the next side. Undo returns to the previous human turn against the computer or rewinds one ply in pass-and-play.

Win each of the eight Adventure games to unlock the next realm and earn a profile badge. Choose the badge row to cycle earned rewards. All boards and armies are usable from the start. Training contains nine guided exercises and a daily rotation of 20 puzzles. Coach review gives rule-based tactical observations and short examples. It does not assign an accuracy score.

Each local profile remembers its options, an unfinished match, training progress, campaign badges and up to 60 completed matches. The Android update can import the previous version’s options and unfinished game when present. Desktop browser storage depends on the browser, profile and file path. The two editions keep separate data. Uninstalling the app or clearing browser data can remove local saves. Use **Moves** or **Match history** and **Export as PGN** for a portable chess scoresheet. PGN does not include cosmetics or animation files.

## Rebuild

Use Node.js 22 or later. The standard game build has no npm dependencies and uses the included fonts, models, audio, graphics and engine.

    node bundle.cjs

The outputs are offline/dist/index.html and android/assets/. For Android, use a Linux environment with a JDK, Android SDK platform 35 or newer, build tools, zip, unzip, and OpenSSL. Set ANDROID_JAR to the full path of android.jar and BUILD_TOOLS to the directory containing aapt, aapt2, apksigner, zipalign and lib/d8.jar. Then run

    bash apk.sh

The APK appears in build/. The build script creates a local signing key if none exists. Keep work/ private. This archive excludes all signing credentials. Your own signing key produces a separate signing identity, so it cannot replace a differently signed installation in place.

The Android activity loads only its packaged game. It includes a bridge for saving PGN with the system document picker and requesting system haptic feedback. No Android permissions are requested.

## Tests and optional asset tools

Run these commands from the extracted folder.

    node tests.cjs
    node checks/engine.cjs
    node checks/fight-bags.cjs
    node checks/training.cjs

The following canvas tests use @napi-rs/canvas. The optional --atlases check also needs sharp. The video script uses FFmpeg with H.264 and AAC.

    node checks/history.cjs
    node checks/game.cjs --sheet
    node checks/combat.cjs --atlases --sheet
    node checks/rig.cjs
    node checks/extrarig.cjs
    node checks/awakening.cjs
    node checks/boardfx.cjs
    node checks/board-video.cjs
    node checks/demo.cjs

To make the full showcase, run the following in order. The renderer writes temporary files to work/showcase. The mix step adds sound, music and chapter markers. It produces a high-quality master suitable for optional H.264 recompression.

    node checks/scenes.cjs
    node checks/showcase.cjs render
    node checks/showcase.cjs mix checks/showcase.mp4

The board-video script creates the on-board example and the demo script creates the earlier arena example. Each is a scripted demonstration of legal moves played by the same rendering code. Its choice of capture sequences and cuts is fixed for clarity. Device playback speed can vary.

The on-board combat animation modules are app/boardfight.js for timing and projection, app/boardfx.js for effects, and app/rig.js and app/extrarig.js for pose geometry. To rebuild those two geometry files, run node tools/rig/bake.cjs and node tools/extrarig/build.cjs at the root with the native tools described below.

The new combat models are generated at runtime by app/vanguard.js for pawns and bishops, app/steed.js for knights, app/bastion.js for rooks, and app/royals.js for kings and queens. The file app/awakening.js selects the correct model and shares it with the optional arena renderer. No new artwork download or asset compilation is required.

Original figurine geometry and pose-generation sources are under tools/. Regenerating assets is optional. With GCC, OpenMP and Embree 4, run bash export.sh and node model/pack.cjs in tools/views. With pako 1.0.11 available in Node, run the following there to regenerate the embedded models.

    node -e "require('fs').writeFileSync('../../app/models.js',require('./data.cjs'))"

Run node checks/combat-art.cjs from the root to regenerate the six additional armies’ pose atlases with sharp and the same native tools. The chapter score generator checks/music.py uses NumPy, SciPy and FFmpeg. Ready-to-use materials are in art/.

## Credits

Game code is supplied under GPLv3. See engine/Copying.txt. The Stockfish.js 17.1 Lite single-threaded worker is distributed under GPLv3. Its authors are listed in engine/AUTHORS. The corresponding source, build instructions and neural network are in Stockfish-17.1-Lite-Source.zip. The wrapper supplies the embedded WebAssembly binary to the upstream loader at runtime and exchanges UCI messages with the worker. The bundled pako inflater includes its MIT notice in app/models.js. Cormorant and Inter are supplied under their SIL Open Font Licenses in art/heading-lic.txt and art/sans-lic.txt.
