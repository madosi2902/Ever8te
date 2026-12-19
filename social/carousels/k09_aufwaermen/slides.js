// ================= Karussell 09: Aufwärmen in 10 Minuten vor dem Match =================
// Inhalt: Ablauf fürs Aufwärmen (Grundlagenwissen, ohne Gesundheits- oder Verletzungsversprechen).
// Regel: Einspielzeit max. 5 Minuten, sofern der Veranstalter nichts anderes festlegt (ITF-Tennisregeln, Regel 29).
// Produktangaben wörtlich von ever8te.de (Zubereitung, „ideal vor, während und nach…“, „Trink nach Durst zusätzlich Wasser“).
const SLIDE_COUNT = 8;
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
function bottleWorld(x, y, ang, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawBottle(0, 0, ang, Math.max(7, 2.4 / sc)); ctx.restore(); }
const POSE2 = {
  jog:    { Lx: -150, Ly: -330, Rx: 150, Ry: -400, rAng: 2.75, bAng: 0.2, drop: 10, fs: 120 },
  circle: { Lx: -175, Ly: -640, Rx: 175, Ry: -640, rAng: 0.2, bAng: -0.25, drop: 0, fs: 95 },
  split:  { Lx: -170, Ly: -360, Rx: 170, Ry: -360, rAng: 0.3, bAng: 0.2, drop: 40, fs: 135 },
  swing:  { Lx: -150, Ly: -420, Rx: 210, Ry: -430, rAng: 1.2, bAng: 0.2, drop: 10, fs: 110 },
};
// 10-Minuten-Zeitleiste: Phase k (0..3) wird pink hervorgehoben.
const PH = [[0, 3], [3, 5], [5, 7], [7, 10]];
function timeBar(k, y = 1175) {
  const x0 = 90, x1 = 990, sx = m => lerp(x0, x1, m / 10);
  PH.forEach(([a, b], i) => {
    ctx.beginPath(); ctx.roundRect(sx(a) + 4, y - 18, sx(b) - sx(a) - 8, 36, 18);
    if (i === k) { ctx.fillStyle = PINK; ctx.fill(); stroke(4, PINK); }
    else if (k >= 0 && i < k) { ctx.fillStyle = 'rgba(255,20,137,0.18)'; ctx.fill(); stroke(4); }
    else FS(4);
  });
  for (const m of [0, 3, 5, 7, 10]) txt(m + (m === 10 ? ' MIN' : ''), sx(m) + (m === 10 ? -30 : 0), y - 46, 30, { rot: 0, font: '800', fam: 'MR' });
}
function motion(x, y, n = 3, len = 70, col) {
  ctx.beginPath(); for (let k = 0; k < n; k++) { ctx.moveTo(x, y + k * 34); ctx.lineTo(x - len + k * 14, y + k * 34); } stroke(6, col);
}
function circArrow(x, y, r, col) {
  ctx.beginPath(); ctx.arc(x, y, r, -2.6, 1.9); stroke(6, col);
  const a = 1.9, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
  ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + 26, ey - 8); ctx.moveTo(ex, ey); ctx.lineTo(ex + 6, ey - 28); stroke(6, col);
}

