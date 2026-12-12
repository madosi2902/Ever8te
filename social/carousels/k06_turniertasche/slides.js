// ================= Karussell 06: Turniertasche – die Checkliste =================
// Inhalt: Organisationstipps für den Turniertag (keine Regeln, keine Medizin, keine Ernährungsberatung).
// Produktangaben wörtlich von ever8te.de (Zubereitung, Match-Rechner, „Trink nach Durst zusätzlich Wasser“).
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
function bottleWorld(x, y, ang, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawBottle(0, 0, ang, Math.max(7, 2.4 / sc)); ctx.restore(); }
function check(x, y, s, col) { ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y + s * 0.7); ctx.lineTo(x + s, y - s * 0.8); stroke(9, col); }
// Checkliste: Kästchen + Text; done = Haken in Pink.
function checkRow(text, y, done, maxW = 820, size = 38) {
  ctx.beginPath(); ctx.roundRect(92, y - 40, 52, 52, 10); FS(5, done ? PINK : INK);
  if (done) check(118, y - 14, 18, PINK);
  return Math.max(body(text, 170, y, maxW, size, 1.28), y + 60) + 18;
}
// Tennistasche (Thermobag) in Draufsicht von der Seite.
function bagArt(x, y, w, h, open) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h * 0.45); FS(7);
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 40, y - h / 2 + 24); ctx.lineTo(x + w / 2 - 40, y - h / 2 + 24); stroke(4);
  ctx.beginPath(); ctx.moveTo(x - w * 0.22, y - h / 2); ctx.quadraticCurveTo(x, y - h / 2 - 110, x + w * 0.22, y - h / 2); stroke(8);
  ctx.beginPath(); ctx.roundRect(x - w * 0.18, y - 10, w * 0.36, h * 0.32, 14); stroke(4);
  if (open) { ctx.beginPath(); ctx.arc(x + w / 2 - 70, y - h / 2 + 24, 9, 0, Math.PI * 2); ctx.fillStyle = PINK; ctx.fill(); }
}
function canArt(x, y, s) {
  ctx.beginPath(); ctx.roundRect(x - 48 * s, y - 150 * s, 96 * s, 300 * s, 16 * s); FS(6);
  ctx.beginPath(); ctx.roundRect(x - 54 * s, y - 168 * s, 108 * s, 30 * s, 10 * s); FS(6);
  for (let k = 0; k < 3; k++) drawBall(x, y - 96 * s + k * 92 * s, 40 * s, INK, 4);
}
function shirtArt(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, -110); ctx.quadraticCurveTo(0, -80, 40, -110); ctx.lineTo(110, -75); ctx.lineTo(85, -20); ctx.lineTo(60, -35);
  ctx.lineTo(60, 110); ctx.lineTo(-60, 110); ctx.lineTo(-60, -35); ctx.lineTo(-85, -20); ctx.lineTo(-110, -75); ctx.closePath(); FS(6 / s, col || INK);
  ctx.restore();
}
function shoeArt(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-120, 30); ctx.lineTo(-120, -50); ctx.quadraticCurveTo(-100, -70, -70, -60); ctx.lineTo(-20, -40);
  ctx.quadraticCurveTo(40, -30, 90, -5); ctx.quadraticCurveTo(130, 10, 125, 30); ctx.closePath(); FS(6 / s);
  ctx.beginPath(); ctx.moveTo(-128, 30); ctx.lineTo(132, 30); ctx.lineTo(128, 48); ctx.lineTo(-124, 48); ctx.closePath(); FS(6 / s);
  ctx.beginPath(); for (const k of [-55, -35, -15]) { ctx.moveTo(k, -48 + (k + 55) * 0.12); ctx.lineTo(k + 18, -30 + (k + 55) * 0.12); } stroke(4 / s);
  ctx.beginPath(); for (let k = -110; k < 120; k += 26) { ctx.moveTo(k, 48); ctx.lineTo(k + 13, 39); ctx.lineTo(k + 26, 48); } stroke(3 / s);
  ctx.restore();
}
function clockArt(x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); FS(7);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.62); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.45, y + r * 0.1); stroke(7, PINK);
  ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); } stroke(4);
}

