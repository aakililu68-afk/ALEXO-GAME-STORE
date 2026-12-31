// Telegram Web App Init
const tg = window.Telegram ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
  const userId = tg.initDataUnsafe?.user?.id || "guest";
  const inviteInput = document.getElementById("invite-link-input");
  if (inviteInput) {
    inviteInput.value = `https://t.me/YOUR_BOT_USERNAME?start=ref_${userId}`;
  }
}

const APP_NAME = "ALEXO GAME STORE";

// 6 ዋና በተኖች፣ ፓኬጆች፣ ዋጋዎች እና ኦሪጅናል የፎቶ ስሞች
const CATALOG = [
  {
    id: "pubg",
    name: "PUBG MOBILE",
    image: "images/IMG_20261231_103440_011.jpg",
    idLabel: "PUBG Player ID ያስገቡ",
    subs: [
      {
        name: "UC",
        items: [
          { name: "60 UC", price: 200, img: "images/IMG_20261231_103513_103.jpg" },
          { name: "120 UC", price: 380, img: "images/IMG_20261231_103513_103.jpg" },
          { name: "180 UC", price: 550, img: "images/IMG_20261231_103513_103.jpg" },
          { name: "325 UC", price: 930, img: "images/IMG_20261231_103513_103.jpg" },
          { name: "385 UC", price: 1100, img: "images/IMG_20261231_103513_103.jpg" },
          { name: "660 UC", price: 1800, img: "images/IMG_20261231_103513_145.jpg" },
          { name: "720 UC", price: 2000, img: "images/IMG_20261231_103513_145.jpg" },
          { name: "780 UC", price: 2150, img: "images/IMG_20261231_103513_145.jpg" },
          { name: "985 UC", price: 2750, img: "images/IMG_20261231_103513_145.jpg" },
          { name: "1800 UC", price: 4450, img: "images/IMG_20261231_103513_145.jpg" },
          { name: "2125 UC", price: 5400, img: "images/IMG_20261231_103513_145.jpg" },
          { name: "3850 UC", price: 9000, img: "images/IMG_20261231_103513_145.jpg" }
        ]
      },
      {
        name: "PRIME",
        items: [
          { name: "Prime (1 Month)", price: 200, img: "images/IMG_20261231_103430_516.jpg" },
          { name: "Prime (3 Months)", price: 650, img: "images/IMG_20261231_103430_516.jpg" },
          { name: "Prime Plus (1 Month)", price: 1800, img: "images/IMG_20261231_103430_516.jpg" },
          { name: "Prime (12 Months)", price: 2250, img: "images/IMG_20261231_103430_516.jpg" },
          { name: "Prime Plus (6 Months)", price: 10800, img: "images/IMG_20261231_103430_516.jpg" },
          { name: "Prime Plus (12 Months)", price: 21500, img: "images/IMG_20261231_103430_516.jpg" }
        ]
      },
      {
        name: "Mythic",
        items: [
          { name: "Mythic Emblem Value Pack", price: 770, img: "images/IMG_20261231_103513_145.jpg" }
        ]
      }
    ]
  },
  {
    id: "freefire",
    name: "FREE FIRE",
    image: "images/IMG_20261231_103439_764.jpg",
    idLabel: "Free Fire Player ID ያስገቡ",
    subs: [
      {
        name: "Diamonds",
        items: [
          { name: "100 + 10 Global", price: 250, img: "images/IMG_20261231_103430_489.jpg" },
          { name: "210 + 21 Global", price: 500, img: "images/IMG_20261231_103430_489.jpg" },
          { name: "530 + 53 Global", price: 1000, img: "images/IMG_20261231_103430_489.jpg" },
          { name: "1080 + 108 Global", price: 2000, img: "images/IMG_20261231_103430_489.jpg" },
          { name: "2200 + 220 Global", price: 3900, img: "images/IMG_20261231_103430_489.jpg" }
        ]
      }
    ]
  },
  {
    id: "cod",
    name: "CALL OF DUTY",
    image: "images/IMG_20261231_103439_969.jpg",
    idLabel: "Call of Duty Player ID / UID ያስገቡ",
    subs: [
      {
        name: "CP",
        items: [
          { name: "420 CP", price: 1000, img: "images/IMG_20261231_103417_692.jpg" },
          { name: "880 CP", price: 2000, img: "images/IMG_20261231_103417_692.jpg" },
          { name: "2,400 CP", price: 5000, img: "images/IMG_20261231_103417_692.jpg" },
          { name: "5,000 CP", price: 10000, img: "images/IMG_20261231_103417_692.jpg" },
          { name: "10,800 CP", price: 20000, img: "images/IMG_20261231_103417_692.jpg" }
        ]
      }
    ]
  },
  {
    id: "bloodstrike",
    name: "BLOOD STRIKE",
    image: "images/IMG_20261231_103410_315.jpg",
    idLabel: "Blood Strike Player ID ያስገቡ",
    subs: [
      {
        name: "BLOOD STRIKE",
        items: [
          { name: "50+1 GOLD", price: 130, img: "images/IMG_20261231_103410_315.jpg" },
          { name: "100+5 GOLD", price: 200, img: "images/IMG_20261231_103410_315.jpg" },
          { name: "300+20 GOLD", price: 500, img: "images/IMG_20261231_103410_315.jpg" },
          { name: "500+40 GOLD", price: 800, img: "images/IMG_20261231_103410_315.jpg" }
        ]
      },
      {
        name: "STRIKE PASS / LEVEL UP",
        items: [
          { name: "Level Up Pass", price: 500, img: "images/IMG_20261231_103410_315.jpg" },
          { name: "Strike Pass Elite", price: 700, img: "images/IMG_20261231_103410_315.jpg" },
          { name: "Strike Pass Premium", price: 1500, img: "images/IMG_20261231_103410_315.jpg" }
        ]
      }
    ]
  },
  {
    id: "telegram",
    name: "TELEGRAM STAR AND PREMIUM",
    image: "images/IMG_20261231_103410_357.jpg",
    idLabel: "Telegram Username (@username) ያስገቡ",
    subs: [
      {
        name: "STAR",
        items: [
          { name: "250 Stars", price: 900, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "350 Stars", price: 1200, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "500 Stars", price: 1650, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "750 Stars", price: 2500, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "1000 Stars", price: 3300, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "1500 Stars", price: 4800, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "2500 Stars", price: 8000, img: "images/IMG_20261231_103410_245.jpg" }
        ]
      },
      {
        name: "PREMIUM",
        items: [
          { name: "3 months premium", price: 2500, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "6 months premium", price: 3300, img: "images/IMG_20261231_103410_245.jpg" },
          { name: "12 months premium", price: 6000, img: "images/IMG_20261231_103410_245.jpg" }
        ]
      }
    ]
  },
  {
    id: "tiktok",
    name: "TIKTOK COINS",
    image: "images/IMG_20261231_103440_119.jpg",
    idLabel: "TikTok Username (@username) ያስገቡ",
    subs: [
      {
        name: "Coins",
        items: [
          { name: "100 Coins", price: 300, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "200 Coins", price: 500, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "250 Coins", price: 620, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "300 Coins", price: 750, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "500 Coins", price: 1200, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "800 Coins", price: 1800, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "1,000 Coins", price: 2250, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "1,500 Coins", price: 3400, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "2,000 Coins", price: 4500, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "2,500 Coins", price: 5700, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "3,000 Coins", price: 6900, img: "images/IMG_20261231_103417_407.jpg" },
          { name: "4,000 Coins", price: 8950, img: "images/IMG_20261231_103417_407.jpg" }
        ]
      }
    ]
  }
];

