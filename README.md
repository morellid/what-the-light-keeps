# What the Light Keeps

**Play it: https://morellid.github.io/what-the-light-keeps/**

A puzzle platformer prototype (working name *Long exposure*), built around one insight-game principle: *shutter speed as a verb*. You see the world only through a photograph, and what the photograph shows is what is solid.

## Run it

Open `index.html` in a browser (no build, no server, no dependencies besides two Google Fonts). The published page also loads `ph.js`: cookieless PostHog pageviews, nothing stored in the browser; opened from disk it does nothing useful. Progress is saved in `localStorage`.

`node solve.js` solves every level by brute force and runs each level's checks (see below). It exits non-zero if a level is unsolvable or a check fails.

## Story (v4)

Paris, spring 1839, the year Daguerre's process is announced. The master daguerreotypist Aubert has been missing for three nights. You are his son and apprentice, and you find his camera: its silvered plate keeps every light that touches it, and what it keeps, is. Each level opens with a line from Aubert's notebook that names the rule you are about to learn. Between the formulas, the notebook slowly turns personal: a father who kept every moment but his own. In the last level you find him: he stood still on the boulevard so long that the plate kept him. In the moving world he is only a silver reflection; inside a photograph he is solid, and you climb him to reach his old camera and close its lens.

## How it plays

It starts as an ordinary platformer: a night street, time runs on its own, lanterns are moving platforms that carry you, people push you out of their way. Level 1 has no camera.

From level 2 you carry your father's camera, which **never stops rolling**. The strip under the picture holds the last 8 frames it remembers (oldest left, now right).

