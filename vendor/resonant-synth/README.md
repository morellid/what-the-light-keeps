# Resonant Synth (vendored Web build)

Davide's modal synth ([morellid/resonant-synth](https://github.com/morellid/resonant-synth)): its C++ core compiled to WebAssembly, the AudioWorklet processor and the JavaScript API. MIT (see LICENSE). Copied unchanged from `morellid/process-music` `src/vendor/resonant-synth/` (built from resonant-synth commit `543de50`). Do not edit here: change the synth in its own repository and copy a new build.

The game loads it with a dynamic `import()` from `audio.js`, so it needs to be served over http(s), not opened as a file.
