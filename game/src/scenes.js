'use strict';
/* Twilight Menagerie — six procedural paintings.
   Each scene paints into a 600x450 design space. paint(ctx, F) draws the
   Original when F(id) is false for every diff id, and the Altered copy
   when F(id) is true: the same code path with a handful of branches, so
   the two panels match everywhere except the intended differences.
   Diff coordinates are in the same 600x450 space. */
window.TM = window.TM || {};
const W = 600, H = 450;

/* ------------------------------------------------------------------ */
/* 1 · Moonlit Bakery — 5 differences                                  */
/* ------------------------------------------------------------------ */
function paintBakery(ctx, F) {
  TM.rect(ctx, 0, 0, W, H, TM.grad(ctx, 0, 0, 0, H, [
    [0, '#141c3d'], [0.45, '#2a2f5e'], [0.75, '#57406e'], [1, '#7a4a63'],
  ]));
  TM.stars(ctx, 101, 130, W, 250, 0.95);
  TM.moon(ctx, 498, 74, 34, F('moon'), '#fdf3d0', '#1c2450');
  /* distant rooftops */
  ctx.fillStyle = '#232048';
  const roofs = [[0, 210, 90], [70, 188, 80], [430, 196, 90], [505, 216, 95]];
  for (const [x, y, w] of roofs) {
    TM.rect(ctx, x, y, w, 240, '#232048');
    TM.poly(ctx, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 34]], '#1a173c');
  }
  const rndW = TM.rng(55);
  for (let i = 0; i < 26; i++) {
    const x = rndW() * W, y = 205 + rndW() * 90;
    if (x > 120 && x < 480) continue;
    TM.rect(ctx, x, y, 7, 10, rndW() > 0.4 ? 'rgba(255,205,120,0.85)' : 'rgba(120,130,190,0.5)');
  }
  /* cobbled street */
  TM.rect(ctx, 0, 372, W, 78, TM.grad(ctx, 0, 372, 0, H, [[0, '#3d3358'], [1, '#241d3e']]));
  const rndC = TM.rng(77);
  ctx.strokeStyle = 'rgba(150,140,200,0.25)'; ctx.lineWidth = 1.4;
  for (let row = 0; row < 4; row++) {
    const y = 384 + row * 17;
    for (let x = -10 + (row % 2) * 22; x < W; x += 44) {
      ctx.beginPath(); ctx.ellipse(x + rndC() * 4, y, 20, 7, 0, 0, Math.PI); ctx.stroke();
    }
  }
  TM.ellipse(ctx, 300, 404, 210, 26, 'rgba(255,190,110,0.13)');
  /* bakery building */
  TM.bricks(ctx, 140, 150, 320, 226, '#6e4258', 'rgba(40,22,38,0.45)', 9);
  TM.rect(ctx, 140, 150, 320, 226, TM.grad(ctx, 140, 0, 460, 0, [
    [0, 'rgba(255,180,120,0.10)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(10,6,30,0.28)'],
  ]));
  /* roof + chimney with curling smoke */
  TM.poly(ctx, [[124, 156], [476, 156], [418, 96], [182, 96]], '#3c2a52');
  TM.poly(ctx, [[124, 156], [476, 156], [462, 142], [138, 142]], '#54386a');
  const rndT = TM.rng(31);
  ctx.strokeStyle = 'rgba(20,14,40,0.5)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = TM.lerp(150, 196, t), x2 = TM.lerp(450, 404, t);
    TM.line(ctx, x, 150 - t * 4, TM.lerp(x, 300, 0.16), 104 + rndT() * 3, 'rgba(20,14,40,0.45)', 1.4);
    TM.line(ctx, x2, 150 - t * 4, TM.lerp(x2, 300, 0.16), 104 + rndT() * 3, 'rgba(20,14,40,0.45)', 1.4);
  }
  TM.bricks(ctx, 392, 66, 34, 52, '#5d3850', 'rgba(40,22,38,0.5)', 4);
  TM.rect(ctx, 386, 58, 46, 12, '#7a4a63');
  ctx.strokeStyle = 'rgba(230,225,245,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = 5 + i * 3;
    ctx.beginPath();
    ctx.arc(409 + i * 13, 48 - i * 15, 8 + i * 4, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }
  /* dormer window */
  TM.fillRR(ctx, 258, 104, 84, 62, 6, '#54386a');
  TM.poly(ctx, [[250, 108], [350, 108], [300, 78]], '#2e2148');
  TM.fillRR(ctx, 272, 114, 56, 44, 20, '#ffd98f');
  TM.line(ctx, 300, 114, 300, 158, '#54386a', 4);
  TM.line(ctx, 272, 136, 328, 136, '#54386a', 4);
  TM.glow(ctx, 300, 136, 52, '#ffca7a');
  /* sign board */
  TM.fillRR(ctx, 188, 168, 224, 40, 8, '#2e2148');
  ctx.strokeStyle = '#e8b96a'; ctx.lineWidth = 2; TM.rr(ctx, 192, 172, 216, 32, 6); ctx.stroke();
  TM.text(ctx, 'MOONCRUST BAKERY', 300, 194, '700 17px Georgia, serif', '#ffd98f', 'center');
  TM.star5(ctx, 201, 188, 6, '#e8b96a'); TM.star5(ctx, 399, 188, 6, '#e8b96a');
  /* awning — diff: stripe colour */
  const awnA = F('awning') ? '#1f7a72' : '#b8434f';
  const awnB = F('awning') ? '#e9f2e4' : '#f6e3c8';
  for (let i = 0; i < 10; i++) {
    const x = 156 + i * 28.8;
    TM.poly(ctx, [[x, 222], [x + 28.8, 222], [x + 34, 252], [x - 5, 252]], i % 2 ? awnB : awnA);
    TM.ellipse(ctx, x + 14.4, 252, 16.5, 7, i % 2 ? awnB : awnA);
  }
  TM.rect(ctx, 150, 216, 300, 8, '#2e2148');
  /* shop window with shelves of loaves — diff: one loaf vanishes */
  TM.fillRR(ctx, 168, 262, 196, 104, 8, '#3a2a4e');
  TM.fillRR(ctx, 176, 270, 180, 88, 6, TM.grad(ctx, 0, 270, 0, 358, [[0, '#ffe3ae'], [1, '#f2a95e']]));
  TM.glow(ctx, 266, 314, 130, '#ffca7a');
  const loaf = (x, y, s, c) => {
    TM.ellipse(ctx, x, y, 20 * s, 12 * s, c);
    ctx.strokeStyle = 'rgba(120,64,24,0.65)'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(x + i * 9 * s, y - 3 * s, 5 * s, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
    }
  };
  TM.rect(ctx, 182, 306, 168, 5, '#8a5a34');
  TM.rect(ctx, 182, 340, 168, 5, '#8a5a34');
  loaf(214, 294, 1, '#d98e4a'); loaf(262, 294, 1, '#c97c38');
  if (!F('loaf')) loaf(310, 294, 1, '#e2a458');
  /* croissants + cake on lower shelf */
  for (let i = 0; i < 3; i++) {
    const x = 206 + i * 34;
    ctx.beginPath(); ctx.arc(x, 332, 11, Math.PI * 0.15, Math.PI * 1.25);
    ctx.strokeStyle = '#b96f2e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }
  TM.fillRR(ctx, 296, 316, 46, 24, 4, '#f6e3c8');
  TM.fillRR(ctx, 296, 316, 46, 9, 4, '#b8434f');
  TM.circle(ctx, 319, 312, 6, '#c22f42'); TM.line(ctx, 319, 308, 323, 300, '#3f6b35', 2);
  TM.line(ctx, 266, 270, 266, 358, '#3a2a4e', 5);
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  TM.poly(ctx, [[190, 358], [238, 270], [262, 270], [214, 358]], 'rgba(255,255,255,0.16)');
  /* door with wreath + cat on the step — diff: cat leaves */
  TM.fillRR(ctx, 388, 262, 62, 114, 26, '#2e4a4a');
  TM.fillRR(ctx, 396, 272, 46, 52, 20, '#ffd98f');
  TM.line(ctx, 419, 272, 419, 324, '#2e4a4a', 4);
  TM.circle(ctx, 442, 332, 4, '#e8b96a');
  ctx.beginPath(); ctx.arc(419, 300, 13, 0, Math.PI * 2);
  ctx.strokeStyle = '#3f6b35'; ctx.lineWidth = 6; ctx.stroke();
  TM.circle(ctx, 419, 314, 4, '#c22f42');
  TM.rect(ctx, 380, 376, 78, 8, '#4a3a63');
  if (!F('cat')) TM.cat(ctx, 402, 378, 30, '#1d1836', '#ffd98f');
  /* hanging lanterns + festoon */
  TM.festoon(ctx, 140, 226, 20, 268, 26, 6, ['#ffd98f', '#ff9d7a', '#a8e6cf'], 12);
  TM.festoon(ctx, 460, 226, 584, 262, 24, 6, ['#ffd98f', '#ffb3c8', '#a8e6cf'], 13);
  /* street lamp — diff: lit vs dark */
  TM.line(ctx, 84, 384, 84, 268, '#1d1836', 6);
  TM.line(ctx, 84, 268, 108, 256, '#1d1836', 5);
  TM.poly(ctx, [[94, 256], [122, 256], [116, 282], [100, 282]], '#1d1836');
  if (!F('lamp')) {
    TM.glow(ctx, 108, 270, 56, '#ffca7a');
    TM.circle(ctx, 108, 270, 9, '#ffe9b8');
    TM.ellipse(ctx, 108, 392, 52, 10, 'rgba(255,202,122,0.30)');
  } else {
    TM.circle(ctx, 108, 270, 9, '#4a4468');
  }
  /* bicycle with bread basket */
  ctx.strokeStyle = '#14102a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(512, 366, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(566, 366, 24, 0, Math.PI * 2); ctx.stroke();
  TM.line(ctx, 512, 366, 536, 330, '#14102a', 4);
  TM.line(ctx, 536, 330, 566, 366, '#14102a', 4);
  TM.line(ctx, 536, 330, 522, 366, '#14102a', 4);
  TM.line(ctx, 522, 366, 512, 366, '#14102a', 4);
  TM.line(ctx, 530, 326, 544, 326, '#14102a', 5);
  TM.poly(ctx, [[552, 322], [584, 322], [578, 344], [558, 344]], '#8a5a34');
  loaf(568, 320, 0.8, '#d98e4a');
  /* crates + sacks */
  TM.planks(ctx, 96, 344, 44, 32, '#7a5230', 'rgba(40,24,12,0.6)', 3, 21);
  TM.ellipse(ctx, 492, 368, 20, 14, '#a8895e');
  TM.ellipse(ctx, 492, 356, 13, 9, '#bfa071');
}

