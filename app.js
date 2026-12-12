(() => {
'use strict';

/* ================= ابزارها ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';
const faD = s => String(s).replace(/\d/g, d => FA[d]);
const enD = s => String(s).replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => AR.indexOf(d));
const onlyDigits = s => enD(s).replace(/\D/g, '');
const grp = s => s.replace(/(.{4})(?=.)/g, '$1 ');
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const P = {
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cards: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  settings: '<path d="M3 6h12M19.2 6H21M3 12h2.8M10.2 12H21M3 18h8.8M16.2 18H21"/><circle cx="17" cy="6" r="2.2"/><circle cx="8" cy="12" r="2.2"/><circle cx="14" cy="18" r="2.2"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 7.6C3.9 9.3 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  down: '<path d="M12 3v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  up: '<path d="M12 16V4M7 8l5-5 5 5"/><path d="M4 20h16"/>',
  back: '<path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M13 9.5l5 5M18 9.5l-5 5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  camera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
  finger: '<path d="M12 11v3.5c0 2-.8 3.9-2.2 5.3"/><path d="M8 20.5c1.7-1.7 2.8-4 2.9-6.4"/><path d="M15.2 20.4c.9-1.3 1.5-2.8 1.7-4.4"/><path d="M5 9.5a7.2 7.2 0 0 1 14 1.5c0 1.5-.1 3-.4 4.4"/><path d="M8.5 11a3.5 3.5 0 0 1 7 .2c0 .8 0 1.7-.1 2.5"/><path d="M4 14c0-1.2 0-2.2.3-3.2"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.2 1-1.2 1.8M12 17h.01"/>'
};
const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ================= داده بانک‌ها ================= */
const BANKS = window.BANKS || [];
const byId = Object.fromEntries(BANKS.map(b => [b.id, b]));
const logoCache = {};
function logoURL(id) {
  if (logoCache[id]) return logoCache[id];
  const svg = (window.LOGOS || {})[id];
  if (!svg) return '';
  return (logoCache[id] = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return `rgb(${r},${g},${b})`;
}
function detectBanks(digits) {
  if (digits.length < 6) return { status: 'short', list: [] };
  let m = BANKS.filter(b => b.bins.some(x => x.length === 8 && digits.startsWith(x)));
  if (!m.length) { const p = digits.slice(0, 6); m = BANKS.filter(b => b.bins.some(x => x.length === 6 && x === p)); }
  if (m.length === 1) return { status: 'one', list: m };
  if (m.length > 1) return { status: 'many', list: m };
  return { status: 'none', list: [] };
}
function luhn(s) {
  let sum = 0, alt = false;
  for (let i = s.length - 1; i >= 0; i--) { let n = +s[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; }
  return sum % 10 === 0;
}
function shebaOk(d24) {
  const s = 'IR' + d24, r = s.slice(4) + '1827' + s.slice(2, 4);
  let rem = 0;
  for (const ch of r) rem = (rem * 10 + +ch) % 97;
  return rem === 1;
}

/* ================= وضعیت و تنظیمات ================= */
const VK = 'bankdooni.vault', SK = 'bankdooni.settings', FK = 'bankdooni.fails';
const S = {
  cards: [], profile: {}, meta: {}, key: null, salt: null, view: 'cards', query: '',
  set: { theme: 'ocean', blur: 22, alpha: 0.22, fs: 1, motion: true, tilt: true, mask: false, autolock: 30 }
};
try { Object.assign(S.set, JSON.parse(localStorage.getItem(SK) || '{}')); } catch (e) { /* ignore */ }
const saveSettings = () => localStorage.setItem(SK, JSON.stringify(S.set));
function applySettings() {
  const r = document.documentElement, s = S.set;
  r.dataset.theme = s.theme;
  r.dataset.motion = s.motion ? 'on' : 'off';
  r.style.setProperty('--blur', s.blur + 'px');
  r.style.setProperty('--glass-hi', (s.alpha + 0.1).toFixed(2));
  r.style.setProperty('--glass-lo', Math.max(0.03, s.alpha - 0.08).toFixed(2));
  r.style.setProperty('--fs', s.fs);
  const th = { ocean: '#1982FF', violet: '#7B5CFF', emerald: '#10B27F', sunset: '#FF7A59', graphite: '#46506A' }[s.theme];
  $('meta[name=theme-color]').content = th;
}

/* ================= رمزنگاری ================= */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pin, salt) {
  const km = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
  return { iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}
async function unseal(key, v) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, key, unb64(v.ct));
  return JSON.parse(dec.decode(pt));
}
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const newMasterKey = () => crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
const importMaster = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']);
async function encBytes(key, u8) { const iv = rnd(12); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, u8); return { iv: b64(iv), ct: b64(new Uint8Array(ct)) }; }
async function decBytes(key, box) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct))); }
async function wrapMaster(wrapper, K) { return encBytes(wrapper, new Uint8Array(await crypto.subtle.exportKey('raw', K))); }
// نسخه‌ی ۲: داده با یه کلید اصلی رمز می‌شه و کلید اصلی با رمز ۴ رقمی (و اگه فعال باشه، اثر انگشت) قفل می‌شه
async function openVault(v, pin) {
  const kp = await deriveKey(pin, unb64(v.salt));
  if (v.v === 2) { const K = await importMaster(await decBytes(kp, v.wrap)); return { K, data: await unseal(K, v), wrap: v.wrap }; }
  const data = await unseal(kp, v);                 // نسخه‌ی قدیمی: کلید مستقیم از رمز ساخته می‌شد
  const K = await newMasterKey();
  return { K, data, wrap: await wrapMaster(kp, K), migrated: true };
}
let saving = Promise.resolve();
function persist() {
  saving = saving.then(async () => {
    if (!S.key) return;
    const box = await seal(S.key, { cards: S.cards, profile: S.profile, meta: S.meta });
    localStorage.setItem(VK, JSON.stringify({ v: 2, salt: S.salt, wrap: S.wrap, ...box }));
  });
  return saving;
}

/* ================= پیام کوتاه ================= */
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ================= لایه‌ها (برگه‌ها) ================= */
const stack = [];
function openLayer(id) {
  if (!stack.includes(id)) stack.push(id);
  $('#' + id).classList.add('open');
}
function closeLayer(id) {
  const i = stack.indexOf(id);
  if (i >= 0) stack.splice(i, 1);
  $('#' + id).classList.remove('open');
}
function closeAllLayers() { [...stack].forEach(closeLayer); }
$$('.layer').forEach(l => {
  $$('[data-close]', l).forEach(el => el.addEventListener('click', () => closeLayer(l.id)));
  const panel = $('.panel', l), grab = $('.grab', l);
  if (!panel || !grab) return;
  let y0 = null, dy = 0;
  grab.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; grab.setPointerCapture(e.pointerId); panel.style.transition = 'none'; });
  grab.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
  const end = () => { if (y0 === null) return; y0 = null; panel.style.transition = ''; panel.style.transform = ''; if (dy > 90) closeLayer(l.id); };
  grab.addEventListener('pointerup', end); grab.addEventListener('pointercancel', end);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && stack.length) closeLayer(stack[stack.length - 1]);
  if (activePad) {
    if (/^[0-9]$/.test(e.key)) activePad.push(e.key);
    else if (e.key === 'Backspace') activePad.del();
  }
});