const PAYMENT_ACCOUNTS = {
  CBE: {
    label: "CBE (የኢትዮጵያ ንግድ ባንክ)",
    account: "1000670104994",
    holder: "MELAKU MESAY",
    logo: "images/IMG_20261231_103513_322.jpg"
  },
  TELEBIRR: {
    label: "TELEBIRR",
    account: "0907981883",
    holder: "MASAMO",
    logo: "images/IMG_20261231_103513_566.jpg"
  }
};

let currentCat = null;
let currentSubIndex = 0;
let selectedPackage = null;
let playerId = "";
let paymentMethod = "CBE";

function renderHome() {
  const grid = document.getElementById("categories-grid");
  if (!grid) return;
  grid.innerHTML = CATALOG.map(cat => `
    <div class="cat-card" onclick="openCategory('${cat.id}')">
      <img src="${cat.image}" alt="${cat.name}" class="cat-img" onerror="this.src='https://via.placeholder.com/68?text=IMG'" />
      <div class="cat-name">${cat.name}</div>
    </div>
  `).join("");
}

function hideAllViews() {
  ["view-home", "view-packages", "view-id-check", "view-payment", "view-orders", "view-invite"]
    .forEach(id => document.getElementById(id)?.classList.add("hidden"));
  ["nav-home", "nav-orders", "nav-invite"]
    .forEach(id => document.getElementById(id)?.classList.remove("active"));
}

