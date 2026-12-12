(() => {
  const TARGET_INPUT_SELECTOR = 'input[type="tel"], input[inputmode="numeric"], #cardNumber, [name="cardNumber"]';

  function formatCardNumber(raw) {
    const digits = (raw || '').replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  function findCardInput(container) {
    const scope = container || document.getElementById('addBody') || document;
    const inputs = Array.from(scope.querySelectorAll('input'));
    return (
      inputs.find((el) => /card|num|شماره|کارت/i.test(`${el.id} ${el.name} ${el.placeholder} ${el.getAttribute('aria-label') || ''}`)) ||
      scope.querySelector(TARGET_INPUT_SELECTOR) ||
      null
    );
  }

  function loadScriptFromUrls(urls) {
    return new Promise((resolve, reject) => {
      if (window.Tesseract) return resolve(window.Tesseract);

      let idx = 0;
      const tryNext = () => {
        if (idx >= urls.length) {
          reject(new Error('همه لینک‌های کتابخانه OCR مسدود یا ناموفق بودند'));
          return;
        }
        const url = urls[idx++];
        const s = document.createElement('script');
        s.src = url;
        s.async = true;
        s.onload = () => {
          if (window.Tesseract) resolve(window.Tesseract);
          else tryNext();
        };
        s.onerror = () => tryNext();
        document.head.appendChild(s);
      };

      tryNext();
    });
  }

  function extractCardDigits(text) {
    const clean = (text || '')
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));

    const grouped = clean.match(/\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/);
    if (grouped) return grouped[0].replace(/\D/g, '');

    const allDigits = clean.replace(/\D/g, '');
    const m16 = allDigits.match(/\d{16}/);
    return m16 ? m16[0] : allDigits.slice(0, 16);
  }

  function buildScannerUI() {
    if (document.getElementById('bdScannerBox')) return null;

    const box = document.createElement('div');
    box.id = 'bdScannerBox';
    box.className = 'bd-scanner';
    box.innerHTML = `
      <div class="bd-scanner-head">
        <span>اسکن شماره کارت</span>
        <small>عکس را نزدیک و صاف بگیرید</small>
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
        <p id="bdScannerStatus" class="bd-scanner-status"></p>
      </div>
    `;

    const camInput = box.querySelector('#bdCamInput');
    const galInput = box.querySelector('#bdGalInput');
    const stage = box.querySelector('#bdScannerStage');
    const canvas = box.querySelector('#bdCanvas');
    const digitsInput = box.querySelector('#bdDigitsInput');
    const statusEl = box.querySelector('#bdScannerStatus');
    const applyBtn = box.querySelector('#bdApplyBtn');

    function handleFile(file) {
      if (!file) return;
      stage.hidden = false;
      digitsInput.value = '';
      statusEl.textContent = 'در حال آماده‌سازی تصویر کارت...';

      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        try {
          const maxW = 1100;
          const scale = img.width > maxW ? maxW / img.width : 1;
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);

          const ctx = canvas.getContext('2d');
          ctx.filter = 'grayscale(100%) contrast(180%) brightness(105%)';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          statusEl.textContent = 'در حال بارگذاری موتور تشخیص اعداد...';
          const Tess = await loadScriptFromUrls([
            'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
            'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'
          ]);

          statusEl.textContent = 'در حال خواندن ارقام از روی عکس...';
          const { data } = await Tess.recognize(canvas, 'eng', {
            tessedit_char_whitelist: '0123456789 '
          });

          const digits = extractCardDigits(data.text || '');
          if (digits.length >= 12) {
            digitsInput.value = formatCardNumber(digits);
            statusEl.textContent =
              digits.length === 16
                ? 'شماره ۱۶ رقمی تشخیص داده شد؛ روی «انتقال به فرم» بزنید.'
                : `${digits.length} رقم پیدا شد؛ در صورت نیاز کامل کنید.`;
          } else {
            statusEl.textContent = 'عددی واضح پیدا نشد؛ عکس نزدیک‌تر بگیرید یا دستی بنویسید.';
            digitsInput.focus();
          }
        } catch (err) {
          statusEl.textContent = 'موتور تشخیص خودکار باز نشد (احتمالاً محدودیت شبکه یا CSP)؛ شماره را دستی وارد کنید.';
          digitsInput.focus();
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        statusEl.textContent = 'خواندن تصویر ممکن نبود؛ عکس دیگری انتخاب کنید.';
      };
      img.src = url;
    }

    camInput.addEventListener('change', (e) => handleFile(e.target.files && e.target.files[0]));
    galInput.addEventListener('change', (e) => handleFile(e.target.files && e.target.files[0]));

    digitsInput.addEventListener('input', () => {
      digitsInput.value = formatCardNumber(digitsInput.value);
    });

    applyBtn.addEventListener('click', () => {
      const formatted = formatCardNumber(digitsInput.value);
      if (!formatted) {
        statusEl.textContent = 'ابتدا شماره کارت را وارد کنید.';
        return;
      }
      const target = findCardInput();
      if (target) {
        target.value = formatted;
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        statusEl.textContent = 'شماره کارت به فرم منتقل شد.';
      } else {
        statusEl.textContent = 'فیلد شماره کارت در فرم پیدا نشد؛ کد را دستی وارد کنید.';
      }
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