/* ================= صفحه‌کلید رمز ================= */
let activePad = null;
function makePad(root, onDone) {
  root.innerHTML = `<div class="padwrap"><div class="dots">${'<i></i>'.repeat(4)}</div><div class="pad">${
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="key" type="button" data-k="${n}">${faD(n)}</button>`).join('')
  }<span></span><button class="key" type="button" data-k="0">${faD(0)}</button><button class="key ghost" type="button" data-k="del" aria-label="پاک کردن">${ic('back', 26)}</button></div></div>`;
  const wrap = $('.padwrap', root), dotsEl = $('.dots', root), dots = $$('.dots i', root);
  let v = '', busy = false, off = false;
  const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
  const api = {
    push(k) {
      if (busy || off || v.length >= 4) return;
      v += k; paint();
      if (v.length === 4) { busy = true; setTimeout(async () => { try { await onDone(v); } finally { busy = false; } }, 140); }
    },
    del() { if (busy || off) return; v = v.slice(0, -1); paint(); },
    clear() { v = ''; paint(); },
    shake() { dotsEl.classList.remove('shake'); void dotsEl.offsetWidth; dotsEl.classList.add('shake'); if (navigator.vibrate) navigator.vibrate(70); },
    disable(b) { off = b; wrap.classList.toggle('disabled', b); }
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('.key'); if (!b) return;
    b.dataset.k === 'del' ? api.del() : api.push(b.dataset.k);
  });
  return api;
}

/* ================= قفل ================= */
const getFails = () => { try { return JSON.parse(localStorage.getItem(FK)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } };
const setFails = f => localStorage.setItem(FK, JSON.stringify(f));
let lockMode = 'unlock', tmpPin = '', lockTimer = null;
const lockPad = makePad($('#lockPad'), pin => onLockPin(pin));
const lockSub = $('#lockSub'), lockMsg = $('#lockMsg');

function setLockTexts() {
  const m = {
    unlock: ['رمز ۴ رقمی‌ت رو وارد کن', ''],
    setup1: ['یه رمز ۴ رقمی انتخاب کن', 'این رمز قابل بازیابی نیست. اگه فراموشش کنی، فقط با پاک کردن اطلاعات می‌تونی دوباره شروع کنی.'],
    setup2: ['رمز رو دوباره وارد کن', '']
  }[lockMode];
  lockSub.textContent = m[0]; lockMsg.textContent = m[1];
  $('#forgot').hidden = lockMode !== 'unlock';
}
function startLockout() {
  const f = getFails();
  clearInterval(lockTimer);
  const tick = () => {
    const left = Math.ceil((f.until - Date.now()) / 1000);
    if (left <= 0) { clearInterval(lockTimer); lockPad.disable(false); lockMsg.textContent = ''; return; }
    lockPad.disable(true);
    lockMsg.textContent = `چند بار رمز رو اشتباه زدی. ${faD(left)} ثانیه دیگه دوباره امتحان کن.`;
  };
  tick(); lockTimer = setInterval(tick, 1000);
}
function showLock(auto) {
  stopCamera(); $('#camBody').replaceChildren();
  S.key = null; S.cards = []; S.salt = null; S.wrap = null; S.profile = {}; S.meta = {};
  closeAllLayers();
  $('#cardList').replaceChildren(); $('#detailBody').replaceChildren(); $('#addBody').replaceChildren(); $('#shareBody').replaceChildren(); $('#scanBody').replaceChildren(); $('#profileBody').replaceChildren(); $('#tourBody').replaceChildren(); $('#view-settings').replaceChildren();
  document.body.dataset.state = 'lock';
  activePad = lockPad;
  lockMode = localStorage.getItem(VK) ? 'unlock' : 'setup1';
  tmpPin = ''; lockPad.clear(); setLockTexts();
  if (getFails().until > Date.now()) startLockout();
  const bio = $('#bioBtn'); bio.hidden = !(getBio() && lockMode === 'unlock');
  if (auto && !bio.hidden) setTimeout(() => { if (document.body.dataset.state === 'lock') tryBio(); }, 450);
}
async function onLockPin(pin) {
  if (!window.crypto || !crypto.subtle) { lockMsg.textContent = 'مرورگر شما از رمزنگاری پشتیبانی نمی‌کنه. برنامه باید با آدرس https باز بشه.'; lockPad.clear(); return; }
  if (lockMode === 'setup1') { tmpPin = pin; lockMode = 'setup2'; lockPad.clear(); setLockTexts(); return; }
  if (lockMode === 'setup2') {
    if (pin !== tmpPin) { lockPad.shake(); lockPad.clear(); lockMode = 'setup1'; tmpPin = ''; setLockTexts(); lockMsg.textContent = 'دو رمز یکی نبودن. دوباره از اول انتخاب کن.'; return; }
    const salt = rnd(16), kp = await deriveKey(pin, salt);
    S.key = await newMasterKey(); S.wrap = await wrapMaster(kp, S.key); S.salt = b64(salt); S.cards = []; S.profile = {}; S.meta = {};
    await persist(); enterApp(true); return;
  }
  const f = getFails();
  if (f.until > Date.now()) return;
  try {
    const v = JSON.parse(localStorage.getItem(VK));
    const r = await openVault(v, pin), data = r.data;
    S.key = r.K; S.salt = v.salt; S.wrap = r.wrap; S.cards = data.cards || []; S.profile = data.profile || {}; S.meta = data.meta || {};
    if (r.migrated) await persist();
    setFails({ n: 0, until: 0 }); enterApp(true);
  } catch (e) {
    f.n++;
    if (f.n >= 5) f.until = Date.now() + Math.min(600, 30 * (f.n - 4)) * 1000;
    setFails(f); lockPad.shake(); lockPad.clear();
    lockMsg.textContent = 'رمز اشتباهه.';
    if (f.until > Date.now()) startLockout();
  }
}
function enterApp(first) {
  activePad = null; lockPad.clear();
  S.view = 'cards'; S.query = ''; $('#search').value = '';
  switchView('cards');
  renderCards(first);
  document.body.dataset.state = 'app';
  if (!S.profile.first || !S.meta.tour) setTimeout(() => { if (S.key) startTour(!S.profile.first); }, 900);
}
function lockNow(auto) { showLock(auto === true); }

let hiddenAt = 0, ignoreUntil = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); if (camStream) closeCamera(); return; }
  if (!S.key || !hiddenAt) return;
  if (Date.now() < ignoreUntil) { hiddenAt = 0; return; }
  if (Date.now() - hiddenAt >= S.set.autolock * 1000) lockNow(true);
  hiddenAt = 0;
});

/* ================= اثر انگشت ================= */
const BK = 'bankdooni.bio';
const getBio = () => { try { return JSON.parse(localStorage.getItem(BK)); } catch (e) { return null; } };
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('bankdooni', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbOp(mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => { const tx = db.transaction('k', mode), q = fn(tx.objectStore('k')); tx.oncomplete = () => res(q && q.result); tx.onerror = tx.onabort = () => rej(tx.error); });
}
const idbGet = k => idbOp('readonly', st => st.get(k));
const idbSet = (k, v) => idbOp('readwrite', st => st.put(v, k));
const idbDel = k => idbOp('readwrite', st => st.delete(k));
function dropBio() { localStorage.removeItem(BK); idbDel('device').catch(() => {}); }
async function bioSupported() {
  try { return !!(window.PublicKeyCredential && navigator.credentials && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
}
async function bioPrfKey(secret) {
  const k = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('bankdooni-bio-v1'), info: new Uint8Array() }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function bioAssert(id, prfSalt) {
  const publicKey = { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id }], userVerification: 'required', timeout: 60000 };
  if (prfSalt) publicKey.extensions = { prf: { eval: { first: prfSalt } } };
  const a = await navigator.credentials.get({ publicKey });
  const r = a.getClientExtensionResults ? a.getClientExtensionResults() : {};
  return r.prf && r.prf.results && r.prf.results.first ? new Uint8Array(r.prf.results.first) : null;
}
// حالت prf: کلید اصلی با رازی قفل می‌شه که فقط بعد از اثر انگشت از خود گوشی بیرون میاد.
// حالت gate (برای گوشی‌هایی که prf ندارن): اثر انگشت چک می‌شه و بعد کلیدِ قفل‌شده‌ی داخل حافظه‌ی مرورگر باز می‌شه.
async function enableBio() {
  if (!(await bioSupported())) throw new Error('unsupported');
  const prfSalt = rnd(32);
  const base = () => ({ rp: { name: 'بانکدونی' }, user: { id: rnd(16), name: 'bankdooni', displayName: 'بانکدونی' }, challenge: rnd(32),
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], timeout: 60000 });
  const cancelled = e => e && (e.name === 'NotAllowedError' || e.name === 'AbortError');
  let cred;
  try {
    cred = await navigator.credentials.create({ publicKey: { ...base(), authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' }, extensions: { prf: { eval: { first: prfSalt } } } } });
  } catch (e) {
    if (cancelled(e)) throw e;
    // بعضی گوشی‌ها درخواست پیشرفته رو نمی‌گیرن؛ با ساده‌ترین حالتش دوباره امتحان می‌کنیم
    cred = await navigator.credentials.create({ publicKey: { ...base(), authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' } } });
  }
  const ext = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {}, id = new Uint8Array(cred.rawId);
  let secret = null;
  if (ext.prf && (ext.prf.enabled || ext.prf.results)) {
    try { secret = await bioAssert(id, prfSalt); } catch (e) { if (cancelled(e)) throw e; secret = null; }   // رازِ prf همیشه از یه ورود واقعی گرفته می‌شه تا موقع باز کردن هم همون بیاد
  }
  const rec = { id: b64(id) };
  if (secret) { rec.mode = 'prf'; rec.salt = b64(prfSalt); rec.wrap = await wrapMaster(await bioPrfKey(secret), S.key); }
  else {
    await bioAssert(id, null);
    const D = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await idbSet('device', D); rec.mode = 'gate'; rec.wrap = await wrapMaster(D, S.key);
  }
  localStorage.setItem(BK, JSON.stringify(rec));
  return rec.mode;
}
let bioBusy = false;
async function tryBio() {
  if (bioBusy || document.body.dataset.state !== 'lock') return;
  const rec = getBio(), raw = localStorage.getItem(VK); if (!rec || !raw) return;
  const v = JSON.parse(raw); if (v.v !== 2) return;
  bioBusy = true; lockMsg.textContent = '';
  try {
    const id = unb64(rec.id); let wk;
    if (rec.mode === 'prf') { const secret = await bioAssert(id, unb64(rec.salt)); if (!secret) throw new Error('noprf'); wk = await bioPrfKey(secret); }
    else { await bioAssert(id, null); wk = await idbGet('device'); if (!wk) throw new Error('nokey'); }
    const K = await importMaster(await decBytes(wk, rec.wrap)), data = await unseal(K, v);
    S.key = K; S.salt = v.salt; S.wrap = v.wrap; S.cards = data.cards || []; S.profile = data.profile || {}; S.meta = data.meta || {};
    setFails({ n: 0, until: 0 }); enterApp(true);
  } catch (e) {
    if (!(e && e.name === 'NotAllowedError')) lockMsg.textContent = `اثر انگشت جواب نداد (${(e && (e.name || e.message)) || '?'}). با رمز ۴ رقمی وارد شو یا از تنظیمات یه بار خاموش و روشنش کن.`;
  } finally { bioBusy = false; }
}
async function toggleBio() {
  if (getBio()) { dropBio(); renderSettings(); return toast('ورود با اثر انگشت خاموش شد'); }
  if (!(await bioSupported())) return toast('گوشی یا مرورگرت ورود با اثر انگشت رو برای برنامه پشتیبانی نمی‌کنه. مطمئن شو توی تنظیمات گوشی اثر انگشت یا قفل صفحه تعریف شده و کروم آپدیته');
  toast('اثر انگشتت رو تایید کن');
  try { await enableBio(); renderSettings(); toast('ورود با اثر انگشت فعال شد'); }
  catch (e) { dropBio(); renderSettings(); toast(e && e.name === 'NotAllowedError' ? 'اثر انگشت تایید نشد یا لغو شد' : `فعال نشد (${(e && (e.name || e.message)) || '?'}). دوباره امتحان کن`); }
}

/* ================= اسکن شماره کارت ================= */
let scanCb = null, scanToken = 0;
['scanIn', 'scanCam'].forEach(id => $('#' + id).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) runScan(f); }));
function scanBox(html) {
  const b = $('#scanBody'); b.innerHTML = html;
  $$('[data-close]', b).forEach(x => x.addEventListener('click', () => closeLayer('layerScan')));
  $$('[data-again]', b).forEach(x => x.addEventListener('click', () => { closeLayer('layerScan'); openCamera(); }));
}
function scanFail(err) {
  scanBox(`<div class="scan-center"><img src="${(window.IMGS && IMGS.red) || ''}" alt="" width="58" style="filter:drop-shadow(0 10px 12px rgba(0,0,0,.35))">
    <h2 style="margin-top:8px">${err ? 'اسکن اجرا نشد' : 'شماره‌ی کارت خونده نشد'}</h2>
    ${err ? '<p>موتور اسکن باید بار اول دانلود بشه. یه بار با اینترنت امتحان کن.</p>' : '<ul class="tips"><li>کل کارت توی عکس باشه و دورش یه سطح ساده و تیره باشه</li><li>نور کافی باشه و روی شماره بازتاب نور نیفته</li><li>گوشی رو موازی کارت نگه دار و کارت رو صاف بذار</li></ul>'}
    <p style="margin-top:10px">یا شماره رو دستی وارد کن.</p></div>
    <div class="actions"><button class="btn btn-primary" type="button" data-again>${ic('camera', 20)}<span>عکس دیگه</span></button><button class="btn glass-btn" type="button" data-close>بستن</button></div>`);
}
function scanResult(r) {
  const groups = [0, 4, 8, 12].map(i => r.number.slice(i, i + 4).split('').map((d, k) => `<b class="${r.changed[i + k] ? 'chg' : ''}">${d}</b>`).join('')).join(' ');
  scanBox(`<div class="p-head"><h2>شماره‌ی خونده‌شده</h2><button class="ico glass-btn" type="button" data-close aria-label="بستن">${ic('x', 20)}</button></div>
    <div class="scan-prev"><img src="${esc(r.preview)}" alt=""></div>
    <div class="scan-num" dir="ltr">${groups}</div>
    <p class="hint" style="text-align:center">${r.fixed ? 'رقم‌های زرد با کنترل اعتبار شماره‌ی کارت اصلاح شدن. ' : ''}حتماً شماره رو با کارتت مقایسه کن؛ اسکن ممکنه اشتباه کنه.</p>
    <div class="actions"><button class="btn btn-primary" type="button" data-use>${ic('check', 20)}<span>استفاده از شماره</span></button><button class="btn glass-btn" type="button" data-again>عکس دیگه</button></div>`);
  $('[data-use]', $('#scanBody')).addEventListener('click', () => { closeLayer('layerScan'); if (scanCb) scanCb(r.number); toast('شماره وارد شد. یه بار با کارتت مقایسه‌ش کن'); });
}

/* ---------- دوربین زنده ---------- */
let camStream = null, camToken = 0, camTimer = null;
function stopCamera() {
  camToken++; clearTimeout(camTimer); camTimer = null;
  if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; }
  const v = $('#camVideo'); if (v) v.srcObject = null;
}
function closeCamera() { stopCamera(); closeLayer('layerCam'); }
const setCamStatus = t => { const e = $('#camStatus'); if (e) e.textContent = t; };
function grabFrame(v) {
  const sc = Math.min(1, 1100 / Math.max(v.videoWidth, v.videoHeight)), w = Math.round(v.videoWidth * sc), h = Math.round(v.videoHeight * sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0, w, h);
  return { w, h, buf: g.getImageData(0, 0, w, h).data.buffer };
}
function camError(e) {
  const n = (e && e.name) || '';
  const denied = n === 'NotAllowedError' || n === 'SecurityError';
  const msg = denied ? 'دسترسی به دوربین داده نشد. توی پنجره‌ی درخواست روی «اجازه» بزن. اگه قبلاً «رد» کردی، از تنظیمات گوشی ← برنامه‌ها ← کروم (یا بانکدونی) ← مجوزها، دوربین رو روشن کن.'
    : n === 'NotFoundError' ? 'دوربینی روی این گوشی پیدا نشد.' : n === 'NotReadableError' ? 'دوربین دست یه برنامه‌ی دیگه‌ست. اون رو ببند و دوباره امتحان کن.' : `دوربین باز نشد (${n || '?'}).`;
  const box = document.createElement('div'); box.className = 'cam-msg';
  box.innerHTML = `<img src="${(window.IMGS && IMGS.red) || ''}" alt="" width="58"><h2>دوربین باز نشد</h2><p>${esc(msg)}</p>
    <button class="btn btn-primary" type="button" data-retry>${ic('camera', 20)}<span>دوباره امتحان کن</span></button>
    <button class="btn glass-btn" type="button" data-native>باز کردن دوربین گوشی</button>
    <button class="btn glass-btn" type="button" data-gal>انتخاب از گالری</button>
    <button class="linkbtn" type="button" data-x>بستن</button>`;
  $('#camBody').appendChild(box);
  $('[data-retry]', box).addEventListener('click', () => { closeCamera(); setTimeout(openCamera, 200); });
  $('[data-native]', box).addEventListener('click', () => { closeCamera(); $('#scanCam').click(); });
  $('[data-gal]', box).addEventListener('click', () => { closeCamera(); $('#scanIn').click(); });
  $('[data-x]', box).addEventListener('click', closeCamera);
}
function camFinish(r) { stopCamera(); closeLayer('layerCam'); if (!r || r.none) scanFail(false); else scanResult(r); openLayer('layerScan'); }
async function camLoop(tk, last, t0) {
  if (tk !== camToken) return;
  const v = $('#camVideo');
  if (!v || !v.videoWidth) { camTimer = setTimeout(() => camLoop(tk, last, t0), 400); return; }
  let r = null;
  try { r = await CardOCR.scanPixels(grabFrame(v), { fast: true }); } catch (e) { r = null; }
  if (tk !== camToken) return;
  if (r && !r.none) {
    if (last && last === r.number) return camFinish(r);          // دو خوانش پشت‌سرهم یکی بود: مطمئن‌تر
    last = r.number; setCamStatus('یه لحظه… در حال تایید شماره');
  } else {
    last = null;
    setCamStatus(Date.now() - t0 > 20000 ? 'نزدیک‌تر بگیر، نور رو بیشتر کن یا دکمه‌ی گرد رو بزن' : 'کارت رو توی کادر بگیر. خودش شماره رو می‌خونه');
  }
  camTimer = setTimeout(() => camLoop(tk, last, t0), 200);
}
async function camShoot(tk) {
  if (tk !== camToken) return;
  clearTimeout(camTimer); const tk2 = ++camToken, v = $('#camVideo');
  if (!v || !v.videoWidth) return;
  setCamStatus('در حال خوندن شماره‌ی کارت…');
  const px = grabFrame(v); v.pause();
  let r = null;
  try { r = await CardOCR.scanPixels(px, { fast: false }); } catch (e) { r = null; }
  if (tk2 !== camToken) return;
  camFinish(r);
}
async function openCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return $('#scanCam').click();
  const tk = ++camToken, B = $('#camBody');
  B.innerHTML = `<video id="camVideo" playsinline muted autoplay></video>
    <div class="cam-top"><button class="ico glass-btn" type="button" id="camClose" aria-label="بستن">${ic('x', 22)}</button></div>
    <div class="cam-guide"><i></i><i></i><i></i><i></i></div>
    <div class="cam-status glass" id="camStatus">در حال باز کردن دوربین…</div>
    <div class="cam-bar"><button class="ico glass-btn" type="button" id="camGal" aria-label="انتخاب از گالری">${ic('up', 22)}</button><button class="cam-shutter" type="button" id="camShot" aria-label="عکس گرفتن"></button><span class="cam-sp"></span></div>`;
  $('#camClose').addEventListener('click', closeCamera);
  $('#camGal').addEventListener('click', () => { closeCamera(); $('#scanIn').click(); });
  openLayer('layerCam');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    if (tk !== camToken) { stream.getTracks().forEach(t => t.stop()); return; }
    camStream = stream; const v = $('#camVideo'); v.srcObject = stream; await v.play();
  } catch (e) { if (tk === camToken) camError(e); return; }
  CardOCR.warm();
  setCamStatus('کارت رو توی کادر بگیر. خودش شماره رو می‌خونه');
  $('#camShot').addEventListener('click', () => camShoot(tk));
  camLoop(tk, null, Date.now());
}
async function runScan(file) {
  const tk = ++scanToken;
  const loading = (t, first) => scanBox(`<div class="scan-center"><div class="spin"></div><h2>${t}</h2><p>${first ? 'بار اول موتور اسکن (حدود ۱۰ مگابایت) دانلود می‌شه، بعدش بدون اینترنت هم کار می‌کنه. ' : ''}عکس فقط روی همین گوشی پردازش می‌شه و جایی فرستاده نمی‌شه.</p></div>`);
  loading('در حال آماده کردن اسکن…', true); openLayer('layerScan');
  try {
    const r = await CardOCR.scan(file, st => { if (tk === scanToken) loading(st === 'read' ? 'در حال خوندن شماره‌ی کارت…' : 'در حال آماده کردن اسکن…', st !== 'read'); });
    if (tk !== scanToken || !$('#layerScan').classList.contains('open')) return;
    if (!r || r.none) return scanFail(false);
    scanResult(r);
  } catch (err) { if (tk === scanToken && $('#layerScan').classList.contains('open')) scanFail(true); }
}

/* ================= نمایش کارت ================= */
function faceHTML(c, o = {}) {
  const b = byId[c.bank];
  const c1 = b ? shade(b.color, 0.12) : '#5b6f95', c2 = b ? shade(b.color, -0.38) : '#1b2a4a';
  const logo = b ? logoURL(b.id) : (window.IMGS && IMGS.glass) || '';
  let num = c.number || '';
  if (o.preview) num = (num + '••••••••••••••••').slice(0, 16);
  else if (S.set.mask && !o.full) num = num.slice(0, 4) + '••••••••' + num.slice(12);
  return `<div class="bcard" style="--c1:${c1};--c2:${c2}">
    <div class="bc-top"><span class="logo-pill"><img src="${esc(logo)}" alt=""></span><span class="bc-name">${esc(b ? b.fa : (o.preview ? 'بانک مشخص نشده' : 'کارت بانکی'))}</span></div>
    <div class="bc-mid"><span class="bc-chip"></span></div>
    <div class="bc-num" dir="ltr">${esc(grp(num))}</div>
    <div class="bc-bot"><span class="bc-holder">${esc(c.holder || '')}</span><span class="bc-exp" dir="ltr">••/••</span></div>
  </div>`;
}
function tilt(el) {
  if (!S.set.tilt) return;
  const max = 9;
  const reset = () => { el.style.transform = ''; el.style.setProperty('--mx', '30%'); el.style.setProperty('--my', '0%'); };
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.transition = 'transform .08s linear';
    el.style.transform = `rotateX(${((0.5 - y) * max * 2).toFixed(2)}deg) rotateY(${((x - 0.5) * max * 2).toFixed(2)}deg) scale(1.02)`;
    el.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); el.style.setProperty('--my', (y * 100).toFixed(0) + '%');
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => { el.style.transition = ''; reset(); }));
}
function cardItem(c, i, first) {
  const d = document.createElement('div');
  d.className = 'citem' + (first ? ' enter' : '');
  d.style.setProperty('--i', i);
  d.innerHTML = faceHTML(c) + `<div class="sharebar">
    <button class="btn glass-btn" type="button" data-a="share">${ic('share', 20)}<span>اشتراک‌گذاری</span></button>
    <button class="ico glass-btn" type="button" data-a="copy" aria-label="کپی شماره کارت">${ic('copy', 20)}</button></div>`;
  const face = $('.bcard', d);
  tilt(face);
  face.addEventListener('click', () => openDetail(c.id));
  $('[data-a=share]', d).addEventListener('click', () => openShare(c.id));
  $('[data-a=copy]', d).addEventListener('click', async () => toast((await copy(c.number)) ? 'شماره کارت کپی شد' : 'کپی نشد'));
  return d;
}
/* ---------- جستجو ---------- */
const norm = s => enD(String(s || '')).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه')
  .replace(/[\u064B-\u065F\u0670]/g, '').replace(/[\u200c\u200e\u200f_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
const fullName = () => [S.profile.first, S.profile.last].filter(Boolean).join(' ');
function subText() {
  const n = S.cards.length;
  const cnt = n ? `${faD(n)} کارت ذخیره شده` : 'کارتی ذخیره نشده';
  return [S.profile.first ? `سلام ${S.profile.first}` : '', cnt].filter(Boolean).join(' · ');
}
function matchCard(c, q) {
  const b = byId[c.bank] || {};
  const hay = norm(['بانک', b.fa, b.en, c.holder, c.number, c.number.replace(/(.{4})/g, '$1 ')].join(' '));
  const flat = hay.replace(/ /g, '');
  return q.split(' ').every(t => hay.includes(t) || flat.includes(t));
}
function renderCards(first) {
  const list = $('#cardList'), n = S.cards.length;
  if (S.view === 'cards') $('#tbSub').textContent = subText();
  $('#searchWrap').hidden = n < 1;
  if (!n) {
    list.innerHTML = `<div class="empty"><img src="${(window.IMGS && IMGS.yellow) || ''}" alt=""><h2>هنوز کارتی نداری</h2><p>اولین کارتت رو اضافه کن تا هر وقت لازم شد دم دستت باشه.</p><button class="btn btn-primary" type="button" id="emptyAdd">${ic('plus', 20)}<span>افزودن کارت</span></button></div>`;
    $('#emptyAdd').addEventListener('click', () => openAdd());
    return;
  }
  const q = norm(S.query);
  const arr = q ? S.cards.filter(c => matchCard(c, q)) : S.cards;
  if (!arr.length) { list.innerHTML = '<div class="empty"><h2>چیزی پیدا نشد</h2><p>اسم صاحب کارت یا اسم بانک رو یه جور دیگه بنویس.</p></div>'; return; }
  const items = arr.map((c, i) => cardItem(c, i, first));
  if (q) { const rc = document.createElement('div'); rc.className = 'res-count'; rc.textContent = `${faD(arr.length)} کارت پیدا شد`; items.unshift(rc); }
  list.replaceChildren(...items);
}

/* ================= کپی و اشتراک ================= */
async function copy(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.appendChild(ta); ta.select(); let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { /* ignore */ }
    ta.remove(); return ok;
  }
}
function shareValue(c, kind) {
  if (kind === 'card') return c.number;
  if (kind === 'sheba') return c.sheba;
  const b = byId[c.bank], head = [b && b.fa, c.holder].filter(Boolean).join(' – ');
  const lines = []; if (head) lines.push(head);
  lines.push('شماره کارت: ' + c.number);
  if (c.sheba) lines.push('شماره شبا: ' + c.sheba);
  return lines.join('\n');
}
async function doShare(c, kind) {
  const text = shareValue(c, kind);
  ignoreUntil = Date.now() + 45000;
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  toast((await copy(text)) ? 'کپی شد. حالا هر جا خواستی بچسبون' : 'کپی نشد');
}
function openShare(id) {
  const c = S.cards.find(x => x.id === id); if (!c) return;
  const has = !!c.sheba;
  const opts = [
    ['card', 'فقط شماره کارت', grp(c.number), true],
    ['sheba', 'فقط شماره شبا', has ? c.sheba : 'شبا ثبت نشده', has],
    ['both', 'شماره کارت و شبا با هم', has ? 'هر دو با هم ارسال می‌شن' : 'شبا ثبت نشده', has]
  ];
  $('#shareBody').innerHTML = `<div class="p-head"><h2>اشتراک‌گذاری کارت</h2><button class="ico glass-btn" type="button" data-close aria-label="بستن">${ic('x', 20)}</button></div>
    ${opts.map(o => `<div class="opt ${o[3] ? '' : 'off'}"><button class="main" type="button" data-share="${o[0]}"><span class="t">${o[1]}</span><span class="s">${esc(o[2])}</span></button>
      <button class="ico glass-btn" type="button" data-copy="${o[0]}" aria-label="کپی">${ic('copy', 20)}</button>
      <button class="ico glass-btn" type="button" data-share="${o[0]}" aria-label="ارسال">${ic('share', 20)}</button></div>`).join('')}
    <p class="note">${ic('shield', 18)}<span>CVV2 و تاریخ انقضا هیچ‌وقت ارسال نمی‌شن و فقط تو خود برنامه دیده می‌شن.</span></p>`;
  $('[data-close]', $('#shareBody')).addEventListener('click', () => closeLayer('layerShare'));
  $$('[data-share]', $('#shareBody')).forEach(b => b.addEventListener('click', () => { closeLayer('layerShare'); doShare(c, b.dataset.share); }));
  $$('[data-copy]', $('#shareBody')).forEach(b => b.addEventListener('click', async () => toast((await copy(shareValue(c, b.dataset.copy))) ? 'کپی شد' : 'کپی نشد')));
  openLayer('layerShare');
}

/* ================= جزئیات کارت ================= */
function openDetail(id) {
  const c = S.cards.find(x => x.id === id); if (!c) return;
  const row = (lbl, val, cls, extra) => `<div class="row"><div class="grow"><div class="lbl">${lbl}</div><div class="val ${cls || ''}" ${extra || ''}>${val}</div></div></div>`;
  const body = $('#detailBody');
  body.innerHTML = `<div class="p-head"><h2>${esc((byId[c.bank] || {}).fa || 'کارت بانکی')}</h2><button class="ico glass-btn" type="button" data-close aria-label="بستن">${ic('x', 20)}</button></div>
    <div class="detail-card">${faceHTML(c, { full: true })}</div>
    <div class="rows">
      <div class="row"><div class="grow"><div class="lbl">شماره کارت</div><div class="val ltr">${esc(grp(c.number))}</div></div><button class="ico glass-btn" type="button" data-cp="${esc(c.number)}" aria-label="کپی">${ic('copy', 20)}</button></div>
      ${c.sheba ? `<div class="row"><div class="grow"><div class="lbl">شماره شبا</div><div class="val ltr">${esc(c.sheba)}</div></div><button class="ico glass-btn" type="button" data-cp="${esc(c.sheba)}" aria-label="کپی">${ic('copy', 20)}</button></div>` : ''}
      ${c.holder ? row('نام صاحب کارت', esc(c.holder)) : ''}
      <div class="row"><div class="grow"><div class="lbl">${ic('lock', 14)} CVV2</div><div class="val ltr sec" data-sec="${esc(c.cvv2 || '')}">${c.cvv2 ? '•••' : 'ثبت نشده'}</div></div>${c.cvv2 ? `<button class="ico glass-btn" type="button" data-eye aria-label="نمایش">${ic('eye', 20)}</button>` : ''}</div>
      <div class="row"><div class="grow"><div class="lbl">${ic('lock', 14)} تاریخ انقضا (سال/ماه)</div><div class="val ltr sec" data-sec="${esc(c.exp || '')}">${c.exp ? '••/••' : 'ثبت نشده'}</div></div>${c.exp ? `<button class="ico glass-btn" type="button" data-eye aria-label="نمایش">${ic('eye', 20)}</button>` : ''}</div>
    </div>
    <p class="note">${ic('shield', 18)}<span>CVV2 و تاریخ انقضا قابل کپی یا ارسال نیستن و بعد از چند ثانیه دوباره مخفی می‌شن.</span></p>
    <div class="actions"><button class="btn btn-primary" type="button" data-a="share">${ic('share', 20)}<span>اشتراک‌گذاری</span></button>
      <button class="btn glass-btn" type="button" data-a="edit">${ic('edit', 20)}<span>ویرایش</span></button>
      <button class="ico glass-btn" style="height:48px;width:52px;border-radius:24px" type="button" data-a="del" aria-label="حذف">${ic('trash', 20)}</button></div>`;
  tilt($('.bcard', body));
  $('[data-close]', body).addEventListener('click', () => closeLayer('layerDetail'));
  $$('[data-cp]', body).forEach(b => b.addEventListener('click', async () => toast((await copy(b.dataset.cp)) ? 'کپی شد' : 'کپی نشد')));
  $$('[data-eye]', body).forEach(b => {
    const val = $('.val', b.closest('.row')); let t;
    const hide = () => { val.textContent = val.dataset.mask; b.innerHTML = ic('eye', 20); };
    val.dataset.mask = val.textContent;
    b.addEventListener('click', () => {
      if (val.textContent === val.dataset.mask) { val.textContent = val.dataset.sec; b.innerHTML = ic('eyeoff', 20); clearTimeout(t); t = setTimeout(hide, 8000); }
      else { clearTimeout(t); hide(); }
    });
  });
  $('[data-a=share]', body).addEventListener('click', () => openShare(c.id));
  $('[data-a=edit]', body).addEventListener('click', () => { closeLayer('layerDetail'); setTimeout(() => openAdd(c.id), 250); });
  $('[data-a=del]', body).addEventListener('click', () => confirmBox({
    title: 'این کارت حذف بشه؟', text: 'بعد از حذف نمی‌تونی برش گردونی.', img: IMGS.red, yes: 'حذف کارت', danger: true,
    onYes: async () => { S.cards = S.cards.filter(x => x.id !== c.id); await persist(); closeLayer('layerDetail'); renderCards(); toast('کارت حذف شد'); }
  }));
  openLayer('layerDetail');
}

/* ================= پیام تأیید ================= */
function confirmBox({ title, text, img, yes, danger, onYes }) {
  const b = $('#confirmBody');
  b.innerHTML = `<div style="text-align:center;padding:4px 6px 0">${img ? `<img src="${img}" alt="" width="64" style="filter:drop-shadow(0 10px 12px rgba(0,0,0,.35))">` : ''}
    <h2 style="font-size:1.25em;font-weight:800;margin:8px 0 4px">${esc(title)}</h2><p style="color:var(--ink2)">${esc(text)}</p></div>
    <div class="actions"><button class="btn glass-btn" type="button" data-n>لغو</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" data-y>${esc(yes)}</button></div>`;
  $('[data-n]', b).addEventListener('click', () => closeLayer('layerConfirm'));
  $('[data-y]', b).addEventListener('click', async () => { closeLayer('layerConfirm'); await onYes(); });
  openLayer('layerConfirm');
}

