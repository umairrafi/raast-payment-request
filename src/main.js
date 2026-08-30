import {
  createRaastQrDataUrl,
  createRaastQrSvg,
  PakPayError,
} from "pakpay-qr";

const form = document.getElementById("pay-form");
const ibanInput = document.getElementById("iban");
const amountInput = document.getElementById("amount");
const noteInput = document.getElementById("note");
const expiryInput = document.getElementById("expiry");

const statusEl = document.getElementById("status");
const amountDisplay = document.getElementById("amount-display");
const qrWrap = document.getElementById("qr-wrap");
const qrImage = document.getElementById("qr-image");
const actions = document.getElementById("actions");
const toast = document.getElementById("toast");

const btnPng = document.getElementById("btn-png");
const btnSvg = document.getElementById("btn-svg");
const btnWhatsapp = document.getElementById("btn-whatsapp");

let state = {
  dataUrl: "",
  svg: "",
  iban: "",
  amount: "",
  note: "",
};

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function formatPkr(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return amount;
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

function setStatus(kind, message) {
  statusEl.className = `status status--${kind}`;
  statusEl.textContent = message;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2200);
}

function hidePreview() {
  amountDisplay.classList.add("hidden");
  qrWrap.classList.add("hidden");
  actions.classList.add("hidden");
  state = { dataUrl: "", svg: "", iban: "", amount: "", note: "" };
}

function buildOptions() {
  const options = {
    iban: ibanInput.value.trim(),
    amount: amountInput.value.trim(),
  };
  if (expiryInput.value) {
    options.expiry = expiryInput.value;
  }
  return options;
}

function errorMessage(err) {
  if (err instanceof PakPayError) {
    if (err.code === "INVALID_IBAN") {
      return "Invalid IBAN — 24 characters, starts with PK, checksum included.";
    }
    if (err.code === "INVALID_AMOUNT") {
      return "Invalid amount — positive number, up to 2 decimal places.";
    }
    return err.message;
  }
  return "Could not generate QR. Check your inputs.";
}

async function generateQr() {
  const iban = ibanInput.value.trim();
  const amount = amountInput.value.trim();
  const note = noteInput.value.trim();

  if (!iban && !amount) {
    hidePreview();
    setStatus("idle", "Enter a valid IBAN and amount to generate a QR.");
    return;
  }

  if (!iban) {
    hidePreview();
    setStatus("error", "IBAN is required.");
    return;
  }

  if (!amount) {
    hidePreview();
    setStatus("error", "Amount is required for a payment request.");
    return;
  }

  setStatus("loading", "Generating QR…");

  try {
    const options = buildOptions();
    const [dataUrl, svg] = await Promise.all([
      createRaastQrDataUrl(options, { width: 560, margin: 2 }),
      createRaastQrSvg(options, { width: 560, margin: 2 }),
    ]);

    state = { dataUrl, svg, iban: options.iban, amount: options.amount, note };

    qrImage.src = dataUrl;
    amountDisplay.textContent = formatPkr(options.amount);
    amountDisplay.classList.remove("hidden");
    qrWrap.classList.remove("hidden");
    actions.classList.remove("hidden");
    setStatus("ok", "Scan with your Raast-enabled banking app.");
  } catch (err) {
    hidePreview();
    setStatus("error", errorMessage(err));
  }
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.click();
}

function downloadText(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function whatsappMessage() {
  const lines = [
    `Please pay ${formatPkr(state.amount)} via Raast.`,
    `Scan the attached QR or transfer to IBAN: ${state.iban}`,
  ];
  if (state.note) {
    lines.push(`Reference: ${state.note}`);
  }
  lines.push("Always verify the account title in your banking app before sending.");
  return lines.join("\n");
}

btnPng.addEventListener("click", () => {
  if (!state.dataUrl) return;
  downloadDataUrl(state.dataUrl, `raast-pay-${state.amount}.png`);
  showToast("PNG downloaded");
});

btnSvg.addEventListener("click", () => {
  if (!state.svg) return;
  downloadText(state.svg, `raast-pay-${state.amount}.svg`, "image/svg+xml");
  showToast("SVG downloaded");
});

btnWhatsapp.addEventListener("click", async () => {
  if (!state.iban) return;
  try {
    await navigator.clipboard.writeText(whatsappMessage());
    showToast("WhatsApp message copied — attach the PNG manually");
  } catch {
    showToast("Copy failed — select text manually");
  }
});

form.addEventListener("input", debounce(generateQr, 350));
form.addEventListener("change", debounce(generateQr, 100));

generateQr();