function goHome() {
  hideAllViews();
  document.getElementById("view-home")?.classList.remove("hidden");
  document.getElementById("nav-home")?.classList.add("active");
  document.getElementById("back-btn")?.classList.add("hidden");
  const titleEl = document.getElementById("header-title");
  if (titleEl) titleEl.textContent = APP_NAME;
}

function openCategory(catId) {
  currentCat = CATALOG.find(c => c.id === catId);
  if (!currentCat) return;
  currentSubIndex = 0;
  hideAllViews();
  document.getElementById("view-packages")?.classList.remove("hidden");
  document.getElementById("back-btn")?.classList.remove("hidden");
  const titleEl = document.getElementById("header-title");
  if (titleEl) titleEl.textContent = currentCat.name;
  renderSubTabs();
  renderPackages();
}

function renderSubTabs() {
  const tabsEl = document.getElementById("sub-tabs");
  if (!tabsEl) return;
  if (currentCat.subs.length <= 1) {
    tabsEl.innerHTML = "";
    return;
  }
  tabsEl.innerHTML = currentCat.subs.map((sub, idx) => `
    <button class="sub-tab ${idx === currentSubIndex ? "active" : ""}" onclick="switchSub(${idx})">
      ${sub.name}
    </button>
  `).join("");
}

function switchSub(idx) {
  currentSubIndex = idx;
  renderSubTabs();
  renderPackages();
}

function renderPackages() {
  const sub = currentCat.subs[currentSubIndex];
  const grid = document.getElementById("packages-grid");
  if (!grid || !sub) return;
  grid.innerHTML = sub.items.map((item, idx) => `
    <div class="pkg-card" onclick="selectPackage(${idx})">
      <img src="${item.img}" alt="${item.name}" class="pkg-img" onerror="this.src='https://via.placeholder.com/58?text=PKG'" />
      <div class="pkg-title">${item.name}</div>
      <div class="pkg-price">${item.price.toLocaleString()} ETB</div>
      <button class="buy-btn">BUY</button>
    </div>
  `).join("");
}

function selectPackage(itemIdx) {
  const sub = currentCat.subs[currentSubIndex];
  selectedPackage = sub.items[itemIdx];
  hideAllViews();
  document.getElementById("view-id-check")?.classList.remove("hidden");
  document.getElementById("back-btn")?.classList.remove("hidden");
  document.getElementById("selected-pkg-summary").textContent =
    `${currentCat.name} (${sub.name}) — ${selectedPackage.name} | ${selectedPackage.price.toLocaleString()} ETB`;
  document.getElementById("id-input-label").textContent = currentCat.idLabel;
  document.getElementById("player-id-input").value = "";
}

function verifyAndGoPayment() {
  const val = document.getElementById("player-id-input").value.trim();
  if (val.length < 3) {
    showToast("እባክዎ ትክክለኛ ID ወይም Username ያስገቡ!");
    return;
  }
  playerId = val;
  hideAllViews();
  document.getElementById("view-payment")?.classList.remove("hidden");
  document.getElementById("payment-summary").innerHTML =
    `ፓኬጅ: <b>${selectedPackage.name}</b> | መጠን: <b>${selectedPackage.price.toLocaleString()} ETB</b><br>ID / Username: <b>${playerId}</b>`;
}

