// ================= Karussell 07: Aufschlag – konstanter Ballwurf in 3 Schritten =================
// Inhalt: Technik-Grundwissen aus der Trainer-Grundausbildung (Ball locker mit den Fingern halten,
// Wurfarm gestreckt aus der Schulter heben, auf Kopfhöhe mit offener Hand loslassen, Ball leicht vor den Körper).
// Regel: ITF-Tennisregeln, Regel 19 (Fall 1): Ball werfen und nicht schlagen (fangen/fallen lassen) ist kein Fehler.
// Produktangaben wörtlich von ever8te.de (Zubereitung, „für 45 Minuten lockeres Einspielen reicht Wasser“).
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

const POSE2 = {
  toss:  { Lx: -95, Ly: -800, Rx: 150, Ry: -330, rAng: 2.2, bAng: 0.2, drop: 0, fs: 70 },
  hold:  { Lx: -150, Ly: -330, Rx: 150, Ry: -330, rAng: 2.2, bAng: 0.2, drop: 0, fs: 70 },
};
function bottleWorld(x, y, ang, sc) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawBottle(0, 0, ang, Math.max(7, 2.4 / sc)); ctx.restore(); }
// Hand von der Seite, Handfläche nach oben, Ball auf den Fingern
function handBall(x, y, s, open, ballDy = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-210, 20, 150, 60, 26); FS(7);              // Unterarm
  ctx.beginPath(); ctx.moveTo(-70, 20); ctx.quadraticCurveTo(-20, 10, 30, 14);
  for (let k = 0; k < 4; k++) { const fx = 30 + k * 0; }
  ctx.lineTo(110, open ? -10 : 0); ctx.quadraticCurveTo(130, 4, 112, 22);
  ctx.lineTo(40, 40); ctx.quadraticCurveTo(-20, 88, -70, 80); ctx.closePath(); FS(7);
  ctx.beginPath(); ctx.moveTo(-10, 18); ctx.quadraticCurveTo(10, -50, open ? -40 : 0, -70); stroke(7); // Daumen
  ctx.restore();
  drawBall(x + 40 * s, y - 40 * s + ballDy, 52 * s, PINK, 7);
}
function tips(x, y) {
  drawBall(x, y - 20, 85, PINK, 8);
  for (const a of [-2.5, -1.9, -1.25, -0.6, 0.0]) { const ang = Math.PI / 2 + a * 0.55 + 0.65; const cx = x + Math.cos(ang) * 108, cy = y - 20 + Math.sin(ang) * 108;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.beginPath(); ctx.roundRect(-20, -26, 70, 52, 24); FS(7); ctx.restore(); }
}
function fist(x, y) {
  ctx.beginPath(); ctx.roundRect(x - 110, y - 70, 220, 150, 50); FS(8);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 110 + (k + 1) * 55, y - 70); ctx.lineTo(x - 110 + (k + 1) * 55, y - 10); stroke(6); }
  ctx.beginPath(); ctx.moveTo(x - 110, y + 20); ctx.quadraticCurveTo(x - 20, y + 10, x + 30, y + 40); stroke(7);
  ctx.beginPath(); ctx.arc(x + 40, y - 70, 40, Math.PI, 0); stroke(7, PINK);
}
function cross(x, y, r) { ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); stroke(10); }
function check(x, y, r) { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.3, y + r * 0.7); ctx.lineTo(x + r, y - r * 0.8); stroke(12, PINK); }
function dashArc(x1, y1, x2, y2, h, col = PINK) {
  ctx.save(); ctx.setLineDash([6, 16]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - h, x2, y2); stroke(6, col); ctx.restore();
}
function tossFig(x, y, s, ballY) {
  drawPlayer(heroP(x, y, s, POSE2.toss, 'normal', { racket: true }));
  const [hx, hy] = xf(heroP(x, y, s, POSE2.toss, 'normal'))(POSE2.toss.Lx, POSE2.toss.Ly);
  ctx.save(); ctx.setLineDash([4, 14]); ctx.beginPath(); ctx.moveTo(hx, hy - 30); ctx.lineTo(hx, ballY + 30); stroke(5, PINK); ctx.restore();
  drawBall(hx, ballY, 24, PINK, 6);
  return [hx, hy];
}