/* ------------------------------------------------------------------ */
/* 2 · Desert Observatory — 6 differences                              */
/* ------------------------------------------------------------------ */
function paintObservatory(ctx, F) {
  TM.rect(ctx, 0, 0, W, H, TM.grad(ctx, 0, 0, 0, H, [
    [0, '#0d1440'], [0.4, '#27306e'], [0.68, '#7a4a72'], [0.82, '#d98a5e'], [1, '#e8a86a'],
  ]));
  TM.stars(ctx, 202, 190, W, 300, 1);
  /* milky way band */
  const rndM = TM.rng(88);
  for (let i = 0; i < 240; i++) {
    const t = rndM(), x = TM.lerp(40, 560, t) + (rndM() - 0.5) * 90;
    const y = TM.lerp(30, 210, t) + (rndM() - 0.5) * 56;
    ctx.globalAlpha = 0.10 + rndM() * 0.30;
    TM.circle(ctx, x, y, 0.8 + rndM() * 1.8, '#dfe6ff');
  }
  ctx.globalAlpha = 1;
  /* shooting star — diff: only in the altered sky */
  if (F('meteor')) {
    TM.line(ctx, 118, 64, 196, 112, 'rgba(255,255,255,0.9)', 3);
    TM.line(ctx, 118, 64, 172, 98, 'rgba(180,210,255,0.55)', 6);
    TM.glow(ctx, 198, 114, 22, '#ffffff');
    TM.circle(ctx, 198, 114, 3.4, '#ffffff');
  }
  /* mesas */
  TM.poly(ctx, [[0, 300], [0, 252], [70, 238], [150, 244], [168, 300]], '#5e3350');
  TM.poly(ctx, [[440, 300], [462, 240], [540, 232], [600, 248], [600, 300]], '#5e3350');
  TM.poly(ctx, [[0, 318], [90, 286], [210, 300], [330, 288], [470, 302], [600, 292], [600, 450], [0, 450]], '#8a4f4a');
  /* sand with ripples + pebbles */
  TM.rect(ctx, 0, 330, W, 120, TM.grad(ctx, 0, 330, 0, H, [[0, '#c47a52'], [1, '#8a4f42']]));
  const rndS = TM.rng(64);
  ctx.strokeStyle = 'rgba(90,44,40,0.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const y = 344 + rndS() * 96, x = rndS() * 520;
    ctx.beginPath(); ctx.arc(x, y, 26 + rndS() * 40, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    TM.ellipse(ctx, rndS() * W, 340 + rndS() * 104, 2 + rndS() * 4, 1.4 + rndS() * 2, 'rgba(70,36,36,0.5)');
  }
  TM.ellipse(ctx, 300, 402, 190, 30, 'rgba(255,190,130,0.16)');
  /* observatory drum */
  TM.rect(ctx, 196, 268, 208, 118, TM.grad(ctx, 196, 0, 404, 0, [
    [0, '#8d7f9e'], [0.35, '#c9bcd4'], [0.75, '#9a8ab0'], [1, '#6e5f88'],
  ]));
  ctx.strokeStyle = 'rgba(60,48,86,0.35)'; ctx.lineWidth = 1.4;
  for (let y = 292; y < 386; y += 24) TM.line(ctx, 196, y, 404, y, 'rgba(60,48,86,0.30)', 1.4);
  for (let x = 228; x < 404; x += 32) TM.line(ctx, x, 268, x, 386, 'rgba(60,48,86,0.18)', 1.2);
  TM.rect(ctx, 188, 382, 224, 12, '#5e4f78');
  /* dome with slit; telescope pokes out — diff: telescope angle */
  const domeGrad = TM.grad(ctx, 196, 150, 404, 280, [[0, '#e6ddf2'], [0.55, '#b3a4c8'], [1, '#7d6c9c']]);
  ctx.beginPath(); ctx.arc(300, 272, 104, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = domeGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(60,48,86,0.35)'; ctx.lineWidth = 1.4;
  for (const rr2 of [84, 62, 40]) {
    ctx.beginPath(); ctx.arc(300, 272, rr2, Math.PI, 0); ctx.stroke();
  }
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + i * Math.PI / 6;
    TM.line(ctx, 300 + Math.cos(a) * 30, 272 + Math.sin(a) * 30,
      300 + Math.cos(a) * 104, 272 + Math.sin(a) * 104, 'rgba(60,48,86,0.25)', 1.2);
  }
  TM.rect(ctx, 188, 264, 224, 12, '#6e5f88');
  /* slit opening */
  TM.poly(ctx, [[330, 176], [362, 190], [356, 272], [330, 272]], '#141033');
  const scopeAng = F('scope') ? -0.18 : -0.62;
  ctx.save();
  ctx.translate(344, 238); ctx.rotate(scopeAng);
  TM.fillRR(ctx, -6, -13, 96, 26, 10, '#2e3a6e');
  TM.fillRR(ctx, 74, -16, 20, 32, 6, '#e8b96a');
  TM.circle(ctx, 90, 0, 10, '#9fd8e8');
  TM.fillRR(ctx, -16, -8, 14, 16, 4, '#1d2650');
  ctx.restore();
  TM.poly(ctx, [[330, 272], [344, 238], [358, 272]], '#3a3260');
  /* door + windows — diff: one window goes dark */
  TM.fillRR(ctx, 282, 322, 38, 64, 16, '#3a3260');
  TM.circle(ctx, 312, 356, 3.4, '#e8b96a');
  TM.fillRR(ctx, 222, 300, 30, 38, 12, '#ffd98f');
  TM.line(ctx, 237, 300, 237, 338, '#6e5f88', 3);
  TM.glow(ctx, 237, 319, 40, '#ffca7a');
  TM.fillRR(ctx, 350, 300, 30, 38, 12, F('window') ? '#2a2450' : '#ffd98f');
  TM.line(ctx, 365, 300, 365, 338, '#6e5f88', 3);
  if (!F('window')) TM.glow(ctx, 365, 319, 40, '#ffca7a');
  /* flag on the dome — diff: flag colour */
  TM.line(ctx, 300, 168, 300, 128, '#2a2450', 3.4);
  TM.poly(ctx, [[300, 128], [334, 137], [300, 148]], F('flag') ? '#1f9d8a' : '#d94f5e');
  TM.star5(ctx, 311, 138, 5, '#ffffff');
  /* satellite dish */
  TM.line(ctx, 118, 386, 118, 344, '#4a4066', 7);
  ctx.beginPath(); ctx.ellipse(118, 330, 44, 20, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = '#c9bcd4'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(118, 330, 34, 14, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = '#a794c0'; ctx.fill();
  TM.line(ctx, 118, 330, 140, 306, '#4a4066', 3);
  TM.circle(ctx, 142, 304, 5, '#d94f5e');
  /* saguaro cactus — diff: its flower */
  const cactus = (x, y, s, bloom) => {
    ctx.strokeStyle = '#2e6b4f'; ctx.lineCap = 'round';
    ctx.lineWidth = 17 * s;
    TM.line(ctx, x, y, x, y - 96 * s, '#2e6b4f', 17 * s);
    ctx.lineWidth = 11 * s;
    ctx.beginPath(); ctx.arc(x - 22 * s, y - 52 * s, 14 * s, Math.PI, Math.PI * 1.55); ctx.stroke();
    TM.line(ctx, x - 36 * s, y - 52 * s, x - 36 * s, y - 78 * s, '#2e6b4f', 11 * s);
    ctx.beginPath(); ctx.arc(x + 22 * s, y - 40 * s, 14 * s, Math.PI * 1.45, Math.PI * 2); ctx.stroke();
    TM.line(ctx, x + 36 * s, y - 40 * s, x + 36 * s, y - 64 * s, '#2e6b4f', 11 * s);
    ctx.strokeStyle = 'rgba(190,240,200,0.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) TM.line(ctx, x - 4 * s, y - 12 * s - i * 14 * s, x - 4 * s, y - 18 * s - i * 14 * s, 'rgba(190,240,200,0.5)', 1.6);
    if (bloom) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        TM.ellipse(ctx, x + Math.cos(a) * 8 * s, y - 104 * s + Math.sin(a) * 6 * s, 7 * s, 4.4 * s, '#ff8fb3', a);
      }
      TM.circle(ctx, x, y - 104 * s, 4.4 * s, '#ffd98f');
    }
  };
  cactus(486, 398, 1.05, !F('bloom'));
  cactus(64, 420, 0.62, true);
  /* little rover with blinking light + tracks */
  ctx.strokeStyle = 'rgba(70,36,36,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(428, 432); ctx.quadraticCurveTo(500, 420, 560, 430); ctx.stroke();
  ctx.setLineDash([]);
  TM.fillRR(ctx, 440, 392, 56, 20, 5, '#d8cfe6');
  TM.rect(ctx, 452, 378, 30, 14, '#2e3a6e');
  for (let i = 0; i < 3; i++) TM.rect(ctx, 455 + i * 9, 380, 6, 10, '#5e7fc9');
  /* rover head — diff: it turns to look the other way */
  if (!F('rover')) {
    TM.line(ctx, 488, 392, 500, 366, '#4a4066', 3.4);
    TM.fillRR(ctx, 490, 356, 20, 12, 3, '#d8cfe6');
    TM.circle(ctx, 496, 362, 3, '#141033'); TM.circle(ctx, 504, 362, 3, '#141033');
  } else {
    TM.line(ctx, 488, 392, 474, 366, '#4a4066', 3.4);
    TM.fillRR(ctx, 452, 356, 20, 12, 3, '#d8cfe6');
    TM.circle(ctx, 458, 362, 3, '#141033'); TM.circle(ctx, 466, 362, 3, '#141033');
  }
  for (const wx of [448, 468, 488]) {
    TM.circle(ctx, wx, 416, 9, '#3a3260'); TM.circle(ctx, wx, 416, 3.6, '#c9bcd4');
  }
  /* campfire + crates + lantern path */
  TM.planks(ctx, 150, 376, 40, 30, '#7a5230', 'rgba(40,24,12,0.6)', 3, 17);
  TM.planks(ctx, 158, 350, 32, 26, '#8a5f38', 'rgba(40,24,12,0.6)', 3, 18);
  for (let i = 0; i < 5; i++) {
    const x = 238 + i * 34, y = 412 + (i % 2) * 8;
    TM.glow(ctx, x, y - 8, 20, '#ffca7a');
    TM.fillRR(ctx, x - 5, y - 16, 10, 15, 3, '#ffd98f');
    TM.rect(ctx, x - 6, y - 19, 12, 4, '#3a3260');
  }
  /* rocks + dry shrubs */
  const rndR = TM.rng(41);
  for (let i = 0; i < 9; i++) {
    const x = rndR() * W, y = 352 + rndR() * 84, s = 6 + rndR() * 14;
    TM.poly(ctx, [[x - s, y], [x - s * 0.4, y - s * 0.7], [x + s * 0.5, y - s * 0.55], [x + s, y]], '#7a4a52');
  }
  for (let i = 0; i < 12; i++) {
    const x = rndR() * W, y = 356 + rndR() * 82;
    ctx.strokeStyle = 'rgba(70,80,50,0.8)'; ctx.lineWidth = 1.8;
    for (let j = -2; j <= 2; j++) TM.line(ctx, x, y, x + j * 5, y - 9 - Math.abs(j) * -2, 'rgba(70,80,50,0.8)', 1.8);
  }
}