/* ================= انتخاب بانک ================= */
function openBankPicker(selected, onPick) {
  const b = $('#bankBody');
  b.innerHTML = `<div class="p-head"><h2>انتخاب بانک</h2><button class="ico glass-btn" type="button" data-close aria-label="بستن">${ic('x', 20)}</button></div>
    <div class="search glass">${ic('search', 20)}<input id="bankQ" type="search" placeholder="جستجوی نام بانک" autocomplete="off"></div><div class="bank-grid" id="bankGrid"></div>`;
  const grid = $('#bankGrid', b);
  const draw = q => {
    grid.innerHTML = BANKS.filter(x => !q || x.fa.includes(q) || x.en.toLowerCase().includes(q.toLowerCase())).map(x =>
      `<button class="bank-item ${x.id === selected ? 'on' : ''}" type="button" data-id="${x.id}"><img src="${logoURL(x.id)}" alt=""><span>${esc(x.fa.replace(/\s*\(.*\)/, ''))}</span></button>`).join('');
  };
  draw('');
  $('#bankQ', b).addEventListener('input', e => draw(e.target.value.trim()));
  grid.addEventListener('click', e => { const it = e.target.closest('.bank-item'); if (!it) return; closeLayer('layerBank'); onPick(it.dataset.id); });
  $('[data-close]', b).addEventListener('click', () => closeLayer('layerBank'));
  openLayer('layerBank');
}