const SLIDES = [
  () => { // Cover
    frame(0, 'TECHNIK-TIPP');
    let y = headline(['AUFSCHLAG:', 'DER BALLWURF', '*IN 3 SCHRITTEN.'], 250, 112);
    body('Wackelt der Wurf, wackelt der ganze Aufschlag. So wird er konstant. *Speichern* fürs nächste Training!', 90, y + 30, 900, 40);
    tossFig(700, 1225, 0.5, 820);
    txt('?!', 300, 1020, 150, { rot: -0.1, col: PINK });
  },
  () => {
    frame(1, 'WARUM?');
    let y = headline(['GLEICHER WURF,', '*GLEICHER', '*TREFFPUNKT.'], 240, 112);
    body('Fliegt der Ball jedes Mal woanders hin, musst du dich jedes Mal *neu anpassen*. Ein konstanter Wurf ist die Basis, auf der du den Aufschlag *wiederholbar* machst.', 90, y + 30, 900, 38);
    // Streuung links, Punkt rechts
    for (const [dx, dy] of [[-70, -40], [50, -90], [-20, 50], [80, 20], [-90, 60], [10, -10]]) drawBall(290 + dx, 1020 + dy, 18, INK, 5);
    cross(290, 1150, 26);
    txt('→', 540, 1030, 110, { rot: 0, col: PINK });
    ctx.beginPath(); ctx.arc(790, 1000, 95, 0, Math.PI * 2); stroke(4); ctx.beginPath(); ctx.arc(790, 1000, 52, 0, Math.PI * 2); stroke(4);
    drawBall(790, 1000, 22, PINK, 6);
    check(790, 1150, 26);
  },
  () => {
    frame(2, 'SCHRITT 1');
    let y = headline(['LOCKER', '*HALTEN.'], 240, 120);
    body('Den Ball mit *Fingern und Daumen* halten, nicht fest in der Handfläche einklemmen. Handfläche zeigt nach oben, der Griff bleibt *locker*.', 90, y + 30, 900, 40);
    tips(300, 1000, true); txt('FINGERSPITZEN', 300, 1190, 34, { rot: 0, font: '800', fam: 'MR', col: PINK }); check(300, 790, 30);
    fist(780, 1010); txt('FAUST', 780, 1190, 34, { rot: 0, font: '800', fam: 'MR' }); cross(780, 790, 28);
  },
  () => {
    frame(3, 'SCHRITT 2');
    let y = headline(['ARM GESTRECKT', '*HEBEN.'], 240, 116);
    body('Den Wurfarm *gestreckt aus der Schulter* nach oben führen, wie ein Aufzug. Ellbogen und Handgelenk bleiben *ruhig*, kein Schnippen.', 90, y + 30, 900, 40);
    const [hx, hy] = tossFig(420, 1230, 0.5, 760);
    arrow(260, 1080, 260, 830, PINK, 8);
    txt('AUFZUG', 260, 1130, 34, { rot: 0, font: '800', fam: 'MR', col: PINK });
    cross(800, 900, 28); txt('SCHNIPPEN', 800, 980, 34, { rot: 0, font: '800', fam: 'MR' });
  },
  () => {
    frame(4, 'SCHRITT 3');
    let y = headline(['AUF KOPFHÖHE', '*LOSLASSEN.'], 240, 116);
    body('Die Finger *öffnen sich etwa auf Kopfhöhe*, der Arm zeigt weiter zum Ball. Wirf ihn *leicht vor den Körper* und etwas höher, als du mit gestrecktem Arm und Schläger reichst.', 90, y + 30, 900, 38);
    const [hx, hy] = tossFig(440, 1230, 0.48, 790);
    ctx.save(); ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.moveTo(160, hy + 140); ctx.lineTo(980, hy + 140); stroke(4, PINK); ctx.restore();
    txt('KOPFHÖHE', 820, hy + 120, 32, { rot: 0, font: '800', fam: 'MR', col: PINK });
  },
  () => {
    frame(5, 'ÜBUNG');
    let y = headline(['DER', '*SCHLÄGER-CHECK.'], 240, 116);
    y = body('Schläger etwas *vor und neben den vorderen Fuß* auf den Boden legen. 10-mal werfen, *nicht schlagen*, Ball fallen lassen. Wie oft landet er auf der Bespannung?', 90, y + 30, 900, 38);
    body('Für 45 Minuten lockeres Einspielen reicht Wasser. Für intensive Einheiten: *EVER8TE*, 35 g (2 gestrichene Messlöffel) in 525 ml Wasser.', 90, y + 30, 660, 32);
    ctx.beginPath(); ctx.moveTo(150, 1200); ctx.lineTo(760, 1200); stroke(5);
    ctx.beginPath(); ctx.roundRect(180, 1150, 190, 26, 10); FS(6);
    ctx.beginPath(); ctx.moveTo(370, 1163); ctx.lineTo(420, 1163); stroke(6);
    ctx.beginPath(); ctx.ellipse(540, 1163, 125, 40, 0, 0, Math.PI * 2); FS(7);
    ctx.beginPath(); for (let k = -3; k <= 3; k++) { ctx.moveTo(540 + k * 28, 1128 + Math.abs(k) * 2); ctx.lineTo(540 + k * 28, 1198 - Math.abs(k) * 2); } stroke(2.5);
    ctx.save(); ctx.setLineDash([4, 14]); ctx.beginPath(); ctx.moveTo(540, 900); ctx.lineTo(540, 1130); stroke(5, PINK); ctx.restore();
    drawBall(540, 1135, 22, PINK, 6); drawBall(540, 890, 22, PINK, 6);
    BLVL = 0.6; bottleWorld(880, 1130, 0.12, 0.7);
  },
  () => {
    frame(6, 'REGEL');
    let y = headline(['WURF DANEBEN?', '*EINFACH FANGEN.'], 240, 110);
    y = body('Wirfst du den Ball hoch und *schlägst nicht*, sondern fängst ihn oder lässt ihn fallen, ist das *kein Fehler*. Dann neu werfen.', 90, y + 30, 900, 40);
    body('Wer schlägt und den Ball verfehlt, macht dagegen einen Fehler.', 90, y + 10, 900, 34);
    txt('Quelle: ITF-Tennisregeln, Regel 19', 90, 1180, 28, { rot: 0, font: '800', fam: 'MR', align: 'left' });
    drawPlayer(heroP(760, 1225, 0.5, POSE2.hold, 'happy', { racket: true }));
    check(930, 860, 40);
  },
  () => {
    frame(7, '');
    let y = headline(['SPEICHERN.', 'TEILEN.', '*SPIELEN.'], 260, 130);
    body('Schick das deinem Doppelpartner, dessen Ballwurf jedes Mal woanders landet.', 90, y + 40, 900);
    drawPlayer(heroP(430, 1225, 0.55, POSE.cheer, 'happy', { bottle: true, power: true }));
    ctx.beginPath(); ctx.roundRect(640, 1080, 330, 86, 43); ctx.fillStyle = PINK; ctx.fill();
    txt('ever8te.de', 805, 1124, 44, { rot: 0, font: '800', fam: 'MR', col: CREAM });
    for (const [x, yy, r] of [[700, 900, 26], [880, 960, 18], [800, 830, 14]]) { ctx.beginPath(); ctx.moveTo(x, yy - r); ctx.quadraticCurveTo(x, yy, x + r, yy); ctx.quadraticCurveTo(x, yy, x, yy + r); ctx.quadraticCurveTo(x, yy, x - r, yy); ctx.quadraticCurveTo(x, yy, x, yy - r); stroke(5, PINK); }
  },
];
function draw(t) { const i = Math.max(0, Math.min(SLIDE_COUNT - 1, Math.floor(t + 1e-6))); ctx.save(); SLIDES[i](); ctx.restore(); }
window.draw = draw;
