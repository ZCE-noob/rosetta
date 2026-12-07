# Source

`p5-editor/` is the sketch exported from the p5.js Web Editor — the same code as
`../sketch.js`, without the Chinese comments. `index.html` there loads p5 2.4 and
p5.sound from a CDN; the published piece uses `../lib/p5.min.js` (1.11.2) and does
not load p5.sound, because p5.sound stalls this sketch's preload.

`p5-editor-export.zip` is the untouched download.
