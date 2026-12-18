# Long exposure - prototype

Playable proof of concept for principle 1 in [docs/insight-game-principles.md](../../docs/insight-game-principles.md): *shutter speed as a verb*. You see the world only through a photograph, and what the photograph shows is what is solid.

## Run it

Open `index.html` in a browser (no build, no server, no dependencies). Progress is saved in `localStorage`.

`node solve.js` solves every level by brute force and checks each level's lesson (see below). It exits non-zero if a level is unsolvable or a lesson leaks.

## Rules

- Side view, turn-based. Walk left/right, climb one step, fall when there is nothing below. No jumping, no timing, undo is free.
- Moving things repeat on a cycle of frames. A **shot** exposes a run of frames: shutter (start frame) and length.
- **Light** things (lanterns) burn onto the film: solid wherever they were in *any* exposed frame. Long exposure turns a moving lantern into a bridge or a wall.
- **Dark** things (people, rain) register only where they stayed *more than half* of the exposed frames. Long exposure erases whoever moves (Daguerre's *Boulevard du Temple*, 1838).
- Taking a new photo changes the world around you. You can't take one that puts you inside something solid; if it removes the floor under you, you fall.
- Later levels add a **double exposure**: two runs of frames on the same plate. Light adds up; for dark things the frames add up too, so someone who is in only one of the two runs is only "half there" and vanishes.

Controls: arrows walk, `[` `]` shutter, `-` `=` length, `Tab` exposure A/B, `Space` take photo, `Esc` cancel, `Z` undo, `R` restart, `N`/`P` levels. The filmstrip shows every frame of the cycle; click one to move the shutter there.

## Levels and the assumption each breaks

| # | Level | Assumption broken | Checked by solver: unsolvable without |
|---|---|---|---|
| 1 | Snapshot | You wait for the right moment | (tutorial) |
| 2 | Trail | A moving thing is in one place | an exposure longer than 1 |
| 3 | Boulevard du Temple | Long exposure only adds | an exposure longer than 1 |
| 4 | Rain | Empty space is empty (starts at long exposure: the rain is invisible) | an exposure of 1 |
| 5 | The loiterer | The longer, the more people vanish | an exposure between 2 and 7 |
| 6 | Footing | You must cross in one photograph | a second photo mid-crossing |
| 7 | Double exposure | A photograph is one continuous moment | the double exposure |
| 8 | Ghost | Someone standing still can't be erased | the double exposure, and two photos |

## Depth test - honest verdict

The question from the review was: can you find many levels, each breaking a different assumption, without planning them in advance? Result after one session: **8 distinct assumptions came easily, 20 did not, and the mechanic has a structural problem worth fixing before building more.**

What worked:
- The two-material rule (light = union, dark = majority) is the real find. It makes "longer" good for one material and bad for the other, so most levels are a tension between the two, not a slider to max out.
- Double exposure as the second axis fell out of the rules for free: an exposure is a *set of frames*, not a duration. Level 8 (erase a still person by pairing his frame with a frame where he is absent) is the best a-ha in the set.
- The solver was essential. Every level leaked on the first try.

What didn't:
- **Free shutter + 1-frame exposure is too strong.** You can "place" any moving person anywhere on their path, take a photo, walk past, take another. In levels 3 and 5 this skipped the lesson entirely, so those levels use a camera whose shutter is stuck. That's a patch, not a fix.
- **"More than half" makes a 2-frame exposure a universal eraser.** Real long exposures (minutes) rarely matter; the puzzles are about *which* frames, not *how long*. The fantasy is long exposure, the game is frame selection.
- **The live preview kills insight.** Each level has at most a few hundred possible photos and the preview shows each one instantly, so you can scrub the sliders until something works. This is the biggest risk for an a-ha game. Options: a limited roll of film per level, no preview (you see the photo only after taking it), or worlds big enough that scrubbing is slower than thinking.
- Two ideas I tried and dropped: "dense traffic becomes a floor" (a river of logs that is solid at long exposure) always had a hop-across-by-snapshots solution; "the same rain twice" (pair two frames one rain-cycle apart so the rain stays and the lantern moves) found no level in a quick search.

Next steps if this continues: per-object exposure (a filter that applies only to light or only to dark things), a film budget instead of the live preview, and rain/lantern cycles of different lengths so period arithmetic becomes a puzzle in itself.

## Files

- `engine.js` - rules, shared by the game and the solver (no DOM).
- `levels.js` - level data with the assumption each breaks and the checks it must pass.
- `index.html` - the game (canvas, no framework).
- `solve.js` - BFS solver and lesson checks (`node solve.js -v` prints solutions; spoilers).
