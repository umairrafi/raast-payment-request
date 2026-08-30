const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function error(message, status = 400) {
  return json({ error: message }, status);
}

function maskIban(iban) {
  if (!iban || iban.length < 8) return "····";
  return `···${iban.slice(-4)}`;
}

function paymentLabel(method, custom) {
  if (custom?.trim()) return custom.trim();
  const labels = {
    raast: "Raast",
    hbl: "Raast · HBL",
    jazzcash: "JazzCash",
    easypaisa: "Easypaisa",
    meezan: "Raast · Meezan Bank",
    other: "Bank transfer",
  };
  return labels[method] || "Raast";
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.DB) {
    return error("Merchant database not configured. See DEPLOY.md.", 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return error("Invalid JSON body.");
  }

  const slug = String(body.slug || "")
    .trim()
    .toLowerCase();
  const merchantName = String(body.merchantName || "").trim();
  const accountDisplayName = String(body.accountDisplayName || "").trim();
  const iban = String(body.iban || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  const paymentMethod = String(body.paymentMethod || "raast").trim().toLowerCase();
  const paymentLabelCustom = String(body.paymentLabel || "").trim();
  const walletNumber = String(body.walletNumber || "").trim() || null;

  if (!SLUG_RE.test(slug)) {
    return error("Shop link must be 2–64 characters: lowercase letters, numbers, hyphens.");
  }
  if (!merchantName || merchantName.length > 80) {
    return error("Merchant name is required (max 80 characters).");
  }
  if (!accountDisplayName || accountDisplayName.length > 80) {
    return error("Account display name is required — e.g. name shown in your banking app.");
  }
  if (!/^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$/.test(iban)) {
    return error("Enter a valid 24-character Pakistani IBAN for Raast QR.");
  }

  const label = paymentLabel(paymentMethod, paymentLabelCustom);

  try {
    await env.DB.prepare(
      `INSERT INTO merchants (slug, merchant_name, account_display_name, payment_method, payment_label, iban, wallet_number)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(slug, merchantName, accountDisplayName, paymentMethod, label, iban, walletNumber)
      .run();
  } catch (e) {
    if (String(e.message).includes("UNIQUE") || String(e.message).includes("PRIMARY")) {
      return error("This shop link is already taken. Choose another slug.", 409);
    }
    throw e;
  }

  const origin = new URL(request.url).origin;
  return json(
    {
      slug,
      merchantName,
      accountDisplayName,
      paymentLabel: label,
      maskedIban: maskIban(iban),
      publicUrl: `${origin}/#/pay/${slug}`,
      dashboardUrl: `${origin}/#/merchant/${slug}`,
    },
    201,
  );
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
