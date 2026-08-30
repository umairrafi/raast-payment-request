import { createRaastQrPngBuffer, createRaastQrSvg } from "pakpay-qr";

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

/** Workers have no canvas — build data URL from PNG bytes instead. */
function pngBufferToDataUrl(buf) {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return `data:image/png;base64,${btoa(binary)}`;
}

export async function onRequestPost(context) {
  const { request, env, params } = context;
  const slug = params.slug?.toLowerCase();

  if (!env.DB) {
    return error("Merchant database not configured.", 503);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return error("Invalid JSON body.");
  }

  const amount = String(body.amount || "").trim();
  const expiry = body.expiry ? String(body.expiry).trim() : undefined;

  if (!amount) {
    return error("Amount is required.");
  }

  const row = await env.DB.prepare(
    `SELECT merchant_name, account_display_name, payment_label, iban
     FROM merchants WHERE slug = ?`,
  )
    .bind(slug)
    .first();

  if (!row) {
    return error("Shop not found.", 404);
  }

  try {
    const options = { iban: row.iban, amount };
    if (expiry) options.expiry = expiry;

    const [pngBuffer, qrSvg] = await Promise.all([
      createRaastQrPngBuffer(options, { width: 560, margin: 2 }),
      createRaastQrSvg(options, { width: 560, margin: 2 }),
    ]);
    const qrPng = pngBufferToDataUrl(pngBuffer);

    const num = Number(amount.replace(/,/g, ""));
    const amountFormatted = new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(num);

    return json({
      qrPng,
      qrSvg,
      amountFormatted,
      merchantName: row.merchant_name,
      accountDisplayName: row.account_display_name,
      paymentLabel: row.payment_label,
    });
  } catch (e) {
    return error(e.message || "Could not generate QR.", 400);
  }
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
