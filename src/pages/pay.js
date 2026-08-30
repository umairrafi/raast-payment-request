import { apiGet, apiPost } from "../api.js";

function formatPkr(text) {
  const num = Number(String(text).replace(/,/g, ""));
  if (Number.isNaN(num)) return text;
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function svgToPngDataUrl(svg, size = 560) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.getContext("2d").drawImage(img, 0, 0, size, size);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = svgToDataUrl(svg);
  });
}

export function renderPay(slug) {
  return `
    <div class="page narrow">
      <nav class="nav"><a href="#/" class="logo">PakPay</a></nav>
      <div id="pay-loading" class="status status--loading">Loading shop…</div>
      <div id="pay-content" class="hidden">
        <header class="merchant-header">
          <p id="pay-merchant-name" class="merchant-name"></p>
          <p class="account-name">Pay to: <strong id="pay-account-name"></strong></p>
          <p id="pay-label" class="payment-label"></p>
        </header>

        <section class="panel qr-panel">
          <form id="pay-form">
            <label class="field">
              <span>Amount (PKR) <em>required</em></span>
              <input id="pay-amount" name="amount" inputmode="decimal" placeholder="2500" required />
            </label>
            <label class="field">
              <span>Reference <em>optional</em></span>
              <input id="pay-note" maxlength="120" placeholder="Order #, invoice…" />
            </label>
            <button type="submit" class="btn btn-primary btn-block">Generate QR</button>
          </form>

          <div id="pay-status" class="status status--idle hidden"></div>
          <div id="pay-amount-display" class="amount-display hidden"></div>
          <div id="pay-qr-wrap" class="qr-wrap hidden">
            <img id="pay-qr" alt="Raast payment QR" width="280" height="280" />
          </div>
          <div id="pay-actions" class="actions hidden">
            <button type="button" id="btn-png" class="btn btn-primary">Download PNG</button>
            <button type="button" id="btn-whatsapp" class="btn">Copy for WhatsApp</button>
          </div>
          <p id="pay-toast" class="toast hidden"></p>
          <div class="scan-help scan-help--open">
            <p><strong>One scan.</strong> Use your phone camera or your bank app scanner.</p>
            <p class="hint">Your phone should offer banking apps (HBL, JazzCash, Meezan, etc.). Pick one, verify account title <strong id="pay-scan-name"></strong>, then confirm payment.</p>
          </div>
        </section>

        <p class="privacy">No IBAN is shown on this page. Raast scheme 30 — SBP P2P standard.</p>
      </div>
      <div id="pay-error" class="status status--error hidden"></div>
    </div>
  `;
}

export async function bindPay(root, slug, routeOpts = {}) {
  const loading = root.querySelector("#pay-loading");
  const content = root.querySelector("#pay-content");
  const errEl = root.querySelector("#pay-error");

  let shop;
  try {
    shop = await apiGet(`/api/merchants/${slug}`);
  } catch (e) {
    loading.classList.add("hidden");
    errEl.classList.remove("hidden");
    errEl.textContent = e.message || "Shop not found.";
    return;
  }

  loading.classList.add("hidden");
  content.classList.remove("hidden");

  root.querySelector("#pay-merchant-name").textContent = shop.merchantName;
  root.querySelector("#pay-account-name").textContent = shop.accountDisplayName;
  root.querySelector("#pay-label").textContent = shop.paymentLabel;
  root.querySelector("#pay-scan-name").textContent = shop.accountDisplayName;

  const form = root.querySelector("#pay-form");
  const status = root.querySelector("#pay-status");
  const amountDisplay = root.querySelector("#pay-amount-display");
  const qrWrap = root.querySelector("#pay-qr-wrap");
  const qrImg = root.querySelector("#pay-qr");
  const actions = root.querySelector("#pay-actions");
  const toast = root.querySelector("#pay-toast");
  const amountInput = root.querySelector("#pay-amount");
  const noteInput = root.querySelector("#pay-note");

  if (routeOpts.amount) amountInput.value = routeOpts.amount;
  if (routeOpts.ref) noteInput.value = routeOpts.ref;

  let state = { qrSvg: "", amount: "", note: "" };

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2200);
  }

  async function generateQr(amount, note) {
    status.classList.remove("hidden");
    status.className = "status status--loading";
    status.textContent = "Generating QR…";
    qrWrap.classList.add("hidden");
    actions.classList.add("hidden");

    const result = await apiPost(`/api/merchants/${slug}/qr`, {
      amount,
      note: note || undefined,
    });

    state = { qrSvg: result.qrSvg, amount, note };
    qrImg.src = svgToDataUrl(result.qrSvg);
    amountDisplay.textContent = result.amountFormatted;
    amountDisplay.classList.remove("hidden");
    qrWrap.classList.remove("hidden");
    actions.classList.remove("hidden");
    status.className = "status status--ok";
    status.textContent = "Scan once — camera or bank app — then choose your banking app if asked.";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await generateQr(amountInput.value.trim(), noteInput.value.trim());
    } catch (err) {
      status.className = "status status--error";
      status.textContent = err.message || "Could not generate QR.";
    }
  });

  root.querySelector("#btn-png").addEventListener("click", async () => {
    if (!state.qrSvg) return;
    try {
      const png = await svgToPngDataUrl(state.qrSvg);
      const a = document.createElement("a");
      a.href = png;
      a.download = `${slug}-${state.amount}.png`;
      a.click();
      showToast("PNG downloaded");
    } catch {
      showToast("Download failed");
    }
  });

  root.querySelector("#btn-whatsapp").addEventListener("click", async () => {
    const lines = [
      `Please pay ${formatPkr(state.amount)} to ${shop.merchantName}.`,
      `Account title: ${shop.accountDisplayName}`,
      "Scan the attached QR with your phone camera or banking app.",
    ];
    if (state.note) lines.push(`Ref: ${state.note}`);
    lines.push("Verify the account title before sending.");
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showToast("Message copied — attach PNG manually");
    } catch {
      showToast("Copy failed");
    }
  });

  if (routeOpts.amount) {
    try {
      await generateQr(routeOpts.amount, routeOpts.ref || "");
    } catch (err) {
      status.classList.remove("hidden");
      status.className = "status status--error";
      status.textContent = err.message || "Could not load payment.";
    }
  }
}
