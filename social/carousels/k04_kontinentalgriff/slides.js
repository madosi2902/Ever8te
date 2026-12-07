// ================= Karussell 04: Kontinentalgriff – wofür und wie man ihn findet =================
// Inhalt: Technik-Grundwissen aus der Trainer-Grundausbildung (Hammergriff; Zeigefinger-Grundgelenk und
// Handballen auf Griffläche 2, Flächen von der Griffkappe aus im Uhrzeigersinn gezählt, Rechtshänder;
// Einsatz bei Aufschlag, Volley, Smash, Slice). Keine Regel- oder Gesundheitsaussagen.
// Produktangaben wörtlich von ever8te.de (Zubereitung, „für 45 Minuten lockeres Einspielen reicht Wasser“).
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
function chip(text, x, y, w, h, fill) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  if (fill) { ctx.fillStyle = PINK; ctx.fill(); } else { ctx.fillStyle = CREAM; ctx.fill(); stroke(5); }
  txt(text, x, y + 4, h * 0.5, { rot: 0, font: '800', fam: 'MR', col: fill ? CREAM : INK });
}
// Griff-Querschnitt (Blick auf die Griffkappe), 8 Flächen, Fläche 1 oben, im Uhrzeigersinn.
function octagon(cx, cy, r, hi = [2], o = {}) {
  const a0 = -Math.PI / 2 - Math.PI / 8;
  const pt = k => [cx + Math.cos(a0 + k * Math.PI / 4) * r, cy + Math.sin(a0 + k * Math.PI / 4) * r];
  ctx.beginPath(); for (let k = 0; k < 8; k++) { const [x, y] = pt(k); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); FS(7);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2); stroke(3);
  if (o.cap8) txt('8', cx, cy + 4, r * 0.5, { rot: 0, col: PINK });
  for (let f = 1; f <= 8; f++) {
    const [x1, y1] = pt(f - 1), [x2, y2] = pt(f);
    const on = hi.includes(f);
    if (on) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); stroke(16, PINK); }
    const am = -Math.PI / 2 + (f - 1) * Math.PI / 4, lr = r + (o.lab ?? 52);
    if (o.nums !== false) txt(String(f), cx + Math.cos(am) * lr, cy + Math.sin(am) * lr + 3, on ? 58 : 44, { rot: 0, col: on ? PINK : INK });
  }
}
function hammer(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-16, -20, 32, 260, 12); FS(7);
  ctx.beginPath(); ctx.roundRect(-70, -78, 150, 64, 10); FS(7);
  ctx.beginPath(); ctx.roundRect(80, -70, 26, 48, 6); FS(7);
  ctx.beginPath(); ctx.moveTo(-70, -46); ctx.quadraticCurveTo(-120, -60, -128, -110); stroke(7);
  ctx.restore();
}
function nail(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 40); stroke(9);
  ctx.beginPath(); ctx.moveTo(-6, -40); ctx.lineTo(6, -40); stroke(9);
  ctx.beginPath(); ctx.moveTo(-8, -44); ctx.lineTo(-8, 44); ctx.moveTo(8, -44); ctx.lineTo(8, 44); stroke(0.01);
  ctx.beginPath(); ctx.moveTo(14, -48); ctx.lineTo(14, 48); stroke(7, PINK);
  ctx.restore();
}
function racketBig(x, y, s, ang, edgeCol) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); drawRacket(0, 0, ang, 6); ctx.restore();
}
function bottleWorld(x, y, ang, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawBottle(0, 0, ang, Math.max(7, 2.4 / sc)); ctx.restore(); }