/* ================= افزودن / ویرایش ================= */
function openAdd(editId) {
  const old = editId ? S.cards.find(x => x.id === editId) : null;
  const F = { id: old ? old.id : null, bank: old ? old.bank : null, number: old ? old.number : '', sheba: old ? (old.sheba || '').slice(2) : '', cvv2: old ? old.cvv2 || '' : '', exp: old ? old.exp || '' : '', holder: old ? old.holder || '' : '', cands: [], manual: old ? old.number.slice(0, 6) : '' };
  const b = $('#addBody');
  b.innerHTML = `<div class="p-head"><h2>${old ? 'ویرایش کارت' : 'کارت جدید'}</h2><button class="ico glass-btn" type="button" data-close aria-label="بستن">${ic('x', 20)}</button></div>
    <div class="preview" id="pv"></div>
    <button class="btn glass-btn scan-btn" type="button" id="scanBtn">${ic('camera', 22)}<span>اسکن شماره‌ی کارت با دوربین</span></button>
    <label class="field"><span>شماره کارت</span><input class="input ltr" id="fNum" inputmode="numeric" autocomplete="off" placeholder="---- ---- ---- ----" maxlength="19"></label>
    <div id="bankStat" class="hint" style="margin:-6px 4px 16px"></div>
    <label class="field"><span>شماره شبا</span><div class="pre"><b>IR</b><input class="input ltr" id="fSheba" inputmode="numeric" autocomplete="off" placeholder="۲۴ رقم بعد از IR" maxlength="30"></div><div class="hint" id="shHint"></div></label>
    <div class="two"><label class="field"><span>CVV2</span><input class="input ltr" id="fCvv" inputmode="numeric" autocomplete="off" placeholder="---" maxlength="4"></label>
    <label class="field"><span>تاریخ انقضا (سال/ماه)</span><input class="input ltr" id="fExp" inputmode="numeric" autocomplete="off" placeholder="YY/MM" maxlength="5"></label></div>
    <label class="field"><span>نام صاحب کارت (اختیاری)</span><input class="input" id="fHolder" autocomplete="off" maxlength="40" placeholder="مثلاً علی رضایی"></label>
    <div class="hint warn" id="warn"></div>
    <button class="btn btn-primary" id="save" type="button" style="width:100%;margin-top:16px">${old ? 'ذخیره تغییرات' : 'ذخیره کارت'}</button>`;
  const q = s => $(s, b);
  q('#fNum').value = grp(F.number); q('#fSheba').value = F.sheba; q('#fCvv').value = F.cvv2; q('#fExp').value = F.exp; q('#fHolder').value = F.holder;

  const draw = () => {
    $('#pv', b).innerHTML = faceHTML({ number: F.number, bank: F.bank, holder: F.holder }, { preview: true });
    const st = q('#bankStat'), d = detectBanks(F.number);
    const chip = (x, on) => `<button class="chip ${on ? 'on' : ''}" type="button" data-pick="${x.id}"><img src="${logoURL(x.id)}" alt="">${esc(x.fa.replace(/\s*\(.*\)/, ''))}</button>`;
    if (d.status === 'short' && !F.bank) st.innerHTML = '۶ رقم اول رو بزن تا بانک خودش پیدا بشه.';
    else if (d.status === 'many' && F.manual !== F.number.slice(0, 6)) st.innerHTML = `این پیش‌شماره بین چند بانک مشترکه. بانک کارتت رو انتخاب کن:<div class="chips">${d.list.map(x => chip(x, x.id === F.bank)).join('')}</div>`;
    else if (F.bank) st.innerHTML = `<div class="chips" style="margin-top:0">${chip(byId[F.bank], true)}<button class="chip" type="button" data-change>${ic('swap', 16)}<span style="padding-inline-start:4px">تغییر بانک</span></button></div>`;
    else st.innerHTML = `بانک پیدا نشد. <button class="linkbtn" type="button" data-change style="padding:2px 6px">انتخاب دستی</button>`;
    const w = [];
    if (F.number.length === 16 && !luhn(F.number)) w.push('شماره کارت معتبر به نظر نمی‌رسه. یه بار دیگه چک کن.');
    if (F.sheba.length === 24 && !shebaOk(F.sheba)) w.push('شماره شبا معتبر به نظر نمی‌رسه. یه بار دیگه چک کن.');
    q('#warn').innerHTML = w.map(esc).join('<br>');
    q('#shHint').textContent = F.sheba ? `${faD(F.sheba.length)} از ۲۴ رقم` : '';
  };
  const autoBank = () => {
    const d = detectBanks(F.number);
    if (F.manual && F.manual === F.number.slice(0, 6)) { draw(); return; }
    F.manual = '';
    if (d.status === 'one') F.bank = d.list[0].id;
    else if (d.status === 'many') { if (!d.list.some(x => x.id === F.bank)) F.bank = null; }
    else if (d.status === 'none' || d.status === 'short') F.bank = d.status === 'short' && old ? F.bank : null;
    draw();
  };
  q('#fNum').addEventListener('input', e => {
    F.number = onlyDigits(e.target.value).slice(0, 16); e.target.value = grp(F.number); e.target.classList.remove('bad'); autoBank();
  });
  q('#fSheba').addEventListener('input', e => {
    let v = enD(e.target.value).toUpperCase().replace(/\s/g, ''); if (v.startsWith('IR')) v = v.slice(2);
    F.sheba = v.replace(/\D/g, '').slice(0, 24); e.target.value = F.sheba; e.target.classList.remove('bad'); draw();
  });
  q('#fCvv').addEventListener('input', e => { F.cvv2 = onlyDigits(e.target.value).slice(0, 4); e.target.value = F.cvv2; e.target.classList.remove('bad'); });
  q('#fExp').addEventListener('input', e => {
    let d = onlyDigits(e.target.value).slice(0, 4); F.exp = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; e.target.value = F.exp; e.target.classList.remove('bad');
  });
  q('#fHolder').addEventListener('input', e => { F.holder = e.target.value.trim(); draw(); });
  b.addEventListener('click', e => {
    const p = e.target.closest('[data-pick]');
    if (p) { F.bank = p.dataset.pick; F.manual = F.number.slice(0, 6); draw(); return; }
    if (e.target.closest('[data-change]')) openBankPicker(F.bank, id => { F.bank = id; F.manual = F.number.slice(0, 6) || 'x'; draw(); });
  });
  q('[data-close]').addEventListener('click', () => closeLayer('layerAdd'));
  q('#scanBtn').addEventListener('click', () => {
    scanCb = n => { F.number = n; q('#fNum').value = grp(n); q('#fNum').classList.remove('bad'); F.manual = ''; autoBank(); };
    openCamera();
  });
  q('#save').addEventListener('click', async () => {
    const bad = (sel, msg) => { q(sel).classList.add('bad'); q(sel).focus(); toast(msg); };
    if (F.number.length !== 16) return bad('#fNum', 'شماره کارت باید ۱۶ رقم باشه');
    if (F.sheba && F.sheba.length !== 24) return bad('#fSheba', 'شماره شبا باید ۲۴ رقم بعد از IR باشه');
    if (F.cvv2 && F.cvv2.length < 3) return bad('#fCvv', 'CVV2 باید ۳ یا ۴ رقم باشه');
    if (F.exp) { const m = +F.exp.slice(3); if (F.exp.length !== 5 || m < 1 || m > 12) return bad('#fExp', 'تاریخ رو این‌جوری بزن: سال/ماه، مثل 05/09'); }
    if (S.cards.some(x => x.number === F.number && x.id !== F.id)) return bad('#fNum', 'این کارت قبلاً ذخیره شده');
    const card = { id: F.id || uid(), bank: F.bank, number: F.number, sheba: F.sheba ? 'IR' + F.sheba : '', cvv2: F.cvv2, exp: F.exp, holder: F.holder, created: old ? old.created : Date.now() };
    if (old) S.cards = S.cards.map(x => x.id === old.id ? card : x); else S.cards.unshift(card);
    await persist(); closeLayer('layerAdd'); renderCards(); switchView('cards');
    if (!old) { const first = $('#cardList .citem'); if (first) { first.classList.add('pop'); } }
    toast(old ? 'تغییرات ذخیره شد' : 'کارت ذخیره شد');
  });
  draw(); openLayer('layerAdd');
}

