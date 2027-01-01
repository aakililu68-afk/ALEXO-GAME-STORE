import express from "express";
import crypto from "crypto";
import pg from "pg";

const { Pool } = pg;
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";
const SUPPLIER_API_URL = process.env.SUPPLIER_API_URL;
const SUPPLIER_API_KEY = process.env.SUPPLIER_API_KEY;
const PAYMENT_VERIFIER_URL = process.env.PAYMENT_VERIFIER_URL;

// CORS for Telegram Mini App
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Idempotency-Key, x-webhook-secret");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// PostgreSQL Pool (Render Database URL)
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PG_SSL === "false" ? false : { rejectUnauthorized: false }
    })
  : null;

async function initDb() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      buyer_id TEXT NOT NULL,
      buyer_name TEXT,
      game TEXT NOT NULL,
      sub TEXT,
      pkg TEXT NOT NULL,
      price TEXT NOT NULL,
      player_id TEXT NOT NULL,
      payment TEXT NOT NULL,
      tx_ref TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      payment_verified BOOLEAN DEFAULT FALSE,
      supplier_ref TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

const ALLOWED_ACCOUNTS = {
  CBE: "1000670104994",
  TELEBIRR: "0907981883"
};

function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) return false;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return false;
  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const computedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(computedHash, "hex"));
}

async function notifyAdmin(text) {
  if (!BOT_TOKEN || !ADMIN_CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: ADMIN_CHAT_ID, text })
  }).catch(() => {});
}

async function runSupplierTopup(order) {
  if (!SUPPLIER_API_URL || !SUPPLIER_API_KEY) {
    return { status: "Pending Verification", supplierRef: null };
  }
  try {
    const r = await fetch(`${SUPPLIER_API_URL}/topup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SUPPLIER_API_KEY}`,
        "Idempotency-Key": order.id
      },
      body: JSON.stringify({
        orderId: order.id,
        game: order.game,
        sub: order.sub,
        pkg: order.pkg,
        playerId: order.playerId
      })
    });
    if (!r.ok) return { status: "Failed (Retry Queued)", supplierRef: null };
    const data = await r.json();
    return { status: data.status || "Completed", supplierRef: data.ref || null };
  } catch (_) {
    return { status: "Failed (Retry Queued)", supplierRef: null };
  }
}

// Health check for Render
app.get("/health", (_req, res) => res.json({ ok: true }));

// 1. Auto ID Check
app.post("/api/verify-id", async (req, res) => {
  const { gameId, playerId } = req.body || {};
  const clean = String(playerId || "").trim();
  if (clean.length < 3) {
    return res.status(400).json({ valid: false, message: "Invalid Player ID / Username" });
  }
  if (gameId === "telegram") {
    return res.json({ valid: clean.startsWith("@") && clean.length >= 4, accountName: clean });
  }
  return res.json({ valid: true, accountName: clean });
});

