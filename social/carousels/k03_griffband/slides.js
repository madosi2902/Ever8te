// ================= Karussell 03: Griffband (Overgrip) wechseln in 6 Schritten =================
// Inhalt: Ausrüstungs-Grundwissen (Overgrip über dem Basisgriff wickeln), keine Regel- oder Gesundheitsaussagen.
// Produktangaben wörtlich von ever8te.de (Zubereitung, Einsatz).
const SLIDE_COUNT = 7;
window.DUR = SLIDE_COUNT;
const CW = 1080, CH = 1350;

// ---------- Layout-Bausteine (für alle Karussells kopierbar) ----------
function frame(i, tag) {
  BG = CREAM; LN = INK; ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
  ctx.beginPath(); ctx.roundRect(34, 34, CW - 68, CH - 68, 30); stroke(4);
  if (tag) {
    ctx.font = '800 30px MR'; const w = ctx.measureText(tag).width + 48;
    ctx.beginPath(); ctx.roundRect(84, 84, w, 58, 29); ctx.fillStyle = PINK; ctx.fill();
    txt(tag, 84 + w / 2, 114, 30, { rot: 0, font: '800', fam: 'MR', col: CREAM });
  }
  txt(`${i + 1}/${SLIDE_COUNT}`, CW - 120, 114, 32, { rot: 0, font: '800', fam: 'MR' });
  txt('EVER', 132, CH - 96, 44, { rot: 0, outline: 2.2 });
  txt('8', 189, CH - 96, 44, { rot: 0, col: PINK });
  txt('TE', 222, CH - 96, 44, { rot: 0, outline: 2.2 });
  if (i < SLIDE_COUNT - 1) txt('WISCHEN  →', CW - 190, CH - 96, 32, { rot: 0, font: '800', fam: 'MR', col: PINK });
}
// Überschrift, linksbündig; Zeilen mit führendem "*" werden pink.
function headline(lines, y, size) {
  lines.forEach((l, k) => {
    const pink = l.startsWith('*'); const s = pink ? l.slice(1) : l;
    if (pink) { ctx.save(); ctx.shadowColor = PINK; ctx.shadowBlur = 18; }
    txt(s, 88, y + k * size * 0.98, size, { align: 'left', rot: -0.02, col: pink ? PINK : INK });
    if (pink) ctx.restore();
  });
  return y + lines.length * size * 0.98;
}
// Fließtext mit Umbruch; *Wörter in Sternchen* werden pink.
function body(str, x, y, maxW, size = 44, lh = 1.32) {
  ctx.font = `700 ${size}px MR`; ctx.textBaseline = 'alphabetic';
  const words = str.split(' '); let line = [], ly = y, pinkOn = false;
  const flush = () => {
    let cx = x;
    for (const [w, p] of line) { ctx.fillStyle = p ? PINK : INK; ctx.fillText(w + ' ', cx, ly); cx += ctx.measureText(w + ' ').width; }
    line = []; ly += size * lh;
  };
  let width = 0;
  for (let raw of words) {
    if (raw === '\n') { flush(); width = 0; continue; }
    let p = pinkOn;
    if (raw.startsWith('*')) { p = true; pinkOn = true; raw = raw.slice(1); }
    if (raw.endsWith('*') || raw.match(/\*[.,!?:)]$/)) { pinkOn = false; raw = raw.replace('*', ''); }
    const ww = ctx.measureText(raw + ' ').width;
    if (width + ww > maxW && line.length) { flush(); width = 0; }
    line.push([raw, p]); width += ww;
  }
  if (line.length) flush();
  return ly;
}
function stopwatch(x, y, r, label, frac) {
  ctx.beginPath(); ctx.roundRect(x - 22, y - r - 46, 44, 30, 6); FS(7);
  ctx.beginPath(); ctx.moveTo(x, y - r - 16); ctx.lineTo(x, y - r); stroke(7);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); FS(8);
  if (frac > 0) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 16, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.closePath(); ctx.fillStyle = 'rgba(255,20,137,0.22)'; ctx.fill(); }
  ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.moveTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)); } stroke(4);
  const a = -Math.PI / 2 + frac * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 26), y + Math.sin(a) * (r - 26)); stroke(8, PINK);
  if (label) txt(label, x, y + r * 0.42, r * 0.42, { rot: 0, font: '800', fam: 'MR' });
}
function heroP(x, y, s, pose, face, extra = {}) {
  return { x, y, s, melt: 0, pose, face, pony: 1.25, style: HER, t: 0, racket: false, ground: true, ...extra };
}
const POSE = {
  stand:  { Lx: -118, Ly: -255, Rx: 122, Ry: -255, rAng: 2.75, bAng: 0.2, drop: 0, fs: 62 },
  towel:  { Lx: -80, Ly: -610, Rx: 80, Ry: -610, rAng: 2.75, bAng: 0.2, drop: 0, fs: 62 },
  drink:  { Lx: -128, Ly: -585, Rx: 122, Ry: -262, rAng: 2.65, bAng: 2.1, drop: 0, fs: 62 },
  think:  { Lx: -118, Ly: -255, Rx: 60, Ry: -500, rAng: 2.75, bAng: 0.2, drop: 0, fs: 62 },
  racket: { Lx: -118, Ly: -255, Rx: 150, Ry: -520, rAng: 0.4, bAng: 0.2, drop: 0, fs: 70 },
  cheer:  { Lx: -168, Ly: -585, Rx: 175, Ry: -600, rAng: 0.2, bAng: -0.25, drop: 0, fs: 80 },
};
function towelOver(P) {
  const [lx, ly] = xf(P)(P.pose.Lx, P.pose.Ly), [rx, ry] = xf(P)(P.pose.Rx, P.pose.Ry);
  ctx.beginPath(); ctx.moveTo(lx - 20, ly - 20); ctx.lineTo(rx + 20, ry - 20);
  ctx.quadraticCurveTo(rx + 34, ry + 60, rx + 14, ry + 105); ctx.quadraticCurveTo((lx + rx) / 2, ry + 125, lx - 14, ly + 105); ctx.quadraticCurveTo(lx - 34, ly + 60, lx - 20, ly - 20); ctx.closePath(); FS(6);
  ctx.beginPath(); for (const k of [0.3, 0.55, 0.8]) { const x = lerp(lx, rx, k); ctx.moveTo(x, ly + 10); ctx.quadraticCurveTo(x + 10, ly + 60, x - 4, ly + 105); } stroke(3);
  for (const [x, y] of [[lx, ly], [rx, ry]]) { ctx.beginPath(); ctx.arc(x, y, 24 * P.s, 0, Math.PI * 2); FS(5); }
}
function benchAt(x, y, w) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 26, 6); FS(6);
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 20, y + 26); ctx.lineTo(x - w / 2 + 28, y + 140); ctx.moveTo(x + w / 2 - 20, y + 26); ctx.lineTo(x + w / 2 - 28, y + 140); stroke(6);
}
function miniCourt(x, y, w, h) {
  ctx.beginPath(); ctx.rect(x, y, w, h); FS(6);
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.moveTo(x + w * 0.12, y); ctx.lineTo(x + w * 0.12, y + h); ctx.moveTo(x + w * 0.88, y); ctx.lineTo(x + w * 0.88, y + h);
  ctx.moveTo(x + w * 0.12, y + h * 0.27); ctx.lineTo(x + w * 0.88, y + h * 0.27); ctx.moveTo(x + w * 0.12, y + h * 0.73); ctx.lineTo(x + w * 0.88, y + h * 0.73);
  ctx.moveTo(x + w / 2, y + h * 0.27); ctx.lineTo(x + w / 2, y + h * 0.73); stroke(4);
  ctx.save(); ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(x - 20, y + h / 2); ctx.lineTo(x + w + 20, y + h / 2); stroke(3); ctx.restore();
}
function arrow(x1, y1, x2, y2, col, lw, curve = 0) {
  const mx = (x1 + x2) / 2 + curve, my = (y1 + y2) / 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); stroke(lw, col);
  const a = Math.atan2(y2 - my, x2 - mx);
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - 0.45) * 30, y2 - Math.sin(a - 0.45) * 30); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a + 0.45) * 30, y2 - Math.sin(a + 0.45) * 30); stroke(lw, col);
}