/* ================= ورود رمز تمام‌صفحه ================= */
let pinPad = null, pinResolve = null;
function pinFlow(title, sub, validate) {
  return new Promise(resolve => {
    $('#pinTitle').textContent = title; $('#pinSub').textContent = sub || ''; $('#pinMsg').textContent = '';
    pinPad = makePad($('#pinPad'), async pin => {
      const r = await validate(pin);
      if (r.ok) { closePin(); resolve(r.value); }
      else { pinPad.shake(); pinPad.clear(); $('#pinMsg').textContent = r.msg || ''; }
    });
    pinResolve = resolve; activePad = pinPad; openLayer('layerPin');
  });
}
function closePin() { closeLayer('layerPin'); activePad = null; }
$('#pinCancel').addEventListener('click', () => { closePin(); if (pinResolve) pinResolve(null); pinResolve = null; });

async function changePin() {
  const p1 = await pinFlow('رمز جدید', 'یه رمز ۴ رقمی جدید انتخاب کن', async p => ({ ok: true, value: p }));
  if (!p1) return;
  const p2 = await pinFlow('تکرار رمز جدید', 'رمز جدید رو دوباره وارد کن', async p => p === p1 ? { ok: true, value: p } : { ok: false, msg: 'دو رمز یکی نبودن. دوباره امتحان کن.' });
  if (!p2) return;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  S.wrap = await wrapMaster(await deriveKey(p1, salt), S.key); S.salt = b64(salt); await persist(); toast('رمز عوض شد');
}

