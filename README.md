# Long exposure - prototype

Playable proof of concept for principle 1 in [docs/insight-game-principles.md](../../docs/insight-game-principles.md): *shutter speed as a verb*. You see the world only through a photograph, and what the photograph shows is what is solid.

## Run it

Open `index.html` in a browser (no build, no server, no dependencies besides two Google Fonts). Progress is saved in `localStorage`.

`node solve.js` solves every level by brute force and runs each level's checks (see below). It exits non-zero if a level is unsolvable or a check fails.

## How it plays (v3)

It starts as an ordinary platformer: a night street, time runs on its own, lanterns are moving platforms that carry you, people push you out of their way. Level 1 has no camera.

From level 2 you carry your grandfather's camera, which **never stops rolling**. The strip under the picture holds the last 8 frames it remembers (oldest left, now right).

- Click a frame (or `Q` / `E`) to look through the viewfinder: the world holds still and you see a preview of the photograph.
- Drag across frames (or `W` / `S`) to stack several frames on one plate (level 3 on). Shift-click or `Tab` adds a second, separate run (level 5 on).
- `F` steps inside the photograph: time stops and the picture is the world (sepia, film grain; you stay in colour). `Space` steps back out into the moving world, at the moment you left it. `Esc` looks away.
- **Light** things (lanterns) are solid everywhere they were in any chosen frame: several frames turn a ferry into a bridge, or a lift into a wall.
- **Dark** things (people, rain) are solid only where they were in **more than half** of the chosen frames: several frames erase whoever keeps moving (Daguerre's *Boulevard du Temple*, 1838). Rain is not solid in the moving world at all; one frame freezes it.
- **Score:** frames of film used. Par is the solver's minimum and is revealed after you finish. On Boulevard du Temple par is 1 frame, lower than the obvious long exposure: you can photograph the walker at a moment he was already behind you.

`Z` undo, `R` restart, `N` / `P` levels. Falling or getting crushed rewinds you automatically. Outside a photograph everything moves continuously and physically (the sentry steps into a sentry box rather than vanishing): all the strangeness comes from the camera.

## Levels, one new idea each

| # | Level | New idea | Assumption broken | Par |
|---|---|---|---|---|
| 1 | Evening | walking, riding lanterns | (none: it's a normal platformer) | - |
| 2 | The camera | one frame, step in and out | Empty air is empty (frozen rain is a staircase) | 1 |
| 3 | Trail | several frames on one plate | A moving thing is in one place | 3 |
| 4 | Boulevard du Temple | more frames erase people | A long exposure only adds | 1 |
| 5 | Double exposure | two separate runs | A photograph is one moment | 2 |
| 6 | Ghost | half-present means absent | Someone standing still can't be erased | 2 |

The solver checks each lesson: levels 2-6 are unsolvable without the camera, Trail is unsolvable with single frames, levels 5-6 are unsolvable without the second run.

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
