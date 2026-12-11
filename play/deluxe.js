/* Walk with Red · deluxe levels.
   Longer, story-driven worlds built beat by beat from the comic's panels. Each one has
   a real challenge, a signature moment, and gates that only open once the story moves on.
   Extra engine hooks used here (all optional, see index.html):
     len        level length in world px (default 1000)
     lock(S)    true while a story moment plays (controls ignored)
     wall(S)    furthest x Red may walk right now (a gate)
     cam(S)     camera target x (for cutscenes and arenas)
     pit(S, x)  true where the ground is open
     onProj(q, S)   a thrown prop this frame; return true to use it up
     onSwing(reach, S, p)  Red's swing this frame (p.swing counts swings)
     hideRed(S) true to hide Red (he's inside something)                        */
(() => {
const W = window.RED_WORLDS, { lerp, mix, disc, puff, sx, confetti } = W.__shared;
const { onHead, crowdText, txtFx, hearts, heartFx } = W.__shared2;
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
const flash = (A, a, c = "#ffffff") => { if (a <= 0) return; A.ctx.globalAlpha = Math.min(1, a); A.R(c, 0, 0, A.W, A.H); A.ctx.globalAlpha = 1; };
const prompt = (A, x, txt, t) => {   // little bobbing key hint above a spot in the world
  const k = A.ctx, b = Math.floor(t * 3) % 2; k.font = "bold 7px monospace"; k.textAlign = "center";
  const w = Math.ceil(k.measureText(txt).width) + 6, X = Math.round(x), Y = 52 - b;
  A.R(A.C.ink, X - w / 2 - 1, Y - 8, w + 2, 11); A.R(A.C.paper, X - w / 2, Y - 7, w, 9); A.R(A.C.ink, X - 1, Y + 3, 3, 2);
  k.fillStyle = A.C.ink; k.fillText(txt, X, Y); k.textAlign = "left";
};
const T = (A, a, b) => (matchMedia("(pointer:coarse)").matches ? a : b);
const near = (p, x, d = 16) => Math.abs(p.x - x) < d;
const fall = (A, S, p, back) => {   // Red dropped into a hole: respawn at the edge
  if (p.y > -50) return;
  p.x = back; p.y = 0; p.vy = 0; p.onG = true; p.inv = 1.3; A.S.camX = Math.max(0, back - 140);
  A.redSays("I'm good. I'm good.", 1.6);
};

/* =====================================================================
   SALTY FOES: Snail Pass. Two purple snails with spears and a hatchet,
   one shaker of salt, and a long walk through the canyon.
   ===================================================================== */
W["salty-foes"] = A => {
  const R = A.R, G = A.G, LEN = 2300;
  const PIT = [1040, 1125], CRATES = [150, 640, 1290, 1930];
  // snails: x, scale, hp, low/high throws
  const SN = [{ x: 760, s: 1, hp: 1, every: 2.2 }, { x: 1620, s: 1, hp: 1, every: 1.9 }, { x: 2040, s: 2, hp: 2, every: 2.6 }, { x: 2120, s: 2, hp: 2, every: 2.6, off: 1.3 }];
  const ink = "#14110F", lav = "#c8a0e0", lavD = "#9a72b8", shell = "#c8b84a", shellD = "#8a7a2a", sand = "#8a5a32", sandD = "#7a4a28", sandL = "#a8784a";

  function snail(x, s, melt, t, raise, hurt) {   // x = screen x of the body; faces left
    const k = A.ctx; k.save(); k.translate(x, G); k.scale(s, s);
    const m = Math.min(1, melt), body = melt > 0 ? mix(lav, "#f4f4f2", m) : lav, sk = melt >= 1;
    const bob = melt > 0 ? 0 : Math.round(Math.sin(t * 3) * .6);
    // shell behind
    disc(A, ink, 9, -11 + bob, 11); disc(A, shell, 9, -11 + bob, 10); disc(A, mix(shell, "#e8d86a", .4), 6, -14 + bob, 4);
    k.strokeStyle = shellD; k.lineWidth = 1; k.beginPath(); k.arc(9, -11 + bob, 6, 0, 5.2); k.stroke(); k.beginPath(); k.arc(9, -11 + bob, 2.5, 0, 5); k.stroke();
    // foot
    R(ink, -12, -4, 24, 4); R(melt > 0 ? body : "#b088d0", -11, -3, 22, 3); for (let i = 0; i < 4; i++) R(lavD, -9 + i * 5, -2, 2, 1);
    // upright body
    const h = 30 - m * 6;
    R(ink, -5, -h, 9, h - 2); R(body, -4, -h + 1, 7, h - 3); R(mix(body, "#ffffff", .3), -3, -h + 2, 1, h - 6);
    if (sk) {   // skeleton showing through
      R("#f4f4f2", -3, -h + 9, 5, 1); for (let i = 0; i < 5; i++) R("#f4f4f2", -4, -h + 11 + i * 3, 7, 1);
      disc(A, "#f4f4f2", 0, -h + 3, 4); R(ink, -2, -h + 2, 1, 2); R(ink, 1, -h + 2, 1, 2); R(ink, -1, -h + 5, 3, 1);
      for (let i = 0; i < 4; i++) R("#e8d8f8", -4 + ((i * 3 + Math.floor(t * 8)) % 8), -h + 4 + ((t * 30 + i * 9) % (h - 4)), 1, 2);
    } else {
      R(ink, -3, -h + 3, 1, 2); R(ink, 1, -h + 3, 1, 2); R(ink, -2, -h + 7, 4, 1);   // eyes, frown
      R(ink, -4, -h - 6, 1, 6); R(ink, 2, -h - 6, 1, 6); R(body, -5, -h - 7, 2, 2); R(body, 2, -h - 7, 2, 2);   // eye stalks
      if (hurt > 0) { R("#ffffff", -5, -h + 1, 9, 2); }
    }
    // arm + weapon (spear held up when about to throw)
    if (!sk) {
      const up = raise > 0 ? 1 : 0;
      R(ink, -10, -h + 8 - up * 8, 7, 2); R(body, -9, -h + 8 - up * 8, 5, 1);
      const sxp = -10, syp = -h + 2 - up * 8;
      if (raise >= 0) { R("#8a6a3a", sxp, syp - 6, 1, 18); R("#d8d8d8", sxp - 1, syp - 10, 3, 4); R("#ffffff", sxp, syp - 10, 1, 1); }
    }
    k.restore();
  }
  function crate(x, t, glow) { R(ink, x - 7, G - 9, 14, 9); R("#a8783a", x - 6, G - 8, 12, 7); R("#7a5228", x - 6, G - 5, 12, 1); R(ink, x - 2, G - 13, 4, 4); R("#f4f4f2", x - 1, G - 12, 2, 2);
    A.ctx.font = "bold 5px monospace"; A.ctx.fillStyle = "#f4f4f2"; A.ctx.textAlign = "center"; A.ctx.fillText("SALT", x, G - 3); A.ctx.textAlign = "left";
    if (glow && Math.floor(t * 4) % 2) { R("#f4f4f2", x - 9, G - 16, 1, 1); R("#f4f4f2", x + 8, G - 15, 1, 1); } }
  function bones(x, k) { R("#e8e0d0", x, G - 2, 9, 2); R("#e8e0d0", x + 2, G - 5, 1, 3); disc(A, "#e8e0d0", x + 10, G - 3, 2); R(ink, x + 10, G - 4, 1, 1); if (k % 2) { R("#e8e0d0", x - 6, G - 1, 5, 1); } }

  return {
    outfit: { W: "#f4f4f2", w: "#c8c2b8" },
    sprites: { salt: { pal: { K: "#14110F", Z: "#f4f4f2", z: "#c8c8c8" }, rows: [".KK.", "KZZK", "KzzK", "KZZK", "KZZK"] }, sn: { rows: ["."] } },
    level: {
      len: LEN, obs: [["rock", 330], ["tumble", 520], ["sf_slime", 1360], ["tumble", 1460], ["rock", 1520], ["sf_slime", 1760], ["tumble", 1840]],
      target: "cactus", targetAt: 900, props: [], prop: null,
      npcs: [], captions: [[30, "Snail Pass. Nobody walks it twice."], [560, "Something's watching from the rocks."], [1180, "Keep moving."], [1840, "The ones who carved the pass."]]
    },
    obs: {
      sf_spear: { w: 16, h: 2, y: 17, vx: -165, draw(o, x, y, t) { R("#8a6a3a", x + 3, y, 13, 1); R(ink, x + 3, y + 1, 13, 1); R("#d8d8d8", x, y - 1, 4, 3); R("#ffffff", x, y, 1, 1); R("#E8271A", x + 14, y - 1, 2, 3);
        if (Math.floor(t * 12) % 2) R("#f4f4f2", x + 18, y, 3, 1); } },
      sf_slime: { w: 18, h: 2, y: 0, vx: 0, tough: "eww. slime.", draw(o, x, y, t) { A.ctx.globalAlpha = .75; R("#c8e8a0", x, G - 2, 18, 2); R("#a8d080", x + 2, G - 1, 14, 1); A.ctx.globalAlpha = 1; R("#ffffff", x + 3 + Math.floor(t * 2) % 12, G - 2, 1, 1); } }
    },
    targets: { cactus: { line: "Hydrated.", draw(tg, x, t) { R(ink, x - 3, G - 22, 7, 22); R("#4a8a3a", x - 2, G - 21, 5, 21); R(ink, x - 9, G - 16, 7, 3); R("#4a8a3a", x - 8, G - 15, 5, 1); R(ink, x - 9, G - 20, 3, 6); R("#4a8a3a", x - 8, G - 19, 1, 4);
      R(ink, x + 3, G - 12, 6, 3); R("#4a8a3a", x + 3, G - 11, 5, 1); R(ink, x + 7, G - 17, 3, 6); R("#4a8a3a", x + 8, G - 16, 1, 4); if (tg.done) { R("#f39ad0", x - 1, G - 25, 3, 3); R("#f3d23b", x, G - 24, 1, 1); } } } },
    reset(S) {
      S.sf = { sn: SN.map(n => ({ x: n.x, hp: n.hp, melt: 0, cd: n.off || 1.2, raise: 0, hurt: 0, seen: false })), arena: false, done: false, pitTold: false, crateTold: false, endT: 0 };
    },
    wall(S) {
      const f = S.sf; let w = 1e9;
      f.sn.forEach((n, i) => { if (n.hp > 0) w = Math.min(w, n.x - (SN[i].s > 1 ? 34 : 20)); });
      return w;
    },
    floor(S) { return S.sf.arena ? 1902 : 10; },
    cam(S) { const p = S.p; return S.sf.arena && !S.sf.done ? 1890 : p.x - 120; },
    pit(S, x) { return x > PIT[0] && x < PIT[1] && S.p.y <= 0.5; },
    onProj(q, S) {
      if (q.kind !== "salt") return false;
      for (const [i, n] of S.sf.sn.entries()) {
        if (n.hp <= 0) continue; const s = SN[i].s;
        if (q.x > n.x - 10 * s && q.x < n.x + 20 * s && q.y < 40 * s) {
          n.hp--; n.hurt = .35; A.say(n.hp > 0 ? "HSSS!" : "SSSSSSS", n.x, 30 * s + 8, 1);
          for (let j = 0; j < 10; j++) S.fx.push({ kind: "spark", x: n.x + (Math.random() - .5) * 10, y: 10 + Math.random() * 20 * s, vx: (Math.random() - .5) * 40, vy: 30 + Math.random() * 30, t: 0, life: .7 });
          if (n.hp <= 0) { n.melt = .001; n.cd = 99; }
          return true;
        }
      }
      return false;
    },
    update(dt, S, p) {
      const f = S.sf;
      // salt crates: walk over one with empty hands to grab a shaker
      for (const c of CRATES) if (!p.hold && p.onG && near(p, c, 8)) { p.hold = "salt"; A.say("+ salt", c, 22, .9);
        if (!f.crateTold) { f.crateTold = true; A.showCaption(T(A, "Salt. Tap HIT to throw it.", "Salt. Press F to throw it.")); } }
      // snails: spot Red, wind up, throw. Low spears: jump. High spears: duck.
      f.sn.forEach((n, i) => {
        const cfg = SN[i]; if (n.hurt > 0) n.hurt -= dt;
        if (n.melt > 0) { n.melt += dt * .6; return; }
        const d = n.x - p.x; if (d > 300 || d < -20) return;
        if (!n.seen) { n.seen = true; A.say(i < 2 ? "Intruder." : i === 2 ? "Salt?! In OUR pass?" : "Get him.", n.x, 30 * cfg.s + 8, 1.6); }
        n.cd -= dt;
        if (n.cd < .5) n.raise = 1;
        if (n.cd <= 0) { n.cd = cfg.every + Math.random() * .6; n.raise = 0; const low = Math.random() < .5; A.spawn("sf_spear", n.x - 12 * cfg.s, { y: low ? 3 : 18 }); }
      });
      // the standoff
      if (!f.arena && p.x > 1900) { f.arena = true; A.showCaption("Two of them. One shaker at a time."); }
      if (f.arena && !f.done && f.sn[2].hp <= 0 && f.sn[3].hp <= 0) { f.done = true; f.endT = 0; A.showCaption("Salty foes."); confetti(A, S, 16); }
      if (f.done) f.endT += dt;
      if (!f.pitTold && p.x > PIT[0] - 70) { f.pitTold = true; A.showCaption(T(A, "Too far to jump. Hold FART to fly.", "Too far to jump. Hold G to fart-fly.")); }
      fall(A, S, p, PIT[0] - 14);
    },
    bg(t, S) {
      // sky and three layers of mesas, like the first panel
      R("#9fd0ee", 0, 0, A.W, 60); R("#b2daf2", 0, 60, A.W, 40);
      A.layer(.04, 120, (x, k) => { puff(A, x + 30, 16 + (k % 3) * 9, 9, "#f4f4f2", .95); puff(A, x + 46, 18 + (k % 3) * 9, 7, "#f4f4f2", .95); puff(A, x + 18, 20 + (k % 3) * 9, 6, "#f4f4f2", .95); });
      A.layer(.12, 90, (x, k) => { const h = 18 + A.hash(k, 1) * 16; R("#b88a62", x, 100 - h, 70, h + 8); R("#c89a72", x + 6, 100 - h, 58, 3); });
      A.layer(.28, 64, (x, k) => { const h = 26 + A.hash(k, 2) * 24; disc(A, sandD, x + 18, 108 - h / 2, h / 2); disc(A, sand, x + 44, 104 - h / 3, h / 2.3); R(sand, x - 6, 104, 84, 16);
        R(sandL, x + 10, 108 - h + 2, 6, 2); if (A.hash(k, 3) > .7) R(ink, x + 30, 104 - h / 2, 3, 2); });
      R(sand, 0, 116, A.W, G - 116);
      A.layer(.6, 11, (x, k) => R(sandD, x + A.hash(k, 1) * 6, 120 + A.hash(k, 2) * 26, 3, 1));
      A.layer(.6, 140, (x, k) => { if (A.hash(k, 4) > .5) bones(x + 40, k); });
      // ground and the pit
      R(sandD, 0, G, A.W, 30); A.layer(1, 6, (x, k) => R("#6a3a1f", x, G + 2 + (k % 5) * 5, 2, 1));
      const a = sx(A, PIT[0]), b = sx(A, PIT[1]);
      if (b > 0 && a < A.W) { R("#2a160a", a, G - 1, b - a, 31); R("#140a04", a + 4, G + 6, b - a - 8, 24); R(ink, a - 1, G - 1, 2, 31); R(ink, b - 1, G - 1, 2, 31);
        for (let i = 0; i < 4; i++) R("#4a2a14", a + 6 + i * 18, G + 3 + (i % 2) * 5, 6, 1); }
      // canyon walls closing in near the standoff (last panel)
      const cw = sx(A, 1860, .9); if (cw < A.W + 40) { R("#7a4a28", cw + 60, 20, 400, 100); for (let i = 0; i < 8; i++) disc(A, i % 2 ? "#8a5a32" : "#6a3a1f", cw + 70 + i * 40, 30 + (i % 3) * 16, 16); }
    },
    mid(t, S) {
      for (const c of CRATES) { const x = sx(A, c); if (x > -20 && x < A.W + 20) crate(x, t, !S.p.hold); }
      S.sf.sn.forEach((n, i) => { const x = sx(A, n.x); if (x < -60 || x > A.W + 60) return;
        if (SN[i].s === 1) { R(ink, x - 16, G - 8, 34, 8); R(sandD, x - 15, G - 7, 32, 7); }   // little rock perch
        snail(x, SN[i].s, n.melt, t + i, n.raise, n.hurt);
        if (n.hp > 0 && n.seen && SN[i].s > 1) for (let j = 0; j < SN[i].hp; j++) R(j < n.hp ? "#E8271A" : "#5a3a2a", x - 6 + j * 6, G - 76, 4, 3); });
      if (S.sf.done && S.sf.endT < 3) { const k = A.ctx; k.globalAlpha = Math.max(0, 1 - S.sf.endT / 3) * .4; A.R("#ffffff", 0, 0, A.W, A.H); k.globalAlpha = 1; }
    },
    fg(t, S) {
      onHead(A, (x, top) => { R(ink, x - 9, top + 1, 18, 2); R("#e8762a", x - 8, top + 1, 16, 1); R(ink, x - 5, top - 4, 10, 5); R("#e8762a", x - 4, top - 3, 8, 4); R("#3a5ad0", x - 4, top, 8, 1); R("#2a4ab0", x - 2, top, 1, 1); });
      if (!S.p.hold && S.sf.arena && !S.sf.done) prompt(A, sx(A, CRATES[3]), "SALT", t);
      txtFx(A, S);
    }
  };
};

/* =====================================================================
   FOUL: stoppage time, 0-0. A free kick goes way over the bar, into the
   stands, into the belly of a fan. Nine months happen in nine seconds,
   and the newest fan in the stadium settles the score.
   ===================================================================== */
W["foul"] = A => {
  const R = A.R, G = A.G, LEN = 2300, BALL = 860, WALL = [960, 972, 984], KEEP = 1080, PEND = [1240, 1400, 1560], GIANT = 1990;
  const ink = "#14110F", yel = "#D6BE28", yelD = "#AA941E", blue = "#5a9ae0", red = "#E8271A";
  const cut = S => S.fo.cut;
  function stands(t, S) {
    R("#07080c", 0, 0, A.W, A.H);
    A.layer(.1, 120, (x, k) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) disc(A, "#f4f4f0", x + 10 + i * 7, 10 + j * 6, 2);
      const k2 = A.ctx; k2.globalAlpha = .08; disc(A, "#fffff0", x + 20, 14, 22); k2.globalAlpha = 1; });
    const cheer = S.fo.cheer > 0;
    for (let row = 0; row < 7; row++) A.layer(.3 + row * .02, 7, (x, k) => {
      const jump = cheer && A.hash(k, row + 3) > .4 ? Math.round(Math.abs(Math.sin(t * 9 + k)) * 2) : 0, y = 36 + row * 10 + (A.hash(k, row) * 2 | 0) - jump;
      R(row % 2 ? "#15161b" : "#1b1d24", x, y, 6, 10); R(row % 2 ? "#1c1e25" : "#22252e", x + 1, y - 3, 4, 4);
      if (A.hash(k * 3, row + 9) > .88) { const w = Math.floor(t * 4 + k) % 2; R("#888", x + 5, y - 9, 1, 7); R(blue, x + 6, y - 9 + w, 3, 2); } });
    // the fan: a pregnant woman in blue in the front row, in her own little spotlight
    const fx = sx(A, 1170, .32), fy = 92;
    if (fx > -40 && fx < A.W + 40) { const k = A.ctx; k.globalAlpha = .14 + (S.fo.fan > 0 ? .2 : 0); disc(A, "#ffffff", fx + 4, fy + 6, 18); k.globalAlpha = 1;
      R(ink, fx - 1, fy - 1, 11, 18); R("#c8732a", fx, fy, 9, 5); R("#e070c0", fx + 2, fy + 3, 5, 5); R(blue, fx, fy + 8, 10, 8); R("#7ab0f0", fx + 2, fy + 9, 1, 6);
      if (S.fo.fan > 0) { R("#ffffff", fx + 6, fy + 10, 4, 4); R(ink, fx + 7, fy + 11, 1, 1); R(ink, fx + 3, fy + 5, 3, 1); } else { R(ink, fx + 3, fy + 5, 1, 1); R(ink, fx + 5, fy + 5, 1, 1); } }
    R("#3a3352", 0, 110, A.W, 14); R("#564b7a", 0, 110, A.W, 1);
    A.layer(.9, 90, (x, k) => { R(k % 2 ? "#2a2452" : "#1e1a3e", x, 112, 86, 10); A.ctx.font = "bold 6px monospace"; A.ctx.fillStyle = k % 3 ? "#f3d23b" : "#c8c8f0"; A.ctx.fillText(["INSIGHTFUL", "RED FC", "PINK TAXI CO.", "SALT"][k & 3], x + 6, 120); });
    A.layer(1, 24, (x, k) => R(k % 2 ? "#2f8a2b" : "#2a7e27", x, 124, 24, 56));
    R("#e9e9e2", 0, G + 12, A.W, 1);
    // penalty box and goal around the free kick
    const bx = sx(A, 820); if (bx < A.W + 20 && bx > -400) { R("#e9e9e2", bx, 130, 1, G + 12 - 130); R("#e9e9e2", bx, 130, 360, 1); }
    const gx = sx(A, 1110); if (gx > -80 && gx < A.W + 20) { R("#e9e9e2", gx, 86, 2, G - 86); R("#e9e9e2", gx + 60, 86, 2, G - 86); R("#e9e9e2", gx, 86, 62, 2);
      A.ctx.globalAlpha = .35; for (let i = 1; i < 10; i++) R("#e9e9e2", gx + i * 6, 88, 1, G - 88); for (let j = 1; j < 10; j++) R("#e9e9e2", gx + 2, 88 + j * 6, 58, 1); A.ctx.globalAlpha = 1; }
  }
  function baby(x, y, t, sad) {   // screen x,y = centre of the little red baby
    R(ink, x - 5, y - 7, 10, 12); R(red, x - 4, y - 6, 8, 10); R("#ff7a5e", x - 3, y - 5, 2, 2);
    R(ink, x - 2, y - 3, 1, 1); R(ink, x + 1, y - 3, 1, 1); R(sad ? ink : "#ffffff", x - 1, y, 3, 1); R("#f3d23b", x, y - 9, 1, 2); R("#f3d23b", x + 1, y - 10, 1, 1);
    const w = Math.floor(t * 8) % 2; R(ink, x - 7, y - 2 + w, 3, 2); R(ink, x + 4, y - 2 - w, 3, 2);
  }
  function legs(x, t, down) {   // the giant #33 from panel 7: yellow shorts, red legs, white socks
    if (down) return;
    const sway = Math.round(Math.sin(t * 1.5));
    for (const lx of [x - 22, x + 6]) { R(ink, lx - 1, -2, 18, G + 2); R(red, lx, 30, 16, 78); R("#c81a10", lx + 11, 30, 5, 78); R("#f4f4f2", lx, 106, 16, 40); for (let i = 0; i < 4; i++) R("#c8c8c8", lx + 3 + i * 3, 108, 1, 36); R(ink, lx, 106, 16, 1);
      for (let i = 0; i < 9; i++) R(ink, lx + 2 + (i * 5) % 12, 40 + i * 7, 1, 2); R("#d06a2a", lx - 2, G - 4, 20, 5); R(ink, lx - 2, G - 4, 20, 1); }
    R(ink, x - 25 + sway, -2, 54, 34); R(yel, x - 24 + sway, -1, 52, 32); R(yelD, x - 24 + sway, 24, 52, 7); R(ink, x + 2 + sway, 6, 1, 25);
  }
  return {
    outfit: { W: yel, w: yelD },
    
    level: {
      len: LEN, obs: [["ball", 260], ["hiball", 380], ["ball", 470], ["ball", 500], ["hiball", 620], ["ball", 720], ["hiball", 1700], ["ball", 1780]],
      target: "flag", targetAt: 1810, props: [], prop: null,
      npcs: [["waller", WALL[0], -1], ["waller", WALL[1], -1, "Not the face."], ["waller", WALL[2], -1], ["keeper", KEEP, -1, "Go on then."]],
      captions: [[30, "Stoppage time. 0-0."], [300, "Head down, or hit it back (F)."], [780, "Free kick. This is the moment."]]
    },
    obs: {
      fo_baby: { w: 10, h: 12, y: 30, vx: 0, tough: "goo goo!", draw(o, x, y, t) { baby(x + 5, y + 7, t, false); } }
    },
    targets: { flag: { line: "FOUL.", draw(tg, x, t) { R(ink, x, G - 26, 1, 26); const w = Math.floor(t * 4) % 2; R("#f3d23b", x + 1, G - 26 + w, 8, 5); R(red, x + 1, G - 21 + w, 8, 1); }, react(tg, S) { S.card = 2.2; } } },
    reset(S) {
      S.fo = { cut: 0, kicked: false, ball: null, cheer: 0, fan: 0, birth: 0, pend: [], walk: 0, giantHP: 3, down: false, card: 0, slapT: 0, lastSwing: 0, wallGone: false };
      for (const [i, ax] of PEND.entries()) S.fo.pend.push(A.spawn("fo_baby", ax, { ax, ph: i * 1.3, off: true }));
    },
    lock(S) { return S.fo.cut > 0; },
    wall(S) {
      const f = S.fo; if (!f.kicked) return BALL + 6;
      if (!f.wallGone) return WALL[0] - 14;
      if (!f.down) return GIANT - 34;
      return 1e9;
    },
    cam(S) {
      const f = S.fo, p = S.p;
      if (f.cut > 0 && f.ball) return lerp(BALL - 120, 1000, ease((4.6 - f.cut) / 1.6));
      if (f.slapT > 0) return GIANT - 180;
      return p.x - 120;
    },
    camSpeed: 4,
    onSwing(reach, S, p) {
      const f = S.fo; if (f.lastSwing === p.swing) return;
      if (!f.kicked && near(p, BALL - 8, 16)) { f.lastSwing = p.swing; f.kicked = true; f.cut = 4.6; f.ball = { x: BALL, y: 2, vx: 150, vy: 190 }; A.redSays("Bend it...", 1.2); return; }
      if (f.wallGone && !f.down && Math.abs(p.x - (GIANT - 30)) < 18) { f.lastSwing = p.swing; f.giantHP--; f.slapT = .5;
        S.fx.push({ kind: "pow", x: GIANT - 20, y: 40, t: 0, life: .3 }); A.say(["SLAP.", "SLAP!", "SLAAAP!!"][2 - f.giantHP], GIANT - 20, 70, .8);
        if (f.giantHP <= 0) { f.down = true; f.card = 3; S.card = 3; A.say("AAAH MY KNEE!", GIANT, 46, 2.2); setTimeout(() => A.showCaption("Foul."), 900); } }
    },
    update(dt, S, p) {
      const f = S.fo; if (f.cheer > 0) f.cheer -= dt; if (f.slapT > 0) f.slapT -= dt;
      // the kick: ball soars over the wall and the keeper, into the crowd
      if (f.cut > 0) {
        f.cut -= dt; const b = f.ball;
        if (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 70 * dt;
          if (b.x > KEEP - 10 && !b.keeper) { b.keeper = true; A.say("Got it-", KEEP, 50, .8); }
          if (b.y > 140 && !b.gone) { b.gone = true; f.cheer = 2; crowdText(A, S, "OOOOH", 1090, 70); f.fan = 1; } }
        if (f.cut < 1.6 && !f.birth) { f.birth = 1; A.showTitle("9 SECONDS LATER"); }
        if (f.cut <= 0) { f.cut = 0; f.ball = null; f.wallGone = true; A.showCaption("...it's a boy. On a cord. Swinging."); S.npcs = S.npcs.filter(n => n.kind !== "waller"); f.pend.forEach(o => o.off = false); }
        return;
      }
      // swinging babies on umbilical cords
      if (f.birth) for (const o of f.pend) { const a = Math.sin(S.t * 1.7 + o.ph) * 1.05, L = 150; o.x = o.ax + Math.sin(a) * L * .55 - 5; o.y = Math.max(2, 124 - Math.cos(a) * L * .78); }
      if (!f.down && f.wallGone && p.x > GIANT - 130 && !f.toldGiant) { f.toldGiant = true; A.showCaption(T(A, "He won't move. Tap HIT on his leg.", "He won't move. Slap his leg (F).")); }
      if (f.down && !f.sat) { f.sat = true; }
    },
    bg(t, S) { stands(t, S); },
    mid(t, S) {
      const f = S.fo;
      // cords from the dark stands down to each baby
      if (f.birth && !f.cut) for (const o of f.pend) { const ax = sx(A, o.ax), bx = Math.round(o.x - S.camX + 5), by = Math.round(G - o.y - 12);
        if (bx < -30 || bx > A.W + 30) continue; const k = A.ctx; k.strokeStyle = "#e070c0"; k.lineWidth = 2; k.beginPath(); k.moveTo(ax, 30); k.quadraticCurveTo((ax + bx) / 2 + 6, (30 + by) / 2 + 10, bx, by); k.stroke(); }
      // ball on the spot before the kick
      if (!f.kicked) { const x = sx(A, BALL); A.drawBall(x - 3, G - 7, 0); if (near(S.p, BALL - 8, 40)) prompt(A, x, T(A, "HIT", "F"), t); }
      if (f.ball && !f.ball.gone) { const x = Math.round(f.ball.x - S.camX), y = Math.round(G - f.ball.y - 7); A.drawBall(x, y, t); }
      // the giant
      const gx = sx(A, GIANT); if (gx > -80 && gx < A.W + 80) {
        if (!f.down) { legs(gx, t, false); if (f.slapT > 0) { R("#ff9a8a", gx - 18, 92, 6, 8); R("#ff9a8a", gx - 16, 88, 2, 4); } if (f.wallGone && near(S.p, GIANT - 30, 40)) prompt(A, gx - 30, T(A, "HIT", "F"), t); }
        else { // panel 9: down on the grass holding his knee
          R(ink, gx - 30, G - 14, 56, 14); R(yel, gx - 29, G - 13, 26, 12); R(red, gx - 3, G - 12, 26, 6); R("#f4f4f2", gx + 10, G - 12, 14, 6); R("#d06a2a", gx + 22, G - 13, 6, 7);
          R(ink, gx - 36, G - 28, 12, 15); R(red, gx - 35, G - 27, 10, 13); R(ink, gx - 34, G - 24, 2, 1); R(ink, gx - 30, G - 24, 2, 1); R(ink, gx - 33, G - 20, 4, 2); R("#9fd8ff", gx - 35, G - 22, 1, 3); R("#9fd8ff", gx - 27, G - 22, 1, 3); }
      }
      if (f.cut > 0 && f.cut < 1.6) { flash(A, Math.min(1, (1.6 - f.cut) * 2) * .9, "#000000"); }
    },
    fg(t, S) {
      onHead(A, (x, top) => { R(ink, x - 4, top + 14, 8, 6); A.ctx.font = "bold 5px monospace"; A.ctx.fillStyle = yel; A.ctx.fillText("33", x - 3, top + 19); });
      if (S.fo.cheer > 0) txtFx(A, S); else txtFx(A, S);
    }
  };
};

