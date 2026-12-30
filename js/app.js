/* Logique interactive — Miami Grace Food */
(function () {
  const { BRAND, I18N, DISHES } = window.MG_DATA || {};
  if (!BRAND || !I18N || !DISHES) return;

  let lang = 'fr';
  let currentDetailId = null;
  
  try {
    const savedLang = localStorage.getItem('mg_site_lang');
    if (savedLang === 'en' || savedLang === 'fr') lang = savedLang;
  } catch (e) {}
  
  const cardOuter = document.getElementById('card-outer');
  const cardFlipInner = document.getElementById('card-flip-inner');
  const glareFront = document.getElementById('glare-front');
  const glareBack = document.getElementById('glare-back');
  const detailBackdrop = document.getElementById('detail-backdrop');
  const qrBackdrop = document.getElementById('qr-backdrop');
  const qrCanvas = document.getElementById('qr-canvas');
  const qrUrlInput = document.getElementById('qr-url-input');
  const qrLogoSource = document.getElementById('qr-logo-source');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  
  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || I18N.fr[key];
  }
  
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
  
  let toastTimer = null;
  function showToast(msg) {
    toastText.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }
  
  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
    } else fallbackCopy(text, msg);
  }
  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(msg); } catch (e) { showToast(t('toastCopyFail')); }
    document.body.removeChild(ta);
  }
  
  function renderCardServices() {
    const container = document.getElementById('card-services-list');
    container.innerHTML = t('cardServices').map(s =>
      `<span class="px-2.5 py-0.5 rounded-full border border-[#f5911f]/55 bg-[#2a0308]/75 text-[8.5px] sm:text-[9.5px] font-medium tracking-wide text-amber-50">${escapeHtml(s)}</span>`
    ).join('');
  }
  
  function renderPlateStrip() {
    const strip = document.getElementById('plate-strip');
    strip.innerHTML = DISHES.map(d => {
      const loc = d[lang] || d.fr;
      return `
        <button type="button" data-open-dish="${d.id}" class="plate-thumb group flex flex-col items-center gap-1.5 text-center">
          <div class="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#f5911f] to-[#ffb04c] shadow-lg">
            <img src="${d.image}" alt="${escapeHtml(loc.name)}" class="w-full h-full object-cover rounded-full" />
          </div>
          <span class="text-[10px] sm:text-[11px] font-medium text-amber-100/85 group-hover:text-amber-300 truncate w-full">${escapeHtml(loc.categoryShort)}</span>
        </button>
      `;
    }).join('');
    strip.querySelectorAll('[data-open-dish]').forEach(btn => {
      btn.addEventListener('click', () => openDishDetail(btn.getAttribute('data-open-dish')));
    });
  }
  
  function openDishDetail(id) {
    const d = DISHES.find(x => x.id === id);
    if (!d) return;
    const loc = d[lang] || d.fr;
    currentDetailId = id;
    document.getElementById('detail-img').src = d.image;
    document.getElementById('detail-img').alt = loc.name;
    document.getElementById('detail-cat').textContent = loc.category;
    document.getElementById('detail-name').textContent = loc.name;
    document.getElementById('detail-desc').textContent = loc.desc;
    detailBackdrop.classList.add('is-open');
  }
  
  function closeDetail() {
    detailBackdrop.classList.remove('is-open');
    currentDetailId = null;
  }
  document.getElementById('close-detail-btn').addEventListener('click', closeDetail);
  detailBackdrop.addEventListener('click', (e) => { if (e.target === detailBackdrop) closeDetail(); });
  
  function applyLanguage() {
    document.documentElement.lang = lang;
    document.getElementById('lang-label').textContent = lang === 'fr' ? 'FR | EN' : 'EN | FR';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key && I18N[lang][key]) el.textContent = I18N[lang][key];
    });
    document.getElementById('card-front-role').textContent = t('cardRole');
    document.getElementById('lbl-action-wa').textContent = t('dockWa');
    document.getElementById('lbl-action-qr').textContent = t('dockQr');
    document.getElementById('lbl-action-flip').textContent = t('dockFlip');
    document.getElementById('lbl-action-email').textContent = t('dockEmail');
    document.getElementById('lbl-action-vcard').textContent = t('dockVcard');
    document.getElementById('whatsapp-btn').setAttribute('title', t('whatsapp'));
    document.getElementById('whatsapp-btn').setAttribute('aria-label', t('whatsapp'));
    document.getElementById('qr-btn').setAttribute('title', t('qrBtn'));
    document.getElementById('qr-btn').setAttribute('aria-label', t('qrBtn'));
    document.getElementById('flip-btn').setAttribute('title', t('flip'));
    document.getElementById('flip-btn').setAttribute('aria-label', t('flip'));
    document.getElementById('email-btn').setAttribute('title', t('sendEmail'));
    document.getElementById('email-btn').setAttribute('aria-label', t('sendEmail'));
    document.getElementById('vcard-btn').setAttribute('title', t('saveContact'));
    document.getElementById('vcard-btn').setAttribute('aria-label', t('saveContact'));
    document.getElementById('footer-hint').textContent = t('footerHint');
    document.getElementById('card-outer').setAttribute('aria-label', t('cardAria'));
    document.getElementById('qr-modal-title').textContent = t('qrTitle');
    document.getElementById('qr-url-label').textContent = t('qrUrlLabel');
    document.getElementById('qr-copy-url-btn').textContent = t('qrCopyLink');
    document.getElementById('qr-download-btn').textContent = t('qrDownload');
    document.getElementById('close-detail-btn').setAttribute('aria-label', t('closeAria'));
    document.getElementById('close-qr-btn').setAttribute('aria-label', t('closeAria'));
  
    const waMsg = encodeURIComponent(t('waMessage'));
    document.getElementById('whatsapp-btn').href = `https://wa.me/${BRAND.waDigits}?text=${waMsg}`;
  
    renderCardServices();
    renderPlateStrip();
    if (currentDetailId) openDishDetail(currentDetailId);
  }
  
  // QR Code Generator with centered Miami Grace Food Logo
