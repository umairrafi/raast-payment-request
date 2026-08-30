const BANKS = [
  "HBL", "UBL", "MCB", "Meezan Bank", "Allied Bank", "Bank Alfalah",
  "Meezan", "Askari", "Faysal Bank", "NBP", "HabibMetro", "JS Bank",
];

const WALLETS = ["Easypaisa", "JazzCash", "NayaPay", "SadaPay"];

export function renderHome() {
  return `
    <div class="page">
      <nav class="nav">
        <a href="#/" class="logo">PakPay</a>
        <div class="nav-links">
          <a href="#/register">Register shop</a>
        </div>
      </nav>

      <header class="hero">
        <p class="eyebrow">Raast P2P · Built for small shops</p>
        <h1>A pay page for your shop — without exposing your IBAN.</h1>
        <p class="lede">
          Register once with your Raast IBAN and account name. Customers open your link,
          enter an amount, and scan a QR. They see your shop name — not a wall of digits.
        </p>
        <div class="hero-actions">
          <a href="#/register" class="btn btn-primary">Create your pay page</a>
          <a href="#/demo" class="btn btn-ghost">See how it works</a>
        </div>
      </header>

      <section class="steps">
        <h2>How it works</h2>
        <ol class="step-list">
          <li><strong>Register</strong> — shop name, account title (as shown in bank app), IBAN once.</li>
          <li><strong>Share</strong> — your link e.g. <code>…/#/pay/your-shop</code> on WhatsApp or print.</li>
          <li><strong>Customer pays</strong> — enters amount, scans QR in HBL, JazzCash, Easypaisa, etc.</li>
        </ol>
      </section>

      <section class="features">
        <h2>What you get</h2>
        <div class="feature-grid">
          <article class="feature-card">
            <h3>Private IBAN</h3>
            <p>IBAN stays on the server. Your public page shows merchant name and account title only.</p>
          </article>
          <article class="feature-card">
            <h3>Camera + bank app</h3>
            <p>Camera QR opens the pay page with app picker. Raast QR still works when scanned inside HBL, JazzCash, etc.</p>
          </article>
          <article class="feature-card">
            <h3>Download & WhatsApp</h3>
            <p>PNG download and share-ready messages — powered by <a href="https://github.com/umairrafi/pakpay-qr">pakpay-qr</a>.</p>
          </article>
          <article class="feature-card">
            <h3>Bill-ready</h3>
            <p>Line-item bills and shop receipts — coming in <code>raast-shop-bill</code>.</p>
          </article>
        </div>
      </section>

      <section class="banks">
        <h2>Works with Raast-enabled apps</h2>
        <p class="muted">Scan with the banking or wallet app you already use.</p>
        <div class="tag-grid">
          ${BANKS.map((b) => `<span class="tag">${b}</span>`).join("")}
          ${WALLETS.map((w) => `<span class="tag tag-wallet">${w}</span>`).join("")}
        </div>
      </section>

      <footer class="footer">
        <p>
          P2P Raast QR only — not affiliated with SBP or Raast Payments Pakistan.
          Always verify the <strong>account title</strong> in your banking app before sending.
          Powered by <a href="https://github.com/umairrafi/pakpay-qr">pakpay-qr</a>.
        </p>
      </footer>
    </div>
  `;
}

export function renderDemo() {
  return `
    <div class="page narrow">
      <nav class="nav"><a href="#/" class="logo">PakPay</a></nav>
      <h1>Customer view (example)</h1>
      <p class="muted">On a real shop page, no IBAN appears — only names and the QR.</p>
      <div class="panel merchant-card">
        <p class="merchant-name">Ali's Grocery</p>
        <p class="account-name">Pay to: <strong>Muhammad U.</strong></p>
        <p class="payment-label">Raast · HBL</p>
        <label class="field">
          <span>Amount (PKR)</span>
          <input type="text" value="950" disabled />
        </label>
        <div class="qr-placeholder">[ QR generated after register ]</div>
        <p class="hint"><a href="#/register">Register your shop</a> to get a live page.</p>
      </div>
      <p><a href="#/">← Back home</a></p>
    </div>
  `;
}
