'use strict';
/* Twilight Menagerie — small Canvas 2D helpers shared by every painting.
   Everything is deterministic: seeded pseudo-random numbers only, so the
   Original and Altered panels line up pixel for pixel outside the diffs. */
window.TM = window.TM || {};

TM.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
TM.lerp = function (a, b, t) { return a + (b - a) * t; };

/* mulberry32 — tiny seeded RNG; same seed, same painting, every load. */
TM.rng = function (seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

TM.grad = function (ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
};
TM.radial = function (ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
};

/* Rounded rectangle path (no fill/stroke — caller decides). */
TM.rr = function (ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
TM.fillRR = function (ctx, x, y, w, h, r, style) {
  TM.rr(ctx, x, y, w, h, r); ctx.fillStyle = style; ctx.fill();
};
TM.rect = function (ctx, x, y, w, h, style) {
  ctx.fillStyle = style; ctx.fillRect(x, y, w, h);
};
TM.circle = function (ctx, x, y, r, style) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = style; ctx.fill();
};
TM.ellipse = function (ctx, x, y, rx, ry, style, rot) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fillStyle = style; ctx.fill();
};
TM.line = function (ctx, x0, y0, x1, y1, style, width, cap) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = style; ctx.lineWidth = width || 2;
  ctx.lineCap = cap || 'round'; ctx.stroke();
};
TM.poly = function (ctx, pts, style) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = style; ctx.fill();
};
TM.text = function (ctx, str, x, y, font, style, align, baseline) {
  ctx.font = font; ctx.fillStyle = style;
  ctx.textAlign = align || 'left'; ctx.textBaseline = baseline || 'alphabetic';
  ctx.fillText(str, x, y);
};

/* A field of tiny stars, seeded so both panels share the same sky. */
TM.stars = function (ctx, seed, count, w, hMax, alpha) {
  const rnd = TM.rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * hMax, r = 0.6 + rnd() * 1.5;
    ctx.globalAlpha = (alpha || 0.9) * (0.35 + rnd() * 0.65);
    TM.circle(ctx, x, y, r, '#ffffff');
    if (rnd() > 0.92) { /* four-point sparkle */
      ctx.globalAlpha *= 0.7;
      TM.line(ctx, x - r * 4, y, x + r * 4, y, '#ffffff', 1);
      TM.line(ctx, x, y - r * 4, x, y + r * 4, '#ffffff', 1);
    }
  }
  ctx.globalAlpha = 1;
};

/* Soft glowing orb (lamps, fireflies, lit windows). */
TM.glow = function (ctx, x, y, r, color) {
  TM.circle(ctx, x, y, r, TM.radial(ctx, x, y, 0, r, [
    [0, color], [0.35, color + '55'], [1, color + '00'],
  ]));
};