function selectPayment(method) {
  paymentMethod = method;
  document.getElementById("pay-cbe")?.classList.toggle("selected", method === "CBE");
  document.getElementById("pay-telebirr")?.classList.toggle("selected", method === "TELEBIRR");
}

function submitOrder() {
  const txRef = document.getElementById("tx-ref-input").value.trim() || "አልተሰጠም";
  const accountInfo = PAYMENT_ACCOUNTS[paymentMethod];

  const order = {
    id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
    store: APP_NAME,
    category: currentCat.name,
    item: selectedPackage.name,
    price: selectedPackage.price,
    playerId,
    paymentMethod,
    paymentAccount: accountInfo.account,
    paymentHolder: accountInfo.holder,
    txRef,
    status: "Pending (በመጠባበቅ ላይ)",
    date: new Date().toLocaleString()
  };

  const orders = JSON.parse(localStorage.getItem("eg_orders") || "[]");
  orders.unshift(order);
  localStorage.setItem("eg_orders", JSON.stringify(orders));

  if (tg) {
    tg.sendData(JSON.stringify(order));
  }

  showToast("ትዕዛዝዎ በተሳካ ሁኔታ ተመዝግቧል!");
  document.getElementById("tx-ref-input").value = "";
  setTimeout(() => showOrders(), 600);
}

function showOrders() {
  hideAllViews();
  document.getElementById("view-orders")?.classList.remove("hidden");
  document.getElementById("nav-orders")?.classList.add("active");
  document.getElementById("back-btn")?.classList.add("hidden");
  const titleEl = document.getElementById("header-title");
  if (titleEl) titleEl.textContent = "My Orders";

  const orders = JSON.parse(localStorage.getItem("eg_orders") || "[]");
  const list = document.getElementById("orders-list");
  if (!list) return;

  if (orders.length === 0) {
    list.innerHTML = `<div class="box" style="text-align:center; color:var(--muted);">እስካሁን ምንም ትዕዛዝ የለም።</div>`;
    return;
  }

  list.innerHTML = orders.map(o => `
    <div class="order-item">
      <div class="order-header">
        <span>${o.item} (${o.category})</span>
        <span class="status-badge">${o.status}</span>
      </div>
      <div class="order-meta">
        Order ID: <b>${o.id}</b><br>
        Player ID: <b>${o.playerId}</b><br>
        ዋጋ: <b>${o.price.toLocaleString()} ETB</b> (${o.paymentMethod})<br>
        Ref: ${o.txRef} | ${o.date}
      </div>
    </div>
  `).join("");
}

function showInvite() {
  hideAllViews();
  document.getElementById("view-invite")?.classList.remove("hidden");
  document.getElementById("nav-invite")?.classList.add("active");
  document.getElementById("back-btn")?.classList.add("hidden");
  const titleEl = document.getElementById("header-title");
  if (titleEl) titleEl.textContent = "Invite Friends";
}

function copyText(txt) {
  navigator.clipboard?.writeText(txt);
  showToast(`ኮፒ ተደርጓል: ${txt}`);
}

function copyInviteLink() {
  const link = document.getElementById("invite-link-input")?.value || "";
  navigator.clipboard?.writeText(link);
  showToast("Invite Link ኮፒ ተደርጓል!");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.style.display = "block";
  setTimeout(() => (t.style.display = "none"), 2400);
}

function createSnow() {
  const container = document.getElementById("snow-container");
  if (!container) return;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.fontSize = (Math.random() * 10 + 10) + "px";
    flake.style.animationDuration = (Math.random() * 5 + 5) + "s";
    flake.style.animationDelay = (Math.random() * 5) + "s";
    flake.style.opacity = (Math.random() * 0.7 + 0.3).toFixed(2);
    container.appendChild(flake);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  goHome();
  renderHome();
  createSnow();
});
