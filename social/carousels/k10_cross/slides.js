// ================= Karussell 10: 5 Gründe für Cross =================
// Inhalt: Taktik-Grundlagen (Trainer-Grundausbildung): Cross spielen als Standard im Grundlinienduell.
// Maße laut ITF-Tennisregeln (Regel 1 und 2): Platz 23,77 m lang, Einzelfeld 8,23 m breit;
// Netz in der Mitte 0,914 m, an den Pfosten/Einzelstützen 1,07 m. Diagonale Ecke–Ecke im Einzelfeld ≈ 25,15 m.
// Produktangaben wörtlich von ever8te.de (Zubereitung, Match-Rechner, „Trink nach Durst zusätzlich Wasser“).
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
// Mini-Platz von oben; liefert Umrechnung Einzelfeld-Koordinaten (u: 0..1 Breite, v: 0..1 Länge) → Pixel.
function court(x, y, w, h) {
  miniCourt(x, y, w, h);
  return (u, v) => [x + w * (0.12 + 0.76 * u), y + h * v];
}
function ballPath(p1, p2, col, lw, dash) {
  ctx.save(); if (dash) ctx.setLineDash([14, 14]);
  arrow(p1[0], p1[1], p2[0], p2[1], col, lw, 0); ctx.restore();
}
function dot(p, r, col) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
function playerDot(p, col) { ctx.beginPath(); ctx.arc(p[0], p[1], 22, 0, Math.PI * 2); FS(5, col); }
function label(s, x, y, size = 28, col = INK) { txt(s, x, y, size, { rot: 0, font: '800', fam: 'MR', col }); }
const SRC = 'Quelle: ITF Rules of Tennis, Regel 1 und 2';

