# Long exposure - prototype

Playable proof of concept for principle 1 in [docs/insight-game-principles.md](../../docs/insight-game-principles.md): *shutter speed as a verb*. You see the world only through a photograph, and what the photograph shows is what is solid.

## Run it

Open `index.html` in a browser (no build, no server, no dependencies besides two Google Fonts). Progress is saved in `localStorage`.

`node solve.js` solves every level by brute force and runs each level's checks (see below). It exits non-zero if a level is unsolvable or a check fails.

## How it plays (v2)

It starts as an ordinary platformer: a night street, time runs on its own, lanterns are moving platforms that carry you, people push you out of their way. Level 1 has no camera.

Then you find a camera, and time and the shutter become your tools:

- `Q` / `E` step time backwards and forwards and hold it there (things still carry and push you, and rain is still just rain). `Space` lets time run again. There is no separate pause: a photo is the only thing that freezes the world.
- **Hold `F`** to open the shutter. Time runs while it is open. When you let go, the photograph **replaces the world**: time stops and you walk inside the picture (sepia, film grain; you stay in colour).
- **Light** things (lanterns) burn onto the plate: solid wherever they passed while the shutter was open. A long exposure turns a ferry into a bridge, or a lift into a wall.
- **Dark** things (people, rain) register only where they stayed **more than half** of the exposure. A long exposure erases whoever keeps moving (Daguerre's *Boulevard du Temple*, 1838). Rain isn't solid in the moving world at all: only a fast shutter freezes it into stepping stones.
- `Space` in a photograph steps you back into the moving world, at the moment the photo ended.
- From level 6 the camera can **double-expose**: inside a photo, pick another moment with `Q` / `E` and hold `F` again to add it to the same plate.

`Z` undo, `R` restart, `N` / `P` levels. Falling or getting crushed rewinds you automatically.

## Levels and the assumption each breaks

| # | Level | Assumption broken | Solver check |
|---|---|---|---|
| 1 | Evening | (none: it's a normal platformer) | solvable without the camera and without rewinding |
| 2 | The camera | A moving thing is in one place | unsolvable without the camera, or with 1-frame photos only |
| 3 | Boulevard du Temple | A long exposure only adds | unsolvable without the camera, or with 1-frame photos only |
| 4 | Rain | Empty air is empty | unsolvable without the camera, or without a 1-frame photo |
| 5 | The loiterer | The longer the exposure, the more people vanish | unsolvable without the camera, or with 1-frame photos only |
| 6 | Double exposure | A photograph is one moment | unsolvable without the double exposure |
| 7 | Ghost | Someone standing still can't be erased (the sentry steps back into his box one frame in six; in a double exposure he is only half on the walkway) | unsolvable without the double exposure, or with one photo |

v2 change that matters for the design: because time is continuous and people physically push you, the "1-frame snapshot dodge" from v1 (put a walker behind you by choosing an instant) no longer works, so the stuck-shutter patch is gone. The v1 "Footing" level was dropped: with lanterns that carry you it became an ordinary ride.

## Depth test - honest verdict

The question from the review was: can you find many levels, each breaking a different assumption, without planning them in advance? Result after one session: **8 distinct assumptions came easily, 20 did not, and the mechanic has a structural problem worth fixing before building more.**

What worked:
- The two-material rule (light = union, dark = majority) is the real find. It makes "longer" good for one material and bad for the other, so most levels are a tension between the two, not a slider to max out.
- Double exposure as the second axis fell out of the rules for free: an exposure is a *set of frames*, not a duration. Level 8 (erase a still person by pairing his frame with a frame where he is absent) is the best a-ha in the set.
- The solver was essential. Every level leaked on the first try.

What didn't:
- **(v1) Free shutter + 1-frame exposure was too strong.** You could "place" any moving person anywhere on their path. v2 fixed this with continuous time and pushing, not with a patch.
- **"More than half" makes a 2-frame exposure a universal eraser.** Real long exposures (minutes) rarely matter; the puzzles are about *which* frames, not *how long*. The fantasy is long exposure, the game is frame selection.
- **(v1) The live preview killed insight.** v2 has no preview: you only see the photo after taking it. Undo is still free, so trial and error remains possible; a limited roll of film per level is the next thing to try.
- Two ideas I tried and dropped: "dense traffic becomes a floor" (a river of logs that is solid at long exposure) always had a hop-across-by-snapshots solution; "the same rain twice" (pair two frames one rain-cycle apart so the rain stays and the lantern moves) found no level in a quick search.

Next steps if this continues: per-object exposure (a filter that applies only to light or only to dark things), a film budget instead of the live preview, and rain/lantern cycles of different lengths so period arithmetic becomes a puzzle in itself.

## Files

- `engine.js` - rules, shared by the game and the solver (no DOM).
- `levels.js` - level data with the assumption each breaks and the checks it must pass.
- `index.html` - the game (canvas 2D, procedural art, no framework).
- `solve.js` - BFS solver and lesson checks (`node solve.js -v` prints solutions; spoilers).
