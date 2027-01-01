import express from "express";
import crypto from "crypto";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;
const SUPPLIER_API_URL = process.env.SUPPLIER_API_URL; // e.g. https://supplier.example.com/api/topup
const SUPPLIER_API_KEY = process.env.SUPPLIER_API_KEY;
const PAYMENT_VERIFIER_URL = process.env.PAYMENT_VERIFIER_URL; // optional CBE/Telebirr verifier

// In-memory demo store (in production use PostgreSQL/Redis)
const usedTxRefs = new Set();
const ordersByUser = new Map();

const ALLOWED_ACCOUNTS = {
  CBE: "1000670104994",
  TELEBIRR: "0907981883"
};

// Verify Telegram Mini App initData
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

// 1. Auto ID Check
app.post("/api/verify-id", async (req, res) => {
  const { gameId, playerId } = req.body || {};
  if (!playerId || String(playerId).trim().length < 3) {
    return res.status(400).json({ valid: false, message: "Invalid Player ID / Username" });
  }

  // Telegram @username basic check
  if (gameId === "telegram") {
    const clean = String(playerId).trim();
    return res.json({
      valid: clean.startsWith("@") && clean.length >= 4,
      accountName: clean
    });
  }

  // Optional external supplier ID check
  if (SUPPLIER_API_URL && SUPPLIER_API_KEY) {
    try {
      const r = await fetch(`${SUPPLIER_API_URL}/check-id`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SUPPLIER_API_KEY}`
        },
        body: JSON.stringify({ gameId, playerId })
      });
      if (r.ok) {
        const data = await r.json();
        return res.json({ valid: Boolean(data.valid), accountName: data.nickname || playerId });
      }
    } catch (_) {}
  }

  return res.json({ valid: true, accountName: String(playerId).trim() });
});

// 2. Auto Payment Verify + Auto Top-Up
app.post("/api/orders/auto", async (req, res) => {
  const { initData, order } = req.body || {};
  if (!order?.txRef || !order?.payment || !order?.playerId) {
    return res.status(400).json({ ok: false, error: "Missing order fields" });
  }

  // In production, enforce verifyTelegramInitData(initData, BOT_TOKEN)
  if (process.env.STRICT_TG_AUTH === "true" && !verifyTelegramInitData(initData, BOT_TOKEN)) {
    return res.status(401).json({ ok: false, error: "Unauthorized Telegram session" });
  }

  const txKey = `${order.payment}:${String(order.txRef).trim().toUpperCase()}`;
  if (usedTxRefs.has(txKey)) {
    return res.status(409).json({ ok: false, error: "Transaction ID already used" });
  }

  // Optional automated CBE/Telebirr verification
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

  usedTxRefs.add(txKey);

  // Trigger Supplier Top-Up API if configured & payment verified
  let status = paymentVerified ? "Processing" : "Pending Verification";
  let supplierRef = null;

  if (paymentVerified && SUPPLIER_API_URL && SUPPLIER_API_KEY) {
    try {
      const tr = await fetch(`${SUPPLIER_API_URL}/topup`, {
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
      if (tr.ok) {
        const tdata = await tr.json();
        status = tdata.status || "Completed";
        supplierRef = tdata.ref || null;
      } else {
        status = "Failed (Retry Queued)";
      }
    } catch (_) {
      status = "Failed (Retry Queued)";
    }
  }

  const savedOrder = {
    ...order,
    status,
    paymentVerified,
    supplierRef,
    updatedAt: new Date().toISOString()
  };

  const userKey = String(order.buyerId || "guest");
  const list = ordersByUser.get(userKey) || [];
  list.unshift(savedOrder);
  ordersByUser.set(userKey, list);

  await notifyAdmin(
    `🎮 ALEXO AUTO ORDER\n` +
      `Order: ${savedOrder.id}\n` +
      `Buyer: ${savedOrder.buyerName || "Guest"} (${userKey})\n` +
      `Item: ${savedOrder.game} ${savedOrder.sub ? "/ " + savedOrder.sub : ""} - ${savedOrder.pkg}\n` +
      `Price: ${savedOrder.price}\n` +
      `ID: ${savedOrder.playerId}\n` +
      `Pay: ${savedOrder.payment} | Ref: ${savedOrder.txRef}\n` +
      `Verified: ${paymentVerified ? "YES" : "NO"} | Status: ${status}`
  );

  return res.json({ ok: true, order: savedOrder });
});

// 3. Fetch User Orders from Server
app.get("/api/orders", (req, res) => {
  const userId = String(req.query.userId || "guest");
  res.json({ orders: ordersByUser.get(userId) || [] });
});

app.listen(PORT, () => console.log(`ALEXO Auto API running on :${PORT}`));
