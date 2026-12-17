// Scene painting for Seaside Hunt v2. Every scene is drawn twice per
// frame: variant "A" is the reference picture, variant "B" applies the
// level's differences. Scenes are layered (sky, silhouettes, midground,
// foreground props) with gradients and glow so the screenshots read rich
// at a glance. Decoys are identical in both panels.

import { PANEL_W, PANEL_H } from "./levels.js";

// ---------- small helpers ----------

function disc(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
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

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function quad(p0, c, p1, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
    y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
  };
}

function wire(ctx, p0, c, p1, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.quadraticCurveTo(c.x, c.y, p1.x, p1.y);
  ctx.stroke();
}

// Deterministic scatter so both panels (and every frame) match exactly.
function seeded(n) {
  let s = 1234567 + n * 99991;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

// ---------- shared sky pieces ----------

function skyGradient(ctx, theme) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  if (theme === "night") {
    g.addColorStop(0, "#060a28");
    g.addColorStop(0.34, "#141b4d");
    g.addColorStop(0.6, "#33255e");
    g.addColorStop(0.78, "#5c2f63");
    g.addColorStop(0.8, "#3a2145");
    g.addColorStop(1, "#241430");
  } else if (theme === "morning") {
    g.addColorStop(0, "#6ec3ff");
    g.addColorStop(0.3, "#a8ddff");
    g.addColorStop(0.55, "#dff5ff");
    g.addColorStop(0.56, "#ffe9b8");
    g.addColorStop(0.72, "#ffdf9e");
    g.addColorStop(1, "#ffd27a");
  } else {
    g.addColorStop(0, "#2e2560");
    g.addColorStop(0.3, "#7a4a8c");
    g.addColorStop(0.5, "#d97b9c");
    g.addColorStop(0.6, "#ffb37a");
    g.addColorStop(0.62, "#a06a8e");
    g.addColorStop(1, "#6e4a72");
  }
  return g;
}

function paintCloud(ctx, x, y, s, tint) {
  ellipse(ctx, x, y + 5 * s, 42 * s, 15 * s, tint.shadow);
  ellipse(ctx, x, y, 40 * s, 17 * s, tint.body);
  ellipse(ctx, x - 27 * s, y + 5 * s, 26 * s, 12 * s, tint.body);
  ellipse(ctx, x + 28 * s, y + 5 * s, 28 * s, 13 * s, tint.body);
  ellipse(ctx, x - 8 * s, y - 7 * s, 24 * s, 12 * s, tint.hi);
}

function paintBird(ctx, x, y, color, s = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.9);
  ctx.stroke();
}