function getDefaultQrUrl() {
  return BRAND.siteUrl;
}
  
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  
  function renderQrWithLogo(urlText) {
    const cleanUrl = (urlText || '').trim() || getDefaultQrUrl();
    let qr;
    try {
      qr = window.generateQR(cleanUrl);
    } catch (err) {
      showToast(lang === 'fr' ? 'Lien trop long pour le QR Code' : 'Link too long for QR Code');
      return;
    }
    const canvasSize = 640;
    qrCanvas.width = canvasSize;
    qrCanvas.height = canvasSize;
    const ctx = qrCanvas.getContext('2d');
  
    ctx.fillStyle = '#fff8f2';
    ctx.fillRect(0, 0, canvasSize, canvasSize);
  
    const quiet = 4;
    const totalMods = qr.size + quiet * 2;
    const cell = canvasSize / totalMods;
  
    ctx.fillStyle = '#38040b';
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          const x = Math.floor((c + quiet) * cell);
          const y = Math.floor((r + quiet) * cell);
          const w = Math.ceil((c + quiet + 1) * cell) - x;
          const h = Math.ceil((r + quiet + 1) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }
  
    const badgeSize = Math.round(canvasSize * 0.22);
    const bx = (canvasSize - badgeSize) / 2;
    const by = (canvasSize - badgeSize) / 2;
  
    ctx.fillStyle = '#fff8f2';
    drawRoundedRect(ctx, bx - 8, by - 8, badgeSize + 16, badgeSize + 16, 22);
    ctx.fill();
  
    ctx.fillStyle = '#46000a';
    drawRoundedRect(ctx, bx, by, badgeSize, badgeSize, 18);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f5911f';
    ctx.stroke();
  
    if (qrLogoSource && qrLogoSource.complete && qrLogoSource.naturalWidth > 0) {
      const pad = 12;
      const maxW = badgeSize - pad * 2;
      const maxH = badgeSize - pad * 2;
      const ratio = Math.min(maxW / qrLogoSource.naturalWidth, maxH / qrLogoSource.naturalHeight);
      const lw = qrLogoSource.naturalWidth * ratio;
      const lh = qrLogoSource.naturalHeight * ratio;
      ctx.drawImage(qrLogoSource, bx + (badgeSize - lw) / 2, by + (badgeSize - lh) / 2, lw, lh);
    }
  }
  
  document.getElementById('qr-btn').addEventListener('click', () => {
    if (!qrUrlInput.value.trim()) qrUrlInput.value = getDefaultQrUrl();
    renderQrWithLogo(qrUrlInput.value);
    qrBackdrop.classList.add('is-open');
  });
  document.getElementById('close-qr-btn').addEventListener('click', () => qrBackdrop.classList.remove('is-open'));
  qrBackdrop.addEventListener('click', (e) => { if (e.target === qrBackdrop) qrBackdrop.classList.remove('is-open'); });
  qrUrlInput.addEventListener('input', () => renderQrWithLogo(qrUrlInput.value));
  qrLogoSource.addEventListener('load', () => {
    if (qrBackdrop.classList.contains('is-open')) renderQrWithLogo(qrUrlInput.value);
  });
  document.getElementById('qr-copy-url-btn').addEventListener('click', () => {
    copyText(qrUrlInput.value.trim() || getDefaultQrUrl(), t('qrLinkCopied'));
  });
  document.getElementById('qr-download-btn').addEventListener('click', () => {
    renderQrWithLogo(qrUrlInput.value);
    const link = document.createElement('a');
    link.download = 'miami_grace_food_qr.png';
    link.href = qrCanvas.toDataURL('image/png');
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    showToast(t('qrDownloaded'));
  });
  
  // vCard Download
  // vCard Download
  document.getElementById('vcard-btn').addEventListener('click', () => {
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:' + BRAND.name,
      'ORG:' + BRAND.name,
      'TITLE:' + t('cardRole'),
      'TEL;TYPE=CELL,VOICE:' + BRAND.phone,
      'EMAIL;TYPE=WORK:' + BRAND.email,
      'URL:' + BRAND.siteUrl,
      'ADR;TYPE=WORK:;;Incal N7, Limete - Kingabwa;Kinshasa;;;RDC',
      'NOTE:' + BRAND.slogan,
      'END:VCARD'
    ].join('\r\n');
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'miami_grace_food.vcf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(t('toastVcardSaved'));
  });
  
  // Language Toggle
  document.getElementById('lang-toggle-btn').addEventListener('click', () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    try { localStorage.setItem('mg_site_lang', lang); } catch (e) {}
    applyLanguage();
  });
  
  // Flip & 3D Tilt
  let isFlipped = false;
  function toggleFlip() {
    isFlipped = !isFlipped;
    cardFlipInner.classList.toggle('is-flipped', isFlipped);
    const fb = document.getElementById('flip-btn');
    if (fb) fb.classList.toggle('is-flipped-state', isFlipped);
  }
  cardOuter.addEventListener('click', toggleFlip);
  cardOuter.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); }
  });
  document.getElementById('flip-btn').addEventListener('click', toggleFlip);
  
  function applyTilt(cx, cy) {
    const r = cardOuter.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    const py = Math.max(0, Math.min(1, (cy - r.top) / r.height));
    cardOuter.style.transform = `rotateX(${((0.5 - py) * 18).toFixed(2)}deg) rotateY(${((px - 0.5) * 22).toFixed(2)}deg)`;
    glareFront.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    glareFront.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    glareBack.style.setProperty('--mx', ((1 - px) * 100).toFixed(1) + '%');
    glareBack.style.setProperty('--my', (py * 100).toFixed(1) + '%');
  }
  cardOuter.addEventListener('mousemove', (e) => applyTilt(e.clientX, e.clientY));
  cardOuter.addEventListener('mouseleave', () => { cardOuter.style.transform = 'rotateX(0) rotateY(0)'; });
  cardOuter.addEventListener('touchstart', (e) => {
    cardOuter.classList.add('is-touching');
    if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  cardOuter.addEventListener('touchmove', (e) => {
    if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  cardOuter.addEventListener('touchend', () => {
    cardOuter.classList.remove('is-touching');
    cardOuter.style.transform = 'rotateX(0) rotateY(0)';
  });
  
  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (detailBackdrop.classList.contains('is-open')) closeDetail();
      if (qrBackdrop.classList.contains('is-open')) qrBackdrop.classList.remove('is-open');
    }
  });
  
  // Subtle background parallax
  window.addEventListener('mousemove', (e) => {
    const wrap = document.getElementById('scene-photo-wrap');
    wrap.style.setProperty('--px', (-((e.clientX / window.innerWidth) * 2 - 1) * 12).toFixed(1) + 'px');
    wrap.style.setProperty('--py', (-((e.clientY / window.innerHeight) * 2 - 1) * 8).toFixed(1) + 'px');
  });
  
  applyLanguage();

  // Enregistrement du Service Worker (hors-ligne & cache rapide)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