- Click a frame (or `Q` / `E`) and you are inside its photograph at once: time stops and the picture is the world (sepia, film grain; you stay in colour). Changing the frames changes the photograph around you; film is only charged once you move inside it, step out, or win.
- Shift-click or `Shift` + arrow keys to stack several frames on one plate (like selecting text). Cmd/Alt-click or `Tab` adds a second, separate run (level 7 on). `Q` / `E` slide the frames.
- `Space` toggles: in the moving world it freezes the current moment and puts you inside it (a 1-frame photograph); inside a photograph it steps back out into the moving world, at the moment you left it, wherever you are standing. `Esc` drops an uncharged photograph for free.
- **Light** things (lanterns) are solid everywhere they were in any chosen frame: several frames turn a ferry into a bridge, or a lift into a wall.
- **Dark** things (people, rain) are solid only where they were in **more than half** of the chosen frames: several frames erase whoever keeps moving (Daguerre's *Boulevard du Temple*, 1838). Rain is not solid in the moving world at all; one frame freezes it. **Kept** figures (the finale) are the same: reflections in the moving world, solid on a plate.
- **Score:** frames of film used. Par is the solver's minimum and is revealed after you finish.

`Z` undo, `R` restart, `N` / `P` levels. Falling or getting crushed rewinds you automatically. Outside a photograph everything moves continuously and physically (the sentry steps into a sentry box rather than vanishing): all the strangeness comes from the camera.

## Levels, one a-ha each

| # | Level | A-ha | Assumption broken | Par |
|---|---|---|---|---|
| 1 | Evening | (a normal platformer: ride the lanterns) | - | - |
| 2 | The plate | one frame freezes rain into a staircase | Empty air is empty | 1 |
| 3 | Trail | several frames turn a ferry into a bridge | A moving thing is in one place | 3 |
| 4 | Boulevard du Temple | a long exposure erases the walker; par: photograph a moment he was already behind you | A long exposure only adds | 1 |
| 5 | Pont Neuf | one plate builds the bridge and erases the man on it at the same time | One exposure does one thing | 3 |
| 6 | Return | step out of the photo mid-gap, onto the live lift | You leave a photograph where you entered it | 2 |
| 7 | Two moments | two separate runs on one plate | A photograph is one moment | 2 |
| 8 | The watchman | pair the sentry's frame with one where he is in his box: half there is not there | Someone standing still cannot be erased | 2 |
| 9 | The man who stood still | the invisible kept figures are a staircase inside a photograph | The kept are gone | 2 |

The solver checks each lesson: levels 2-6 and 9 are unsolvable without the camera, Trail and Pont Neuf are unsolvable with single frames, levels 7-8 are unsolvable without the second run.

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

## Art direction (notebook)

The game is drawn as the father's notebook: each level is a page (titled, numbered, flips on level change).
Everything is hand drawn on canvas with line boil (redrawn with new wobble every ~95 ms, 6 cached background variants). No straight segments: every stroke is a cubic bezier with tremor, overshoot and a pressure-tapered filled ribbon; long strokes sometimes break where the hand lifts. Fills are smooth curves through jittered points; stone is one merged mass with continuous inked edges.
Ink = solid, pencil = passable (ghosts, live rain, kept figures before the photo).
Real life vs the photograph (2026-12-19): the moving world is in loose watercolour colour (blue sky, warm limestone, violet shadows, slate roofs, blue water, green trees) and boils. A photograph is still: no boil, no moving grain, no colour. Positive pages are daguerreotypes (cool silver grey, tarnish creeping in from the corners, thin brass mat with rounded corners); paper-negative pages are Talbot salted-paper prints (warm brown, soft, taped in). Only the boy keeps moving and keeps his colour.
Light trails look like a real long exposure: a glowing streak along the lamp's path, brighter beads where the lamp paused on each frame, spanning exactly the cells that become solid. Rule: every lamp is lashed at deck level (ferry gunwale, hoist/cradle deck), so the streak lies where the deck was and the boy walks on top of it, never on a light floating above the boat.
Characters: contours are several pressure-tapered strokes with overshoot and small gaps, plus a faint searching line; colour is a wash slightly off the drawing, lifted toward the paper on the lit side.
People and key objects are drawn over a posed skeleton (walk cycle) in local units, like an illustrator would: wash, hatched shadow side, inked contour, faces in profile, period costume (gentleman with top hat and cane, woman with bonnet and basket, workman with sack, watchman with shako and pike, the father with hands behind his back, the kneeling bootblack, the boy with scarf and box camera). Ghosts and the kept-in-the-live-world use the same drawing in pencil only. `window.__art` exposes the draw functions for a character sheet.

## New mechanics (pages 7-9, 11-13, 15-17)

From the design doc "Long exposure: story, mechanics and levels". Each is a per-level lens in `develop()`:

- **Mirror** (`mirror: true`): a daguerreotype is reversed left to right. Inside a photo the world is flipped and the boy stays where he stands on screen, so walking in the reflection and stepping out moves you across the map. The door is mirrored too.
- **Keep yourself** (`self: true`): the camera records the boy's position every frame. If he was in the same cell in more than half of the chosen frames, a solid copy of him is in the photo; standing on that cell when you enter lifts you onto yourself.
- **Negative** (`negative: true`): solid and empty swap. Stone is open, open air is solid, a light trail is a tunnel. The boy's own cell and the door stay open.
- `type: 'decor'` objects (birds) give static pages a rolling camera without adding anything solid.
- A run of frames can no longer pass "now" (engine and strip agree).

`node solve.js` checks every new a-ha is needed (unreversed camera, not being kept, positive plate, 1-frame photos).

## The route through Paris (treasure hunt)

Aubert left the notebook for his son on purpose: "If you are reading this, I stood too long. Come and find me." Each page is a place they walked together, and each place teaches one thing the boy needs to free him. The back of each page (shown when you finish it) is the clue to the next place. Landmarks are 3D sketch models (`paris.js`) drawn by a small perspective renderer (`landmarks.js`): two-point perspective from street level, lit from the upper left, shadow faces washed and hatched, openings cross-hatched, round things shaded facet by facet, all in the notebook's pencil strokes. Each is fitted into the largest open stretch of sky on the page (or cropped into a corridor with `crop`, or placed with `rect`); only buildings standing in spring 1839 (Notre-Dame without its spire, Saint-Sulpice with one tower unfinished, the Luxor obelisk and the Arc de Triomphe, both 1836).

Route: Notre-Dame, Tour Saint-Jacques (studio), Canal Saint-Martin, Boulevard du Temple, Pont Neuf, Hôtel de Ville (old home), Quai de l'Horloge (mirror-maker removes the lens prism: plates come out reversed, as real daguerreotypes do), Louvre, Pont des Arts (prism goes back on), Palais-Royal, Saint-Sulpice (portrait room, tripod), the Bourse, Concorde, Arc de Triomphe, Panthéon (Talbot's paper: negatives), Barrière d'Enfer (catacombs), Montmartre (quarry), and back to the Boulevard du Temple.

## What ends a page (2026-12-19)

A page no longer ends at a door that opens onto nothing. The boy reaches something his father left for him (`find` in levels.js: `kind` is what is drawn, `name` shows in the HUD, `text` is read when he gets there, followed by the clue). Everything is tied with his red ribbon, the colour of the boy's scarf and the only other red on the page. The objects: the studio key tied to the quay railing (Evening), the notebook itself, high on the wall of the tower garden (its first page is the text you read), the pages he tore out and tied where they belong, his famous plate of the empty boulevard, the mirror-maker's parcel, the brass prism, a sealed letter, a leather case with the boy's own childhood portrait (Saint-Sulpice), and at the end his old camera, lens open for three days, which the boy closes. Real doors stay only where a door makes sense: the old family rooms (Return), the Panthéon crypt (Talbot), the gate down to the quarries (Air in the stone).
Mirror pages: the mirror-maker props her long looking-glass on the street (`glass: [x, bottomRow, w, h]`). It shows the page reversed, live, which is exactly what the prism-less camera will keep.