// 2. Auto Order + Payment Check + Top-Up
app.post("/api/orders/auto", async (req, res) => {
  const { initData, order } = req.body || {};
  if (!order?.id || !order?.txRef || !order?.payment || !order?.playerId) {
    return res.status(400).json({ ok: false, error: "Missing order fields" });
  }

  if (process.env.STRICT_TG_AUTH === "true" && !verifyTelegramInitData(initData, BOT_TOKEN)) {
    return res.status(401).json({ ok: false, error: "Unauthorized Telegram session" });
  }

  const txKey = `${order.payment}:${String(order.txRef).trim().toUpperCase()}`;

  if (pool) {
    const exists = await pool.query("SELECT id FROM orders WHERE tx_ref = $1", [txKey]);
    if (exists.rowCount > 0) {
      return res.status(409).json({ ok: false, error: "Transaction ID already used" });
    }
  }

  let paymentVerified = false;
  if (PAYMENT_VERIFIER_URL) {
    try {
      const vr = await fetch(PAYMENT_VERIFIER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: order.payment,
          account: ALLOWED_ACCOUNTS[order.payment],
          txRef: order.txRef,
          price: order.price
        })
      });
      if (vr.ok) {
        const vdata = await vr.json();
        paymentVerified = Boolean(vdata.verified);
      }
    } catch (_) {
      paymentVerified = false;
    }
  }

  let status = "Pending Verification";
  let supplierRef = null;

  if (paymentVerified) {
    const topup = await runSupplierTopup(order);
    status = topup.status;
    supplierRef = topup.supplierRef;
  }

  const savedOrder = {
    ...order,
    buyerId: String(order.buyerId || "guest"),
    txRef: txKey,
    status,
    paymentVerified,
    supplierRef
  };

  if (pool) {
    await pool.query(
      `INSERT INTO orders
        (id, buyer_id, buyer_name, game, sub, pkg, price, player_id, payment, tx_ref, status, payment_verified, supplier_ref)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        savedOrder.id,
        savedOrder.buyerId,
        savedOrder.buyerName || "Guest",
        savedOrder.game,
        savedOrder.sub || "",
        savedOrder.pkg,
        savedOrder.price,
        savedOrder.playerId,
        savedOrder.payment,
        savedOrder.txRef,
        savedOrder.status,
        savedOrder.paymentVerified,
        savedOrder.supplierRef
      ]
    );
  }

  await notifyAdmin(
    `🎮 ALEXO AUTO ORDER\n` +
      `Order: ${savedOrder.id}\n` +
      `Buyer: ${savedOrder.buyerName || "Guest"} (${savedOrder.buyerId})\n` +
      `Item: ${savedOrder.game}${savedOrder.sub ? " / " + savedOrder.sub : ""} - ${savedOrder.pkg}\n` +
      `Price: ${savedOrder.price}\n` +
      `ID: ${savedOrder.playerId}\n` +
      `Pay: ${savedOrder.payment} | Ref: ${savedOrder.txRef}\n` +
      `Verified: ${paymentVerified ? "YES" : "NO"} | Status: ${status}`
  );

  return res.json({ ok: true, order: savedOrder });
});

// 3. Payment / Supplier Webhook (Auto-fulfill when payment confirms)
app.post("/api/webhooks/payment", async (req, res) => {
  if (WEBHOOK_SECRET && req.headers["x-webhook-secret"] !== WEBHOOK_SECRET) {
    return res.status(401).json({ ok: false, error: "Invalid webhook secret" });
  }

  const { txRef, verified } = req.body || {};
  if (!txRef || !pool) return res.status(400).json({ ok: false, error: "Missing txRef or DB" });

  const normalizedRef = String(txRef).trim().toUpperCase();
  const found = await pool.query("SELECT * FROM orders WHERE tx_ref LIKE $1 LIMIT 1", [`%:${normalizedRef}`]);
  if (found.rowCount === 0) return res.status(404).json({ ok: false, error: "Order not found" });

  const row = found.rows[0];
  if (!verified) {
    await pool.query("UPDATE orders SET status = 'Rejected', updated_at = NOW() WHERE id = $1", [row.id]);
    return res.json({ ok: true, status: "Rejected" });
  }

  const topup = await runSupplierTopup({
    id: row.id,
    game: row.game,
    sub: row.sub,
    pkg: row.pkg,
    playerId: row.player_id
  });

  await pool.query(
    "UPDATE orders SET payment_verified = TRUE, status = $1, supplier_ref = $2, updated_at = NOW() WHERE id = $3",
    [topup.status, topup.supplierRef, row.id]
  );

  await notifyAdmin(`✅ WEBHOOK FULFILLED: ${row.id} → ${topup.status}`);
  return res.json({ ok: true, orderId: row.id, status: topup.status });
});

// 4. Orders History from PostgreSQL
app.get("/api/orders", async (req, res) => {
  const userId = String(req.query.userId || "guest");
  if (!pool) return res.json({ orders: [] });
  const result = await pool.query(
    "SELECT * FROM orders WHERE buyer_id = $1 ORDER BY created_at DESC LIMIT 50",
    [userId]
  );
  const orders = result.rows.map(r => ({
    id: r.id,
    buyerId: r.buyer_id,
    buyerName: r.buyer_name,
    game: r.game,
    sub: r.sub,
    pkg: r.pkg,
    price: r.price,
    playerId: r.player_id,
    payment: r.payment,
    txRef: r.tx_ref,
    status: r.status,
    supplierRef: r.supplier_ref,
    date: new Date(r.created_at).toLocaleString()
  }));
  res.json({ orders });
});

initDb()
  .then(() => app.listen(PORT, () => console.log(`ALEXO Auto API running on :${PORT}`)))
  .catch(err => {
    console.error("DB init error:", err);
    process.exit(1);
  });
