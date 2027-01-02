// ================= Karussell 12: 25 Sekunden – die Routine zwischen zwei Punkten =================
// Fakten: ITF-Tennisregeln, Regel 29 (zwischen den Punkten höchstens 25 Sekunden; Seitenwechsel höchstens 90 Sekunden,
// keine Pause nach dem 1. Spiel eines Satzes und im Tiebreak), Regel 21 (Rückschläger richtet sich nach dem angemessenen Tempo des Aufschlägers).
// 25-Sekunden-Wortlaut über deutsches Schiedsrichter-Material (Refresher 2020, tennis.de) geprüft; ältere Fassungen nannten 20 s.
// Routine = gängige Trainerpraxis, ohne Wirkversprechen. Produktangaben wörtlich von ever8te.de.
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
function chip(text, x, y, w, h, fill) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  if (fill) { ctx.fillStyle = PINK; ctx.fill(); } else { ctx.fillStyle = CREAM; ctx.fill(); stroke(5); }
  txt(text, x, y + 4, h * 0.5, { rot: 0, font: '800', fam: 'MR', col: fill ? CREAM : INK });
}
function bubble(text, cx, cy, tail) {
  ctx.font = 'italic 900 64px BC'; const w = ctx.measureText(text).width + 70, h = 110;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 40); FS(7, PINK);
  // Zipfel unten rechts
  const bx = cx + w / 2 - 95, by = cy + h / 2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tail[0], tail[1]); ctx.lineTo(bx + 50, by); FS(7, PINK);
  ctx.fillStyle = BG; ctx.fillRect(bx + 5, by - 8, 40, 12);
  txt(text, cx, cy + 4, 64, { rot: 0, col: PINK });
}
// Zeitleiste 1–4: aktueller Schritt pink
function steps(act) {
  ctx.beginPath(); ctx.moveTo(150, 1165); ctx.lineTo(450, 1165); stroke(5);
  for (let k = 0; k < 4; k++) {
    const x = 150 + k * 100; ctx.beginPath(); ctx.arc(x, 1165, 32, 0, Math.PI * 2);
    if (k === act) { ctx.fillStyle = PINK; ctx.fill(); } else FS(5);
    txt(String(k + 1), x, 1169, 36, { rot: 0, font: '800', fam: 'MR', col: k === act ? CREAM : INK });
  }
}
const SLIDES = [
  () => { // Cover
    frame(0, 'MATCHDAY-WISSEN');
    const y = headline(['30:40.', '*25 SEKUNDEN.', 'UND JETZT?'], 250, 128);
    body('Die 4-Schritte-Routine zwischen zwei Punkten. *Speichern* und im nächsten Match testen!', 90, y + 30, 900, 42);
    stopwatch(310, 1030, 140, '25 s', 0.75);
    drawPlayer(heroP(760, 1215, 0.5, POSE.think, 'normal'));
    txt('?', 905, 870, 110, { rot: 0.1, col: PINK });
  },
  () => {
    frame(1, 'DIE REGEL');
    const y = headline(['HÖCHSTENS', '*25 SEKUNDEN.'], 240, 124);
    body('So viel Zeit ist zwischen zwei Punkten *maximal* erlaubt. Der Aufschläger gibt das Tempo vor: Als Rückschläger richtest du dich nach seinem *angemessenen* Tempo.', 90, y + 30, 900, 40);
    chip('Punkt vorbei', 260, 960, 330, 90, false); chip('Aufschlag', 840, 960, 290, 90, true);
    arrow(445, 960, 675, 960, PINK, 9, 0);
    txt('max. 25 s', 560, 900, 40, { rot: 0, font: '800', fam: 'MR', col: PINK });
    ctx.save(); ctx.globalAlpha = 0.65; body('Quelle: ITF-Tennisregeln (Regeln 21 und 29). Bei Turnieren und im Verein können eigene Vorgaben gelten.', 90, 1130, 900, 26); ctx.restore();
  },
  () => {
    frame(2, 'SCHRITT 1');
    const y = headline(['ABHAKEN.'], 240, 136);
    body('Dreh dich *vom Netz weg* und nimm den Schläger in die andere Hand. Der Punkt ist vorbei, egal ob Ass oder Doppelfehler.', 90, y + 40, 900, 42);
    steps(0);
    drawPlayer(heroP(740, 1215, 0.55, POSE.racket, 'normal', { racket: true }));
    ctx.beginPath(); ctx.moveTo(190, 920); ctx.lineTo(245, 980); ctx.lineTo(360, 840); stroke(18, PINK);
  },
  () => {
    frame(3, 'SCHRITT 2');
    const y = headline(['DURCHATMEN.'], 240, 136);
    body('Geh *langsam* hinter die Grundlinie. Einmal ruhig ein- und lang ausatmen. Dein Blick bleibt auf den *Saiten*, nicht beim Gegner.', 90, y + 40, 900, 42);
    steps(1);
    drawRacket(300, 1010, 0.35, 7);
    drawPlayer(heroP(740, 1215, 0.55, POSE.stand, 'normal'));
    for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(850 + k * 14, 830 + k * 34); ctx.quadraticCurveTo(890 + k * 14, 808 + k * 34, 920 + k * 14, 830 + k * 34); ctx.quadraticCurveTo(945 + k * 8, 850 + k * 34, 970, 830 + k * 34); stroke(5, PINK); }
  },
  () => {
    frame(4, 'SCHRITT 3');
    const y = headline(['EIN PLAN.', '*EIN SATZ.'], 240, 124);
    body('Wohin geht dein *erster Ball*? Leg dich auf eine Sache fest, zum Beispiel: „Aufschlag auf die Rückhand“ oder „Return tief cross“.', 90, y + 30, 900, 40);
    steps(2);
    miniCourt(600, 790, 340, 400);
    arrow(800, 1182, 748, 908, PINK, 9, 0);
    drawBall(800, 1186, 16, PINK, 5);
  },
  () => {
    frame(5, 'SCHRITT 4');
    const y = headline(['RITUAL.', '*UND LOS.'], 240, 124);
    body('Immer *derselbe Ablauf*: Ball tippen oder leicht hüpfen, *Fokuswort* denken, spielen. Kurz genug, dass du in der Zeit bleibst.', 90, y + 30, 900, 40);
    steps(3);
    drawPlayer(heroP(640, 1215, 0.55, POSE.racket, 'smug', { racket: true }));
    bubble('BEINE!', 330, 880, [475, 990]);
  },
  () => {
    frame(6, 'UND DER SHAKER?');
    let y = headline(['DER WARTET AUF', '*DEN SEITENWECHSEL.'], 240, 104);
    y = body('Dort hast du bis zu *90 Sekunden* (nicht nach dem 1. Spiel eines Satzes und nicht im Tiebreak).', 90, y + 30, 900, 38);
    y = body('Für intensives Spiel rechnet der Match-Rechner auf ever8te.de mit *einer Portion EVER8TE pro Stunde*: 35\u00a0g in 525\u00a0ml Wasser. Trink nach Durst zusätzlich Wasser.', 90, y + 16, 900, 38);
    benchAt(700, 1075, 420); BLVL = 0.6; bottleWorld(620, 1018, 0, 0.62);
    drawPlayer(heroP(300, 1215, 0.42, POSE.stand, 'happy'));
    ctx.beginPath(); ctx.roundRect(720, 1050, 140, 26, 8); FS(5);
  },
  () => {
    frame(7, '');
    const y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Merksatz: *Abhaken. Atmen. Plan. Ritual.* Schick das jemandem, der nach jedem Fehler noch drei Punkte lang schimpft.', 90, y + 40, 900, 42);
    drawPlayer(heroP(430, 1225, 0.5, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
