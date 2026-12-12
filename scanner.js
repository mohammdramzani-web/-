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

  function buildScannerUI() {
    if (document.getElementById('bdScannerBox')) return null;

    const box = document.createElement('div');
    box.id = 'bdScannerBox';
    box.className = 'bd-scanner';
    box.innerHTML = `
      <div class="bd-scanner-head">
        <span>اسکن شماره کارت</span>
        <small>نوار شماره کارت را در کادر قرار دهید</small>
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
        <div class="bd-crop-wrap">
          <canvas id="bdCanvas"></canvas>
          <div id="bdCropBand" class="bd-crop-band" aria-hidden="true"></div>
        </div>
        <label class="bd-range-row">
          <span>موقعیت نوار اعداد</span>
          <input type="range" id="bdBandPos" min="15" max="75" value="48">
        </label>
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
    const cropBand = box.querySelector('#bdCropBand');
    const bandPos = box.querySelector('#bdBandPos');
    const digitsInput = box.querySelector('#bdDigitsInput');
    const statusEl = box.querySelector('#bdScannerStatus');
    const applyBtn = box.querySelector('#bdApplyBtn');

    let loadedImg = null;

    function updateBandVisual() {
      const topPct = Number(bandPos.value || 48);
      cropBand.style.top = `${topPct}%`;
      cropBand.style.height = '22%';
    }

    function renderProcessedImage() {
      if (!loadedImg) return;
      const maxW = 1000;
      const scale = loadedImg.width > maxW ? maxW / loadedImg.width : 1;
      canvas.width = Math.round(loadedImg.width * scale);
      canvas.height = Math.round(loadedImg.height * scale);

      const ctx = canvas.getContext('2d');
      ctx.filter = 'grayscale(100%) contrast(175%) brightness(108%)';
      ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);
      updateBandVisual();
    }

    async function tryNativeDetector() {
      if (!('BarcodeDetector' in window)) return '';
      try {
        const detector = new window.BarcodeDetector();
        const codes = await detector.detect(canvas);
        const raw = codes.map((c) => c.rawValue || '').join(' ').replace(/\D/g, '');
        return raw.length >= 12 ? raw.slice(0, 16) : '';
      } catch (_) {
        return '';
      }
    }

    function handleFile(file) {
      if (!file) return;
      stage.hidden = false;
      digitsInput.value = '';
      statusEl.textContent = 'در حال آماده‌سازی تصویر...';

      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        loadedImg = img;
        renderProcessedImage();
        URL.revokeObjectURL(url);

        const detected = await tryNativeDetector();
        if (detected) {
          digitsInput.value = formatCardNumber(detected);
          statusEl.textContent = 'شماره کارت تشخیص داده شد؛ روی «انتقال به فرم» بزنید.';
        } else {
          statusEl.textContent = 'نوار سبز را روی شماره کارت تنظیم کنید و ارقام را وارد یا منتقل کنید.';
          digitsInput.focus();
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
    bandPos.addEventListener('input', updateBandVisual);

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
        statusEl.textContent = 'فیلد شماره کارت پیدا نشد؛ کد را دستی وارد کنید.';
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