/* Crescent or full moon with a halo and a few crater freckles. */
TM.moon = function (ctx, x, y, r, crescent, tint, skyColor) {
  if (crescent) TM.glow(ctx, x - r * 0.55, y, r * 1.9, tint || '#ffe9b8');
  else TM.glow(ctx, x, y, r * 2.6, tint || '#ffe9b8');
  TM.circle(ctx, x, y, r, tint || '#fdf3d0');
  TM.circle(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(214,190,140,0.45)');
  TM.circle(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(214,190,140,0.4)');
  TM.circle(ctx, x + r * 0.05, y - r * 0.5, r * 0.09, 'rgba(214,190,140,0.35)');
  if (crescent) {
    /* bite painted in the sky colour so the panel stays opaque */
    TM.circle(ctx, x + r * 0.55, y - r * 0.25, r * 0.88, skyColor || '#1b2340');
  }
};

/* Simple pine / spruce silhouette with a trunk. */
TM.pine = function (ctx, x, yBase, h, color, trunk) {
  TM.rect(ctx, x - h * 0.03, yBase - h * 0.14, h * 0.06, h * 0.14, trunk || '#3a2a20');
  for (let i = 0; i < 3; i++) {
    const wHalf = h * (0.30 - i * 0.075);
    const yBot = yBase - h * (0.10 + i * 0.26);
    const yTop = yBot - h * 0.42;
    TM.poly(ctx, [[x - wHalf, yBot], [x + wHalf, yBot], [x, yTop]], color);
  }
};

/* A little sitting cat silhouette (tail curled round). */
TM.cat = function (ctx, x, y, s, color, eyeColor) {
  ctx.fillStyle = color;
  TM.ellipse(ctx, x, y - s * 0.32, s * 0.42, s * 0.36, color);          /* body */
  TM.circle(ctx, x, y - s * 0.82, s * 0.30, color);                    /* head */
  TM.poly(ctx, [[x - s * 0.28, y - s * 1.0], [x - s * 0.30, y - s * 1.32], [x - s * 0.05, y - s * 1.08]], color);
  TM.poly(ctx, [[x + s * 0.28, y - s * 1.0], [x + s * 0.30, y - s * 1.32], [x + s * 0.05, y - s * 1.08]], color);
  ctx.beginPath();                                                      /* tail */
  ctx.arc(x + s * 0.42, y - s * 0.18, s * 0.34, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = color; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round'; ctx.stroke();
  if (eyeColor) {
    TM.circle(ctx, x - s * 0.11, y - s * 0.84, s * 0.045, eyeColor);
    TM.circle(ctx, x + s * 0.11, y - s * 0.84, s * 0.045, eyeColor);
  }
};

/* A gull: two arcs and a dot body. */
TM.gull = function (ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.arc(x - s * 0.5, y, s * 0.5, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + s * 0.5, y, s * 0.5, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.6, s * 0.14);
  ctx.lineCap = 'round'; ctx.stroke();
};

/* Five-point star, for ratings and decorations. */
TM.star5 = function (ctx, x, y, r, style, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (rot || -Math.PI / 2) + i * Math.PI / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = style; ctx.fill();
};

/* String of festoon bulbs sagging between two points. */
TM.festoon = function (ctx, x0, y0, x1, y1, sag, bulbs, colors, seed) {
  const rnd = TM.rng(seed || 7);
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = TM.lerp(x0, x1, t);
    const y = TM.lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(20,16,28,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < bulbs; i++) {
    const t = (i + 0.5) / bulbs;
    const x = TM.lerp(x0, x1, t);
    const y = TM.lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag;
    const c = colors[Math.floor(rnd() * colors.length)];
    TM.line(ctx, x, y, x, y + 5, 'rgba(20,16,28,0.8)', 1.4);
    TM.glow(ctx, x, y + 10, 13, c);
    TM.circle(ctx, x, y + 10, 3.4, c);
  }
};

/* Wooden plank texture: horizontal boards with grain ticks. */
TM.planks = function (ctx, x, y, w, h, base, dark, rows, seed) {
  const rnd = TM.rng(seed || 3);
  TM.rect(ctx, x, y, w, h, base);
  const rh = h / rows;
  for (let i = 0; i < rows; i++) {
    TM.line(ctx, x, y + i * rh, x + w, y + i * rh, dark, 1.4);
    for (let j = 0; j < 4; j++) {
      const gx = x + 3 + rnd() * (w - 24), gy = y + i * rh + rh * (0.3 + rnd() * 0.4);
      TM.line(ctx, gx, gy, Math.min(gx + 10 + rnd() * 18, x + w - 3), gy, dark, 1);
    }
  }
};

/* Brick courses for walls and chimneys. */
TM.bricks = function (ctx, x, y, w, h, base, mortar, seed) {
  const rnd = TM.rng(seed || 5);
  TM.rect(ctx, x, y, w, h, base);
  const bh = 13, bw = 34;
  ctx.strokeStyle = mortar; ctx.lineWidth = 1.2;
  for (let row = 0, yy = y; yy < y + h; row++, yy += bh) {
    TM.line(ctx, x, yy, x + w, yy, mortar, 1.2);
    const off = row % 2 ? bw / 2 : 0;
    for (let xx = x + off; xx < x + w; xx += bw) {
      TM.line(ctx, xx, yy, xx, Math.min(yy + bh, y + h), mortar, 1.2);
      if (rnd() > 0.8) TM.rect(ctx, xx + 2, yy + 2, bw - 6, bh - 4, 'rgba(0,0,0,0.10)');
    }
  }
};

/* Format seconds as m:ss. */
TM.fmtTime = function (sec) {
  sec = Math.max(0, Math.round(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
};