/* ------------------------------------------------------------------ */
/* 3 · Rainy Bookshop — 6 differences                                  */
/* ------------------------------------------------------------------ */
function paintBookshop(ctx, F) {
  TM.rect(ctx, 0, 0, W, H, TM.grad(ctx, 0, 0, 0, H, [
    [0, '#2c3e57'], [0.5, '#46586e'], [0.8, '#5e6a72'], [1, '#4a5258'],
  ]));
  /* neighbouring buildings in the mist */
  TM.rect(ctx, 0, 120, 104, 262, '#3d5170');
  TM.rect(ctx, 496, 104, 104, 278, '#384c68');
  TM.poly(ctx, [[-4, 122], [108, 122], [52, 92]], '#2c3e57');
  TM.poly(ctx, [[492, 106], [604, 106], [548, 76]], '#2c3e57');
  const rndN = TM.rng(23);
  for (let i = 0; i < 30; i++) {
    const left = rndN() > 0.5;
    const x = left ? 12 + rndN() * 76 : 508 + rndN() * 76;
    const y = 138 + rndN() * 210;
    TM.rect(ctx, x, y, 15, 21, rndN() > 0.45 ? 'rgba(255,205,130,0.75)' : 'rgba(160,180,205,0.35)');
  }
  /* bookshop facade */
  TM.bricks(ctx, 118, 108, 364, 274, '#5e4a52', 'rgba(30,20,28,0.4)', 14);
  TM.poly(ctx, [[104, 112], [496, 112], [448, 58], [152, 58]], '#2c3448');
  TM.rect(ctx, 104, 106, 392, 12, '#1f2739');
  TM.bricks(ctx, 404, 30, 30, 44, '#4e3c46', 'rgba(30,20,28,0.45)', 6);
  /* upper windows with curtains + plants */
  for (const wx of [152, 262, 372]) {
    TM.fillRR(ctx, wx, 132, 76, 84, 6, '#2c3448');
    TM.fillRR(ctx, wx + 6, 138, 64, 72, 4, TM.grad(ctx, 0, 138, 0, 210, [[0, '#ffd9a0'], [1, '#e89a58']]));
    TM.poly(ctx, [[wx + 6, 138], [wx + 26, 138], [wx + 16, 210], [wx + 6, 210]], 'rgba(150,60,70,0.85)');
    TM.poly(ctx, [[wx + 70, 138], [wx + 50, 138], [wx + 60, 210], [wx + 70, 210]], 'rgba(150,60,70,0.85)');
    TM.line(ctx, wx + 38, 138, wx + 38, 210, '#2c3448', 4);
    TM.rect(ctx, wx - 4, 216, 84, 9, '#2c3448');
    for (let i = 0; i < 4; i++) {
      const px = wx + 12 + i * 18;
      TM.poly(ctx, [[px - 6, 216], [px + 6, 216], [px + 4, 206], [px - 4, 206]], '#a85a3c');
      TM.circle(ctx, px, 200, 7, '#3f6b4f');
      TM.circle(ctx, px - 5, 204, 5, '#4c7d5c'); TM.circle(ctx, px + 5, 204, 5, '#355e45');
    }
  }
  /* cat in the middle upper window — diff: cat naps elsewhere */
  if (!F('cat')) TM.cat(ctx, 300, 212, 26, '#241d2e', '#ffd98f');
  /* sign */
  TM.fillRR(ctx, 176, 232, 248, 38, 8, '#1f4a44');
  ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = 2; TM.rr(ctx, 180, 236, 240, 30, 6); ctx.stroke();
  /* sign lettering — diff: the shop renames itself */
  TM.text(ctx, F('sign') ? 'THE COSY BOOKSHOP' : 'THE RAINY BOOKSHOP', 300, 258,
    '700 20px Georgia, serif', '#ffe9b8', 'center');
  /* big display window: shelves of colourful books */
  TM.fillRR(ctx, 140, 282, 250, 100, 8, '#2c3448');
  TM.fillRR(ctx, 148, 290, 234, 84, 5, TM.grad(ctx, 0, 290, 0, 374, [[0, '#ffe0ae'], [1, '#eda45e']]));
  TM.glow(ctx, 265, 332, 150, '#ffca7a');
  const bookCols = ['#b8434f', '#2e6b8a', '#3f7d5c', '#e0a458', '#6e4a8a', '#c96a3c', '#4878a8', '#8a3c5e'];
  const shelf = (y, seed, skipAt) => {
    const rnd = TM.rng(seed);
    let x = 158;
    TM.rect(ctx, 154, y + 34, 222, 5, '#7a4a2e');
    let idx = 0;
    while (x < 362) {
      const bw = 9 + rnd() * 8, bh = 26 + rnd() * 8;
      if (idx !== skipAt) {
        TM.fillRR(ctx, x, y + 34 - bh, bw, bh, 2, bookCols[Math.floor(rnd() * bookCols.length)]);
        TM.line(ctx, x + 2, y + 34 - bh + 6, x + bw - 2, y + 34 - bh + 6, 'rgba(255,240,210,0.7)', 1.6);
      } else {
        rnd(); /* keep the sequence aligned between panels */
      }
      x += bw + 2.5; idx++;
    }
  };
  shelf(292, 301, -1);
  /* diff: one book missing from the lower shelf */
  shelf(336, 302, F('book') ? 7 : -1);
  /* reading lamp inside */
  TM.line(ctx, 356, 374, 356, 336, '#5e3c22', 4);
  TM.poly(ctx, [[340, 336], [372, 336], [364, 318], [348, 318]], '#2e6b5c');
  TM.glow(ctx, 356, 340, 34, '#ffe0ae');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  TM.poly(ctx, [[176, 374], [226, 290], [252, 290], [202, 374]], 'rgba(255,255,255,0.13)');
  /* door, bell, hanging lanterns — diff: lantern count */
  TM.fillRR(ctx, 412, 282, 58, 100, 24, '#1f4a44');
  TM.fillRR(ctx, 420, 292, 42, 44, 18, '#ffd9a0');
  TM.line(ctx, 441, 292, 441, 336, '#1f4a44', 4);
  TM.circle(ctx, 462, 348, 3.6, '#e8c98a');
  TM.fillRR(ctx, 428, 344, 26, 16, 3, '#f6e3c8');
  TM.text(ctx, 'OPEN', 441, 356, '700 9px Georgia, serif', '#5e3c22', 'center');
  const lanterns = F('lantern') ? 2 : 3;
  for (let i = 0; i < lanterns; i++) {
    const x = 432 + i * 38, y = 252 + (i % 2) * 8;
    TM.line(ctx, x, 232, x, y - 12, '#1a2233', 2);
    TM.glow(ctx, x, y, 30, '#ffb37a');
    TM.ellipse(ctx, x, y, 11, 14, '#ff9d5c');
    ctx.strokeStyle = 'rgba(140,60,30,0.7)'; ctx.lineWidth = 1.4;
    for (const k of [-6, 0, 6]) {
      ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) + 3, 14, 0, 0, Math.PI * 2); ctx.stroke();
    }
    TM.rect(ctx, x - 5, y - 17, 10, 4, '#8a4a2e');
    TM.line(ctx, x, y + 14, x, y + 22, '#c22f42', 2.4);
  }
  /* wet pavement + puddles */
  TM.rect(ctx, 0, 382, W, 68, TM.grad(ctx, 0, 382, 0, H, [[0, '#3d4a5c'], [1, '#28323f']]));
  const rndP = TM.rng(19);
  ctx.strokeStyle = 'rgba(170,195,225,0.28)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) TM.line(ctx, 0, 392 + i * 9, W, 390 + i * 9, 'rgba(170,195,225,0.16)', 1.2);
  for (let i = 0; i < 8; i++) {
    const x = 40 + rndP() * 520, y = 396 + rndP() * 44;
    TM.ellipse(ctx, x, y, 26 + rndP() * 40, 6 + rndP() * 5, 'rgba(150,185,225,0.30)');
    TM.ellipse(ctx, x, y, 14 + rndP() * 18, 3.4, 'rgba(255,205,140,0.28)');
  }
  /* paper boat in the big puddle — diff: boat colour */
  TM.ellipse(ctx, 150, 424, 74, 13, 'rgba(150,185,225,0.4)');
  const boatC = F('boat') ? '#ff8fb3' : '#f2ead8';
  TM.poly(ctx, [[126, 424], [174, 424], [162, 434], [138, 434]], boatC);
  TM.poly(ctx, [[150, 424], [150, 402], [166, 424]], boatC);
  TM.poly(ctx, [[150, 424], [150, 408], [138, 424]], 'rgba(0,0,0,0.14)');
  ctx.strokeStyle = 'rgba(220,238,255,0.6)'; ctx.lineWidth = 1.4;
  for (const r of [16, 26]) { ctx.beginPath(); ctx.ellipse(150, 428, r, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); }
  /* passer-by with umbrella — diff: umbrella colour */
  const umb = F('umbrella') ? '#e0a458' : '#c22f42';
  TM.ellipse(ctx, 520, 432, 34, 7, 'rgba(0,0,0,0.30)');
  TM.poly(ctx, [[506, 432], [512, 372], [530, 372], [536, 432]], '#2c3a52');      /* coat */
  TM.circle(ctx, 521, 360, 12, '#e8b898');                                       /* head */
  TM.poly(ctx, [[509, 356], [533, 356], [528, 342], [514, 342]], '#3a2c22');      /* hair/hat */
  TM.line(ctx, 528, 388, 542, 360, '#2c3a52', 8);                                /* arm */
  TM.line(ctx, 542, 360, 542, 318, '#1a2233', 3.4);                              /* shaft */
  ctx.beginPath(); ctx.arc(542, 322, 52, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = umb; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.6;
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI + i * Math.PI / 4;
    TM.line(ctx, 542, 322, 542 + Math.cos(a) * 52, 322 + Math.sin(a) * 52, 'rgba(0,0,0,0.22)', 1.6);
  }
  for (let i = 0; i < 5; i++) TM.circle(ctx, 502 + i * 20, 322, 4, umb);
  TM.fillRR(ctx, 492, 392, 20, 26, 3, '#e8c98a');                                /* book bag */
  TM.rect(ctx, 496, 386, 12, 8, '#b8434f');
  /* stack of books + crate by the door, bicycle */
  TM.planks(ctx, 96, 352, 40, 30, '#6e4a30', 'rgba(30,18,10,0.6)', 3, 27);
  const stackCols = ['#2e6b8a', '#b8434f', '#3f7d5c'];
  for (let i = 0; i < 3; i++) TM.fillRR(ctx, 100 + i * 3, 344 - i * 11, 34 - i * 4, 10, 2, stackCols[i]);
  /* rain streaks over everything */
  const rndRain = TM.rng(400);
  ctx.strokeStyle = 'rgba(205,225,250,0.4)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const x = rndRain() * (W + 60) - 30, y = rndRain() * H, l = 12 + rndRain() * 16;
    TM.line(ctx, x, y, x - l * 0.28, y + l, 'rgba(205,225,250,0.38)', 1.3);
  }
  /* splash rings */
  for (let i = 0; i < 16; i++) {
    const x = rndRain() * W, y = 390 + rndRain() * 54;
    ctx.beginPath(); ctx.ellipse(x, y, 5 + rndRain() * 6, 2, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220,238,255,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* 4 · Winter Train Station — 6 differences                             */
/* ------------------------------------------------------------------ */
function paintStation(ctx, F) {
  TM.rect(ctx, 0, 0, W, H, TM.grad(ctx, 0, 0, 0, H, [
    [0, '#1d2c52'], [0.42, '#3a4a7d'], [0.7, '#7d84b0'], [1, '#c9cede'],
  ]));
  TM.stars(ctx, 303, 90, W, 190, 0.8);
  TM.moon(ctx, 76, 64, 26, false, '#f4ecd8', '#26365e');
  /* far pines + hills */
  TM.poly(ctx, [[0, 250], [120, 196], [260, 238], [420, 192], [600, 240], [600, 450], [0, 450]], '#54628f');
  const rndPine = TM.rng(71);
  for (let i = 0; i < 26; i++) {
    const x = rndPine() * W, y = 238 + rndPine() * 26;
    TM.pine(ctx, x, y, 34 + rndPine() * 40, '#2c3a63', '#232c4a');
  }
  TM.poly(ctx, [[0, 292], [160, 258], [340, 284], [600, 262], [600, 450], [0, 450]], '#dfe5f2');
  /* station building */
  TM.rect(ctx, 56, 196, 250, 128, TM.grad(ctx, 56, 0, 306, 0, [[0, '#7a4a4a'], [1, '#5e383e']]));
  TM.bricks(ctx, 56, 196, 250, 128, 'rgba(0,0,0,0)', 'rgba(40,20,24,0.35)', 33);
  TM.poly(ctx, [[42, 200], [320, 200], [278, 146], [84, 146]], '#3a3f5e');
  TM.poly(ctx, [[42, 200], [320, 200], [306, 186], [56, 186]], '#eef2fa');      /* snow on eaves */
  TM.poly(ctx, [[84, 146], [278, 146], [262, 134], [100, 134]], '#eef2fa');
  TM.bricks(ctx, 248, 104, 28, 48, '#5e383e', 'rgba(40,20,24,0.4)', 8);
  TM.rect(ctx, 242, 96, 40, 11, '#eef2fa');
  ctx.strokeStyle = 'rgba(240,244,252,0.6)'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = 5 + i * 3;
    ctx.beginPath(); ctx.arc(262 + i * 12, 86 - i * 14, 7 + i * 4, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  }
  /* clock tower — diff: clock hands */
  TM.rect(ctx, 156, 118, 52, 84, '#6e4248');
  TM.poly(ctx, [[148, 122], [216, 122], [182, 84]], '#2e3352');
  TM.poly(ctx, [[148, 122], [216, 122], [206, 112], [158, 112]], '#eef2fa');
  TM.circle(ctx, 182, 152, 24, '#f6efdc');
  ctx.beginPath(); ctx.arc(182, 152, 24, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e3352'; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    TM.line(ctx, 182 + Math.cos(a) * 18, 152 + Math.sin(a) * 18,
      182 + Math.cos(a) * 21, 152 + Math.sin(a) * 21, '#2e3352', 2);
  }
  const hourA = F('clock') ? -Math.PI / 2 + 3.6 : -Math.PI / 2 + 5.2;
  const minA = F('clock') ? -Math.PI / 2 + 0.6 : -Math.PI / 2 + 2.4;
  TM.line(ctx, 182, 152, 182 + Math.cos(hourA) * 11, 152 + Math.sin(hourA) * 11, '#2e3352', 4);
  TM.line(ctx, 182, 152, 182 + Math.cos(minA) * 17, 152 + Math.sin(minA) * 17, '#2e3352', 3);
  TM.circle(ctx, 182, 152, 3, '#c22f42');
  /* station sign + windows + door */
  TM.fillRR(ctx, 76, 214, 210, 30, 6, '#22304e');
  TM.text(ctx, 'WINTERVALE STATION', 181, 235, '700 16px Georgia, serif', '#ffe9b8', 'center');
  for (const wx of [76, 140, 232]) {
    TM.fillRR(ctx, wx, 258, 44, 52, 5, '#2e3352');
    TM.fillRR(ctx, wx + 5, 263, 34, 42, 3, '#ffd98f');
    TM.line(ctx, wx + 22, 263, wx + 22, 305, '#2e3352', 3.4);
    TM.glow(ctx, wx + 22, 284, 44, '#ffca7a');
    TM.rect(ctx, wx - 3, 310, 50, 7, '#eef2fa');
  }
  /* wreath on the middle window — diff: bow colour */
  ctx.beginPath(); ctx.arc(162, 284, 13, 0, Math.PI * 2);
  ctx.strokeStyle = '#2e6b4f'; ctx.lineWidth = 6; ctx.stroke();
  const bowC = F('wreath') ? '#e8b96a' : '#c22f42';
  TM.poly(ctx, [[162, 297], [148, 290], [150, 304]], bowC);
  TM.poly(ctx, [[162, 297], [176, 290], [174, 304]], bowC);
  TM.circle(ctx, 162, 297, 4, bowC);
  /* platform, benches, suitcases */
  TM.rect(ctx, 0, 324, W, 44, '#aab4cc');
  TM.rect(ctx, 0, 324, W, 8, '#eef2fa');
  ctx.strokeStyle = 'rgba(90,104,140,0.5)'; ctx.lineWidth = 1.4;
  for (let x = 20; x < W; x += 46) TM.line(ctx, x, 336, x - 12, 366, 'rgba(90,104,140,0.45)', 1.4);
  const bench = (x, y) => {
    TM.planks(ctx, x, y, 74, 10, '#7a5230', 'rgba(40,24,12,0.6)', 2, 5);
    TM.planks(ctx, x, y - 20, 74, 9, '#7a5230', 'rgba(40,24,12,0.6)', 2, 6);
    TM.rect(ctx, x + 4, y + 10, 6, 16, '#2e3352'); TM.rect(ctx, x + 64, y + 10, 6, 16, '#2e3352');
    TM.rect(ctx, x, y - 4, 74, 5, '#eef2fa');
  };
  bench(64, 338);
  /* suitcase stack — diff: top suitcase colour */
  TM.fillRR(ctx, 150, 344, 46, 26, 5, '#8a5a34');
  TM.line(ctx, 150, 357, 196, 357, '#5e3c22', 3);
  TM.fillRR(ctx, 156, 320, 36, 24, 5, F('suitcase') ? '#2e7d8a' : '#b8434f');
  TM.line(ctx, 156, 332, 192, 332, 'rgba(0,0,0,0.3)', 3);
  TM.fillRR(ctx, 166, 312, 16, 9, 4, '#5e3c22');
  /* train */
  TM.rect(ctx, 330, 216, 270, 96, TM.grad(ctx, 0, 216, 0, 312, [[0, '#2e6b5c'], [1, '#1d4a3f']]));
  TM.rect(ctx, 330, 216, 270, 14, '#eef2fa');
  TM.rect(ctx, 330, 286, 270, 8, '#e8b96a');
  TM.poly(ctx, [[330, 216], [306, 240], [306, 312], [330, 312]], '#26584c');
  TM.fillRR(ctx, 312, 248, 20, 34, 6, '#ffd98f');
  TM.glow(ctx, 322, 265, 30, '#ffca7a');
  /* carriage windows; one passenger silhouette — diff: passenger gone */
  for (let i = 0; i < 4; i++) {
    const x = 348 + i * 62;
    TM.fillRR(ctx, x, 240, 48, 42, 8, '#1d3a34');
    TM.fillRR(ctx, x + 4, 244, 40, 34, 6, TM.grad(ctx, 0, 244, 0, 278, [[0, '#ffe3ae'], [1, '#f2a95e']]));
    TM.glow(ctx, x + 24, 261, 40, '#ffca7a');
    if (i === 1 && !F('passenger')) {
      TM.circle(ctx, x + 24, 258, 9, '#3a2c3e');
      TM.ellipse(ctx, x + 24, 280, 13, 9, '#3a2c3e');
      TM.poly(ctx, [[x + 13, 250], [x + 35, 250], [x + 29, 240], [x + 19, 240]], '#b8434f');
    }
    if (i === 3) { /* a little dog looking out */
      TM.circle(ctx, x + 24, 262, 8, '#8a5a34');
      TM.ellipse(ctx, x + 15, 254, 4, 8, '#6e4526', 0.4);
      TM.ellipse(ctx, x + 33, 254, 4, 8, '#6e4526', -0.4);
      TM.circle(ctx, x + 21, 260, 1.8, '#241d2e'); TM.circle(ctx, x + 27, 260, 1.8, '#241d2e');
    }
  }
  /* wheels + steam */
  for (const wx of [352, 416, 486, 556]) {
    TM.circle(ctx, wx, 322, 17, '#22283f'); TM.circle(ctx, wx, 322, 6, '#8d99b8');
    ctx.strokeStyle = '#8d99b8'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3 + 0.4;
      TM.line(ctx, wx - Math.cos(a) * 15, 322 - Math.sin(a) * 15, wx + Math.cos(a) * 15, 322 + Math.sin(a) * 15, '#8d99b8', 2.2);
    }
  }
  for (let i = 0; i < 5; i++) TM.circle(ctx, 314 - i * 13, 306 - i * 10, 7 + i * 3.4, 'rgba(240,244,252,0.34)');
  /* tracks */
  TM.rect(ctx, 0, 368, W, 82, TM.grad(ctx, 0, 368, 0, H, [[0, '#d7deee'], [1, '#aeb9d4']]));
  for (let x = 6; x < W; x += 34) TM.rect(ctx, x, 380, 20, 44, '#5e4a3a');
  TM.rect(ctx, 0, 384, W, 5, '#7d8aa8'); TM.rect(ctx, 0, 412, W, 5, '#7d8aa8');
  TM.rect(ctx, 0, 384, W, 2, '#e8eef8'); TM.rect(ctx, 0, 412, W, 2, '#e8eef8');
  /* signal post — diff: signal colour */
  TM.line(ctx, 282, 384, 282, 300, '#2e3352', 6);
  TM.fillRR(ctx, 268, 262, 28, 44, 6, '#1d2438');
  const sigRed = !F('signal');
  TM.circle(ctx, 282, 275, 8, sigRed ? '#ff4a4a' : '#5e2c2c');
  TM.circle(ctx, 282, 295, 8, sigRed ? '#2c4a38' : '#3ddc84');
  TM.glow(ctx, 282, sigRed ? 275 : 295, 26, sigRed ? '#ff4a4a' : '#3ddc84');
  /* snowman with scarf */
  TM.ellipse(ctx, 44, 398, 40, 9, 'rgba(120,140,190,0.35)');
  TM.circle(ctx, 44, 378, 26, '#f4f7fd'); TM.circle(ctx, 44, 340, 19, '#f8fbff'); TM.circle(ctx, 44, 312, 14, '#ffffff');
  TM.circle(ctx, 39, 309, 2, '#241d2e'); TM.circle(ctx, 49, 309, 2, '#241d2e');
  TM.poly(ctx, [[44, 312], [62, 316], [44, 318]], '#e07a2e');
  TM.circle(ctx, 44, 338, 2.6, '#241d2e'); TM.circle(ctx, 44, 350, 2.6, '#241d2e');
  /* snowman scarf — diff: scarf colour */
  const scarfC = F('snowman') ? '#c22f42' : '#2e6b8a';
  TM.fillRR(ctx, 30, 322, 28, 9, 4, scarfC);
  TM.fillRR(ctx, 50, 330, 10, 24, 4, scarfC);
  TM.line(ctx, 26, 340, 6, 322, '#5e3c22', 3.4); TM.line(ctx, 62, 340, 82, 320, '#5e3c22', 3.4);
  TM.rect(ctx, 32, 288, 24, 6, '#241d2e'); TM.rect(ctx, 36, 268, 16, 21, '#2e3352');
  /* falling snow */
  const rndSnow = TM.rng(909);
  for (let i = 0; i < 170; i++) {
    ctx.globalAlpha = 0.35 + rndSnow() * 0.6;
    TM.circle(ctx, rndSnow() * W, rndSnow() * H, 1 + rndSnow() * 2.4, '#ffffff');
  }
  ctx.globalAlpha = 1;
  /* lamp posts along platform */
  for (const lx of [222, 596]) {
    TM.line(ctx, lx, 366, lx, 292, '#2e3352', 5);
    TM.glow(ctx, lx, 284, 40, '#ffca7a');
    TM.circle(ctx, lx, 284, 8, '#ffe9b8');
    TM.poly(ctx, [[lx - 11, 278], [lx + 11, 278], [lx, 264]], '#2e3352');
  }
}

