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
      id: 'camera',
      name: 'The camera',
      assumption: 'A moving thing is in one place.',
      text: 'Two ferries, and they never meet. Someone left a camera on the bench.',
      hint: 'Hold <kbd>F</kbd> to open the shutter, let go to step into the photograph · <kbd>Space</kbd> back to the moving world · <kbd>Z</kbd> undo',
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
      text: 'Paris, 1838. The street was busy, but Daguerre\'s plate needed minutes: everyone who kept moving vanished from it.',
      hint: 'Hold <kbd>F</kbd> longer for a longer exposure · <kbd>Q</kbd> <kbd>E</kbd> step time backwards and forwards, <kbd>Space</kbd> lets it run again',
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
        { label: 'only 1-frame photos', opts: { allow: { maxE: 1 } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'rain',
      name: 'Rain',
      assumption: 'Empty air is empty.',
      text: 'The wall is too high to climb, and it is only raining.',
      hint: 'There is no jump: you climb by walking into a block with room above it · <kbd>Q</kbd> <kbd>E</kbd> step time to the right moment, then tap <kbd>F</kbd>',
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
        { label: 'no 1-frame photo', opts: { allow: { minE: 2 } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'loiterer',
      name: 'The loiterer',
      assumption: 'The longer the exposure, the more people vanish.',
      text: 'The guard keeps his post. He only steps away for a moment.',
      hint: 'Long exposures erase what moves, not what stays',
      map: [
        '#########.#####',
        '#########.#####',
        '#.............#',
        '#S............G',
        '###############',
      ],
      objects: [
        { type: 'dark', kind: 'walker', shape: PERSON, path: pingpong([3, 3], [7, 3]) },
        { type: 'dark', kind: 'guard', shape: PERSON, path: stay([9, 3], 7).concat([[9, 2], [9, 1], [9, 2]]) },
      ],
      checks: [
        { label: 'no camera', opts: { allow: { camera: false } }, expect: 'unsolvable' },
        { label: 'only 1-frame photos', opts: { allow: { maxE: 1 } }, expect: 'unsolvable' },
      ],
    },
    {
      id: 'double',
      name: 'Double exposure',
      assumption: 'A photograph is one moment.',
      text: 'Expose too long and the lift lantern walls off the bridge. Your camera can now expose the same plate twice.',
      hint: 'In a photograph: <kbd>Q</kbd> <kbd>E</kbd> choose another moment, then hold <kbd>F</kbd> to add it to the plate',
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
      hint: 'A double exposure counts every frame on the plate',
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
        { label: 'a single photo', opts: { maxPhotos: 1 }, expect: 'unsolvable' },
      ],
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = levels;
  else root.LX_LEVELS = levels;
})(typeof window !== 'undefined' ? window : globalThis);
