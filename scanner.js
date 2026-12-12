(() => {
  const CARD_SELECTORS = 'input[type="tel"], input[inputmode="numeric"], #cardNumber, [name="cardNumber"]';

  function formatCardNumber(raw) {
    const digits = (raw || '').replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  function normalizeDigits(str) {
    return (str || '')
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
  }

  function extractCardAndSheba(rawText) {
    const clean = normalizeDigits(rawText);

    // استخراج شماره کارت ۱۶ رقمی
    let card = '';
    const grouped = clean.match(/\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/);
    if (grouped) {
      card = grouped[0].replace(/\D/g, '').slice(0, 16);
    } else {
      const allDigits = clean.replace(/\D/g, '');
      const m16 = allDigits.match(/\d{16}/);
      if (m16) card = m16[0];
    }

    // استخراج شماره شبا (IR + 24 رقم یا 24 رقم پشت سر هم کنار IR)
    let sheba24 = '';
    const irMatch = clean.replace(/\s+/g, '').match(/IR(\d{24})/i);
    if (irMatch) {
      sheba24 = irMatch[1];
    } else {
      const m24 = clean.replace(/\D/g, '').match(/\d{24}/);
      if (m24) sheba24 = m24[0];
    }

    return { card, sheba24 };
  }

  function findCardInput() {
    const scope = document.getElementById('addBody') || document;
    const inputs = Array.from(scope.querySelectorAll('input'));
    return (
      inputs.find((el) => /card|num|شماره|کارت/i.test(`${el.id} ${el.name} ${el.placeholder} ${el.getAttribute('aria-label') || ''}`)) ||
      scope.querySelector(CARD_SELECTORS) ||
      null
    );
  }

  function findShebaInput() {
    const scope = document.getElementById('addBody') || document;
    const inputs = Array.from(scope.querySelectorAll('input'));
    return (
      inputs.find((el) => /sheba|iban|شبا|ir/i.test(`${el.id} ${el.name} ${el.placeholder} ${el.getAttribute('aria-label') || ''}`)) ||
      null
    );
  }

  function setInputValue(el, val) {
    if (!el || !val) return;
    el.value = val;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function loadTesseract() {
    return new Promise((resolve, reject) => {
      if (window.Tesseract) return resolve(window.Tesseract);
      const urls = [
        'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
        'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'
      ];
      let i = 0;
      const next = () => {
        if (i >= urls.length) return reject(new Error('OCR load failed'));
        const s = document.createElement('script');
        s.src = urls[i++];
        s.async = true;
        s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : next());
        s.onerror = next;
        document.head.appendChild(s);
      };
      next();
    });
  }

  function buildScannerUI() {
    if (document.getElementById('bdScannerBox')) return null;

    const box = document.createElement('div');
    box.id = 'bdScannerBox';
    box.className = 'bd-scanner';
    box.innerHTML = `
      <div class="bd-scanner-head">
        <span>اسکن کارت و شبا</span>
        <small>عکس را واضح و افقی بگیرید</small>
      </div>
      <div class="bd-scanner-btns">
        <label class="bd-btn bd-btn-cam">
          دوربین
          <input type="file" id="bdCamInput" accept="image/*" capture="environment" hidden>
        </label>
        <label class="bd-btn bd-btn-gal">
          گالری
          <input type="file" id="bdGalInput" accept="image/*" hidden>
        </label>
      </div>
      <div id="bdScannerStage" class="bd-scanner-stage" hidden>
        <canvas id="bdCanvas"></canvas>
        <div class="bd-scanner-row">
          <input type="text" id="bdDigitsInput" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000">
          <button type="button" id="bdApplyBtn" class="bd-btn bd-btn-apply">انتقال به فرم</button>
        </div>
        <input type="text" id="bdShebaInput" inputmode="numeric" maxlength="24" placeholder="شماره شبا ۲۴ رقمی (در صورت وجود)" style="width:100%;margin-top:8px;border-radius:10px;border:1px solid rgba(255,255,255,0.2);background:rgba(0,0,0,0.25);color:#fff;padding:9px 10px;direction:ltr;text-align:center;">
        <p id="bdScannerStatus" class="bd-scanner-status"></p>
      </div>
    `;

    const camInput = box.querySelector('#bdCamInput');
    const galInput = box.querySelector('#bdGalInput');
    const stage = box.querySelector('#bdScannerStage');
    const canvas = box.querySelector('#bdCanvas');
    const digitsInput = box.querySelector('#bdDigitsInput');
    const shebaInput = box.querySelector('#bdShebaInput');
    const statusEl = box.querySelector('#bdScannerStatus');
    const applyBtn = box.querySelector('#bdApplyBtn');

    function handleFile(file) {
      if (!file) return;
      stage.hidden = false;
      digitsInput.value = '';
      shebaInput.value = '';
      statusEl.textContent = 'در حال آماده‌سازی تصویر...';

      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        try {
          const maxW = 1200;
          const scale = img.width > maxW ? maxW / img.width : 1;
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);

          const ctx = canvas.getContext('2d');
          ctx.filter = 'grayscale(100%) contrast(175%) brightness(106%)';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          statusEl.textContent = 'در حال خواندن شماره کارت و شبا...';
          const Tess = await loadTesseract();
          const { data } = await Tess.recognize(canvas, 'eng');

          const { card, sheba24 } = extractCardAndSheba(data.text || '');
          if (card) digitsInput.value = formatCardNumber(card);
          if (sheba24) shebaInput.value = sheba24;

          if (card || sheba24) {
            statusEl.textContent =
              `تشخیص انجام شد` +
              (card ? ` | کارت: ${formatCardNumber(card)}` : '') +
              (sheba24 ? ` | شبا: IR${sheba24}` : '');
          } else {
            statusEl.textContent = 'عددی از عکس خوانده نشد؛ عکس نزدیک‌تر بگیرید یا دستی وارد کنید.';
          }
        } catch (err) {
          statusEl.textContent = 'موتور خواندن لود نشد (احتمالاً اینترنت/CDN در مرورگر بسته است)؛ دستی وارد کنید.';
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        statusEl.textContent = 'باز کردن عکس ممکن نبود.';
      };
      img.src = url;
    }

    camInput.addEventListener('change', (e) => handleFile(e.target.files && e.target.files[0]));
    galInput.addEventListener('change', (e) => handleFile(e.target.files && e.target.files[0]));

    digitsInput.addEventListener('input', () => {
      digitsInput.value = formatCardNumber(digitsInput.value);
    });

    shebaInput.addEventListener('input', () => {
      shebaInput.value = normalizeDigits(shebaInput.value).replace(/\D/g, '').slice(0, 24);
    });

    applyBtn.addEventListener('click', () => {
      const cardFormatted = formatCardNumber(digitsInput.value);
      const shebaClean = normalizeDigits(shebaInput.value).replace(/\D/g, '').slice(0, 24);

      if (!cardFormatted && !shebaClean) {
        statusEl.textContent = 'شماره کارت یا شبا را وارد کنید.';
        return;
      }

      const cardTarget = findCardInput();
      const shebaTarget = findShebaInput();

      if (cardTarget && cardFormatted) setInputValue(cardTarget, cardFormatted);
      if (shebaTarget && shebaClean) setInputValue(shebaTarget, shebaClean);

      statusEl.textContent = 'اطلاعات به فرم منتقل شد.';
    });

    return box;
  }

  function injectScannerIntoAddLayer() {
    const addBody = document.getElementById('addBody');
    const layerAdd = document.getElementById('layerAdd');
    if (!addBody || !layerAdd) return;

    const isOpen =
      layerAdd.classList.contains('open') ||
      layerAdd.classList.contains('active') ||
      getComputedStyle(layerAdd).display !== 'none';
    if (!isOpen) return;

    if (!document.getElementById('bdScannerBox')) {
      const ui = buildScannerUI();
      if (ui) addBody.prepend(ui);
    }
  }

  const observer = new MutationObserver(() => injectScannerIntoAddLayer());
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
  window.addEventListener('DOMContentLoaded', injectScannerIntoAddLayer);
})();
