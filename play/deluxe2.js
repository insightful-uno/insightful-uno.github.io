/* Walk with Red · deluxe levels, batch 2: Right in the A, Trophy Boy, Leap of Faith,
   The Devil Plays Too Much. Same hooks as deluxe.js, plus keys(S, K) to remap controls. */
(() => {
const W = window.RED_WORLDS, { lerp, mix, disc, puff, sx, confetti } = W.__shared;
const { arm, reds, onHead, crowdText, txtFx, splash, dropFx, smoke } = W.__shared2;
const ink = "#14110F";
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const T = (a, b) => (matchMedia("(pointer:coarse)").matches ? a : b);
const near = (p, x, d = 16) => Math.abs(p.x - x) < d;
function oell(A, c, x, y, rx, ry, rot = 0) { const k = A.ctx; k.fillStyle = ink; k.beginPath(); k.ellipse(Math.round(x), Math.round(y), rx + 1, ry + 1, rot, 0, 7); k.fill(); k.fillStyle = c; k.beginPath(); k.ellipse(Math.round(x), Math.round(y), rx, ry, rot, 0, 7); k.fill(); }
function flash(A, a, c = "#ffffff") { if (a <= 0) return; A.ctx.globalAlpha = Math.min(1, a); A.R(c, 0, 0, A.W, A.H); A.ctx.globalAlpha = 1; }
function clouds(A, t, f = .05, y0 = 14) { A.layer(f, 110, (x, k) => { const y = y0 + (k % 3) * 10; puff(A, x + 30, y, 8, "#f4f4f2", .95); puff(A, x + 46, y + 2, 6, "#f4f4f2", .95); }); }
function prompt(A, x, txt, t) {
  const k = A.ctx, b = Math.floor(t * 3) % 2; k.font = "bold 7px monospace"; k.textAlign = "center";
  const w = Math.ceil(k.measureText(txt).width) + 6, X = Math.round(x), Y = 52 - b;
  A.R(ink, X - w / 2 - 1, Y - 8, w + 2, 11); A.R(A.C.paper, X - w / 2, Y - 7, w, 9); A.R(ink, X - 1, Y + 3, 3, 2);
  k.fillStyle = ink; k.fillText(txt, X, Y); k.textAlign = "left";
}
function pitDraw(A, a, b, c1, c2) {
  const x0 = sx(A, a), x1 = sx(A, b); if (x1 < 0 || x0 > A.W) return;
  A.R(c1, x0, A.G - 1, x1 - x0, 31); A.R(c2, x0 + 3, A.G + 6, x1 - x0 - 6, 24); A.R(ink, x0 - 1, A.G - 1, 2, 31); A.R(ink, x1 - 1, A.G - 1, 2, 31);
}
function fellIn(A, S, p, back, line) {   // dropped down a hole: climb back out at the edge
  if (p.y > -50) return false;
  p.x = back; p.y = 0; p.vy = 0; p.onG = true; p.inv = 1.3; S.camX = Math.max(0, back - 140);
  if (line) A.redSays(line, 1.6); return true;
}
function bigText(A, txt, y, size = 14, c = "#f4f4f2") { const k = A.ctx; k.font = `bold ${size}px monospace`; k.textAlign = "center"; k.fillStyle = ink; k.fillText(txt, A.W / 2 + 1, y + 1); k.fillStyle = c; k.fillText(txt, A.W / 2, y); k.textAlign = "left"; }
function spriteAt(A, name, x, y, s = 1, rot = 0, flipX = false) {   // centred, scaled sprite
  const im = A.NS[name]; if (!im) return; const k = A.ctx; k.save(); k.translate(Math.round(x), Math.round(y)); if (rot) k.rotate(rot); k.scale(flipX ? -s : s, s); k.drawImage(im, -im.width / 2, -im.height / 2); k.restore();
}

/* =====================================================================
   RIGHT IN THE A: a giant yellow thing is sitting on the city. The army
   has one cargo plane, one parachute, and one guy with a bazooka.
   ===================================================================== */
W["right-in-the-a"] = A => {
  const R = A.R, G = A.G, LEN = 2350, CRATE = 330, PLANE = 900, DROP = 1850, KX = 2040, FLOOR = 1815;
  const Y = "#f3d23b", Yd = "#c8a51e", grn = "#5a8a2a", grnD = "#3a6a1a";
  function kaiju(x, g, s, mode, t, bob) {   // x,g = feet in screen space; mode front | back | hurt
    const k = A.ctx; k.save(); k.translate(Math.round(x), Math.round(g)); k.scale(s, s);
    const y = -66 - bob;
    [-18, 18].forEach(lx => { for (let j = 0; j < 9; j++) { const yy = -j * 6 - (j > 5 ? bob : 0); R(ink, lx - 5, yy - 6, 10, 6); R(j % 2 ? Y : Yd, lx - 4, yy - 5, 8, 4); } });
    k.fillStyle = ink; k.beginPath(); k.ellipse(0, y + 18, 34, 26, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(0, y - 14, 22, 30, 0, 0, 7); k.fill();
    k.fillStyle = Y; k.beginPath(); k.ellipse(0, y + 18, 33, 25, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(0, y - 14, 21, 29, 0, 0, 7); k.fill();
    if (mode === "back") {   // the business end
      R(ink, 0, y + 2, 1, 40); R("#fff6b0", -24, y + 6, 6, 3); R("#fff6b0", 14, y + 6, 6, 3); R(Yd, -30, y + 30, 8, 2); R(Yd, 22, y + 30, 8, 2);
      R("#fff6b0", -12, y - 34, 3, 8);
    } else {
      R("#fff6b0", -14, y - 34, 4, 10);
      if (mode === "hurt") { R(ink, -9, y - 22, 6, 1); R(ink, 4, y - 22, 6, 1); R("#ff9a8a", -15, y - 16, 5, 3); R("#ff9a8a", 10, y - 16, 5, 3); R(ink, -4, y - 12, 8, 1); }
      else { disc(A, ink, -7, y - 22, 2); disc(A, ink, 7, y - 22, 2); R(ink, -3, y - 13, 6, 2); R(ink, -6, y - 2, 1, 1); R(ink, 5, y - 2, 1, 1); }
    }
    [-1, 1].forEach(sg => { arm(A, sg * 14, y - 36, 18, t, sg, Y, null, 3, 4); const ax = sg * 14 + Math.round(Math.sin(t * 3 + sg * 3) * 4); disc(A, ink, ax, y - 56, 4); disc(A, "#ffffff", ax, y - 56, 2);
      if (Math.floor(t * 4 + sg) % 3 === 0) { R("#ffffff", ax - 6, y - 58, 3, 1); R("#ffffff", ax + 4, y - 60, 1, 3); } });
    k.restore();
  }
  function plane(x, y, s, t, ramp) {   // green cargo plane facing right; x,y = belly centre
    const k = A.ctx; k.save(); k.translate(Math.round(x), Math.round(y)); k.scale(s, s);
    oell(A, grn, 0, -14, 62, 14); oell(A, grn, 56, -14, 14, 12);
    k.fillStyle = ink; k.beginPath(); k.moveTo(-66, -14); k.lineTo(-84, -48); k.lineTo(-70, -48); k.lineTo(-46, -20); k.fill(); k.fillStyle = grn; k.beginPath(); k.moveTo(-64, -15); k.lineTo(-81, -46); k.lineTo(-71, -46); k.lineTo(-48, -20); k.fill();
    R(ink, -30, -32, 90, 5); R(grnD, -29, -31, 88, 3);
    for (const px of [-12, 34]) { R(ink, px - 6, -30, 12, 8); R(grnD, px - 5, -29, 10, 6); const f = Math.floor(t * 30) % 2; R(ink, px + 6, -32 + f * 2, 1, 10 - f * 2); }
    for (let i = 0; i < 6; i++) R("#9fd0ee", -34 + i * 14, -18, 5, 4);
    R(ink, 58, -20, 10, 5); R("#9fd0ee", 59, -19, 8, 3);
    if (ramp) { k.fillStyle = ink; k.beginPath(); k.moveTo(-60, -4); k.lineTo(-90, 12); k.lineTo(-86, 14); k.lineTo(-56, -1); k.fill(); }
    R(ink, -10, -2, 3, 12); R(ink, 30, -2, 3, 12); disc(A, ink, -9, 12, 3); disc(A, ink, 31, 12, 3);
    k.restore();
  }
  function city(t, S, boom) {
    R(mix("#7ab0e6", "#c8301a", boom), 0, 0, A.W, A.H); clouds(A, t);
    A.layer(.3, 34, (x, k) => { const h = 30 + (k % 4) * 12, broke = A.hash(k, 9) > .7; R(ink, x, 112 - h, 26, h + 40); R(mix("#9a9a9a", "#6a1a10", boom), x + 1, 113 - h, 24, h + 40);
      if (broke) { R(mix("#7ab0e6", "#c8301a", boom), x + 14, 112 - h, 13, 9); R(ink, x + 13, 112 - h + 8, 6, 1); }
      for (let j = 0; j < h / 8; j++) R("#d8d8d8", x + 5 + (j % 2) * 9, 117 - h + j * 8, 4, 3); });
  }
  return {
    sprites: Object.assign(reds(A, "ra", {}), { baz: { pal: { Q: grn, G: "#9a9a9a" }, rows: ["GQQQQQQQG", "GQQQQQQQG"] } }),
    level: {
      len: LEN, target: "hydrant", targetAt: 520, prop: null, props: [],
      obs: [["ra_jet", 180], ["ra_rubble", 260], ["ra_jet", 420], ["ra_rubble", 600], ["ra_jet", 700], ["ra_rubble", 760]],
      npcs: [], captions: [[30, "Something's sitting on the city."], [CRATE - 70, "Army surplus. Help yourself."], [PLANE - 140, "Air support is boarding."]]
    },
    obs: {
      ra_jet: { w: 14, h: 5, y: 17, vx: -150, draw(o, x, y) { R(ink, x, y + 1, 14, 3); R(grn, x + 1, y + 2, 12, 1); R(ink, x + 6, y - 2, 3, 9); R(grn, x + 7, y - 1, 1, 7); R("#9fd0ee", x + 1, y + 1, 2, 1); } },
      ra_rubble: { w: 12, h: 6, y: 0, vx: 0, draw(o, x, y) { R(ink, x, y + 2, 12, 4); R("#8a8a8a", x + 1, y + 3, 10, 3); R(ink, x + 3, y, 5, 3); R("#aaaaaa", x + 4, y + 1, 3, 2); } },
      ra_chunk: { w: 12, h: 9, y: 120, vx: 0, draw(o, x, y) {
        if (o.y > 1) { A.ctx.globalAlpha = .35; R(ink, x + 6 - (12 - o.y / 12) / 2 * 1, G - 1, Math.max(3, 14 - o.y / 10), 2); A.ctx.globalAlpha = 1; }
        R(ink, x, y, 12, 9); R("#9a9a9a", x + 1, y + 1, 10, 7); R("#d8d8d8", x + 2, y + 2, 3, 2); R("#7a7a7a", x + 7, y + 5, 4, 2); } },
      ra_wave: { w: 16, h: 6, y: 0, vx: -150, draw(o, x, y, t) { const f = Math.floor(t * 16) % 2; R(Y, x, G - 3 - f, 16, 3 + f); R(Yd, x + 2, G - 1, 12, 1); R("#fff6b0", x + 4 + f * 4, G - 5 - f, 3, 2); } }
    },
    targets: { hydrant: { line: "Civic duty.", draw(tg, x) { R(ink, x - 4, G - 13, 9, 13); R("#c83a2a", x - 3, G - 12, 7, 12); R(ink, x - 6, G - 9, 13, 3); R("#c83a2a", x - 5, G - 8, 11, 1); } } },
    reset(S) { S.ra = { baz: false, ph: 0, cut: 0, cd: 0, rk: [], hits: 0, face: -1, turn: 3, stomp: 1.4, boom: 0, chunkT: 1.5, shake: 0, landed: false }; },
    lock(S) { const r = S.ra; return r.ph === 1 || r.ph === 4; },
    hideRed(S) { const r = S.ra; return r.ph === 1 && r.cut > .3; },
    wall(S) { const r = S.ra; if (r.ph === 0) return PLANE - 70 + (r.baz ? 0 : -1e9 * 0) ; if (r.ph < 4) return KX - 52; return 1e9; },
    floor(S) { return S.ra.ph >= 2 ? FLOOR : 10; },
    cam(S) { const r = S.ra, p = S.p; if (r.ph >= 2 && r.ph <= 4) return KX - 232; return p.x - 120; },
    onSwing(reach, S, p) {
      const r = S.ra; if (r.lastSwing === p.swing) return; r.lastSwing = p.swing;
      if (r.ph === 0 && near(p, PLANE - 78, 22)) {
        if (!r.baz) { A.redSays("Not without my little friend.", 1.6); return; }
        r.ph = 1; r.cut = 0; return;
      }
      if (!r.baz || r.cd > 0 || r.ph === 1 || r.ph === 4) return;
      r.cd = .8; r.rk.push({ x: p.x + p.face * 10, y: p.y + 16, vx: p.face * 300, t: 0 }); crowdText(A, S, "FWOOSH", p.x + p.face * 14, p.y + 30);
    },
    update(dt, S, p) {
      const r = S.ra; if (r.cd > 0) r.cd -= dt; if (r.shake > 0) r.shake -= dt;
      if (!r.baz && near(p, CRATE, 10)) { r.baz = true; A.showCaption(T("Bazooka. Tap HIT to fire.", "Bazooka. Press F to fire.")); A.redSays("Say hello to my little friend.", 1.8); }
      // rubble rains down along the street
      if (r.ph === 0 && p.x > 120 && p.x < PLANE - 120) { r.chunkT -= dt; if (r.chunkT <= 0) { r.chunkT = 1.1 + Math.random() * .9; A.spawn("ra_chunk", p.x + 40 + Math.random() * 120, { y: 125, fall: true }); } }
      for (const o of S.obs) if (o.type === "ra_chunk" && o.fall && !o.dead) { o.y -= 150 * dt; if (o.y <= 0) { o.y = 0; o.fall = false; o.h = Math.round(o.h * .7); r.shake = .15; S.fx.push({ kind: "spark", x: o.x + 6, y: 4, vx: 0, vy: 20, t: 0, life: .3 }); } }
      // rockets
      for (const q of r.rk) { q.t += dt; q.x += q.vx * dt; if (q.t > 2.2) q.dead = true;
        for (const o of S.obs) if (!o.dead && !o.flung && o.x < q.x && o.x + o.w > q.x && q.y > o.y - 2 && q.y < o.y + o.h + 6 && (/ra_/.test(o.type) || o.foe)) { o.dead = true; q.dead = true; crowdText(A, S, "BOOM", o.x, o.y + 20); splash(S, o.x, o.y + 4, 8, "#9a9a9a"); }
        if (!q.dead && r.ph === 3 && q.x > KX - 30) { q.dead = true;
          if (r.face > 0) { r.hits++; r.shake = .4; crowdText(A, S, ["RIGHT IN THE A", "BULLSEYE", "AGAIN?!"][Math.min(2, r.hits - 1)], KX, 120); splash(S, KX - 20, 50, 10, "#f3a91f");
            r.face = -1; r.turn = 2.2; r.stomp = 1; A.say(["!!!", "HNNG!", "...oh."][Math.min(2, r.hits - 1)], KX, 150, 1.2);
            if (r.hits >= 3) { r.ph = 4; r.cut = 0; } }
          else { crowdText(A, S, "TINK", KX - 30, 60); A.say("heh.", KX, 150, .9); } } }
      r.rk = r.rk.filter(q => !q.dead);
      // the flight
      if (r.ph === 1) { r.cut += dt;
        if (r.cut > 2 && !r.ger) { r.ger = 1; }
        if (r.cut > 4.4) { r.ph = 2; p.x = DROP; p.y = 85; p.vy = 0; p.onG = false; S.camX = DROP - 140; A.showCaption("Pull the cord. Steer with ← →."); } }
      if (r.ph === 2) { p.vy = Math.max(p.vy, -34); if (p.onG || p.y <= 0.5) { r.ph = 3; r.landed = true; A.showCaption("It's turned around. Aim for the back."); } }
      // the boss: turns its back, then turns around and stomps
      if (r.ph === 3) { r.turn -= dt; if (r.turn <= 0) { r.face = -r.face; r.turn = r.face > 0 ? 2.6 : 3.2; if (r.face > 0) A.showCaption("NOW."); }
        if (r.face < 0) { r.stomp -= dt; if (r.stomp <= 0) { r.stomp = 1.25; r.shake = .2; A.spawn("ra_wave", KX - 46); crowdText(A, S, "THWOMP", KX - 30, 30); } } }
      if (r.ph === 4) { r.cut += dt; if (r.cut > 1.8 && !r.nuked) { r.nuked = 1; } if (r.cut > 5.2) { r.ph = 5; A.showCaption("Right in the A."); confetti(A, S, 14); } }
    },
    bg(t, S) {
      const r = S.ra, boom = r.ph >= 4 ? ease((r.cut - 2.2) / 1) : 0;
      if (r.shake > 0) A.ctx.translate(Math.round((Math.random() - .5) * 4), Math.round((Math.random() - .5) * 3));
      city(t, S, r.ph === 5 ? 1 : boom);
      // the kaiju stomping around in the distance during the street section
      if (r.ph < 2) { const kx = Math.round(262 - S.camX * .05 + Math.sin(t * .4) * 20); kaiju(kx, 116, .55, "front", t, Math.abs(Math.sin(t * 1.5)) * 3); }
      if (r.ph === 5) { const cx = A.W / 2; A.ctx.globalAlpha = .9; disc(A, "#ff3a1a", cx, 40, 34); R("#ff3a1a", cx - 10, 50, 20, 70); disc(A, "#ff7a3a", cx - 14, 36, 12); R("#ffffff", cx - 40, 118, 80, 3); A.ctx.globalAlpha = 1; }
      R("#6a6a6a", 0, G, A.W, 30); A.layer(1, 30, x => R(Y, x, G + 14, 12, 2));
      // airfield
      const af = sx(A, PLANE - 140); if (af < A.W && af > -500) { R("#4a4a4a", af, G, 420, 30); A.layer(1, 40, (x) => { if (x > af && x < af + 420) R("#f4f4f2", x, G + 14, 20, 2); }); }
    },
    mid(t, S) {
      const r = S.ra;
      // crate
      const c = sx(A, CRATE); if (!r.baz && c > -20 && c < A.W + 20) { R(ink, c - 9, G - 11, 18, 11); R(grnD, c - 8, G - 10, 16, 9); R(grn, c - 8, G - 7, 16, 1); A.ctx.font = "bold 5px monospace"; A.ctx.fillStyle = "#f4f4f2"; A.ctx.fillText("ARMY", c - 6, G - 3);
        R(ink, c - 10, G - 15, 20, 4); R("#9a9a9a", c - 9, G - 14, 18, 2); }
      // the plane on the runway
      if (r.ph === 0) { const px = sx(A, PLANE); if (px > -140 && px < A.W + 120) { plane(px, G - 12, 1, t, true); if (near(S.p, PLANE - 78, 50)) prompt(A, px - 78, T("BOARD · HIT", "BOARD · F"), t); } }
      // boss
      if (r.ph >= 2 && r.ph < 5) { const kx = sx(A, KX); if (kx < A.W + 120) {
        const bob = r.face < 0 ? Math.abs(Math.sin(t * 2.6)) * 4 : Math.sin(t * 1.4) * 1.5;
        if (!(r.ph === 4 && r.cut > 1.8)) kaiju(kx, G, 1.05, r.ph === 4 ? "hurt" : r.face > 0 ? "back" : "front", t, bob);
        if (r.ph === 3) for (let i = 0; i < 3; i++) R(i < 3 - r.hits ? "#E8271A" : "#5a3a2a", kx - 10 + i * 8, G + 22, 6, 3); } }
      for (const q of r.rk) { const x = Math.round(q.x - S.camX), y = Math.round(G - q.y); R(ink, x - 5, y - 2, 10, 4); R("#c8c8c8", x - 4, y - 1, 8, 2); R("#E8271A", x + (q.vx > 0 ? 3 : -5), y - 1, 2, 2); puff(A, x - Math.sign(q.vx) * 8, y, 3, "#f3a91f", .8); }
    },
    fg(t, S) {
      const r = S.ra;
      if (r.baz && r.ph !== 1) onHead(A, (x, top, face) => A.ctx.drawImage(A.NS[face > 0 ? "baz" : "bazL"], x - 5, top + 6));
      // parachute (panel 6)
      if (r.ph === 2) { const rb = A.red, cx = rb.x, cy = rb.top - 22, k = A.ctx; k.fillStyle = ink; k.beginPath(); k.ellipse(cx, cy, 19, 11, 0, Math.PI, 0); k.fill(); k.fillStyle = grn; k.beginPath(); k.ellipse(cx, cy, 18, 10, 0, Math.PI, 0); k.fill();
        R(grnD, cx - 1, cy - 10, 2, 10); k.strokeStyle = ink; k.lineWidth = 1; k.beginPath(); for (const dx of [-18, -6, 6, 18]) { k.moveTo(cx + dx, cy); k.lineTo(cx, cy + 20); } k.stroke(); }
      txtFx(A, S);
      // cutscenes on top of everything
      if (r.ph === 1) { const u = r.cut;
        if (u < 2.2) {   // panel 3: over the city
          R("#7ab0e6", 0, 0, A.W, A.H); clouds(A, t, 0, 20); R("#8a8a8a", 180, 110, 140, 70); for (let i = 0; i < 9; i++) { R(ink, 186 + i * 15, 92 - (i % 3) * 14, 12, 90); R("#a8a8a8", 187 + i * 15, 93 - (i % 3) * 14, 10, 90); }
          kaiju(240, 120, .45, "front", t, 0); R("#5ac8c8", 120, 150, 100, 30); smoke(A, 230, 70, t, 6, "#5a5a5a", 30, 40);
          plane(lerp(-60, 360, u / 2.2), 70 + Math.sin(u * 2) * 4, .7, t, false); }
        else if (u < 4.4) {   // panel 4: standing in the door
          const v = u - 2.2; R("#7ab0e6", 0, 0, A.W, A.H); clouds(A, t, 0, 30); for (let i = 0; i < 6; i++) R("#a8a8a8", 110 + i * 18, 128 - (i % 3) * 10, 14, 60);
          const k = A.ctx; k.fillStyle = grn; k.beginPath(); k.rect(0, 0, A.W, A.H); k.moveTo(240, 170); k.lineTo(240, 60); k.ellipse(160, 60, 80, 50, 0, 0, Math.PI, true); k.lineTo(80, 170); k.closePath(); k.fill("evenodd");
          R(grnD, 0, 165, A.W, 15); R("#f4f4f2", 90, 166, 140, 1);
          A.drawPerson(160, 172 + Math.sin(v * 2), 1, 2.4, A.redStyle, { back: true }); R(ink, 172, 92, 4, 30); R(grn, 173, 92, 2, 30);
          if (v > 1.2) bigText(A, "GERONIMO!", 40, 12);
          flash(A, Math.max(0, (v - 1.9) * 4)); } }
      if (r.ph === 4) { const u = r.cut;
        if (u < 1.8) { R("#7ab0e6", 0, 0, A.W, A.H); clouds(A, t, 0, 10); const k = A.ctx;   // panel 7: the face
          oell(A, Y, A.W / 2, 150, 110, 130); R(ink, A.W / 2 - 50, 74, 26, 2); R(ink, A.W / 2 + 24, 74, 26, 2); R("#fff6b0", A.W / 2 - 70, 40, 8, 22);
          R(ink, A.W / 2 - 14, 106, 28, 2); for (let i = 0; i < 6; i++) R("#f4f4f2", A.W / 2 - 12 + i * 4, 103, 3, 3); }
        else {   // panel 8: the mushroom cloud
          const v = u - 1.8, g = ease(v / 1.4); R("#c8301a", 0, 0, A.W, A.H); R("#a8200f", 0, 0, A.W, 40);
          const cx = A.W / 2, top = 120 - g * 90; R("#ff5a2a", cx - 10, top + 20, 20, 160); disc(A, "#ff3a1a", cx, top, 16 + g * 30); disc(A, "#ff7a3a", cx - 18, top + 6, 8 + g * 14); disc(A, "#ff7a3a", cx + 20, top + 10, 6 + g * 12);
          R("#ffd8a0", cx - 60 * g, 132, 120 * g, 2); for (let i = 0; i < 40; i++) R(ink, (i * 9) % A.W, 150 + (i % 4) * 4, 5, 30); R("#fff6b0", cx - 6, 140, 12, 6);
          flash(A, 1 - v * 2.5); } }
    }
  };
};

/* =====================================================================
   TROPHY BOY: the pride takes Red in. The hunter in the bushes doesn't
   care who's in the pride.
   ===================================================================== */
W["trophy-boy"] = A => {
  const R = A.R, G = A.G, LEN = 2460, MILK = 230, GRASS = [560, 1010], LOOK = 1050, HERD = [1120, 1480], FEAST_END = 1500, SCOPE = [1600, 2030], ROOM = 2120;
  const BUSH = [1700, 1830, 1950], sand = "#e8c84a", sandD = "#c8a83a", gr = "#5a9a3a", grD = "#3a7a2a";
  const lion = (x, y, s, f, sleepy) => { oell(A, "#e8c890", x, y, 15 * s, 6 * s); disc(A, ink, x + f * 14 * s, y - 5 * s, 8 * s + 1); disc(A, "#c8862a", x + f * 14 * s, y - 5 * s, 8 * s); disc(A, "#e8c890", x + f * 15 * s, y - 4 * s, 4.5 * s);
    if (sleepy) R(ink, x + f * 16 * s - 1, y - 5 * s, 3, 1); else R(ink, x + f * 16 * s, y - 5 * s, 1, 1); R(ink, x - f * 15 * s, y - 1, 1, 6 * s); R("#c8862a", x - f * 16 * s - 1, y + 5 * s, 3, 3); };
  function bigLion(x, t, state) {   // the one in the grass: head on paws, then eyes snapping open
    oell(A, "#e8c890", x + 26, G - 12, 34, 12); for (let i = 0; i < 3; i++) R("#d8b070", x + 10 + i * 12, G - 20, 1, 8);
    R(ink, x - 14, G - 6, 22, 6); R("#e8c890", x - 13, G - 5, 20, 4);
    disc(A, ink, x - 2, G - 24, 17); disc(A, "#c8862a", x - 2, G - 24, 16); for (let i = 0; i < 8; i++) R("#a8661a", x - 14 + i * 3, G - 36 + (i % 3) * 2, 1, 5);
    disc(A, "#e8c890", x - 6, G - 20, 10); R(ink, x - 9, G - 17, 5, 2);
    if (state === "sleep") { R(ink, x - 12, G - 24, 4, 1); R(ink, x - 3, G - 24, 4, 1); if (Math.floor(t * 1.5) % 2) { R("#f4f4f2", x + 6, G - 44, 3, 1); R("#f4f4f2", x + 9, G - 48, 4, 1); } }
    else { R("#f4f4f2", x - 13, G - 26, 5, 4); R("#f4f4f2", x - 4, G - 26, 5, 4); R(ink, x - 13 + (state === "watch" ? 0 : 2), G - 25, 2, 2); R(ink, x - 4 + (state === "watch" ? 0 : 2), G - 25, 2, 2); }
    if (state === "watch") { R("#E8271A", x - 9, G - 58, 3, 9); R("#E8271A", x - 9, G - 47, 3, 3); }
    if (state === "warn") { A.ctx.font = "bold 10px monospace"; A.ctx.fillStyle = "#f4f4f2"; A.ctx.fillText("?", x - 10, G - 46); }
  }
  function zebra(x, t, down) {
    if (down) { oell(A, "#f4f4f2", x + 11, G - 5, 13, 5); for (let i = 0; i < 6; i++) R(ink, x + 2 + i * 4, G - 9, 2, 8); R(ink, x - 4, G - 7, 6, 5); return; }
    const f = Math.floor(t * 10 + x) % 2;
    oell(A, "#f4f4f2", x + 12, G - 12, 11, 6); for (let i = 0; i < 6; i++) R(ink, x + 4 + i * 3, G - 17, 1, 10);
    R(ink, x - 2, G - 22, 6, 12); R("#f4f4f2", x - 1, G - 21, 4, 10); R(ink, x - 6, G - 24, 8, 5); R("#f4f4f2", x - 5, G - 23, 6, 3); R(ink, x - 1, G - 25, 1, 3);
    for (const lx of [x + 4, x + 18]) { R(ink, lx + (f ? 1 : -1), G - 7, 2, 7); R(ink, lx + 3 - (f ? 1 : -1), G - 7, 2, 7); }
  }
  function bush(x, c = gr) { disc(A, ink, x, G - 8, 11); disc(A, ink, x - 9, G - 5, 8); disc(A, ink, x + 9, G - 5, 8); disc(A, c, x, G - 8, 10); disc(A, c, x - 9, G - 5, 7); disc(A, c, x + 9, G - 5, 7); R(grD, x - 4, G - 12, 2, 2); R(grD, x + 5, G - 8, 2, 2); }
  function trophyRoom(t, S) {
    R("#3a8a3a", 0, 0, A.W, A.H); A.layer(1, 12, x => R("#347a34", x, 0, 1, A.H));
    const head = (wx, hy, c, f) => { const hx = sx(A, wx); R(ink, hx - 11, hy + 10, 22, 4); R("#e8c23a", hx - 10, hy + 10, 20, 3); disc(A, ink, hx, hy, 11); disc(A, c, hx, hy, 10); R(ink, hx - 4, hy - 2, 2, 2); R(ink, hx + 2, hy - 2, 2, 2); R(ink, hx - 3, hy + 4, 6, 1); if (f) f(hx, hy); };
    head(ROOM + 20, 36, "#a8622a", (x, y) => { R("#f4ecd0", x - 15, y - 12, 3, 8); R("#f4ecd0", x + 12, y - 12, 3, 8); R("#f4f4f2", x - 3, y + 5, 2, 2); R("#f4f4f2", x + 1, y + 5, 2, 2); });
    head(ROOM + 70, 30, "#f0a0d0", (x, y) => { R("#f0a0d0", x - 9, y - 13, 4, 5); R("#f0a0d0", x + 5, y - 13, 4, 5); });
    head(ROOM + 120, 40, "#e8c23a", (x, y) => { for (let i = 0; i < 6; i++) R(ink, x - 7 + i * 3, y - 6 + (i % 2) * 7, 2, 2); });
    head(ROOM + 165, 34, "#b08ad8", (x, y) => R("#f3d23b", x - 1, y - 16, 2, 6));
    head(ROOM + 45, 86, "#8a8a7a"); head(ROOM + 140, 92, "#9fe0c8", (x, y) => { R("#f4f4f2", x - 1, y - 16, 2, 6); });
    head(ROOM + 92, 78, "#E8271A", (x, y) => { R(ink, x - 8, y - 10, 16, 4); R("#8a0a04", x - 2, y + 5, 4, 3); if (Math.floor(t * .7) % 4 === 0) R("#E8271A", x + 2, y - 2, 2, 2); });   // you
    R("#2a5a2a", 0, G, A.W, 30);
  }
  return {
    outfit: null,
    level: {
      len: LEN, target: "bush", targetAt: 420, prop: null, props: [],
      obs: [["tb_fly", 160], ["tumble", 300], ["tb_fly", 380], ["tumble", 470], ["tb_fly", 1560]],
      npcs: [], captions: [[30, "Safari. A little off the trail."], [GRASS[0] - 60, "Tall grass. Stay low."], [HERD[0] + 10, "Lunch is running."]]
    },
    obs: {
      tb_fly: { w: 5, h: 4, y: 14, vx: -50, draw(o, x, y, t) { const yy = y + Math.round(Math.sin(t * 9 + o.x) * 3), f = Math.floor(t * 24) % 2; R(ink, x + 1, yy + 1, 3, 2); R("rgba(255,255,255,.8)", x + (f ? 0 : 2), yy - 1, 2, 2); } },
      tb_zebra: { w: 22, h: 14, y: 0, vx: -120, tough: "HEE-HAW", draw(o, x, y, t) { zebra(x + 2, t, o.caught); } }
    },
    targets: { bush: { line: "Marked it.", draw(tg, x) { bush(x); } } },
    reset(S) { S.tb = { goo: false, lk: { st: "sleep", t: 2.4 }, met: false, zt: 0, fed: false, feast: 0, sc: { on: false, cx: 0, lockT: 0, fire: -1, fx: 0 }, cut: 0, ph: 0, roomed: false }; },
    lock(S) { const b = S.tb; return b.feast > 0 || b.ph === 1; },
    hideRed(S) { const b = S.tb; return b.ph === 1 && b.cut > 3; },
    wall(S) { const b = S.tb; if (!b.met) return LOOK - 26; if (!b.fed) return FEAST_END; return 1e9; },
    floor(S) { const b = S.tb; return b.ph === 2 ? ROOM - 20 : b.met ? LOOK - 30 : 10; },
    cam(S) { const p = S.p, b = S.tb; if (b.ph === 2) return Math.max(ROOM - 30, p.x - 120); return p.x - 120; },
    onSwing(reach, S, p) {
      const b = S.tb; if (b.fed || b.lastSwing === p.swing) return;
      for (const o of S.obs) if (o.type === "tb_zebra" && !o.caught && !o.dead && A.overlap({ l: reach.l - 6, r: reach.r + 6, b: reach.b, t: reach.t }, o)) {
        b.lastSwing = p.swing; o.caught = true; o.vx = 0; o.off = true; b.fed = true; b.feast = 2.6; b.zx = o.x;
        crowdText(A, S, "GOT ONE", o.x + 10, 40); A.showCaption("The pride eats first. Then you."); break; }
    },
    update(dt, S, p) {
      const b = S.tb;
      if (!b.goo && p.x > MILK - 14) { b.goo = true; A.reskin(rows => rows.map((r, j) => r.replace(/R/g, (c, i) => ((i + j * 3) % 5 < 2 ? "W" : "R"))), { W: "#f4f4f2", w: "#d8d8d8" }, { goo: true }); A.redSays("...that's not water.", 1.8); }
      // the stalk: lion sleeps, stirs, watches. Get caught standing and he roars you back.
      if (!b.met && p.x > GRASS[0] - 40) { const l = b.lk; l.t -= dt;
        if (l.t <= 0) { l.st = l.st === "sleep" ? "warn" : l.st === "warn" ? "watch" : "sleep"; l.t = l.st === "sleep" ? 1.8 + Math.random() * 1.4 : l.st === "warn" ? .7 : 1.5; if (l.st === "warn" && !b.toldDuck) { b.toldDuck = true; A.showCaption(T("He's waking. Hold ▼ to hide.", "He's waking. Hold ↓ to hide.")); } }
        if (l.st === "watch" && p.x > GRASS[0] && !p.duck && p.inv <= 0) { A.say("RAWR!", LOOK, 50, 1); crowdText(A, S, "ROAR", LOOK - 10, 60); p.x = Math.max(GRASS[0] - 20, p.x - 110); p.inv = 1; p.kb = .2; S.camX = p.x - 120; }
        if (p.x >= LOOK - 30) { b.met = true; l.st = "open"; A.say("...you smell like family.", LOOK, 50, 2.2); A.showCaption("The pride takes you in."); } }
      // stampede
      if (b.met && !b.fed && p.x > HERD[0] - 60) { b.zt -= dt; if (b.zt <= 0) { b.zt = 1.8 + Math.random(); A.spawn("tb_zebra", Math.min(HERD[1] + 40, p.x + 200)); }
        if (!b.toldHit && p.x > HERD[0] + 40) { b.toldHit = true; A.showCaption(T("Jump them, or tap HIT to bring one down.", "Jump them, or F to bring one down.")); } }
      if (b.feast > 0) { b.feast -= dt; if (Math.random() < dt * 8) splash(S, b.zx + 10, 6, 3, "#a8100a"); if (b.feast < 1.6 && !b.nom) { b.nom = 1; crowdText(A, S, "NOM NOM", b.zx, 50); A.redSays("...one of us.", 1.6); } }
      // the hunter's scope
      const sc = b.sc;
      if (b.fed && b.ph === 0 && p.x > SCOPE[0]) { if (!sc.on) { sc.on = true; sc.cx = p.x - 80; A.showCaption("Someone's watching. Keep moving."); }
        const hid = p.duck && BUSH.some(x => Math.abs(p.x - x) < 12);
        if (hid) { sc.cx += Math.sin(S.t * 3) * 40 * dt; sc.lockT = 0; } else { sc.cx += Math.sign(p.x - sc.cx) * Math.min(Math.abs(p.x - sc.cx), 58 * dt); if (Math.abs(p.x - sc.cx) < 6) sc.lockT += dt; else sc.lockT = Math.max(0, sc.lockT - dt); }
        if (sc.fire < 0 && sc.lockT > .7) { sc.fire = 0; sc.fx = sc.cx; crowdText(A, S, "THWIP", sc.cx - 40, 70); }
        if (sc.fire >= 0) { sc.fire += dt; if (sc.fire > .3) { if (Math.abs(p.x - sc.fx) < 9 && !hid && p.inv <= 0) { p.inv = 1.2; p.kb = .2; p.vy = 120; p.onG = false; A.redSays("ow.", 1); } else crowdText(A, S, "thunk", sc.fx, 10); sc.fire = -1; sc.lockT = 0; } }
        if (p.x > SCOPE[1]) { b.ph = 1; b.cut = 0; } }
      if (b.ph === 1) { b.cut += dt; if (b.cut > 1.3 && !b.hit) { b.hit = 1; crowdText(A, S, "THWIP", p.x, 50); A.redSays("Ow. Sleepy...", 1.4); }
        if (b.cut > 4.2) { b.ph = 2; p.x = ROOM + 30; S.camX = ROOM - 30; A.showTitle("TROPHY BOY"); setTimeout(() => A.redSays("...is that me?", 2), 1600); } }
    },
    bg(t, S) {
      const b = S.tb;
      if (b.ph === 2) { trophyRoom(t, S); return; }
      R("#7ad8ee", 0, 0, A.W, 60); clouds(A, t); A.layer(.25, 120, (x, k) => { A.ctx.fillStyle = "#a8724a"; A.ctx.beginPath(); A.ctx.moveTo(x, 70); A.ctx.lineTo(x + 30, 54 + (k % 3) * 4); A.ctx.lineTo(x + 70, 70); A.ctx.fill(); });
      R(sand, 0, 68, A.W, G - 68); A.layer(.5, 40, (x, k) => { R(gr, x + 6, 90 + (k % 4) * 12, 10 + (k % 3) * 4, 4); R(sandD, x + 24, 110 + (k % 3) * 10, 4, 1); });
      // the hunter, a blue shape with a long gun, back in the bushes (panel 7)
      if (b.sc.on && b.ph === 0) { const hx = 40; disc(A, grD, hx, 96, 16); disc(A, grD, hx + 18, 98, 12); R("#3a5ab0", hx + 2, 90, 8, 6); R(ink, hx + 10, 92, 22, 2); }
      R(sand, 0, G, A.W, 30); A.layer(1, 9, (x, k) => R(sandD, x, G + 3 + (k % 5) * 5, 3, 1));
      const m = sx(A, MILK); if (m > -60 && m < A.W + 60) { A.ctx.globalAlpha = .9; A.ctx.fillStyle = "#e8eef2"; A.ctx.beginPath(); A.ctx.ellipse(m, G + 2, 26, 4, 0, 0, 7); A.ctx.fill(); A.ctx.globalAlpha = 1; R("#ffffff", m - 12, G + 1, 6, 1); }
    },
    mid(t, S) {
      const b = S.tb; if (b.ph === 2) return;
      const lx = sx(A, MILK - 70); if (lx > -50 && lx < A.W + 50) { const bb = Math.floor(t * 3) % 2; lion(lx, G - 8, 1, 1); lion(lx - 4, G - 18 - bb, 1, 1); }
      for (const x of BUSH) { const bx = sx(A, x); if (bx > -20 && bx < A.W + 20) bush(bx); }
      const L = sx(A, LOOK); if (L > -60 && L < A.W + 80) bigLion(L, t, b.lk.st === "open" ? "warn" : b.lk.st);
      if (b.feast > 0 || b.fed) { const zx = sx(A, b.zx); if (zx > -60 && zx < A.W + 60) { if (b.feast > 0) { lion(zx - 18, G - 10, 1, 1); lion(zx + 44, G - 10, 1, -1); } A.ctx.globalAlpha = .8; R("#8a0a04", zx - 4, G - 1, 34, 2); A.ctx.globalAlpha = 1; } }
    },
    fg(t, S) {
      const b = S.tb;
      // the lion's eye, always on screen during the stalk
      if (!b.met && S.p.x > GRASS[0] - 60) { const st = b.lk.st, ex = A.W - 34, ey = 30; R(ink, ex - 13, ey - 7, 26, 14); R(st === "watch" ? "#ffe8a0" : "#c8862a", ex - 12, ey - 6, 24, 12);
        if (st === "sleep") R(ink, ex - 8, ey, 16, 2); else { R("#f4f4f2", ex - 8, ey - 4, 16, 8); R(st === "watch" ? "#E8271A" : ink, ex - 3, ey - 4, 6, 8); R(ink, ex - 1, ey - 2, 2, 4); }
        A.ctx.font = "bold 6px monospace"; A.ctx.fillStyle = ink; A.ctx.textAlign = "center"; A.ctx.fillText(st === "watch" ? "HIDE!" : st === "warn" ? "STIRRING" : "zzz", ex, ey + 16); A.ctx.textAlign = "left"; }
      // tall grass in front of Red through the stalk
      if (b.ph === 0) for (let gx = GRASS[0]; gx < GRASS[1]; gx += 5) { const x = sx(A, gx); if (x < -4 || x > A.W + 4) continue; const h = 14 + (gx * 7 % 5), sw = Math.round(Math.sin(t * 2 + gx * .1) * 1.5);
        R(gx % 10 ? "#b8a83a" : "#a89a2a", x + sw, G - h, 2, h); R("#c8b84a", x + sw + 1, G - h - 2, 1, 3); }
      if (b.fed && b.ph !== 2) onHead(A, (x, top, face) => { R("#8a0a04", x + face * 2 - 1, top + 9, 3, 3); R("#8a0a04", x + face * 2, top + 12, 1, 3); });
      if (b.ph === 2) onHead(A, (x, top, face) => { R("#3a8a2a", x - face * 2, top + 10, 2, 5); });
      // crosshair
      const sc = b.sc; if (sc.on && b.ph === 0) { const cx = Math.round(sc.cx - S.camX), cy = G - 16, lk = sc.lockT > .3, c = lk ? "#E8271A" : ink, k = A.ctx; k.strokeStyle = c; k.lineWidth = 1; k.beginPath(); k.arc(cx, cy, 12, 0, 7); k.stroke(); R(c, cx - 16, cy, 10, 1); R(c, cx + 7, cy, 10, 1); R(c, cx, cy - 16, 1, 10); R(c, cx, cy + 7, 1, 10);
        if (sc.fire >= 0) { const u = sc.fire / .3, dx = lerp(-10, Math.round(sc.fx - S.camX), u), dy = lerp(96, cy, u); R("#3a8a2a", dx - 4, dy, 8, 2); R("#f3d23b", dx - 6, dy - 1, 2, 4); } }
      txtFx(A, S);
      // panel 6: scope, then the dart, then lights out
      if (b.ph === 1) { const u = b.cut, k = A.ctx, cx = A.red.x, cy = A.red.top + 12, r = 38;
        if (u < 3) { k.globalAlpha = Math.min(1, u * 3); k.fillStyle = "#000"; k.beginPath(); k.rect(0, 0, A.W, A.H); k.moveTo(cx + r, cy); k.arc(cx, cy, r, 0, Math.PI * 2, true); k.closePath(); k.fill("evenodd");
          R(ink, cx - r, cy, r * 2, 1); R(ink, cx, cy - r, 1, r * 2); for (let i = -3; i <= 3; i++) R(ink, cx - 2, cy + i * 8, 5, 1); k.globalAlpha = 1; }
        if (u > 1.3) onHead(A, (x, top) => { R("#3a8a2a", x + 3, top + 8, 6, 2); R("#f3d23b", x + 8, top + 7, 2, 4); });
        if (u > 2.4) flash(A, (u - 2.4) * 1.6, "#000000"); }
    }
  };
};

/* =====================================================================
   LEAP OF FAITH: a hole in a field, a line of Reds, one at a time.
   The fall is the level. The other side is... fuzzier.
   ===================================================================== */
W["leap-of-faith"] = A => {
  const R = A.R, G = A.G, LEN = 2000, HOLE = 760, OUT = 880, FUZZ = 1760;
  const PITS1 = [[250, 276], [420, 446], [585, 611]], PITS2 = [[1040, 1090], [1270, 1322], [1500, 1552]];
  const SKY = ["#b8c4c4", "#aab8b8", "#9cacac"], GREEN = "#1f7a5a", GREEN2 = "#1a6a4e";
  const fuzz = (rows, k) => rows.map((row, j) => row.replace(/R/g, (c, i) => ((i * 7 + j * 13 + k.length) % 5 === 0 ? "r" : (i * 3 + j * 5) % 7 === 0 ? "K" : "R")));
  const queue = { R: "#E8271A", r: "#B21A10", W: "#E8271A", w: "#B21A10" }, furry = { R: "#c8201a", r: "#6a0c06", W: "#c8201a", w: "#6a0c06" };
  const DEPTH = 1500, TW = 78;   // tunnel length (px of fall) and half-width
  const roots = []; for (let d = 220, i = 0; d < DEPTH - 120; d += 70 + (i * 37 % 50), i++) { const side = i % 3 === 2 ? 0 : i % 2 ? 1 : -1; roots.push({ d, side, len: side ? 46 + (i * 13 % 30) : 30, worm: i % 4 === 3 }); }
  return {
    sprites: Object.assign(reds(A, "q", queue), { fz_stand: { rows: fuzz(A.SP.stand, "stand"), pal: furry } }),
    level: {
      len: LEN, target: "tree", targetAt: 120, prop: null, props: [],
      obs: [["lf_mound", 200], ["lf_crow", 330], ["lf_mound", 500], ["lf_crow", 650], ["lf_crow", 1150], ["lf_mound", 1200], ["lf_crow", 1420], ["lf_mound", 1650]],
      npcs: [], captions: [[30, "Everyone's lined up for the hole."], [220, "Not that hole."], [HOLE - 90, "That one. Jump in."]]
    },
    obs: {
      lf_mound: { w: 12, h: 5, y: 0, vx: 0, draw(o, x, y) { R(ink, x + 2, y, 8, 5); R(ink, x, y + 2, 12, 3); R("#6a3a1a", x + 3, y + 1, 6, 4); R("#6a3a1a", x + 1, y + 3, 10, 2); } },
      lf_crow: { w: 10, h: 5, y: 16, vx: -95, draw(o, x, y, t) { const f = Math.floor(t * 9 + o.x) % 2; R(ink, x + 2, y + 2, 7, 3); R(ink, x + (f ? 0 : 1), y + (f ? 0 : 3), 4, 2); R(ink, x + 6, y + (f ? 0 : 3), 4, 2); R("#e8a23a", x, y + 3, 2, 1); } }
    },
    targets: { tree: { line: "Last normal pee.", draw(tg, x) { R(ink, x - 3, G - 30, 6, 30); R("#6a3a1a", x - 2, G - 29, 4, 29); disc(A, ink, x, G - 38, 15); disc(A, GREEN2, x, G - 38, 14); disc(A, "#2a8a6a", x - 4, G - 42, 6); } } },
    reset(S) { S.lf = { ph: 0, fd: 0, fx: 0, spin: 0, bumps: 0, hitT: 0, sky: 0, q: [0, 1, 2, 3, 4].map(i => ({ x: HOLE + 34 + i * 16, leap: -1 })), qt: 2.4, joined: false }; },
    lock(S) { return S.lf.ph === 1 || S.lf.ph === 2; },
    hideRed(S) { return S.lf.ph === 1 || S.lf.ph === 2; },
    wall(S) { const l = S.lf; return l.ph === 0 ? HOLE + 6 : l.joined ? 1e9 : FUZZ + 40; },
    floor(S) { return S.lf.ph >= 3 ? OUT - 30 : 10; },
    pit(S, x) { if (S.lf.ph === 1 || S.lf.ph === 2) return false; return (S.lf.ph === 0 ? PITS1 : PITS2).some(([a, b]) => x > a && x < b) && S.p.y <= 0.5; },
    update(dt, S, p) {
      const l = S.lf;
      // the line: one at a time, each Red takes the leap (panel 3)
      if (l.ph === 0) { l.qt -= dt; const f = l.q.find(r => r.leap < 0 && !r.gone); if (f && l.qt <= 0 && p.x > 120) { f.leap = 0; l.qt = 3.4; }
        for (const r of l.q) { if (r.leap >= 0 && !r.gone) { r.leap += dt; if (r.leap > .9) { r.gone = true; } } }
        const rest = l.q.filter(r => r.leap < 0); rest.forEach((r, i) => { r.x += Math.sign(HOLE + 34 + i * 16 - r.x) * Math.min(Math.abs(HOLE + 34 + i * 16 - r.x), 30 * dt); });
        if (fellIn(A, S, p, [...PITS1].reverse().find(([a]) => a < p.x + 60)?.[0] - 12 || 60, "Not that hole.")) {}
        if (p.x > HOLE - 6 && p.onG) { l.ph = 1; l.fd = 0; l.fx = 0; A.showCaption(T("Steer with ◀ ▶. Mind the roots.", "Steer with ← →. Mind the roots.")); } }
      // the fall: steer left and right, dodge roots
      if (l.ph === 1) { const K = A.K; l.fd += dt * (110 + l.fd * .05); l.spin += dt * 6; if (l.hitT > 0) l.hitT -= dt;
        l.fx = Math.max(-TW + 8, Math.min(TW - 8, l.fx + ((K.right ? 1 : 0) - (K.left ? 1 : 0)) * 110 * dt));
        for (const r of roots) { if (r.hit || Math.abs(r.d - l.fd) > 5) continue; const a = r.side < 0 ? -TW : r.side > 0 ? TW - r.len : -r.len / 2, b = a + r.len;
          if (l.fx + 5 > a && l.fx - 5 < b) { r.hit = true; l.bumps++; l.hitT = .4; l.fx += r.side ? -r.side * 14 : (l.fx < 0 ? -18 : 18); crowdText(A, S, ["OOF", "OW", "ROOTS!", "UGH"][l.bumps % 4], p.x, 60); } }
        if (l.fd > DEPTH) { l.ph = 2; l.sky = 0; } }
      if (l.ph === 2) { l.sky += dt; if (l.sky > 3.4) { l.ph = 3; p.x = OUT; p.y = 60; p.vy = -30; p.onG = false; S.camX = OUT - 140;
        A.reskin(rows => fuzz(rows, "x"), furry, { skin: "#c8201a", fur: true }); A.showCaption(l.bumps ? "...and back. Fuzzier. A little bruised." : "...and back. Fuzzier. Not a scratch."); A.redSays("I feel... lighter?", 2); } }
      // fuzzy Red floats down slowly: the gaps on this side are wider
      if (l.ph === 3) { if (!p.onG) p.vy = Math.max(p.vy, -70); fellIn(A, S, p, [...PITS2].reverse().find(([a]) => a < p.x + 80)?.[0] - 12 || OUT, "Still a hole.");
        if (!l.joined && p.x > FUZZ - 2) { l.joined = true; A.say("Welcome back.", FUZZ + 30, 40, 2.2); A.showCaption("Leap of faith."); confetti(A, S, 12); } }
    },
    bg(t, S) {
      A.sky({ sky: SKY }); R(GREEN, 0, 108, A.W, G - 108); A.layer(.3, 13, (x, k) => R(GREEN2, x + A.hash(k, 1) * 9, 112 + A.hash(k, 2) * 36, 2, 1));
      R(GREEN, 0, G, A.W, 30); A.layer(1, 6, (x, k) => R(GREEN2, x + A.hash(k, 5) * 4, G + 3 + A.hash(k, 6) * 24, 1, 2));
      for (const [a, b] of S.lf.ph === 0 ? PITS1 : PITS2) pitDraw(A, a, b, "#3a1a08", "#1a0a04");
      const h = sx(A, HOLE); if (h > -30 && h < A.W + 30) { const k = A.ctx; k.fillStyle = ink; k.beginPath(); k.ellipse(h + 8, G + 3, 22, 5, 0, 0, 7); k.fill(); k.fillStyle = "#4a2410"; k.beginPath(); k.ellipse(h + 8, G + 3, 21, 4, 0, 0, 7); k.fill(); k.fillStyle = "#1a0a04"; k.beginPath(); k.ellipse(h + 8, G + 4, 15, 3, 0, 0, 7); k.fill();
        if (S.lf.ph === 0 && Math.floor(t * .5) % 3 === 2) { R("#5a0a04", h + 4, G - 5, 8, 7); R("#f4f4f2", h + 5, G - 3, 2, 2); R("#f4f4f2", h + 9, G - 3, 2, 2); } }   // panel 2: someone peeking out
    },
    mid(t, S) {
      const l = S.lf;
      if (l.ph === 0) for (const r of l.q) { if (r.gone) continue; const x = sx(A, r.x);
        if (r.leap < 0) A.drawPerson(x, G, -1, 1, { skin: "#E8271A", briefs: null, hair: "red" }, { blink: Math.floor(t + r.x) % 5 === 0 });
        else { const u = r.leap / .9, jx = lerp(x, sx(A, HOLE + 8), u), jy = G - 14 - Math.sin(u * Math.PI) * 26 + u * 16; A.ctx.save(); A.ctx.translate(jx, jy); A.ctx.rotate(u * 2.4); A.drawPerson(0, 16, -1, 1, { skin: "#E8271A", briefs: null, hair: "red" }, { air: true }); A.ctx.restore(); } }
      if (l.ph >= 3) for (let i = 0; i < 4; i++) { const x = sx(A, FUZZ + 20 + i * 22); if (x > -20 && x < A.W + 20) A.drawPerson(x, G, -1, 1, { skin: "#c8201a", briefs: null, hair: "red", fur: true }, {}); }
    },
    fg(t, S) {
      const l = S.lf; txtFx(A, S);
      if (l.ph === 1) {   // panel 5: down the tunnel
        const cx = A.W / 2, RY = 66, k = A.ctx; R("#1e0c04", 0, 0, A.W, A.H);
        R("#7a4a22", cx - TW, 0, TW * 2, A.H); for (let y = -(l.fd % 12); y < A.H; y += 12) R("#6a3c1a", cx - TW, Math.round(y), TW * 2, 1);
        R(ink, cx - TW - 1, 0, 2, A.H); R(ink, cx + TW - 1, 0, 2, A.H);
        for (const r of roots) { const y = Math.round(RY + (r.d - l.fd)); if (y < -10 || y > A.H + 10) continue; const a = cx + (r.side < 0 ? -TW : r.side > 0 ? TW - r.len : -r.len / 2);
          if (r.side) { R(ink, a, y - 3, r.len, 6); R(r.hit ? "#8a6a4a" : "#c8a06a", a + 1, y - 2, r.len - 2, 4); for (let i = 4; i < r.len - 4; i += 8) R(ink, a + i, y + 3, 1, 4); }
          else { R(ink, a, y - 5, r.len, 10); R("#8a8a8a", a + 1, y - 4, r.len - 2, 8); R("#aaaaaa", a + 4, y - 3, 6, 2); }
          if (r.worm) { const wx = a + (r.side < 0 ? r.len - 6 : 2), wy = y - 6 + Math.round(Math.sin(t * 8) * 1); R("#ff8fc4", wx, wy, 5, 2); } }
        A.ctx.save(); A.ctx.translate(cx + l.fx, RY); A.ctx.rotate(l.spin); A.drawPerson(0, 16, l.fx < 0 ? -1 : 1, 1, A.redStyle, { air: true }); A.ctx.restore();
        A.ctx.font = "bold 6px monospace"; A.ctx.fillStyle = "#f4f4f2"; A.ctx.fillText(Math.round(l.fd / DEPTH * 100) + "% DOWN", 52, A.H - 14);
        R("#3a2010", 6, A.H - 18, 40, 4); R("#f4f4f2", 6, A.H - 18, Math.round(40 * l.fd / DEPTH), 4);
        if (l.hitT > 0) flash(A, l.hitT * .6, "#E8271A");
        if (l.fd > DEPTH - 140) { const v = (l.fd - (DEPTH - 140)) / 140; R("#c8d4d4", 0, A.H - v * A.H, A.W, v * A.H); }
      }
      if (l.ph === 2) {   // panel 6: out the bottom of the world, through the clouds
        const v = l.sky; R("#c8d4d4", 0, 0, A.W, A.H); R("#2a1206", 0, 0, A.W, Math.max(0, 50 - v * 40)); R("#7a4a22", A.W / 2 - 10, 0, 20, Math.max(0, 50 - v * 40));
        for (let i = 0; i < 11; i++) { const cy = (i * 31 + 260 - v * 140) % 260 - 30; puff(A, (i * 71) % A.W + 20, cy, 10 + (i % 3) * 5, "#f4f4f2", .95); }
        A.ctx.save(); A.ctx.translate(A.W / 2 + Math.sin(v * 3) * 30, 60 + v * 10); A.ctx.rotate(v * 5); A.drawPerson(0, 11, 1, .7, A.redStyle, { air: true }); A.ctx.restore();
        if (v > 2.6) flash(A, (v - 2.6) * 1.4);
      }
    }
  };
};

/* =====================================================================
   THE DEVIL PLAYS TOO MUCH: Father Red on his rounds. The devil is bored,
   and bored devils poke. Then they flick. Then they grab a controller.
   ===================================================================== */
W["the-devil-plays-too-much"] = A => {
  const R = A.R, G = A.G, LEN = 2300, FLICK = 900, CANYON = 1080, MESA = 1960, PLUG = MESA - 52;
  const PITS = [[1300, 1328], [1520, 1548], [1730, 1758]], pink = "#e89a9a", pinkD = "#c87a7a";
  const priest = rows => rows.map((r, j) => j >= 11 && j <= 22 ? r.replace(/[RWwK]/g, c => j === 11 ? (c === "R" ? "Z" : c) : "D") : j >= 23 ? r.replace(/R/g, "D").replace(/r/g, "d") : r);
  function devil(dx, dy, t, lookX, laugh) {   // lounging in the sky (panel 1)
    const tw = Math.sin(t * 2), k = A.ctx; k.strokeStyle = ink; k.lineWidth = 4; k.beginPath(); k.moveTo(dx + 40, dy); k.bezierCurveTo(dx + 60, dy - 20, dx + 50 + tw * 8, dy - 40, dx + 66, dy - 46); k.stroke(); k.strokeStyle = pink; k.lineWidth = 2; k.stroke();
    R(ink, dx + 63, dy - 50, 6, 6); R(pink, dx + 64, dy - 49, 4, 4);
    oell(A, "#556a3a", dx + 30, dy + 6, 18, 8, -.2); oell(A, pink, dx + 6, dy + 8, 34, 14, -.25); oell(A, pink, dx - 22, dy - 4, 14, 16);
    for (let i = 0; i < 3; i++) R(pinkD, dx - 4 + i * 6, dy + 2, 1, 10);
    R(ink, dx - 34, dy - 22, 3, 6); R("#f4f4f2", dx - 33, dy - 21, 1, 4); R(ink, dx - 13, dy - 22, 3, 6); R("#f4f4f2", dx - 12, dy - 21, 1, 4);
    oell(A, "#f4f4f2", dx - 28, dy - 8, 4, 3); oell(A, "#f4f4f2", dx - 18, dy - 8, 4, 3); const lk = Math.max(-2, Math.min(2, lookX)); R(ink, dx - 29 + lk, dy - 8, 2, 2); R(ink, dx - 19 + lk, dy - 8, 2, 2);
    R(ink, dx - 28, dy + 1, 12, 2); if (laugh) { R(ink, dx - 26, dy + 3, 8, 4); R("#8a1a1a", dx - 25, dy + 4, 6, 2); } else R(ink, dx - 23, dy + 5, 4, 1);
  }
  function finger(x, y) { R(ink, x - 6, -2, 12, y + 2); R(pink, x - 5, -1, 10, y); R(pinkD, x - 5, y - 18, 10, 1); R(pinkD, x - 5, y - 30, 10, 1); R(ink, x - 4, y - 6, 8, 6); R("#f4e0e0", x - 3, y - 5, 6, 4); }
  function mesa(x, t, S) {
    const d = S.dv, k = A.ctx; k.fillStyle = ink; k.beginPath(); k.moveTo(x - 46, G); k.lineTo(x - 38, G - 52); k.lineTo(x + 42, G - 52); k.lineTo(x + 52, G); k.fill();
    k.fillStyle = "#c8924a"; k.beginPath(); k.moveTo(x - 44, G); k.lineTo(x - 37, G - 50); k.lineTo(x + 41, G - 50); k.lineTo(x + 50, G); k.fill();
    for (let i = 0; i < 9; i++) R("#a87a3a", x - 34 + i * 9, G - 44 + (i % 3) * 6, 1, 30 + (i % 4) * 4); oell(A, "#8a6a3a", x + 2, G - 52, 40, 5);
    // console and TV on top, the devil sprawled out playing (panel 5)
    R(ink, x - 26, G - 70, 22, 16); R("#d8d8d8", x - 25, G - 69, 20, 14); R(d.unplug ? "#1a1a1a" : (Math.floor(t * 6) % 2 ? "#5ac8f0" : "#7ad8ff"), x - 23, G - 67, 14, 10);
    if (!d.unplug) { R("#E8271A", x - 18 + Math.round(Math.sin(t * 4) * 3), G - 63, 2, 3); }
    R(ink, x - 6, G - 58, 8, 4); R("#3a5ab0", x - 5, G - 57, 6, 2);
    const up = d.unplug ? Math.min(1, d.angry * 2) : 0;
    oell(A, pink, x + 18, G - 60 - up * 6, 16, 7, up * -.6); oell(A, pink, x + 4, G - 62 - up * 10, 7, 7);
    R(ink, x - 1, G - 70 - up * 10, 2, 5); R(ink, x + 7, G - 70 - up * 10, 2, 5); R(ink, x + 1, G - 63 - up * 10, 2, 2); R(ink, x + 6, G - 63 - up * 10, 2, 2);
    R(ink, x - 4, G - 60 - up * 8, 6, 3); R("#2a2a2a", x - 3, G - 59 - up * 8, 4, 1);   // controller
    k.strokeStyle = ink; k.lineWidth = 1; k.beginPath(); k.moveTo(x + 30, G - 60); k.quadraticCurveTo(x + 50, G - 80 + Math.sin(t * 3) * 4, x + 44, G - 86); k.stroke();
    // the cord down the mesa to the outlet
    const ox = x - (MESA - PLUG); k.strokeStyle = "#2a2a2a"; k.lineWidth = 1; k.beginPath(); k.moveTo(x - 24, G - 56); k.quadraticCurveTo(x - 50, G - 40, d.unplug ? ox - 10 : ox, d.unplug ? G - 1 : G - 6); k.stroke();
    R(ink, ox - 4, G - 10, 8, 10); R("#e8e0d0", ox - 3, G - 9, 6, 8); R(ink, ox - 1, G - 7, 1, 2); R(ink, ox + 1, G - 7, 1, 2); if (!d.unplug) R("#2a2a2a", ox - 1, G - 7, 3, 3);
  }
  return {
    sprites: { bible: { pal: { N: "#8a6a3a", Y: "#f3d23b" }, rows: ["NNNN", "NYNN", "YYYN", "NYNN", "NNNN"] } },
    level: {
      len: LEN, target: "dv_font", targetAt: 420, prop: null, props: [],
      obs: [["fire", 220], ["dv_fork", 320], ["fire", 520], ["dv_fork", 640], ["fire", 760], ["dv_imp", 1200], ["dv_imp", 1440], ["fire", 1620], ["dv_imp", 1680]],
      npcs: [], captions: [[30, "Father Red on his rounds."], [200, "Someone up there is bored."]]
    },
    obs: {
      dv_fork: { w: 14, h: 5, y: 16, vx: -150, draw(o, x, y) { R("#8a1008", x + 4, y + 2, 10, 1); R(ink, x, y, 1, 5); R(ink, x + 2, y, 1, 5); R(ink, x, y + 2, 4, 1); R(ink, x + 4, y, 1, 5); } },
      dv_imp: { w: 8, h: 10, y: 0, vx: -45, draw(o, x, y, t) { A.ctx.save(); A.ctx.translate(x + 4, y + 10); A.ctx.scale(1 / (o.s || 1), 1 / (o.s || 1)); A.drawFoe("imp", 0, 0, -1, t, 0, o.flung); A.ctx.restore(); return; const f = Math.floor(t * 8 + o.x) % 2; R(ink, x, y + 1, 8, 8); R("#E8271A", x + 1, y + 2, 6, 6); R(ink, x, y - 1, 2, 2); R(ink, x + 6, y - 1, 2, 2); R("#ffffff", x + 2, y + 3, 1, 1); R("#ffffff", x + 5, y + 3, 1, 1); R(ink, x + 1 + f, y + 9, 2, 1); R(ink, x + 5 - f, y + 9, 2, 1); } }
    },
    targets: { dv_font: { line: "Holy water, refilled.", draw(tg, x) { R(ink, x - 7, G - 12, 14, 5); R("#cfcfcf", x - 6, G - 11, 12, 3); R("#9fd0ee", x - 5, G - 11, 10, 1); R(ink, x - 2, G - 7, 4, 7); R("#cfcfcf", x - 1, G - 7, 2, 7); R(ink, x - 5, G - 1, 10, 1); } } },
    reset(S) { S.dv = { dressed: false, pk: { st: "wait", t: 2.2, x: 0 }, begone: 0, laugh: 0, flick: -1, ph: 0, inv: 0, invT: 4, impT: 2, unplug: false, angry: 0, lastSwing: -1 }; },
    lock(S) { const d = S.dv; return d.ph === 1; },
    hideRed(S) { const d = S.dv; return d.ph === 1 && d.flick > 1.1 && d.flick < 2.8; },
    keys(S, K) { return S.dv.inv > 0 ? Object.assign({}, K, { left: K.right, right: K.left }) : K; },
    wall(S) { const d = S.dv; if (d.ph === 0) return FLICK + 10; if (!d.unplug) return PLUG + 14; return 1e9; },
    floor(S) { return S.dv.ph >= 2 ? CANYON - 20 : 10; },
    pit(S, x) { return S.dv.ph === 2 && PITS.some(([a, b]) => x > a && x < b) && S.p.y <= .5; },
    onSwing(reach, S, p) {
      const d = S.dv; if (d.lastSwing === p.swing) return; d.lastSwing = p.swing;
      if (d.ph === 0) { d.begone = .9; d.laugh = 1.4; A.redSays(["BEGONE!", "The power of Christ!", "Back, fiend!"][p.swing % 3], 1); if (d.pk.st === "wait") d.pk.t += .8; }
      if (d.ph === 2 && !d.unplug && near(p, PLUG, 18)) { d.unplug = true; d.inv = 0; d.angry = 0; A.say("HEY!! I WAS WINNING!", MESA, 96, 2.4); crowdText(A, S, "*pop*", PLUG, 30);
        setTimeout(() => { A.showCaption("The devil plays too much."); A.redSays("Go outside, Satan.", 2.2); }, 1400); S.obs.forEach(o => { if (o.type === "dv_imp") o.dead = true; }); }
    },
    update(dt, S, p) {
      const d = S.dv; if (!d.dressed) { d.dressed = true; A.reskin(priest, { D: "#24242e", d: "#16161c", Z: "#f4f4f2" }, { suit: "#24242e", collar: "#f4f4f2" }); }
      if (d.begone > 0) d.begone -= dt; if (d.laugh > 0) d.laugh -= dt;
      // finger pokes from above: a shadow, then the finger comes down where the shadow is
      if (d.ph === 0 && p.x > 160 && p.x < FLICK - 30) { const k = d.pk; k.t -= dt;
        if (k.st === "wait" && k.t <= 0) { k.st = "aim"; k.t = .85; k.x = p.x + p.face * 24 + (Math.random() - .5) * 10; }
        else if (k.st === "aim" && k.t <= 0) { k.st = "poke"; k.t = .35; if (Math.abs(p.x - k.x) < 10 && p.inv <= 0) { p.inv = 1.2; p.kb = .25; p.vy = 160; p.onG = false; crowdText(A, S, "POKE", k.x, 40); d.laugh = 1.2; } else crowdText(A, S, "thud", k.x, 8); }
        else if (k.st === "poke" && k.t <= 0) { k.st = "wait"; k.t = 1.3 + Math.random() * .8; } }
      // the flick
      if (d.ph === 0 && p.x > FLICK - 4) { d.ph = 1; d.flick = 0; d.pk.st = "wait"; A.redSays("Lord, give me strength.", 1.2); }
      if (d.ph === 1) { const b = d.flick; d.flick += dt; p.vy = 0; p.y = 0;
        if (b < 1.1 && d.flick >= 1.1) { crowdText(A, S, "FLICK", FLICK, 70); d.laugh = 2; }
        if (d.flick > 2.8) { d.ph = 2; p.x = CANYON + 20; p.y = 80; p.vy = 0; p.onG = false; S.camX = CANYON - 100; A.showCaption("...where am I?"); } }
      // the canyon: the devil has the controller
      if (d.ph === 2 && !d.unplug) { d.invT -= dt;
        if (d.inv > 0) { d.inv -= dt; if (d.inv <= 0) d.invT = 2.6 + Math.random() * 1.4; }
        else if (d.invT <= 0) { d.inv = 2.6; crowdText(A, S, "P2 PRESSED START", p.x, 60); if (!d.toldInv) { d.toldInv = true; A.showCaption("Someone else has the controller. Left is right now."); } }
        d.impT -= dt; if (d.impT <= 0) { d.impT = 2.4 + Math.random() * 1.2; A.spawn("dv_imp", S.camX + A.W + 10); }
        if (!d.toldPlug && p.x > PLUG - 120) { d.toldPlug = true; A.showCaption(T("There's the plug. Tap HIT.", "There's the plug. Press F.")); }
        if (fellIn(A, S, p, [...PITS].reverse().find(([a]) => a < p.x + 60)?.[0] - 12 || CANYON, "Lava. Rude.")) d.laugh = 1.5; }
      if (d.unplug) d.angry += dt;
    },
    bg(t, S) {
      const d = S.dv;
      if (d.ph === 2) {
        R("#e8822a", 0, 0, A.W, A.H); A.layer(.15, 26, (x, k) => { R("#c8622a", x, 14 + (k % 4) * 5, 14, 60); disc(A, "#c8622a", x + 7, 14 + (k % 4) * 5, 7); });
        A.layer(.3, 34, (x, k) => { R("#a8522a", x, 40 + (k % 3) * 8, 16, 50); disc(A, "#a8522a", x + 8, 40 + (k % 3) * 8, 8); }); R("#c86a2a", 0, 92, A.W, G - 92);
        R("#d8782a", 0, G, A.W, 30); A.layer(1, 8, (x, k) => R("#b8602a", x, G + 4 + (k % 4) * 6, 3, 1));
        for (const [a, b] of PITS) { pitDraw(A, a, b, "#ff5a1a", "#c8200a"); const x0 = sx(A, a); if (x0 > -40 && x0 < A.W) R("#ffd25a", x0 + 4 + Math.floor(t * 6) % 18, G + 4, 3, 2); }
        const m = sx(A, MESA); if (m > -80 && m < A.W + 80) mesa(m, t, S);
        if (d.inv > 0) { A.ctx.globalAlpha = .12 + .06 * Math.sin(t * 20); R("#5ac8f0", 0, 0, A.W, A.H); A.ctx.globalAlpha = 1; }
        return;
      }
      const k = A.ctx, gg = k.createLinearGradient(0, 0, 0, 100); gg.addColorStop(0, "#7a8a6a"); gg.addColorStop(1, "#a8a888"); k.fillStyle = gg; k.fillRect(0, 0, A.W, A.H);
      k.fillStyle = "#3a72d6"; k.beginPath(); k.moveTo(0, 70); k.lineTo(A.W, 120); k.lineTo(A.W, A.H); k.lineTo(0, A.H); k.fill(); R("#2a62c6", 0, G, A.W, 30);
      const dx = Math.round(230 - S.camX * .04), dy = 46 + Math.sin(t) * 3; devil(dx, dy, t, (A.red.x - dx) / 60, d.laugh > 0);
      if (d.laugh > 0) { k.font = "bold 8px monospace"; k.fillStyle = "#f4f4f2"; k.fillText(Math.floor(t * 6) % 2 ? "HAHA" : "HEHE", dx - 50, dy - 30); }
    },
    mid(t, S) {
      const d = S.dv;
      if (d.ph === 0) { const k = d.pk, x = sx(A, k.x);
        if (k.st === "aim") { const u = 1 - k.t / .85; A.ctx.globalAlpha = .25 + u * .35; A.ctx.fillStyle = ink; A.ctx.beginPath(); A.ctx.ellipse(x, G + 1, 4 + u * 8, 2, 0, 0, 7); A.ctx.fill(); A.ctx.globalAlpha = 1; finger(x, Math.round(14 + u * 56)); }
        if (k.st === "poke") finger(x, G - 2); }
      if (d.ph === 1 && d.flick < 1.6) { const fx = sx(A, FLICK) - 14, u = Math.min(1, d.flick / .8), y = -60 + u * (G - 2), cocked = d.flick < 1.1;
        R(ink, fx - 8, y - 70, 16, 70); R("#d82a1a", fx - 7, y - 69, 14, 69); oell(A, "#d82a1a", fx, y, 9, 10);
        if (cocked) oell(A, "#d82a1a", fx + 6, y + 6, 5, 4); else { R(ink, fx + 4, y - 2, 16, 6); R("#d82a1a", fx + 5, y - 1, 14, 4); } }
      if (d.ph === 2 && !d.unplug && near(S.p, PLUG, 50)) prompt(A, sx(A, PLUG), T("UNPLUG · HIT", "UNPLUG · F"), t);
    },
    fg(t, S) {
      const d = S.dv;
      if (d.ph === 0) onHead(A, (x, top, face) => { R("#f4f4f2", x - 2, top + 11, 4, 2); const bx = d.begone > 0 ? x + face * 6 - 2 : x + face * 5 - 2, by = d.begone > 0 ? top - 4 : top + 15; R(ink, bx - 1, by - 1, 6, 7); A.ctx.drawImage(A.NS.bible, bx, by);
        if (d.begone > 0 && Math.floor(t * 10) % 2) { R("#fff6b0", bx - 3, by - 3, 1, 1); R("#fff6b0", bx + 6, by - 2, 1, 1); R("#fff6b0", bx + 2, by - 5, 1, 2); } });
      if (d.ph === 2 && d.inv > 0) onHead(A, (x, top) => { A.ctx.font = "bold 6px monospace"; A.ctx.fillStyle = Math.floor(t * 6) % 2 ? "#5ac8f0" : "#f4f4f2"; A.ctx.fillText("P2", x - 4, top - 4); });
      txtFx(A, S);
      if (d.ph === 1 && d.flick > 1.1) { const u = (d.flick - 1.1) / 1.7, x = lerp(A.red.x, A.W + 30, u), y = lerp(G - 20, -30, u) + Math.sin(u * Math.PI) * -40;   // flung across the sky
        spriteAt(A, "bible", x - 10, y + 10, 1, u * 20); A.ctx.save(); A.ctx.translate(x, y); A.ctx.rotate(u * 14); R("#24242e", -4, -8, 8, 12); R("#E8271A", -3, -14, 6, 6); A.ctx.restore();
        if (d.flick > 2.3) flash(A, (d.flick - 2.3) * 2.2); }
    }
  };
};
})();
