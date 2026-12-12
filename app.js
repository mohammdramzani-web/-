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
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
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
  cards: [], key: null, salt: null, view: 'cards', query: '',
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
let saving = Promise.resolve();
function persist() {
  saving = saving.then(async () => {
    if (!S.key) return;
    const box = await seal(S.key, { cards: S.cards });
    localStorage.setItem(VK, JSON.stringify({ v: 1, salt: S.salt, ...box }));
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
function showLock() {
  S.key = null; S.cards = []; S.salt = null;
  closeAllLayers();
  $('#cardList').replaceChildren(); $('#detailBody').replaceChildren(); $('#addBody').replaceChildren(); $('#shareBody').replaceChildren();
  document.body.dataset.state = 'lock';
  activePad = lockPad;
  lockMode = localStorage.getItem(VK) ? 'unlock' : 'setup1';
  $('#biometricUnlock').hidden = !(localStorage.getItem('bankdooni.bio') && lockMode === 'unlock');
  tmpPin = ''; lockPad.clear(); setLockTexts();
  if (getFails().until > Date.now()) startLockout();
}
async function onLockPin(pin) {
  if (!window.crypto || !crypto.subtle) { lockMsg.textContent = 'مرورگر شما از رمزنگاری پشتیبانی نمی‌کنه. برنامه باید با آدرس https باز بشه.'; lockPad.clear(); return; }
  if (lockMode === 'setup1') { tmpPin = pin; lockMode = 'setup2'; lockPad.clear(); setLockTexts(); return; }
  if (lockMode === 'setup2') {
    if (pin !== tmpPin) { lockPad.shake(); lockPad.clear(); lockMode = 'setup1'; tmpPin = ''; setLockTexts(); lockMsg.textContent = 'دو رمز یکی نبودن. دوباره از اول انتخاب کن.'; return; }
    const salt = crypto.getRandomValues(new Uint8Array(16));
    S.salt = b64(salt); S.key = await deriveKey(pin, salt); S.cards = [];
    await persist(); enterApp(true); showRequiredProfile(); showSectionTip('cards'); return;
  }
  const f = getFails();
  if (f.until > Date.now()) return;
  try {
    const v = JSON.parse(localStorage.getItem(VK));
    const key = await deriveKey(pin, unb64(v.salt));
    const data = await unseal(key, v);
    S.key = key; S.salt = v.salt; S.cards = data.cards || [];
    setFails({ n: 0, until: 0 }); enterApp(true); showRequiredProfile(); showSectionTip('cards');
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
}
function lockNow() { showLock(); }

let hiddenAt = 0, ignoreUntil = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (!S.key || !hiddenAt) return;
  if (Date.now() < ignoreUntil) { hiddenAt = 0; return; }
  if (Date.now() - hiddenAt >= S.set.autolock * 1000) lockNow();
  hiddenAt = 0;
});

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
function renderCards(first) {
  const list = $('#cardList'), n = S.cards.length;
  $('#tbSub').textContent = S.view === 'cards' ? (n ? `${faD(n)} کارت ذخیره شده` : 'کارتی ذخیره نشده') : '';
  $('#searchWrap').hidden = n < 4;
  if (!n) {
    list.innerHTML = `<div class="empty"><img src="${(window.IMGS && IMGS.yellow) || ''}" alt=""><h2>هنوز کارتی نداری</h2><p>اولین کارتت رو اضافه کن تا هر وقت لازم شد دم دستت باشه.</p><button class="btn btn-primary" type="button" id="emptyAdd">${ic('plus', 20)}<span>افزودن کارت</span></button></div>`;
    $('#emptyAdd').addEventListener('click', () => openAdd());
    return;
  }
  const q = S.query.trim().toLowerCase();
  const arr = S.cards.filter(c => {
    if (!q) return true; const b = byId[c.bank] || {};
    return [b.fa, b.en, c.holder, c.number.slice(-4)].some(x => x && String(x).toLowerCase().includes(enD(q)));
  });
  if (!arr.length) { list.innerHTML = '<div class="empty"><h2>چیزی پیدا نشد</h2><p>یه عبارت دیگه رو امتحان کن.</p></div>'; return; }
  list.replaceChildren(...arr.map((c, i) => cardItem(c, i, first)));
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
  S.salt = b64(salt); S.key = await deriveKey(p1, salt); await persist(); toast('رمز عوض شد');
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
  let cards = null;
  await pinFlow('رمز فایل پشتیبان', 'رمزی رو وارد کن که موقع ساختن این پشتیبان داشتی', async pin => {
    try { const key = await deriveKey(pin, unb64(data.vault.salt)); cards = (await unseal(key, data.vault)).cards || []; return { ok: true, value: true }; }
    catch (err) { return { ok: false, msg: 'رمز اشتباهه.' }; }
  });
  if (!cards) return;
  let added = 0;
  cards.forEach(c => { if (!S.cards.some(x => x.number === c.number)) { S.cards.push({ ...c, id: uid() }); added++; } });
  await persist(); renderCards(); toast(added ? `${faD(added)} کارت اضافه شد` : 'کارت جدیدی توی فایل نبود');
});

/* ================= تنظیمات ================= */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (S.key) renderSettings(); });
const THEMES = [['ocean', 'اقیانوسی', 'linear-gradient(135deg,#62B8FF,#0A47C9)'], ['violet', 'بنفش', 'linear-gradient(135deg,#C39BFF,#4727C9)'], ['emerald', 'زمردی', 'linear-gradient(135deg,#6EF0CF,#04694B)'], ['sunset', 'غروب', 'linear-gradient(135deg,#FFC36B,#D93A78)'], ['graphite', 'گرافیتی', 'linear-gradient(135deg,#7C8CB0,#171B26)']];
function seg(name, opts, cur) { return `<div class="seg" data-seg="${name}">${opts.map(o => `<button type="button" data-v="${o[0]}" class="${String(cur) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`; }
function sw(name, on) { return `<button class="switch ${on ? 'on' : ''}" type="button" role="switch" aria-checked="${on}" data-sw="${name}"></button>`; }

const PROFILE_KEY = 'bankdooni.profile';
const BIO_KEY = 'bankdooni.bio';
function readProfile() {
  try { return Object.assign({ firstName: '', lastName: '', phone: '' }, JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}')); }
  catch (_) { return { firstName: '', lastName: '', phone: '' }; }
}
function showRequiredProfile() {
  if (readProfile().firstName && readProfile().lastName && readProfile().phone) return;
  const layer = document.createElement('div');
  layer.className = 'profile-onboarding';
  layer.innerHTML = `<div class="profile-onboarding-card glass">
    <div class="profile-onboarding-mark">✦</div>
    <h2>تکمیل اطلاعات کاربری</h2>
    <p>برای استفاده از نسخه جدید بانکدونی، لطفاً اطلاعات زیر را تکمیل کنید.</p>
    <label>نام<input id="onboardFirst" maxlength="40" autocomplete="given-name" placeholder="نام شما"></label>
    <label>نام خانوادگی<input id="onboardLast" maxlength="50" autocomplete="family-name" placeholder="نام خانوادگی شما"></label>
    <label>شماره تماس<input id="onboardPhone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="شماره تماس"></label>
    <div class="profile-onboarding-error" id="onboardError"></div>
    <button type="button" id="onboardSave">ذخیره و ادامه</button>
    <small>اطلاعات در حافظه همین دستگاه ذخیره می‌شود.</small>
  </div>`;
  document.body.appendChild(layer);
  const current = readProfile();
  $('#onboardFirst', layer).value = current.firstName;
  $('#onboardLast', layer).value = current.lastName;
  $('#onboardPhone', layer).value = current.phone;
  $('#onboardSave', layer).addEventListener('click', () => {
    const profile = {
      firstName: $('#onboardFirst', layer).value.trim(),
      lastName: $('#onboardLast', layer).value.trim(),
      phone: $('#onboardPhone', layer).value.trim()
    };
    if (!profile.firstName || !profile.lastName || !profile.phone) {
      $('#onboardError', layer).textContent = 'لطفاً هر سه فیلد را تکمیل کنید.';
      return;
    }
    if (!/^[0-9۰-۹+\-\s()]{8,20}$/.test(profile.phone)) {
      $('#onboardError', layer).textContent = 'شماره تماس را صحیح وارد کنید.';
      return;
    }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    layer.remove();
    toast('اطلاعات کاربری ذخیره شد.');
    if (S.view === 'settings') renderSettings();
  });
}
function showSectionTip(view) {
  const key = 'bankdooni.tip.' + view;
  if (localStorage.getItem(key)) return;
  const host = view === 'cards' ? $('#cardList') : $('#view-settings');
  if (!host) return;
  const tip = document.createElement('div');
  tip.className = 'section-tip glass';
  tip.innerHTML = view === 'cards'
    ? `<span class="tip-icon">i</span><div><b>راهنمای بخش کارت‌ها</b><p>برای افزودن کارت بانکی، دکمه + پایین صفحه را بزنید. با لمس هر کارت می‌توانید جزئیات و گزینه‌های آن را ببینید.</p></div><button type="button" aria-label="بستن">×</button>`
    : `<span class="tip-icon">i</span><div><b>راهنمای تنظیمات</b><p>در این بخش می‌توانید پروفایل، ورود اثر انگشت، ظاهر برنامه و راه‌های ارتباط با پشتیبانی را مدیریت کنید.</p></div><button type="button" aria-label="بستن">×</button>`;
  tip.querySelector('button').addEventListener('click', () => { localStorage.setItem(key, '1'); tip.remove(); });
  host.prepend(tip);
}
function b64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function fromB64url(value) {
  const s = value.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
}
function randomBytes(n = 32) { return crypto.getRandomValues(new Uint8Array(n)); }
async function prfKey(credential, salt) {
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge: randomBytes(32),
      timeout: 60000,
      userVerification: 'required',
      allowCredentials: [{ type: 'public-key', id: fromB64url(credential) }],
      extensions: { prf: { eval: { first: salt } } }
    }
  });
  const ext = assertion.getClientExtensionResults();
  const output = ext && ext.prf && ext.prf.results && ext.prf.results.first;
  if (!output) throw new Error('PRF_UNAVAILABLE');
  return crypto.subtle.importKey('raw', output, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}
