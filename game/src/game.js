'use strict';
/* Twilight Menagerie — gallery, gameplay, scoring and input.
   One 1280x720 canvas; paintings are pre-rendered offscreen at their
   600x450 design size and blitted into gilt frames each frame. */
(function () {
  const VIEW_W = 1280, VIEW_H = 720;
  const SCENE_W = 600, SCENE_H = 450;
  const PANEL_Y = 106, PANEL_W = 604, PANEL_H = 453;
  const PANEL_X = [28, 648];
  const SAVE_KEY = 'twilight-menagerie-v1';
  const PAD_ROOTS = [196, 174.61, 164.81, 146.83, 130.81, 123.47];

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');

  /* ---------- demo / screenshot staging params ---------- */
  const params = new URLSearchParams(location.search);
  const DEMO = params.get('demo') === '1';
  const FREEZE = params.get('freeze') === '1';
  const demoScene = params.has('scene') ? parseInt(params.get('scene'), 10) - 1 : -1;
  const demoFound = params.has('found') ? parseInt(params.get('found'), 10) : 0;
  const demoWin = params.get('screen') === 'win';
  const demoHint = params.get('hint') === '1';
  const demoStars = params.has('stars')
    ? params.get('stars').split(',').map(function (v) { return parseInt(v, 10) || 0; })
    : null;

  /* ---------- persistent progress ---------- */
  let save = { stars: [0, 0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0, 0], unlocked: 1, muted: false };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) save = Object.assign(save, JSON.parse(raw));
  } catch (e) { /* private mode etc. — play without saving */ }
  if (DEMO) save.unlocked = 6;
  if (demoStars) save.stars = demoStars.concat([0, 0, 0, 0, 0, 0]).slice(0, 6);
  function persist() {
    if (DEMO) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }
  TM.Audio.setMuted(!!save.muted);

  /* ---------- pre-rendered paintings ---------- */
  function renderPanel(scene, altered) {
    const c = document.createElement('canvas');
    c.width = SCENE_W; c.height = SCENE_H;
    const g = c.getContext('2d');
    scene.paint(g, function (id) { return altered; });
    return c;
  }
  const panels = TM.SCENES.map(function (scene) {
    return { original: renderPanel(scene, false), altered: renderPanel(scene, true) };
  });

  /* ---------- state ---------- */
  let screen = 'gallery';            // gallery | play
  let sceneIdx = 0;
  let found = new Set();             // diff ids found this run
  let foundAt = {};                  // diff id -> timestamp (ring pop)
  let elapsed = 0;                   // seconds on the clock (incl. penalties)
  let score = 0, streak = 0, bestStreak = 0, mistakes = 0;
  let hintsLeft = 3, hintsUsed = 0, hintId = null, hintUntil = 0;
  let paused = false, finished = false, finishAt = 0, earnedStars = 0;
  let message = '', messageUntil = 0;
  let wrongMarks = [];               // {panel,x,y,until}
  let floaters = [];                 // {x,y,text,color,until,born}
  let buttons = [];                  // rebuilt every frame
  let hover = null;
  let cross = { visible: false, panel: 0, x: 300, y: 225 };
  let phase = 0;                     // animation clock (seconds)
  let lastTs = null;
  let galleryPulse = -1;             // newly unlocked card index

  function scene() { return TM.SCENES[sceneIdx]; }
  function remaining() { return scene().diffs.length - found.size; }

  function startScene(idx) {
    sceneIdx = idx;
    screen = 'play';
    found = new Set(); foundAt = {};
    elapsed = 0; score = 0; streak = 0; bestStreak = 0; mistakes = 0;
    hintsLeft = 3; hintsUsed = 0; hintId = null;
    paused = false; finished = false;
    wrongMarks = []; floaters = [];
    cross.visible = false;
    message = 'Find ' + scene().diffs.length + ' differences — click either painting.';
    messageUntil = phase + 6;
    TM.Audio.stopPad();
    TM.Audio.startPad(PAD_ROOTS[idx]);
  }

  function toGallery() {
    screen = 'gallery';
    paused = false; finished = false;
    TM.Audio.stopPad();
  }

  function finishScene() {
    finished = true;
    finishAt = phase;
    const par = scene().par;
    earnedStars = (elapsed <= par && mistakes <= 1 && hintsUsed === 0) ? 3
      : (elapsed <= par * 1.6 && mistakes <= 4) ? 2 : 1;
    const timeBonus = Math.max(0, Math.round((par * 1.5 - elapsed) * 2));
    score += timeBonus;
    if (!DEMO) {
      save.stars[sceneIdx] = Math.max(save.stars[sceneIdx], earnedStars);
      save.best[sceneIdx] = Math.max(save.best[sceneIdx], score);
      if (sceneIdx + 2 > save.unlocked && sceneIdx + 1 < TM.SCENES.length) {
        save.unlocked = sceneIdx + 2;
        galleryPulse = sceneIdx + 1;
      }
      persist();
    }
    TM.Audio.win();
    TM.Audio.stopPad();
  }

  function say(text, secs) { message = text; messageUntil = phase + (secs || 4); }

  function ringAt(panelIdx, sx, sy) {
    if (screen !== 'play' || paused || finished) return;
    /* nearest unfound difference whose ring contains the click */
    let best = null, bestDist = Infinity;
    for (const d of scene().diffs) {
      if (found.has(d.id)) continue;
      const dist = Math.hypot(sx - d.x, sy - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    const px = PANEL_X[panelIdx] + sx * PANEL_W / SCENE_W;
    const py = PANEL_Y + sy * PANEL_H / SCENE_H;
    if (best) {
      found.add(best.id);
      foundAt[best.id] = phase;
      if (hintId === best.id) hintId = null;
      const gain = 100 + 20 * Math.min(streak, 5);
      score += gain;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      floaters.push({ x: px, y: py - 26, text: '+' + gain, color: '#ffd166', born: phase, until: phase + 1.2 });
      TM.Audio.find(streak - 1);
      if (remaining() === 0) { finishScene(); }
      else say('Found: ' + best.label + '. ' + remaining() + ' to go.', 3.5);
    } else {
      /* clicking an already-found ring is free; anything else costs */
      for (const d of scene().diffs) {
        if (found.has(d.id) && Math.hypot(sx - d.x, sy - d.y) <= d.r) return;
      }
      mistakes += 1;
      streak = 0;
      score = Math.max(0, score - 30);
      elapsed += 5;
      wrongMarks.push({ panel: panelIdx, x: sx, y: sy, until: phase + 0.9 });
      floaters.push({ x: px, y: py - 26, text: '-30 · +5s', color: '#ff8f8f', born: phase, until: phase + 1.2 });
      TM.Audio.wrong();
      say('Not a difference — 30 points and 5 seconds added.', 3);
    }
  }

  function useHint() {
    if (screen !== 'play' || paused || finished || hintsLeft <= 0) return;
    const left = scene().diffs.filter(function (d) { return !found.has(d.id); });
    if (!left.length) return;
    const pick = left[Math.floor(Math.random() * left.length)];
    hintsLeft -= 1; hintsUsed += 1;
    score = Math.max(0, score - 50);
    hintId = pick.id;
    hintUntil = phase + 3.2;
    streak = 0;
    TM.Audio.hint();
    say('Hint: look where the ring pulses (−50).', 3.2);
  }

  function toggleMute() {
    save.muted = !save.muted;
    TM.Audio.setMuted(save.muted);
    persist();
  }

  /* ---------- drawing helpers ---------- */
  function backdrop() {
    TM.rect(ctx, 0, 0, VIEW_W, VIEW_H, TM.grad(ctx, 0, 0, 0, VIEW_H, [
      [0, '#12102e'], [0.55, '#1d1845'], [1, '#2a1c4e'],
    ]));
    TM.stars(ctx, 4242, 150, VIEW_W, 560, 0.55);
    TM.glow(ctx, 640, -120, 520, '#6a4a9e');
    TM.glow(ctx, 90, 730, 340, '#2e5a7d');
    TM.glow(ctx, 1210, 720, 320, '#7d3a5e');
    ctx.strokeStyle = 'rgba(232,185,106,0.35)'; ctx.lineWidth = 2;
    TM.rr(ctx, 10, 10, VIEW_W - 20, VIEW_H - 20, 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,185,106,0.16)'; ctx.lineWidth = 1;
    TM.rr(ctx, 16, 16, VIEW_W - 32, VIEW_H - 32, 14); ctx.stroke();
  }

  function button(x, y, w, h, label, action, opts) {
    opts = opts || {};
    const isHover = hover && hover.x >= x && hover.x <= x + w && hover.y >= y && hover.y <= y + h;
    const disabled = !!opts.disabled;
    TM.fillRR(ctx, x, y, w, h, h / 2, disabled ? 'rgba(90,84,120,0.35)'
      : isHover ? 'rgba(232,185,106,0.92)' : 'rgba(46,38,84,0.88)');
    ctx.strokeStyle = disabled ? 'rgba(160,152,190,0.4)' : '#e8b96a';
    ctx.lineWidth = 1.6; TM.rr(ctx, x, y, w, h, h / 2); ctx.stroke();
    TM.text(ctx, label, x + w / 2, y + h / 2 + 1, (opts.bold ? '700 ' : '600 ') + (opts.size || 16) + 'px system-ui, sans-serif',
      disabled ? '#9a94b8' : isHover ? '#2a1c4e' : '#ffe9b8', 'center', 'middle');
    if (!disabled) buttons.push({ x: x, y: y, w: w, h: h, action: action });
  }

  function starsRow(cx, cy, count, r, gap) {
    for (let i = 0; i < 3; i++) {
      const x = cx + (i - 1) * gap;
      TM.star5(ctx, x, cy, r, i < count ? '#ffd166' : 'rgba(190,182,220,0.28)');
      if (i < count) TM.glow(ctx, x, cy, r * 1.7, '#ffd166');
    }
  }

  /* ---------- gallery ---------- */
  function drawGallery() {
    backdrop();
    TM.text(ctx, 'TWILIGHT MENAGERIE', VIEW_W / 2, 62, '700 44px Georgia, serif', '#ffe9b8', 'center');
    TM.text(ctx, 'Six paintings hang in pairs. Ring every difference hiding in the altered copy.',
      VIEW_W / 2, 92, 'italic 17px Georgia, serif', '#c9c2e8', 'center');
    const totalStars = save.stars.reduce(function (a, b) { return a + b; }, 0);
    TM.text(ctx, '★ ' + totalStars + ' / 18', 1160, 58, '700 20px system-ui, sans-serif', '#ffd166', 'center');
    button(28, 34, 118, 40, save.muted ? '♪  Sound off' : '♪  Sound on', toggleMute, { size: 14 });

    const cardW = 392, cardH = 256, gapX = 24, gapY = 22;
    const x0 = (VIEW_W - cardW * 3 - gapX * 2) / 2, y0 = 118;
    TM.SCENES.forEach(function (sc, i) {
      const cx = x0 + (i % 3) * (cardW + gapX);
      const cy = y0 + Math.floor(i / 3) * (cardH + gapY);
      const unlocked = i < save.unlocked;
      const isHover = unlocked && hover && hover.x >= cx && hover.x <= cx + cardW && hover.y >= cy && hover.y <= cy + cardH;
      const lift = isHover ? -4 : 0;
      const pulse = i === galleryPulse ? 0.5 + 0.5 * Math.sin(phase * 4) : 0;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      TM.fillRR(ctx, cx, cy + lift, cardW, cardH, 14, '#241d4a');
      ctx.restore();
      ctx.strokeStyle = pulse ? 'rgba(255,209,102,' + (0.5 + pulse * 0.5) + ')'
        : isHover ? '#ffd166' : 'rgba(232,185,106,0.55)';
      ctx.lineWidth = isHover || pulse ? 3 : 1.8;
      TM.rr(ctx, cx, cy + lift, cardW, cardH, 14); ctx.stroke();
      /* painting preview (cover crop of the original) */
      ctx.save();
      TM.rr(ctx, cx + 10, cy + lift + 10, cardW - 20, 168, 9); ctx.clip();
      const srcH = SCENE_W * 168 / (cardW - 20);
      ctx.drawImage(panels[i].original, 0, (SCENE_H - srcH) / 2, SCENE_W, srcH,
        cx + 10, cy + lift + 10, cardW - 20, 168);
      if (!unlocked) {
        TM.rect(ctx, cx + 10, cy + lift + 10, cardW - 20, 168, 'rgba(16,13,38,0.72)');
        TM.text(ctx, '🔒', cx + cardW / 2, cy + lift + 104, '40px system-ui, sans-serif', '#ffe9b8', 'center');
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(232,185,106,0.4)'; ctx.lineWidth = 1.2;
      TM.rr(ctx, cx + 10, cy + lift + 10, cardW - 20, 168, 9); ctx.stroke();
      TM.text(ctx, (i + 1) + ' · ' + sc.title, cx + 18, cy + lift + 206, '700 21px Georgia, serif', '#ffe9b8');
      TM.text(ctx, sc.sub, cx + 18, cy + lift + 230, 'italic 14px Georgia, serif', '#a89fd0');
      TM.text(ctx, sc.diffs.length + ' diffs · par ' + TM.fmtTime(sc.par),
        cx + cardW - 18, cy + lift + 230, '600 14px system-ui, sans-serif', '#c9c2e8', 'right');
      starsRow(cx + cardW - 62, cy + lift + 200, save.stars[i], 11, 26);
      if (save.best[i] > 0) {
        TM.text(ctx, 'best ' + save.best[i], cx + cardW - 18, cy + lift + 34,
          '600 13px system-ui, sans-serif', '#ffe9b8', 'right');
      }
      if (unlocked) {
        buttons.push({
          x: cx, y: cy + lift, w: cardW, h: cardH,
          action: function () { TM.Audio.unlock(); TM.Audio.click(); startScene(i); },
        });
      }
    });
    TM.text(ctx, 'Click a painting (or press 1–6). Wrong clicks cost 30 points and 5 seconds; streaks and hints shape your stars.',
      VIEW_W / 2, 702, '15px system-ui, sans-serif', '#a89fd0', 'center');
  }

  /* ---------- gameplay ---------- */
  function drawPanel(panelIdx) {
    const x = PANEL_X[panelIdx], y = PANEL_Y;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    TM.fillRR(ctx, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 12, '#3a2a1a');
    ctx.restore();
    TM.fillRR(ctx, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 12,
      TM.grad(ctx, x, y, x + PANEL_W, y + PANEL_H, [[0, '#8a6a34'], [0.5, '#e8c98a'], [1, '#8a6a34']]));
    ctx.save();
    TM.rr(ctx, x, y, PANEL_W, PANEL_H, 6); ctx.clip();
    ctx.drawImage(panelIdx === 0 ? panels[sceneIdx].original : panels[sceneIdx].altered,
      x, y, PANEL_W, PANEL_H);
    ctx.restore();
    /* label chip */
    const label = panelIdx === 0 ? 'ORIGINAL' : 'ALTERED';
    TM.fillRR(ctx, x + 12, y + 12, 108, 28, 14, 'rgba(18,14,42,0.78)');
    ctx.strokeStyle = 'rgba(232,185,106,0.7)'; ctx.lineWidth = 1.2;
    TM.rr(ctx, x + 12, y + 12, 108, 28, 14); ctx.stroke();
    TM.text(ctx, label, x + 66, y + 27, '700 13px system-ui, sans-serif', '#ffe9b8', 'center', 'middle');
    /* found rings on both panels */
    const sx = PANEL_W / SCENE_W, sy = PANEL_H / SCENE_H;
    for (const d of scene().diffs) {
      if (!found.has(d.id)) continue;
      const pop = FREEZE ? 1 : TM.clamp((phase - (foundAt[d.id] || 0)) / 0.35, 0, 1);
      const ease = 1 - Math.pow(1 - pop, 3);
      const r = Math.min(d.r, 42) * sx * (0.55 + 0.45 * ease);
      const cx = x + d.x * sx, cy = y + d.y * sy;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,243,200,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
      TM.star5(ctx, cx + r * 0.72, cy - r * 0.72, 8, '#ffd166');
    }
    /* hint pulse */
    if (hintId && phase < hintUntil) {
      const d = scene().diffs.find(function (v) { return v.id === hintId; });
      if (d && !found.has(d.id)) {
        const cx = x + d.x * sx, cy = y + d.y * sy;
        const pulse = FREEZE ? 0.6 : 0.5 + 0.5 * Math.sin(phase * 7);
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(d.r, 48) * sx * (1.05 + pulse * 0.25), 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(125,240,220,' + (0.45 + pulse * 0.55) + ')';
        ctx.lineWidth = 3.4; ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    /* wrong-click marks */
    for (const m of wrongMarks) {
      if (m.panel !== panelIdx || phase > m.until) continue;
      const cx = x + m.x * sx, cy = y + m.y * sy, r = 15;
      ctx.strokeStyle = 'rgba(255,90,90,0.95)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      TM.line(ctx, cx - r, cy - r, cx + r, cy + r, 'rgba(255,90,90,0.95)', 4.4);
      TM.line(ctx, cx + r, cy - r, cx - r, cy + r, 'rgba(255,90,90,0.95)', 4.4);
      ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,90,90,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    }
    /* keyboard crosshair */
    if (cross.visible && cross.panel === panelIdx && !finished && !paused) {
      const cx = x + cross.x * sx, cy = y + cross.y * sy;
      ctx.strokeStyle = '#7df0dc'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
      TM.line(ctx, cx - 30, cy, cx - 10, cy, '#7df0dc', 2.2);
      TM.line(ctx, cx + 10, cy, cx + 30, cy, '#7df0dc', 2.2);
      TM.line(ctx, cx, cy - 30, cx, cy - 10, '#7df0dc', 2.2);
      TM.line(ctx, cx, cy + 10, cx, cy + 30, '#7df0dc', 2.2);
      TM.circle(ctx, cx, cy, 2.6, '#7df0dc');
    }
  }

  function drawPlay() {
    backdrop();
    const sc = scene();
    /* header */
    TM.text(ctx, sc.title, 28, 52, '700 32px Georgia, serif', '#ffe9b8');
    TM.text(ctx, 'Painting ' + (sceneIdx + 1) + ' of 6 · ' + sc.sub, 30, 78,
      'italic 15px Georgia, serif', '#a89fd0');
    /* remaining counter — the number that matters */
    const rem = remaining();
    TM.fillRR(ctx, 512, 22, 256, 62, 16, 'rgba(46,38,84,0.88)');
    ctx.strokeStyle = '#e8b96a'; ctx.lineWidth = 1.8;
    TM.rr(ctx, 512, 22, 256, 62, 16); ctx.stroke();
    TM.text(ctx, rem === 0 ? 'ALL FOUND' : rem + (rem === 1 ? ' DIFFERENCE LEFT' : ' DIFFERENCES LEFT'),
      640, 46, '700 19px system-ui, sans-serif', rem === 0 ? '#7df0dc' : '#ffe9b8', 'center');
    /* pips */
    const pipGap = 26, pipX = 640 - (sc.diffs.length - 1) * pipGap / 2;
    sc.diffs.forEach(function (d, i) {
      const px = pipX + i * pipGap;
      if (found.has(d.id)) {
        TM.circle(ctx, px, 68, 8, '#ffd166');
        TM.text(ctx, '✓', px, 69, '700 11px system-ui, sans-serif', '#2a1c4e', 'center', 'middle');
      } else {
        ctx.beginPath(); ctx.arc(px, 68, 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(201,194,232,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
      }
    });
    /* clock + score */
    const overPar = elapsed > sc.par;
    TM.text(ctx, TM.fmtTime(elapsed), 838, 52, '700 30px system-ui, sans-serif',
      overPar ? '#ffb37a' : '#ffffff', 'center');
    TM.text(ctx, 'par ' + TM.fmtTime(sc.par), 838, 76, '14px system-ui, sans-serif', '#a89fd0', 'center');
    TM.text(ctx, String(score), 962, 52, '700 30px system-ui, sans-serif', '#ffd166', 'center');
    TM.text(ctx, streak >= 2 ? 'score · streak ×' + streak : 'score', 962, 76,
      '14px system-ui, sans-serif', streak >= 2 ? '#7df0dc' : '#a89fd0', 'center');
    button(1052, 26, 92, 42, '💡 Hint ' + hintsLeft, useHint, { size: 15, disabled: hintsLeft <= 0 || finished });
    button(1156, 26, 44, 42, paused ? '▶' : '❚❚', function () { paused = !paused; }, { size: 15 });
    button(1208, 26, 44, 42, save.muted ? '♪̶' : '♪', toggleMute, { size: 17 });

    drawPanel(0);
    drawPanel(1);

    /* footer */
    button(28, 592, 150, 46, '←  Gallery', function () { TM.Audio.click(); toGallery(); });
    button(192, 592, 150, 46, '↺  Restart', function () { TM.Audio.click(); startScene(sceneIdx); });
    const msg = phase < messageUntil ? message
      : 'Click either painting to ring a difference. H hint · P pause · M mute · arrows + Enter for keyboard play.';
    TM.fillRR(ctx, 366, 592, 886, 46, 14, 'rgba(24,19,56,0.82)');
    ctx.strokeStyle = 'rgba(232,185,106,0.35)'; ctx.lineWidth = 1.2;
    TM.rr(ctx, 366, 592, 886, 46, 14); ctx.stroke();
    TM.text(ctx, msg, 809, 616, '16px system-ui, sans-serif', '#e6e0f8', 'center', 'middle');
    TM.text(ctx, 'Mistakes ' + mistakes + ' · hints used ' + hintsUsed + ' · best streak ' + bestStreak,
      640, 672, '14px system-ui, sans-serif', '#8f87b8', 'center');
    /* floating score text */
    for (const f of floaters) {
      if (phase > f.until) continue;
      const t = (phase - f.born) / (f.until - f.born);
      ctx.globalAlpha = 1 - t * t;
      TM.text(ctx, f.text, f.x, f.y - t * 42, '700 22px system-ui, sans-serif', f.color, 'center');
      ctx.globalAlpha = 1;
    }
    if (paused && !finished) drawPause();
    if (finished) drawWin();
  }

  function overlayCard(w, h) {
    TM.rect(ctx, 0, 0, VIEW_W, VIEW_H, 'rgba(10,8,30,0.66)');
    const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
    TM.fillRR(ctx, x, y, w, h, 22, TM.grad(ctx, x, y, x, y + h, [[0, '#2e2560'], [1, '#1d1845']]));
    ctx.restore();
    ctx.strokeStyle = '#e8b96a'; ctx.lineWidth = 2.2;
    TM.rr(ctx, x, y, w, h, 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,185,106,0.35)'; ctx.lineWidth = 1;
    TM.rr(ctx, x + 8, y + 8, w - 16, h - 16, 16); ctx.stroke();
    return { x: x, y: y };
  }

  function drawPause() {
    const c = overlayCard(440, 300);
    TM.text(ctx, 'Paused', VIEW_W / 2, c.y + 84, '700 40px Georgia, serif', '#ffe9b8', 'center');
    TM.text(ctx, scene().title + ' · ' + remaining() + ' differences left · ' + TM.fmtTime(elapsed),
      VIEW_W / 2, c.y + 122, '16px system-ui, sans-serif', '#c9c2e8', 'center');
    button(VIEW_W / 2 - 110, c.y + 152, 220, 50, '▶  Resume', function () { paused = false; }, { bold: true });
    button(VIEW_W / 2 - 110, c.y + 216, 220, 50, '←  Gallery', function () { toGallery(); });
  }

  function drawWin() {
    const c = overlayCard(560, 486);
    const sc = scene();
    TM.text(ctx, 'Painting Complete', VIEW_W / 2, c.y + 66, '700 38px Georgia, serif', '#ffe9b8', 'center');
    TM.text(ctx, sc.title + ' — all ' + sc.diffs.length + ' differences found',
      VIEW_W / 2, c.y + 98, 'italic 16px Georgia, serif', '#c9c2e8', 'center');
    /* stars pop in one by one */
    for (let i = 0; i < 3; i++) {
      const x = VIEW_W / 2 + (i - 1) * 92, y = c.y + 158;
      const t = FREEZE ? 1 : TM.clamp((phase - finishAt - 0.25 - i * 0.35) / 0.4, 0, 1);
      const r = 34 * (i < earnedStars ? 0.4 + 0.6 * (1 - Math.pow(1 - t, 3)) : 1);
      if (i < earnedStars && t > 0) TM.glow(ctx, x, y, 62, '#ffd166');
      TM.star5(ctx, x, y, r, i < earnedStars && t > 0 ? '#ffd166' : 'rgba(190,182,220,0.30)');
    }
    const rows = [
      ['Time', TM.fmtTime(elapsed) + '  (par ' + TM.fmtTime(sc.par) + ')'],
      ['Mistakes', String(mistakes)],
      ['Hints used', String(hintsUsed)],
      ['Best streak', String(bestStreak)],
      ['Score', String(score)],
    ];
    rows.forEach(function (row, i) {
      const y = c.y + 228 + i * 32;
      TM.text(ctx, row[0], VIEW_W / 2 - 150, y, '16px system-ui, sans-serif', '#a89fd0');
      TM.text(ctx, row[1], VIEW_W / 2 + 150, y, '700 16px system-ui, sans-serif', '#ffffff', 'right');
    });
    const hasNext = sceneIdx + 1 < TM.SCENES.length;
    if (hasNext) {
      button(VIEW_W / 2 - 238, c.y + 412, 224, 50, 'Next painting  →',
        function () { TM.Audio.click(); startScene(sceneIdx + 1); }, { bold: true });
      button(VIEW_W / 2 + 14, c.y + 412, 224, 50, '←  Gallery',
        function () { TM.Audio.click(); toGallery(); });
    } else {
      TM.text(ctx, 'That was the finale — the whole menagerie is yours.',
        VIEW_W / 2, c.y + 396, 'italic 15px Georgia, serif', '#7df0dc', 'center');
      button(VIEW_W / 2 - 238, c.y + 412, 224, 50, '↺  Replay finale',
        function () { TM.Audio.click(); startScene(sceneIdx); }, { bold: true });
      button(VIEW_W / 2 + 14, c.y + 412, 224, 50, '←  Gallery',
        function () { TM.Audio.click(); toGallery(); });
    }
  }

  /* ---------- input ---------- */
  function toView(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * VIEW_W / rect.width,
      y: (evt.clientY - rect.top) * VIEW_H / rect.height,
    };
  }
  canvas.addEventListener('pointermove', function (evt) { hover = toView(evt); });
  canvas.addEventListener('pointerdown', function (evt) {
    TM.Audio.unlock();
    const p = toView(evt);
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        b.action();
        return;
      }
    }
    if (screen === 'play' && !paused && !finished) {
      for (let panelIdx = 0; panelIdx < 2; panelIdx++) {
        const x = PANEL_X[panelIdx];
        if (p.x >= x && p.x <= x + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
          cross.visible = false;
          ringAt(panelIdx, (p.x - x) * SCENE_W / PANEL_W, (p.y - PANEL_Y) * SCENE_H / PANEL_H);
          return;
        }
      }
    }
  });

  window.addEventListener('keydown', function (evt) {
    const key = evt.key;
    if (screen === 'gallery') {
      const n = parseInt(key, 10);
      if (n >= 1 && n <= 6 && n - 1 < save.unlocked) { TM.Audio.unlock(); startScene(n - 1); }
      if (key === 'm' || key === 'M') toggleMute();
      return;
    }
    if (key === 'Escape' || key === 'p' || key === 'P') {
      if (!finished) paused = !paused;
    } else if (key === 'm' || key === 'M') {
      toggleMute();
    } else if (key === 'h' || key === 'H') {
      useHint();
    } else if (key === 'Tab') {
      evt.preventDefault();
      cross.visible = true;
      cross.panel = 1 - cross.panel;
    } else if (key.indexOf('Arrow') === 0) {
      evt.preventDefault();
      cross.visible = true;
      const step = evt.shiftKey ? 4 : 16;
      if (key === 'ArrowLeft') cross.x -= step;
      if (key === 'ArrowRight') cross.x += step;
      if (key === 'ArrowUp') cross.y -= step;
      if (key === 'ArrowDown') cross.y += step;
      cross.x = TM.clamp(cross.x, 8, SCENE_W - 8);
      cross.y = TM.clamp(cross.y, 8, SCENE_H - 8);
    } else if ((key === 'Enter' || key === ' ') && cross.visible) {
      evt.preventDefault();
      TM.Audio.unlock();
      ringAt(cross.panel, cross.x, cross.y);
    }
  });

  /* ---------- demo staging ---------- */
  if (demoScene >= 0 && demoScene < TM.SCENES.length) {
    startScene(demoScene);
    const diffs = scene().diffs;
    const pre = demoWin ? diffs.length : TM.clamp(demoFound, 0, diffs.length - 1);
    for (let i = 0; i < pre; i++) {
      found.add(diffs[i].id);
      foundAt[diffs[i].id] = -10;
      score += 100 + 20 * Math.min(i, 5);
    }
    streak = pre; bestStreak = pre;
    elapsed = demoWin ? Math.round(scene().par * 0.72) : 47 + demoScene * 9;
    mistakes = demoWin ? 0 : 1;
    if (demoHint && remaining() > 0) {
      const left = diffs.filter(function (d) { return !found.has(d.id); });
      hintId = left[0].id;
      hintUntil = Infinity;
      hintsLeft = 2; hintsUsed = 1;
    }
    if (demoWin) {
      earnedStars = 3;
      finished = true;
      finishAt = -10;
      score += Math.max(0, Math.round((scene().par * 1.5 - elapsed) * 2));
    }
    say(remaining() > 0
      ? 'Found: ' + diffs[Math.max(0, pre - 1)].label + '. ' + remaining() + ' to go.'
      : 'All differences found.', 9999);
  }

  /* ---------- main loop ---------- */
  function frame(ts) {
    if (lastTs === null) lastTs = ts;
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!FREEZE) {
      phase += dt;
      if (screen === 'play' && !paused && !finished) elapsed += dt;
    } else if (phase === 0) {
      phase = 1.2;
    }
    buttons = [];
    if (screen === 'gallery') drawGallery(); else drawPlay();
    /* cursor affordance */
    let cursor = 'default';
    if (hover) {
      for (const b of buttons) {
        if (hover.x >= b.x && hover.x <= b.x + b.w && hover.y >= b.y && hover.y <= b.y + b.h) cursor = 'pointer';
      }
      if (screen === 'play' && !paused && !finished) {
        for (let i = 0; i < 2; i++) {
          if (hover.x >= PANEL_X[i] && hover.x <= PANEL_X[i] + PANEL_W &&
              hover.y >= PANEL_Y && hover.y <= PANEL_Y + PANEL_H) cursor = 'crosshair';
        }
      }
    }
    canvas.style.cursor = cursor;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
