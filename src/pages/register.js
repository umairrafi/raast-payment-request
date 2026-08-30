import { apiPost } from "../api.js";

const PAYMENT_METHODS = [
  { value: "raast", label: "Raast (IBAN)" },
  { value: "hbl", label: "Raast · HBL" },
  { value: "meezan", label: "Raast · Meezan" },
  { value: "jazzcash", label: "JazzCash (display + Raast IBAN)" },
  { value: "easypaisa", label: "Easypaisa (display + Raast IBAN)" },
  { value: "other", label: "Other bank" },
];

export function renderRegister() {
  return `
    <div class="page narrow">
      <nav class="nav"><a href="#/" class="logo">PakPay</a></nav>
      <h1>Register your shop</h1>
      <p class="lede">Set up once. Your IBAN is stored securely and never shown on your public pay page.</p>

      <form id="register-form" class="panel form-panel">
        <label class="field">
          <span>Shop / merchant name <em>required</em></span>
          <input name="merchantName" required maxlength="80" placeholder="Ali's Grocery" />
        </label>

        <label class="field">
          <span>Account name (as in banking app) <em>required</em></span>
          <input name="accountDisplayName" required maxlength="80" placeholder="Muhammad U." />
          <small class="hint">Customers verify this title after scanning — must match your bank account.</small>
        </label>

        <label class="field">
          <span>Shop link <em>required</em></span>
          <div class="slug-row">
            <span class="slug-prefix">${location.origin}${location.pathname}#/pay/</span>
            <input name="slug" required pattern="[a-z0-9-]+" placeholder="ali-grocery" />
          </div>
        </label>

        <label class="field">
          <span>Payment method</span>
          <select name="paymentMethod">
            ${PAYMENT_METHODS.map((m) => `<option value="${m.value}">${m.label}</option>`).join("")}
          </select>
        </label>

        <label class="field">
          <span>Raast IBAN <em>required</em></span>
          <input name="iban" required autocomplete="off" placeholder="PK00XXXX0000000000000000" />
          <small class="hint">Used only to generate QR server-side — not shown on your public page.</small>
        </label>

        <label class="field">
          <span>Wallet number <em>optional</em></span>
          <input name="walletNumber" placeholder="03XX… for JazzCash / Easypaisa label" />
        </label>

        <button type="submit" class="btn btn-primary btn-block">Create pay page</button>
        <p id="register-status" class="status status--idle hidden"></p>
      </form>
    </div>
  `;
}

export function bindRegister(root) {
  const form = root.querySelector("#register-form");
  const status = root.querySelector("#register-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.classList.remove("hidden");
    status.className = "status status--loading";
    status.textContent = "Creating your shop…";

    const fd = new FormData(form);
    try {
      const result = await apiPost("/api/merchants", {
        slug: fd.get("slug"),
        merchantName: fd.get("merchantName"),
        accountDisplayName: fd.get("accountDisplayName"),
        paymentMethod: fd.get("paymentMethod"),
        iban: fd.get("iban"),
        walletNumber: fd.get("walletNumber"),
      });

      localStorage.setItem(`pakpay:merchant:${result.slug}`, JSON.stringify({
        slug: result.slug,
        merchantName: result.merchantName,
        maskedIban: result.maskedIban,
        publicUrl: result.publicUrl,
        dashboardUrl: result.dashboardUrl,
      }));

      location.hash = `#/merchant/${result.slug}?new=1`;
    } catch (err) {
      status.className = "status status--error";
      status.textContent = err.message || "Registration failed.";
    }
  });
}