const SLIDES = [
  () => { // Cover
    frame(0, 'MATCHDAY-WISSEN');
    let y = headline(['DIE TURNIER-', 'TASCHE:', '*DIE CHECKLISTE.'], 240, 116);
    body('Nichts vergessen, nichts suchen, einfach spielen. *Speichern* und am Vorabend abhaken!', 90, y + 30, 900, 40);
    bagArt(430, 1090, 560, 190, true);
    drawRacket(250, 965, -0.5, 7); drawRacket(330, 960, -0.25, 7);
    BLVL = 0.6; bottleWorld(620, 900, 0.18, 0.75);
    canArt(860, 1040, 0.62);
  },
  () => {
    frame(1, '1 · SCHLÄGER');
    let y = headline(['*ZWEI', 'SCHLÄGER.'], 240, 120);
    y = checkRow('*Ersatzschläger* einpacken: Reißt eine Saite, spielst du ohne Pause weiter.', y + 70, true);
    y = checkRow('Am besten *gleiches Modell* mit ähnlicher Besaitung, damit sich nichts fremd anfühlt.', y, true);
    drawRacket(400, 1150, -0.35, 7); drawRacket(680, 1150, 0.35, 7, PINK);
  },
  () => {
    frame(2, '2 · GRIFF & BÄLLE');
    let y = headline(['OVERGRIPS', '*& BÄLLE.'], 240, 120);
    y = checkRow('*2–3 frische Overgrips* samt Klebestreifen und eine kleine Schere.', y + 70, true);
    y = checkRow('Eine *Dose Bälle* zum Einspielen.', y, true);
    y = checkRow('*Handtuch* für zwischendurch.', y, true);
    canArt(780, 1080, 0.62);
    for (const [x, a] of [[380, -0.2], [470, 0.05]]) { ctx.save(); ctx.translate(x, 1090); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-34, -100, 68, 200, 30); ctx.fillStyle = 'rgba(255,20,137,0.16)'; ctx.fill(); stroke(6, PINK); ctx.beginPath(); for (let yy = -80; yy < 100; yy += 40) { ctx.moveTo(-34, yy + 20); ctx.lineTo(34, yy); } stroke(4, PINK); ctx.restore(); }
  },
  () => {
    frame(3, '3 · KLEIDUNG');
    let y = headline(['SCHUHE FÜR', '*DEN BELAG.'], 240, 120);
    y = checkRow('*Sand* oder *Halle*? Die passenden Schuhe einpacken. Manche Hallen haben eigene Vorgaben, vorher nachfragen.', y + 70, true);
    y = checkRow('*Wechselshirt* und Socken für Match 2.', y, true);
    y = checkRow('*Warme Jacke* für die Wartezeit.', y, true);
    shoeArt(330, 1110, 0.9); shirtArt(760, 1090, 0.75, PINK);
  },
  () => {
    frame(4, '4 · TRINKEN');
    let y = headline(['WASSER', '*& EVER8TE.'], 240, 120);
    y = body('Für intensives Spiel rechnet der Match-Rechner auf ever8te.de mit *einer Portion EVER8TE pro Stunde*: 35 g (2 gestrichene Messlöffel) in 525 ml Wasser.', 90, y + 30, 900, 38);
    y = body('Tipp: Pulver schon *zu Hause abfüllen*. Trink nach Durst zusätzlich Wasser.', 90, y + 10, 620, 38);
    BLVL = 0.7; bottleWorld(860, 1080, 0.1, 0.9);
    ctx.beginPath(); ctx.roundRect(700, 1010, 70, 190, 18); FS(6);
    ctx.beginPath(); ctx.roundRect(712, 980, 46, 32, 8); FS(6);
  },
  () => {
    frame(5, '5 · KLEINKRAM');
    let y = headline(['DER', '*KLEINKRAM.'], 240, 120);
    y = checkRow('*Startzeit und Anlage* am Vorabend checken, Anfahrt einplanen.', y + 70, true, 560);
    y = checkRow('Handy *geladen*, Ladekabel dabei.', y, true, 560);
    y = checkRow('Zettel mit deinem *Matchplan*.', y, true, 560);
    clockArt(860, 820, 110);
    txt('VORABEND', 860, 990, 44, { rot: -0.04, col: PINK });
    txt('PACKEN!', 860, 1040, 44, { rot: -0.04, col: PINK });
  },
  () => {
    frame(6, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das jemandem, der am Turniertag immer etwas vergisst.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
