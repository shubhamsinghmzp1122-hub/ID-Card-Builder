/* =========================================================
   ID CARD STUDIO - UPI PAYMENT, WATERMARK & UNLOCK MODULE
   ========================================================= */

(function () {
  // Apni details yahan kabhi bhi update kar sakte ho
  const BILLING_CONFIG = {
    UPI_ID: "6392864787@fam",
    UPI_NAME: "ID Card Studio",
    WHATSAPP_NUMBER: "916392864787", // Agar WhatsApp number alag ho toh yahan badal lena
    LICENSE_SECRET: "IDSTUDIO_SHUBHAM_2026_LOCK91", // keygen.html me bhi same rakhna
    STORAGE_KEY: "idstudio_license_v1"
  };

  const BILLING_PLANS = {
    M30: {
      code: "M30",
      name: "Mini Pack",
      price: 99,
      credits: 30,
      days: 0,
      tag: "~₹3.3 / card",
      desc: "30 Clean ID Cards (Front + Back)"
    },
    S100: {
      code: "S100",
      name: "Standard Pack",
      price: 299,
      credits: 100,
      days: 0,
      tag: "₹3 / card",
      desc: "100 Clean ID Cards (Best Seller)",
      popular: true
    },
    P250: {
      code: "P250",
      name: "Bulk Pack",
      price: 599,
      credits: 250,
      days: 0,
      tag: "~₹2.4 / card",
      desc: "250 Clean ID Cards (Shops & Schools)"
    },
    Y365: {
      code: "Y365",
      name: "Season Pass",
      price: 1499,
      credits: 0,
      days: 365,
      tag: "1 Year Unlimited",
      desc: "Pure 1 saal unlimited clean downloads"
    }
  };

  let selectedPlanCode = "S100";
  let license = loadLicense();

  /* =========================================================
     LICENSE STORAGE & KEY VERIFICATION
     ========================================================= */
  function generateDeviceId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "ID";
    for (let i = 0; i < 5; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function loadLicense() {
    try {
      const raw = localStorage.getItem(BILLING_CONFIG.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          deviceId: parsed.deviceId || generateDeviceId(),
          credits: Number(parsed.credits) || 0,
          seasonExpiry: Number(parsed.seasonExpiry) || 0,
          usedKeys: Array.isArray(parsed.usedKeys) ? parsed.usedKeys : [],
          unlockedStudents: Array.isArray(parsed.unlockedStudents) ? parsed.unlockedStudents : []
        };
      }
    } catch (err) {
      // Fallback below
    }

    const fresh = {
      deviceId: generateDeviceId(),
      credits: 0,
      seasonExpiry: 0,
      usedKeys: [],
      unlockedStudents: []
    };
    saveLicense(fresh);
    return fresh;
  }

  function saveLicense(obj = license) {
    try {
      localStorage.setItem(BILLING_CONFIG.STORAGE_KEY, JSON.stringify(obj));
    } catch (err) {
      // Ignore quota issue
    }
  }

  function isSeasonActive() {
    return license.seasonExpiry > Date.now();
  }

  function hasAnyAccess() {
    return isSeasonActive() || license.credits > 0;
  }

  function computeKeySignature(deviceId, planCode, nonce) {
    const cleanDev = String(deviceId || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    const cleanPlan = String(planCode || "").trim().toUpperCase();
    const cleanNonce = String(nonce || "").trim().toUpperCase();
    const raw = `${cleanDev}|${cleanPlan}|${cleanNonce}|${BILLING_CONFIG.LICENSE_SECRET}`;

    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b1;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= ch + i * 17;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }

    const combined = ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36))
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "X");
    return combined.slice(0, 6).padEnd(6, "7");
  }

  function redeemUnlockCode(rawInput) {
    const clean = String(rawInput || "").trim().toUpperCase().replace(/\s+/g, "");
    const parts = clean.split("-");
    if (parts.length !== 3) {
      return { ok: false, msg: "Code format galat hai (Example: S100-A7K-9X4B2C)" };
    }

    const [planCode, nonce, sig] = parts;
    const plan = BILLING_PLANS[planCode];
    if (!plan) {
      return { ok: false, msg: "Unknown plan code." };
    }

    if (license.usedKeys.includes(clean)) {
      return { ok: false, msg: "Ye unlock code pehle hi use ho chuka hai." };
    }

    const expectedSig = computeKeySignature(license.deviceId, planCode, nonce);
    if (sig !== expectedSig) {
      return { ok: false, msg: "Invalid code ya kisi aur Device ID ka code hai." };
    }

    if (plan.days > 0) {
      const baseTime = isSeasonActive() ? license.seasonExpiry : Date.now();
      license.seasonExpiry = baseTime + plan.days * 24 * 60 * 60 * 1000;
    } else {
      license.credits += plan.credits;
    }

    license.usedKeys.push(clean);
    saveLicense();
    syncBillingUI();

    return {
      ok: true,
      msg:
        plan.days > 0
          ? `${plan.name} activate ho gaya! 1 Year Unlimited unlocked.`
          : `${plan.name} activate ho gaya! +${plan.credits} Clean Cards added.`
    };
  }

  function getCurrentStudentFingerprint() {
    const name = (document.getElementById("studentName")?.value || "").trim().toLowerCase();
    const cls = (document.getElementById("studentClass")?.value || "").trim().toLowerCase();
    const sec = (document.getElementById("studentSection")?.value || "").trim().toLowerCase();
    const roll = (document.getElementById("rollNo")?.value || "").trim().toLowerCase();
    const adm = (document.getElementById("admissionNo")?.value || "").trim().toLowerCase();
    return `${name}|${cls}|${sec}|${roll}|${adm}`;
  }

  /* =========================================================
     INJECT STYLES, HEADER PILL, WATERMARK & PAYMENT MODAL
     ========================================================= */
  function injectBillingStyles() {
    const style = document.createElement("style");
    style.textContent = `
      .header-right-group {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .plan-pill-btn {
        border: 1px solid #c7d2fe;
        background: #eef2ff;
        color: #3730a3;
        font-size: 11.5px;
        font-weight: 800;
        padding: 7px 11px;
        border-radius: 999px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
      }

      .plan-pill-btn.is-pro {
        background: #dcfce7;
        border-color: #86efac;
        color: #166534;
      }

      .plan-pill-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
      }

      #cardStage {
        position: relative;
        overflow: hidden;
      }

      .preview-wm-overlay {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 5;
        overflow: hidden;
      }

      .preview-wm-tag {
        transform: rotate(-24deg);
        font-size: 19px;
        font-weight: 900;
        letter-spacing: 2px;
        color: rgba(220, 38, 38, 0.24);
        border: 2.5px dashed rgba(220, 38, 38, 0.26);
        padding: 6px 18px;
        border-radius: 10px;
        text-transform: uppercase;
        white-space: nowrap;
        user-select: none;
      }

      /* Billing Modal */
      .pay-backdrop {
        position: fixed;
        inset: 0;
        z-index: 90;
        background: rgba(15, 23, 42, 0.62);
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }

      @media (min-width: 640px) {
        .pay-backdrop {
          align-items: center;
          padding: 16px;
        }
      }

      .pay-sheet {
        width: 100%;
        max-width: 500px;
        max-height: 92vh;
        overflow-y: auto;
        background: #ffffff;
        border-radius: 22px 22px 0 0;
        padding: 12px 16px 24px;
        box-shadow: 0 20px 45px rgba(15, 23, 42, 0.3);
      }

      @media (min-width: 640px) {
        .pay-sheet {
          border-radius: 20px;
          padding: 18px 20px 24px;
        }
      }

      .pay-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid #e2e8f0;
        margin-bottom: 12px;
      }

      .pay-header h2 {
        font-size: 17px;
        font-weight: 800;
        color: #0f172a;
      }

      .pay-status-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 9px 12px;
        margin-bottom: 12px;
        font-size: 12.5px;
      }

      .device-id-chip {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-weight: 800;
        color: #4338ca;
        background: #eef2ff;
        padding: 3px 8px;
        border-radius: 7px;
      }

      .plans-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 14px;
      }

      .plan-card {
        position: relative;
        text-align: left;
        background: #ffffff;
        border: 1.5px solid #e2e8f0;
        border-radius: 13px;
        padding: 10px;
        cursor: pointer;
        transition: all 0.16s ease;
      }

      .plan-card.selected {
        border-color: #4338ca;
        background: #eef2ff;
        box-shadow: 0 4px 12px rgba(67, 56, 202, 0.14);
      }

      .plan-popular-badge {
        position: absolute;
        top: -8px;
        right: 8px;
        background: #4338ca;
        color: #ffffff;
        font-size: 9.5px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 999px;
      }

      .plan-name {
        display: block;
        font-size: 12.5px;
        font-weight: 800;
        color: #0f172a;
      }

      .plan-price {
        display: block;
        font-size: 19px;
        font-weight: 900;
        color: #4338ca;
        margin: 2px 0;
      }

      .plan-tag {
        display: block;
        font-size: 11px;
        font-weight: 700;
        color: #15803d;
      }

      .upi-qr-panel {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 14px;
        text-align: center;
        margin-bottom: 14px;
      }

      .upi-qr-box {
        width: 174px;
        height: 174px;
        margin: 0 auto 10px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 12px;
        padding: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .upi-qr-box svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .upi-meta-title {
        font-size: 14px;
        font-weight: 800;
        color: #0f172a;
      }

      .upi-id-row {
        margin-top: 6px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 999px;
        padding: 4px 6px 4px 12px;
        font-size: 12.5px;
        font-weight: 700;
        color: #334155;
      }

      .btn-copy-upi {
        border: none;
        background: #eef2ff;
        color: #4338ca;
        font-size: 11.5px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
      }

      .pay-action-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 12px;
      }

      .btn-upi-open {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        background: #0f172a;
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 700;
        padding: 10px 10px;
        border-radius: 10px;
      }

      .btn-wa-proof {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: none;
        background: #16a34a;
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 700;
        padding: 10px 10px;
        border-radius: 10px;
        cursor: pointer;
      }

      .unlock-box {
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 14px;
        padding: 12px;
        margin-bottom: 12px;
      }

      .unlock-box label {
        display: block;
        font-size: 12.5px;
        font-weight: 800;
        color: #0f172a;
        margin-bottom: 6px;
      }

      .unlock-row {
        display: flex;
        gap: 8px;
      }

      .unlock-row input {
        flex: 1;
        min-height: 42px;
        text-transform: uppercase;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-weight: 700;
        letter-spacing: 0.5px;
      }

      .btn-unlock-submit {
        border: none;
        background: #4338ca;
        color: #ffffff;
        font-size: 13px;
        font-weight: 800;
        padding: 0 16px;
        border-radius: 10px;
        cursor: pointer;
        white-space: nowrap;
      }

      .unlock-feedback {
        margin-top: 6px;
        font-size: 12px;
        font-weight: 700;
        min-height: 16px;
      }

      .sample-download-btn {
        width: 100%;
        border: 1px dashed #cbd5e1;
        background: #f8fafc;
        color: #475569;
        font-size: 12.5px;
        font-weight: 700;
        padding: 10px 12px;
        border-radius: 10px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function injectHeaderPillAndWatermark() {
    const headerInner = document.querySelector(".header-inner");
    const gearBtn = document.getElementById("quickSchoolBtn");
    if (headerInner && gearBtn) {
      const rightGroup = document.createElement("div");
      rightGroup.className = "header-right-group";

      const pill = document.createElement("button");
      pill.type = "button";
      pill.id = "planStatusPill";
      pill.className = "plan-pill-btn";
      pill.innerHTML = `<span class="plan-pill-dot"></span><span id="planPillText">FREE</span>`;
      pill.addEventListener("click", () => openPayModal());

      rightGroup.appendChild(pill);
      headerInner.insertBefore(rightGroup, gearBtn);
      rightGroup.appendChild(gearBtn);
    }

    const stage = document.getElementById("cardStage");
    if (stage && !document.getElementById("previewWatermarkOverlay")) {
      const wm = document.createElement("div");
      wm.id = "previewWatermarkOverlay";
      wm.className = "preview-wm-overlay";
      wm.innerHTML = `<div class="preview-wm-tag">SAMPLE • UNLOCK PRO</div>`;
      stage.appendChild(wm);
    }
  }

  function injectPayModal() {
    const modal = document.createElement("div");
    modal.id = "payUnlockModal";
    modal.className = "pay-backdrop hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    const planCardsHtml = Object.values(BILLING_PLANS)
      .map(
        (p) => `
        <button type="button" class="plan-card ${p.code === selectedPlanCode ? "selected" : ""}" data-plan-code="${p.code}">
          ${p.popular ? `<span class="plan-popular-badge">POPULAR</span>` : ""}
          <span class="plan-name">${p.name}</span>
          <span class="plan-price">₹${p.price}</span>
          <span class="plan-tag">${p.tag}</span>
        </button>
      `
      )
      .join("");

    modal.innerHTML = `
      <div class="pay-sheet">
        <div class="modal-handle"></div>
        <div class="pay-header">
          <h2>Remove Watermark &amp; Unlock</h2>
          <button type="button" id="closePayModalBtn" class="btn-close" aria-label="Close">✕</button>
        </div>

        <div class="pay-status-bar">
          <div>
            <strong>Current:</strong> <span id="modalCurrentPlan">Free (Watermark)</span>
          </div>
          <div>
            Device ID: <span id="modalDeviceId" class="device-id-chip">${license.deviceId}</span>
          </div>
        </div>

        <div id="plansGrid" class="plans-grid">${planCardsHtml}</div>

        <div class="upi-qr-panel">
          <div id="upiQrBox" class="upi-qr-box"></div>
          <div id="upiPlanTitle" class="upi-meta-title">Pay ₹299 for Standard Pack</div>
          <div class="upi-id-row">
            <span>${BILLING_CONFIG.UPI_ID}</span>
            <button type="button" id="copyUpiBtn" class="btn-copy-upi">Copy</button>
          </div>
          <div class="pay-action-row">
            <a id="openUpiAppLink" href="#" class="btn-upi-open">Open UPI App</a>
            <button type="button" id="sendWaProofBtn" class="btn-wa-proof">WhatsApp Screenshot</button>
          </div>
        </div>

        <div class="unlock-box">
          <label for="unlockCodeInput">Payment ke baad mila Unlock Code dalein</label>
          <div class="unlock-row">
            <input type="text" id="unlockCodeInput" placeholder="e.g. S100-A7K-9X4B2C" autocomplete="off" />
            <button type="button" id="redeemKeyBtn" class="btn-unlock-submit">Unlock</button>
          </div>
          <div id="unlockFeedback" class="unlock-feedback"></div>
        </div>

        <button type="button" id="downloadSampleWmBtn" class="sample-download-btn">
          Download Free Sample PNG (With Watermark)
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    // Modal events
    document.getElementById("closePayModalBtn").addEventListener("click", closePayModal);
    modal.addEventListener("click", (e) => {
      if (e.target.id === "payUnlockModal") closePayModal();
    });

    document.getElementById("plansGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-plan-code]");
      if (!card) return;
      selectedPlanCode = card.dataset.planCode;
      document.querySelectorAll("#plansGrid .plan-card").forEach((el) => {
        el.classList.toggle("selected", el.dataset.planCode === selectedPlanCode);
      });
      renderUpiPaymentBox();
    });

    document.getElementById("copyUpiBtn").addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(BILLING_CONFIG.UPI_ID).then(() => {
          showToast("UPI ID copy ho gaya!", "success");
        });
      } else {
        showToast(`UPI ID: ${BILLING_CONFIG.UPI_ID}`);
      }
    });

    document.getElementById("sendWaProofBtn").addEventListener("click", () => {
      const plan = BILLING_PLANS[selectedPlanCode];
      const schoolName = (typeof schoolConfig !== "undefined" && schoolConfig.name) || "My School";
      const msg = [
        `Namaste bhai, maine ID Card Studio ke *${plan.name} (₹${plan.price})* ke liye UPI (${BILLING_CONFIG.UPI_ID}) par payment kar diya hai.`,
        `Device ID: *${license.deviceId}*`,
        `School: ${schoolName}`,
        `Plan Code: ${plan.code}`,
        `Payment screenshot bhej raha hu, please mera Unlock Code de dein.`
      ].join("\n");

      const waUrl = `https://wa.me/${BILLING_CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, "_blank");
    });

    document.getElementById("redeemKeyBtn").addEventListener("click", () => {
      const input = document.getElementById("unlockCodeInput");
      const fb = document.getElementById("unlockFeedback");
      const res = redeemUnlockCode(input.value);
      fb.textContent = res.msg;
      fb.style.color = res.ok ? "#15803d" : "#dc2626";
      if (res.ok) {
        input.value = "";
        showToast(res.msg, "success");
        setTimeout(closePayModal, 900);
      }
    });

    document.getElementById("downloadSampleWmBtn").addEventListener("click", () => {
      closePayModal();
      exportCardPng(state.side, true, false);
    });
  }

  function renderUpiPaymentBox() {
    const plan = BILLING_PLANS[selectedPlanCode];
    const note = `IDCard-${plan.code}-${license.deviceId}`;
    const upiUri = `upi://pay?pa=${encodeURIComponent(BILLING_CONFIG.UPI_ID)}&pn=${encodeURIComponent(
      BILLING_CONFIG.UPI_NAME
    )}&am=${plan.price}&cu=INR&tn=${encodeURIComponent(note)}`;

    document.getElementById("upiPlanTitle").textContent = `Pay ₹${plan.price} • ${plan.name} (${plan.desc})`;
    document.getElementById("openUpiAppLink").setAttribute("href", upiUri);

    const qrBox = document.getElementById("upiQrBox");
    if (typeof window.qrcode !== "function") {
      qrBox.innerHTML = `<div style="font-size:12px;color:#64748b;font-weight:700;">QR offline hai.<br>Niche UPI ID copy karke ₹${plan.price} pay karein.</div>`;
      return;
    }

    const qr = window.qrcode(0, "M");
    qr.addData(upiUri);
    qr.make();
    const count = qr.getModuleCount();
    const viewSize = 180;
    const cell = viewSize / count;
    const paths = [];

    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          const x = (c * cell).toFixed(2);
          const y = (r * cell).toFixed(2);
          const s = (cell + 0.08).toFixed(2);
          paths.push(`M${x} ${y}h${s}v${s}h-${s}z`);
        }
      }
    }

    qrBox.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}">
        <rect width="${viewSize}" height="${viewSize}" fill="#ffffff"/>
        <path d="${paths.join("")}" fill="#0f172a" shape-rendering="crispEdges"/>
      </svg>
    `;
  }

  function syncBillingUI() {
    const pill = document.getElementById("planStatusPill");
    const pillText = document.getElementById("planPillText");
    const modalPlan = document.getElementById("modalCurrentPlan");
    const wmOverlay = document.getElementById("previewWatermarkOverlay");

    if (isSeasonActive()) {
      const daysLeft = Math.max(1, Math.ceil((license.seasonExpiry - Date.now()) / (24 * 60 * 60 * 1000)));
      if (pill) pill.classList.add("is-pro");
      if (pillText) pillText.textContent = `PRO • ${daysLeft}d`;
      if (modalPlan) modalPlan.textContent = `Season Pass (${daysLeft} days left)`;
    } else if (license.credits > 0) {
      if (pill) pill.classList.add("is-pro");
      if (pillText) pillText.textContent = `${license.credits} Cards`;
      if (modalPlan) modalPlan.textContent = `${license.credits} Clean Cards Left`;
    } else {
      if (pill) pill.classList.remove("is-pro");
      if (pillText) pillText.textContent = "FREE • Unlock";
      if (modalPlan) modalPlan.textContent = "Free (Watermark)";
    }

    if (wmOverlay) {
      wmOverlay.classList.toggle("hidden", hasAnyAccess());
    }
  }

  function openPayModal() {
    syncBillingUI();
    renderUpiPaymentBox();
    document.getElementById("unlockFeedback").textContent = "";
    document.getElementById("payUnlockModal").classList.remove("hidden");
  }

  function closePayModal() {
    document.getElementById("payUnlockModal").classList.add("hidden");
  }

  /* =========================================================
     WATERMARKED / CLEAN HIGH-RES PNG EXPORT ENGINE
     ========================================================= */
  function drawCanvasWatermark(ctx, width, height) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.font = `900 ${Math.round(width * 0.045)}px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle = "rgba(220, 38, 38, 0.24)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const stepX = Math.round(width * 0.58);
    const stepY = Math.round(height * 0.34);
    for (let x = -width; x <= width; x += stepX) {
      for (let y = -height; y <= height; y += stepY) {
        ctx.fillText("DEMO SAMPLE • UNLOCK PRO", x, y);
      }
    }
    ctx.restore();
  }

  function exportCardPng(side, withWatermark, silent) {
    const svgId = getSvgIdFor(side, state.layout);
    const svgEl = document.getElementById(svgId);
    if (!svgEl) return;

    const width = state.layout === "vertical" ? 540 : 856;
    const height = state.layout === "vertical" ? 856 : 540;
    const scale = 2;

    const cloned = svgEl.cloneNode(true);
    cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    cloned.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
    cloned.setAttribute("width", String(width * scale));
    cloned.setAttribute("height", String(height * scale));
    cloned.style.display = "block";

    const svgString = new XMLSerializer().serializeToString(cloned);
    const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      if (withWatermark) {
        drawCanvasWatermark(ctx, canvas.width, canvas.height);
      }

      const draftName = (document.getElementById("studentName")?.value || "student")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const suffix = withWatermark ? "sample" : side;
      const link = document.createElement("a");
      link.download = `${draftName || "student"}-id-${suffix}-${state.layout}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();

      if (!silent) {
        showToast(
          withWatermark
            ? "Sample PNG (Watermark ke saath) download hua."
            : `${side === "back" ? "Back" : "Front"} Clean PNG download ho gaya!`,
          withWatermark ? "default" : "success"
        );
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast("PNG export me dikkat aayi, dobara try karein.", "error");
    };
    img.src = url;
  }

  function consumeCreditForCurrentStudent() {
    if (isSeasonActive()) return true;

    const studentName = (document.getElementById("studentName")?.value || "").trim();
    if (!studentName) {
      showToast("Clean PNG download se pehle Student Name bhar dein.", "error");
      return false;
    }

    const fp = getCurrentStudentFingerprint();
    if (license.unlockedStudents.includes(fp)) {
      return true; // Same student ka Front/Back dobara download free hai
    }

    if (license.credits <= 0) return false;

    license.credits -= 1;
    license.unlockedStudents.push(fp);
    if (license.unlockedStudents.length > 500) {
      license.unlockedStudents = license.unlockedStudents.slice(-500);
    }
    saveLicense();
    syncBillingUI();
    return true;
  }

  function handleProtectedDownload(mode) {
    if (!hasAnyAccess()) {
      openPayModal();
      return;
    }

    if (!consumeCreditForCurrentStudent()) {
      if (license.credits <= 0 && !isSeasonActive()) openPayModal();
      return;
    }

    if (mode === "both") {
      exportCardPng("front", false, true);
      setTimeout(() => {
        exportCardPng("back", false, true);
        showToast("Front & Back dono Clean PNG download ho gaye!", "success");
      }, 450);
    } else {
      exportCardPng(state.side, false, false);
    }
  }

  function hookDownloadButtons() {
    const replaceBtn = (id, handler) => {
      const oldBtn = document.getElementById(id);
      if (!oldBtn) return;
      const freshBtn = oldBtn.cloneNode(true);
      oldBtn.parentNode.replaceChild(freshBtn, oldBtn);
      freshBtn.addEventListener("click", handler);
    };

    replaceBtn("downloadCardBtn", () => handleProtectedDownload("single"));
    replaceBtn("downloadBothBtn", () => handleProtectedDownload("both"));
  }

  /* =========================================================
     INIT BILLING MODULE
     ========================================================= */
  injectBillingStyles();
  injectHeaderPillAndWatermark();
  injectPayModal();
  hookDownloadButtons();
  syncBillingUI();
})();