/* ================= پشتیبان ================= */
function exportBackup() {
  const v = localStorage.getItem(VK); if (!v) return;
  const blob = new Blob([JSON.stringify({ app: 'bankdooni', v: 1, vault: JSON.parse(v) })], { type: 'application/json' });
  const a = document.createElement('a'), d = new Date();
  a.href = URL.createObjectURL(blob);
  a.download = `bankdooni-backup-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('فایل پشتیبان ذخیره شد');
}
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let data; try { data = JSON.parse(await f.text()); if (data.app !== 'bankdooni' || !data.vault) throw 0; } catch (err) { toast('این فایل پشتیبان بانکدونی نیست'); return; }
  let cards = null, prof = null;
  await pinFlow('رمز فایل پشتیبان', 'رمزی رو وارد کن که موقع ساختن این پشتیبان داشتی', async pin => {
    try { const d = (await openVault(data.vault, pin)).data; cards = d.cards || []; prof = d.profile || null; return { ok: true, value: true }; }
    catch (err) { return { ok: false, msg: 'رمز اشتباهه.' }; }
  });
  if (!cards) return;
  let added = 0;
  cards.forEach(c => { if (!S.cards.some(x => x.number === c.number)) { S.cards.push({ ...c, id: uid() }); added++; } });
  if (prof && prof.first && !S.profile.first) S.profile = prof;
  await persist(); renderCards(); toast(added ? `${faD(added)} کارت اضافه شد` : 'کارت جدیدی توی فایل نبود');
});

/* ================= تنظیمات ================= */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (S.key) renderSettings(); });
const THEMES = [['ocean', 'اقیانوسی', 'linear-gradient(135deg,#62B8FF,#0A47C9)'], ['violet', 'بنفش', 'linear-gradient(135deg,#C39BFF,#4727C9)'], ['emerald', 'زمردی', 'linear-gradient(135deg,#6EF0CF,#04694B)'], ['sunset', 'غروب', 'linear-gradient(135deg,#FFC36B,#D93A78)'], ['graphite', 'گرافیتی', 'linear-gradient(135deg,#7C8CB0,#171B26)']];
function seg(name, opts, cur) { return `<div class="seg" data-seg="${name}">${opts.map(o => `<button type="button" data-v="${o[0]}" class="${String(cur) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`; }
function sw(name, on) { return `<button class="switch ${on ? 'on' : ''}" type="button" role="switch" aria-checked="${on}" data-sw="${name}"></button>`; }
function bioSub() {
  const r = getBio();
  if (!r) return 'به‌جای رمز، با اثر انگشت یا قفل گوشی وارد شو';
  return r.mode === 'prf' ? 'فعاله. اثر انگشت مستقیم کلید اطلاعاتت رو باز می‌کنه' : 'فعاله (حالت سازگار). اثر انگشت قبل از باز شدن برنامه چک می‌شه';
}
function renderSettings() {
  const s = S.set, v = $('#view-settings'), top = v.scrollTop;
  v.innerHTML = `<div class="set-wrap">
    <button class="prof-card glass" type="button" data-act="profile">${avatarHTML(S.profile, 60)}<div><div class="nm">${esc(fullName() || 'پروفایل من')}</div><div class="sub">${esc(S.profile.phone ? faD(S.profile.phone) : 'عکس، شماره و آدرست رو کامل کن')}</div></div><span class="chev">${ic('chev', 22)}</span></button>
    <div class="g-title">ظاهر</div>
    <div class="group glass">
      <div class="setrow col"><div class="t">رنگ‌بندی</div><div class="swatches">${THEMES.map(t => `<button class="sw ${s.theme === t[0] ? 'on' : ''}" type="button" data-theme="${t[0]}" aria-label="${t[1]}" style="background:${t[2]}"></button>`).join('')}</div></div>
      <div class="setrow col"><div class="t">میزان محو بودن شیشه</div><input type="range" min="6" max="44" step="1" value="${s.blur}" data-range="blur" aria-label="میزان محو بودن شیشه"></div>
      <div class="setrow col"><div class="t">شفافیت شیشه</div><input type="range" min="8" max="45" step="1" value="${Math.round(s.alpha * 100)}" data-range="alpha" aria-label="شفافیت شیشه"></div>
      <div class="setrow col"><div class="t">اندازه نوشته</div>${seg('fs', [[0.92, 'کوچک'], [1, 'متوسط'], [1.1, 'بزرگ']], s.fs)}</div>
      <div class="setrow"><div><div class="t">انیمیشن‌ها</div><div class="s">حرکت‌های نرم و پس‌زمینه‌ی متحرک</div></div>${sw('motion', s.motion)}</div>
      <div class="setrow"><div><div class="t">کارت سه‌بعدی</div><div class="s">با لمس کارت، کج می‌شه و برق می‌زنه</div></div>${sw('tilt', s.tilt)}</div>
    </div>
    <div class="g-title">امنیت</div>
    <div class="group glass">
      <div class="setrow"><div><div class="t">ورود با اثر انگشت</div><div class="s">${bioSub()}</div></div>${sw('bio', !!getBio())}</div>
      <div class="setrow"><div><div class="t">مخفی کردن شماره در لیست</div><div class="s">وسط شماره کارت ستاره نشون داده می‌شه</div></div>${sw('mask', s.mask)}</div>
      <div class="setrow col"><div class="t">قفل خودکار بعد از خروج</div>${seg('autolock', [[0, 'فوری'], [30, '۳۰ ثانیه'], [60, '۱ دقیقه'], [300, '۵ دقیقه']], s.autolock)}</div>
      <button class="setrow btnrow" type="button" data-act="pin"><div><div class="t">تغییر رمز ورود</div></div>${ic('lock', 22)}</button>
      <button class="setrow btnrow" type="button" data-act="lock"><div><div class="t">قفل کردن همین الان</div></div>${ic('shield', 22)}</button>
    </div>
    <div class="g-title">اطلاعات</div>
    <div class="group glass">
      <button class="setrow btnrow" type="button" data-act="export"><div><div class="t">گرفتن فایل پشتیبان</div><div class="s">رمزگذاری‌شده. فقط با رمز خودت باز می‌شه</div></div>${ic('down', 22)}</button>
      <button class="setrow btnrow" type="button" data-act="import"><div><div class="t">بازیابی از فایل پشتیبان</div></div>${ic('up', 22)}</button>
      <button class="setrow btnrow" type="button" data-act="tour"><div><div class="t">آموزش برنامه</div><div class="s">یه گشت کوتاه توی بخش‌های برنامه</div></div>${ic('help', 22)}</button>
      ${deferredInstall ? `<button class="setrow btnrow" type="button" data-act="install"><div><div class="t">نصب روی صفحه‌ی گوشی</div></div>${ic('phone', 22)}</button>` : ''}
      <button class="setrow btnrow danger" type="button" data-act="wipe"><div><div class="t">پاک کردن همه‌ی اطلاعات</div><div class="s">کارت‌ها و رمز برای همیشه پاک می‌شن</div></div>${ic('trash', 22)}</button>
    </div>
    <div class="g-title">پشتیبانی</div>
    <div class="group glass">
      <a class="setrow" href="https://t.me/Ramzanipv" target="_blank" rel="noopener noreferrer"><span class="sup-l">تلگرام پشتیبانی</span><span class="sup-v">@Ramzanipv</span></a>
      <a class="setrow" href="tel:09028578767"><span class="sup-l">شماره تماس</span><span class="sup-v">${faD('09028578767')}</span></a>
    </div>
    <div class="about"><img src="${(window.IMGS && IMGS.glass) || ''}" alt=""><div>بانکدونی</div><div>اطلاعات فقط رمزگذاری‌شده روی همین گوشی ذخیره می‌شه و جایی فرستاده نمی‌شه.</div><div class="studio">ساخته شده توسط استودیو <b>HERTBOM</b></div></div>
  </div>`;
  v.scrollTop = top;
}
$('#view-settings').addEventListener('click', e => {
  const s = S.set, t = e.target.closest('button'); if (!t) return;
  if (t.dataset.sw === 'bio') { toggleBio(); return; }
  if (t.dataset.theme) { s.theme = t.dataset.theme; }
  else if (t.dataset.sw) { s[t.dataset.sw] = !s[t.dataset.sw]; }
  else if (t.closest('[data-seg]') && t.dataset.v !== undefined) { const k = t.closest('[data-seg]').dataset.seg; s[k] = +t.dataset.v; }
  else if (t.dataset.act) { return settingsAction(t.dataset.act); }
  else return;
  saveSettings(); applySettings(); renderSettings(); if (t.dataset.sw === 'mask') renderCards();
});
$('#view-settings').addEventListener('input', e => {
  const r = e.target.dataset.range; if (!r) return;
  S.set[r === 'alpha' ? 'alpha' : 'blur'] = r === 'alpha' ? +e.target.value / 100 : +e.target.value;
  applySettings(); saveSettings();
});
function settingsAction(a) {
  if (a === 'profile') openProfile();
  else if (a === 'tour') startTour(false);
  else if (a === 'pin') changePin();
  else if (a === 'lock') lockNow(false);
  else if (a === 'export') exportBackup();
  else if (a === 'import') $('#fileIn').click();
  else if (a === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall = null; renderSettings(); }
  else if (a === 'wipe') confirmBox({
    title: 'همه‌ی اطلاعات پاک بشه؟', text: 'همه‌ی کارت‌ها و رمز ورود برای همیشه پاک می‌شن و قابل برگشت نیستن.', img: IMGS.red, yes: 'پاک کن', danger: true,
    onYes: () => { localStorage.removeItem(VK); localStorage.removeItem(FK); dropBio(); showLock(); }
  });
}

/* ================= پروفایل ================= */
function avatarHTML(p, size) {
  const ini = ((p.first || '').trim()[0] || '') + ((p.last || '').trim()[0] || '');
  const ok = p.photo && String(p.photo).startsWith('data:image/');
  return `<span class="avatar" style="--s:${size}px">${ok ? `<img src="${esc(p.photo)}" alt="">` : esc(ini || '؟')}</span>`;
}
function avatarFrom(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const m = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 256, 256);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });
}
let photoCb = null;
$('#photoIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f || !photoCb) return;
  try { photoCb(await avatarFrom(f)); } catch (err) { toast('این عکس باز نشد. یه عکس دیگه امتحان کن'); }
});
function refreshAfterProfile() {
  if (S.view === 'cards') $('#tbSub').textContent = subText(); else renderSettings();
}
function openProfile() {
  const p = { ...S.profile }, b = $('#profileBody');
  b.innerHTML = `<div class="p-head"><h2>پروفایل من</h2><button class="ico glass-btn" type="button" data-close aria-label="بستن">${ic('x', 20)}</button></div>
    <button class="av-edit" type="button" id="pAv" aria-label="تغییر عکس"></button>
    <div id="pRmWrap"></div>
    <div class="two"><label class="field"><span>نام</span><input class="input" id="pFirst" autocomplete="off" maxlength="30"></label>
    <label class="field"><span>نام خانوادگی</span><input class="input" id="pLast" autocomplete="off" maxlength="40"></label></div>
    <label class="field"><span>شماره تماس</span><input class="input ltr" id="pPhone" inputmode="tel" autocomplete="off" maxlength="15" placeholder="09123456789"></label>
    <label class="field"><span>آدرس</span><textarea class="input" id="pAddr" maxlength="300" rows="3" placeholder="آدرس محل سکونت یا کار"></textarea></label>
    <button class="btn btn-primary" id="pSave" type="button" style="width:100%;margin-top:8px">ذخیره پروفایل</button>`;
  const q = s => $(s, b);
  q('#pFirst').value = p.first || ''; q('#pLast').value = p.last || ''; q('#pPhone').value = p.phone || ''; q('#pAddr').value = p.address || '';
  const paint = () => {
    q('#pAv').innerHTML = avatarHTML({ ...p, first: q('#pFirst').value, last: q('#pLast').value }, 112) + `<span class="cam ico glass-btn">${ic('edit', 18)}</span>`;
    q('#pRmWrap').innerHTML = p.photo ? '<button class="link-danger" type="button" id="pRm">حذف عکس</button>' : '<div class="hint" style="text-align:center;margin:-6px 0 12px">برای انتخاب عکس روی دایره بزن</div>';
    const rm = q('#pRm'); if (rm) rm.addEventListener('click', () => { p.photo = ''; paint(); });
  };
  paint();
  q('#pAv').addEventListener('click', () => { photoCb = d => { p.photo = d; paint(); }; $('#photoIn').click(); });
  q('#pFirst').addEventListener('input', paint); q('#pLast').addEventListener('input', paint);
  q('#pPhone').addEventListener('input', e => { e.target.value = enD(e.target.value).replace(/[^\d+]/g, '').slice(0, 15); });
  q('[data-close]').addEventListener('click', () => closeLayer('layerProfile'));
  q('#pSave').addEventListener('click', async () => {
    const first = q('#pFirst').value.trim(), last = q('#pLast').value.trim();
    if (!first) { q('#pFirst').classList.add('bad'); q('#pFirst').focus(); return toast('نام رو بنویس'); }
    if (!last) { q('#pLast').classList.add('bad'); q('#pLast').focus(); return toast('نام خانوادگی رو بنویس'); }
    S.profile = { first, last, phone: q('#pPhone').value.trim(), address: q('#pAddr').value.trim(), photo: p.photo || '' };
    await persist(); closeLayer('layerProfile'); refreshAfterProfile(); toast('پروفایل ذخیره شد');
  });
  openLayer('layerProfile');
}

