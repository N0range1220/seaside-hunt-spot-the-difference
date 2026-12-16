// Scene painting for Seaside Hunt. Every scene is drawn twice per frame:
// variant "A" is the reference picture, variant "B" applies the level's
// differences. Decoys (shells, waves, spare clouds) are identical in both.

import { PANEL_W, PANEL_H } from "./levels.js";

function disc(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function paintCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 40 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 26 * s, y + 6 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 28 * s, y + 6 * s, 28 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintBird(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 8, y, 8, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 8, y, 8, Math.PI * 1.05, Math.PI * 1.9);
  ctx.stroke();
}

function paintSky(ctx, theme) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  if (theme === "morning") {
    g.addColorStop(0, "#8fd4ff");
    g.addColorStop(0.52, "#dff5ff");
    g.addColorStop(0.53, "#ffeec4");
    g.addColorStop(1, "#ffdc96");
  } else if (theme === "park") {
    g.addColorStop(0, "#a5dcff");
    g.addColorStop(0.48, "#e9fbe4");
    g.addColorStop(0.49, "#b2e292");
    g.addColorStop(1, "#7fc96c");
  } else {
    g.addColorStop(0, "#4a3f7d");
    g.addColorStop(0.42, "#d97b9c");
    g.addColorStop(0.6, "#ffb37a");
    g.addColorStop(0.61, "#8a6488");
    g.addColorStop(1, "#63496e");
  }
  box(ctx, 0, 0, PANEL_W, PANEL_H, g);
  if (theme === "sunset") {
    disc(ctx, 280, 238, 52, "rgba(255,210,122,.28)");
    disc(ctx, 280, 238, 34, "#ffd27a");
  } else {
    disc(ctx, 70, 62, 38, "rgba(255,217,77,.25)");
    disc(ctx, 70, 62, 25, "#ffd94d");
  }
}

function paintStars(ctx, extra) {
  const base = [[70, 60], [120, 40], [210, 30], [470, 36], [520, 80]];
  const more = [[92, 46], [52, 44], [84, 78]];
  for (const [x, y] of base) disc(ctx, x, y, 2.2, "#fff6c9");
  if (extra) for (const [x, y] of more) disc(ctx, x, y, 2.6, "#fff6c9");
}

function paintSea(ctx, theme) {
  box(ctx, 0, 232, PANEL_W, 66, theme === "sunset" ? "#96709f" : "#3fb0e6");
  ctx.strokeStyle = "rgba(255,255,255,.6)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 248 + row * 18;
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 14) {
      ctx.lineTo(x, y + Math.sin(x / 30 + row * 1.7) * 2.6);
    }
    ctx.stroke();
  }
  if (theme === "sunset") {
    ctx.fillStyle = "rgba(255,210,122,.35)";
    ctx.fillRect(252, 240, 56, 52);
  }
}

function paintBoat(ctx, sailColor) {
  tri(ctx, 138, 268, 212, 268, 194, 286, "#8a5a33");
  box(ctx, 140, 264, 70, 6, "#6e4525");
  box(ctx, 173, 206, 4, 62, "#6e4525");
  tri(ctx, 177, 208, 177, 260, 214, 260, sailColor);
  tri(ctx, 173, 214, 173, 260, 146, 260, "#ffd9d2");
  disc(ctx, 168, 276, 3, "#fff");
  disc(ctx, 188, 276, 3, "#fff");
}

function paintLighthouse(ctx, flagColor, lampLit, theme) {
  box(ctx, 458, 174, 32, 102, "#ffffff");
  box(ctx, 458, 196, 32, 14, "#e64545");
  box(ctx, 458, 228, 32, 14, "#e64545");
  tri(ctx, 452, 174, 496, 174, 474, 152, "#2f4a63");
  disc(ctx, 474, 184, 6, "#ffd94d");
  box(ctx, 472, 112, 4, 42, "#44586c");
  tri(ctx, 476, 113, 504, 122, 476, 131, flagColor);
  box(ctx, 468, 252, 12, 24, "#2f4a63");
  if (theme === "sunset") {
    box(ctx, 501, 276, 5, 40, "#2c2440");
    if (lampLit) disc(ctx, 504, 268, 20, "rgba(255,233,163,.4)");
    disc(ctx, 504, 268, 8, lampLit ? "#ffe9a3" : "#6b5a8a");
  }
}

