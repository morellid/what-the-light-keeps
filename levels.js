// Level definitions and story. Each level states the assumption it breaks
// (design method from docs/insight-game-principles.md) and the checks the
// solver runs to prove the a-ha can't be skipped (node solve.js).
//
// Story: Paris, 1839. The daguerreotypist Aubert has vanished; his son and apprentice
// (the player) finds his camera, whose silvered plate keeps every light that
// touches it. Each level opens with a line from his notebook.
//
// Map legend: '#' stone, '.' air, 'S' start, 'G' goal (the door).
// Objects: type 'light' (solid wherever it was in ANY chosen frame) or
// 'dark' (solid only where present in MORE THAN HALF the chosen frames).
// kind: drawing + live behaviour: 'lantern', 'walker', 'rain', 'sentry', 'kept'.
// Rain and 'kept' figures are not solid in the moving world, only on the plate.
// A path entry [x, y, 'back'] means the figure stepped off the walkway (visible, not solid).
(function (root) {
  'use strict';
  const LX = root.LX || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const { pingpong, line, stay, phase } = LX;
  const PERSON = [[0, 0], [0, -1]];
  const CEIL = [
    '##########',
    '##########',
    '##########',
    '#####.####',
    'S........G',
    '###....###',
    '###....###',
  ];

  const levels = [
    {
      id: 'evening',
      name: 'Evening',
      assumption: 'This is an ordinary platformer.',
      story: "Paris, spring 1839. Your father, the daguerreotypist Aubert, has not come home for three nights. He has missed dinners before, for a plate, but never three nights. The lamplighters are still out. Ride their lanterns to his studio.",
      note: '',
      text: '',
      hint: '<kbd>←</kbd> <kbd>→</kbd> walk · no jumping: walk into a block with room above it to climb · lanterns carry you',
      tips: ["Lanterns are moving platforms: stand on one and wait for it to carry you.", "Ride the low ferry right, then step onto the lift and let it take you up.", "At the top, walk into the ledge: you climb any single step that has free space above it."],
      map: [
        '............',
        '............',
        '.........G..',
        '.........###',
        'S........###',
        '###......###',
        '###......###',
      ],
      objects: [
        { type: 'light', path: pingpong([3, 5], [7, 5]) },
        { type: 'light', path: pingpong([8, 5], [8, 3]) },
      ],
      allow: { camera: false },
      checks: [{ label: 'no camera (a normal level)', opts: { allow: { camera: false } }, expect: 'solvable' }],
    },
    {
      id: 'snapshot',
      name: 'The plate',
      assumption: 'Empty air is empty.',
      story: "The studio is empty. His coat is on the hook, his camera is still rolling, and its silvered plate is warm. On the bench lies his notebook. You have never been allowed to read it. Outside, it has started to rain.",
      note: '"The plate keeps every light that touches it. What it keeps, is."',
      text: 'The strip under the street holds the last frames the camera saw. Choose one, step inside it, and the rain stands still.',
      hint: '<kbd>Space</kbd> freezes this moment and puts you inside it · <kbd>Space</kbd> again steps back out · click an earlier frame on the strip (or <kbd>Q</kbd> <kbd>E</kbd>) to pick another moment',
      tips: ["In the moving world the rain is just rain. On a plate it is solid.", "Walk up close to the rain and press Space: every drop in the air at that moment becomes a block.", "Pick a moment when the drops make a staircase up toward the door (Q / E try earlier frames), then climb it inside the photograph."],
      map: [
        '...........',
        '...........',
        '........G..',
        '.......####',
        '.......####',
        '.......####',
        '.S.....####',
        '###########',
      ],
      objects: [[4, 6], [4, 2], [5, 5], [5, 1], [6, 4], [6, 0]].map(([c, k]) =>
        ({ type: 'dark', kind: 'rain', path: phase(line([c, 0], [c, 6]), k) })),
      allow: { maxE: 1 },
      checks: [{ label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' }],
    },
    {
      id: 'trail',
      name: 'Trail',
      assumption: 'A moving thing is in one place.',
      story: "The canal ferries carry lanterns, and they never meet. Between the formulas, the notebook remembers you: \"Took the boy to the ferries tonight. He wanted to stay until the lamps went out.\"",
      note: '"A lantern that moves is not in one place. On the plate, it is in all of them."',
      text: 'Now you can stack several frames on one plate. Light is solid everywhere it was.',
      hint: 'Shift-click on the strip (or <kbd>Shift</kbd> <kbd>←</kbd> <kbd>→</kbd>) to use several frames · fewer frames of film beat par',
      tips: ["One frame shows each ferry in one place, so the gap stays open.", "A lantern is solid everywhere it was in any chosen frame: more frames, longer trail.", "Select a run of frames (shift-click, or Shift + ←) until the two trails join into one bridge, then walk across inside the photograph."],
      map: [
        '............',
        '............',
        '............',
        'S..........G',
        '###......###',
        '###......###',
      ],
      objects: [
        { type: 'light', path: pingpong([3, 4], [5, 4]) },
        { type: 'light', path: pingpong([6, 4], [8, 4]) },
      ],
      checks: [
        { label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' },
        { label: 'only 1-frame photos', opts: { allow: { maxE: 1 } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'boulevard',
      name: 'Boulevard du Temple',
      assumption: 'A long exposure only adds.',
      story: "Your father's most famous plate shows the Boulevard du Temple at noon: a busy street, and not one passer-by in it. You were there when he took it. You kept fidgeting, and he told you to stand still.",
      note: '"Only what stands still is kept."',
      text: 'People are dark: they stay solid only where they stood for more than half of the frames.',
      hint: 'More frames erase whoever keeps moving · par is lower than you think',
      tips: ["You will never get past him in the moving world. The camera has to remove him.", "People stay solid only where they stood in more than half of the frames: select several frames and he fades out.", "For par: one frame is enough, if it is a moment when he was already behind you. Follow him right, then look back along the strip."],
      map: [
        '##############',
        '##############',
        '#............#',
        '#S..........G#',
        '##############',
      ],
      objects: [{ type: 'dark', kind: 'walker', shape: PERSON, path: pingpong([4, 3], [9, 3]) }],
      checks: [{ label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' }],
    },
    {
      id: 'pontneuf',
      name: 'Pont Neuf',
      assumption: 'One exposure does one thing.',
      story: "The old bridge has a hole in it, and a man pacing on the far side who will not let you by. In the margin, in a shakier hand: \"I spend my days keeping moments, and I keep none of my own.\"",
      note: '"Light adds. People subtract. The same plate does both."',
      text: '',
      hint: 'One plate can keep the ferries and lose the crowd',
      tips: ["Two problems at once: a hole in the bridge, and a man who will not let you by.", "More frames turn the ferries into a bridge, and the same frames make the pacing man fade.", "Select 3 frames in a row and check the preview: the bridge is whole and the man is gone. Then walk to the door."],
      map: [
        '################',
        '################',
        '#..............#',
        '#S............G#',
        '####......######',
        '####......######',
      ],
      objects: [
        { type: 'light', path: pingpong([4, 4], [6, 4]) },
        { type: 'light', path: pingpong([7, 4], [9, 4]) },
        { type: 'dark', kind: 'walker', shape: PERSON, path: phase(pingpong([10, 3], [13, 3]), 3) },
      ],
      checks: [
        { label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' },
        { label: 'only 1-frame photos', opts: { allow: { maxE: 1 } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'return',
      name: 'Return',
      assumption: 'You leave a photograph where you entered it.',
      story: "His rooms are above the canal, up a lift that only works in the living city. You have not climbed these stairs since your mother died.",
      note: '"A plate is a door, not a home. Step out where you need to be."',
      text: 'In a photograph the lift is only a pillar of light.',
      hint: 'Space steps out of the photograph wherever you are standing in it',
      tips: ["No single photograph reaches the door. Use the photograph for part of the way and the living city for the rest.", "Space steps you out exactly where you stand inside the photograph, even over a gap.", "Make a 2-frame photograph that bridges the first gap, walk to its far end, and step out there. Then walk to the lift and ride it up."],
      map: [
        '..............',
        '..............',
        '............G.',
        '...........###',
        '...........###',
        '...........###',
        'S..........###',
        '###.....##.###',
        '###.....##.###',
      ],
      objects: [
        { type: 'light', path: pingpong([3, 7], [4, 7]) },
        { type: 'light', path: phase(pingpong([5, 7], [7, 7]), 2) },
        { type: 'light', path: pingpong([10, 7], [10, 3]) },
      ],
      checks: [
        { label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'double',
      name: 'Two moments',
      assumption: 'A photograph is one moment.',
      story: "Under the arcade the lift lantern walls off the bridge whenever you use too many frames. The notebook: \"If a plate can hold two moments, could it hold her, and me beside her?\"",
      note: '"Nothing says a plate may hold only one moment."',
      text: 'Now you can stack two separate runs of frames on the same plate.',
      hint: '<kbd>⌘</kbd>-click (or <kbd>Tab</kbd>) on the strip to start a second run of frames',
      tips: ["Too many frames and the rising lantern walls off your way.", "A plate can hold two separate moments: ⌘-click (or Tab) adds a second run.", "Ride the ferry partway, then pick two single frames: one with the ferry at the far end of the gap, and one where the lift is low, a step to stand on rather than a wall."],
      map: CEIL,
      objects: [
        { type: 'light', path: pingpong([3, 5], [6, 5]) },
        { type: 'light', path: phase(pingpong([5, 3], [5, 6]), 3) },
      ],
      allow: { double: true },
      checks: [{ label: 'no second run', opts: { allow: { double: false } }, expect: 'unsolvable' }],
    },
    {
      id: 'ghost',
      name: 'The watchman',
      assumption: 'Someone standing still cannot be erased.',
      story: "The night watchman at the bridge hardly ever leaves his post. He remembers your father: \"Asked me to stand still for him. Said he wanted to know how long it takes to be kept.\"",
      note: '"Half there is not there."',
      text: '',
      hint: 'Every frame on the plate counts, from both runs',
      tips: ["The watchman never walks, so a long exposure only makes him more solid.", "Once in a while he steps back into his box. A frame from that moment has no watchman in it.", "Ride the ferry to the far end, where it waits beside him, and press Space. Then ⌘-click (or Tab) the frame on the strip where his box is empty. He is in one of your two frames, and half there is not there: he is gone. Walk to the door."],
      map: [
        '............',
        '............',
        '............',
        '............',
        'S..........G',
        '###....#####',
        '###....#####',
      ],
      objects: [
        // the ferry waits 3 frames at the far end, so the moment beside the watchman is easy to catch
        { type: 'light', path: [[3, 5], [4, 5], [5, 5], [6, 5], [6, 5], [6, 5], [5, 5], [4, 5]] },
        { type: 'dark', kind: 'sentry', shape: [[0, 0], [0, -1], [0, -2]], path: [[7, 4, 'back']].concat(stay([7, 4], 7)) },
      ],
      allow: { double: true },
      checks: [{ label: 'no second run', opts: { allow: { double: false } }, expect: 'unsolvable' }],
    },
    {
      id: 'aubert',
      name: 'The man who stood still',
      assumption: 'The kept are gone.',
      story: "At the bootblack's stand on the boulevard, a pale man has stood for three days and nobody sees him. It is your father. He stood still so long that the plate kept him. Outside a photograph he is only a reflection, and he cannot turn his head to look at you.",
      note: '"What it keeps, is."',
      text: '',
      hint: 'Inside a photograph, what the plate keeps is solid enough to climb',
      tips: ["In the moving world your father and the bootblack are only reflections: you walk straight through them.", "Inside a photograph, what the plate keeps is solid. The two of them are a staircase.", "Get past the walkers first (freeze a moment when they are not in your way, walk, step out). Then freeze again beside the bootblack and climb him and your father to the ledge."],
      map: [
        '................',
        '................',
        '..............G.',
        '.............###',
        '.............###',
        'S............###',
        '################',
      ],
      objects: [
        { type: 'dark', kind: 'walker', shape: PERSON, path: pingpong([3, 5], [8, 5]) },
        { type: 'dark', kind: 'walker', shape: PERSON, path: phase(pingpong([3, 5], [8, 5]), 5) },
        { type: 'dark', kind: 'kept', path: stay([11, 5], 1) },
        { type: 'dark', kind: 'kept', shape: PERSON, path: stay([12, 5], 1) },
      ],
      checks: [{ label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' }],
      ending: "Your father climbs down out of the silver, slowly, like a man after a long sleep. He looks at you for a long time, the way he only ever looked at his plates. \"I wanted to keep one moment forever,\" he says. \"I picked the wrong one.\" Then, carefully, as if he has forgotten how: \"Walk home with me.\"",
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = levels;
  else root.LX_LEVELS = levels;
})(typeof window !== 'undefined' ? window : globalThis);
