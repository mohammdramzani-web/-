/* موتور اسکن شماره کارت (داخل Web Worker) — بر پایه‌ی پروژه‌ی CardNumber-DeepOCR (MIT) ساخته‌ی Fatemeh Askari
   مراحل: پیدا کردن کارت ← صاف کردن ← پیدا کردن نوار شماره ← جدا کردن رقم‌ها ← مدل LeNet ← اصلاح با Luhn و پیش‌شماره بانک‌ها */
importScripts('ocr-model.js');
(() => {
'use strict';
let BINS = [], DBG = [];

/* ---------- مدل ارقام (LeNet-5) بدون هیچ کتابخانه‌ای ---------- */
const f32 = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); };
let M = null;
function model() {
  if (M) return M;
  const W = self.LENET_W;
  M = { c1w: f32(W.c1w), c1b: f32(W.c1b), c2w: f32(W.c2w), c2b: f32(W.c2b), d1w: f32(W.d1w), d1b: f32(W.d1b), d2w: f32(W.d2w), d2b: f32(W.d2b), d3w: f32(W.d3w), d3b: f32(W.d3b) };
  return M;
}
function lenet(x) { // x: Float32Array(28*28) بین ۰ و ۱
  const m = model();
  const c1 = new Float32Array(24 * 24 * 6);
  for (let oy = 0; oy < 24; oy++) for (let ox = 0; ox < 24; ox++) for (let o = 0; o < 6; o++) {
    let s = m.c1b[o];
    for (let ky = 0; ky < 5; ky++) for (let kx = 0; kx < 5; kx++) s += x[(oy + ky) * 28 + ox + kx] * m.c1w[(ky * 5 + kx) * 6 + o];
    c1[(oy * 24 + ox) * 6 + o] = s > 0 ? s : 0;
  }
  const p1 = new Float32Array(12 * 12 * 6);
  for (let y = 0; y < 12; y++) for (let xx = 0; xx < 12; xx++) for (let c = 0; c < 6; c++) {
    const a = (y * 2 * 24 + xx * 2) * 6 + c;
    p1[(y * 12 + xx) * 6 + c] = Math.max(c1[a], c1[a + 6], c1[a + 24 * 6], c1[a + 24 * 6 + 6]);
  }
  const c2 = new Float32Array(8 * 8 * 16);
  for (let oy = 0; oy < 8; oy++) for (let ox = 0; ox < 8; ox++) for (let o = 0; o < 16; o++) {
    let s = m.c2b[o];
    for (let ky = 0; ky < 5; ky++) for (let kx = 0; kx < 5; kx++) for (let c = 0; c < 6; c++)
      s += p1[((oy + ky) * 12 + ox + kx) * 6 + c] * m.c2w[((ky * 5 + kx) * 6 + c) * 16 + o];
    c2[(oy * 8 + ox) * 16 + o] = s > 0 ? s : 0;
  }
  const p2 = new Float32Array(256);
  for (let y = 0; y < 4; y++) for (let xx = 0; xx < 4; xx++) for (let c = 0; c < 16; c++) {
    const a = (y * 2 * 8 + xx * 2) * 16 + c;
    p2[(y * 4 + xx) * 16 + c] = Math.max(c2[a], c2[a + 16], c2[a + 8 * 16], c2[a + 8 * 16 + 16]);
  }
  const dense = (inp, w, b, n, relu) => {
    const out = new Float32Array(n);
    for (let j = 0; j < n; j++) { let s = b[j]; for (let i = 0; i < inp.length; i++) s += inp[i] * w[i * n + j]; out[j] = relu ? (s > 0 ? s : 0) : s; }
    return out;
  };
  const z = dense(dense(dense(p2, m.d1w, m.d1b, 120, true), m.d2w, m.d2b, 84, true), m.d3w, m.d3b, 10, false);
  let mx = -1e9; z.forEach(v => { if (v > mx) mx = v; });
  let sum = 0; const e = Array.from(z, v => { const t = Math.exp(v - mx); sum += t; return t; });
  return e.map(v => v / sum);
}