const SLIDES = [
  () => { // Cover
    frame(0, 'TAKTIK-TIPP');
    let y = headline(['IM ZWEIFEL:', '*CROSS.'], 240, 140);
    body('5 Gründe, warum Trainer im Grundlinienduell zuerst cross spielen lassen. *Speichern* fürs nächste Training!', 90, y + 30, 900, 40);
    const c = court(170, 780, 300, 430);
    ballPath(c(0.1, 0.92), c(0.9, 0.1), PINK, 8);
    playerDot(c(0.1, 0.97), INK); playerDot(c(0.9, 0.03), INK);
    drawPlayer(heroP(790, 1160, 0.44, POSE.racket, 'smug', { racket: true }));
  },
  () => {
    frame(1, 'GRUND 1');
    let y = headline(['DAS NETZ IST', '*IN DER MITTE TIEFER.'], 240, 100);
    y = body('In der Mitte ist das Netz *0,914 m* hoch, an den Seiten *1,07 m*. Ein Cross-Ball fliegt über den tieferen Teil, ein Longline-Ball über den höheren.', 90, y + 30, 900, 40);
    // Netz von vorne
    const x0 = 140, x1 = 940, base = 1110, hs = 230, hc = 196;
    ctx.beginPath(); ctx.moveTo(x0 - 30, base); ctx.lineTo(x1 + 30, base); stroke(5);
    ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x0, base - hs); ctx.moveTo(x1, base); ctx.lineTo(x1, base - hs); stroke(9);
    ctx.beginPath(); ctx.moveTo(x0, base - hs); ctx.quadraticCurveTo(540, base - hc * 2 + hs, x1, base - hs); stroke(7);
    ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath();
    for (let k = 1; k < 16; k++) { const x = lerp(x0, x1, k / 16); ctx.moveTo(x, base); ctx.lineTo(x, base - hs + 0.9 * (hs - hc) * Math.sin(Math.PI * k / 16)); }
    stroke(2); ctx.restore();
    label('1,07 m', x0 + 10, base - hs - 30, 30); label('1,07 m', x1 - 10, base - hs - 30, 30);
    ctx.beginPath(); ctx.moveTo(540, base); ctx.lineTo(540, base - hc); stroke(5, PINK);
    label('0,914 m', 540, base - hc - 30, 34, PINK);
    txt(SRC, 540, 1195, 26, { rot: 0, font: '700', fam: 'MR' });
  },
  () => {
    frame(2, 'GRUND 2');
    let y = headline(['MEHR PLATZ', '*BIS ZUR LINIE.'], 240, 116);
    y = body('Longline hast du 23,77 m Platzlänge. Diagonal von Ecke zu Ecke sind es im Einzelfeld rund *25,15 m*. Gut 1,4 m mehr Spielraum, bevor der Ball ins Aus geht.', 90, y + 30, 900, 40);
    const c = court(330, 790, 300, 350);
    ballPath(c(0, 1), c(0, 0), INK, 5, true);
    ballPath(c(0, 1), c(1, 0), PINK, 8);
    label('23,77 m', 230, 965, 28);
    label('≈ 25,15 m', 800, 965, 34, PINK);
    txt(SRC, 540, 1195, 26, { rot: 0, font: '700', fam: 'MR' });
  },
  () => {
    frame(3, 'GRUND 3');
    let y = headline(['DER WINKEL', '*ZIEHT RAUS.'], 240, 120);
    y = body('Ein kurzer, *spitzer Cross* landet weit außen. Dein Gegner muss neben den Platz laufen und die Mitte ist offen für den nächsten Ball.', 90, y + 30, 900, 40);
    const c = court(330, 800, 300, 400);
    ballPath(c(0.2, 0.95), c(1, 0.3), PINK, 8);
    ballPath(c(1.02, 0.08), c(1.35, 0.28), INK, 5, true);
    playerDot(c(1.38, 0.3), INK);
    ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(...c(0.35, 0.2), 70, 55, 0, 0, Math.PI * 2); ctx.fillStyle = PINK; ctx.fill(); ctx.restore();
    label('offen!', ...c(0.33, 0.21), 30, PINK);
  },
  () => {
    frame(4, 'GRUND 4');
    let y = headline(['KÜRZERER WEG', '*ZURÜCK.'], 240, 120);
    y = body('Nach einem Cross antwortet dein Gegner meist cross. Du musst nur ein paar Schritte zurück Richtung Mitte. Nach Longline ist dein Weg zur offenen Seite deutlich länger.', 90, y + 30, 900, 39);
    const c = court(330, 830, 300, 380);
    ballPath(c(0.1, 0.95), c(0.9, 0.12), PINK, 7);
    playerDot(c(0.05, 1), INK);
    ctx.save(); ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(...c(0.05, 1)); ctx.lineTo(...c(0.47, 1)); stroke(7, PINK); ctx.restore();
    dot(c(0.5, 1), 12, PINK);
    label('Mitte', c(0.5, 1)[0], c(0.5, 1)[1] + 42, 28, PINK);
  },
  () => {
    frame(5, 'GRUND 5');
    let y = headline(['KEIN RISKANTER', '*RICHTUNGSWECHSEL.'], 240, 104);
    y = body('Kommt der Ball cross, spielst du ihn *cross zurück* und musst seine Richtung kaum ändern. Den Wechsel auf longline hebst du dir für den passenden Ball auf.', 90, y + 30, 900, 40);
    const c = court(330, 820, 300, 390);
    ballPath(c(0.72, 0.04), c(-0.02, 0.86), INK, 5, true);
    ballPath(c(0.16, 0.97), c(0.96, 0.16), PINK, 8);
    playerDot(c(0.06, 0.99), INK); playerDot(c(0.9, 0.01), INK);
    label('rein', 250, 985, 30); label('raus', 815, 1045, 30, PINK);
  },
  () => {
    frame(6, 'LANGE BALLWECHSEL');
    let y = headline(['CROSS-DUELLE', '*DAUERN.'], 240, 120);
    y = body('Wer geduldig cross spielt, erlebt lange Ballwechsel. Für intensives Spiel rechnet der Match-Rechner auf ever8te.de mit *einer Portion EVER8TE pro Stunde*: 35\u00a0g (2 gestrichene Messlöffel) in 525\u00a0ml Wasser.', 90, y + 30, 900, 38);
    y = body('Trink nach Durst zusätzlich Wasser.', 90, y + 6, 900, 38);
    drawPlayer(heroP(760, 1170, 0.4, POSE.drink, 'drink', { bottle: true }));
    BLVL = 0.7; bottleWorld(300, 1090, 0.1, 0.7);
  },
  () => {
    frame(7, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Merksatz: *Im Zweifel cross.* Schick das deinem Trainingspartner, der jeden Ball longline zieht.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 960, 26], [880, 1000, 18], [800, 900, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
