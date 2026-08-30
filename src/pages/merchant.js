import { apiGet } from "../api.js";

export function renderMerchant(slug, isNew) {
  return `
    <div class="page narrow">
      <nav class="nav"><a href="#/" class="logo">PakPay</a></nav>
      ${isNew ? '<p class="banner banner--ok">Your pay page is live!</p>' : ""}
      <h1>Shop dashboard</h1>
      <div id="dash-loading" class="status status--loading">Loading…</div>
      <div id="dash-content" class="hidden panel">
        <p><strong id="dash-name"></strong></p>
        <p class="muted">Account title: <span id="dash-account"></span></p>
        <p class="muted">Payment: <span id="dash-label"></span></p>
        <p class="muted">IBAN on file: <span id="dash-mask"></span> (never shown to customers)</p>

        <label class="field">
          <span>Public pay link — share with customers</span>
          <div class="copy-row">
            <input id="dash-public" readonly />
            <button type="button" id="copy-public" class="btn">Copy</button>
          </div>
        </label>

        <div class="dash-actions">
          <a id="dash-open" class="btn btn-primary" target="_blank" rel="noopener">Open pay page</a>
          <a href="#/register" class="btn btn-ghost">Register another shop</a>
        </div>
      </div>
      <div id="dash-error" class="status status--error hidden"></div>
    </div>
  `;
}

export async function bindMerchant(root, slug) {
  const loading = root.querySelector("#dash-loading");
  const content = root.querySelector("#dash-content");
  const errEl = root.querySelector("#dash-error");

  try {
    const shop = await apiGet(`/api/merchants/${slug}`);
    loading.classList.add("hidden");
    content.classList.remove("hidden");

    const saved = JSON.parse(localStorage.getItem(`pakpay:merchant:${slug}`) || "null");

    root.querySelector("#dash-name").textContent = shop.merchantName;
    root.querySelector("#dash-account").textContent = shop.accountDisplayName;
    root.querySelector("#dash-label").textContent = shop.paymentLabel;
    root.querySelector("#dash-mask").textContent =
      saved?.maskedIban || "stored securely (only visible when you register)";

    const publicUrl = `${location.origin}${location.pathname}#/pay/${slug}`;
    const publicInput = root.querySelector("#dash-public");
    publicInput.value = publicUrl;
    root.querySelector("#dash-open").href = `#/pay/${slug}`;

    root.querySelector("#copy-public").addEventListener("click", async () => {
      await navigator.clipboard.writeText(publicUrl);
      root.querySelector("#copy-public").textContent = "Copied!";
      setTimeout(() => {
        root.querySelector("#copy-public").textContent = "Copy";
      }, 1500);
    });
  } catch (e) {
    loading.classList.add("hidden");
    errEl.classList.remove("hidden");
    errEl.textContent = e.message || "Could not load shop.";
  }
}