function paintBeachProps(ctx, variant, has) {
  const B = variant === "B";
  // umbrella
  box(ctx, 390, 332, 5, 52, "#8a5a33");
  ctx.beginPath();
  ctx.arc(392, 340, 46, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = B && has("umbrella-color") ? "#2ec4b6" : "#ff7a59";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(392, 340, 46, Math.PI, 0);
  ctx.lineTo(392, 340);
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.fill();
  // towel
  box(ctx, 330, 386, 90, 16, "#4db8e8");
  box(ctx, 330, 392, 90, 4, "#ffffff");
  // ball
  disc(ctx, 292, 366, 15, B && has("ball-color") ? "#3f7fe0" : "#e64545");
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(292, 366, 15, 0.4, 2.2);
  ctx.stroke();
  // bucket
  if (!(B && has("bucket-gone"))) {
    ctx.fillStyle = "#3f7fe0";
    ctx.beginPath();
    ctx.moveTo(68, 360);
    ctx.lineTo(100, 360);
    ctx.lineTo(94, 390);
    ctx.lineTo(74, 390);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2f4a63";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(84, 360, 15, Math.PI, 0);
    ctx.stroke();
    disc(ctx, 84, 356, 6, "#ffdc96");
  }
  // sandcastle decoy, identical in both panels
  box(ctx, 458, 372, 34, 22, "#f4c97e");
  box(ctx, 452, 360, 12, 34, "#f4c97e");
  box(ctx, 486, 360, 12, 34, "#f4c97e");
  tri(ctx, 450, 360, 466, 360, 458, 350, "#e8a94f");
  tri(ctx, 484, 360, 500, 360, 492, 350, "#e8a94f");
  box(ctx, 470, 382, 10, 12, "#c98d45");
  // crab decoy
  disc(ctx, 208, 392, 9, "#ff8f6b");
  disc(ctx, 200, 386, 4, "#ff8f6b");
  disc(ctx, 216, 386, 4, "#ff8f6b");
  disc(ctx, 204, 390, 1.8, "#17324a");
  disc(ctx, 212, 390, 1.8, "#17324a");
  // decoy shells and starfish, identical in both panels
  disc(ctx, 176, 392, 5, "#fff");
  disc(ctx, 470, 384, 5, "#ffd9d2");
  disc(ctx, 140, 372, 4, "#fff");
  disc(ctx, 505, 398, 4, "#fff");
  ctx.fillStyle = "#ffb37a";
  ctx.beginPath();
  ctx.arc(222, 398, 6, 0, Math.PI * 2);
  ctx.fill();
}

function paintParkProps(ctx, variant, has) {
  const B = variant === "B";
  // winding path
  ctx.fillStyle = "#ecd9a8";
  ctx.beginPath();
  ctx.moveTo(232, PANEL_H);
  ctx.lineTo(292, 222);
  ctx.lineTo(330, 222);
  ctx.lineTo(392, PANEL_H);
  ctx.fill();
  // apple tree
  box(ctx, 132, 208, 16, 84, "#7a4a2b");
  disc(ctx, 140, 172, 52, "#3e9e4f");
  disc(ctx, 106, 194, 34, "#4cb35e");
  disc(ctx, 174, 194, 34, "#4cb35e");
  const apples = B && has("apples-fewer")
    ? [[122, 160], [158, 178]]
    : [[122, 160], [158, 178], [140, 146], [112, 186], [168, 162]];
  for (const [x, y] of apples) {
    disc(ctx, x, y, 7, "#e64545");
    disc(ctx, x - 2, y - 2, 2, "#ffb3b3");
  }
  // second tree with flag
  box(ctx, 466, 220, 14, 72, "#7a4a2b");
  disc(ctx, 473, 188, 42, "#3e9e4f");
  box(ctx, 472, 108, 4, 40, "#44586c");
  tri(ctx, 476, 109, 502, 118, 476, 127, B && has("flag-color") ? "#3f7fe0" : "#ff7a59");
  // kite
  const kiteA = B && has("kite-color") ? "#7a5af8" : "#ffcf3f";
  const kiteB = B && has("kite-color") ? "#2ec4b6" : "#ff7a59";
  tri(ctx, 330, 84, 356, 113, 330, 142, kiteA);
  tri(ctx, 330, 84, 330, 142, 304, 113, kiteB);
  ctx.strokeStyle = "#2f4a63";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(330, 142);
  ctx.quadraticCurveTo(316, 178, 332, 210);
  ctx.stroke();
  disc(ctx, 322, 168, 3, kiteB);
  disc(ctx, 330, 188, 3, kiteA);
  // bench
  box(ctx, 238, 310, 106, 9, "#8a5a33");
  box(ctx, 238, 292, 106, 7, "#a06a3d");
  box(ctx, 246, 319, 9, 24, "#6e4525");
  box(ctx, 328, 319, 9, 24, "#6e4525");
  // cat
  const catCol = B && has("cat-color") ? "#9aa7b4" : "#f2a65a";
  ctx.fillStyle = catCol;
  ctx.beginPath();
  ctx.ellipse(352, 380, 19, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, 368, 370, 10, catCol);
  tri(ctx, 360, 364, 364, 354, 368, 364, catCol);
  tri(ctx, 370, 364, 374, 354, 378, 364, catCol);
  ctx.strokeStyle = catCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(336, 374, 10, Math.PI * 0.6, Math.PI * 1.7);
  ctx.stroke();
  // flower bed
  const fl = B && has("flowers-color") ? "#ff5f8f" : "#ffffff";
  for (const [x, y] of [[192, 388], [210, 380], [228, 390], [176, 396], [244, 398]]) {
    disc(ctx, x, y, 6, fl);
    disc(ctx, x, y, 2.4, "#ffd94d");
  }
  // ball
  disc(ctx, 292, 366, 15, B && has("ball-color") ? "#3f7fe0" : "#e64545");
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(292, 366, 15, 0.4, 2.2);
  ctx.stroke();
  // decoy bushes
  disc(ctx, 60, 300, 26, "#57b368");
  disc(ctx, 520, 310, 24, "#57b368");
  disc(ctx, 96, 392, 5, "#ffffff");
  disc(ctx, 486, 398, 5, "#ffd9d2");
}

export function drawScene(ctx, level, variant) {
  const B = variant === "B";
  const has = (id) => level.diffs.some((d) => d.id === id);
  paintSky(ctx, level.theme);
  if (level.theme === "sunset") paintStars(ctx, B && has("stars-extra"));
  paintCloud(ctx, 160, 64, 1, "rgba(255,255,255,.95)");
  if (!(B && has("cloud-gone"))) paintCloud(ctx, 392, 66, 1.05, "rgba(255,255,255,.95)");
  paintCloud(ctx, 300, 36, 0.6, "rgba(255,255,255,.7)");
  paintBird(ctx, 232, 98, "#2f4a63");
  if (B && has("bird-extra")) paintBird(ctx, 112, 88, "#2f4a63");
  paintBird(ctx, 452, 52, "#2f4a63");

  if (level.theme === "park") {
    paintParkProps(ctx, variant, has);
    return;
  }
  paintSea(ctx, level.theme);
  paintBoat(ctx, B && has("sail-color") ? "#3f7fe0" : "#ffffff");
  paintLighthouse(
    ctx,
    B && has("flag-color") ? "#3f7fe0" : "#ff7a59",
    B && has("lamp-lit"),
    level.theme,
  );
  paintBeachProps(ctx, variant, has);
}

// Found markers: bold ring with a check badge; popScale animates 1 -> 0.
export function drawFoundMarkers(ctx, level, foundIds, popById, nowMs) {
  for (const d of level.diffs) {
    if (!foundIds.has(d.id)) continue;
    const born = popById.get(d.id) || 0;
    const age = Math.min(1, (nowMs - born) / 260);
    const scale = 1 + (1 - age) * 0.55;
    const r = d.r * 0.78 * scale;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(31,169,122,.16)";
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = "#0e9f6e";
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.beginPath();
    ctx.arc(d.x, d.y, r + 3.4, 0, Math.PI * 2);
    ctx.stroke();
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    disc(ctx, bx, by, 10, "#0e9f6e");
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 4.4, by);
    ctx.lineTo(bx - 1.2, by + 3.4);
    ctx.lineTo(bx + 4.6, by - 3.6);
    ctx.stroke();
  }
}

export function drawHintRing(ctx, diff, nowMs) {
  const pulse = 1 + Math.sin(nowMs / 120) * 0.16;
  ctx.strokeStyle = "#ff7a59";
  ctx.lineWidth = 3.4;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawMissMark(ctx, x, y, age01) {
  const r = 12 + age01 * 6;
  ctx.strokeStyle = `rgba(230,69,69,${1 - age01})`;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.6, y - r * 0.6);
  ctx.lineTo(x + r * 0.6, y + r * 0.6);
  ctx.moveTo(x + r * 0.6, y - r * 0.6);
  ctx.lineTo(x - r * 0.6, y + r * 0.6);
  ctx.stroke();
}

export function drawCrosshair(ctx, x, y) {
  ctx.strokeStyle = "#17324a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x - 6, y);
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + 20, y);
  ctx.moveTo(x, y - 20);
  ctx.lineTo(x, y - 6);
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x, y + 20);
  ctx.stroke();
  disc(ctx, x, y, 2, "#17324a");
}