/* ---------- رمزگشایی با Luhn و پیش‌شماره بانک‌ها ---------- */
const contrib = (i, d) => (i % 2 === 0 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : d);
function dp(LP, start, state0) {
  const n = LP.length, NEG = -1e18;
  const best = Array.from({ length: n + 1 }, () => new Array(10).fill(NEG)), back = Array.from({ length: n + 1 }, () => new Array(10).fill(null));
  best[start][state0] = 0;
  for (let i = start; i < n; i++) for (let s = 0; s < 10; s++) {
    if (best[i][s] <= NEG / 2) continue;
    for (let d = 0; d < 10; d++) {
      const ns = (s + contrib(i, d)) % 10, v = best[i][s] + LP[i][d];
      if (v > best[i + 1][ns]) { best[i + 1][ns] = v; back[i + 1][ns] = [s, d]; }
    }
  }
  if (best[n][0] <= NEG / 2) return null;
  const ds = []; let s = 0;
  for (let i = n; i > start; i--) { const [ps, d] = back[i][s]; ds.push(d); s = ps; }
  return { lp: best[n][0], digits: ds.reverse() };
}
function decode(P) { // P: آرایه‌ی ۱۶×۱۰ از احتمال‌ها
  const LP = P.map(r => r.map(p => Math.log(Math.max(p, 1e-6))));
  const raw = P.map(r => r.indexOf(Math.max(...r)));
  const luhnOk = ds => { let s = 0; ds.forEach((d, i) => s += contrib(i, d)); return s % 10 === 0; };
  const bins = BINS;
  const binOf = ds => ds.slice(0, 6).join('');
  const A = dp(LP, 0, 0);
  let B = null;
  for (const b of bins) {
    const pre = b.split('').map(Number);
    const lp = pre.reduce((a, d, i) => a + LP[i][d], 0), st = pre.reduce((a, d, i) => a + contrib(i, d), 0) % 10;
    const r = dp(LP, 6, st); if (!r) continue;
    const tot = lp + r.lp;
    if (!B || tot > B.lp) B = { lp: tot, digits: pre.concat(r.digits) };
  }
  let pick = A;
  if (B && (!A || B.lp > A.lp - 5)) pick = B;       // اگه پیش‌شماره‌ی شناخته‌شده خیلی دور از خوانش مدل نبود، همونو بپذیر
  if (!pick) return null;
  const known = bins.includes(binOf(pick.digits));
  const changed = pick.digits.map((d, i) => d !== raw[i]);
  const conf = P.reduce((a, r) => a + Math.max(...r), 0) / P.length;
  return { digits: pick.digits, raw, changed, lp: pick.lp, conf, luhn: luhnOk(pick.digits), rawLuhn: luhnOk(raw), knownBin: known };
}

/* ---------- OpenCV.js ---------- */
// نکته: شیء cv خودش «then» داره و اگه مستقیم resolve یا await بشه، برای همیشه گیر می‌کنه. پس توی یه جعبه برش می‌گردونیم.
let cvP = null;
function loadCV() {
  if (cvP) return cvP;
  cvP = new Promise((resolve, reject) => {
    try {
      importScripts('opencv.js');
      const c = self.cv;
      if (c && c.Mat) return resolve({ cv: c });
      c.onRuntimeInitialized = () => resolve({ cv: self.cv });
    } catch (e) { cvP = null; reject(e); }
  });
  return cvP;
}

