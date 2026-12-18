// Level definitions. Each level states the assumption it breaks first
// (design method from docs/insight-game-principles.md).
//
// Map legend: '#' stone, '.' air, 'S' start, 'G' goal (the door).
// Objects: type 'light' (burns a trail: union over exposed frames) or
// 'dark' (solid only where present > half the exposed frames).
// shape: cells relative to the path position (e.g. a 2-tall person).
(function (root) {
  'use strict';
  const LX = root.LX || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const { pingpong, line, stay, phase } = LX;
  const PERSON = [[0, 0], [0, -1]];

  const levels = [
    {
      id: 'snapshot',
      name: '1. Snapshot',
      assumption: 'You wait for the right moment.',
      text: 'The lantern rises and falls in the gap. You do not wait for it: drag the shutter to choose the moment, then press Space to take the photo.',
      map: [
        '...........',
        '...........',
        '...........',
        'S.........G',
        '#####.#####',
        '#####.#####',
        '#####.#####',
      ],
      objects: [{ type: 'light', name: 'lantern', path: pingpong([5, 0], [5, 6]) }],
      allow: { maxE: 1 },
      initialShot: [[0, 1]],
      mustFail: [],
    },
    {
      id: 'trail',
      name: '2. Trail',
      assumption: 'A moving thing is in one place.',
      text: 'One lantern cannot be four stones. Lengthen the exposure.',
      map: [
        '............',
        '............',
        '............',
        'S..........G',
        '###....#####',
        '###....#####',
        '###....#####',
      ],
      objects: [{ type: 'light', name: 'lantern', path: pingpong([3, 4], [6, 4]) }],
      initialShot: [[0, 1]],
      mustFail: [{ label: 'exposure > 1', allow: { maxE: 1 } }],
    },
    {
      id: 'boulevard',
      name: '3. Boulevard du Temple',
      assumption: 'Long exposure only adds.',
      text: 'Paris, 1838. The street was full of people, but the plate took minutes: only a man standing still to have his boots shined was recorded. This camera\'s shutter is stuck; only the exposure length changes.',
      map: [
        '##############',
        '##############',
        '#............#',
        '#S..........G#',
        '##############',
      ],
      objects: [{ type: 'dark', name: 'walker', shape: PERSON, path: pingpong([4, 3], [9, 3]) }],
      allow: { fixedT: 0 },
      initialShot: [[0, 1]],
      mustFail: [{ label: 'exposure > 1', allow: { maxE: 1 } }],
    },
    {
      id: 'rain',
      name: '4. Rain',
      assumption: 'Empty space is empty.',
      text: 'The tower is too high. Is the air really empty?',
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
      objects: [
        { type: 'dark', name: 'rain', path: phase(line([4, 0], [4, 6]), 6) },
        { type: 'dark', name: 'rain', path: phase(line([4, 0], [4, 6]), 2) },
        { type: 'dark', name: 'rain', path: phase(line([5, 0], [5, 6]), 5) },
        { type: 'dark', name: 'rain', path: phase(line([5, 0], [5, 6]), 1) },
        { type: 'dark', name: 'rain', path: phase(line([6, 0], [6, 6]), 4) },
        { type: 'dark', name: 'rain', path: phase(line([6, 0], [6, 6]), 0) },
      ],
      initialShot: [[0, 7]],
      mustFail: [{ label: 'exposure < 2', allow: { minE: 2 } }],
    },
    {
      id: 'loiterer',
      name: '5. The loiterer',
      assumption: 'The longer the exposure, the more people vanish.',
      text: 'The guard keeps his post most of the time. The shutter is stuck again.',
      map: [
        '#########.#####',
        '#########.#####',
        '#.............#',
        '#S............G',
        '###############',
      ],
      objects: [
        { type: 'dark', name: 'walker', shape: PERSON, path: pingpong([3, 3], [7, 3]) },
        { type: 'dark', name: 'guard', shape: PERSON,
          path: stay([9, 3], 7).concat([[9, 2], [9, 1], [9, 2]]) },
      ],
      allow: { fixedT: 7 },
      initialShot: [[7, 1]],
      mustFail: [
        { label: 'exposure > 1', allow: { maxE: 1 } },
        { label: 'an exposure under 8 frames', allow: { minE: 8 } },
      ],
    },
    {
      id: 'footing',
      name: '6. Footing',
      assumption: 'You must cross in one photograph.',
      text: 'The lift lantern walls off the bridge if you expose too long. Take a photo, walk, take another. Whatever you stand on must be in the next photo too.',
      map: [
        '##########',
        '##########',
        '##########',
        '#####.####',
        'S........G',
        '###....###',
        '###....###',
      ],
      objects: [
        { type: 'light', name: 'lantern', path: pingpong([3, 5], [6, 5]) },
        { type: 'light', name: 'lift', path: phase(pingpong([5, 3], [5, 6]), 1) },
      ],
      initialShot: [[0, 1]],
      mustFail: [{ label: 'a second photo', maxShots: 1 }],
    },
    {
      id: 'gaps',
      name: '7. Double exposure',
      assumption: 'A photograph is one continuous moment.',
      text: 'New: a second exposure on the same plate (Tab switches between them). Two separate moments, one image.',
      map: [
        '##########',
        '##########',
        '##########',
        '#####.####',
        'S........G',
        '###....###',
        '###....###',
      ],
      objects: [
        { type: 'light', name: 'lantern', path: pingpong([3, 5], [6, 5]) },
        { type: 'light', name: 'lift', path: phase(pingpong([5, 3], [5, 6]), 3) },
      ],
      allow: { double: true },
      initialShot: [[0, 1]],
      mustFail: [{ label: 'double exposure', allow: { double: false } }],
    },
    {
      id: 'ghost',
      name: '8. Ghost',
      assumption: 'Someone standing still cannot be erased.',
      text: 'The sentry blinks out of the world for one frame in six. In a double exposure he is only half there.',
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
        { type: 'light', name: 'lantern', path: pingpong([3, 5], [6, 5]) },
        { type: 'dark', name: 'sentry', shape: [[0, 0], [0, -1], [0, -2]],
          path: [[7, -9]].concat(stay([7, 4], 5)) },
      ],
      allow: { double: true },
      initialShot: [[0, 1]],
      mustFail: [
        { label: 'double exposure', allow: { double: false } },
        { label: 'a second photo', maxShots: 1 },
      ],
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = levels;
  else root.LX_LEVELS = levels;
})(typeof window !== 'undefined' ? window : globalThis);