/* ================= خوش‌آمدگویی و آموزش ================= */
function startTour(withName) {
  const B = $('#tourBody'), steps = [];
  if (withName) steps.push({ kind: 'welcome' });
  steps.push(
    { art: () => faceHTML({ bank: 'melli', number: '6037', holder: fullName() || 'نام صاحب کارت' }, { preview: true }), t: 'کارت‌های من',
      d: 'کارت‌هات زیر هم نشون داده می‌شن و هر کدوم شکل و لوگوی بانک خودش رو داره. روی هر کارت بزنی، شبا، CVV2 و تاریخ انقضاش رو می‌بینی.' },
    { art: () => `<div class="fab" style="margin:0;width:88px;height:88px">${ic('plus', 40)}</div>`, t: 'افزودن کارت',
      d: 'دکمه‌ی زرد + پایین صفحه رو بزن و شماره کارت، شبا، CVV2 و تاریخ انقضا رو وارد کن. یا با دکمه‌ی اسکن از کارتت عکس بگیر تا شماره‌ش خونده بشه. با ۶ رقم اول، بانک و لوگوش خودش پیدا می‌شه.' },
    { art: () => `<div class="sharebar"><span class="btn glass-btn">${ic('share', 20)}<span>اشتراک‌گذاری</span></span><span class="ico glass-btn">${ic('copy', 20)}</span></div>`, t: 'اشتراک‌گذاری',
      d: 'زیر هر کارت دکمه‌ی اشتراک‌گذاری هست. می‌تونی فقط شماره کارت، فقط شبا، یا هر دو رو بفرستی. CVV2 و تاریخ انقضا هیچ‌وقت ارسال نمی‌شن.' },
    { art: () => `<div class="search glass">${ic('search', 20)}<span>مهدیه کریمی</span></div>`, t: 'جستجو',
      d: 'وقتی کارت‌هات زیاد شد، از نوار جستجوی بالای لیست استفاده کن. هم اسم صاحب کارت رو می‌شناسه (مثل مهدیه کریمی) و هم اسم بانک رو (مثل پاسارگاد).' },
    { art: () => `<div class="t-ic glass">${ic('lock', 48)}</div>`, t: 'قفل و امنیت',
      d: 'بانکدونی با رمز ۴ رقمی قفل می‌شه و اطلاعاتت رمزگذاری‌شده روی همین گوشی می‌مونه. از تنظیمات می‌تونی ورود با اثر انگشت رو هم روشن کنی. رمز قابل بازیابی نیست، پس یه فایل پشتیبان هم بگیر.' },
    { art: () => `<div class="t-ic glass">${ic('settings', 48)}</div>`, t: 'تنظیمات و پروفایل',
      d: 'از تنظیمات، رنگ و شیشه‌ای بودن برنامه رو عوض کن، پروفایلت رو کامل کن (عکس، شماره، آدرس) و اگه مشکلی داشتی از بخش پشتیبانی پیام بده.' }
  );
  let i = 0;
  const finish = async () => {
    S.meta.tour = true; await persist(); closeLayer('layerTour');
    renderCards(); if (S.view === 'settings') renderSettings();
  };
  const draw = () => {
    const st = steps[i], last = i === steps.length - 1, welcome = st.kind === 'welcome';
    const inner = welcome
      ? `<div class="tour-step"><div class="tour-art"><img class="t-logo" src="${(window.IMGS && IMGS.glass) || ''}" alt=""></div>
          <h2>به بانکدونی خوش اومدی</h2>
          <p>اینجا شماره کارت و شبای همه‌ی بانک‌هات رو یه جا و امن نگه می‌داری و هر وقت کسی خواست، تو چند ثانیه براش می‌فرستی. اول بگو اسمت چیه:</p>
          <div class="tour-form"><div class="two"><label class="field"><span>نام</span><input class="input" id="tFirst" autocomplete="off" maxlength="30"></label>
          <label class="field"><span>نام خانوادگی</span><input class="input" id="tLast" autocomplete="off" maxlength="40"></label></div></div></div>`
      : `<div class="tour-step"><div class="tour-art">${st.art()}</div><h2>${esc(st.t)}</h2><p>${esc(st.d)}</p></div>`;
    B.innerHTML = `<div class="tour-stage">${inner}
      <div class="t-dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="t-btns">${i > 0 && steps[i - 1].kind !== 'welcome' ? '<button class="btn glass-btn" type="button" data-prev>قبلی</button>' : ''}
      <button class="btn btn-primary" type="button" data-next>${welcome ? 'ادامه' : last ? 'شروع کنیم' : 'بعدی'}</button></div>
      ${last || welcome ? '' : '<button class="linkbtn t-skip" type="button" data-skip>رد کردن آموزش</button>'}</div>`;
    if (welcome) { $('#tFirst', B).value = S.profile.first || ''; $('#tLast', B).value = S.profile.last || ''; }
    const prev = $('[data-prev]', B); if (prev) prev.addEventListener('click', () => { i--; draw(); });
    const skip = $('[data-skip]', B); if (skip) skip.addEventListener('click', finish);
    $('[data-next]', B).addEventListener('click', async () => {
      if (welcome) {
        const first = $('#tFirst', B).value.trim(), last2 = $('#tLast', B).value.trim();
        if (!first) { $('#tFirst', B).classList.add('bad'); return toast('نامت رو بنویس'); }
        if (!last2) { $('#tLast', B).classList.add('bad'); return toast('نام خانوادگیت رو بنویس'); }
        S.profile = { ...S.profile, first, last: last2 }; await persist(); refreshAfterProfile();
        toast(`خوش اومدی ${first}`);
      }
      if (last) return finish();
      i++; draw();
    });
  };
  draw(); openLayer('layerTour');
}

