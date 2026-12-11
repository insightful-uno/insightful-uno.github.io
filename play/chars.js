/* Walk with Red · hi-res characters.
   Vector-drawn people and creatures with ink outlines, in the spirit of the comics.
   All sizes are in game pixels (the canvas renders at 3x, so curves and outlines stay crisp).
   window.RED_CHARS(getCtx) -> { person, creature, foe, FOES, LEVEL_FOES } */
window.RED_CHARS = function (getCtx) {
  const INK = "#14110F", LW = .85;
  const k = () => getCtx();

  /* ---------- colour + primitive helpers ---------- */
  function shade(c, a) {
    if (typeof c !== "string" || !/^#[0-9a-f]{6}$/i.test(c)) return c; const n = parseInt(c.slice(1), 16), t = a > 0 ? 255 : 0, m = Math.abs(a);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (t - v) * m).toString(16).padStart(2, "0")).join("");
  }
  function line(c, w, pts, cap = "round") { const x = k(); x.lineCap = cap; x.lineJoin = "round"; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]);
    x.strokeStyle = INK; x.lineWidth = w + LW * 2; x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }
  function thin(c, w, pts) { const x = k(); x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.strokeStyle = c; x.lineWidth = w; x.stroke(); }
  function ell(c, cx, cy, rx, ry, rot = 0, out = true) { const x = k(); if (out) { x.fillStyle = INK; x.beginPath(); x.ellipse(cx, cy, rx + LW, ry + LW, rot, 0, 7); x.fill(); } x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); }
  function dot(c, cx, cy, r) { const x = k(); x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  function shape(c, fn, out = true) { const x = k(); x.lineJoin = "round"; x.beginPath(); fn(x); x.closePath(); if (out) { x.strokeStyle = INK; x.lineWidth = LW * 2; x.stroke(); } x.fillStyle = c; x.fill(); }
  function rr(x, X, Y, w, h, r) { x.moveTo(X + r, Y); x.lineTo(X + w - r, Y); x.quadraticCurveTo(X + w, Y, X + w, Y + r); x.lineTo(X + w, Y + h - r); x.quadraticCurveTo(X + w, Y + h, X + w - r, Y + h); x.lineTo(X + r, Y + h); x.quadraticCurveTo(X, Y + h, X, Y + h - r); x.lineTo(X, Y + r); x.quadraticCurveTo(X, Y, X + r, Y); }
  function eye(cx, cy, r, look, opts = {}) {   // white eye, pupil leaning toward `look` (-1..1, +1 = forward)
    if (opts.closed) { thin(INK, .7, [cx - r, cy, cx + r, cy]); return; }
    ell("#ffffff", cx, cy, r * .85, r, 0, true); dot(opts.pupil || INK, cx + look * r * .35, cy + (opts.down ? r * .25 : 0), r * .5); dot("#ffffff", cx + look * r * .35 + r * .18, cy - r * .2, r * .15);
    if (opts.angry) thin(INK, .8, [cx - r * 1.1, cy - r * 1.45, cx + r * 1.1, cy - r * .85]);
  }
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* ---------- people ---------- */
  const RED = { skin: "#E8271A", briefs: "#F7F4EE", hair: "red" };
  // style: skin, skinD, hair (red|short|long|bald|none), hairC, shirt, pants, suit, briefs, dress, belly, beard, hat (horns|helmet|beanie|hood|cap|bowl), collar,
  //        tattoo, fur, goo, tail (mermaid), angry, nose (big|small), shoes, sign, cat
  // pose: ph (walk phase), mv, air, duck, atk (0..1), back, low, blink, carry, look
  function person(x0, g, face, s, st, pose) {
    const x = k(); st = st || RED; pose = pose || {};
    const skin = st.skin || RED.skin, skinD = st.skinD || shade(skin, -.28), legC = st.pants || st.suit || skin, armC = st.suit || st.sleeves || skin,
      torsoC = st.suit || st.shirt || skin, isRed = st.hair === "red" || (!st.hair && skin === RED.skin), nose = st.nose || (isRed ? "big" : "small");
    x.save(); x.translate(x0, g); x.scale(face * s, s);
    const a = pose.mv ? Math.sin(pose.ph || 0) : 0, bob = pose.mv ? -Math.abs(Math.cos(pose.ph || 0)) * .7 : 0;
    let hipY = -11 + bob, tilt = 0;
    if (pose.duck) { hipY = -4.6; tilt = 1.12; }
    // legs (two segments each): angles from straight down, + = forward
    const legs = pose.duck ? [[1.35, -.55], [.85, -.95]] : pose.air ? [[1.05, -.15], [-.35, -1.05]] : pose.back ? [[0, 0], [0, 0]] : [[a * .55, a * .55 - Math.max(0, -a) * .7], [-a * .55, -a * .55 - Math.max(0, a) * .7]];
    const leg = (hx, [ta, sa], c, front) => {
      if (st.tail) return; const kx = hx + Math.sin(ta) * 5.2, ky = hipY + Math.cos(ta) * 5.2, fx = kx + Math.sin(sa) * 5.7, fy = Math.min(0, ky + Math.cos(sa) * 5.7);
      line(c, 2.7, [hx, hipY, kx, ky, fx, fy]);
      if (st.pants && !st.suit) line(skinD, 1.6, [fx, fy - 1.2, fx, fy - .2]);
      ell(st.shoes || (st.pants ? "#2b2b2b" : skin), fx + 1.1, fy - .5, 2.1, 1.05, 0, true);
      if (st.fur) for (let i = 0; i < 5; i++) dot(INK, hx + (kx - hx) * i / 5 + (rnd(i + hx) - .5), hipY + (ky - hipY) * i / 5, .25);
    };
    leg(-1.2, legs[1], shade(legC, -.15), false); leg(1.2, legs[0], legC, true);
    if (st.tail) {   // mermaid tail in place of legs
      shape(st.pants || "#6a9a5a", c => { c.moveTo(-3.4, hipY - 1); c.quadraticCurveTo(-3.6, -4, -1, -1.5); c.lineTo(-4.5, .2); c.lineTo(3.5, .2); c.lineTo(1.6, -1.6); c.quadraticCurveTo(3.8, -5, 3.4, hipY - 1); });
      for (let i = 0; i < 4; i++) thin(shade(st.pants || "#6a9a5a", -.25), .5, [-2.5, hipY + 1 + i * 2.2, 2.5, hipY + 1.6 + i * 2.2]);
    }
    if (st.dress) shape(st.shirt || "#9fd0ee", c => { c.moveTo(-3.2, hipY - 2.5); c.lineTo(-5.2, -4.2); c.quadraticCurveTo(0, -3, 5.4, -4.2); c.lineTo(3.2, hipY - 2.5); });
    // upper body rotates about the hips (ducking leans forward)
    x.save(); x.translate(0, hipY); x.rotate(tilt);
    const arm = (sx, up, fo, c) => { const ex = sx + Math.sin(up) * 4.6, ey = -9.6 + Math.cos(up) * 4.6, hx = ex + Math.sin(fo) * 4.4, hy = ey + Math.cos(fo) * 4.4;
      line(c, 2.3, [sx, -9.6, ex, ey, hx, hy]); ell(skin, hx, hy, 1.25, 1.25, 0, true); return [hx, hy]; };
    let armF, armB;
    if (pose.back) { armB = [-3.3, .15, .1]; armF = [3.3, -.15, -.1]; }
    else if (pose.atk) { armB = [-.6, -.5, -.2]; armF = [.6, 1.5 + .05 * pose.atk, 1.58]; }
    else if (pose.carry) { armB = [-.6, -a * .4, -a * .4 + .3]; armF = [.6, .95, 1.75]; }
    else if (pose.air) { armB = [-.6, -.9, -.4]; armF = [.6, 1.1, .4]; }
    else { armB = [-.6, a * .6, a * .6 + .45]; armF = [.6, -a * .6, -a * .6 + .45]; }
    if (!pose.back) arm(armB[0], armB[1], armB[2], shade(armC, -.18));
    // torso
    shape(torsoC, c => rr(c, -3.3, -11.2, 6.6, 10.6, 2.6));
    if (!st.suit && !st.shirt) { x.save(); x.beginPath(); rr(x, -3.3, -11.2, 6.6, 10.6, 2.6); x.clip(); x.fillStyle = shade(skin, -.22); x.fillRect(-3.3, -11.2, 1.6, 11); x.fillStyle = shade(skin, .18); x.fillRect(.4, -10.6, 1.8, 3.5); x.restore(); }
    if (st.belly) ell(torsoC, 2.4, -4.4, 3.2, 3.6);
    if (st.shirt && !st.dress) thin(shade(st.shirt, -.25), .6, [-3, -1.4, 3, -1.4]);
    if (st.tattoo) for (let i = 0; i < 6; i++) thin(st.tattoo, .45, [-2 + rnd(i) * 4, -9 + i * 1.4, -1 + rnd(i + 9) * 4, -8.2 + i * 1.4]);
    if (st.goo) for (let i = 0; i < 5; i++) { const gx = -2.6 + rnd(i + 3) * 5, gy = -10 + rnd(i + 7) * 7; ell("#f4f4f2", gx, gy, .9, 1.4, 0, false); thin("#f4f4f2", .8, [gx, gy, gx, gy + 1.6 + rnd(i) * 1.6]); }
    if (st.fur) for (let i = 0; i < 26; i++) dot(INK, -3 + rnd(i) * 6, -10.8 + rnd(i + 40) * 10, .28);
    // briefs / pants top
    if (st.briefs && !st.pants && !st.suit && !st.dress) { shape(st.briefs, c => rr(c, -3.5, -2.2, 7, 4.4, 1.5)); thin(st.briefsD || shade(st.briefs, -.25), .55, [-3.2, -1.6, 3.2, -1.6]);
      if (pose.low) { thin(INK, .5, [0, -.2, 0, 2]); } }
    else if (st.pants || st.suit) shape(legC, c => rr(c, -3.5, -2, 7, 3.8, 1.3));
    if (st.collar) { x.fillStyle = st.collar; x.fillRect(.6, -11.6, 1.8, 1.2); }
    // head
    const hx = .9, hy = -16.4, hr = isRed ? 5.4 : 4.8;
    line(skin, 2.4, [.3, -10.6, .6, -12.4]);
    head(hx, hy, hr, st, pose, skin, nose, isRed);
    if (!pose.back) { const hf = arm(armF[0], armF[1], armF[2], armC); person.handDev = x.getTransform().transformPoint(new DOMPoint(hf[0], hf[1])); } else person.handDev = null;
    x.restore(); x.restore();
  }
  person.hand = [0, 0];
  function head(hx, hy, hr, st, pose, skin, nose, isRed) {
    const x = k(), hc = st.hairC || INK, hat = st.hat;
    if (st.hair === "long" && !pose.back) shape(hc, c => { c.moveTo(hx - hr * .2, hy - hr); c.quadraticCurveTo(hx - hr * 1.7, hy - hr * .2, hx - hr * 1.2, hy + hr * 1.6); c.lineTo(hx - hr * .2, hy + hr * 1.2); c.closePath(); });
    if (st.cat) { shape(skin, c => { c.moveTo(hx - hr * .7, hy - hr * .6); c.lineTo(hx - hr * .5, hy - hr * 1.6); c.lineTo(hx, hy - hr * .9); }); shape(skin, c => { c.moveTo(hx + hr * .2, hy - hr * .9); c.lineTo(hx + hr * .6, hy - hr * 1.7); c.lineTo(hx + hr * .8, hy - hr * .5); }); }
    ell(skin, hx, hy, hr, hr * .98);
    x.save(); x.beginPath(); x.ellipse(hx, hy, hr, hr * .98, 0, 0, 7); x.clip(); x.fillStyle = shade(skin, -.2); x.beginPath(); x.ellipse(hx - hr * .9, hy + hr * .5, hr * .9, hr * 1.1, 0, 0, 7); x.fill();
    x.fillStyle = shade(skin, .2); x.beginPath(); x.ellipse(hx + hr * .25, hy - hr * .55, hr * .45, hr * .22, -.3, 0, 7); x.fill(); x.restore();
    if (st.fur) for (let i = 0; i < 22; i++) dot(INK, hx - hr + rnd(i + 5) * hr * 2, hy - hr * .4 + rnd(i + 70) * hr * 1.3, .26);
    if (pose.back) {   // seen from behind: all hair, two ears
      ell(skin, hx - hr, hy + .5, 1.1, 1.6); ell(skin, hx + hr, hy + .5, 1.1, 1.6);
      if (st.hair !== "bald") shape(hc, c => { c.ellipse(hx, hy - hr * .15, hr * 1.02, hr * .9, 0, 0, 7); });
      return;
    }
    // ear
    ell(skin, hx - hr * .25, hy + .4, 1.1, 1.55); thin(shade(skin, -.35), .45, [hx - hr * .25, hy - .3, hx - hr * .25 + .3, hy + 1]);
    // hair
    if (isRed && st.hair !== "bald") {   // Red's black curls, heavy at the back
      [[-.55, -.6, .62], [-.05, -.92, .6], [.5, -.78, .45], [-.85, -.05, .5], [-.7, .45, .35]].forEach(([dx, dy, r]) => ell(hc, hx + dx * hr, hy + dy * hr, r * hr, r * hr * .95));
      for (let i = 0; i < 7; i++) thin("#4a4440", .35, [hx + (-.9 + i * .22) * hr, hy - hr * (.6 + rnd(i) * .3), hx + (-.85 + i * .22) * hr, hy - hr * (.45 + rnd(i) * .3)]);
    } else if (st.hair === "short") shape(hc, c => { c.ellipse(hx - hr * .15, hy - hr * .35, hr * .95, hr * .7, -.2, Math.PI * .95, Math.PI * 2.08); });
    else if (st.hair === "long") shape(hc, c => { c.ellipse(hx - hr * .1, hy - hr * .3, hr * 1.02, hr * .78, -.15, Math.PI * .9, Math.PI * 2.1); });
    else if (!st.hair && !hat && !isRed) shape(hc, c => { c.ellipse(hx - hr * .15, hy - hr * .35, hr * .95, hr * .7, -.2, Math.PI * .95, Math.PI * 2.08); });
    // hats
    if (hat === "horns") { shape("#f4f4f2", c => { c.moveTo(hx - hr * .5, hy - hr * .8); c.quadraticCurveTo(hx - hr * .9, hy - hr * 1.7, hx - hr * .2, hy - hr * 1.9); c.lineTo(hx - hr * .1, hy - hr * .9); });
      shape("#f4f4f2", c => { c.moveTo(hx + hr * .3, hy - hr * .9); c.quadraticCurveTo(hx + hr * .5, hy - hr * 1.8, hx + hr * 1.1, hy - hr * 1.8); c.lineTo(hx + hr * .8, hy - hr * .7); }); }
    if (hat === "helmet") { shape(st.hatC || "#1f2a6a", c => { c.ellipse(hx, hy - hr * .2, hr * 1.12, hr * 1.02, 0, Math.PI, Math.PI * 2); }); x.fillStyle = "rgba(160,200,255,.45)"; x.fillRect(hx + hr * .1, hy - hr * .25, hr * .95, hr * .6); }
    if (hat === "beanie") { shape(st.hatC || "#3460BE", c => { c.ellipse(hx, hy - hr * .35, hr * 1.02, hr * .85, 0, Math.PI, Math.PI * 2); }); ell(shade(st.hatC || "#3460BE", .25), hx, hy - hr * 1.25, hr * .22, hr * .22); }
    if (hat === "hood") shape(st.hatC || "#f4f4f2", c => { c.ellipse(hx - hr * .1, hy, hr * 1.2, hr * 1.15, 0, Math.PI * .55, Math.PI * 2.02); c.lineTo(hx + hr * .55, hy - hr * .5); c.quadraticCurveTo(hx + hr * .05, hy, hx + hr * .45, hy + hr * .9); });
    if (hat === "cap") { shape(st.hatC || "#1f2a6a", c => { c.ellipse(hx, hy - hr * .35, hr * 1.02, hr * .8, 0, Math.PI, Math.PI * 2); }); shape(st.hatC || "#1f2a6a", c => rr(c, hx, hy - hr * .5, hr * 1.4, hr * .3, .3)); dot("#f3d23b", hx - hr * .1, hy - hr * .75, hr * .16); }
    // face
    const look = pose.look == null ? .4 : pose.look, ex = hx + hr * (isRed ? .5 : .45), ey = hy - hr * .18;
    eye(ex, ey, isRed ? 1.55 : 1.25, look, { closed: pose.blink, angry: st.angry });
    if (nose === "big") { ell(skin, hx + hr * 1.05, hy + hr * .12, 1.7, 1.3); x.fillStyle = shade(skin, .25); x.beginPath(); x.ellipse(hx + hr * 1.1, hy - hr * .05, .6, .35, 0, 0, 7); x.fill(); }
    else thin(shade(skin, -.35), .6, [hx + hr * .95, hy - hr * .05, hx + hr * 1.1, hy + hr * .25, hx + hr * .85, hy + hr * .3]);
    if (st.beard) shape(st.hairC || "#3a2a1c", c => { c.ellipse(hx + hr * .25, hy + hr * .55, hr * .8, hr * .5, 0, 0, Math.PI); });
    if (st.angry) thin(INK, .6, [hx + hr * .35, hy + hr * .62, hx + hr * .55, hy + hr * .5, hx + hr * .8, hy + hr * .62]);
    else thin(shade(skin, -.45), .55, [hx + hr * .45, hy + hr * .55, hx + hr * .78, hy + hr * .5]);
  }

  /* ---------- creatures used as NPC bodies ---------- */
  function creature(body, x0, g, face, s, c, acc, t, look) {
    const x = k(); x.save(); x.translate(x0, g); x.scale(face * s, s); c = c || "#c8a0e0"; acc = acc || shade(c, -.25);
    if (body === "ghost") { const b = Math.sin(t * 2) * 1.2; shape(c, p => { p.moveTo(-6, -2 + b); p.quadraticCurveTo(-7, -24 + b, 0, -25 + b); p.quadraticCurveTo(7, -24 + b, 6, -2 + b); for (let i = 0; i < 4; i++) p.quadraticCurveTo(4.5 - i * 3, 1 + b + (i % 2) * -2, 3 - i * 3, -1.5 + b); });
      eye(1.2, -17 + b, 1.6, look); eye(4.4, -17 + b, 1.4, look); ell(INK, 3, -12 + b, 1.2, 1.6, 0, false); }
    else if (body === "robot") { shape(c, p => rr(p, -5, -20, 10, 12, 1.5)); shape(acc, p => rr(p, -4, -8, 8, 7, 1)); line("#888", 1.4, [-2, -1, -2, 0]); line("#888", 1.4, [2, -1, 2, 0]);
      shape(c, p => rr(p, -4, -28, 8, 7, 1.5)); x.fillStyle = "#5ac8f0"; x.fillRect(-2.5, -26, 5.5, 2.2); dot("#ff3a1a", 1 + look, -25, .7); thin(INK, .5, [0, -28, 0, -31]); dot("#ff3a1a", 0, -31.4, .8); }
    else if (body === "cat") { ell(c, -1, -6, 7, 5.2); ell(c, 5, -12, 4.2, 4); shape(c, p => { p.moveTo(2.4, -14.5); p.lineTo(2.8, -18.5); p.lineTo(4.6, -15.6); }); shape(c, p => { p.moveTo(5.6, -15.6); p.lineTo(7.4, -18.4); p.lineTo(7.8, -14.4); });
      eye(4.4, -12.6, 1.1, look); eye(7, -12.6, 1, look); ell("#ff9aa8", 8.4, -11, .7, .5); line(c, 1.6, [-7, -7, -10, -13, -8.5, -17]); line(c, 1.8, [-4, -2, -4, 0]); line(c, 1.8, [3, -2, 3, 0]); thin(acc, .6, [-3, -9, -1, -5]); thin(acc, .6, [0, -10, 1, -6]); }
    else if (body === "monkey") { const sw = Math.sin(t * 3); line(c, 2, [-1, -9, -4, -2 + sw, -4.5, 0]); line(c, 2, [1, -9, 3, -2 - sw, 3.5, 0]); ell(c, 0, -11, 4.6, 5.6); ell(acc, 1, -10, 2.8, 3.6, 0, false);
      ell(c, 1, -19.5, 4.3, 4.1); ell(c, -3.4, -20, 1.6, 1.6); ell(acc, 2.2, -18.8, 2.8, 2.4); eye(1.4, -20.3, 1, look); eye(3.6, -20.3, .9, look); thin(INK, .5, [2, -17.4, 3.8, -17.6]); line(c, 1.4, [-4, -7, -8, -11 + sw, -6, -15]); }
    else { ell(c, 0, -8, 6, 8); eye(1.5, -11, 1.4, look); eye(4, -11, 1.2, look); }
    x.restore();
  }

  /* ---------- enemies: bigger, character-like replacements for the small obstacles ---------- */
  // each foe draws facing right in local space, feet on y = 0; fly: hover height (game px above ground)
  const FOES = {
    snail: { w: 18, h: 24, vx: -26, draw(t, L) { ell("#c8b84a", -4, -8, 6.6, 6.4); const x = k(); x.strokeStyle = "#8a7a2a"; x.lineWidth = .7; x.beginPath(); x.arc(-4, -8, 4, 0, 5); x.stroke(); x.beginPath(); x.arc(-4, -8, 1.8, 0, 5); x.stroke();
      shape("#c8a0e0", p => { p.moveTo(-9, 0); p.lineTo(-9, -2); p.quadraticCurveTo(0, -3, 1, -4); p.lineTo(1, -17); p.quadraticCurveTo(3.5, -20, 6, -17); p.lineTo(6, -3); p.quadraticCurveTo(9, -1, 9, 0); });
      thin(INK, .6, [2, -18, 1, -23]); thin(INK, .6, [5, -18, 6, -23]); eye(1, -23.6, 1.3, L, { angry: true }); eye(6, -23.6, 1.3, L, { angry: true }); thin(INK, .6, [3, -12.6, 5.4, -13]);
      line("#8a6a3a", 1, [7, -7, 13, -21]); shape("#e0e0e0", p => { p.moveTo(12, -20); p.lineTo(14.6, -25); p.lineTo(14.4, -19.6); }); line("#c8a0e0", 1.6, [5, -9, 8, -10]); } },
    vulture: { fly: 18, w: 20, h: 13, vx: -55, draw(t, L) { const f = Math.sin(t * 12); shape("#3a2a24", p => { p.moveTo(-4, -6); p.lineTo(-12, -6 - f * 7); p.lineTo(-2, -3); });
      ell("#4a3a30", 0, -5, 7, 4.2); ell("#f4ece0", 3.8, -7.2, 2.6, 1.6); line("#e89a9a", 1.6, [5, -7.5, 7.6, -10]); ell("#e89a9a", 8.6, -11, 2.4, 2.2); shape("#f3c43a", p => { p.moveTo(10.4, -11.8); p.quadraticCurveTo(13.5, -11.5, 12.6, -9); p.lineTo(10.4, -10); });
      eye(8.8, -11.6, 1, L, { angry: true }); shape("#3a2a24", p => { p.moveTo(-3, -6); p.lineTo(-9, -6 + f * 8); p.lineTo(2, -4); }); line("#4a3a30", 1.4, [-6, -4, -10, -2]); } },
    blob: { w: 18, h: 22, vx: -30, draw(t, L) { const sq = Math.sin(t * 6) * .8; line("#f3d23b", 1, [-3, -16, -5, -22 - sq]); line("#f3d23b", 1, [3, -16, 5, -22 - sq]); dot(INK, -5, -22.6 - sq, 1.6); dot("#fff", -5, -22.6 - sq, .8); dot(INK, 5, -22.6 - sq, 1.6); dot("#fff", 5, -22.6 - sq, .8);
      shape("#f3d23b", p => { p.moveTo(-8 - sq, 0); p.quadraticCurveTo(-9, -18 + sq, 0, -18 + sq); p.quadraticCurveTo(9, -18 + sq, 8 + sq, 0); });
      k().fillStyle = "#fff6b0"; k().fillRect(-5.5, -14, 1.5, 6); eye(1, -11, 1.8, L, { angry: true }); eye(5.4, -11, 1.6, L, { angry: true }); shape(INK, p => rr(p, 1, -6.4, 5.6, 2.2, 1)); k().fillStyle = "#fff"; k().fillRect(1.8, -6.4, 1, 1); k().fillRect(3.6, -6.4, 1, 1); } },
    drone: { fly: 20, w: 20, h: 11, vx: -60, draw(t, L) { const sp = Math.abs(Math.sin(t * 40)); line("#555", 1, [-7, -8, 7, -8]); ell("rgba(220,220,220,.7)", -8, -9.5, 4 * sp + .6, .6, 0, false); ell("rgba(220,220,220,.7)", 8, -9.5, 4 * sp + .6, .6, 0, false);
      shape("#5a8a2a", p => rr(p, -6, -8, 12, 6, 2)); shape("#3a6a1a", p => rr(p, -3, -3, 6, 2.6, 1)); ell("#14110F", 4, -5, 2.2, 2.2); dot("#ff3a1a", 4.4 + L * .4, -5, 1.2); if (Math.floor(t * 4) % 2) dot("#ff3a1a", -4, -9, .6); } },
    hyena: { w: 22, h: 16, vx: -40, draw(t, L) { const r = Math.sin(t * 12); [[-5, 1], [-2, -1], [3, 1], [6, -1]].forEach(([lx, ph]) => line("#c8a060", 1.7, [lx, -7, lx + r * ph * 1.6, 0]));
      line("#a8804a", 1.4, [-8, -10, -12, -13 + r]); ell("#c8a060", 0, -9.5, 8, 4.4); for (let i = 0; i < 6; i++) dot("#6a4a2a", -5 + i * 2 + rnd(i) * 1.5, -10.5 + rnd(i + 3) * 3, .8);
      thin("#6a4a2a", 1.4, [-5, -13.6, 3, -13.6]); ell("#c8a060", 8, -12, 3.8, 3.4); ell("#c8a060", 6.4, -15.6, 1.2, 1.8); ell("#d8b880", 10.6, -10.8, 2.2, 1.5); dot(INK, 12.4, -11.4, .7);
      eye(8.4, -13.2, 1.1, L, { angry: true }); thin(INK, .6, [8.4, -9.6, 12, -9.6]); for (let i = 0; i < 3; i++) { k().fillStyle = "#fff"; k().fillRect(9 + i, -9.6, .7, .9); } } },
    crow: { fly: 17, w: 17, h: 11, vx: -65, draw(t, L) { const f = Math.sin(t * 13); shape("#1a1a1f", p => { p.moveTo(-2, -6); p.lineTo(-9, -6 - f * 7); p.lineTo(2, -4); }); ell("#1a1a1f", 0, -5, 6, 3.6); shape("#1a1a1f", p => { p.moveTo(-5, -5); p.lineTo(-10, -3); p.lineTo(-6, -7); });
      ell("#1a1a1f", 6, -7.4, 3, 2.8); shape("#f3a91f", p => { p.moveTo(8.4, -8.2); p.lineTo(12.4, -7.2); p.lineTo(8.4, -6.2); }); eye(6.6, -8.2, 1, L, { angry: true, pupil: "#E8271A" }); shape("#2a2a30", p => { p.moveTo(-1, -6); p.lineTo(-7, -6 + f * 7); p.lineTo(3, -4); }); } },
    mole: { w: 16, h: 16, vx: -22, draw(t, L) { const h = Math.abs(Math.sin(t * 4)) * 1.4; ell("#6a3a1a", 0, -1, 9, 2.2); ell("#5a4a3a", 0, -8 - h, 6.4, 7.6); ell("#7a6a5a", 1.4, -6 - h, 3.6, 4.4, 0, false);
      ell("#ff9ab0", 5.6, -10.6 - h, 1.8, 1.4); shape(INK, p => rr(p, 0.5, -14 - h, 6.5, 2, .8)); thin(INK, .5, [3.6, -13.4 - h, 3.6, -12.4 - h]); thin("#f4f4f2", .5, [1.2, -13.6 - h, 2.4, -13.6 - h]);
      [[4, -4], [-4, -4]].forEach(([cx, cy]) => { line("#5a4a3a", 1.6, [cx * .8, cy - h - 2, cx * 1.4, cy - h]); for (let i = -1; i <= 1; i++) thin("#f4f4f2", .5, [cx * 1.4, cy - h, cx * 1.4 + 1.2, cy - h + i * .7]); }); } },
    imp: { w: 15, h: 20, vx: -36, draw(t, L) { const r = Math.sin(t * 11); line("#E8271A", 1.6, [-1, -7, -1 + r * 1.5, 0]); line("#c81a10", 1.6, [1.5, -7, 1.5 - r * 1.5, 0]); line("#c81a10", .9, [-3, -8, -8, -10, -9, -14]); shape("#c81a10", p => { p.moveTo(-9.6, -13.6); p.lineTo(-8, -16.4); p.lineTo(-7.6, -13); });
      ell("#E8271A", 0, -10.5, 3.8, 4.4); ell("#E8271A", 1, -16.4, 4, 3.8); shape("#f4ece0", p => { p.moveTo(-1.6, -19); p.lineTo(-2.6, -23); p.lineTo(-.2, -19.8); }); shape("#f4ece0", p => { p.moveTo(2.4, -19.8); p.lineTo(4.2, -23.2); p.lineTo(3.8, -19); });
      eye(1.4, -17, 1.1, L, { angry: true, pupil: "#f3d23b" }); eye(3.8, -17, 1, L, { angry: true, pupil: "#f3d23b" }); shape(INK, p => { p.moveTo(.8, -14.6); p.quadraticCurveTo(3, -13, 4.8, -14.8); }); line("#888", .8, [4, -9, 9, -20]); thin("#888", .8, [7.6, -22, 8.4, -19]); thin("#888", .8, [9.4, -22.6, 9.4, -19.4]); thin("#888", .8, [7.8, -20, 10.6, -21]); line("#E8271A", 1.5, [2.4, -11, 5, -12]); } },
    bat: { fly: 19, w: 18, h: 11, vx: -60, draw(t, L) { const f = Math.sin(t * 16); [-1, 1].forEach(sd => shape("#5a2a6a", p => { p.moveTo(0, -6); p.lineTo(sd * 10, -6 - f * 6); p.quadraticCurveTo(sd * 8, -3 - f * 3, sd * 6, -3); p.quadraticCurveTo(sd * 4, -1, 0, -4); }));
      ell("#3a1a4a", 0, -5.4, 3.4, 3.6); shape("#3a1a4a", p => { p.moveTo(-2.4, -8); p.lineTo(-2, -11); p.lineTo(-.6, -8.6); }); shape("#3a1a4a", p => { p.moveTo(.6, -8.6); p.lineTo(2, -11); p.lineTo(2.4, -8); });
      eye(-1, -6, .9, L, { angry: true, pupil: "#E8271A" }); eye(1.4, -6, .9, L, { angry: true, pupil: "#E8271A" }); k().fillStyle = "#fff"; k().fillRect(-.6, -3.6, .6, .9); k().fillRect(.6, -3.6, .6, .9); } },
    pancake: { w: 17, h: 18, vx: -30, draw(t, L) { const r = Math.sin(t * 10); line("#c88a3a", 1.4, [-3, -5, -3 + r * 1.5, 0]); line("#c88a3a", 1.4, [3, -5, 3 - r * 1.5, 0]);
      [-6, -10, -14].forEach((y, i) => { ell(i === 1 ? "#e8b060" : "#e0a650", 0, y, 8, 2.6); thin("#b8782a", .6, [-7, y + 1, 7, y + 1]); }); shape("#a05a1a", p => { p.ellipse(0, -15, 7, 1.8, 0, 0, Math.PI * 2); });
      k().fillStyle = "#a05a1a"; k().fillRect(5, -14, 1.2, 4 + Math.abs(r)); shape("#f8e07a", p => rr(p, -2, -18, 4, 2.4, .5)); eye(-1.6, -10, 1.3, L, { angry: true }); eye(2.4, -10, 1.2, L, { angry: true }); thin(INK, .6, [-1, -7.6, 2.4, -7.8]); } },
    heart: { fly: 18, w: 15, h: 13, vx: -55, draw(t, L) { const f = Math.sin(t * 14); [-1, 1].forEach(sd => shape("#f4f4f2", p => { p.moveTo(sd * 3, -8); p.quadraticCurveTo(sd * 10, -12 - f * 4, sd * 9, -7 - f * 2); p.quadraticCurveTo(sd * 6, -6, sd * 3, -6); }));
      shape("#ff5f8a", p => { p.moveTo(0, -1); p.bezierCurveTo(-8, -6, -6, -13, 0, -10); p.bezierCurveTo(6, -13, 8, -6, 0, -1); }); eye(-1.8, -7.6, 1, L, { angry: true }); eye(1.8, -7.6, 1, L, { angry: true }); thin(INK, .55, [-1, -4.4, 1, -4.4]); } },
    crab: { w: 20, h: 13, vx: -34, draw(t, L) { const s = Math.sin(t * 9); for (let i = 0; i < 3; i++) { line("#c81a10", .9, [-3 - i * 1.5, -4, -6 - i * 2, 0 - (i % 2) * s]); line("#c81a10", .9, [3 + i * 1.5, -4, 6 + i * 2, 0 - ((i + 1) % 2) * s]); }
      ell("#E8271A", 0, -5.5, 6.6, 3.8); thin(INK, .6, [-1.4, -9, -1.8, -12.4]); thin(INK, .6, [1.4, -9, 1.8, -12.4]); eye(-1.9, -13, 1.1, L, { angry: true }); eye(1.9, -13, 1.1, L, { angry: true });
      [-1, 1].forEach(sd => { line("#E8271A", 1.2, [sd * 5, -6, sd * 8, -9]); shape("#E8271A", p => { p.ellipse(sd * 9, -10.6, 2.6, 2, 0, 0, 7); }); thin(INK, .6, [sd * 9, -10.6, sd * 11.4, -10.6 + s * .8]); }); } },
    jelly: { fly: 14, w: 15, h: 15, vx: -35, draw(t, L) { const b = Math.sin(t * 3); for (let i = 0; i < 5; i++) thin("rgba(255,140,200,.9)", .8, [-4 + i * 2, -7 + b, -4 + i * 2 + Math.sin(t * 4 + i) * 1.5, 1 + b]);
      shape("rgba(255,150,210,.92)", p => { p.moveTo(-6.4, -6 + b); p.quadraticCurveTo(-6, -15 + b, 0, -15 + b); p.quadraticCurveTo(6, -15 + b, 6.4, -6 + b); p.quadraticCurveTo(0, -4 + b, -6.4, -6 + b); });
      ell("rgba(255,255,255,.6)", -2.4, -12 + b, 1.2, 2, -.3, false); eye(-1.6, -9.4 + b, 1, L, { angry: true }); eye(1.8, -9.4 + b, 1, L, { angry: true }); } },
    cashbag: { w: 16, h: 18, vx: -30, draw(t, L) { const r = Math.sin(t * 10); line("#8a6a3a", 1.4, [-2.4, -4, -2.4 + r * 1.4, 0]); line("#8a6a3a", 1.4, [2.4, -4, 2.4 - r * 1.4, 0]);
      shape("#c8a870", p => { p.moveTo(-2.4, -15); p.quadraticCurveTo(-8, -12, -7, -5); p.quadraticCurveTo(0, -1.5, 7, -5); p.quadraticCurveTo(8, -12, 2.4, -15); }); shape("#c8a870", p => { p.moveTo(-2.4, -15); p.lineTo(-3.6, -18); p.lineTo(3.6, -18); p.lineTo(2.4, -15); });
      line("#8a5a2a", .9, [-2.8, -15, 2.8, -15]); k().font = "bold 6px monospace"; k().textAlign = "center"; k().fillStyle = "#2a7a2a"; k().fillText("$", 0, -5.6); k().textAlign = "left"; eye(-1.8, -11, 1.1, L, { angry: true }); eye(2, -11, 1.1, L, { angry: true }); } },
    bill: { fly: 17, w: 16, h: 10, vx: -55, draw(t, L) { const f = Math.sin(t * 14); [-1, 1].forEach(sd => shape("#f4f4f2", p => { p.moveTo(sd * 2, -7); p.quadraticCurveTo(sd * 8, -13 - f * 4, sd * 9, -8 - f * 2); p.lineTo(sd * 3, -6); }));
      shape("#7ac86a", p => rr(p, -7, -8.5, 14, 7, .8)); k().strokeStyle = "#3a8a3a"; k().lineWidth = .5; k().strokeRect(-6, -7.5, 12, 5); dot("#3a8a3a", 0, -5, 2); eye(-1.4, -5.6, .9, L, { angry: true }); eye(1.6, -5.6, .9, L, { angry: true }); } },
    thug: { w: 12, h: 33, vx: -32, person: { skin: "#c8907a", hair: "short", hairC: "#1a1817", shirt: "#3a3a44", pants: "#2a3a6a", angry: true, hat: "hood", hatC: "#3a3a44" } },
    cop: { w: 12, h: 33, vx: -30, person: { skin: "#d8a888", hair: "short", hairC: "#3a2a1c", shirt: "#1f2a6a", pants: "#1f2a6a", hat: "cap", hatC: "#1f2a6a", angry: true } },
    guard: { w: 12, h: 33, vx: -30, person: { skin: "#8a5a3a", hair: "bald", shirt: "#1a1a1a", pants: "#1a1a1a", angry: true, beard: true, hairC: "#1a1817" } },
    defender: { w: 12, h: 33, vx: -40, person: { skin: "#E8271A", hair: "short", shirt: "#5a9ae0", pants: "#f4f4f2", shoes: "#14110F", angry: true } },
    protester: { w: 12, h: 33, vx: -30, sign: "NO PINK", person: { skin: "#c8907a", hair: "long", hairC: "#6a3a1a", shirt: "#3a6a4a", pants: "#3a3a44", angry: true } },
    alien: { w: 16, h: 20, vx: -30, draw(t, L) { const r = Math.sin(t * 8); line("#5ab83a", 1.4, [-2, -5, -2 + r, 0]); line("#5ab83a", 1.4, [2, -5, 2 - r, 0]); ell("#8CC83C", 0, -10, 6.4, 7); thin(INK, .7, [0, -17, 1.5, -21]); dot("#ff5fd2", 1.6, -21.4, 1.2);
      eye(1.2, -12, 3, L, { angry: true }); shape(INK, p => { p.moveTo(-1.4, -6); p.quadraticCurveTo(1, -4.6, 3.4, -6.2); }); line("#8CC83C", 1.3, [-5, -9, -8, -12 + r]); } },
    ufo: { fly: 22, w: 20, h: 11, vx: -55, draw(t, L) { ell("rgba(170,230,255,.75)", 0, -8, 4.6, 4); ell("#8CC83C", 0, -8, 2.2, 2.4, 0, false); dot(INK, .8 + L * .3, -8.6, .7); ell("#b8b8c8", 0, -4.6, 10, 2.8);
      for (let i = 0; i < 5; i++) dot(Math.floor(t * 6 + i) % 2 ? "#f3d23b" : "#ff5fd2", -7 + i * 3.5, -4.4, .7); } },
    gas: { w: 18, h: 16, vx: -26, draw(t, L) { const b = Math.sin(t * 3); [[-4, -6, 5], [3, -7, 5.4], [0, -12, 5.2], [-5, -11, 3.6], [5.4, -11.6, 3.4]].forEach(([cx, cy, r], i) => ell(i % 2 ? "#a8c84a" : "#9ab83a", cx, cy + b * (i % 2 ? 1 : -1) * .6, r, r * .9));
      eye(-1, -10 + b * .5, 1.6, L, { angry: true }); eye(3.4, -10 + b * .5, 1.4, L, { angry: true }); shape(INK, p => { p.ellipse(1.6, -5.6, 2, 1.2, 0, 0, 7); }); for (let i = 0; i < 3; i++) thin("rgba(150,190,60,.7)", .6, [-8 - i * 2, -4 - i * 2 + b, -10 - i * 2, -6 - i * 2]); } },
    fly: { fly: 16, w: 14, h: 10, vx: -50, draw(t, L) { const f = Math.floor(t * 30) % 2; ell("rgba(220,235,255,.75)", -1, -9 - f, 4, 2, -.5, true); ell("#2a2a30", 0, -5, 4.6, 3.2); for (let i = 0; i < 3; i++) thin("#4a4a50", .4, [-3 + i * 2, -7.8, -3 + i * 2, -2.4]);
      ell("#2a2a30", 4.6, -5.6, 2.6, 2.4); ell("#c81a10", 5.4, -6.4, 1.4, 1.4); dot("#ff6a5a", 5.8, -6.8, .4); for (let i = 0; i < 3; i++) thin(INK, .5, [-1 + i * 2, -2, -2 + i * 2, .8]); } },
    mosquito: { fly: 18, w: 16, h: 12, vx: -55, draw(t, L) { const f = Math.floor(t * 30) % 2; ell("rgba(220,235,255,.75)", -2, -10 - f, 4.6, 1.6, -.4, true); ell("#5a4a3a", -3, -6, 5, 1.8, .15); ell("#6a5a4a", 2.4, -7, 2.4, 2.2);
      ell("#5a4a3a", 5, -8, 1.8, 1.8); thin(INK, .6, [6.4, -7.6, 12.6, -5.4]); eye(5.4, -8.6, .8, L, { angry: true, pupil: "#E8271A" }); for (let i = 0; i < 3; i++) thin(INK, .45, [1 + i * 1.4, -6, -1 + i * 2.4, 0]); } },
    rat: { w: 20, h: 12, vx: -45, draw(t, L) { const r = Math.sin(t * 14); thin("#e89aa8", .8, [-7, -4, -11, -2 + r, -14, -4]); [[-4, 1], [-1, -1], [3, 1], [5, -1]].forEach(([lx, ph]) => line("#7a7a80", 1.1, [lx, -3, lx + r * ph, 0]));
      ell("#8a8a90", -1, -5, 7, 3.8); ell("#8a8a90", 6, -6.4, 3.6, 3); ell("#e89aa8", 4.4, -9.4, 1.6, 1.8); dot("#ff9ab0", 9.6, -6, .8); eye(6.8, -7.4, .9, L, { angry: true, pupil: "#E8271A" }); k().fillStyle = "#fff"; k().fillRect(8.4, -4.6, .7, 1.1); } },
    monkey: { w: 14, h: 22, vx: -38, creature: ["monkey", "#8a5a32", "#e8c0a0"] },
    foot: { w: 18, h: 20, vx: -28, draw(t, L) { const h = Math.abs(Math.sin(t * 5)) * 3; shape("#f0c0a0", p => { p.moveTo(-8, -h); p.quadraticCurveTo(-9, -12 - h, -4, -18 - h); p.lineTo(-1, -18 - h); p.lineTo(-1, -8 - h); p.quadraticCurveTo(6, -7 - h, 9, -3 - h); p.quadraticCurveTo(9, -h, 6, -h); });
      for (let i = 0; i < 5; i++) ell("#f0c0a0", 9 - i * 1.9, -5.4 - h + i * .2, 1.1 - i * .08, 1.2); thin("#c8907a", .6, [-6, -4 - h, 2, -4 - h]); eye(-3.4, -13 - h, 1.2, L, { angry: true }); eye(-1, -13.2 - h, 1.1, L, { angry: true }); } },
    cat: { w: 20, h: 18, vx: -42, creature: ["cat", "#e8762a", "#c8541a"] },
    ball: { fly: 15, w: 12, h: 12, vx: -95, draw(t, L) { const x = k(); x.save(); x.translate(0, -6); x.rotate(-t * 8); ell("#f4f4f2", 0, 0, 5.4, 5.4); for (let i = 0; i < 5; i++) { const a = i * 1.257; dot(INK, Math.cos(a) * 3.4, Math.sin(a) * 3.4, 1.1); } dot(INK, 0, 0, 1.3); x.restore();
      eye(-1.6, -7, 1.2, L, { angry: true }); eye(1.6, -7, 1.2, L, { angry: true }); } }
  };
  // which foes each comic gets: walkers come along the ground, flyers swoop at head height (duck under them)
  const LEVEL_FOES = {
    "salty-foes": ["snail", "vulture"], "right-in-the-a": ["blob", "drone"], "trophy-boy": ["hyena", "vulture"], "leap-of-faith": ["mole", "crow"],
    "the-devil-plays-too-much": ["imp", "bat"], flapjacks: ["pancake", "bat"], krakussy: ["crab", "jelly"], "gut-follower": ["cop", "drone"],
    "when-a-mermaid-gave-me-pinkeye": ["crab", "jelly"], "money-bad": ["cashbag", "bill"], "follow-your-gut-pt-2": ["guard", "drone"], room: ["rat", "mosquito"],
    "space-jammed": ["alien", "ufo"], "dutch-oven": ["gas", "fly"], arch: ["rat", "crow"], foul: ["defender", "ball"], "waymo-prego": ["protester", "crow"],
    "oo-oo-ah-ah": ["monkey", "bat"], "red-handed": ["cop", "drone"], "foot-guy": ["foot", "crow"], "foo-4-u": ["thug", "crow"], "feral-fury": ["cat", "crow"]
  };
  function foe(name, x0, g, face, t, look, flung) {
    const F = FOES[name]; if (!F) return; const x = k(); x.save(); x.translate(x0, g); if (flung) x.rotate(t * 14);
    if (F.person) { person(0, 0, face, 1, F.person, { mv: true, ph: t * 9, look: .6 });
      if (F.sign) { const sxp = face * 4; line("#8a6a3a", .9, [sxp, -12, sxp, -30]); x.fillStyle = INK; x.fillRect(sxp - 8.5, -38.5, 17, 9); x.fillStyle = "#f4f4f2"; x.fillRect(sxp - 8, -38, 16, 8); x.font = "bold 3.4px monospace"; x.textAlign = "center"; x.fillStyle = "#E8271A"; x.fillText(F.sign, sxp, -32.6); x.textAlign = "left"; } }
    else if (F.creature) creature(F.creature[0], 0, 0, face, 1, F.creature[1], F.creature[2], t, look);
    else { x.scale(face, 1); F.draw(t, look); }
    x.restore();
  }
  return { person, creature, foe, FOES, LEVEL_FOES, shade };
};
