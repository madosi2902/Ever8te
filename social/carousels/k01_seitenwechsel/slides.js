// ================= Karussell 01: Seitenwechsel – 90 Sekunden richtig nutzen =================
// Fakten: ITF-Tennisregeln, Regel 29 (90 s Seitenwechsel, 120 s Satzpause, ohne Pause nach dem
// 1. Spiel eines Satzes und im Tiebreak) und Regel 10 (Seitenwechsel nach jedem ungeraden Spiel).
// Produktangaben wörtlich von ever8te.de (Zubereitung, FAQ).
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
const SLIDES = [
  () => { // Cover
    frame(0, 'MATCH-WISSEN');
    let y = headline(['SEITENWECHSEL:', '*90 SEKUNDEN', 'RICHTIG NUTZEN.'], 250, 120);
    body('Die 4-Phasen-Routine für dein nächstes Match. *Speichern* nicht vergessen!', 90, y + 30, 900, 42);
    stopwatch(320, 1000, 150, '90 s', 0.75);
    benchAt(790, 1080, 300);
    bottleWorld(850, 1040, 0, 0.42);
    drawPlayer(heroP(700, 1225, 0.5, POSE.towel, 'normal'));
    towelOver(heroP(700, 1225, 0.5, POSE.towel, 'normal'));
  },
  () => {
    frame(1, '0–15 SEK');
    let y = headline(['RUNTER-', '*KOMMEN.'], 240, 130);
    body('Hinsetzen, *Handtuch*, einmal ruhig ausatmen. Den letzten Punkt abhaken, egal wie er lief.', 90, y + 40, 900);
    stopwatch(850, 1060, 100, '', 15 / 90);
    const P = heroP(540, 1225, 0.55, POSE.towel, 'normal');
    drawPlayer(P); towelOver(P);
  },
  () => {
    frame(2, '15–45 SEK');
    let y = headline(['TRINKEN.'], 240, 130);
    body('Ein paar ruhige Schlucke statt alles auf einmal. Bei langen, intensiven Matches: *EVER8TE* (35 g in 525 ml Wasser). Für kurzes Einspielen reicht Wasser.', 90, y + 40, 900, 42);
    stopwatch(870, 1080, 95, '', 45 / 90);
    BLVL = 0.6;
    drawPlayer(heroP(420, 1225, 0.55, POSE.drink, 'drink', { bottle: true }));
    for (const [x, y2, r] of [[620, 860, 14], [660, 820, 9], [700, 870, 11]]) { ctx.beginPath(); ctx.arc(x, y2, r, 0, Math.PI * 2); stroke(4, PINK); }
    bottleWorld(680, 1110, 0.15, 0.6);
  },
  () => {
    frame(3, '45–75 SEK');
    let y = headline(['PLAN FÜR', '*DIE NÄCHSTEN', '*2 SPIELE.'], 240, 104);
    body('Was klappt? Was macht der Gegner? Nimm dir *ein* Ziel vor, z. B. mehr Bälle *cross* spielen: Das Netz ist in der Mitte niedriger und der Platz diagonal länger.', 90, y + 30, 900, 40);
    miniCourt(330, 830, 420, 390);
    arrow(400, 1190, 690, 870, PINK, 9, 40);
    txt('cross', 760, 990, 44, { rot: -0.1, col: PINK, font: 'italic 800' });
  },
  () => {
    frame(4, '75–90 SEK');
    let y = headline(['RESET.'], 240, 130);
    body('Saiten richten, Griff checken, ein *Fokuswort* wählen, z. B. „Beine!“ Dann aufstehen, bevor die Zeit um ist.', 90, y + 40, 900);
    stopwatch(220, 1060, 95, '', 0.999);
    drawPlayer(heroP(470, 1225, 0.55, POSE.racket, 'smug', { racket: true }));
    bubble6('BEINE!', 780, 880, [560, 960]);
  },
  () => {
    frame(5, 'GUT ZU WISSEN');
    let y = headline(['DIE REGELN', '*DAZU.'], 240, 120);
    const rows = [['90 s', 'Seitenwechsel nach jedem ungeraden Spiel (1:0, 2:1, 3:2 …).'],
      ['0 s', 'Nach dem 1. Spiel eines Satzes und im Tiebreak: Seitenwechsel ohne Pause.'],
      ['120 s', 'Pause nach jedem Satz.']];
    let ry = y + 70;
    for (const [chip, t] of rows) {
      ctx.beginPath(); ctx.roundRect(90, ry - 50, 170, 82, 41); ctx.fillStyle = PINK; ctx.fill();
      txt(chip, 175, ry - 8, 40, { rot: 0, font: '800', fam: 'MR', col: CREAM });
      ry = Math.max(body(t, 290, ry, 690, 38), ry + 70) + 40;
    }
    ctx.save(); ctx.globalAlpha = 0.65; body('Quelle: ITF-Tennisregeln (Regeln 10 und 29). Im Verein kann es Abweichungen geben.', 90, CH - 200, 900, 26); ctx.restore();
  },
  () => {
    frame(6, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das deinem Doppelpartner, dann macht ihr beim nächsten Seitenwechsel beide alles richtig.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function bubble6(text, cx, cy, tail) {
  ctx.font = 'italic 900 64px BC'; const w = ctx.measureText(text).width + 70, h = 110;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 40); FS(7, PINK);
  ctx.beginPath(); ctx.moveTo(cx - w / 2 + 40, cy + h / 2 - 4); ctx.lineTo(tail[0], tail[1]); ctx.lineTo(cx - w / 2 + 90, cy + h / 2 - 4); FS(7, PINK);
  ctx.fillStyle = BG; ctx.fillRect(cx - w / 2 + 44, cy + h / 2 - 12, 42, 12);
  txt(text, cx, cy + 4, 64, { rot: 0, col: PINK });
}
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
function bottleWorld(x, y, ang, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawBottle(0, 0, ang, Math.max(7, 2.4 / sc)); ctx.restore(); }