// ---------- Folien ----------
// Griff-Illustration: Griff senkrecht im lokalen System, Kappe unten. wrap = Anteil (0..1) neu gewickelt.
function gripArt(cx, cy, ang, L, wrap, o = {}) {
  const w = 120, top = -L / 2, bot = L / 2, th = o.throat ?? 120;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  // Herz/Schaft des Schlägers oben
  if (th > 0) { ctx.beginPath(); ctx.moveTo(-w / 2 + 10, top); ctx.quadraticCurveTo(-w / 2 + 4, top - th * 0.55, -w / 2 - 30, top - th);
  ctx.moveTo(w / 2 - 10, top); ctx.quadraticCurveTo(w / 2 - 4, top - th * 0.55, w / 2 + 30, top - th); stroke(7); }
  // Basisgriff
  ctx.beginPath(); ctx.roundRect(-w / 2, top, w, L, 14); FS(7);
  ctx.beginPath(); ctx.moveTo(-w / 6, top + 10); ctx.lineTo(-w / 6, bot - 10); ctx.moveTo(w / 6, top + 10); ctx.lineTo(w / 6, bot - 10); stroke(3);
  // neu gewickeltes Overgrip von unten nach oben
  const yEnd = bot - wrap * L, pitch = 46;
  if (wrap > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 - 12, yEnd, w + 24, bot - yEnd); ctx.clip();
    ctx.beginPath(); ctx.roundRect(-w / 2 - 6, top, w + 12, L, 16); ctx.fillStyle = 'rgba(255,20,137,0.16)'; ctx.fill(); stroke(6, PINK);
    ctx.beginPath();
    for (let y = bot + 30; y > top - 60; y -= pitch) { ctx.moveTo(-w / 2 - 6, y); ctx.lineTo(w / 2 + 6, y - 34); }
    stroke(4, PINK); ctx.restore();
    if (o.tail !== false && wrap < 1) { // loses Band, das gerade gewickelt wird
      ctx.beginPath(); ctx.moveTo(w / 2 + 4, yEnd + 10); ctx.quadraticCurveTo(w / 2 + 70, yEnd - 30, w / 2 + 85, yEnd - 150);
      ctx.lineTo(w / 2 + 125, yEnd - 140); ctx.quadraticCurveTo(w / 2 + 110, yEnd - 10, w / 2 + 6, yEnd + 50);
      ctx.fillStyle = 'rgba(255,20,137,0.16)'; ctx.fill(); stroke(5, PINK);
    }
  }
  // Griffkappe
  ctx.beginPath(); ctx.roundRect(-w / 2 - 12, bot - 6, w + 24, 34, 10); FS(7);
  if (o.cap) { ctx.save(); ctx.translate(0, bot + 11); txt('8', 0, 0, 30, { rot: 0, col: PINK }); ctx.restore(); }
  ctx.restore();
  return [cx, cy];
}
function chip(text, x, y, w, h, fill) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  if (fill) { ctx.fillStyle = PINK; ctx.fill(); } else { ctx.fillStyle = CREAM; ctx.fill(); stroke(5); }
  txt(text, x, y + 4, h * 0.5, { rot: 0, font: '800', fam: 'MR', col: fill ? CREAM : INK });
}
function step(nr, title, text, y, maxW = 520) {
  ctx.beginPath(); ctx.arc(142, y - 22, 46, 0, Math.PI * 2); ctx.fillStyle = PINK; ctx.fill();
  txt(String(nr), 142, y - 18, 56, { rot: 0, col: CREAM });
  txt(title, 210, y - 22, 70, { align: 'left', rot: -0.02 });
  return body(text, 210, y + 50, maxW, 36, 1.3);
}
function scissors(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(-70, k * 34, 26, 0, Math.PI * 2); FS(6); }
  ctx.beginPath(); ctx.moveTo(-48, -22); ctx.lineTo(90, 18); ctx.moveTo(-48, 22); ctx.lineTo(90, -18); stroke(7);
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fillStyle = LN; ctx.fill();
  ctx.restore();
}
const SLIDES = [
  () => { // Cover
    frame(0, 'MATCHDAY-WISSEN');
    let y = headline(['GRIFFBAND', 'WECHSELN.', '*IN 6 SCHRITTEN.'], 250, 118);
    body('Rutschiger Griff vor dem Match? So wickelst du ein neues Overgrip faltenfrei. *Speichern* für die Turniertasche!', 90, y + 30, 900, 40);
    gripArt(330, 1080, -0.5, 300, 0.55, { throat: 70 });
    drawPlayer(heroP(810, 1225, 0.5, POSE.think, 'normal'));
  },
  () => {
    frame(1, 'SCHRITT 1–2');
    let y = step(1, 'ALTES AB.', 'Altes Overgrip abwickeln und *Klebestreifen* entfernen. Der *Basisgriff* darunter bleibt drauf.', 290);
    y = step(2, 'UNTEN STARTEN.', 'Schutzfolie abziehen. Das *schmale, schräge Ende* unten an der Griffkappe ansetzen.', y + 100);
    gripArt(830, 910, 0, 400, 0.12, { throat: 90 });
    arrow(670, 1150, 755, 1090, PINK, 8, -40);
  },
  () => {
    frame(2, 'SCHRITT 3–4');
    let y = step(3, 'AUF ZUG.', 'Mit *leichter Spannung* nach oben wickeln. So liegt das Band glatt, ohne Falten.', 290);
    y = step(4, 'ÜBERLAPPEN.', 'Jede Bahn überlappt die vorige *gleichmäßig um ein paar Millimeter*. Rechts- und Linkshänder wickeln *gegengleich*.', y + 100);
    gripArt(830, 910, 0, 400, 0.55, { throat: 90 });
    arrow(710, 1060, 710, 860, PINK, 8, -30);
  },
  () => {
    frame(3, 'SCHRITT 5–6');
    let y = step(5, 'OBEN KÜRZEN.', 'Am oberen Griffende angekommen: Rest *schräg abschneiden*, damit die Kante glatt anliegt.', 290);
    y = step(6, 'FIXIEREN.', 'Mit dem *beiliegenden Klebestreifen* einmal rundherum festkleben. Fertig!', y + 100);
    gripArt(860, 910, 0, 400, 1, { tail: false, throat: 90 });
    ctx.beginPath(); ctx.roundRect(790, 702, 140, 30, 8); ctx.fillStyle = PINK; ctx.fill();
    scissors(650, 1080, 0.9, -0.5);
  },
  () => {
    frame(4, 'WANN WECHSELN?');
    let y = headline(['GLATT?', '*NEUES BAND.'], 240, 120);
    body('Ein Overgrip nutzt sich ab. Wechsle es, sobald es *glatt*, *speckig* oder *eingerissen* ist. Vor einem Turniertag lohnt sich ein frisches Band.', 90, y + 30, 900, 40);
    const rows = [['GLATT', false], ['SPECKIG', false], ['EINGERISSEN', false], ['NEU', true]];
    rows.forEach(([s, p], k) => chip(s, k < 2 ? 300 + k * 480 : 300 + (k - 2) * 480, 840 + (k >= 2 ? 150 : 0), 400, 96, p));
  },
  () => {
    frame(5, 'TURNIERTASCHE');
    let y = headline(['IMMER', '*DABEI.'], 240, 120);
    const rows = [['2×', 'Ersatz-Overgrips samt Klebestreifen'], ['1×', 'kleine Schere'], ['1×', 'Shaker mit *EVER8TE*: 35 g in 525 ml Wasser (2 gestrichene Messlöffel)']];
    let ry = y + 70;
    for (const [c, t] of rows) {
      ctx.beginPath(); ctx.roundRect(90, ry - 50, 120, 82, 41); ctx.fillStyle = PINK; ctx.fill();
      txt(c, 150, ry - 8, 40, { rot: 0, font: '800', fam: 'MR', col: CREAM });
      ry = Math.max(body(t, 240, ry, 520, 38), ry + 70) + 36;
    }
    BLVL = 0.6; bottleWorld(900, 1030, 0.12, 0.85);
    gripArt(640, 1130, -1.2, 180, 1, { tail: false, throat: 0 });
  },
  () => {
    frame(6, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das deinem Doppelpartner, der seit Monaten mit demselben Griffband spielt.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
function bottleWorld(x, y, ang, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawBottle(0, 0, ang, Math.max(7, 2.4 / sc)); ctx.restore(); }