/* ================= جابه‌جایی بین نماها ================= */
function switchView(v) {
  S.view = v;
  $$('.view').forEach(x => x.classList.toggle('active', x.id === 'view-' + v));
  $$('.tab').forEach(x => x.classList.toggle('active', x.dataset.view === v));
  $('#tbTitle').textContent = v === 'cards' ? 'بانکدونی' : 'تنظیمات';
  if (v === 'settings') { renderSettings(); $('#tbSub').textContent = ''; }
  else if (S.key) { $('#tbSub').textContent = subText(); }
}

/* ================= راه‌اندازی ================= */
function init() {
  applySettings();
  const g = (window.IMGS && IMGS.glass) || '';
  $('#lockLogo').src = g; $('#tbLogo').src = (window.IMGS && IMGS.yellow) || g; $('#pinLogo').src = g;
  $('#lockNow').innerHTML = ic('lock', 20); $('#pinCancel').innerHTML = ic('x', 20);
  $('#fab').innerHTML = ic('plus', 30); $('#searchIc').innerHTML = ic('search', 20);
  $$('.tic').forEach(x => x.innerHTML = ic(x.dataset.ic, 24));
  $$('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  $('#fab').addEventListener('click', () => openAdd());
  $('#lockNow').addEventListener('click', () => lockNow(false));
  $('#search').addEventListener('input', e => { S.query = e.target.value; renderCards(); });
  $('#forgot').addEventListener('click', () => confirmBox({
    title: 'رمز رو فراموش کردی؟', text: 'رمز قابل بازیابی نیست. برای شروع دوباره باید همه‌ی اطلاعات ذخیره‌شده پاک بشه.', img: IMGS.red, yes: 'پاک کردن و شروع دوباره', danger: true,
    onYes: () => { localStorage.removeItem(VK); localStorage.removeItem(FK); dropBio(); showLock(); }
  }));
  const bb = $('#bioBtn'); bb.innerHTML = `${ic('finger', 22)}<span>ورود با اثر انگشت</span>`; bb.addEventListener('click', tryBio);
  showLock(true);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