/* ---------- مراحل پردازش تصویر (همان روش پروژه) ---------- */
function reorder(p) { // p: [[x,y]×۴] → بالا‌چپ، بالا‌راست، پایین‌راست، پایین‌چپ
  const sum = p.map(([x, y]) => x + y), diff = p.map(([x, y]) => y - x);
  return [p[sum.indexOf(Math.min(...sum))], p[diff.indexOf(Math.min(...diff))], p[sum.indexOf(Math.max(...sum))], p[diff.indexOf(Math.max(...diff))]];
}
function warp(cv, src, pts, tmp) {
  const T = m => { tmp.push(m); return m; };
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const w = Math.max(d(pts[0], pts[1]), d(pts[3], pts[2])) | 0, h = Math.max(d(pts[0], pts[3]), d(pts[1], pts[2])) | 0;
  if (w < 100 || h < 60) return null;
  const sm = T(cv.matFromArray(4, 1, cv.CV_32FC2, pts.flat())), dm = T(cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, w - 1, 0, w - 1, h - 1, 0, h - 1]));
  const M = T(cv.getPerspectiveTransform(sm, dm)), out = new cv.Mat();
  cv.warpPerspective(src, out, M, new cv.Size(w, h));
  return out;
}
const aspectOK = (w, h) => { const r = Math.max(w, h) / Math.max(1, Math.min(w, h)); return r > 1.3 && r < 1.9; };
// روش خود پروژه: Canny روی خروجی adaptiveThreshold و بزرگ‌ترین چهارضلعی
function extractProject(cv, src, tmp) {
  const T = m => { tmp.push(m); return m; };
  const gray = T(new cv.Mat()); cv.cvtColor(src, gray, cv.COLOR_BGR2GRAY);
  const bil = T(new cv.Mat()); cv.bilateralFilter(gray, bil, 10, 10, 10);
  const th = T(new cv.Mat()); cv.adaptiveThreshold(bil, th, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, 5, 2);
  const ed = T(new cv.Mat()); cv.Canny(th, ed, 50, 60, 3);
  const k = T(cv.Mat.ones(5, 5, cv.CV_8U)), dil = T(new cv.Mat());
  cv.dilate(ed, dil, k, new cv.Point(-1, -1), 1);
  const cs = T(new cv.MatVector()), hi = T(new cv.Mat());
  cv.findContours(dil, cs, hi, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
  let best = null, maxA = 0;
  for (let i = 0; i < cs.size(); i++) {
    const c = cs.get(i), ap = new cv.Mat();
    cv.approxPolyDP(c, ap, 0.02 * cv.arcLength(c, true), true);
    const a = cv.contourArea(c);
    if (ap.rows === 4 && a > maxA) { maxA = a; best = Array.from(ap.data32S); }
    ap.delete(); c.delete();
  }
  if (!best || maxA < src.rows * src.cols * 0.12) return null;
  const pts = reorder([[best[0], best[1]], [best[2], best[3]], [best[4], best[5]], [best[6], best[7]]]);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (!aspectOK(d(pts[0], pts[1]), d(pts[0], pts[3]))) return null;
  return warp(cv, src, pts, tmp);
}
// روش مقاوم‌تر (اضافه‌شده): محو کردن نویز، Canny خودکار، و کوچک‌ترین مستطیل چرخیده‌ی دور کارت (برای گوشه‌های گرد هم کار می‌کنه)
function extractRobust(cv, src, tmp) {
  const T = m => { tmp.push(m); return m; };
  const gray = T(new cv.Mat()); cv.cvtColor(src, gray, cv.COLOR_BGR2GRAY);
  const bl = T(new cv.Mat()); cv.GaussianBlur(gray, bl, new cv.Size(7, 7), 0);
  const samp = []; for (let i = 0; i < bl.data.length; i += 97) samp.push(bl.data[i]);
  samp.sort((a, b) => a - b);
  const med = samp[samp.length >> 1], lo = Math.max(12, 0.5 * med), hi = Math.min(250, Math.max(60, 1.2 * med));
  const ed = T(new cv.Mat()); cv.Canny(bl, ed, lo, hi, 3);
  const k = T(cv.Mat.ones(3, 3, cv.CV_8U)), dil = T(new cv.Mat());
  cv.dilate(ed, dil, k, new cv.Point(-1, -1), 2);
  const cs = T(new cv.MatVector()), hi2 = T(new cv.Mat());
  cv.findContours(dil, cs, hi2, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
  let best = null, bestA = 0; const total = src.rows * src.cols;
  for (let i = 0; i < cs.size(); i++) {
    const c = cs.get(i), a = cv.contourArea(c);
    if (a > total * 0.1 && a > bestA) {
      const rr = cv.minAreaRect(c), ra = rr.size.width * rr.size.height;
      if (ra > 0 && a / ra > 0.8 && aspectOK(rr.size.width, rr.size.height)) { best = rr; bestA = a; }
    }
    c.delete();
  }
  if (!best) return null;
  const pts = reorder(cv.RotatedRect.points(best).map(p => [p.x, p.y]));
  return warp(cv, src, pts, tmp);
}
function improve(cv, img, tmp) {
  const T = m => { tmp.push(m); return m; };
  const kern = T(cv.matFromArray(3, 3, cv.CV_32F, [-1, -1, -1, -1, 9, -1, -1, -1, -1]));
  const sh = T(new cv.Mat()); cv.filter2D(img, sh, -1, kern);
  const hsv = T(new cv.Mat()); cv.cvtColor(sh, hsv, cv.COLOR_BGR2HSV);
  const px = hsv.data, n = hsv.rows * hsv.cols;
  for (let i = 0; i < n; i++) {
    const s = px[i * 3 + 1], v = px[i * 3 + 2];
    px[i * 3 + 1] = s > 215 ? 255 : s + 35;
    px[i * 3 + 2] = v > 215 ? 255 : v + 30;
  }
  const out = new cv.Mat(); cv.cvtColor(hsv, out, cv.COLOR_HSV2BGR);
  return out;
}
function stripCandidates(cv, card, tmp) { // چند نوار نوشته‌ی پهن در نیمه‌ی پایینی کارت
  const T = m => { tmp.push(m); return m; };
  const W = 1218, H = 788;
  const imp = T(improve(cv, card, tmp)), big = T(new cv.Mat()), ss = new cv.Mat();
  cv.resize(imp, big, new cv.Size(W, H), 0, 0, cv.INTER_LINEAR);
  cv.resize(card, ss, new cv.Size(W, H), 0, 0, cv.INTER_LINEAR);
  const g = T(new cv.Mat()); cv.cvtColor(big, g, cv.COLOR_BGR2GRAY);
  const sob = T(new cv.Mat()); cv.Sobel(g, sob, cv.CV_8U, 1, 0, 3);
  const bin = T(new cv.Mat()); cv.threshold(sob, bin, 100, 255, cv.THRESH_BINARY);
  const B = 16;                                  // لبه‌ی خود کارت نباید با نوشته‌ها قاطی بشه
  cv.rectangle(bin, new cv.Point(0, 0), new cv.Point(W - 1, B), new cv.Scalar(0), -1);
  cv.rectangle(bin, new cv.Point(0, H - 1 - B), new cv.Point(W - 1, H - 1), new cv.Scalar(0), -1);
  cv.rectangle(bin, new cv.Point(0, 0), new cv.Point(B, H - 1), new cv.Scalar(0), -1);
  cv.rectangle(bin, new cv.Point(W - 1 - B, 0), new cv.Point(W - 1, H - 1), new cv.Scalar(0), -1);
  const k1 = T(cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(1, 4))), op = T(new cv.Mat());
  cv.morphologyEx(bin, op, cv.MORPH_OPEN, k1);
  const k2 = T(cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(90, 10))), cl = T(new cv.Mat());
  cv.morphologyEx(op, cl, cv.MORPH_CLOSE, k2);
  const cs = T(new cv.MatVector()), hi = T(new cv.Mat());
  cv.findContours(cl, cs, hi, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
  const rects = [];
  for (let i = 0; i < cs.size(); i++) {
    const c = cs.get(i), r = cv.boundingRect(c); c.delete();
    let x = r.x - 10, y = r.y - 10, w = r.width + 10, h = r.height + 10;
    if (y + h > H * 0.5) {
      x = Math.max(0, x); y = Math.max(0, y); w = Math.min(w, W - x); h = Math.min(h, H - y);
      const asp = w / h;                         // نوار شماره: باریک و بلند و تقریباً به پهنای کارت
      if (w > W * 0.4 && h > H * 0.03 && h < H * 0.22 && asp > 4.5 && asp < 22) {
        const px = 34;                           // لبه‌ی نوار گاهی وسط اولین/آخرین رقم می‌افته؛ دو طرف رو بازتر می‌کنیم
        const x0 = Math.max(0, x - px), x1 = Math.min(W, x + w + px);
        rects.push({ x: x0, y, w: x1 - x0, h });
      }
    }
  }
  rects.sort((a, b) => b.w - a.w);
  const out = rects.slice(0, 4).map(r => { const roi = ss.roi(new cv.Rect(r.x, r.y, r.w, r.h)), cl2 = roi.clone(); roi.delete(); return cl2; });
  ss.delete();
  return out;
}
function splitDigits(cv, strip, tmp) {
  const T = m => { tmp.push(m); return m; };
  const rs = T(new cv.Mat()); cv.resize(strip, rs, new cv.Size(1071, 79), 0, 0, cv.INTER_LINEAR);
  const g = T(new cv.Mat()); cv.cvtColor(rs, g, cv.COLOR_BGR2GRAY);
  let th = T(new cv.Mat()); cv.threshold(g, th, 0, 255, cv.THRESH_BINARY_INV | cv.THRESH_OTSU);
  if (cv.countNonZero(th) > 0.5 * th.rows * th.cols) { const inv = T(new cv.Mat()); cv.bitwise_not(th, inv); th = inv; }   // نوشته‌ی روشن روی کارت تیره
  const k = T(cv.Mat.ones(3, 3, cv.CV_8U)), er = T(new cv.Mat()); cv.erode(th, er, k, new cv.Point(-1, -1), 1);
  const cs = T(new cv.MatVector()), hi = T(new cv.Mat());
  cv.findContours(er, cs, hi, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
  let boxes = [];
  for (let i = 0; i < cs.size(); i++) {
    const c = cs.get(i), r = cv.boundingRect(c); c.delete();
    if (r.height >= 0.35 * 79 && r.width >= 6 && !(r.y <= 1 && r.y + r.height >= 78)) boxes.push(r);   // چیزی که از بالا تا پایین نوار کشیده شده، رقم نیست
  }
  if (boxes.length >= 8) {                       // رقم‌های یک نوار هم‌قدند؛ بقیه نویز هستن
    const hs = boxes.map(b => b.height).sort((a, b) => a - b), med = hs[hs.length >> 1];
    boxes = boxes.filter(b => b.height >= 0.7 * med && b.height <= 1.3 * med);
  }
  while (boxes.length > 16) { let mi = 0; boxes.forEach((b, i) => { if (b.width * b.height < boxes[mi].width * boxes[mi].height) mi = i; }); boxes.splice(mi, 1); }
  boxes.sort((a, b) => a.x - b.x);
  return boxes.map(r => {
    const roi = er.roi(r), pad = new cv.Mat(), sm = new cv.Mat();
    cv.copyMakeBorder(roi, pad, 25, 25, 25, 25, cv.BORDER_CONSTANT, new cv.Scalar(0));
    cv.resize(pad, sm, new cv.Size(28, 28), 0, 0, cv.INTER_LINEAR);
    const x = new Float32Array(784); for (let i = 0; i < 784; i++) x[i] = sm.data[i] / 255;
    roi.delete(); pad.delete(); sm.delete();
    return x;
  });
}
function matToPreview(cv, mat) {
  const rgba = new cv.Mat(); cv.cvtColor(mat, rgba, cv.COLOR_BGR2RGBA);
  const out = { w: rgba.cols, h: rgba.rows, data: new Uint8ClampedArray(rgba.data).buffer };
  rgba.delete(); return out;
}
function rotate(cv, m, code) { const o = new cv.Mat(); cv.rotate(m, o, code); return o; }

function bufToMat(cv, w, h, buf) {
  const rgba = new cv.Mat(h, w, cv.CV_8UC4), bgr = new cv.Mat();
  rgba.data.set(new Uint8ClampedArray(buf));
  cv.cvtColor(rgba, bgr, cv.COLOR_RGBA2BGR); rgba.delete();
  return bgr;
}

/* ---------- ورودی اصلی ---------- */
async function scan(msg, onStatus) {
  onStatus('load');
  const { cv } = await loadCV();
  onStatus('read');
  const tmp = [], bgr = bufToMat(cv, msg.w, msg.h, msg.buf);
  let best = null;
  try {
    const bases = [], names = [];
    const c1 = msg.fast ? null : extractProject(cv, bgr, tmp); if (c1) { bases.push(c1); names.push('project'); }
    const c2 = extractRobust(cv, bgr, tmp); if (c2) { bases.push(c2); names.push('robust'); }
    bases.push(bgr.clone()); names.push('full');
    DBG.push({ found: names.slice(), sizes: bases.map(b => b.cols + 'x' + b.rows) });                       // اگه کارت پیدا نشد یا عکس از قبل بریده شده بود
    const tries = [];
    for (const base of bases) {
      const rots = msg.fast ? [null] : [null, cv.ROTATE_180];
      if (base.cols < base.rows) rots.push(cv.ROTATE_90_CLOCKWISE, cv.ROTATE_90_COUNTERCLOCKWISE);
      for (const rc of rots) tries.push(rc === null ? base : rotate(cv, base, rc));
    }
    for (const img of tries) {
      const t2 = [];
      try {
        const cands = stripCandidates(cv, img, t2);
        cands.forEach(c => t2.push(c));
        DBG.push({ img: img.cols + 'x' + img.rows, cands: cands.map(c => c.cols + 'x' + c.rows) });
        for (const strip of cands) {
          const digs = splitDigits(cv, strip, t2);
          DBG.push({ digits: digs.length });
          if (digs.length !== 16) continue;
          const dec = decode(digs.map(lenet));
          if (!dec) continue;
          DBG.push({ dec: dec.digits.join(''), raw: dec.raw.join(''), conf: +dec.conf.toFixed(2), changed: dec.changed.filter(Boolean).length });
          const nCh = dec.changed.filter(Boolean).length;
          const okRead = dec.knownBin && nCh <= 2 && dec.conf >= 0.55;   // پیش‌شماره‌ی ناشناخته یعنی احتمالاً خوانش غلطه
          if (!okRead) continue;                      // خوانش مشکوک: ترجیح می‌دیم هیچی نشون ندیم تا یه عدد غلط
          const score = dec.lp + (dec.knownBin ? 3 : 0);
          if (!best || score > best.score) best = { ...dec, score, preview: matToPreview(cv, strip) };
          break;
        }
      } finally { t2.forEach(m => m.delete && m.delete()); }
    }
    tries.forEach(m => { if (!bases.includes(m)) m.delete(); });
    bases.forEach(m => m.delete());
  } finally { tmp.forEach(m => m.delete && m.delete()); bgr.delete(); }
  if (!best) return msg.debug ? { none: true, dbg: DBG.splice(0) } : null;
  const dbg = msg.debug ? DBG.splice(0) : (DBG.length = 0, null);
  return { dbg, number: best.digits.join(''), changed: best.changed, luhn: best.luhn, knownBin: best.knownBin, fixed: best.changed.some(Boolean), preview: best.preview };
}

self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.type === 'warm') { await loadCV(); return self.postMessage({ type: 'warm', id: m.id }); }
    if (m.type === 'lenet') { BINS = m.bins || []; return self.postMessage({ type: 'lenet', id: m.id, probs: m.x.map(x => lenet(new Float32Array(x))) , dec: decode(m.x.map(x => lenet(new Float32Array(x)))) }); }
    BINS = m.bins || [];
    const r = await scan(m, s => self.postMessage({ type: 'status', id: m.id, s }));
    const tr = r && r.preview ? [r.preview.data] : [];
    self.postMessage({ type: 'result', id: m.id, r }, tr);
  } catch (err) { self.postMessage({ type: 'error', id: m.id, err: String(err && err.message || err) }); }
};
})();