/* =====================================================================
   WAYMO PREGO: a late night, a pink self-driving taxi with eyelashes,
   a rocking back seat. Nine months later Red is leading the protest, and
   then someone small and pink-headed comes running up to him.
   ===================================================================== */
W["waymo-prego"] = A => {
  const R = A.R, G = A.G, LEN = 2400, STAND = 600, TAXI_STOP = 690, PODIUM = 1700, KID_FROM = 2240;
  const ink = "#14110F", pk = "#E3A9E0", pkD = "#B880B5", pkL = "#F3CFF0", red = "#E8271A";
  function taxi(x, y, t, mood, rock) {   // big lashed taxi, 2x, faces left
    const k = A.ctx; k.save(); k.translate(x, y + Math.round(rock)); k.scale(2, 2);
    A.drawTaxi(0, 0, mood, t);
    R(ink, 1, 5, 1, 2); R(ink, 3, 4, 1, 2); R(ink, 5, 5, 1, 2);   // lashes
    k.restore();
  }
  function kid(x, t, moving) {   // panel 10: red kid with a pink taxi-dome head
    const f = moving ? Math.floor(t * 8) % 2 : 0;
    R(ink, x - 5, G - 28, 11, 10); R(pk, x - 4, G - 27, 9, 8); R(pkL, x - 2, G - 26, 2, 4); R(ink, x - 5, G - 22, 11, 2);
    R(ink, x - 5, G - 19, 11, 12); R(red, x - 4, G - 18, 9, 10); R(ink, x - 2, G - 16, 1, 2); R(ink, x + 1, G - 16, 1, 2); R("#9fd8ff", x - 2, G - 14, 1, 2); R(ink, x - 1, G - 12, 3, 1);
    R(pk, x - 6, G - 10, 13, 4); R(ink, x - 6, G - 10, 13, 1);
    R(red, x - 3 + f, G - 6, 2, 6); R(red, x + 1 - f, G - 6, 2, 6);
  }
  function city(t, S) {
    [["#202024", 0], ["#29292d", 30], ["#323236", 60], ["#3b3b40", 90]].forEach(([c, y]) => R(c, 0, y, A.W, y === 90 ? 90 : 40));
    A.layer(.2, 34, (x, k) => { const h = 40 + A.hash(k, 1) * 55, w = 22 + A.hash(k, 2) * 12; R("#18181b", x, G - 22 - h, w, h + 22);
      for (let j = 0; j < 8; j++) if (A.hash(k * 7 + j, 3) > .6) R(A.hash(k, j) > .85 ? "#f3cfa0" : "#7c7c84", x + 4 + (j % 2) * 9, G - 18 - h + 6 + Math.floor(j / 2) * 10, 2, 3); });
    // the protest: once the nine months are up, the skyline fills with NO PINK signs
    if (S.wp.later) { const k = A.ctx;
      const big = sx(A, 720, .35); if (big > -120 && big < A.W + 40) { R("#d8d8d4", big, 14, 110, 70); k.strokeStyle = red; k.lineWidth = 7; k.beginPath(); k.arc(big + 55, 49, 28, 0, 7); k.stroke();
        R(pk, big + 36, 42, 38, 12); R(pk, big + 44, 36, 20, 8); R(ink, big + 50, 34, 8, 2); k.beginPath(); k.moveTo(big + 36, 30); k.lineTo(big + 74, 68); k.stroke(); }
    }
    // street lights
    A.layer(.55, 120, (x, k) => { R("#141417", x + 20, 60, 2, G - 60); R("#141417", x + 20, 60, 12, 2); k = A.ctx; k.globalAlpha = .1; disc(A, "#ffe8b0", x + 31, 66, 20); k.globalAlpha = 1; R("#ffe8b0", x + 28, 62, 6, 2); });
    // crowd silhouettes after the time skip
    if (S.wp.later) A.layer(.75, 7, (x, k) => { const b = S.wp.cheer > 0 ? Math.round(Math.abs(Math.sin(t * 8 + k)) * 2) : Math.floor(t * 2 + k) % 2, y = G - 18 - (A.hash(k, 7) * 4 | 0) - b;
      R("#101013", x, y, 6, 18); R("#16161a", x + 1, y - 4, 4, 4);
      if (A.hash(k, 8) > .82) { R("#3a2a1c", x + 3, y - 14, 1, 10); R("#e6e6e2", x - 2, y - 20, 11, 7); R(red, x + 1, y - 19, 5, 5); R("#e6e6e2", x + 2, y - 18, 3, 3); R(pk, x + 2, y - 17, 3, 1); } });
    R("#7a7a80", 0, G, A.W, 1); R("#646469", 0, G + 1, A.W, 7); R("#2a2a2e", 0, G + 8, A.W, 2); R("#333338", 0, G + 10, A.W, 20);
    A.layer(1, 28, x => R("#77777d", x, G + 19, 14, 1));
  }
  return {
    outfit: { W: "#f4f4f2", w: "#c8c2b8" },
    sprites: { brief: { rows: ["..KK..", "UUUUUU", "UNNNNU", "UNNNNU", "UUUUUU"] } },
    level: {
      len: LEN, obs: [["case", 300], ["wp_car", 420], ["case", 520], ["taxi", 1050], ["sign", 1160], ["taxi", 1300], ["rock", 1380], ["taxi", 1480], ["sign", 1560]],
      target: "hydrant", targetAt: 210, props: [], prop: null, npcs: [],
      captions: [[30, "Late meeting. No cabs anywhere."], [460, "There. A ride."]]
    },
    obs: {
      wp_car: { w: 40, h: 16, y: 0, vx: -85, tough: "BEEP!", draw(o, x, y, t) { A.drawCar(x, y, "#5a5a62", t); } }
    },
    targets: { hydrant: { line: "Relief.", draw(tg, x, t) { R(ink, x - 4, G - 13, 9, 13); R("#c83a2a", x - 3, G - 12, 7, 12); R(ink, x - 6, G - 9, 13, 3); R("#c83a2a", x - 5, G - 8, 11, 1); R("#e86a5a", x - 2, G - 11, 1, 9); } } },
    reset(S) { S.wp = { cut: 0, phase: 0, taxiX: LEN + 200, rock: 0, later: false, spoke: false, cheer: 0, kidX: KID_FROM, kidOn: false, hug: false, lastSwing: 0, gray: false }; },
    lock(S) { return S.wp.cut > 0; },
    hideRed(S) { return S.wp.phase === 2 || S.wp.phase === 3; },
    wall(S) { const w = S.wp; if (!w.later) return w.phase ? 1e9 : STAND + 40; if (!w.spoke) return PODIUM + 8; if (!w.hug) return w.kidX - 14; return 1e9; },
    cam(S) { const w = S.wp; if (w.phase >= 1 && w.phase <= 3) return TAXI_STOP - 150; return S.p.x - 120; },
    camSpeed: 5,
    onSwing(reach, S, p) {
      const w = S.wp; if (w.lastSwing === p.swing) return;
      if (!w.later && w.phase === 0 && near(p, STAND, 26)) { w.lastSwing = p.swing; w.phase = 1; w.cut = 99; w.taxiX = TAXI_STOP + 240; A.redSays("TAXI!", 1.2); return; }
      if (w.later && !w.spoke && near(p, PODIUM, 18)) { w.lastSwing = p.swing; w.spoke = true; w.cheer = 3; A.redSays("BAN. THE. PINK. TAXI!", 2.4); confetti(A, S, 14); setTimeout(() => A.showCaption("The crowd goes wild. Something small pushes through it."), 1800); w.kidOn = true; return; }
      if (w.kidOn && !w.hug && Math.abs(p.x - w.kidX) < 22) { w.lastSwing = p.swing; w.hug = true; hearts(S, w.kidX - 6, 20, 8); A.say("Dad?", w.kidX, 34, 2); setTimeout(() => A.redSays("...hi, son.", 2.4), 1100); }
    },
    update(dt, S, p) {
      const w = S.wp; if (w.cheer > 0) w.cheer -= dt;
      if (w.phase === 1) {   // taxi pulls up, winks, Red walks to the door
        w.taxiX = Math.max(TAXI_STOP, w.taxiX - 160 * dt);
        if (w.taxiX === TAXI_STOP) { if (!w.wink) { w.wink = 1; A.say("hop in, cutie", TAXI_STOP + 10, 44, 1.6); }
          w.wink += dt; if (w.wink > 1.4) { p.x = Math.min(TAXI_STOP + 20, p.x + 60 * dt); p.face = 1; p.dist += 60 * dt; if (p.x >= TAXI_STOP + 18) { w.phase = 2; w.ride = 0; } } }
      } else if (w.phase === 2) {   // the back seat
        w.ride += dt; w.rock = Math.sin(w.ride * 14) * Math.min(2, w.ride * 1.4);
        if (w.ride > .6 && !w.sq) { w.sq = 1; crowdText(A, S, "squeak", TAXI_STOP + 30, 40); }
        if (w.ride > 1.5 && w.sq === 1) { w.sq = 2; crowdText(A, S, "squeak squeak", TAXI_STOP + 30, 46); }
        if (w.ride > 2.6) { w.phase = 3; w.black = 0; A.showTitle("9 MONTHS LATER"); }
      } else if (w.phase === 3) {
        w.black += dt; if (w.black > 1.9) { w.phase = 4; w.cut = 0; w.later = true; w.gray = true; p.x = 840; S.camX = 720; w.taxiX = 9999; A.showCaption("Never again. Never. Again."); }
      }
      if (w.kidOn && !w.hug) { w.kidX = Math.max(p.x + 20, w.kidX - 70 * dt); if (!w.kidSaid && w.kidX - S.camX < A.W - 30) { w.kidSaid = true; A.say("DADDY!", w.kidX, 34, 1.6); A.showCaption(T(A, "Your kid. Tap HIT to hug him.", "Your kid. Press F to hug him.")); } }
    },
    bg(t, S) { city(t, S); },
    mid(t, S) {
      const w = S.wp;
      // taxi stand sign
      const s = sx(A, STAND); if (s > -20 && s < A.W + 20 && !w.later) { R("#3a3a40", s, G - 40, 2, 40); R(ink, s - 10, G - 52, 22, 12); R("#f3d23b", s - 9, G - 51, 20, 10); A.ctx.font = "bold 5px monospace"; A.ctx.fillStyle = ink; A.ctx.textAlign = "center"; A.ctx.fillText("TAXI", s + 1, G - 44); A.ctx.textAlign = "left";
        if (w.phase === 0 && near(S.p, STAND, 50)) prompt(A, s, T(A, "HIT", "F"), t); }
      if (w.phase >= 1 && w.phase <= 2) { const x = Math.round(w.taxiX - S.camX) - 40; taxi(x, G - 32, t, w.phase === 2 ? "sleep" : (w.wink && Math.floor(w.wink * 3) % 2 ? "sleep" : "awake"), w.rock);
        if (w.phase === 2) { // handprints on the fogged back window (panel 4)
          const k = A.ctx; k.globalAlpha = Math.min(1, w.ride / 1.2); R("#cfc4b8", x + 44, G - 30 + Math.round(w.rock), 4, 5); R("#cfc4b8", x + 52, G - 29 + Math.round(w.rock), 4, 5); R("#cfc4b8", x + 48, G - 27 + Math.round(w.rock), 3, 4); k.globalAlpha = 1; } }
      if (w.phase === 3) flash(A, Math.min(1, w.black * 3), "#000000");
      // podium
      if (w.later) { const x = sx(A, PODIUM + 6); if (x > -30 && x < A.W + 30) { R(ink, x - 1, G - 21, 16, 21); R("#6a3a1f", x, G - 20, 14, 20); R("#8a5a32", x, G - 20, 14, 2); R("#2a2a2a", x + 6, G - 26, 1, 6); R(ink, x + 4, G - 28, 4, 3);
          if (!w.spoke && near(S.p, PODIUM, 40)) prompt(A, x + 6, T(A, "HIT", "F"), t); } }
      if (w.kidOn) { const x = Math.round(w.kidX - S.camX); kid(x, t, !w.hug && w.kidX > S.p.x + 21); if (!w.hug && Math.abs(S.p.x - w.kidX) < 40) prompt(A, x, T(A, "HUG", "F"), t); }
    },
    fg(t, S) {
      const w = S.wp;
      if (!w.later) { const r = A.red; if (!r.back && w.phase === 0) { const x = r.x + (r.face > 0 ? -9 : 4), y = r.top + 20; R(ink, x, y, 7, 6); R("#7a4522", x + 1, y + 1, 5, 4); R(ink, x + 2, y - 1, 3, 1); } }
      if (w.gray) onHead(A, (x, top, face) => { R("#b8b8b8", x - 7, top + 3, 3, 3); R("#b8b8b8", x + 3, top + 3, 3, 3); R("#d8d8d8", x - 6, top + 3, 1, 1); R(ink, x - 2 + face, top + 12, 5, 1); });
      if (w.hug) heartFx(A, S);
      txtFx(A, S);
    }
  };
};
})();