async function enableBiometric() {
  if (!window.PublicKeyCredential || !navigator.credentials || !window.isSecureContext) {
    toast('ورود بیومتریک در این مرورگر یا آدرس پشتیبانی نمی‌شه؛ HTTPS لازمه.'); return;
  }
  const pin = prompt('برای فعال‌سازی اثر انگشت، رمز فعلی برنامه رو وارد کن:');
  if (!pin) return;
  try {
    const vault = JSON.parse(localStorage.getItem(VK) || '{}');
    const checkKey = await deriveKey(pin, unb64(vault.salt));
    await unseal(checkKey, vault);
  } catch (_) { toast('رمز ورود اشتباهه.'); return; }

  try {
    const userId = randomBytes(16);
    const created = await navigator.credentials.create({
      publicKey: {
        challenge: randomBytes(32),
        rp: { name: 'بانکدونی', id: location.hostname },
        user: { id: userId, name: 'bankdooni-user', displayName: 'کاربر بانکدونی' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
        timeout: 60000,
        attestation: 'none',
        extensions: { prf: {} }
      }
    });
    const credentialId = b64url(created.rawId);
    const salt = randomBytes(32);
    const key = await prfKey(credentialId, salt);
    const iv = randomBytes(12);
    const encryptedPin = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(pin));
    localStorage.setItem(BIO_KEY, JSON.stringify({
      credential: credentialId, salt: b64(salt), iv: b64(iv), pin: b64(new Uint8Array(encryptedPin))
    }));
    renderSettings();
    toast('ورود با اثر انگشت فعال شد.');
  } catch (err) {
    console.error(err);
    toast(err && err.message === 'PRF_UNAVAILABLE'
      ? 'این گوشی یا مرورگر قابلیت امن PRF را پشتیبانی نمی‌کنه.'
      : 'فعال‌سازی اثر انگشت انجام نشد یا لغو شد.');
  }
}
async function biometricUnlock() {
  const saved = (() => { try { return JSON.parse(localStorage.getItem(BIO_KEY) || 'null'); } catch (_) { return null; } })();
  if (!saved) { toast('ورود با اثر انگشت فعال نیست.'); return; }
  try {
    const key = await prfKey(saved.credential, unb64(saved.salt));
    const pinBytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(saved.iv) }, key, unb64(saved.pin));
    await onLockPin(dec.decode(pinBytes));
  } catch (err) {
    console.error(err);
    toast('احراز هویت اثر انگشت انجام نشد؛ با رمز وارد شو.');
  }
}
function disableBiometric() {
  localStorage.removeItem(BIO_KEY);
  renderSettings();
  toast('ورود با اثر انگشت غیرفعال شد.');
}

