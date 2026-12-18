// Level definitions. Each level states the assumption it breaks
// (design method from docs/insight-game-principles.md) and the checks the
// solver runs to prove the lesson can't be skipped (node solve.js).
//
// Map legend: '#' stone, '.' air, 'S' start, 'G' goal (the door).
// Objects: type 'light' (burns a trail: union over exposed frames) or
// 'dark' (solid only where present > half the exposed frames).
// kind: drawing + live behaviour ('lantern', 'walker', 'rain', 'sentry', 'guard').
// Rain is not solid in the moving world; only a photo freezes it.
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
      text: 'The lamplighters keep their lanterns moving all night. Ride them to the door.',
      hint: '<kbd>←</kbd> <kbd>→</kbd> walk (you can climb one step) · lanterns carry you',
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
      checks: [{ label: 'no rewinding (a normal level)', opts: { noRewind: true }, expect: 'solvable' }],
    },
    {
      id: 'snapshot',
      name: 'The camera',
      assumption: 'Empty air is empty.',
      text: 'Your grandfather\'s camera never stops rolling: the strip under the picture keeps every frame of the street. Choose one frame and step inside it. In a photograph the rain stands still, and what stands still is solid.',
      hint: 'Click a frame on the strip (or <kbd>Q</kbd> <kbd>E</kbd>) to preview it · <kbd>F</kbd> step inside · <kbd>Space</kbd> step back out · no jumping: walk into a block with room above it to climb',
      allow: { maxE: 1 },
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
      checks: [
        { label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'trail',
      name: 'Trail',
      assumption: 'A moving thing is in one place.',
      text: 'Two ferries, and they never meet. The camera can now stack several frames on one plate: a lantern leaves a trail of light everywhere it passed, and light is solid.',
      hint: 'Drag across the strip (or <kbd>W</kbd> <kbd>S</kbd>) to use several frames · <kbd>F</kbd> step inside · fewer frames beat par',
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
      text: 'Paris, 1838. The street was busy, but Daguerre\'s plate needed minutes: everyone who kept moving vanished from it. People are dark: they only stay solid where they stood for more than half the frames.',
      hint: 'More frames erase whoever keeps moving · par is lower than you think',
      map: [
        '##############',
        '##############',
        '#............#',
        '#S..........G#',
        '##############',
      ],
      objects: [{ type: 'dark', kind: 'walker', shape: PERSON, path: pingpong([4, 3], [9, 3]) }],
      checks: [
        { label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'double',
      name: 'Double exposure',
      assumption: 'A photograph is one moment.',
      text: 'Use too many frames and the lift lantern walls off the bridge. The camera can now stack two separate runs of frames on the same plate.',
      hint: 'Shift-click or <kbd>Tab</kbd> on the strip to start a second run of frames',
      map: CEIL,
      objects: [
        { type: 'light', path: pingpong([3, 5], [6, 5]) },
        { type: 'light', path: phase(pingpong([5, 3], [5, 6]), 3) },
      ],
      allow: { double: true },
      checks: [
        { label: 'no double exposure', opts: { allow: { double: false } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'ghost',
      name: 'Ghost',
      assumption: 'Someone standing still cannot be erased.',
      text: 'The sentry hardly ever leaves his post. Once in a while he steps back into his box.',
      hint: 'Every frame on the plate counts, from both runs',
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
        { type: 'light', path: pingpong([3, 5], [6, 5]) },
        { type: 'dark', kind: 'sentry', shape: [[0, 0], [0, -1], [0, -2]], path: [[7, 4, 'back']].concat(stay([7, 4], 5)) },
      ],
      allow: { double: true },
      checks: [
        { label: 'no double exposure', opts: { allow: { double: false } }, expect: 'unsolvable' },
      ],
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = levels;
  else root.LX_LEVELS = levels;
})(typeof window !== 'undefined' ? window : globalThis);
