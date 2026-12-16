// Level definitions for Seaside Hunt: three scenes, rising difficulty.
// Each difference is a circle (x, y, r) in panel coordinates (560x420).
// kind describes how panel B differs from panel A; scene.js paints both.

export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    id: "seaside-morning",
    name: "Seaside Morning",
    theme: "morning",
    timeLimit: 150,
    hints: 3,
    diffs: [
      { id: "cloud-gone", x: 392, y: 66, r: 40, kind: "missing", label: "A cloud is missing" },
      { id: "sail-color", x: 186, y: 238, r: 36, kind: "color", label: "The big sail changed color" },
      { id: "flag-color", x: 476, y: 118, r: 28, kind: "color", label: "The lighthouse flag changed color" },
      { id: "ball-color", x: 292, y: 366, r: 26, kind: "color", label: "The beach ball changed color" },
      { id: "bird-extra", x: 112, y: 88, r: 28, kind: "extra", label: "An extra bird appeared" },
      { id: "umbrella-color", x: 392, y: 336, r: 40, kind: "color", label: "The umbrella changed color" },
      { id: "bucket-gone", x: 84, y: 376, r: 28, kind: "missing", label: "The bucket is missing" },
    ],
  },
  {
    id: "park-afternoon",
    name: "Park Afternoon",
    theme: "park",
    timeLimit: 150,
    hints: 3,
    diffs: [
      { id: "cloud-gone", x: 392, y: 66, r: 40, kind: "missing", label: "A cloud is missing" },
      { id: "apples-fewer", x: 140, y: 172, r: 38, kind: "count", label: "Two apples are missing" },
      { id: "flag-color", x: 476, y: 118, r: 28, kind: "color", label: "The tree flag changed color" },
      { id: "ball-color", x: 292, y: 366, r: 26, kind: "color", label: "The ball changed color" },
      { id: "bird-extra", x: 112, y: 88, r: 28, kind: "extra", label: "An extra bird appeared" },
      { id: "kite-color", x: 330, y: 113, r: 32, kind: "color", label: "The kite changed color" },
      { id: "cat-color", x: 352, y: 376, r: 30, kind: "color", label: "The cat changed color" },
      { id: "flowers-color", x: 210, y: 384, r: 28, kind: "color", label: "The flowers changed color" },
    ],
  },
  {
    id: "sunset-harbor",
    name: "Sunset Harbor",
    theme: "sunset",
    timeLimit: 180,
    hints: 3,
    diffs: [
      { id: "cloud-gone", x: 392, y: 66, r: 40, kind: "missing", label: "A cloud is missing" },
      { id: "sail-color", x: 186, y: 238, r: 36, kind: "color", label: "The big sail changed color" },
      { id: "flag-color", x: 476, y: 118, r: 28, kind: "color", label: "The lighthouse flag changed color" },
      { id: "ball-color", x: 292, y: 366, r: 26, kind: "color", label: "The beach ball changed color" },
      { id: "bird-extra", x: 112, y: 88, r: 28, kind: "extra", label: "An extra bird appeared" },
      { id: "umbrella-color", x: 392, y: 336, r: 40, kind: "color", label: "The umbrella changed color" },
      { id: "bucket-gone", x: 84, y: 376, r: 28, kind: "missing", label: "The bucket is missing" },
      { id: "stars-extra", x: 70, y: 60, r: 26, kind: "extra", label: "Extra stars appeared" },
      { id: "lamp-lit", x: 504, y: 288, r: 28, kind: "color", label: "The harbor lamp is lit" },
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