function renderSettings() {
  const s = S.set, v = $('#view-settings'), top = v.scrollTop;
  v.innerHTML = `<div class="set-wrap">
    <div class="g-title">ظاهر</div>
    <div class="group glass">
      <div class="setrow col"><div class="t">رنگ‌بندی</div><div class="swatches">${THEMES.map(t => `<button class="sw ${s.theme === t[0] ? 'on' : ''}" type="button" data-theme="${t[0]}" aria-label="${t[1]}" style="background:${t[2]}"></button>`).join('')}</div></div>
      <div class="setrow col"><div class="t">میزان محو بودن شیشه</div><input type="range" min="6" max="44" step="1" value="${s.blur}" data-range="blur" aria-label="میزان محو بودن شیشه"></div>
      <div class="setrow col"><div class="t">شفافیت شیشه</div><input type="range" min="8" max="45" step="1" value="${Math.round(s.alpha * 100)}" data-range="alpha" aria-label="شفافیت شیشه"></div>
      <div class="setrow col"><div class="t">اندازه نوشته</div>${seg('fs', [[0.92, 'کوچک'], [1, 'متوسط'], [1.1, 'بزرگ']], s.fs)}</div>
      <div class="setrow"><div><div class="t">انیمیشن‌ها</div><div class="s">حرکت‌های نرم و پس‌زمینه‌ی متحرک</div></div>${sw('motion', s.motion)}</div>
      <div class="setrow"><div><div class="t">کارت سه‌بعدی</div><div class="s">با لمس کارت، کج می‌شه و برق می‌زنه</div></div>${sw('tilt', s.tilt)}</div>
    </div>
    <div class="g-title">پروفایل کاربری</div>
    <div class="group glass profile-group">
      <label class="profile-field"><span>نام</span><input id="profileFirstName" type="text" maxlength="40" autocomplete="given-name" placeholder="نام" value="${esc(readProfile().firstName)}"></label>
      <label class="profile-field"><span>نام خانوادگی</span><input id="profileLastName" type="text" maxlength="50" autocomplete="family-name" placeholder="نام خانوادگی" value="${esc(readProfile().lastName)}"></label>
      <label class="profile-field"><span>شماره تماس</span><input id="profilePhone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="شماره تماس" value="${esc(readProfile().phone)}"></label>
      <button class="profile-save" type="button" data-act="profileSave">ذخیره پروفایل</button>
    </div>
    <div class="g-title">امنیت</div>
    <div class="group glass">
      <div class="setrow"><div><div class="t">مخفی کردن شماره در لیست</div><div class="s">وسط شماره کارت ستاره نشون داده می‌شه</div></div>${sw('mask', s.mask)}</div>
      <div class="setrow col"><div class="t">قفل خودکار بعد از خروج</div>${seg('autolock', [[0, 'فوری'], [30, '۳۰ ثانیه'], [60, '۱ دقیقه'], [300, '۵ دقیقه']], s.autolock)}</div>
      <button class="setrow btnrow" type="button" data-act="pin"><div><div class="t">تغییر رمز ورود</div></div>${ic('lock', 22)}</button>
      <button class="setrow btnrow" type="button" data-act="biometric"><div><div class="t">${localStorage.getItem(BIO_KEY) ? 'تنظیم مجدد اثر انگشت' : 'فعال‌سازی ورود با اثر انگشت'}</div><div class="s">استفاده از حسگر بیومتریک گوشی</div></div>${ic('shield', 22)}</button>
      ${localStorage.getItem(BIO_KEY) ? `<button class="setrow btnrow danger" type="button" data-act="biometricOff"><div><div class="t">غیرفعال کردن اثر انگشت</div></div>${ic('x', 22)}</button>` : ''}
      <button class="setrow btnrow" type="button" data-act="lock"><div><div class="t">قفل کردن همین الان</div></div>${ic('shield', 22)}</button>
    </div>
    <div class="g-title">اطلاعات</div>
    <div class="group glass">
      <button class="setrow btnrow" type="button" data-act="export"><div><div class="t">گرفتن فایل پشتیبان</div><div class="s">رمزگذاری‌شده. فقط با رمز خودت باز می‌شه</div></div>${ic('down', 22)}</button>
      <button class="setrow btnrow" type="button" data-act="import"><div><div class="t">بازیابی از فایل پشتیبان</div></div>${ic('up', 22)}</button>
      ${deferredInstall ? `<button class="setrow btnrow" type="button" data-act="install"><div><div class="t">نصب روی صفحه‌ی گوشی</div></div>${ic('phone', 22)}</button>` : ''}
      <button class="setrow btnrow danger" type="button" data-act="wipe"><div><div class="t">پاک کردن همه‌ی اطلاعات</div><div class="s">کارت‌ها و رمز برای همیشه پاک می‌شن</div></div>${ic('trash', 22)}</button>
    </div>
    <div class="g-title">پشتیبانی</div>
    <div class="group glass support-group">
      <a class="support-row" href="https://t.me/ramzanipv" target="_blank" rel="noopener noreferrer"><span>تلگرام</span><strong>@ramzanipv</strong></a>
      <a class="support-row" href="tel:09028578767"><span>شماره تماس</span><strong dir="ltr">۰۹۰۲۸۵۷۸۷۶۷</strong></a>
    </div>
    <div class="about"><img src="${(window.IMGS && IMGS.glass) || ''}" alt=""><div>بانکدونی</div><div>اطلاعات فقط رمزگذاری‌شده روی همین گوشی ذخیره می‌شه و جایی فرستاده نمی‌شه.</div><div class="hertbom-watermark">ساخته شده توسط استدیو <b>HERTBOM</b></div></div>
  </div>`;
  v.scrollTop = top;
}
$('#view-settings').addEventListener('click', e => {
  const s = S.set, t = e.target.closest('button'); if (!t) return;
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
  if (a === 'pin') changePin();
  else if (a === 'biometric') enableBiometric();
  else if (a === 'biometricOff') disableBiometric();
  else if (a === 'profileSave') {
    const profile = {
      firstName: $('#profileFirstName').value.trim(),
      lastName: $('#profileLastName').value.trim(),
      phone: $('#profilePhone').value.trim()
    };
    if (!profile.firstName || !profile.lastName || !profile.phone) { toast('لطفاً هر سه فیلد پروفایل رو تکمیل کن.'); return; }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    toast('پروفایل ذخیره شد.');
  }
  else if (a === 'lock') lockNow();
  else if (a === 'export') exportBackup();
  else if (a === 'import') $('#fileIn').click();
  else if (a === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall = null; renderSettings(); }
  else if (a === 'wipe') confirmBox({
    title: 'همه‌ی اطلاعات پاک بشه؟', text: 'همه‌ی کارت‌ها و رمز ورود برای همیشه پاک می‌شن و قابل برگشت نیستن.', img: IMGS.red, yes: 'پاک کن', danger: true,
    onYes: () => { localStorage.removeItem(VK); localStorage.removeItem(FK); showLock(); }
  });
}

/* ================= جابه‌جایی بین نماها ================= */
function switchView(v) {
  S.view = v;
  $$('.view').forEach(x => x.classList.toggle('active', x.id === 'view-' + v));
  $$('.tab').forEach(x => x.classList.toggle('active', x.dataset.view === v));
  $('#tbTitle').textContent = v === 'cards' ? 'بانکدونی' : 'تنظیمات';
  if (v === 'settings') { renderSettings(); $('#tbSub').textContent = ''; showSectionTip('settings'); }
  else if (S.key) { $('#tbSub').textContent = S.cards.length ? `${faD(S.cards.length)} کارت ذخیره شده` : 'کارتی ذخیره نشده'; showSectionTip('cards'); }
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
  $('#lockNow').addEventListener('click', lockNow);
  $('#search').addEventListener('input', e => { S.query = e.target.value; renderCards(); });
  $('#biometricUnlock').addEventListener('click', biometricUnlock);
  $('#forgot').addEventListener('click', () => confirmBox({
    title: 'رمز رو فراموش کردی؟', text: 'رمز قابل بازیابی نیست. برای شروع دوباره باید همه‌ی اطلاعات ذخیره‌شده پاک بشه.', img: IMGS.red, yes: 'پاک کردن و شروع دوباره', danger: true,
    onYes: () => { localStorage.removeItem(VK); localStorage.removeItem(FK); showLock(); }
  }));
  showLock();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
