// ================= Karussell 05: Ball auf der Linie – gut oder aus? =================
// Inhalt: ITF-Tennisregeln, Regel 12 („If a ball touches a line, it is regarded as touching the court
// bounded by that line.“) und Regel 1 (Platzmaße: Aufschlagfelder zwischen den Einzel-Seitenlinien,
// Doppelkorridor). Keine Aussagen zu Linienrichtern/„The Code“ (nicht Teil der ITF-Regeln, Quelle nicht prüfbar).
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
function src(t) { txt(t, CW / 2, CH - 160, 26, { rot: 0, font: '800', fam: 'MR' }); }
// Draufsicht auf eine Linie: oben Feld (schraffiert), Linie als Band, unten Aus.
function lineScene(x, y, w, h = 46, labels = true) {
  ctx.beginPath(); ctx.rect(x, y - 150, w, 150); ctx.fillStyle = 'rgba(26,16,20,0.05)'; ctx.fill();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = CREAM; ctx.fill(); stroke(6);
  if (labels) {
    txt('FELD', x + 20, y - 112, 34, { rot: 0, font: '800', fam: 'MR', align: 'left' });
    txt('AUS', x + 20, y + h + 70, 34, { rot: 0, font: '800', fam: 'MR', align: 'left' });
  }
}
function stamp(t, x, y, ok, size = 44) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08);
  ctx.font = `900 italic ${size}px BC`; const w = ctx.measureText(t).width + 40;
  ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.62, w, size * 1.22, 12);
  if (ok) { ctx.fillStyle = PINK; ctx.fill(); } else { ctx.fillStyle = CREAM; ctx.fill(); stroke(5); }
  ctx.restore();
  txt(t, x, y + size * 0.05, size, { rot: -0.08, col: ok ? CREAM : INK });
}
function check(x, y, s, col) { ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y + s * 0.7); ctx.lineTo(x + s, y - s * 0.8); stroke(9, col); }

