// Level definitions for Seaside Hunt v2: three richly painted scenes,
// rising difficulty (8 / 10 / 12 differences). Each difference is a
// circle (x, y, r) in panel coordinates (560x420); circles never overlap.
// kind describes how panel B differs from panel A; scene.js paints both.

export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    id: "lantern-night",
    name: "Lantern Night Market",
    theme: "night",
    timeLimit: 160,
    hints: 3,
    diffs: [
      { id: "moon-phase", x: 452, y: 72, r: 30, kind: "shape", label: "The moon became a crescent" },
      { id: "lantern-color", x: 150, y: 210, r: 34, kind: "color", label: "The big lantern changed color" },
      { id: "awning-color", x: 110, y: 356, r: 34, kind: "color", label: "The stall awning changed color" },
      { id: "bunting-flag", x: 292, y: 118, r: 28, kind: "color", label: "A bunting flag changed color" },
      { id: "stars-extra", x: 82, y: 64, r: 26, kind: "extra", label: "Extra stars appeared" },
      { id: "lantern-gone", x: 398, y: 196, r: 26, kind: "missing", label: "A hanging lantern is missing" },
      { id: "lights-count", x: 250, y: 262, r: 30, kind: "count", label: "Two string lights went dark" },
      { id: "fan-color", x: 492, y: 322, r: 28, kind: "color", label: "The paper fan changed color" },
    ],
  },
  {
    id: "seaside-morning",
    name: "Seaside Morning",
    theme: "morning",
    timeLimit: 180,
    hints: 3,
    diffs: [
      { id: "cloud-gone", x: 392, y: 66, r: 38, kind: "missing", label: "A cloud is missing" },
      { id: "sail-color", x: 186, y: 238, r: 34, kind: "color", label: "The big sail changed color" },
      { id: "flag-color", x: 476, y: 118, r: 27, kind: "color", label: "The lighthouse flag changed color" },
      { id: "ball-color", x: 292, y: 366, r: 25, kind: "color", label: "The beach ball changed color" },
      { id: "bird-extra", x: 112, y: 88, r: 27, kind: "extra", label: "An extra bird appeared" },
      { id: "umbrella-color", x: 392, y: 336, r: 38, kind: "color", label: "The umbrella changed color" },
      { id: "bucket-gone", x: 84, y: 376, r: 27, kind: "missing", label: "The bucket is missing" },
      { id: "crab-color", x: 208, y: 392, r: 24, kind: "color", label: "The crab changed color" },
      { id: "boat-extra", x: 322, y: 250, r: 26, kind: "extra", label: "An extra little boat appeared" },
      { id: "towel-color", x: 350, y: 396, r: 22, kind: "color", label: "The towel changed color" },
    ],
  },
  {
    id: "sunset-harbor",
    name: "Sunset Harbor",
    theme: "sunset",
    timeLimit: 210,
    hints: 3,
    diffs: [
      { id: "sun-shrink", x: 280, y: 234, r: 28, kind: "shape", label: "The setting sun shrank" },
      { id: "sun-reflection", x: 280, y: 282, r: 20, kind: "extra", label: "Sunlight sparkles on the water" },
      { id: "cloud-small-gone", x: 496, y: 36, r: 24, kind: "missing", label: "A small cloud is missing" },
      { id: "bird-flock", x: 342, y: 140, r: 26, kind: "extra", label: "Two more birds joined the flock" },
      { id: "sail-color", x: 186, y: 238, r: 34, kind: "color", label: "The big sail changed color" },
      { id: "flag-color", x: 476, y: 118, r: 27, kind: "color", label: "The lighthouse flag changed color" },
      { id: "lamp-lit", x: 504, y: 278, r: 24, kind: "color", label: "The harbor lamp is lit" },
      { id: "castle-flag", x: 498, y: 340, r: 22, kind: "color", label: "A sandcastle flag changed color" },
      { id: "gull-gone", x: 150, y: 334, r: 24, kind: "missing", label: "The seagull walked away" },
      { id: "starfish-color", x: 240, y: 406, r: 20, kind: "color", label: "The starfish changed color" },
      { id: "coconut-extra", x: 50, y: 318, r: 20, kind: "extra", label: "An extra coconut appeared" },
      { id: "boat-extra", x: 120, y: 262, r: 24, kind: "extra", label: "An extra little boat appeared" },
    ],
  },
];

// Returns the unfound difference whose circle contains (x, y), else null.
export function hitTest(level, foundIds, x, y) {
  for (const d of level.diffs) {
    if (foundIds.has(d.id)) continue;
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return d;
  }
  return null;
}

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