function paintStarField(ctx, count, maxY, seedN, alpha = 1) {
  const rnd = seeded(seedN);
  for (let i = 0; i < count; i++) {
    const x = 8 + rnd() * (PANEL_W - 16);
    const y = 8 + rnd() * maxY;
    const r = 0.9 + rnd() * 1.7;
    disc(ctx, x, y, r, `rgba(255,246,201,${(0.35 + rnd() * 0.6) * alpha})`);
    if (rnd() > 0.82) {
      ctx.strokeStyle = `rgba(255,246,201,${0.55 * alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 3, y);
      ctx.lineTo(x + r * 3, y);
      ctx.moveTo(x, y - r * 3);
      ctx.lineTo(x, y + r * 3);
      ctx.stroke();
    }
  }
}

// ---------- night market scene ----------

function paintLantern(ctx, x, y, rx, ry, bodyA, bodyB, lit = true) {
  if (lit) glow(ctx, x, y, rx * 2.6, "rgba(255,190,90,.34)");
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 2, x, y, rx * 1.5);
  g.addColorStop(0, bodyB);
  g.addColorStop(1, bodyA);
  ellipse(ctx, x, y, rx, ry, g);
  ctx.strokeStyle = "rgba(90,20,20,.35)";
  ctx.lineWidth = 1.4;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx * Math.abs(k) || 1.5, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, x - rx * 0.34, y - ry - 5, rx * 0.68, 6, "#d9a441");
  box(ctx, x - rx * 0.34, y + ry - 1, rx * 0.68, 6, "#d9a441");
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 1.6;
  for (const dx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + ry + 5);
    ctx.lineTo(x + dx * 1.4, y + ry + 18);
    ctx.stroke();
  }
}

function paintNight(ctx, variant, has) {
  const B = variant === "B";
  box(ctx, 0, 0, PANEL_W, PANEL_H, skyGradient(ctx, "night"));
  paintStarField(ctx, 46, 190, 7);
  if (B && has("stars-extra")) {
    for (const [x, y, r] of [[70, 52, 2.6], [92, 48, 2.2], [58, 74, 2.2], [86, 80, 2.8], [100, 66, 2]]) {
      disc(ctx, x, y, r, "#fff6c9");
      glow(ctx, x, y, 10, "rgba(255,246,201,.5)");
    }
  }

  // Moon with glow; panel B shows a crescent (sky-gradient disc bites it).
  glow(ctx, 452, 72, 62, "rgba(247,234,208,.35)");
  disc(ctx, 452, 72, 24, "#f7ead0");
  disc(ctx, 444, 64, 4, "#e8d5ae");
  disc(ctx, 460, 80, 3, "#e8d5ae");
  disc(ctx, 452, 84, 2.4, "#e8d5ae");
  if (B && has("moon-phase")) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(452, 72, 24, 0, Math.PI * 2);
    ctx.clip();
    disc(ctx, 466, 62, 20, skyGradient(ctx, "night"));
    ctx.restore();
  }

  // Rooftop silhouettes with lit windows (identical decoys).
  ctx.fillStyle = "#171233";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 262);
  ctx.lineTo(38, 244);
  ctx.lineTo(76, 262);
  ctx.lineTo(110, 262);
  ctx.lineTo(126, 238);
  ctx.lineTo(142, 262);
  ctx.lineTo(210, 262);
  ctx.lineTo(210, 300);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(330, 300);
  ctx.lineTo(330, 266);
  ctx.lineTo(380, 248);
  ctx.lineTo(430, 266);
  ctx.lineTo(470, 266);
  ctx.lineTo(488, 242);
  ctx.lineTo(506, 266);
  ctx.lineTo(560, 266);
  ctx.lineTo(560, 300);
  ctx.closePath();
  ctx.fill();
  for (const [x, y] of [[24, 274], [58, 278], [96, 272], [160, 276], [352, 278], [402, 274], [448, 280], [520, 276]]) {
    box(ctx, x, y, 8, 10, "rgba(255,205,110,.9)");
  }

  // Bunting swags. The flag at t=0.5 of the lower swag is a difference.
  const flagCols = ["#ff6b6b", "#ffd93d", "#4ecdc4", "#ff9ff3", "#54a0ff"];
  const swags = [
    { p0: { x: -8, y: 26 }, c: { x: 270, y: 78 }, p1: { x: 568, y: 18 }, n: 11, diff: false },
    { p0: { x: 60, y: 86 }, c: { x: 290, y: 152 }, p1: { x: 520, y: 80 }, n: 9, diff: true },
  ];
  for (const sw of swags) {
    wire(ctx, sw.p0, sw.c, sw.p1, "rgba(255,240,210,.55)", 1.8);
    for (let i = 0; i < sw.n; i++) {
      const t = (i + 0.5) / sw.n;
      const p = quad(sw.p0, sw.c, sw.p1, t);
      let col = flagCols[i % flagCols.length];
      if (sw.diff && i === 4) col = B && has("bunting-flag") ? "#2ec4b6" : "#ff6b6b";
      tri(ctx, p.x - 11, p.y, p.x + 11, p.y, p.x, p.y + 20, col);
    }
  }

  // Hero lantern (difference: red -> teal).
  ctx.strokeStyle = "rgba(255,240,210,.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 108);
  ctx.lineTo(150, 172);
  ctx.stroke();
  if (B && has("lantern-color")) {
    paintLantern(ctx, 150, 210, 31, 37, "#0e8f83", "#3fe0cf");
  } else {
    paintLantern(ctx, 150, 210, 31, 37, "#c22e2e", "#ff7a5c");
  }
  disc(ctx, 150, 210, 9, "rgba(255,217,77,.85)");
  disc(ctx, 150, 210, 4.5, "rgba(194,46,46,.8)");

  // Hanging lantern rail; the middle lantern is missing in panel B.
  ctx.strokeStyle = "rgba(255,240,210,.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(338, 148);
  ctx.lineTo(472, 148);
  ctx.stroke();
  for (const x of [360, 398, 436]) {
    ctx.beginPath();
    ctx.moveTo(x, 148);
    ctx.lineTo(x, 176);
    ctx.stroke();
    if (x === 398 && B && has("lantern-gone")) continue;
    paintLantern(ctx, x, 196, 14, 17, x === 398 ? "#c22e2e" : "#b8860b", x === 398 ? "#ff7a5c" : "#ffd93d");
  }

  // String lights; two bulbs go dark in panel B.
  const lp0 = { x: 180, y: 242 }, lc = { x: 250, y: 288 }, lp1 = { x: 330, y: 240 };
  wire(ctx, lp0, lc, lp1, "rgba(255,240,210,.5)", 1.8);
  [0.14, 0.32, 0.5, 0.68, 0.86].forEach((t, i) => {
    const p = quad(lp0, lc, lp1, t);
    const dark = B && has("lights-count") && (i === 1 || i === 3);
    ctx.strokeStyle = "rgba(255,240,210,.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x, p.y + 7);
    ctx.stroke();
    if (dark) {
      disc(ctx, p.x, p.y + 12, 5, "#4a4460");
    } else {
      glow(ctx, p.x, p.y + 12, 16, "rgba(255,205,110,.55)");
      disc(ctx, p.x, p.y + 12, 5, "#ffd97a");
    }
  });

  // Ground with warm light pools and cobbles.
  box(ctx, 0, 330, PANEL_W, 90, "#2a1a3e");
  ellipse(ctx, 150, 372, 110, 26, "rgba(255,170,80,.14)");
  ellipse(ctx, 420, 380, 120, 26, "rgba(255,170,80,.12)");
  ellipse(ctx, 280, 404, 150, 20, "rgba(255,150,90,.08)");
  const rnd = seeded(21);
  for (let i = 0; i < 42; i++) {
    disc(ctx, 10 + rnd() * 540, 336 + rnd() * 76, 1.6 + rnd() * 2.2, "rgba(255,220,170,.14)");
  }
  // Fireflies.
  for (const [x, y] of [[236, 300], [316, 316], [84, 300], [500, 300], [196, 322]]) {
    glow(ctx, x, y, 9, "rgba(255,240,160,.5)");
    disc(ctx, x, y, 1.8, "#fff3a0");
  }

  // Left stall: striped awning (difference), counter with jars.
  const awnA = B && has("awning-color") ? "#12b5a5" : "#e64545";
  ctx.beginPath();
  ctx.moveTo(24, 348);
  ctx.lineTo(40, 320);
  ctx.lineTo(184, 320);
  ctx.lineTo(200, 348);
  ctx.closePath();
  ctx.fillStyle = "#fff4e0";
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 6; i++) box(ctx, 36 + i * 28, 316, 14, 36, awnA);
  ctx.restore();
  ctx.strokeStyle = "rgba(90,40,20,.4)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  box(ctx, 34, 348, 6, 44, "#6e4525");
  box(ctx, 186, 348, 6, 44, "#6e4525");
  box(ctx, 28, 360, 170, 10, "#8a5a33");
  box(ctx, 28, 370, 170, 30, "#5d3a20");
  for (const [x, col] of [[52, "#ffd93d"], [78, "#ff9ff3"], [104, "#4ecdc4"], [130, "#ff6b6b"], [156, "#54a0ff"]]) {
    disc(ctx, x, 352, 8, col);
    disc(ctx, x - 2, 349, 2.4, "rgba(255,255,255,.7)");
  }
  paintLantern(ctx, 42, 306, 10, 12, "#c22e2e", "#ff7a5c");
  paintLantern(ctx, 186, 306, 10, 12, "#b8860b", "#ffd93d");

  // Right stall: shelves, jars, and the paper fan (difference).
  box(ctx, 372, 318, 168, 8, "#8a5a33");
  box(ctx, 378, 326, 6, 66, "#6e4525");
  box(ctx, 528, 326, 6, 66, "#6e4525");
  box(ctx, 366, 356, 178, 10, "#8a5a33");
  box(ctx, 366, 366, 178, 34, "#5d3a20");
  for (const [x, col] of [[396, "#4ecdc4"], [420, "#ffd93d"], [444, "#ff6b6b"]]) {
    box(ctx, x, 336, 14, 20, col);
    box(ctx, x + 2, 332, 10, 5, "#d9a441");
  }
  // fan: semicircle with ribs at (492, 322)
  const fanCol = B && has("fan-color") ? "#ff5f8f" : "#f2b544";
  glow(ctx, 492, 322, 30, "rgba(255,200,110,.25)");
  ctx.beginPath();
  ctx.arc(492, 330, 26, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = fanCol;
  ctx.fill();
  ctx.strokeStyle = "rgba(120,60,10,.55)";
  ctx.lineWidth = 1.6;
  for (const a of [Math.PI * 1.15, Math.PI * 1.35, Math.PI * 1.5, Math.PI * 1.65, Math.PI * 1.85]) {
    ctx.beginPath();
    ctx.moveTo(492, 330);
    ctx.lineTo(492 + Math.cos(a) * 26, 330 + Math.sin(a) * 26);
    ctx.stroke();
  }
  disc(ctx, 492, 330, 3.4, "#8a5a33");
  paintLantern(ctx, 392, 302, 10, 12, "#b8860b", "#ffd93d");
  paintLantern(ctx, 526, 302, 10, 12, "#c22e2e", "#ff7a5c");

  // Crowd silhouettes along the bottom edge (identical decoys).
  ctx.fillStyle = "#140c26";
  for (const [x, r] of [[60, 17], [150, 20], [250, 16], [340, 19], [440, 16], [520, 19]]) {
    ctx.beginPath();
    ctx.arc(x, PANEL_H + 6, r, Math.PI, 0);
    ctx.fill();
    disc(ctx, x, PANEL_H - r - 2, r * 0.52, "#140c26");
  }
}

// ---------- seaside / sunset scene ----------

function paintSea(ctx, theme) {
  const g = ctx.createLinearGradient(0, 232, 0, 298);
  if (theme === "sunset") {
    g.addColorStop(0, "#b07ba8");
    g.addColorStop(1, "#7a4a8c");
  } else {
    g.addColorStop(0, "#4fc3f7");
    g.addColorStop(1, "#1e88c7");
  }
  box(ctx, 0, 232, PANEL_W, 66, g);
  // sparkles
  const rnd = seeded(theme === "sunset" ? 31 : 17);
  ctx.strokeStyle = theme === "sunset" ? "rgba(255,220,170,.75)" : "rgba(255,255,255,.75)";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = 10 + rnd() * 530;
    const y = 238 + rnd() * 54;
    const w = 6 + rnd() * 12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  // wave rows
  ctx.strokeStyle = "rgba(255,255,255,.5)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 250 + row * 16;
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 14) {
      ctx.lineTo(x, y + Math.sin(x / 30 + row * 1.7) * 2.6);
    }
    ctx.stroke();
  }
  if (theme === "sunset") {
    // sun reflection column
    for (let i = 0; i < 9; i++) {
      const y = 240 + i * 6.5;
      const w = 46 - i * 2.5;
      box(ctx, 280 - w / 2 + Math.sin(i * 2.1) * 5, y, w, 3, "rgba(255,210,122,.5)");
    }
  }
}

function paintBoat(ctx, sailColor, theme) {
  ellipse(ctx, 180, 290, 42, 6, "rgba(20,60,90,.25)");
  tri(ctx, 138, 268, 212, 268, 194, 286, "#8a5a33");
  tri(ctx, 138, 268, 160, 268, 150, 282, "#a06a3d");
  box(ctx, 140, 264, 70, 6, "#6e4525");
  box(ctx, 173, 206, 4, 62, "#6e4525");
  tri(ctx, 177, 208, 177, 260, 214, 260, sailColor);
  tri(ctx, 177, 208, 190, 260, 214, 260, "rgba(0,0,0,.08)");
  tri(ctx, 173, 214, 173, 260, 146, 260, theme === "sunset" ? "#ffb37a" : "#ffd9d2");
  box(ctx, 182, 252, 16, 12, "#6e4525");
  disc(ctx, 190, 258, 3, theme === "sunset" ? "#ffe9a3" : "#bfe8ff");
  disc(ctx, 168, 276, 3, "#fff");
  disc(ctx, 188, 276, 3, "#fff");
}

function paintSmallBoat(ctx, x, y) {
  ellipse(ctx, x, y + 14, 22, 4, "rgba(20,60,90,.25)");
  tri(ctx, x - 20, y + 6, x + 20, y + 6, x + 12, y + 14, "#7a4a2b");
  box(ctx, x - 1, y - 16, 3, 24, "#6e4525");
  tri(ctx, x + 2, y - 15, x + 2, y + 5, x + 18, y + 5, "#ffffff");
  tri(ctx, x - 2, y - 11, x - 2, y + 5, x - 14, y + 5, "#ffd93d");
}

function paintLighthouse(ctx, flagColor, lampLit, theme) {
  // rocks
  ellipse(ctx, 474, 284, 34, 10, theme === "sunset" ? "#4a3560" : "#7d8fa3");
  ellipse(ctx, 452, 288, 18, 7, theme === "sunset" ? "#3c2a50" : "#67798e");
  ellipse(ctx, 498, 288, 16, 7, theme === "sunset" ? "#3c2a50" : "#67798e");
  // tower with shading
  const g = ctx.createLinearGradient(458, 0, 490, 0);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#cfdce8");
  box(ctx, 458, 174, 32, 102, g);
  box(ctx, 458, 196, 32, 14, "#e64545");
  box(ctx, 458, 228, 32, 14, "#e64545");
  box(ctx, 458, 256, 32, 8, "#e64545");
  box(ctx, 470, 210, 8, 10, "#2f4a63");
  tri(ctx, 452, 174, 496, 174, 474, 152, "#2f4a63");
  box(ctx, 464, 160, 20, 14, "#2f4a63");
  disc(ctx, 474, 167, 5, theme === "sunset" ? "#ffe9a3" : "#ffd94d");
  if (theme === "sunset") {
    glow(ctx, 474, 167, 26, "rgba(255,233,163,.5)");
    // light beam sweeping left over the sea
    ctx.beginPath();
    ctx.moveTo(474, 167);
    ctx.lineTo(300, 236);
    ctx.lineTo(312, 262);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,240,190,.16)";
    ctx.fill();
  }
  box(ctx, 472, 112, 4, 42, "#44586c");
  tri(ctx, 476, 113, 504, 122, 476, 131, flagColor);
  box(ctx, 468, 252, 12, 24, "#2f4a63");
  if (theme === "sunset") {
    box(ctx, 501, 276, 5, 40, "#2c2440");
    if (lampLit) glow(ctx, 504, 268, 34, "rgba(255,233,163,.55)");
    disc(ctx, 504, 268, 8, lampLit ? "#ffe9a3" : "#6b5a8a");
    box(ctx, 496, 256, 16, 4, "#2c2440");
  } else {
    // striped buoy decoy in the morning
    ellipse(ctx, 504, 292, 12, 4, "rgba(20,60,90,.25)");
    tri(ctx, 496, 292, 512, 292, 504, 274, "#e64545");
    box(ctx, 499, 282, 10, 4, "#ffffff");
  }
}

function paintBeachProps(ctx, variant, has, theme) {
  const B = variant === "B";
  const sunset = theme === "sunset";
  // sand
  const g = ctx.createLinearGradient(0, 298, 0, PANEL_H);
  if (sunset) {
    g.addColorStop(0, "#c98d6e");
    g.addColorStop(1, "#a06a52");
  } else {
    g.addColorStop(0, "#ffe9b8");
    g.addColorStop(1, "#ffd27a");
  }
  box(ctx, 0, 298, PANEL_W, PANEL_H - 298, g);
  // foam scallops at the shoreline
  ctx.fillStyle = "rgba(255,255,255,.85)";
  for (let x = 8; x < PANEL_W; x += 26) {
    ctx.beginPath();
    ctx.arc(x, 300, 9, 0, Math.PI);
    ctx.fill();
  }
  // sand texture + footprints
  const rnd = seeded(41);
  for (let i = 0; i < 46; i++) {
    disc(ctx, 8 + rnd() * 544, 308 + rnd() * 104, 1.2 + rnd() * 1.8, sunset ? "rgba(90,50,40,.18)" : "rgba(180,130,60,.22)");
  }
  for (const [x, y] of [[240, 330], [252, 344], [244, 358], [258, 372]]) {
    ellipse(ctx, x, y, 4, 6, sunset ? "rgba(90,50,40,.25)" : "rgba(180,130,60,.3)");
  }
  // palm framing the left edge (identical decoy)
  ctx.strokeStyle = sunset ? "#4a3560" : "#7a5a33";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(14, PANEL_H);
  ctx.quadraticCurveTo(24, 352, 46, 302);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = sunset ? "#3c5a4a" : "#2e9e5b";
  for (const [cx, cy, ex, ey] of [[20, 268, -16, 292], [52, 262, 96, 276], [64, 282, 108, 300], [30, 258, 44, 228], [56, 268, 88, 244]]) {
    ctx.beginPath();
    ctx.moveTo(46, 302);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
  }
  disc(ctx, 44, 306, 6, sunset ? "#4a3560" : "#8a5a33");
  disc(ctx, 56, 310, 5, sunset ? "#4a3560" : "#8a5a33");

  // umbrella with two-tone panels and fringe (difference)
  ellipse(ctx, 396, 388, 52, 8, "rgba(120,80,30,.25)");
  box(ctx, 390, 332, 5, 56, "#8a5a33");
  const umbA = B && has("umbrella-color") ? "#2ec4b6" : "#ff7a59";
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i * Math.PI) / 6;
    const a1 = Math.PI + ((i + 1) * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(392, 340);
    ctx.arc(392, 340, 47, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#fff4e0" : umbA;
    ctx.fill();
  }
  ctx.fillStyle = umbA;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(348 + i * 15, 341, 6, 0, Math.PI);
    ctx.fill();
  }
  disc(ctx, 392, 292, 4, "#d9a441");

  // towel with stripes (difference)
  const towelA = B && has("towel-color") ? "#ff5f8f" : "#4db8e8";
  box(ctx, 306, 388, 88, 17, "#ffffff");
  for (let i = 0; i < 4; i++) box(ctx, 312 + i * 22, 388, 11, 17, towelA);
  box(ctx, 306, 388, 88, 3, towelA);

  // beach ball with panels (difference)
  const ballA = B && has("ball-color") ? "#3f7fe0" : "#e64545";
  disc(ctx, 292, 366, 15, "#ffffff");
  ctx.save();
  ctx.beginPath();
  ctx.arc(292, 366, 15, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, 277, 351, 10, 30, ballA);
  box(ctx, 297, 351, 10, 30, ballA);
  box(ctx, 277, 360, 30, 5, "#ffd93d");
  ctx.restore();
  disc(ctx, 287, 360, 3.4, "rgba(255,255,255,.8)");

  // bucket + shovel (bucket missing in B)
  if (!(B && has("bucket-gone"))) {
    ctx.fillStyle = "#3f7fe0";
    ctx.beginPath();
    ctx.moveTo(68, 360);
    ctx.lineTo(100, 360);
    ctx.lineTo(94, 390);
    ctx.lineTo(74, 390);
    ctx.closePath();
    ctx.fill();
    box(ctx, 68, 360, 32, 5, "#2f6fd0");
    ctx.strokeStyle = "#2f4a63";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(84, 360, 15, Math.PI, 0);
    ctx.stroke();
    disc(ctx, 84, 356, 6, "#ffdc96");
  }
  // shovel decoy stays in both panels
  box(ctx, 114, 378, 4, 16, "#ff7a59");
  tri(ctx, 110, 394, 122, 394, 116, 404, "#ffd93d");

  // crab (difference: orange -> purple)
  const crabCol = B && has("crab-color") ? "#9b59d0" : "#ff8f6b";
  ellipse(ctx, 208, 394, 14, 9, crabCol);
  disc(ctx, 192, 386, 6, crabCol);
  disc(ctx, 224, 386, 6, crabCol);
  ctx.strokeStyle = crabCol;
  ctx.lineWidth = 2.6;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(208 + s * 12, 396 + i * 3);
      ctx.lineTo(208 + s * (20 + i * 3), 400 + i * 4);
      ctx.stroke();
    }
  }
  disc(ctx, 203, 389, 2, "#17324a");
  disc(ctx, 213, 389, 2, "#17324a");
  disc(ctx, 203, 388, 0.8, "#fff");
  disc(ctx, 213, 388, 0.8, "#fff");

  // sandcastle decoy with flags
  box(ctx, 456, 370, 38, 24, "#f4c97e");
  box(ctx, 450, 356, 13, 38, "#f4c97e");
  box(ctx, 487, 356, 13, 38, "#f4c97e");
  tri(ctx, 448, 356, 465, 356, 456, 345, "#e8a94f");
  tri(ctx, 485, 356, 502, 356, 493, 345, "#e8a94f");
  tri(ctx, 456, 345, 456, 334, 466, 339, "#ff6b6b");
  tri(ctx, 493, 345, 493, 334, 503, 339, B && has("castle-flag") ? "#ffd93d" : "#4ecdc4");
  box(ctx, 470, 380, 10, 14, "#c98d45");
  ellipse(ctx, 475, 398, 30, 5, "rgba(120,80,30,.2)");

  // standing gull (missing in B when gull-gone is a difference)
  if (!(B && has("gull-gone"))) {
  ellipse(ctx, 146, 334, 12, 7, "#ffffff");
  disc(ctx, 157, 328, 5, "#ffffff");
  tri(ctx, 162, 328, 170, 330, 162, 332, "#f2b544");
  disc(ctx, 158, 327, 1.2, "#17324a");
  ctx.strokeStyle = "#f2b544";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(144, 340);
  ctx.lineTo(144, 347);
  ctx.moveTo(150, 340);
  ctx.lineTo(150, 347);
  ctx.stroke();
  }

  // shells, starfish, grass tufts (starfish color is a sunset difference)
  if (B && has("coconut-extra")) {
    disc(ctx, 50, 320, 5.5, sunset ? "#4a3560" : "#8a5a33");
    disc(ctx, 38, 324, 4.5, sunset ? "#4a3560" : "#8a5a33");
  }
  disc(ctx, 176, 406, 5, "#fff");
  disc(ctx, 530, 384, 5, "#ffd9d2");
  disc(ctx, 130, 398, 4, "#fff");
  disc(ctx, 516, 404, 4, "#fff");
  const starCol = B && has("starfish-color") ? "#9b59d0" : "#ffb37a";
  ctx.fillStyle = starCol;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ellipse(ctx, 240 + Math.cos(a) * 6, 408 + Math.sin(a) * 4, 4, 2.6, starCol);
  }
  disc(ctx, 240, 408, 3, B && has("starfish-color") ? "#7d3fb8" : "#ff9f57");
  ctx.strokeStyle = sunset ? "#3c5a4a" : "#2e9e5b";
  ctx.lineWidth = 2.2;
  for (const gx of [24, 540]) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + i * 4, 416);
      ctx.quadraticCurveTo(gx + i * 6, 404, gx + i * 9, 396);
      ctx.stroke();
    }
  }
}

function paintSeaside(ctx, level, variant, has) {
  const B = variant === "B";
  const theme = level.theme;
  const sunset = theme === "sunset";
  box(ctx, 0, 0, PANEL_W, PANEL_H, skyGradient(ctx, theme));

  if (sunset) {
    paintStarField(ctx, 26, 120, 13, 0.8);
    if (B && has("stars-extra")) {
      for (const [x, y, r] of [[44, 128, 2.4], [60, 136, 2], [48, 152, 2.2], [64, 150, 2.6], [38, 142, 1.8]]) {
        disc(ctx, x, y, r, "#fff6c9");
        glow(ctx, x, y, 9, "rgba(255,246,201,.5)");
      }
    }
    if (B && has("sun-shrink")) {
      glow(ctx, 280, 240, 62, "rgba(255,190,100,.45)");
      disc(ctx, 280, 240, 24, "#ffd27a");
      disc(ctx, 280, 240, 19, "#ffe3a3");
    } else {
      glow(ctx, 280, 228, 96, "rgba(255,190,100,.5)");
      disc(ctx, 280, 228, 34, "#ffd27a");
      disc(ctx, 280, 228, 28, "#ffe3a3");
    }
  } else {
    // sun with soft rays
    glow(ctx, 70, 62, 84, "rgba(255,217,77,.45)");
    ctx.fillStyle = "rgba(255,230,150,.35)";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.4;
      tri(ctx, 70, 62, 70 + Math.cos(a - 0.09) * 56, 62 + Math.sin(a - 0.09) * 56, 70 + Math.cos(a + 0.09) * 56, 62 + Math.sin(a + 0.09) * 56, "rgba(255,230,150,.35)");
    }
    disc(ctx, 70, 62, 25, "#ffd94d");
    disc(ctx, 70, 62, 19, "#ffe98a");
  }

  // distant headland silhouette
  ctx.fillStyle = sunset ? "rgba(74,53,96,.85)" : "rgba(90,150,180,.55)";
  ctx.beginPath();
  ctx.moveTo(0, 232);
  ctx.quadraticCurveTo(60, 196, 130, 214);
  ctx.quadraticCurveTo(190, 228, 240, 232);
  ctx.closePath();
  ctx.fill();

  const tint = sunset
    ? { body: "rgba(255,205,190,.95)", shadow: "rgba(150,90,140,.55)", hi: "rgba(255,235,220,.95)" }
    : { body: "rgba(255,255,255,.96)", shadow: "rgba(160,200,230,.6)", hi: "rgba(255,255,255,1)" };
  paintCloud(ctx, 160, 64, 1, tint);
  if (!(B && has("cloud-gone"))) paintCloud(ctx, 392, 66, 1.05, tint);
  paintCloud(ctx, 300, 34, 0.6, tint);
  if (!(B && has("cloud-small-gone"))) paintCloud(ctx, 496, 36, 0.55, tint);
  paintCloud(ctx, 60, 150, 0.5, tint);

  const birdCol = sunset ? "#33244d" : "#2f4a63";
  paintBird(ctx, 232, 98, birdCol);
  if (B && has("bird-extra")) paintBird(ctx, 112, 88, birdCol);
  paintBird(ctx, 452, 52, birdCol, 0.85);
  paintBird(ctx, 340, 140, birdCol, 0.7);
  if (B && has("bird-flock")) {
    paintBird(ctx, 368, 128, birdCol, 0.65);
    paintBird(ctx, 318, 154, birdCol, 0.6);
  }

  paintSea(ctx, theme);
  if (sunset && B && has("sun-reflection")) {
    const rrnd = seeded(7);
    ctx.strokeStyle = "rgba(255,224,150,.85)";
    ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const y = 254 + i * 7;
      const w = 16 + i * 5 + rrnd() * 8;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(280 - w / 2 + (rrnd() - 0.5) * 8, y);
      ctx.lineTo(280 + w / 2 + (rrnd() - 0.5) * 8, y);
      ctx.stroke();
    }
  }
  // distant decoy boat silhouette
  ctx.fillStyle = sunset ? "rgba(60,40,80,.8)" : "rgba(70,110,150,.7)";
  tri(ctx, 44, 252, 68, 252, 60, 258, sunset ? "rgba(60,40,80,.8)" : "rgba(70,110,150,.7)");
  tri(ctx, 56, 238, 56, 250, 66, 250, sunset ? "rgba(60,40,80,.8)" : "rgba(70,110,150,.7)");

  paintBoat(ctx, B && has("sail-color") ? "#3f7fe0" : "#ffffff", theme);
  if (B && has("boat-extra")) paintSmallBoat(ctx, sunset ? 120 : 322, sunset ? 262 : 250);
  paintLighthouse(
    ctx,
    B && has("flag-color") ? "#3f7fe0" : "#ff7a59",
    B && has("lamp-lit"),
    theme,
  );
  paintBeachProps(ctx, variant, has, theme);
}

// ---------- entry point + markers ----------

export function drawScene(ctx, level, variant) {
  const has = (id) => level.diffs.some((d) => d.id === id);
  if (level.theme === "night") {
    paintNight(ctx, variant, has);
  } else {
    paintSeaside(ctx, level, variant, has);
  }
}

// Found markers: glowing ring with a check badge; popScale animates 1 -> 0.
export function drawFoundMarkers(ctx, level, foundIds, popById, nowMs) {
  for (const d of level.diffs) {
    if (!foundIds.has(d.id)) continue;
    const born = popById.get(d.id) || 0;
    const age = Math.min(1, (nowMs - born) / 260);
    const scale = 1 + (1 - age) * 0.55;
    const r = d.r * 0.78 * scale;
    glow(ctx, d.x, d.y, r * 1.7, "rgba(31,220,160,.28)");
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(31,220,160,.14)";
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = "#12d68f";
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(255,255,255,.95)";
    ctx.beginPath();
    ctx.arc(d.x, d.y, r + 3.4, 0, Math.PI * 2);
    ctx.stroke();
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    disc(ctx, bx, by, 10.5, "#0e9f6e");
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
  glow(ctx, diff.x, diff.y, diff.r * 1.6, "rgba(255,150,80,.3)");
  ctx.strokeStyle = "#ff9a3d";
  ctx.lineWidth = 3.6;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawMissMark(ctx, x, y, age01) {
  const r = 12 + age01 * 6;
  ctx.strokeStyle = `rgba(255,90,90,${1 - age01})`;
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
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#17324a";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, 15.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.2;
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
  disc(ctx, x, y, 2, "#ffffff");
}