const SLIDES = [
  () => { // Cover
    frame(0, 'MATCHDAY-WISSEN');
    let y = headline(['10 MINUTEN', 'AUFWÄRMEN', '*VOR DEM MATCH.'], 240, 112);
    body('Dein Ablauf für Turniertag und Medenspiel. *Speichern* und vor dem nächsten Match aufrufen!', 90, y + 30, 900, 40);
    stopwatch(320, 980, 150, '10 MIN', 1);
    drawPlayer(heroP(740, 1135, 0.48, POSE2.jog, 'happy'));
    motion(600, 900, 3, 80, PINK);
  },
  () => {
    frame(1, 'WARUM VORHER?');
    let y = headline(['EINSPIELEN:', '*MAX. 5 MINUTEN.'], 240, 116);
    y = body('Laut den ITF-Tennisregeln dauert das Einspielen höchstens *5 Minuten*, sofern der Veranstalter nichts anderes festlegt.', 90, y + 30, 900, 40);
    y = body('Darum: *vorher* neben dem Platz warm werden, dann bist du beim ersten Ball schon bereit.', 90, y + 10, 900, 40);
    stopwatch(300, 1010, 120, '', 0.5);
    txt('5', 245, 1000, 64, { rot: 0 }); txt('MIN', 245, 1050, 30, { rot: 0, font: '800', fam: 'MR' });
    drawPlayer(heroP(760, 1150, 0.42, POSE.racket, 'smug', { racket: true }));
    txt('Quelle: ITF Rules of Tennis, Regel 29', 540, 1195, 26, { rot: 0, font: '700', fam: 'MR' });
  },
  () => {
    frame(2, 'MIN 0–3');
    let y = headline(['LOCKER', '*LOSLAUFEN.'], 240, 120);
    y = body('Leicht traben, dann *Sidesteps* und *Überkreuzschritte* entlang der Grundlinie. Ruhig anfangen, Tempo langsam steigern.', 90, y + 30, 900, 40);
    drawPlayer(heroP(620, 1085, 0.4, POSE2.jog, 'normal'));
    motion(470, 860, 3, 90, PINK);
    arrow(760, 1020, 960, 1020, PINK, 7);
    arrow(420, 1020, 220, 1020, INK, 5);
    timeBar(0);
  },
  () => {
    frame(3, 'MIN 3–5');
    let y = headline(['ARME & RUMPF', '*MOBILISIEREN.'], 240, 116);
    y = body('*Armkreisen* vorwärts und rückwärts, *Rumpf drehen*, ein paar *Ausfallschritte* im Gehen. Alles locker und kontrolliert.', 90, y + 30, 900, 40);
    const P = heroP(540, 1085, 0.4, POSE2.circle, 'happy');
    drawPlayer(P);
    const [lx, ly] = xf(P)(POSE2.circle.Lx, POSE2.circle.Ly), [rx, ry] = xf(P)(POSE2.circle.Rx, POSE2.circle.Ry);
    circArrow(lx - 20, ly + 40, 70, PINK); circArrow(rx + 20, ry + 40, 70, PINK);
    timeBar(1);
  },
  () => {
    frame(4, 'MIN 5–7');
    let y = headline(['*SPLIT-STEP', '& ANTRITTE.'], 240, 120);
    y = body('*Split-Step*, dann 3–4 Meter antreten und zurück: nach links, rechts und vorne. Kurz und zügig, dazwischen locker gehen.', 90, y + 30, 900, 40);
    drawPlayer(heroP(300, 1085, 0.38, POSE2.split, 'normal'));
    const cx = 760, cy = 960;
    ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fillStyle = PINK; ctx.fill();
    arrow(cx, cy, cx - 190, cy, PINK, 7); arrow(cx, cy, cx + 190, cy, PINK, 7); arrow(cx, cy, cx, cy - 170, PINK, 7);
    for (const [x, yy] of [[cx - 220, cy], [cx + 220, cy], [cx, cy - 200]]) { ctx.beginPath(); ctx.moveTo(x - 18, yy + 22); ctx.lineTo(x, yy - 22); ctx.lineTo(x + 18, yy + 22); ctx.closePath(); FS(5); }
    timeBar(2);
  },
  () => {
    frame(5, 'MIN 7–10');
    let y = headline(['SCHLÄGE', '*OHNE BALL.'], 240, 120);
    y = body('*Vorhand, Rückhand, Volley, Aufschlag* als Schattenschläge: erst langsam, dann im Matchtempo. So sitzen die Bewegungen, bevor das Einspielen beginnt.', 90, y + 30, 900, 40);
    const P = heroP(480, 1085, 0.4, POSE2.swing, 'smug', { racket: true });
    ctx.save(); ctx.setLineDash([6, 16]); ctx.beginPath(); ctx.arc(480, 980, 210, -2.9, -0.2); stroke(6, PINK); ctx.restore();
    drawPlayer(P);
    timeBar(3);
  },
  () => {
    frame(6, 'MATCH-START');
    let y = headline(['SHAKER', '*BEREITSTELLEN.'], 240, 116);
    y = body('Fürs Aufwärmen reicht Wasser. Fürs Match: *35 g EVER8TE* (2 gestrichene Messlöffel) in 525 ml Wasser, ideal vor, während und nach intensiven Matches.', 90, y + 30, 900, 38);
    y = body('Trink nach Durst zusätzlich Wasser.', 90, y + 6, 900, 38);
    drawPlayer(heroP(760, 1150, 0.42, POSE.drink, 'drink', { bottle: true }));
    ctx.beginPath(); ctx.roundRect(330, 1000, 80, 150, 18); FS(6);
    ctx.beginPath(); ctx.roundRect(344, 972, 52, 30, 8); FS(6);
    BLVL = 0.7; bottleWorld(220, 1070, 0.1, 0.7);
  },
  () => {
    frame(7, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das jemandem, der erst im zweiten Satz richtig warm wird.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
