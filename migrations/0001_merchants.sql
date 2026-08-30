CREATE TABLE IF NOT EXISTS merchants (
  slug TEXT PRIMARY KEY,
  merchant_name TEXT NOT NULL,
  account_display_name TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'raast',
  payment_label TEXT NOT NULL DEFAULT '',
  iban TEXT NOT NULL,
  wallet_number TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_merchants_created ON merchants(created_at);