/* ------------------------------------------------------------------ */
/* 5 · Firefly Forest Camp — 6 differences                              */
/* ------------------------------------------------------------------ */
function paintCamp(ctx, F) {
  TM.rect(ctx, 0, 0, W, H, TM.grad(ctx, 0, 0, 0, H, [
    [0, '#0a1f2e'], [0.45, '#123a3a'], [0.78, '#1d4a3a'], [1, '#14332a'],
  ]));
  TM.stars(ctx, 505, 150, W, 240, 0.95);
  TM.moon(ctx, 522, 66, 28, false, '#f2f7d8', '#10283a');
  /* layered pine ridges */
  const ridge = (yBase, hMin, hMax, color, seed, n) => {
    const rnd = TM.rng(seed);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * (W + 60) - 30 + (rnd() - 0.5) * 26;
      TM.pine(ctx, x, yBase + rnd() * 14, hMin + rnd() * (hMax - hMin), color, color);
    }
  };
  ridge(300, 90, 150, '#0e2c33', 61, 16);
  ridge(344, 110, 180, '#0c2626', 62, 13);
  /* clearing */
  TM.ellipse(ctx, 300, 470, 360, 130, '#1e4d36');
  TM.ellipse(ctx, 300, 452, 300, 104, '#256040');
  const rndG = TM.rng(83);
  ctx.strokeStyle = 'rgba(120,210,150,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 90; i++) {
    const x = rndG() * W, y = 356 + rndG() * 90;
    TM.line(ctx, x, y, x + (rndG() - 0.5) * 6, y - 6 - rndG() * 7, 'rgba(120,210,150,0.45)', 1.6);
  }
  for (let i = 0; i < 26; i++) {
    TM.circle(ctx, rndG() * W, 366 + rndG() * 78, 1.8, ['#ffd9ec', '#fff3b8', '#c8e6ff'][i % 3]);
  }
  /* big framing trees */
  TM.pine(ctx, 36, 448, 330, '#081c20', '#1d140e');
  TM.pine(ctx, 572, 452, 356, '#081c20', '#1d140e');
  TM.pine(ctx, 104, 430, 210, '#0a2426', '#1d140e');
  /* owl on a branch — diff: eyes open / shut */
  TM.line(ctx, 96, 196, 176, 182, '#2c1e14', 9);
  TM.line(ctx, 140, 188, 164, 164, '#2c1e14', 5);
  TM.ellipse(ctx, 138, 158, 19, 24, '#6e5238');
  TM.ellipse(ctx, 138, 166, 12, 16, '#c9a876');
  TM.circle(ctx, 138, 136, 16, '#7d5f40');
  TM.poly(ctx, [[124, 126], [120, 110], [134, 120]], '#6e5238');
  TM.poly(ctx, [[152, 126], [156, 110], [142, 120]], '#6e5238');
  TM.circle(ctx, 131, 136, 7.5, '#f2e4c8'); TM.circle(ctx, 145, 136, 7.5, '#f2e4c8');
  if (!F('owl')) {
    TM.circle(ctx, 131, 136, 3.6, '#1d140e'); TM.circle(ctx, 145, 136, 3.6, '#1d140e');
    TM.circle(ctx, 132.4, 134.6, 1.2, '#ffffff'); TM.circle(ctx, 146.4, 134.6, 1.2, '#ffffff');
  } else {
    TM.line(ctx, 125, 136, 137, 136, '#1d140e', 2.6);
    TM.line(ctx, 139, 136, 151, 136, '#1d140e', 2.6);
  }
  TM.poly(ctx, [[134, 144], [142, 144], [138, 150]], '#e0a458');
  TM.line(ctx, 130, 182, 130, 190, '#e0a458', 3); TM.line(ctx, 146, 182, 146, 190, '#e0a458', 3);
  /* tent — diff: stripe colour on the flysheet */
  TM.ellipse(ctx, 196, 404, 118, 18, 'rgba(0,0,0,0.35)');
  TM.poly(ctx, [[96, 402], [196, 286], [296, 402]], '#c96a3c');
  TM.poly(ctx, [[196, 286], [296, 402], [238, 402]], '#a85430');
  const stripe = F('tent') ? '#2e9d8a' : '#f2c14e';
  TM.poly(ctx, [[140, 354], [196, 286], [252, 354], [236, 354], [196, 306], [156, 354]], stripe);
  TM.poly(ctx, [[164, 402], [196, 330], [228, 402]], '#3a2418');
  TM.poly(ctx, [[196, 330], [228, 402], [196, 402]], '#54341f');
  TM.glow(ctx, 196, 378, 44, '#ffca7a');
  TM.line(ctx, 196, 286, 196, 268, '#2c1e14', 3.4);
  TM.poly(ctx, [[196, 268], [224, 275], [196, 283]], '#d94f5e');
  TM.line(ctx, 110, 388, 76, 410, 'rgba(240,230,200,0.7)', 2);
  TM.line(ctx, 282, 388, 318, 410, 'rgba(240,230,200,0.7)', 2);
  TM.circle(ctx, 76, 410, 3, '#c9a876'); TM.circle(ctx, 318, 410, 3, '#c9a876');
  /* campfire with logs, stones, kettle */
  TM.ellipse(ctx, 392, 410, 86, 20, 'rgba(0,0,0,0.35)');
  TM.glow(ctx, 392, 386, 96, '#ff9d4a');
  const rndStone = TM.rng(97);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    TM.ellipse(ctx, 392 + Math.cos(a) * 44, 404 + Math.sin(a) * 12, 10, 7, '#5e6a72');
  }
  TM.line(ctx, 362, 406, 420, 392, '#4a2e1a', 9);
  TM.line(ctx, 422, 406, 364, 392, '#5e3a20', 9);
  const flame = (x, y, s, c) => {
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y);
    ctx.quadraticCurveTo(x - 16 * s, y - 30 * s, x, y - 52 * s);
    ctx.quadraticCurveTo(x + 16 * s, y - 30 * s, x + 14 * s, y);
    ctx.quadraticCurveTo(x, y + 8 * s, x - 14 * s, y);
    ctx.fillStyle = c; ctx.fill();
  };
  flame(392, 402, 1.15, '#e05e2e');
  flame(380, 404, 0.8, '#f28c3c');
  flame(406, 404, 0.85, '#f28c3c');
  flame(392, 402, 0.62, '#ffd166');
  flame(392, 400, 0.34, '#fff3b8');
  for (let i = 0; i < 14; i++) {
    TM.circle(ctx, 372 + rndStone() * 44, 344 + rndStone() * 34, 1.6, '#ffca7a');
  }
  /* tripod + kettle */
  TM.line(ctx, 392, 322, 356, 404, '#2c1e14', 4);
  TM.line(ctx, 392, 322, 428, 404, '#2c1e14', 4);
  TM.line(ctx, 392, 322, 392, 344, '#2c1e14', 3);
  TM.ellipse(ctx, 392, 360, 17, 14, '#3a444e');
  TM.poly(ctx, [[406, 354], [420, 346], [408, 364]], '#3a444e');
  ctx.beginPath(); ctx.arc(392, 348, 12, Math.PI, 0);
  ctx.strokeStyle = '#3a444e'; ctx.lineWidth = 3.4; ctx.stroke();
  /* log seats, guitar, backpack, mugs — diff: mug colour */
  TM.fillRR(ctx, 300, 408, 66, 18, 9, '#6e4a2c');
  TM.ellipse(ctx, 366, 417, 9, 9, '#c9a876'); TM.ellipse(ctx, 366, 417, 5, 5, '#a8845a');
  TM.fillRR(ctx, 428, 408, 62, 18, 9, '#6e4a2c');
  TM.ellipse(ctx, 428, 417, 9, 9, '#c9a876');
  ctx.save(); ctx.translate(322, 384); ctx.rotate(-0.5);
  TM.ellipse(ctx, 0, 14, 17, 20, '#b87340');
  TM.ellipse(ctx, 0, -4, 13, 14, '#c98a4e');
  TM.circle(ctx, 0, 2, 7, '#2c1e14');
  TM.fillRR(ctx, -4, -52, 8, 42, 3, '#5e3a20');
  TM.fillRR(ctx, -6, -62, 12, 12, 3, '#4a2e1a');
  ctx.restore();
  TM.fillRR(ctx, 452, 366, 34, 44, 10, '#2e6b8a');
  TM.fillRR(ctx, 458, 382, 22, 20, 6, '#245a76');
  TM.fillRR(ctx, 460, 354, 18, 14, 6, '#e0a458');
  const mugC = F('mug') ? '#d94f5e' : '#3dd6c4';
  TM.fillRR(ctx, 336, 392, 15, 16, 3, mugC);
  ctx.beginPath(); ctx.arc(354, 400, 6, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = mugC; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(343, 384, 5, Math.PI * 0.2, Math.PI * 1.1); ctx.stroke();
  /* mushrooms — diff: one mushroom missing */
  const shroom = (x, y, s) => {
    TM.fillRR(ctx, x - 4 * s, y - 12 * s, 8 * s, 12 * s, 3 * s, '#f2e4c8');
    ctx.beginPath(); ctx.arc(x, y - 12 * s, 13 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#c94f5e'; ctx.fill();
    TM.circle(ctx, x - 6 * s, y - 18 * s, 2.4 * s, '#fff3e0');
    TM.circle(ctx, x + 4 * s, y - 21 * s, 2 * s, '#fff3e0');
    TM.circle(ctx, x + 8 * s, y - 15 * s, 1.7 * s, '#fff3e0');
  };
  shroom(96, 436, 1); shroom(122, 442, 0.7);
  if (!F('shroom')) shroom(508, 434, 1.1);
  shroom(532, 442, 0.75);
  /* lantern on a stump — diff: lantern lit / dark */
  TM.fillRR(ctx, 492, 384, 30, 34, 5, '#5e3a20');
  TM.ellipse(ctx, 507, 384, 15, 5, '#c9a876');
  if (!F('lantern')) TM.glow(ctx, 507, 362, 52, '#ffca7a');
  TM.fillRR(ctx, 496, 346, 22, 32, 5, F('lantern') ? '#33505a' : '#ffd98f');
  ctx.strokeStyle = '#1d2c33'; ctx.lineWidth = 3;
  TM.rr(ctx, 496, 346, 22, 32, 5); ctx.stroke();
  TM.line(ctx, 507, 346, 507, 378, '#1d2c33', 2.4);
  TM.rect(ctx, 493, 340, 28, 7, '#1d2c33');
  ctx.beginPath(); ctx.arc(507, 340, 8, Math.PI, 0);
  ctx.strokeStyle = '#1d2c33'; ctx.lineWidth = 2.6; ctx.stroke();
  /* fireflies — diff: a bright cluster appears */
  const rndF = TM.rng(606);
  for (let i = 0; i < 34; i++) {
    const x = 60 + rndF() * 480, y = 190 + rndF() * 190;
    TM.glow(ctx, x, y, 9, '#d8f79a');
    TM.circle(ctx, x, y, 1.9, '#f4ffb8');
  }
  if (F('fireflies')) {
    const rndC2 = TM.rng(707);
    for (let i = 0; i < 12; i++) {
      const x = 452 + (rndC2() - 0.5) * 74, y = 238 + (rndC2() - 0.5) * 66;
      TM.glow(ctx, x, y, 14, '#d8f79a');
      TM.circle(ctx, x, y, 2.6, '#f4ffb8');
    }
  }
  /* hanging festoon between trees */
  TM.festoon(ctx, 108, 250, 300, 222, 34, 7, ['#ffd98f', '#ffb3c8', '#a8e6cf'], 41);
  TM.festoon(ctx, 300, 222, 500, 246, 30, 7, ['#ffd98f', '#a8d8ff', '#ffb3c8'], 42);
}

/* ------------------------------------------------------------------ */
/* 6 · Coral Lighthouse — 7 differences                                 */
/* ------------------------------------------------------------------ */
function paintLighthouse(ctx, F) {
  TM.rect(ctx, 0, 0, W, H, TM.grad(ctx, 0, 0, 0, 300, [
    [0, '#2a3a7d'], [0.45, '#7a5a9e'], [0.78, '#e88a7a'], [1, '#ffb37a'],
  ]));
  TM.stars(ctx, 707, 80, W, 150, 0.75);
  /* low sun + clouds */
  TM.glow(ctx, 120, 252, 90, '#ffd98f');
  TM.circle(ctx, 120, 252, 30, '#ffe9b8');
  const cloud = (x, y, s, c) => {
    TM.ellipse(ctx, x, y, 44 * s, 15 * s, c);
    TM.ellipse(ctx, x - 26 * s, y + 5 * s, 30 * s, 11 * s, c);
    TM.ellipse(ctx, x + 28 * s, y + 5 * s, 32 * s, 12 * s, c);
    TM.ellipse(ctx, x + 2 * s, y - 11 * s, 28 * s, 13 * s, c);
  };
  cloud(150, 84, 1, 'rgba(255,205,190,0.75)');
  cloud(420, 56, 0.8, 'rgba(255,190,200,0.65)');
  cloud(530, 128, 0.66, 'rgba(240,180,205,0.6)');
  cloud(70, 168, 0.6, 'rgba(255,215,190,0.55)');
  /* gulls — diff: an extra gull */
  TM.gull(ctx, 250, 92, 17, '#2c2c52');
  TM.gull(ctx, 306, 122, 13, '#2c2c52');
  TM.gull(ctx, 196, 140, 11, '#3a3a63');
  if (F('gull')) TM.gull(ctx, 452, 168, 15, '#2c2c52');
  /* sea */
  TM.rect(ctx, 0, 282, W, 168, TM.grad(ctx, 0, 282, 0, H, [
    [0, '#e89a7a'], [0.18, '#7a6aa8'], [0.45, '#2e5a8a'], [1, '#173d63'],
  ]));
  const rndSea = TM.rng(808);
  for (let i = 0; i < 90; i++) {
    const y = 292 + rndSea() * 150, x = rndSea() * W;
    const warm = y < 330;
    TM.line(ctx, x, y, x + 12 + rndSea() * 30, y,
      warm ? 'rgba(255,205,150,0.55)' : 'rgba(170,220,245,0.4)', 2);
  }
  /* sun glitter path */
  for (let i = 0; i < 26; i++) {
    const y = 290 + i * 6, wHalf = 12 + i * 2.4;
    const x = 120 + (rndSea() - 0.5) * wHalf * 1.6;
    TM.line(ctx, x - wHalf * 0.4, y, x + wHalf * 0.4, y, 'rgba(255,220,160,0.65)', 2.6);
  }
  /* rocky island */
  TM.poly(ctx, [[330, 450], [356, 356], [412, 322], [486, 330], [540, 372], [566, 450]], '#4a3a52');
  TM.poly(ctx, [[356, 356], [412, 322], [448, 340], [404, 392], [366, 400]], '#5e4a63');
  TM.poly(ctx, [[486, 330], [540, 372], [528, 420], [472, 392]], '#3d2f45');
  const rndRock = TM.rng(99);
  for (let i = 0; i < 16; i++) {
    const x = 360 + rndRock() * 190, y = 352 + rndRock() * 84;
    TM.poly(ctx, [[x - 12, y], [x, y - 9 - rndRock() * 8], [x + 13, y]], 'rgba(20,14,30,0.35)');
  }
  /* foam at the waterline */
  ctx.strokeStyle = 'rgba(240,250,255,0.75)'; ctx.lineWidth = 2.6;
  for (const [fx, fy, fr] of [[352, 402, 30], [420, 424, 42], [512, 410, 36], [556, 440, 26]]) {
    ctx.beginPath(); ctx.ellipse(fx, fy, fr, fr * 0.2, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
  }
  /* lighthouse tower — diff: stripe colour */
  const stripeC = F('stripes') ? '#2e9d8a' : '#d94f5e';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(404, 344); ctx.lineTo(422, 150); ctx.lineTo(470, 150); ctx.lineTo(488, 344);
  ctx.closePath(); ctx.clip();
  TM.rect(ctx, 396, 140, 100, 214, '#f6efdc');
  for (let i = 0; i < 3; i++) TM.rect(ctx, 396, 176 + i * 58, 100, 30, stripeC);
  TM.rect(ctx, 396, 140, 100, 214, TM.grad(ctx, 404, 0, 488, 0, [
    [0, 'rgba(255,190,140,0.28)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(30,20,60,0.30)'],
  ]));
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,28,52,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(404, 344); ctx.lineTo(422, 150); ctx.lineTo(470, 150); ctx.lineTo(488, 344);
  ctx.stroke();
  /* tower windows + door */
  for (const wy of [196, 254]) {
    TM.fillRR(ctx, 436, wy, 20, 28, 9, '#2c2c52');
    TM.fillRR(ctx, 439, wy + 3, 14, 22, 7, '#ffd98f');
    TM.glow(ctx, 446, wy + 14, 26, '#ffca7a');
  }
  TM.fillRR(ctx, 432, 302, 28, 44, 13, '#2c4a5e');
  TM.circle(ctx, 454, 326, 3, '#e8b96a');
  /* gallery + lamp room; beam — diff: beam on / off */
  TM.rect(ctx, 410, 138, 72, 12, '#2c2c52');
  for (let x = 414; x <= 478; x += 9) TM.line(ctx, x, 138, x, 124, '#2c2c52', 2.6);
  TM.line(ctx, 410, 124, 482, 124, '#2c2c52', 3.4);
  if (!F('beam')) {
    TM.poly(ctx, [[438, 96], [30, 34], [30, 128], [438, 116]],
      TM.grad(ctx, 446, 104, 30, 80, [[0, 'rgba(255,240,190,0.50)'], [1, 'rgba(255,240,190,0)']]));
    TM.poly(ctx, [[454, 96], [600, 66], [600, 168], [454, 116]],
      TM.grad(ctx, 446, 104, 600, 120, [[0, 'rgba(255,240,190,0.42)'], [1, 'rgba(255,240,190,0)']]));
  }
  TM.fillRR(ctx, 424, 88, 44, 38, 5, '#2c2c52');
  TM.fillRR(ctx, 429, 93, 34, 28, 4, F('beam') ? '#5e6a8a' : '#fff3b8');
  if (!F('beam')) TM.glow(ctx, 446, 107, 54, '#ffe9a8');
  TM.line(ctx, 446, 93, 446, 121, '#2c2c52', 3.4);
  TM.poly(ctx, [[418, 90], [474, 90], [446, 62]], '#d94f5e');
  TM.circle(ctx, 446, 60, 5, '#e8b96a');
  /* keeper's cottage */
  TM.rect(ctx, 330, 330, 66, 44, '#e8dcc4');
  TM.poly(ctx, [[322, 332], [404, 332], [363, 302]], '#8a4a52');
  TM.fillRR(ctx, 342, 344, 18, 20, 3, '#ffd98f');
  TM.glow(ctx, 351, 354, 26, '#ffca7a');
  TM.fillRR(ctx, 368, 342, 16, 32, 7, '#2c4a5e');
  /* flag on the rocks — diff: flag colour */
  TM.line(ctx, 522, 372, 522, 322, '#2c2c52', 3.4);
  TM.poly(ctx, [[522, 322], [554, 330], [522, 340]], F('flag') ? '#f2c14e' : '#2e9d8a');
  /* sailboat — diff: sail colour */
  TM.ellipse(ctx, 196, 372, 52, 8, 'rgba(20,30,60,0.35)');
  TM.poly(ctx, [[152, 356], [242, 356], [226, 376], [168, 376]], '#6e3a2e');
  TM.rect(ctx, 152, 350, 90, 8, '#8a4f38');
  TM.line(ctx, 197, 352, 197, 262, '#3a2c22', 4.4);
  const sailC = F('sail') ? '#ff8fb3' : '#f6efdc';
  TM.poly(ctx, [[203, 268], [203, 348], [244, 348]], sailC);
  TM.poly(ctx, [[191, 276], [191, 348], [156, 348]], 'rgba(246,239,220,0.92)');
  TM.poly(ctx, [[203, 268], [203, 300], [226, 300]], '#d94f5e');
  TM.circle(ctx, 197, 258, 4, '#e8b96a');
  TM.poly(ctx, [[197, 262], [219, 267], [197, 273]], '#2e9d8a');
  TM.circle(ctx, 182, 344, 7, '#e8b898');
  TM.poly(ctx, [[172, 356], [176, 346], [188, 346], [192, 356]], '#2e6b8a');
  /* turtle surfacing — diff: turtle dives away */
  if (!F('turtle')) {
    TM.ellipse(ctx, 292, 408, 30, 13, '#2e7d5c');
    TM.ellipse(ctx, 292, 403, 22, 10, '#3f9d72');
    ctx.strokeStyle = 'rgba(16,60,44,0.7)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(292, 403, 12, 6, 0, 0, Math.PI * 2); ctx.stroke();
    TM.circle(ctx, 326, 402, 8, '#3f9d72');
    TM.circle(ctx, 329, 400, 1.8, '#12332a');
    TM.ellipse(ctx, 264, 414, 11, 5, '#2e7d5c', 0.5);
    ctx.strokeStyle = 'rgba(220,245,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(292, 414, 40, 8, 0, 0, Math.PI); ctx.stroke();
  }
  /* coral + starfish in the shallows — diff: coral colour */
  const coralC = F('coral') ? '#b388ff' : '#ff7a8a';
  const coral = (x, y, s, c) => {
    ctx.strokeStyle = c; ctx.lineCap = 'round';
    const branch = (bx, by, ang, len, wdt, depth) => {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      TM.line(ctx, bx, by, ex, ey, c, wdt);
      TM.circle(ctx, ex, ey, wdt * 0.62, c);
      if (depth > 0) {
        branch(ex, ey, ang - 0.5, len * 0.72, wdt * 0.72, depth - 1);
        branch(ex, ey, ang + 0.45, len * 0.7, wdt * 0.7, depth - 1);
      }
    };
    branch(x, y, -Math.PI / 2, 26 * s, 8 * s, 3);
  };
  TM.ellipse(ctx, 96, 440, 86, 20, 'rgba(23,61,99,0.55)');
  coral(66, 448, 1.05, coralC);
  coral(118, 450, 0.8, '#ff9d6e');
  coral(160, 452, 0.62, coralC);
  TM.star5(ctx, 214, 434, 13, '#f2a458', 0.4);
  TM.star5(ctx, 250, 446, 9, '#ff8fb3', 1.1);
  for (let i = 0; i < 8; i++) {
    TM.circle(ctx, 40 + rndSea() * 220, 398 + rndSea() * 40, 2.2, 'rgba(220,245,255,0.8)');
  }
  /* distant headland + tiny second lighthouse silhouette */
  TM.poly(ctx, [[0, 292], [0, 262], [70, 250], [150, 268], [210, 292]], '#4a3a63');
  TM.rect(ctx, 58, 222, 12, 34, '#3a2c52');
  TM.circle(ctx, 64, 218, 5, '#ffe9a8');
  TM.glow(ctx, 64, 218, 20, '#ffe9a8');
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */
TM.SCENES = [
  {
    id: 'bakery', title: 'Moonlit Bakery', sub: 'Warm windows, cold street',
    par: 90, paint: paintBakery,
    diffs: [
      { id: 'moon', x: 498, y: 74, r: 40, label: 'the moon turns crescent' },
      { id: 'awning', x: 300, y: 238, r: 62, label: 'the awning changes colour' },
      { id: 'loaf', x: 310, y: 294, r: 30, label: 'a loaf leaves the shelf' },
      { id: 'cat', x: 402, y: 352, r: 34, label: 'the cat leaves the step' },
      { id: 'lamp', x: 108, y: 270, r: 34, label: 'the street lamp goes out' },
    ],
  },
  {
    id: 'observatory', title: 'Desert Observatory', sub: 'First stars over the mesas',
    par: 110, paint: paintObservatory,
    diffs: [
      { id: 'meteor', x: 160, y: 90, r: 46, label: 'a shooting star appears' },
      { id: 'scope', x: 400, y: 205, r: 52, label: 'the telescope tilts' },
      { id: 'flag', x: 317, y: 138, r: 28, label: 'the dome flag changes colour' },
      { id: 'window', x: 365, y: 319, r: 30, label: 'a window goes dark' },
      { id: 'bloom', x: 486, y: 289, r: 32, label: 'the cactus flower vanishes' },
      { id: 'rover', x: 482, y: 362, r: 36, label: 'the rover looks away' },
    ],
  },
  {
    id: 'bookshop', title: 'Rainy Bookshop', sub: 'Lamplight and wet pavement',
    par: 120, paint: paintBookshop,
    diffs: [
      { id: 'cat', x: 300, y: 188, r: 34, label: 'the window cat wanders off' },
      { id: 'book', x: 262, y: 352, r: 34, label: 'a book is missing' },
      { id: 'lantern', x: 508, y: 258, r: 34, label: 'a lantern is taken down' },
      { id: 'boat', x: 150, y: 418, r: 34, label: 'the paper boat turns pink' },
      { id: 'umbrella', x: 542, y: 300, r: 48, label: 'the umbrella changes colour' },
      { id: 'sign', x: 300, y: 251, r: 40, label: 'the shop sign changes' },
    ],
  },
  {
    id: 'station', title: 'Winter Train Station', sub: 'The last train of the evening',
    par: 130, paint: paintStation,
    diffs: [
      { id: 'clock', x: 182, y: 152, r: 34, label: 'the clock tells another time' },
      { id: 'wreath', x: 162, y: 290, r: 30, label: 'the wreath bow changes colour' },
      { id: 'suitcase', x: 174, y: 332, r: 32, label: 'the top suitcase changes colour' },
      { id: 'passenger', x: 434, y: 262, r: 34, label: 'a passenger leaves the train' },
      { id: 'signal', x: 282, y: 284, r: 32, label: 'the signal turns green' },
      { id: 'snowman', x: 44, y: 338, r: 38, label: "the snowman's scarf changes colour" },
    ],
  },
  {
    id: 'camp', title: 'Firefly Forest Camp', sub: 'Embers, owls and guitar songs',
    par: 140, paint: paintCamp,
    diffs: [
      { id: 'owl', x: 138, y: 140, r: 34, label: 'the owl closes its eyes' },
      { id: 'tent', x: 196, y: 322, r: 42, label: 'the tent stripe changes colour' },
      { id: 'mug', x: 346, y: 400, r: 28, label: 'the mug changes colour' },
      { id: 'shroom', x: 508, y: 420, r: 32, label: 'a toadstool disappears' },
      { id: 'lantern', x: 507, y: 362, r: 32, label: 'the lantern goes out' },
      { id: 'fireflies', x: 452, y: 238, r: 46, label: 'fireflies gather in a swarm' },
    ],
  },
  {
    id: 'lighthouse', title: 'Coral Lighthouse', sub: 'Dusk over the reef',
    par: 160, paint: paintLighthouse,
    diffs: [
      { id: 'beam', x: 446, y: 104, r: 52, label: 'the lighthouse beam switches off' },
      { id: 'stripes', x: 446, y: 250, r: 78, label: 'the tower stripes change colour' },
      { id: 'gull', x: 452, y: 168, r: 34, label: 'an extra gull arrives' },
      { id: 'sail', x: 222, y: 308, r: 44, label: 'the sail turns pink' },
      { id: 'turtle', x: 298, y: 404, r: 38, label: 'the turtle dives away' },
      { id: 'coral', x: 80, y: 418, r: 40, label: 'the coral changes colour' },
      { id: 'flag', x: 538, y: 331, r: 30, label: 'the rock flag changes colour' },
    ],
  },
];
TM.TOTAL_DIFFS = TM.SCENES.reduce((n, s) => n + s.diffs.length, 0);
