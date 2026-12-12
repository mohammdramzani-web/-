/* اسکن شماره کارت — بر پایه‌ی پروژه‌ی CardNumber-DeepOCR (MIT) ساخته‌ی Fatemeh Askari
   کار سنگین توی ocr-worker.js و در پس‌زمینه انجام می‌شه تا برنامه قفل نکنه. */
(() => {
'use strict';
let worker = null, seq = 0;
const pending = new Map();
function getWorker() {
  if (worker) return worker;
  worker = new Worker('ocr-worker.js');
  worker.onmessage = e => {
    const m = e.data, p = pending.get(m.id); if (!p) return;
    if (m.type === 'status') return p.onStatus && p.onStatus(m.s);
    pending.delete(m.id);
    m.type === 'error' ? p.reject(new Error(m.err)) : p.resolve(m);
  };
  worker.onerror = e => { pending.forEach(p => p.reject(new Error('worker'))); pending.clear(); worker = null; };
  return worker;
}
const bins = () => [...new Set((window.BANKS || []).flatMap(b => b.bins.map(x => x.slice(0, 6))))];
function call(msg, transfer, onStatus) {
  return new Promise((resolve, reject) => {
    const id = ++seq; pending.set(id, { resolve, reject, onStatus });
    getWorker().postMessage({ ...msg, id, bins: bins() }, transfer || []);
  });
}
async function fileToPixels(file) {
  let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = await createImageBitmap(file); }
  const sc = Math.min(1, 1200 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();
  return { w, h, buf: g.getImageData(0, 0, w, h).data.buffer };
}
async function scanPixels(px, opts, onStatus) {
  opts = opts || {};
  const m = await call({ type: 'scan', w: px.w, h: px.h, buf: px.buf, debug: !!opts.debug, fast: !!opts.fast }, [px.buf], onStatus);
  const r = m.r; if (!r) return null;
  if (r.none) return r;
  const pv = r.preview, c = document.createElement('canvas'); c.width = pv.w; c.height = pv.h;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pv.data), pv.w, pv.h), 0, 0);
  r.preview = c.toDataURL('image/jpeg', 0.85);
  return r;
}
async function scan(file, onStatus, debug) { return scanPixels(await fileToPixels(file), { debug }, onStatus); }
const warm = () => call({ type: 'warm' }).catch(() => {});
async function _model(x) { const m = await call({ type: 'lenet', x }); return m; }
window.CardOCR = { scan, scanPixels, warm, _model };
})();
