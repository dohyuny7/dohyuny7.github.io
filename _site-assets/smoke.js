// Hero: the B26 photo, background darkened, with a smoke rake at the cursor.
// Freestream fans out from the photo's vanishing point, so the smoke follows the car's perspective.
// The car bends the flow via Bridson's curl-noise trick: psi = R * psi0, with R -> 0 on the car. The car outline
// becomes a streamline and the field stays divergence-free. Behind the car, R also stays low for a long stretch
// (the wake), so smoke separates off the rear instead of wrapping around it. Behind the rear wing, an upwash term
// and a tip vortex corkscrewing off the endplate's top corner give the kick-up.
(function () {
  const hero = document.querySelector('.hero'), cv = document.getElementById('flow'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FW = 1086, FH = 724;            // frame size of the photo and the cutout (they line up pixel for pixel)
  const VP = { x: -1500, y: 360 };      // vanishing point of the car's axis, from the wheel centres and the track edge
  const C = 3, GW = Math.ceil(FW / C), GH = Math.ceil(FH / C);   // field grid, frame px per cell
  const D0 = 50;                        // frame px: how far out the car bends the flow
  const WAKE = 200;                     // frame px: how far behind the car the buffeting reaches
  const U = 165, LIFE = 11, RAKE = 5, SPACING = 12;   // smoke speed (screen px/s), seconds a puff lives, nozzles, px between them (all at AIRSPEED 1)
  const AIRSPEED = 1.5;   // airspeed multiplier: runs the flow's clock faster, so speeds, eddy rates/lifetimes and buffeting all scale together; streak length and dot spacing stay the same
  const UPWASH = .85;                   // rear wing kick-up strength
  // tip vortex (frame px, rad/s): capture radius, core size, peak spin, how far it lasts, axial speed, how slanted the camera sees the helix
  // vortices (frame px, rad/s): capture radius, core size, peak spin, path length, axial speed, radius growth per px, spin direction
  // lanes: which rake lanes (see LANE_*) each vortex can catch
  const TV = [
    { cap: 40, rc: 22, W: .85, len: 540, cone: .04, dir: 1, ramp: 12, lanes: ['over', 'near'], tight: .05, pl: 40, plUp: 90 },   // top: endplate tip vortex, from the leading corner
    { cap: 62, rc: 14, W: .96, len: 380, cone: .07, dir: -1, ramp: 50, lanes: ['under'] },          // bottom: underbody flow rolls up tight behind the rear tyre
    { cap: 30, rc: 16, W: .96, len: 380, cone: .035, dir: 1, ramp: 20, lanes: ['near'], tight: .04, pl: 50 },          // arms: near-side smoke that went into the rear wing
    { cap: 40, rc: 16, W: .96, len: 340, cone: .04, dir: 1, ramp: 20, lanes: ['near'], tight: .04, pl: 50 },            //   comes out of the back as more vortex tubes
    { cap: 30, rc: 4, W: .96, len: 300, cone: .02, dir: -1, ramp: 8, lanes: ['near'], tight: .012 },             // whisker tip vortex: starts tight, grows downstream
  ], TILT = .85;   // tight: how much of the capture offset becomes coil radius (small = a thin, distinct tube); W: swirl speed as a fraction of U (the rest goes downstream, so smoke always moves at U); ramp: px of travel over which the spin builds up
  // near-side rear wing endplate (the yellow 118 panel), traced in frame px. Tip-vortex smoke behind it is hidden.
  const HELMET = 603;   // frame x of the helmet crest
  // helmet shell (frame px, traced): of the near-side smoke heading at it, HIT of it strikes the face, slides up over
  // the crown and is thrown upward, rejoining the flow over HIT_REL px
  const HELM = { x: 607, y: 403, rx: 24, ry: 23 }, HIT = .25, HIT_REL = 70;
  // Local flow speed / U, for colour and dot speed. Soft patches at fixed features of this photo (frame px):
  // [cx, cy, sx, sy, dS]. Side-view FSAE aero: stagnation ahead of the nose; ground effect speeds air up under the
  // front wing and floor, and the diffuser slows it back down; mild speed-up over the nose crown; separated, slow air
  // in the cockpit cut-out, behind the helmet and behind the tyres; the inverted rear wing is slow on top (pressure
  // side) and fast underneath (suction side).
  const SPEED = [
    [292, 485, 22, 36, -.6],    // stagnation, nose and front wing
    [355, 525, 50, 26, .8],     // under the front wing
    [550, 545, 90, 26, .7],     // under the floor
    [730, 548, 55, 26, .3],     // diffuser exit
    [450, 395, 75, 20, .15],    // over the nose crown
    [555, 400, 32, 20, -.4],    // cockpit cut-out
    [622, 365, 18, 18, -.45],   // behind the helmet
    [720, 312, 80, 16, -.25],   // above the rear wing
    [795, 468, 32, 20, .5],     // under the rear wing
    [485, 497, 20, 18, -.35],   // front tyre wake
    [712, 502, 22, 20, -.4],    // rear tyre wake
  ];
  const SP_LO = .6, SP_HI = 1.5;   // colour scale ends: blue at or below, red at or above
  // bottom: the black wedge under the yellow, then the grey panel's slightly curved front edge down to the bottom corner
  const ENDPLATE = [[622, 328], [740, 330.5], [739.5, 475.4], [704, 474], [703, 470], [701, 466], [699, 462], [696, 458], [692, 454], [688, 450], [685, 448], [661, 443], [638, 437], [638, 369], [629, 357], [622, 356]];
  // Depth. The rake sits at y ≈ -0.2 m (left of centreline, outboard of the body), so its smoke passes in front of the
  // body and the far side but behind the near-side parts below (traced, frame px). The rake's height picks a lane:
  //  over:  above the rear wing's top edge, flows over the car as before, drawn behind it
  //  near:  along the near side, inboard of the front tyre, over/under the whisker, up into the rear wing
  //  under: below the front wing, under the floor, inboard of the rear tyre, rolls up behind it
  // Each dot is tagged in / under / out (outboard of everything); the tag decides which parts hide it.
  const FWEP = [[302, 473], [381, 478], [383, 511], [330, 507], [302, 501]];   // near front-wing endplate
  const FTYRE = { x: 428.5, y: 485, rx: 33.5, ry: 34 }, RTYRE = { x: 661, y: 499, rx: 38, ry: 36 };
  const UNDERTRAY = [[452, 440], [625, 440], [625, 528], [600, 527], [458, 513]];   // floor side: underbody smoke shows only below its lower edge
  const WHISKER = { x: 479, y: 446, a: 12, b: 3, th: -.17 };   // the small black blade just above and behind the front tyre
  // lanes by the height a nozzle's ray reaches at a reference x (smoke runs along the perspective rays, so the rake's own
  // x doesn't matter): over the rear wing's top edge -> over; below the undertray's top edge at its front -> under
  const LANE_OVER = { x: 622, y: 328 }, LANE_UNDER = { x: 460, y: 468 };
  const SPILL_TOP = .5;   // share of smoke reaching the arms that instead spills over the endplate's top edge into the top vortex
  const OUTWASH = .2, SCATTER = .06, RISE = .55;   // share kicked outboard by the front tyre; underbody share drifting outboard; pull up into the rear wing
  const SPILL = .08, JET = .12, BODY = .9, KICK = .45;   // share spilling outboard round the 118 panel; share jetted sideways at the rear contact patch; follow the body's rise; tyre wake kick-up
  // near-side speed / U, modelled on the y = 0.40 m slice: slow on the front wing endplate and in the front tyre's wake,
  // fast in the band rising into the rear wing's underside, slow above the wing
  const NEAR_SPEED = [
    [300, 488, 18, 30, -.5],    // stagnation, front wing endplate
    [480, 485, 28, 30, -.45],   // front tyre wake
    [632, 385, 25, 30, -.35],   // behind the driver's helmet
    [690, 450, 45, 45, .55],    // rising into the rear wing
    [710, 340, 70, 16, -.3],    // above the rear wing
  ];

  const photo = new Image(); photo.src = '_site-assets/hero/car-side.jpg';
  const img = new Image(); img.src = '_site-assets/hero/car-side-cutout.png';
  let solid, ramp, wake, drift, speed, speedNear, bbox, Rref, thc, te, topY;
  const eddies = [], nearEddies = [], tyreEddies = [];
  let emit = 0, warm = false, laidOut = 0, LAYER, MASK, W, H, s, off = { x: 0, y: 0 }, bg, wand = { x: 0, y: 0, sx: 0, sy: 0 }, target = null, t = 0, last = 0, le, bt;
  const streaks = Array.from({ length: RAKE }, () => []);

  function morph(a, r, dilate) {
    const b = new Uint8Array(a.length);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let v = dilate ? 0 : 1;
      for (let j = Math.max(0, y - r); j <= Math.min(GH - 1, y + r) && v !== +dilate; j++)
        for (let i = Math.max(0, x - r); i <= Math.min(GW - 1, x + r); i++)
          if (a[j * GW + i] === +dilate) { v = +dilate; break; }
      b[y * GW + x] = v;
    }
    return b;
  }
  function blur(f, r) {   // separable box blur, two passes
    let a = f, b = new Float32Array(f.length);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        let sum = 0, n = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < GW) { sum += a[y * GW + xx]; n++; } }
        b[y * GW + x] = sum / n;
      }
      [a, b] = [b, a];
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        let sum = 0, n = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < GH) { sum += a[yy * GW + x]; n++; } }
        b[y * GW + x] = sum / n;
      }
      [a, b] = [b, a];
    }
    return a;
  }

  function build() {
    const oc = document.createElement('canvas'); oc.width = FW; oc.height = FH;
    const o = oc.getContext('2d'); o.drawImage(img, 0, 0, FW, FH);   // the cutout file may be stored at 2x; trace it in frame px
    const a = o.getImageData(0, 0, FW, FH).data;
    let m = new Uint8Array(GW * GH), x0 = FW, x1 = 0, y0 = FH, y1 = 0, sx = 0, sy = 0, n = 0;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (a[(y * FW + x) * 4 + 3] > 110) {
      m[((y / C) | 0) * GW + ((x / C) | 0)] = 1;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      sx += x; sy += y; n++;
    }
    bbox = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    te = { x: x1, y: y0 + 4 };   // top trailing corner of the rear wing: where the shear layer leaves
    // top leading corner of the rear wing (endplate front edge), and the rearmost point near the ground (behind the rear tyre)
    le = { x: x1, y: y0 + 4 }; bt = { x: 0, y: y1 - 10 };
    topY = new Int16Array(FW).fill(-1);   // top outline of the car, per column
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (a[(y * FW + x) * 4 + 3] > 110) { topY[x] = y; break; }
    for (let y = y0; y < y0 + 12; y++) for (let x = x0 + (bbox.w >> 1); x < x1; x++) if (a[(y * FW + x) * 4 + 3] > 110 && x < le.x) le.x = x;
    for (let y = y1 - 40; y <= y1; y++) for (let x = x0; x <= x1; x++) if (a[(y * FW + x) * 4 + 3] > 110 && x > bt.x) bt.x = x;
    // close small gaps (spokes, suspension arms) so air doesn't thread through them
    m = morph(morph(m, 2, true), 2, false);
    // anything not reachable from the frame border is enclosed, so solid
    const outside = new Uint8Array(GW * GH), q = [];
    for (let i = 0; i < GW; i++) q.push(i, (GH - 1) * GW + i);
    for (let j = 0; j < GH; j++) q.push(j * GW, j * GW + GW - 1);
    while (q.length) {
      const i = q.pop(); if (outside[i] || m[i]) continue; outside[i] = 1;
      const x = i % GW;
      if (x > 0) q.push(i - 1); if (x < GW - 1) q.push(i + 1); if (i >= GW) q.push(i - GW); if (i < (GH - 1) * GW) q.push(i + GW);
    }
    solid = new Uint8Array(GW * GH); for (let i = 0; i < solid.length; i++) solid[i] = outside[i] ? 0 : 1;

    // wake: everything the car shadows downstream (march towards the vanishing point until we hit it).
    // The wake never closes on screen, so smoke above and below carries straight on instead of curling back in.
    const shadow = new Uint8Array(GW * GH);
    wake = new Float32Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x; if (solid[i]) continue;
      const fx = (x + .5) * C, fy = (y + .5) * C, L = Math.hypot(fx - VP.x, fy - VP.y), ux = (VP.x - fx) / L, uy = (VP.y - fy) / L;
      for (let k = C; k < FW; k += C) {
        const qx = fx + ux * k, qy = fy + uy * k; if (qx < 0) break;
        if (solidAt(qx, qy)) { shadow[i] = 1; if (k < WAKE) wake[i] = (1 - k / WAKE) ** 1.3; break; }
      }
    }
    // distance to car + wake, capped at D0: stamp a disc around every boundary cell
    const body = new Uint8Array(GW * GH); for (let i = 0; i < body.length; i++) body[i] = solid[i] | shadow[i];
    const d = new Float32Array(GW * GH).fill(D0), rc = Math.ceil(D0 / C);
    for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
      const i = y * GW + x; if (!body[i]) continue; d[i] = 0;
      if (body[i - 1] && body[i + 1] && body[i - GW] && body[i + GW]) continue;
      for (let j = -rc; j <= rc; j++) for (let k = -rc; k <= rc; k++) {
        const yy = y + j, xx = x + k; if (yy < 0 || yy >= GH || xx < 0 || xx >= GW) continue;
        const di = Math.hypot(j, k) * C, ii = yy * GW + xx; if (di < d[ii]) d[ii] = di;
      }
    }
    ramp = new Float32Array(GW * GH);
    for (let i = 0; i < d.length; i++) { const r = Math.min(1, d[i] / D0); ramp[i] = (15 * r - 10 * r ** 3 + 3 * r ** 5) / 8; }
    drift = blur(Float32Array.from(shadow), 2);   // slow forward creep inside the wake, so smoke there doesn't freeze
    const patches = (list, wk) => {
      const f = new Float32Array(GW * GH);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const fx = (x + .5) * C, fy = (y + .5) * C, i = y * GW + x;
        let S = 1 - wk * wake[i];   // the car's wake runs slow
        for (const [cx, cy, sx, sy, dS] of list) S += dS * Math.exp(-(((fx - cx) / sx) ** 2 + ((fy - cy) / sy) ** 2));
        f[i] = Math.max(.3, Math.min(2, S));
      }
      return blur(f, 5);   // wide blend between zones
    };
    speed = patches(SPEED, .25); speedNear = patches(NEAR_SPEED, 0);
    const cx = sx / n, cy = sy / n;
    Rref = Math.hypot(cx - VP.x, cy - VP.y);
    // dividing streamline: through the car's leading point (front wing tip), where smoke really splits over vs under
    let ly = 0, ln = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x < x0 + 12; x++) if (a[(y * FW + x) * 4 + 3] > 110) { ly += y; ln++; }
    thc = Math.atan2(ly / ln - VP.y, x0 - VP.x);
  }

  function solidAt(fx, fy) {
    const x = (fx / C) | 0, y = (fy / C) | 0;
    return x >= 0 && y >= 0 && x < GW && y < GH && solid[y * GW + x] === 1;
  }
  function samp(f, x, y) {
    const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * GW + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + GW] * (1 - a) + f[k + GW + 1] * a) * b;
  }

  // velocity in frame units (about 1 in the freestream near the car)
  function vel(fx, fy, live, free) {
    const dx = fx - VP.x, dy = fy - VP.y, r2 = dx * dx + dy * dy;
    const g0x = -Rref * dy / r2, g0y = Rref * dx / r2;       // grad of psi0 = Rref * angle about the VP
    const pr = Rref * (Math.atan2(dy, dx) - thc);              // psi0 relative to the streamline that hits the car
    let R = 1, Rx = 0, Ry = 0, w = 0, dr = 0;
    const gx = fx / C - .5, gy = fy / C - .5;
    if (!free && gx >= 1 && gy >= 1 && gx < GW - 2 && gy < GH - 2) {
      R = samp(ramp, gx, gy);
      Rx = (samp(ramp, gx + 1, gy) - samp(ramp, gx - 1, gy)) / (2 * C);
      Ry = (samp(ramp, gx, gy + 1) - samp(ramp, gx, gy - 1)) / (2 * C);
      w = samp(wake, gx, gy); dr = samp(drift, gx, gy);
    }
    const px = R * g0x + pr * Rx, py = R * g0y + pr * Ry;     // grad psi
    let u = py, v = -px;
    if (dr > 0) { const L = Math.sqrt(r2); u += dr * .3 * dx / L; v += dr * .3 * dy / L; }
    // a downforce wing throws air upward behind it: strongest across the wing's height, fading downstream and above
    const ax = fx - te.x;
    if (ax > -8) {
      const along = (1 - Math.exp(-(ax + 8) / 45)) * Math.exp(-ax / 300);
      const band = Math.exp(-(((fy - (te.y + bbox.h * .05)) / (bbox.h * .45)) ** 2)) * (.3 + .7 * R);
      v -= UPWASH * along * band; u -= .15 * UPWASH * along * band;   // turn the flow, don't just add speed
    }
    if (live) {
      const [eu, ev] = eddyVel(eddies, fx, fy); u += eu; v += ev;
      if (w > 0) {   // wake buffeting: curl of a drifting sin*sin field, so it stays divergence-free
        const A = fx * .05 + t * AIRSPEED * 2.2, B = fy * .05 - t * AIRSPEED * 1.7;
        u += w * .25 * Math.sin(A) * Math.cos(B); v -= w * .25 * Math.cos(A) * Math.sin(B);
      }
    }
    return [u, v];
  }
  function eddyVel(list, fx, fy) {   // small Lamb-Oseen eddies (shed off the bodywork and tyres)
    let u = 0, v = 0;
    for (const e of list) {
      const ex = fx - e.x, ey = fy - e.y, e2 = ex * ex + ey * ey; if (e2 > 36 * e.rc * e.rc) continue;
      const k = e.g * Math.sin(Math.PI * e.age / e.life) / (2 * Math.PI) * (1 - Math.exp(-e2 / (e.rc * e.rc))) / (e2 + 1e-6);
      u -= k * ey; v += k * ex;
    }
    return [u, v];
  }
  // Near-side lane: outboard of the body, so the car's outline doesn't bend it. Only the whisker, the front tyre's
  // wake and the rear wing's suction pulling the flow up into it (the y = 0.40 m slice's rising band) shape it.
  function nearVel(fx, fy, live) {
    let [u, v] = vel(fx, fy, false, true);
    const c = Math.cos(WHISKER.th), sn = Math.sin(WHISKER.th), dx = fx - WHISKER.x, dy = fy - WHISKER.y;
    const X = (dx * c + dy * sn) / WHISKER.a, Y = (-dx * sn + dy * c) / WHISKER.b, r2 = Math.max(1, X * X + Y * Y);
    if (r2 < 9) {   // potential flow round the blade (a unit circle in stretched blade coordinates): smoke splits over and under it
      const Ub = u * c + v * sn, du = Ub * (Y * Y - X * X) / (r2 * r2), dv = Ub * Math.min(2, WHISKER.a / WHISKER.b) * (-2 * X * Y) / (r2 * r2);
      u += du * c - dv * sn; v += du * sn + dv * c;
    }
    const e = Math.min(1, Math.max(0, (fx - 600) / 90));
    v -= RISE * e * e * (3 - 2 * e) * Math.exp(-Math.max(0, fx - 690) / 120) * Math.exp(-(((fy - 470) / 55) ** 2));
    // close to the body, the flow follows its rising outline (nose up to the cockpit) and is lifted slightly
    const xi = fx | 0;
    if (xi > 330 && xi < 560 && topY[xi - 8] >= 0 && topY[xi + 8] >= 0)
      v += BODY * (topY[xi + 8] - topY[xi - 8]) / 16 * Math.exp(-(((fy - topY[xi] + 4) / 16) ** 2));   // only air skimming the outline; lower air passes beside the body (and the whisker)
    if (live) { const [eu, ev] = eddyVel(nearEddies, fx, fy); u += eu; v += ev; }
    return tyreWake(fx, fy, live, u, v);
  }
  // Rotating tyre wakes (Mercker & Berneburg; Loughborough isolated-wheel studies): taller than the tyre, an
  // inverted T of counter-rotating vortices that merge downstream (upper pair dominant) and flap unsteadily. The top
  // of the tyre runs against the flow, so the wake is thrown upward: a kick-up behind each tyre plus large, strong eddies.
  function tyreWake(fx, fy, live, u, v) {
    for (const T of [FTYRE, RTYRE]) {
      const ax = fx - (T.x + T.rx * .8); if (ax < -10 || ax > 160) continue;
      v -= KICK * Math.exp(-(((ax - 25) / 35) ** 2)) * Math.exp(-(((fy - (T.y - T.ry * .2)) / (T.ry * 1.1)) ** 2));
    }
    if (live) { const [eu, ev] = eddyVel(tyreEddies, fx, fy); u += eu; v += ev; }
    return [u, v];
  }
  // under the car the floor and ground carry the flow straight back, along the perspective rays
  const FIELD = { over: (fx, fy, live) => vel(fx, fy, live), near: nearVel, under: (fx, fy, live) => tyreWake(fx, fy, live, ...vel(fx, fy, live, true)) };
  function speedAt(fx, fy, f = speed) {
    const gx = fx / C - .5, gy = fy / C - .5;
    return gx >= 0 && gy >= 0 && gx < GW - 1 && gy < GH - 1 ? samp(f, gx, gy) : 1;
  }
  const toF = (x, y) => [(x - off.x) / s, (y - off.y) / s];

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const narrow = W < 800, aspect = bbox.w / bbox.h;
    // right of centre so the headline has room; still leaves a stretch behind the rear wing for the tip vortex
    // phones: the car sits in the gap between the nav/legend and the headline block, sized to fit it
    const kick = hero.querySelector('.kicker'), gapTop = 110;
    const gapBot = kick ? kick.getBoundingClientRect().top - hero.getBoundingClientRect().top - 36 : H * .5;
    let dw = narrow ? Math.min(W * .8, Math.max(60, gapBot - gapTop) * aspect) : Math.min(W * .43, H * .4 * aspect);
    let cx = narrow ? W * .45 : W * .6 + dw * .06, cy = narrow ? (gapTop + gapBot) / 2 : H * .4;
    if (!narrow && kick) {
      // keep clear of the headline: move up into the space above it if that fits, else right (and smaller)
      // right edge of the actual glyphs (the headline's lines are blocks, so their boxes span the full width)
      const hr = hero.getBoundingClientRect(), g = document.createRange(); let textRight = 0;
      for (const q of ['.kicker', '.hero h1']) {
        const tw = document.createTreeWalker(hero.querySelector(q), NodeFilter.SHOW_TEXT);
        while (tw.nextNode()) { g.selectNodeContents(tw.currentNode); textRight = Math.max(textRight, g.getBoundingClientRect().right - hr.left); }
      }
      const ch = dw / aspect, kickTop = gapBot + 36;
      if (cx - dw / 2 < textRight + 32 && cy + ch / 2 > kickTop - 24) {
        if (kickTop - 24 - ch >= gapTop) cy = kickTop - 24 - ch / 2;
        else { dw = Math.min(dw, W - 48 - textRight - 32); cx = textRight + 32 + dw / 2; }
      }
    }
    s = dw / bbox.w; off.x = cx - s * (bbox.x + bbox.w / 2); off.y = cy - s * (bbox.y + bbox.h / 2);
    streaks.forEach(a => a.length = 0);
    if (!target) idleWand(), wand.x = wand.sx = wand.tx, wand.y = wand.sy = wand.ty;
    warm = true; laidOut = performance.now();   // refill the smoke once resizing settles, so it never starts empty

    // static layer: the original photo, darkened, at exactly the cutout's transform; faint field lines on top
    const layer = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); return c; };
    LAYER = { in: layer(), under: layer() };
    const poly = pts => { const P = new Path2D(); pts.forEach(([x, y], i) => P[i ? 'lineTo' : 'moveTo'](off.x + x * s, off.y + y * s)); P.closePath(); return P; };
    const oval = e => { const P = new Path2D(); P.ellipse(off.x + e.x * s, off.y + e.y * s, e.rx * s, e.ry * s, 0, 0, 2 * Math.PI); return P; };
    MASK = { in: [poly(FWEP), oval(FTYRE), oval(RTYRE), poly(ENDPLATE)] };
    MASK.under = [...MASK.in, poly(UNDERTRAY)];
    bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr;
    const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
    const px = off.x, py = off.y, pw = FW * s, ph = FH * s;
    b.fillStyle = '#0a0b0d'; b.fillRect(0, 0, W, H);
    // motion blur: average copies of the photo shifted along x (track and background streak; the sharp cutout covers the car)
    const BLUR = pw * .018, TAPS = 12;
    for (let k = 0; k < TAPS; k++) { b.globalAlpha = 1 / (k + 1); b.drawImage(photo, px + BLUR * (k / (TAPS - 1) - .5), py, pw, ph); }
    b.globalAlpha = 1;
    b.fillStyle = 'rgba(10,11,13,.82)'; b.fillRect(0, 0, W, H);
    // feather any photo edge that lands on screen, and keep the text side darker
    const fade = (x0, y0, x1, y1) => { const g = b.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#0a0b0d'); g.addColorStop(1, 'rgba(10,11,13,0)'); return g; };
    const F = 120;
    if (px > 0) { b.fillStyle = fade(px, 0, px + F, 0); b.fillRect(0, 0, px + F, H); b.fillStyle = '#0a0b0d'; b.fillRect(0, 0, px, H); }
    if (py > 0) { b.fillStyle = fade(0, py, 0, py + F); b.fillRect(0, 0, W, py + F); b.fillStyle = '#0a0b0d'; b.fillRect(0, 0, W, py); }
    if (px + pw < W) { b.fillStyle = fade(px + pw, 0, px + pw - F, 0); b.fillRect(px + pw - F, 0, W, H); b.fillStyle = '#0a0b0d'; b.fillRect(px + pw, 0, W, H); }
    if (py + ph < H) { b.fillStyle = fade(0, py + ph, 0, py + ph - F); b.fillRect(0, py + ph - F, W, H); b.fillStyle = '#0a0b0d'; b.fillRect(0, py + ph, W, H); }
    if (!narrow) { const g = b.createLinearGradient(0, 0, W * .55, 0); g.addColorStop(0, 'rgba(10,11,13,.6)'); g.addColorStop(1, 'rgba(10,11,13,0)'); b.fillStyle = g; b.fillRect(0, 0, W * .55, H); }
    { const g = b.createLinearGradient(0, H, 0, H * .7); g.addColorStop(0, '#0a0b0d'); g.addColorStop(1, 'rgba(10,11,13,0)'); b.fillStyle = g; b.fillRect(0, H * .7, W, H * .3); }

    b.strokeStyle = 'rgba(236,235,230,.055)'; b.lineWidth = 1;
    const gap = Math.max(16, H / 40);
    for (let y0 = gap / 2; y0 < H; y0 += gap) {
      let x = -10, y = y0; b.beginPath(); b.moveTo(x, y);
      for (let k = 0; k < 3000 && x < W + 10; k++) {
        const [fx, fy] = toF(x, y); if (solidAt(fx, fy)) break;
        const [u, v] = vel(fx, fy, false), sp = Math.hypot(u, v); if (sp < .05) break;
        x += 4 * u / sp; y += 4 * v / sp; b.lineTo(x, y);
      }
      b.stroke();
    }
  }

  function idleWand() {
    wand.tx = Math.max(24, off.x + s * bbox.x - Math.min(W * .12, 160));
    wand.ty = off.y + s * (bbox.y + bbox.h * (.45 + .55 * Math.sin(t * .35)));
  }

  function advect(p, dt, field) {
    // scale by the steady flow's speed, so the mean flow runs at U everywhere (over and under the car alike) while
    // eddies and buffeting still speed up and slow down the smoke locally
    // In the wake the steady flow is nearly still, so the ratio blows up: cap how much eddies can change the speed.
    const go = (x, y) => {
      const f = toF(x, y), [u, v] = field(...f, true), L = Math.hypot(u, v) || 1, m = Math.hypot(...field(...f, false)) || 1;
      const k = Math.max(.75, Math.min(1.25, L / m)) / L; return [u * k, v * k];
    };
    const Up = U * p.sp, [u1, v1] = go(p.x, p.y), mx = p.x + u1 * Up * dt / 2, my = p.y + v1 * Up * dt / 2;
    const [u2, v2] = go(mx, my);
    p.x += u2 * Up * dt; p.y += v2 * Up * dt;
  }

  // Helmet strike. p.hm: undefined = not decided yet, -1 = misses (normal flow), 0 = sliding on the shell,
  // >0 = released, frame px travelled since. Returns true when it moved the dot.
  function helmet(p, dt) {
    if (p.lane !== 'near' || p.tag !== 'in' || p.hm === -1) return false;
    const [fx, fy] = toF(p.x, p.y);
    if (fx > HELM.x + HELM.rx && p.hm === undefined) { p.hm = -1; return false; }   // went past without touching it
    const L = U * p.sp * dt / s;   // frame px this step
    let dx, dy;
    if (!(p.hm > 0)) {
      const ex = (fx - HELM.x) / HELM.rx, ey = (fy - HELM.y) / HELM.ry, r = Math.hypot(ex, ey) || 1;
      if (r > 1.15) return false;   // not at the shell yet: the normal flow carries it in
      // first touch decides: HIT of it strikes the shell, the rest passes outboard of the helmet
      if (p.hm === undefined) { p.hm = Math.random() < HIT ? 0 : -1; if (p.hm < 0) return false; }
      const nx = ex / r, ny = ey / r;
      // tangent going up and over (-ny, nx), plus a pull that holds it just off the surface
      dx = -ny + nx * (1.12 - r) * 4; dy = nx + ny * (1.12 - r) * 4;
      if (nx > -.35) {   // reached the front of the crown: thrown off upward
        const m = Math.hypot(-ny, nx - .3); p.kx = -ny / m; p.ky = (nx - .3) / m; p.hm = 1e-6;
      }
    } else {
      const e = Math.min(1, p.hm / HIT_REL), w = 1 - e * e * (3 - 2 * e);   // smoothstep hand-back to the flow
      const [u, v] = FIELD.near(fx, fy, true), m = Math.hypot(u, v) || 1;
      dx = w * p.kx + (1 - w) * u / m; dy = w * p.ky + (1 - w) * v / m;
      p.hm += L;
      if (p.hm >= HIT_REL) p.hm = -1;
    }
    const m = Math.hypot(dx, dy) || 1;
    p.x += dx / m * L * s; p.y += dy / m * L * s;
    return true;
  }

  // Vortices: steady corkscrews. Smoke that passes close to the start of one gets wound onto a helix around its
  // axis. Seen from slightly ahead (as this photo is), a helix projects to a looping trochoid, which is how
  // vortex streamlines look in side-view CFD.
  //  top: the endplate tip vortex. Starts at the endplate's top leading corner, grows along the top edge, then
  //       trails off the trailing corner with the upwash.
  //  bottom: the underbody flow separates behind the rear tyre and rolls up the other way, curling up into the
  //       low-pressure wake behind the car.
  function makeAxis(x, y, len, dirAt) {
    const pts = []; let sl = 0;
    while (sl < len + 20) { const [dx, dy] = dirAt(x, y, sl); pts.push({ x, y, s: sl, tx: dx, ty: dy }); x += 3 * dx; y += 3 * dy; sl += 3; }
    return pts;
  }
  function buildAxis() {
    const edge = Math.hypot(te.x - le.x, te.y - le.y), ex = (te.x - le.x) / edge, ey = (te.y - le.y) / edge;
    const flow = (x, y) => { const [u, v] = vel(x, y, false, true), sp = Math.hypot(u, v); return [u / sp, v / sp]; };
    TV[0].axis = makeAxis(le.x, le.y - 3, TV[0].len, (x, y, sl) => sl < edge ? [ex, ey] : flow(x, y));
    TV[0].capS = edge * .5;   // smoke can join anywhere along the front half of the top edge
    TV[1].axis = makeAxis(bt.x - 40, bbox.y + bbox.h + 4, TV[1].len, (x, y, sl) => {
      const [u, v] = flow(x, y), lift = .6 * (1 - Math.exp(-sl / 90)) * Math.exp(-sl / 260), m = Math.hypot(u, v - lift);   // eases up into the wake, then settles
      return [u / m, (v - lift) / m];
    });
    TV[1].capS = 70;
    // arms: start inside the wing (hidden behind the 118 panel), at the heights of the flap tip and lower endplate corner
    TV[2].axis = makeAxis(690, 395, TV[2].len, flow); TV[3].axis = makeAxis(690, 465, TV[3].len, flow);
    TV[2].capS = TV[3].capS = 25;
    // whisker: its trailing tip sheds a small vortex that streams back with the flow
    TV[4].axis = makeAxis(WHISKER.x + WHISKER.a * Math.cos(WHISKER.th), WHISKER.y + WHISKER.a * Math.sin(WHISKER.th), TV[4].len, flow);
    TV[4].capS = 20;
    for (const V of TV) {
      const near = V.axis.filter(q => q.s <= V.capS);
      V.box = { x0: Math.min(...near.map(q => q.x)) - V.cap, x1: Math.max(...near.map(q => q.x)) + V.cap,
                y0: Math.min(...near.map(q => q.y)) - V.cap, y1: Math.max(...near.map(q => q.y)) + V.cap };
    }
  }
  function axisAt(V, sl) {
    const A = V.axis, k = Math.min(A.length - 2, Math.max(0, (sl / 3) | 0)), a = A[k], f = Math.min(1, sl / 3 - k), b = A[k + 1];
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, tx: a.tx, ty: a.ty };
  }
  function capture(p) {
    if (p.tag === 'out') return false;   // outboard smoke passes the wing and the rear tyre instead of rolling up with them
    const [fx, fy] = toF(p.x, p.y);
    for (let i = 0; i < TV.length; i++) {
      let V = TV[i]; const B = V.box;
      if (!V.lanes.includes(p.lane) || fx < B.x0 || fx > B.x1 || fy < B.y0 || fy > B.y1) continue;
      let best = null, bd = V.cap;
      for (const q of V.axis) { if (q.s > V.capS) break; const d = Math.hypot(fx - q.x, fy - q.y); if (d < bd) { bd = d; best = q; } }
      if (!best) continue;
      if ((i === 2 || i === 3) && Math.random() < SPILL_TOP) {
        // the wing's high-pressure top side pushes air outboard over the endplate's top edge: join the top vortex
        // spin()'s catch-up then carries it up from behind the panel and over the edge
        const T0 = TV[0]; let q0 = T0.axis[0];
        for (const q of T0.axis) { if (q.s > 2 * T0.capS) break; if (Math.abs(q.x - (fx - 50)) < Math.abs(q0.x - (fx - 50))) q0 = q; }
        best = q0; i = 0; V = T0;   // join 50 px upstream of the dot: it rises steeply and crosses the top edge, not behind the panel's trailing edge
      }
      const n = (fx - best.x) * -best.ty + (fy - best.y) * best.tx;   // signed offset across the axis
      // start tight around the core; the gap to where the smoke actually was closes over the first stretch (jx, jy)
      const rho0 = 3 + (V.tight ?? .12) * Math.abs(n), sg = n >= 0 ? 1 : -1;
      p.v = { V: i, s: best.s, s0: best.s, sp0: p.sp, rho0, rho: rho0, phi: n >= 0 ? 0 : Math.PI,
              jx: (fx - best.x) + best.ty * sg * rho0, jy: (fy - best.y) - best.tx * sg * rho0,
              pl: i === 0 && fy > best.y + 4 ? V.plUp : V.pl ?? 120 };   // px of travel to close the gap: short on the endplate vortices, so they start as a tight core (a bit longer for smoke rising over the edge from behind the panel)
      p.age = Math.min(p.age, LIFE * .3);   // fresh clock: smoke that arrives late should still show the whole vortex
      return true;
    }
    return false;
  }
  function spin(p, dt) {
    const v = p.v, V = TV[v.V], decay = Math.exp(-((v.s / V.len) ** 3) * 1.5);
    const build = 1 - Math.exp(-(v.s - v.s0) / V.ramp);   // spin builds up gradually, so the roll-up is smooth
    // the puff's speed is split between swirl w and axial travel, sqrt(1 - w^2)
    const w = V.W * decay * build, Uf = U * p.sp / s;
    const dphi = V.dir * w * Uf / Math.max(v.rho, 6) * dt, ds = Math.sqrt(1 - w * w) * Uf * dt;
    // across the axis: rho cos(phi); along it: the out-of-plane half of the circle, foreshortened by the camera angle.
    // The gap to where the smoke really was closes smoothly over 120 px of travel.
    const place = (phi, sl) => {
      const a = axisAt(V, sl), nx = -a.ty, ny = a.tx, rho = v.rho0 + V.cone * (sl - v.s0);   // conical: widens downstream
      const e = Math.min(1, (sl - v.s0) / (v.pl ?? 120)), pull = 1 - e * e * (3 - 2 * e);
      return [off.x + (a.x + nx * rho * Math.cos(phi) + a.tx * TILT * rho * Math.sin(phi) + v.jx * pull) * s,
              off.y + (a.y + ny * rho * Math.cos(phi) + a.ty * TILT * rho * Math.sin(phi) + v.jy * pull) * s];
    };
    // that catch-up (and the widening coil) adds motion on top of swirl + axial travel: scale the step back so the
    // dot never moves faster on screen than its own speed, otherwise it visibly lurches as it joins the vortex
    let [x, y] = place(v.phi + dphi, v.s + ds);
    const f = Math.min(1, U * p.sp * dt / (Math.hypot(x - p.x, y - p.y) || 1));
    if (f < 1) [x, y] = place(v.phi + dphi * f, v.s + ds * f);
    v.phi += dphi * f; v.s += ds * f; v.rho = v.rho0 + V.cone * (v.s - v.s0);
    p.x = x; p.y = y;
    if (v.s > V.len) p.v = null;   // vortex has decayed: hand back to the normal flow
  }

  function step(dt) {
    t += dt;
    const wdt = dt; dt *= AIRSPEED;   // dt is flow time from here on; the rake's own smoothing (wdt) follows the cursor in real time
    if (Math.random() < dt * 9) {   // eddies rolling off the top bodywork, growing from the nose back to the rear wing
      const x0 = bbox.x + bbox.w * .12, x = x0 + Math.random() * (le.x - 12 - x0) | 0, f = (x - x0) / (le.x - 12 - x0);
      // the shear layer separates where the outline falls away downstream (cockpit cut-out by the hands) and off the helmet
      const fall = topY[x - 8] >= 0 && topY[x + 8] >= 0 ? Math.max(0, (topY[x + 8] - topY[x - 8]) / 16) : 0;
      const hot = Math.min(1, 2.5 * fall) + Math.exp(-(((x - HELMET) / 14) ** 2));
      if (topY[x] >= 0 && Math.random() * 3 < .3 + f + 1.7 * hot)
        eddies.push({ x, y: topY[x] - 3 - Math.random() * (8 + 10 * f),
                      g: (Math.random() < .85 ? 1 : -1) * (14 + 60 * f ** 1.3) * (1 + 1.4 * hot) * (.8 + .4 * Math.random()),
                      rc: 5 + 6 * f + Math.random() * 2, age: 0, life: .9 + .8 * f + Math.random() * .5 });
    }
    if (Math.random() < dt * 5) {   // ~5 per second, anywhere from just behind the front tyre to the rear tyre
      const sg = Math.random() < .5 ? -1 : 1;
      eddies.push({ x: bbox.x + bbox.w * (.33 + Math.random() * .38), y: bbox.y + bbox.h + 2 + Math.random() * 16,
                    g: sg * (30 + Math.random() * 30), rc: 6 + Math.random() * 4, age: 0, life: 1 + Math.random() * .8 });
    }
    for (const T of [FTYRE, RTYRE]) if (Math.random() < dt * 8) {   // tyre wakes: big, strong, unsteady eddies, from the contact patch up past the tyre's top
      const h = Math.random();
      tyreEddies.push({ x: T.x + T.rx * (.7 + .5 * Math.random()), y: T.y - T.ry * 1.2 + h * T.ry * 2.2,
                        g: (Math.random() < .5 ? -1 : 1) * (35 + Math.random() * 45) * (.7 + .6 * Math.abs(h - .5) * 2),   // strongest top and bottom
                        rc: 7 + Math.random() * 5, age: 0, life: 1 + Math.random() * .8, drift: .55 });
    }
    if (Math.random() < dt * 7)   // the driver's helmet and arms: bluff bodies, so the near-side smoke past them whips around
      // (they linger, drifting at 0.35 U, so they stir the smoke before it disappears behind the 118 panel)
      nearEddies.push({ x: 545 + Math.random() * 70, y: 360 + Math.random() * 70, g: (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 40),
                        rc: 7 + Math.random() * 3, age: 0, life: 1.2 + Math.random() * .8, drift: .35 });
    for (const list of [eddies, nearEddies, tyreEddies]) for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i], [u, v] = vel(e.x, e.y, false, true);
      const k = U / s * dt * (e.drift ?? .8); e.x += u * k; e.y += v * k; e.age += dt;
      if (e.age > e.life) list.splice(i, 1);
    }
    if (target) { wand.tx = target.x; wand.ty = target.y; } else idleWand();
    // two cascaded low-pass stages (~0.2 s lag): smooths jitter and starts/stops without a hard snap
    const k = 1 - Math.exp(-wdt * 10);
    wand.sx += (wand.tx - wand.sx) * k; wand.sy += (wand.ty - wand.sy) * k;
    wand.x += (wand.sx - wand.x) * k; wand.y += (wand.sy - wand.y) * k;
    const e0 = emit; emit += AIRSPEED;   // AIRSPEED puffs per frame per nozzle keeps the spacing along a streak unchanged
    streaks.forEach((a, k) => {
      const x = wand.x, y = wand.y + (k - (RAKE - 1) / 2) * SPACING, [fx, fy] = toF(x, y);
      for (let c = Math.floor(e0) + 1; c <= emit; c++) {
      // the lane is fixed at release; only the over lane can start inside the car (and is dropped there)
      const rayY = R => VP.y + (fy - VP.y) * (R.x - VP.x) / (fx - VP.x);
      const lane = rayY(LANE_OVER) < LANE_OVER.y ? 'over' : rayY(LANE_UNDER) >= LANE_UNDER.y ? 'under' : 'near';
      a.push({ x, y, age: 0, sp: 1, lane, tag: lane === 'under' && Math.random() >= SCATTER ? 'under' : lane === 'under' ? 'out' : 'in',
               ow: fx > FTYRE.x + FTYRE.rx + 2, dead: lane === 'over' && solidAt(fx, fy),
               ox: Math.random() + Math.random() - 1, oy: Math.random() + Math.random() - 1,
               fr: 1 - (c - e0) / AIRSPEED });   // released partway through the frame: travels only the rest of it
      }
      for (const p of a) {
        const dt = (p.fr ?? 1) * wdt * AIRSPEED; p.fr = undefined;
        p.age += dt; if (p.dead) continue;
        const [fx, fy] = toF(p.x, p.y);
        // outwash: as near-side smoke clears the front tyre, some of it is thrown outboard and stays there
        // (underbody smoke above the floor's lower edge meets the tyre too: the thrown-out share stays visible beside the undertray)
        if (p.lane !== 'over' && p.tag !== 'out' && !p.ow && fx > FTYRE.x + FTYRE.rx + 2) { p.ow = true; if (fy > 445 && fy < 513 && Math.random() < OUTWASH) p.tag = 'out'; }
        // a few near-side dots reaching the 118 panel spill round its outboard face instead of going into the wing
        if (p.lane === 'near' && p.tag === 'in' && !p.ep && !p.v && fx > 580) { p.ep = true; if (fy > 325 && fy < 476 && Math.random() < SPILL) p.tag = 'out'; }
        // the rear tyre's contact patch jets low smoke out sideways, where it stays in view
        if (p.lane !== 'over' && p.tag !== 'out' && !p.jt && fx > RTYRE.x - RTYRE.rx * .5) { p.jt = true; if (fy > RTYRE.y + RTYRE.ry * .3 && Math.random() < JET) p.tag = 'out'; }
        // speed eases toward the local value (~0.4 s), so dots blend in speed and colour instead of jumping.
        // In a vortex: picks up from the speed it arrived with, settling toward 1.2 U downstream.
        const goal = p.v ? 1.2 + (p.v.sp0 - 1.2) * Math.exp(-(p.v.s - p.v.s0) / 150) : speedAt(fx, fy, p.lane === 'near' ? speedNear : speed);
        p.sp += (goal - p.sp) * (1 - Math.exp(-dt / .4));
        if (p.v || capture(p)) spin(p, dt); else if (!helmet(p, dt)) advect(p, dt, FIELD[p.lane]);
        // vortex smoke wraps the near-side endplate's corner, in front of the car, so it doesn't collide with it
        if (p.x > W + 40 || p.y < -40 || p.y > H + 40 || (!p.v && p.lane === 'over' && solidAt(...toF(p.x, p.y)))) p.dead = true;
      }
      while (a.length && (a[0].age > LIFE || a[0].dead && a.length > 1 && a[1].dead)) a.shift();
    });
    emit -= Math.floor(emit);
    diffuse(dt);
  }

  // smoke diffuses: a dot that has drifted away from the rest (fewer than NB_MIN others within NB_R screen px)
  // thins out over ~FADE flow-seconds and is dropped; one that rejoins the smoke recovers.
  const NB_R = 12, NB_MIN = 4, FADE = 1.2;
  function diffuse(dt) {
    const G = new Map(), key = (gx, gy) => (gx + 512) * 4096 + gy + 512;
    for (const a of streaks) for (const p of a) if (!p.dead) {
      const k = key(Math.floor(p.x / NB_R), Math.floor(p.y / NB_R));
      let c = G.get(k); if (!c) G.set(k, c = []); c.push(p);
    }
    for (const c of G.values()) for (const p of c) {
      const gx = Math.floor(p.x / NB_R), gy = Math.floor(p.y / NB_R); let n = 0;
      search: for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const q = G.get(key(gx + i, gy + j)); if (!q) continue;
        for (const o of q) if (o !== p && (o.x - p.x) ** 2 + (o.y - p.y) ** 2 < NB_R * NB_R && ++n >= NB_MIN) break search;
      }
      p.a = n >= NB_MIN ? Math.min(1, (p.a ?? 1) + dt / .4) : (p.a ?? 1) - dt / FADE;
      if (p.a <= 0) p.dead = true;
    }
  }

  // smooth blue -> off-white -> red scale over SP_LO..SP_HI, in NB steps (finer than the eye separates on a 1.5 px dot)
  const N = 10, NB = 32, BLUE = [91, 156, 242], AMB = [236, 235, 230], RED = [239, 75, 69];
  const STYLE = [];
  for (let b = 0; b < NB; b++) {
    const S = SP_LO + (SP_HI - SP_LO) * b / (NB - 1), [A, B, k] = S < 1 ? [BLUE, AMB, (S - SP_LO) / (1 - SP_LO)] : [AMB, RED, (S - 1) / (SP_HI - 1)];
    const c = A.map((v, j) => Math.round(v + (B[j] - v) * k));
    for (let l = 0; l < N; l++) STYLE.push(`rgba(${c},${(l / N) * .95})`);
  }
  const bucket = S => Math.max(0, Math.min(NB - 1, Math.round((S - SP_LO) / (SP_HI - SP_LO) * (NB - 1))));

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0, W, H);
    // smoke dots, bucketed by colour and opacity, one fill per bucket
    // over-lane smoke goes behind the car; everything else in front of it, one layer per depth tag
    const paths = new Array(NB * N), L = { in: new Array(NB * N), under: new Array(NB * N), out: new Array(NB * N) }, used = {};
    for (const a of streaks) for (const p of a) {
      if (p.dead) continue;
      const f = (1 - p.age / LIFE) ** 1.4 * Math.min(1, p.age * 3) * (p.a ?? 1), lvl = Math.min(N - 1, (f * N) | 0); if (lvl <= 0) continue;
      // smoke diffuses: the stream thickens with age; outboard underbody stragglers scatter wider
      const d = (.4 + 2 * (1 - Math.exp(-p.age / 2))) * Math.max(1, s) * (p.lane === 'under' && p.tag === 'out' ? 3 : 1);
      const P = p.lane === 'over' && !p.v ? paths : L[p.tag], k = bucket(p.sp) * N + lvl;
      if (P !== paths) used[p.tag] = true;
      (P[k] ||= new Path2D()).rect(p.x + p.ox * d - .75, p.y + p.oy * d - .75, 1.5, 1.5);
    }
    paths.forEach((p, k) => { ctx.fillStyle = STYLE[k]; ctx.fill(p); });
    // car at full brightness, same transform as the photo, so it sits exactly where it was shot
    ctx.drawImage(img, off.x, off.y, FW * s, FH * s);
    // in front of the car, except where a near-side part covers smoke running inboard of it
    for (const tag of ['in', 'under']) {
      if (!used[tag]) continue;   // full-screen layer work only when it has smoke
      const c = LAYER[tag].getContext('2d'); c.clearRect(0, 0, W, H);
      L[tag].forEach((p, k) => { c.fillStyle = STYLE[k]; c.fill(p); });
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';   // opaque fill: erase fully
      for (const m of MASK[tag]) c.fill(m);   // one fill per part: overlapping subpaths of opposite winding would cancel
      c.globalCompositeOperation = 'source-over';
      ctx.drawImage(LAYER[tag], 0, 0, W, H);
    }
    L.out.forEach((p, k) => { ctx.fillStyle = STYLE[k]; ctx.fill(p); });
    // the rake itself: a short gold bar with nozzle dots
    ctx.fillStyle = '#fdb515';
    ctx.fillRect(wand.x - 1, wand.y - (RAKE - 1) / 2 * SPACING - 4, 2, (RAKE - 1) * SPACING + 8);
    for (let k = 0; k < RAKE; k++) { ctx.beginPath(); ctx.arc(wand.x + 2, wand.y + (k - (RAKE - 1) / 2) * SPACING, 1.8, 0, 7); ctx.fill(); }
  }

  let running = false, onScreen = true;
  // run the flow forward ~4 s without drawing, so a visitor lands on smoke that's already wrapped around the car
  function prewarm() { warm = false; for (let k = 0; k < 240; k++) step(1 / 60); }   // ~90 ms once
  function frame(now) {
    if (!onScreen) { running = false; return; }   // scrolled past the hero: stop until it's back
    if (warm && now - laidOut > 200) prewarm();   // not on every frame of a window drag
    const dt = Math.min(.05, (now - last) / 1000 || 1 / 60); last = now;
    step(dt); render();
    requestAnimationFrame(frame);
  }

  Promise.all([img.decode(), photo.decode(), document.fonts.ready]).then(() => {   // fonts change the headline height, which sets the car size on phones
    build(); buildAxis(); layout(); prewarm();   // first paint already has smoke
    addEventListener('resize', layout);
    const set = (x, y) => { const r = cv.getBoundingClientRect(); target = { x: x - r.left, y: y - r.top }; };
    hero.addEventListener('mousemove', e => set(e.clientX, e.clientY));
    hero.addEventListener('touchmove', e => set(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    // switching apps (cmd-tab) fires mouseleave with the cursor still inside the hero; only a real exit goes idle
    hero.addEventListener('mouseleave', e => {
      const r = hero.getBoundingClientRect(), inside = e.clientX > r.left + 2 && e.clientX < r.right - 2 && e.clientY > r.top + 2 && e.clientY < r.bottom - 2;
      if (!inside) target = null;
    });
    if (reduce) { render(); addEventListener('resize', () => { prewarm(); render(); }); }   // one still frame
    else new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    }).observe(hero);
  });
})();