const SLIDES = [
  () => { // Cover
    frame(0, 'TECHNIK-TIPP');
    let y = headline(['KONTINENTAL-', 'GRIFF.', '*DER HAMMER.'], 250, 118);
    body('Ein Griff für Aufschlag, Volley, Smash und Slice. So findest du ihn in 10 Sekunden. *Speichern* fürs nächste Training!', 90, y + 30, 900, 40);
    octagon(330, 1020, 115, [2]);
    drawPlayer(heroP(790, 1225, 0.5, POSE.racket, 'normal', { racket: true }));
  },
  () => {
    frame(1, 'WOFÜR?');
    let y = headline(['EIN GRIFF.', '*VIER SCHLÄGE.'], 240, 120);
    const rows = ['AUFSCHLAG', 'VOLLEY', 'SMASH', 'SLICE'];
    rows.forEach((s, k) => chip(s, 300 + (k % 2) * 480, y + 90 + Math.floor(k / 2) * 140, 400, 96, k === 1));
    body('Am Netz bleibt oft *keine Zeit zum Umgreifen*. Mit dem Kontinentalgriff spielst du Vorhand- und Rückhandvolley mit *demselben Griff*.', 90, y + 400, 900, 40);
    ctx.beginPath(); ctx.rect(120, 1090, 840, 110); FS(6);
    ctx.beginPath(); for (let x = 150; x < 960; x += 30) { ctx.moveTo(x, 1090); ctx.lineTo(x, 1200); } for (let yy = 1115; yy < 1200; yy += 25) { ctx.moveTo(120, yy); ctx.lineTo(960, yy); } stroke(2);
    ctx.beginPath(); ctx.moveTo(110, 1090); ctx.lineTo(970, 1090); stroke(10);
    ctx.save(); ctx.setLineDash([4, 14]); ctx.beginPath(); ctx.moveTo(260, 1070); ctx.quadraticCurveTo(540, 1015, 800, 1058); stroke(5, PINK); ctx.restore();
    drawBall(822, 1062, 20, PINK, 5);
  },
  () => {
    frame(2, 'SCHRITT 1');
    let y = headline(['HALT IHN WIE', '*EINEN HAMMER.'], 240, 120);
    body('Schläger *hochkant* halten: Die Rahmenkante zeigt nach vorn, als wolltest du damit einen *Nagel einschlagen*. Dann zugreifen wie bei einem Hammer.', 90, y + 30, 900, 40);
    hammer(250, 930, 0.95, 0);
    txt('=', 470, 930, 110, { rot: 0, col: PINK });
    ctx.save(); ctx.translate(690, 1150); ctx.scale(1.35, 1.35); drawRacket(0, 0, 0, 5); ctx.restore();
    ctx.beginPath(); ctx.moveTo(690 + 62 * 1.35, 1150 - 170 * 1.35 - 50); ctx.lineTo(690 + 62 * 1.35, 1150 - 170 * 1.35 + 50); stroke(14, PINK);
    arrow(800, 920, 900, 920, PINK, 7);
    nail(940, 920, 1.3);
    txt('RAHMENKANTE', 870, 1010, 30, { rot: 0, font: '800', fam: 'MR', col: PINK });
  },
  () => {
    frame(3, 'SCHRITT 2');
    let y = headline(['KNÖCHEL AUF', '*FLÄCHE 2.'], 240, 120);
    body('Der Griff hat *8 Flächen*. Von der Griffkappe aus gesehen ist oben Fläche 1, gezählt wird im Uhrzeigersinn. *Zeigefinger-Knöchel* und Handballen liegen auf *Fläche 2*. Linkshänder: spiegelverkehrt.', 90, y + 30, 900, 38);
    octagon(360, 1010, 130, [2], { cap8: true });
    txt('RECHTSHÄNDER,', 640, 980, 30, { rot: 0, font: '800', fam: 'MR', align: 'left' });
    txt('BLICK AUF', 640, 1020, 30, { rot: 0, font: '800', fam: 'MR', align: 'left' });
    txt('DIE GRIFFKAPPE', 640, 1060, 30, { rot: 0, font: '800', fam: 'MR', align: 'left' });
  },
  () => {
    frame(4, 'GRIFF-CHECK');
    let y = headline(['HAMMER ODER', '*BRATPFANNE?'], 240, 120);
    const rows = [['2', 'Kontinental: Aufschlag, Volley, Smash, Slice', true], ['3', 'Eastern: klassische Vorhand', false], ['4', 'Semi-Western: Topspin-Vorhand', false], ['5', 'Western: die „Bratpfanne“', false]];
    let ry = y + 70;
    for (const [n, t, p] of rows) {
      ctx.beginPath(); ctx.arc(140, ry - 14, 40, 0, Math.PI * 2);
      if (p) { ctx.fillStyle = PINK; ctx.fill(); } else { FS(5); }
      txt(n, 140, ry - 10, 50, { rot: 0, col: p ? CREAM : INK });
      body(p ? `*${t}*` : t, 205, ry, 760, 36);
      ry += 104;
    }
    body('Wer den Schläger flach vom Boden aufhebt, hält ihn meist wie eine *Bratpfanne*. Für Volley und Aufschlag: *Hammer*.', 90, ry + 10, 900, 36);
  },
  () => {
    frame(5, 'ÜBUNG');
    let y = headline(['VOLLEY-', '*DUELL.'], 240, 120);
    y = body('Zu zweit ans Netz, kurze Volleys hin und her, *ohne umzugreifen*. Nach jedem Ballwechsel kurz checken: Knöchel noch auf *Fläche 2*?', 90, y + 30, 900, 38);
    body('Für 45 Minuten lockeres Einspielen reicht Wasser. Für intensive Einheiten: *EVER8TE*, 35 g (2 gestrichene Messlöffel) in 525 ml Wasser.', 90, y + 40, 900, 38);
    BLVL = 0.6; bottleWorld(860, 1110, 0.12, 0.8);
  },
  () => {
    frame(6, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das deinem Doppelpartner, der am Netz noch die Bratpfanne auspackt.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