const SLIDES = [
  () => { // Cover
    frame(0, 'REGEL-CHECK');
    let y = headline(['BALL AUF DER', 'LINIE:', '*GUT ODER AUS?'], 240, 116);
    body('Die Regel ist eindeutig und kürzer als jede Diskussion am Netz. *Speichern* fürs nächste Match!', 90, y + 30, 900, 40);
    lineScene(90, 1000, 900, 46, false);
    drawBall(540, 1035, 44, PINK, 7);
    for (const [dx, dy] of [[-80, -50], [80, -50], [0, -78]]) { ctx.beginPath(); ctx.moveTo(540 + dx * 0.8, 1035 + dy * 0.8); ctx.lineTo(540 + dx * 1.15, 1035 + dy * 1.15); stroke(6, PINK); }
    txt('?', 260, 1030, 110, { rot: -0.1 }); txt('?', 820, 1030, 110, { rot: 0.1 });
  },
  () => {
    frame(1, 'DIE REGEL');
    let y = headline(['DIE LINIE', '*GEHÖRT ZUM FELD.'], 240, 112);
    body('Berührt der Ball eine Linie, zählt er so, als wäre er *im Feld* gelandet, das diese Linie begrenzt. Also: *Linie = gut.*', 90, y + 30, 900, 40);
    lineScene(90, 960, 900);
    drawBall(540, 975, 40, PINK, 7);
    stamp('GUT', 720, 880, true, 56);
    src('Quelle: ITF-Tennisregeln, Regel 12');
  },
  () => {
    frame(2, 'MYTHOS');
    let y = headline(['EIN HAUCH', '*REICHT.'], 240, 120);
    body('„Der Ball muss die Linie zur Hälfte treffen“? *Falsch.* Schon die kleinste Berührung zählt. Erst wenn zwischen Ball und Linie *eine Lücke* bleibt, ist er aus.', 90, y + 30, 900, 40);
    lineScene(90, 930, 900);
    // Ball 1: ganz auf der Linie, Ball 2: berührt nur die Außenkante, Ball 3: knapp daneben
    drawBall(250, 953, 38, PINK, 6); stamp('GUT', 250, 1090, true, 40);
    drawBall(540, 976 + 38, 38, PINK, 6); stamp('GUT', 540, 1110, true, 40);
    drawBall(830, 976 + 38 + 22, 38, INK, 6); stamp('AUS', 830, 1140, false, 40);
    ctx.beginPath(); ctx.moveTo(830, 978); ctx.lineTo(830, 994); stroke(4, PINK);
    src('Quelle: ITF-Tennisregeln, Regel 12');
  },
  () => {
    frame(3, 'AUFSCHLAG');
    let y = headline(['AUCH BEIM', '*AUFSCHLAG.'], 240, 120);
    body('Trifft der Aufschlag die *Aufschlaglinie*, die *Mittellinie* oder die Seitenlinie des Aufschlagfelds, ist er *gut*. Kein Fehler.', 90, y + 30, 900, 40);
    // Aufschlagfeld in Draufsicht
    const bx = 200, by = 760, bw = 520, bh = 320;
    ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.fillStyle = 'rgba(26,16,20,0.05)'; ctx.fill(); stroke(6);
    ctx.beginPath(); ctx.moveTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); stroke(14, PINK);
    ctx.beginPath(); ctx.moveTo(bx + bw, by); ctx.lineTo(bx + bw, by + bh); stroke(14, PINK);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); stroke(14, PINK);
    ctx.beginPath(); ctx.moveTo(bx - 40, by); ctx.lineTo(bx + bw + 40, by); stroke(10);
    txt('NETZ', bx + bw / 2, by - 26, 30, { rot: 0, font: '800', fam: 'MR' });
    txt('AUFSCHLAGFELD', bx + bw / 2, by + bh / 2 - 20, 34, { rot: 0, font: '800', fam: 'MR' });
    drawBall(bx + bw - 140, by + bh, 26, PINK, 5);
    drawBall(bx + bw, by + 150, 26, PINK, 5);
    stamp("GUT", 860, 920, true, 50);
    src('Quelle: ITF-Tennisregeln, Regeln 1 und 12');
  },
  () => {
    frame(4, 'DOPPEL');
    let y = headline(['WELCHE LINIE', '*IM DOPPEL?'], 240, 112);
    y = body('Im Ballwechsel gilt die *äußere* Seitenlinie: Der Doppelkorridor ist *drin*. Beim *Aufschlag* zählt aber auch im Doppel nur das Aufschlagfeld. Im Einzel ist der Korridor *aus*.', 90, y + 30, 900, 38);
    // Halbes Feld in Draufsicht mit Korridoren
    const x = 170, w = 740, top = 790, h = 260, a = 70;
    ctx.beginPath(); ctx.rect(x, top, a, h); ctx.rect(x + w - a, top, a, h); ctx.fillStyle = 'rgba(255,20,137,0.18)'; ctx.fill();
    ctx.beginPath(); ctx.rect(x, top, w, h); stroke(6);
    ctx.beginPath(); ctx.moveTo(x + a, top); ctx.lineTo(x + a, top + h); ctx.moveTo(x + w - a, top); ctx.lineTo(x + w - a, top + h);
    ctx.moveTo(x + a, top + h * 0.55); ctx.lineTo(x + w - a, top + h * 0.55); ctx.moveTo(x + w / 2, top); ctx.lineTo(x + w / 2, top + h * 0.55); stroke(5);
    ctx.beginPath(); ctx.moveTo(x - 30, top); ctx.lineTo(x + w + 30, top); stroke(10);
    txt('KORRIDOR', x + w - a / 2, top + h + 40, 26, { rot: 0, font: '800', fam: 'MR', col: PINK });
    txt('KORRIDOR', x + a / 2, top + h + 40, 26, { rot: 0, font: '800', fam: 'MR', col: PINK });
    src('Quelle: ITF-Tennisregeln, Regeln 1 und 12');
  },
  () => {
    frame(5, 'MATCHDAY');
    let y = headline(['LANGE', '*BALLWECHSEL?'], 240, 120);
    y = body('Wer auf die Linien zielt, spielt oft lange Punkte. Für intensives Spiel rechnet der Match-Rechner auf ever8te.de mit *einer Portion EVER8TE pro Stunde*: 35\u00a0g (2 gestrichene Messlöffel) in 525\u00a0ml Wasser.', 90, y + 30, 900, 38);
    body('Trink nach Durst zusätzlich Wasser.', 90, y + 10, 600, 38);
    drawPlayer(heroP(780, 1225, 0.5, POSE.drink, 'happy', { bottle: true }));
  },
  () => {
    frame(6, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das deinem Doppelpartner, der jeden Linienball „aus“ gibt.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
