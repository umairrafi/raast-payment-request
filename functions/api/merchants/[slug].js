function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export async function onRequestGet(context) {
  const { env, params } = context;
  const slug = params.slug?.toLowerCase();

  if (!env.DB) {
    return json({ error: "Merchant database not configured." }, 503);
  }

  const row = await env.DB.prepare(
    `SELECT merchant_name, account_display_name, payment_method, payment_label
     FROM merchants WHERE slug = ?`,
  )
    .bind(slug)
    .first();

  if (!row) {
    return json({ error: "Shop not found." }, 404);
  }

  return json({
    slug,
    merchantName: row.merchant_name,
    accountDisplayName: row.account_display_name,
    paymentMethod: row.payment_method,
    paymentLabel: row.payment_label,
  });
}
