const products = [
  {
    id: 1,
    name: "Pulse Wireless Mouse",
    category: "เมาส์",
    brand: "TECH IT SELECT",
    description: "เมาส์ไร้สาย 2.4G · Silent Click",
    price: 590,
    stock: 12,
    art: "mouse",
    label: "ขายดี"
  },
  {
    id: 2,
    name: "Nova Mechanical 87",
    category: "คีย์บอร์ด",
    brand: "KEYCHRON",
    description: "Mechanical Keyboard · Hot-swap",
    price: 2490,
    stock: 5,
    art: "keyboard",
    label: "ของเข้าใหม่"
  },
  {
    id: 3,
    name: "Orbit Studio Headset",
    category: "เสียง",
    brand: "HYPERX",
    description: "หูฟังครอบหู · ไมค์ถอดได้",
    price: 1890,
    stock: 8,
    art: "headset",
    label: ""
  },
  {
    id: 4,
    name: "Viewpoint 27 QHD",
    category: "จอภาพ",
    brand: "ASUS",
    description: "27 นิ้ว · 165Hz · IPS",
    price: 7990,
    stock: 4,
    art: "monitor",
    label: "จอเกมมิ่ง"
  },
  {
    id: 5,
    name: "Arc Dual Fan RTX",
    category: "อุปกรณ์เสริม",
    brand: "GIGABYTE",
    description: "การ์ดจอ 8GB · Dual Fan",
    price: 10900,
    stock: 3,
    art: "gpu",
    label: "เหลือน้อย"
  },
  {
    id: 6,
    name: "Dock Mini 7-in-1",
    category: "อุปกรณ์เสริม",
    brand: "UGREEN",
    description: "USB-C Hub · HDMI 4K",
    price: 890,
    stock: 20,
    art: "hub",
    label: ""
  }
];

const categoryNames = ["ทั้งหมด", ...new Set(products.map((product) => product.category))];
const productGrid = document.querySelector("#product-grid");
const categoryFilters = document.querySelector("#category-filters");
const productSearch = document.querySelector("#product-search");
const productSort = document.querySelector("#product-sort");
const noProducts = document.querySelector("#no-products");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartCountLabel = document.querySelector("#cart-count-label");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartTotal = document.querySelector("#cart-total");
const shippingCost = document.querySelector("#shipping-cost");
const checkoutButton = document.querySelector("#checkout-button");
const cart = new Map();
const formatPrice = (price) => `฿${price.toLocaleString("th-TH")}`;
let activeCategory = "ทั้งหมด";
let toastTimer;

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function renderCategoryFilters() {
  categoryFilters.innerHTML = categoryNames.map((category) => `
    <button class="filter-chip${category === activeCategory ? " is-active" : ""}"
      type="button" data-category="${category}" aria-pressed="${category === activeCategory}">
      ${category}
    </button>
  `).join("");
}

function getVisibleProducts() {
  const searchTerm = productSearch.value.trim().toLocaleLowerCase("th-TH");
  const visibleProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "ทั้งหมด" || product.category === activeCategory;
    const searchableText =
      `${product.name} ${product.brand} ${product.description} ${product.category}`
        .toLocaleLowerCase("th-TH");
    return matchesCategory && searchableText.includes(searchTerm);
  });

  if (productSort.value === "price-low") {
    return visibleProducts.sort((first, second) => first.price - second.price);
  }
  if (productSort.value === "price-high") {
    return visibleProducts.sort((first, second) => second.price - first.price);
  }
  if (productSort.value === "stock") {
    return visibleProducts.sort((first, second) => second.stock - first.stock);
  }
  return visibleProducts;
}

function productCardMarkup(product) {
  const stockClass = product.stock <= 4 ? " stock-low" : "";
  const stockLabel = product.stock > 0
    ? `เหลือ ${product.stock} ชิ้น`
    : "สินค้าหมด";
  return `
    <article class="product-card">
      <div class="product-art art-${product.art}">
        <span class="product-stock${stockClass}"><i></i>${stockLabel}</span>
        ${product.label ? `<span class="product-label">${product.label}</span>` : ""}
        <div class="art-object" aria-hidden="true"><span></span><i></i><b></b></div>
        <span class="art-index">T / 0${product.id}</span>
      </div>
      <div class="product-copy">
        <div class="product-meta"><span>${product.brand}</span><span>${product.category}</span></div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-buy-row">
          <strong class="product-price">${formatPrice(product.price)}</strong>
          <button class="add-to-cart" type="button" data-action="add"
            data-product-id="${product.id}" ${product.stock === 0 ? "disabled" : ""}>
            <span>เพิ่มลงตะกร้า</span><b aria-hidden="true">+</b>
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  productGrid.innerHTML = visibleProducts.map(productCardMarkup).join("");
  noProducts.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
}

function renderCart() {
  const items = Array.from(cart.values());
  const quantity = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shipping = subtotal === 0 || subtotal >= 1500 ? 0 : 60;
  const total = subtotal + shipping;

  cartCount.textContent = String(quantity);
  cartCountLabel.textContent = `${quantity} ชิ้น`;
  cartSubtotal.textContent = formatPrice(subtotal);
  shippingCost.textContent = subtotal === 0 ? "คำนวณตอนสั่ง" : shipping ? formatPrice(shipping) : "ฟรี";
  cartTotal.textContent = formatPrice(total);

  if (items.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span class="empty-bag-icon" aria-hidden="true">＋</span>
        <strong>ยังไม่มีของในนี้</strong>
        <span>เริ่มเลือกอุปกรณ์ที่ใช่ได้เลย</span>
      </div>
    `;
    checkoutButton.classList.add("is-disabled");
    checkoutButton.setAttribute("aria-disabled", "true");
    checkoutButton.href = "#cart";
    checkoutButton.innerHTML = 'เลือกสินค้าก่อน <span aria-hidden="true">→</span>';
    return;
  }

  cartItems.innerHTML = items.map((item) => `
    <div class="cart-item" data-cart-id="${item.id}">
      <span class="cart-item-art art-${item.art}" aria-hidden="true"><i></i></span>
      <div class="cart-item-copy">
        <strong>${item.name}</strong>
        <span>${formatPrice(item.price)} / ชิ้น</span>
        <div class="quantity-control" aria-label="จำนวน ${item.name}">
          <button type="button" data-action="decrease" data-product-id="${item.id}" aria-label="ลดจำนวน">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-product-id="${item.id}" aria-label="เพิ่มจำนวน"
            ${item.quantity >= item.stock ? "disabled" : ""}>+</button>
        </div>
      </div>
      <div class="cart-item-end">
        <strong>${formatPrice(item.price * item.quantity)}</strong>
        <button class="remove-item" type="button" data-action="remove" data-product-id="${item.id}">นำออก</button>
      </div>
    </div>
  `).join("");

  checkoutButton.classList.remove("is-disabled");
  checkoutButton.setAttribute("aria-disabled", "false");
  checkoutButton.href = createOrderEmail(items, subtotal, shipping, total);
  checkoutButton.innerHTML = 'ส่งรายการสั่งซื้อทางอีเมล <span aria-hidden="true">↗</span>';
}

function createOrderEmail(items, subtotal, shipping, total) {
  const orderLines = items.map((item) =>
    `- ${item.name} x ${item.quantity} = ${formatPrice(item.price * item.quantity)}`
  );
  const body = [
    "สวัสดี Tech IT สนใจสั่งซื้อสินค้าตามรายการนี้",
    "",
    ...orderLines,
    "",
    `ยอดสินค้า: ${formatPrice(subtotal)}`,
    `ค่าจัดส่ง: ${shipping ? formatPrice(shipping) : "ฟรี"}`,
    `รวมทั้งหมด: ${formatPrice(total)}`,
    "",
    "ชื่อผู้รับ / ที่อยู่จัดส่ง / เบอร์ติดต่อ:"
  ].join("\n");
  return `mailto:pumrapee3262@gmail.com?subject=${encodeURIComponent("รายการสั่งซื้อจาก Tech IT")}&body=${encodeURIComponent(body)}`;
}

categoryFilters.addEventListener("click", (event) => {
  const filter = event.target.closest("[data-category]");
  if (!filter) return;
  activeCategory = filter.dataset.category;
  renderCategoryFilters();
  renderProducts();
});

productSearch.addEventListener("input", renderProducts);
productSort.addEventListener("change", renderProducts);

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest('[data-action="add"]');
  if (!addButton) return;

  const product = products.find((item) => item.id === Number(addButton.dataset.productId));
  if (!product || product.stock === 0) return;

  const cartItem = cart.get(product.id);
  if (cartItem && cartItem.quantity >= product.stock) {
    showToast("ถึงจำนวนสินค้าที่มีในสต็อกแล้ว");
    return;
  }

  product.stock -= 1;
  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.set(product.id, { ...product, stock: product.stock + 1, quantity: 1 });
  }
  renderProducts();
  renderCart();
  showToast(`เพิ่ม ${product.name} ลงตะกร้าแล้ว`);
});

cartItems.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const product = products.find(
    (item) => item.id === Number(actionButton.dataset.productId)
  );
  const cartRow = actionButton.closest(".cart-item");
  const cartItem = product && cart.get(product.id);
  if (!product || !cartItem || !cartRow) return;

  if (actionButton.dataset.action === "increase") {
    if (product.stock === 0) {
      showToast("สินค้าหมดสต็อกแล้ว");
      return;
    }
    product.stock -= 1;
    cartItem.stock += 1;
    cartItem.quantity += 1;
  } else if (actionButton.dataset.action === "decrease") {
    product.stock += 1;
    cartItem.stock -= 1;
    cartItem.quantity -= 1;
    if (cartItem.quantity === 0) {
      cart.delete(product.id);
      cartRow.remove();
    }
  } else if (actionButton.dataset.action === "remove") {
    product.stock += cartItem.quantity;
    cart.delete(product.id);
    cartRow.remove();
  }

  renderProducts();
  renderCart();
});

renderCategoryFilters();
renderProducts();
renderCart();

const themeToggle = document.querySelector("#theme-toggle");
themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("theme-light");
  themeToggle.setAttribute("aria-label", isLight ? "เปลี่ยนเป็นโหมดมืด" : "เปลี่ยนเป็นโหมดสว่าง");
  themeToggle.innerHTML = isLight
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.6 8.6 0 1 0 20.2 15.4Z"></path></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>';
  showToast(isLight ? "สลับเป็นโหมดสว่างแล้ว" : "กลับสู่โหมดมืด");
});

const welcomeDialog = document.querySelector("#welcome-dialog");
const welcomeForm = document.querySelector("#welcome-form");
const userNameInput = document.querySelector("#userName");
const welcomeError = document.querySelector("#welcome-error");
const visitorGreeting = document.querySelector("#visitor-greeting");
const visitorAvatar = document.querySelector(".visitor-avatar");

document.querySelector("#welcome-open").addEventListener("click", () => {
  welcomeDialog.showModal();
  userNameInput.focus();
});

welcomeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const visitorName = userNameInput.value.trim();
  if (!visitorName) {
    welcomeError.textContent = "พิมพ์ชื่อที่อยากให้เราเรียกก่อนนะ";
    userNameInput.focus();
    return;
  }

  visitorGreeting.textContent = `สวัสดี, ${visitorName}`;
  visitorAvatar.textContent = Array.from(visitorName)[0].toLocaleUpperCase("th-TH");
  welcomeError.textContent = "";
  welcomeDialog.close();
  welcomeForm.reset();
  showToast(`ยินดีต้อนรับ คุณ${visitorName} ✦`);
});

document.querySelector("#welcome-close").addEventListener("click", () => {
  welcomeDialog.close();
});
document.querySelector("#welcome-skip").addEventListener("click", () => {
  welcomeDialog.close();
});
welcomeDialog.addEventListener("click", (event) => {
  if (event.target === welcomeDialog) welcomeDialog.close();
});
userNameInput.addEventListener("input", () => {
  welcomeError.textContent = "";
});

const emailAddress = "pumrapee3262@gmail.com";
document.querySelector("#copy-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(emailAddress);
    showToast("คัดลอกอีเมลแล้ว");
  } catch (error) {
    const emailInput = document.createElement("textarea");
    emailInput.value = emailAddress;
    emailInput.setAttribute("readonly", "");
    emailInput.style.position = "fixed";
    emailInput.style.opacity = "0";
    document.body.appendChild(emailInput);
    emailInput.select();
    const copied = document.execCommand("copy");
    emailInput.remove();
    showToast(copied ? "คัดลอกอีเมลแล้ว" : "คัดลอกไม่สำเร็จ แตะอีเมลเพื่อเปิดแอปเมล");
  }
});

const feedbackForm = document.querySelector("#feedback-form");
const feedbackName = document.querySelector("#feedback-name");
const feedbackEmail = document.querySelector("#feedback-email");
const ratingGroup = document.querySelector("#rating-group");
const nameError = document.querySelector("#name-error");
const emailError = document.querySelector("#email-error");
const ratingError = document.querySelector("#rating-error");
const feedbackThankYou = document.querySelector("#feedback-thank-you");
const feedbackSummary = document.querySelector("#feedback-summary");
const feedbackCount = document.querySelector("#feedback-count");
const latestRating = document.querySelector("#latest-rating");
let submittedFeedbackCount = 0;

function clearFieldError(input, errorMessage) {
  input.style.borderColor = "";
  errorMessage.textContent = "";
}

feedbackName.addEventListener("input", () => clearFieldError(feedbackName, nameError));
feedbackEmail.addEventListener("input", () => clearFieldError(feedbackEmail, emailError));
feedbackForm.addEventListener("change", (event) => {
  if (event.target.name === "satisfaction") {
    ratingGroup.style.borderColor = "";
    ratingError.textContent = "";
  }
});

feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fullName = feedbackName.value.trim();
  const email = feedbackEmail.value.trim();
  const selectedRating = feedbackForm.querySelector(
    'input[name="satisfaction"]:checked'
  );
  const suggestion = feedbackForm.querySelector('[name="suggestion"]').value.trim();
  let isValid = true;

  clearFieldError(feedbackName, nameError);
  clearFieldError(feedbackEmail, emailError);
  ratingGroup.style.borderColor = "";
  ratingError.textContent = "";

  if (!fullName) {
    feedbackName.style.borderColor = "red";
    nameError.textContent = "กรุณากรอกชื่อ-นามสกุล";
    isValid = false;
  }
  if (!email || feedbackEmail.validity.typeMismatch) {
    feedbackEmail.style.borderColor = "red";
    emailError.textContent = email ? "กรุณากรอกอีเมลให้ถูกต้อง" : "กรุณากรอกอีเมล";
    isValid = false;
  }
  if (!selectedRating) {
    ratingGroup.style.borderColor = "red";
    ratingError.textContent = "กรุณาเลือกระดับความพึงพอใจ";
    isValid = false;
  }
  if (!isValid) return;

  feedbackSummary.textContent =
    `คุณ${fullName} (${email}) ให้คะแนน "${selectedRating.value}"` +
    (suggestion ? ` และเสนอแนะว่า "${suggestion}"` : " โดยไม่ได้ระบุข้อเสนอแนะ");
  latestRating.textContent = selectedRating.value;
  submittedFeedbackCount += 1;
  feedbackCount.textContent = String(submittedFeedbackCount);
  feedbackForm.reset();
  feedbackForm.hidden = true;
  feedbackThankYou.hidden = false;
  showToast("ส่งความคิดเห็นเรียบร้อย ขอบคุณมากครับ");
});

document.querySelector("#feedback-again").addEventListener("click", () => {
  feedbackThankYou.hidden = true;
  feedbackForm.hidden = false;
  feedbackName.focus();
});

const liveNote = document.querySelector("#liveNote");
const noteCounter = document.querySelector("#note-counter");
const noteCharacterLimit = 200;
liveNote.addEventListener("input", () => {
  const characterCount = Array.from(liveNote.value).length;
  noteCounter.textContent =
    `พิมพ์ไปแล้ว: ${characterCount} / ${noteCharacterLimit} ตัวอักษร`;
  noteCounter.classList.toggle("is-over-limit", characterCount > noteCharacterLimit);
});

const digitalClock = document.querySelector("#digital-clock");
function updateDigitalClock() {
  const now = new Date();
  digitalClock.textContent = now.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  digitalClock.dateTime = now.toISOString();
}
updateDigitalClock();
window.setInterval(updateDigitalClock, 1000);

const gameTabs = document.querySelector(".game-tabs");
const gameScreens = Array.from(document.querySelectorAll(".game-screen"));
let activeGame = "piano";
function isEditableTarget(target) {
  return target instanceof Element &&
    (target.matches("input, textarea, select") || target.isContentEditable);
}

gameTabs.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-game]");
  if (!tab) return;

  const selectedGame = tab.dataset.game;
  activeGame = selectedGame;
  gameTabs.querySelectorAll("[data-game]").forEach((gameTab) => {
    const isActive = gameTab === tab;
    gameTab.classList.toggle("is-active", isActive);
    gameTab.setAttribute("aria-selected", String(isActive));
  });
  gameScreens.forEach((screen) => {
    screen.hidden = screen.id !== `game-${selectedGame}`;
  });

  if (selectedGame !== "racing") stopRace("พักเกมไว้ก่อน เลือก Drive เมื่อพร้อมออกตัวอีกครั้ง");
  if (selectedGame !== "clicker" && clickerActive) {
    stopClicker("เกมพักแล้ว กดเริ่มเพื่อเล่นรอบใหม่");
  }
  if (selectedGame === "racing") drawRace();
});

let audioContext;

async function getAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    showToast("เบราว์เซอร์นี้ไม่รองรับการเล่นเสียง");
    return null;
  }
  if (!audioContext) audioContext = new AudioContextConstructor();
  if (audioContext.state === "suspended") {
    try {
      await audioContext.resume();
    } catch (error) {
      showToast("เบราว์เซอร์ไม่อนุญาตให้เล่นเสียง");
      return null;
    }
  }
  return audioContext;
}

function scheduleTone(context, frequency, duration, type, startDelay = 0) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startAt = context.currentTime + startDelay;
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.18, startAt + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
}

async function playTone(frequency, duration = 0.28, type = "sine", startDelay = 0) {
  const context = await getAudioContext();
  if (context) scheduleTone(context, frequency, duration, type, startDelay);
}

const pianoNotes = [
  { name: "C", frequency: 261.63 },
  { name: "D", frequency: 293.66 },
  { name: "E", frequency: 329.63 },
  { name: "F", frequency: 349.23 },
  { name: "G", frequency: 392 },
  { name: "A", frequency: 440 },
  { name: "B", frequency: 493.88 }
];
const pianoSequences = [
  [0, 2, 4],
  [4, 2, 0, 2],
  [0, 2, 4, 5, 4, 2]
];
const pianoLevelContainer = document.querySelector("#piano-levels");
const pianoSequenceDisplay = document.querySelector("#piano-sequence");
const pianoStatus = document.querySelector("#piano-status");
const pianoProgress = document.querySelector("#piano-progress");
const pianoStart = document.querySelector("#piano-start");
let pianoUnlockedLevel = 0;
let currentPianoLevel = 0;
let pianoStep = 0;
let pianoInProgress = false;

function renderPianoLevels() {
  pianoLevelContainer.innerHTML = pianoSequences.map((_, index) => `
    <button class="level-button${index === currentPianoLevel ? " is-current" : ""}"
      type="button" data-piano-level="${index}" ${index > pianoUnlockedLevel ? "disabled" : ""}>
      ${String(index + 1).padStart(2, "0")}
    </button>
  `).join("");
  pianoStart.textContent = pianoInProgress
    ? "เล่นด่านนี้อยู่"
    : `เริ่มด่าน ${currentPianoLevel + 1} →`;
  pianoStart.disabled = pianoInProgress;
}

function renderPianoSequence() {
  const sequence = pianoSequences[currentPianoLevel];
  pianoSequenceDisplay.innerHTML = sequence.map((noteIndex, index) => `
    <span class="sequence-note${index < pianoStep && pianoInProgress ? " is-done" : ""}${index === pianoStep && pianoInProgress ? " is-current" : ""}">
      ${pianoNotes[noteIndex].name}
    </span>
  `).join("");
  pianoProgress.textContent = `${Math.min(pianoStep, sequence.length)} / ${sequence.length} โน้ต`;
}

pianoLevelContainer.addEventListener("click", (event) => {
  const levelButton = event.target.closest("[data-piano-level]");
  if (!levelButton || pianoInProgress) return;
  currentPianoLevel = Number(levelButton.dataset.pianoLevel);
  pianoStep = 0;
  pianoSequenceDisplay.innerHTML = '<span class="sequence-placeholder">กดเริ่มเพื่อดูทำนองของด่าน</span>';
  pianoStatus.textContent = `พร้อมเล่นด่าน ${currentPianoLevel + 1}`;
  pianoProgress.textContent = "ยังไม่ได้เริ่ม";
  renderPianoLevels();
});

pianoStart.addEventListener("click", () => {
  pianoInProgress = true;
  pianoStep = 0;
  renderPianoSequence();
  renderPianoLevels();
  pianoStatus.textContent = "จำลำดับโน้ต แล้วเล่นตามให้ครบ";
});

function pressPianoKey(noteIndex) {
  const note = pianoNotes[noteIndex];
  playTone(note.frequency, 0.32, "triangle");
  const keyButton = document.querySelector(`[data-piano-note="${noteIndex}"]`);
  keyButton.classList.add("is-pressed");
  window.setTimeout(() => keyButton.classList.remove("is-pressed"), 150);
  if (!pianoInProgress) return;

  if (pianoSequences[currentPianoLevel][pianoStep] !== noteIndex) {
    pianoStep = 0;
    renderPianoSequence();
    pianoStatus.textContent = "ยังไม่ตรง ลองใหม่จากโน้ตตัวแรกนะ";
    pianoStatus.classList.add("is-error");
    window.setTimeout(() => pianoStatus.classList.remove("is-error"), 700);
    return;
  }

  pianoStep += 1;
  if (pianoStep === pianoSequences[currentPianoLevel].length) {
    pianoInProgress = false;
    pianoStatus.textContent = "ผ่านด่าน! จังหวะดีมาก ✦";
    pianoStatus.classList.add("is-success");
    const completedLevel = currentPianoLevel;
    pianoUnlockedLevel = Math.min(
      pianoSequences.length - 1,
      Math.max(pianoUnlockedLevel, currentPianoLevel + 1)
    );
    if (currentPianoLevel < pianoSequences.length - 1) {
      currentPianoLevel += 1;
    }
    renderPianoLevels();
    renderPianoSequence();
    pianoProgress.textContent =
      completedLevel === currentPianoLevel ? "ผ่านครบทุกด่านแล้ว" : "ด่านนี้ผ่านแล้ว";
  } else {
    pianoStatus.textContent = "ใช่เลย ไปต่ออีกโน้ต";
    pianoStatus.classList.remove("is-error");
    renderPianoSequence();
  }
}

document.querySelector(".piano-keyboard").addEventListener("click", (event) => {
  const key = event.target.closest("[data-piano-note]");
  if (key) pressPianoKey(Number(key.dataset.pianoNote));
});

const pianoKeyboardMap = {
  a: 0, s: 1, d: 2, f: 3, g: 4, h: 5, j: 6,
  q: 0, w: 1, e: 2, r: 3, t: 4, y: 5, u: 6
};
document.addEventListener("keydown", (event) => {
  if (activeGame !== "piano" || isEditableTarget(event.target)) return;
  const noteIndex = pianoKeyboardMap[event.key.toLowerCase()];
  if (noteIndex !== undefined && !event.repeat) {
    event.preventDefault();
    pressPianoKey(noteIndex);
  }
});

renderPianoLevels();

const hardwareParts = [
  { id: "monitor", name: "จอภาพ", short: "DISPLAY", icon: "LCD" },
  { id: "mouse", name: "เมาส์", short: "MOUSE", icon: "M" },
  { id: "keyboard", name: "คีย์บอร์ด", short: "KEYBOARD", icon: "KEY" },
  { id: "case", name: "เคสคอมพิวเตอร์", short: "CASE", icon: "PC" },
  { id: "gpu", name: "การ์ดจอ", short: "GRAPHICS", icon: "GPU" },
  { id: "psu", name: "เพาเวอร์ซัพพลาย", short: "POWER", icon: "PSU" },
  { id: "headset", name: "หูฟัง", short: "AUDIO", icon: "AUD" },
  { id: "microphone", name: "ไมโครโฟน", short: "MIC", icon: "MIC" },
  { id: "router", name: "เราเตอร์", short: "NETWORK", icon: "NET" }
];
const hardwareMissions = [
  {
    title: "จัดโต๊ะทำงานให้พร้อมลุย",
    slots: [
      { id: "display", label: "ต่อภาพออกจอ", part: "monitor" },
      { id: "typing", label: "อุปกรณ์พิมพ์งาน", part: "keyboard" },
      { id: "pointer", label: "อุปกรณ์ชี้ตำแหน่ง", part: "mouse" }
    ]
  },
  {
    title: "ประกอบเครื่องเล่นเกม",
    slots: [
      { id: "chassis", label: "โครงหลักของเครื่อง", part: "case" },
      { id: "graphics", label: "ประมวลผลภาพเกม", part: "gpu" },
      { id: "power", label: "จ่ายไฟให้ทุกชิ้นส่วน", part: "psu" },
      { id: "display", label: "แสดงผลภาพ", part: "monitor" }
    ]
  },
  {
    title: "เซ็ตมุมสตรีมให้ครบ",
    slots: [
      { id: "computer", label: "เครื่องหลัก", part: "case" },
      { id: "voice", label: "รับเสียงพูด", part: "microphone" },
      { id: "listen", label: "ฟังเสียงและมอนิเตอร์", part: "headset" },
      { id: "network", label: "เชื่อมต่ออินเทอร์เน็ต", part: "router" }
    ]
  }
];
const hardwareLevelContainer = document.querySelector("#hardware-levels");
const hardwareMissionTitle = document.querySelector("#hardware-mission-title");
const hardwareSlotsContainer = document.querySelector("#hardware-slots");
const hardwarePartsContainer = document.querySelector("#hardware-parts");
const hardwareStatus = document.querySelector("#hardware-status");
const hardwareProgress = document.querySelector("#hardware-progress");
let currentHardwareMission = 0;
let unlockedHardwareMission = 0;
let selectedHardwareSlot = "";
let completedHardwareMissions = new Set();
let assignedHardwareParts = new Set();

function renderHardwareMission() {
  const mission = hardwareMissions[currentHardwareMission];
  hardwareMissionTitle.textContent = mission.title;
  assignedHardwareParts = new Set();
  selectedHardwareSlot = "";
  hardwareSlotsContainer.innerHTML = mission.slots.map((slot) => `
    <button class="hardware-slot" type="button" data-slot-id="${slot.id}"
      data-part-id="${slot.part}">
      <span class="slot-status">+</span><span>${slot.label}</span><small>ยังไม่ได้ต่อ</small>
    </button>
  `).join("");
  hardwarePartsContainer.innerHTML = hardwareParts.map((part) => `
    <button class="hardware-part" type="button" data-part-choice="${part.id}">
      <span class="part-mark">${part.icon}</span><span>${part.name}</span>
    </button>
  `).join("");
  hardwareProgress.textContent =
    `ภารกิจ ${currentHardwareMission + 1} / ${hardwareMissions.length}`;
  hardwareStatus.textContent = "เลือกช่องที่จะต่อ แล้วเลือกอุปกรณ์ให้ตรง";
  hardwareStatus.classList.remove("is-error", "is-success");
  renderHardwareLevels();
}

function renderHardwareLevels() {
  hardwareLevelContainer.innerHTML = hardwareMissions.map((_, index) => `
    <button class="level-button${index === currentHardwareMission ? " is-current" : ""}${completedHardwareMissions.has(index) ? " is-complete" : ""}"
      type="button" data-hardware-level="${index}" ${index > unlockedHardwareMission ? "disabled" : ""}>
      ${String(index + 1).padStart(2, "0")}
    </button>
  `).join("");
}

hardwareLevelContainer.addEventListener("click", (event) => {
  const levelButton = event.target.closest("[data-hardware-level]");
  if (!levelButton) return;
  currentHardwareMission = Number(levelButton.dataset.hardwareLevel);
  renderHardwareMission();
});

hardwareSlotsContainer.addEventListener("click", (event) => {
  const slot = event.target.closest("[data-slot-id]");
  if (!slot || slot.classList.contains("is-connected")) return;
  selectedHardwareSlot = slot.dataset.slotId;
  hardwareSlotsContainer.querySelectorAll(".hardware-slot").forEach((item) => {
    item.classList.toggle("is-selected", item === slot);
  });
  hardwareStatus.textContent = "เลือกช่องแล้ว เลือกอุปกรณ์ให้ตรงกับหน้าที่";
});

hardwarePartsContainer.addEventListener("click", (event) => {
  const partButton = event.target.closest("[data-part-choice]");
  if (!partButton) return;
  if (!selectedHardwareSlot) {
    hardwareStatus.textContent = "เลือกช่องที่ต้องการต่อก่อนนะ";
    hardwareStatus.classList.add("is-error");
    return;
  }

  const slot = hardwareSlotsContainer.querySelector(
    `[data-slot-id="${selectedHardwareSlot}"]`
  );
  if (partButton.dataset.partChoice !== slot.dataset.partId) {
    hardwareStatus.textContent = "ชิ้นนี้ยังไม่ตรงช่อง ลองดูคำใบ้ที่ช่องอีกครั้ง";
    hardwareStatus.classList.add("is-error");
    slot.classList.add("has-error");
    window.setTimeout(() => slot.classList.remove("has-error"), 450);
    return;
  }

  const part = hardwareParts.find((item) => item.id === partButton.dataset.partChoice);
  slot.classList.remove("is-selected");
  slot.classList.add("is-connected");
  slot.querySelector(".slot-status").textContent = "✓";
  slot.querySelector("small").textContent = part.name;
  selectedHardwareSlot = "";
  assignedHardwareParts.add(part.id);
  hardwareStatus.classList.remove("is-error");

  const mission = hardwareMissions[currentHardwareMission];
  if (assignedHardwareParts.size === mission.slots.length) {
    completedHardwareMissions.add(currentHardwareMission);
    unlockedHardwareMission = Math.min(
      hardwareMissions.length - 1,
      Math.max(unlockedHardwareMission, currentHardwareMission + 1)
    );
    hardwareStatus.textContent = "ต่อครบแล้ว เซ็ตนี้พร้อมใช้งาน ✓";
    hardwareStatus.classList.add("is-success");
    hardwareProgress.textContent = "ภารกิจสำเร็จแล้ว";
    if (currentHardwareMission < hardwareMissions.length - 1) {
      currentHardwareMission += 1;
      window.setTimeout(renderHardwareMission, 900);
    }
    renderHardwareLevels();
  } else {
    hardwareStatus.textContent = "ต่อถูกแล้ว ไปต่ออีกชิ้น!";
  }
});

renderHardwareMission();

const chords = {
  C: { notes: "C · E · G", guitar: [65.41, 130.81, 164.81, 196, 261.63], bass: [32.7, 65.41, 98, 130.81] },
  D: { notes: "D · F♯ · A", guitar: [73.42, 146.83, 220, 293.66, 369.99], bass: [36.71, 73.42, 110, 146.83] },
  E: { notes: "E · G♯ · B", guitar: [82.41, 123.47, 164.81, 207.65, 246.94, 329.63], bass: [41.2, 82.41, 123.47, 164.81] },
  F: { notes: "F · A · C", guitar: [87.31, 130.81, 174.61, 220, 261.63, 349.23], bass: [43.65, 87.31, 130.81, 174.61] },
  G: { notes: "G · B · D", guitar: [98, 146.83, 196, 246.94, 293.66, 392], bass: [49, 98, 146.83, 196] },
  A: { notes: "A · C♯ · E", guitar: [110, 164.81, 220, 277.18, 329.63, 440], bass: [55, 110, 164.81, 220] },
  B: { notes: "B · D♯ · F♯", guitar: [123.47, 185, 246.94, 311.13, 369.99, 493.88], bass: [61.74, 123.47, 185, 246.94] },
  Bm: { notes: "B · D · F♯", guitar: [123.47, 185, 246.94, 293.66, 369.99, 493.88], bass: [61.74, 123.47, 185, 246.94] },
  Am: { notes: "A · C · E", guitar: [55, 110, 164.81, 220, 261.63, 329.63], bass: [27.5, 55, 82.41, 110] },
  Em: { notes: "E · G · B", guitar: [82.41, 123.47, 164.81, 196, 246.94, 329.63], bass: [41.2, 82.41, 123.47, 164.81] }
};
let selectedChord = "Em";
const currentChordDisplay = document.querySelector("#current-chord");
const chordNotesDisplay = document.querySelector("#chord-notes");
const musicStatus = document.querySelector("#music-status");
const instrumentSelect = document.querySelector("#instrument-select");
const strumButton = document.querySelector("#strum-button");

function selectChord(chordName) {
  if (!chords[chordName]) return;
  selectedChord = chordName;
  currentChordDisplay.textContent = chordName;
  chordNotesDisplay.textContent = chords[chordName].notes;
  document.querySelectorAll(".chord-button").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.chord === chordName);
  });
}

document.querySelector(".chord-picker").addEventListener("click", (event) => {
  const chordButton = event.target.closest("[data-chord]");
  if (chordButton) selectChord(chordButton.dataset.chord);
});

async function strumChord() {
  const context = await getAudioContext();
  if (!context) return;
  const instrument = instrumentSelect.value;
  const notes = chords[selectedChord][instrument];
  notes.forEach((frequency, index) => {
    scheduleTone(context, frequency, instrument === "bass" ? 0.62 : 0.85,
      instrument === "bass" ? "sawtooth" : "triangle", index * 0.028);
  });
  strumButton.classList.remove("is-strumming");
  void strumButton.offsetWidth;
  strumButton.classList.add("is-strumming");
  musicStatus.textContent = `กำลังเล่นคอร์ด ${selectedChord} · ${instrument === "bass" ? "เบส" : "กีตาร์"}`;
  window.setTimeout(() => strumButton.classList.remove("is-strumming"), 650);
}

strumButton.addEventListener("click", strumChord);
document.addEventListener("keydown", (event) => {
  if (activeGame !== "music" || isEditableTarget(event.target)) return;
  const chordByKey = {
    "1": "C", "2": "D", "3": "E", "4": "F", "5": "G",
    "6": "A", "7": "B", "8": "Bm", "9": "Am", "0": "Em"
  };
  if (chordByKey[event.key]) {
    event.preventDefault();
    selectChord(chordByKey[event.key]);
  }
  const focusedButton = event.target instanceof Element && event.target.closest("button");
  if (event.code === "Space" && !event.repeat && !focusedButton) {
    event.preventDefault();
    void strumChord();
  }
});

const raceCanvas = document.querySelector("#race-canvas");
const raceContext = raceCanvas.getContext("2d");
const raceOverlay = document.querySelector("#race-overlay");
const raceStartButton = document.querySelector("#race-start");
const raceSpeedDisplay = document.querySelector("#race-speed");
const raceDistanceDisplay = document.querySelector("#race-distance");
const raceStatus = document.querySelector("#race-status");
const raceControls = { gas: false, brake: false };
let raceActive = false;
let raceFrameId = 0;
let raceLastFrame = 0;
let raceSpeed = 0;
let raceDistance = 0;
let roadOffset = 0;
let obstacleTimer = 0;
let obstacles = [];
let playerLane = 1;

function roadBoundsAt(y) {
  const progress = y / raceCanvas.height;
  return {
    left: 360 + (130 - 360) * progress,
    right: 600 + (830 - 600) * progress
  };
}

function laneCenter(lane, y) {
  const bounds = roadBoundsAt(y);
  return bounds.left + ((bounds.right - bounds.left) * (lane + 0.5)) / 3;
}

function drawRace() {
  const context = raceContext;
  const width = raceCanvas.width;
  const height = raceCanvas.height;
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#10223b");
  sky.addColorStop(1, "#101c2a");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#132c31";
  context.fillRect(0, height * 0.28, width, height * 0.72);
  context.fillStyle = "#1a2734";
  context.beginPath();
  context.moveTo(360, 20);
  context.lineTo(600, 20);
  context.lineTo(830, height);
  context.lineTo(130, height);
  context.closePath();
  context.fill();

  context.strokeStyle = "#607184";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(360, 20);
  context.lineTo(130, height);
  context.moveTo(600, 20);
  context.lineTo(830, height);
  context.stroke();

  for (let index = 0; index < 12; index += 1) {
    const y = ((index * 58 + roadOffset) % (height + 58)) - 20;
    const nextY = y + Math.max(12, 24 * (y / height + 0.4));
    for (let divider = 1; divider < 3; divider += 1) {
      const currentX = roadBoundsAt(y).left +
        ((roadBoundsAt(y).right - roadBoundsAt(y).left) * divider) / 3;
      const nextX = roadBoundsAt(nextY).left +
        ((roadBoundsAt(nextY).right - roadBoundsAt(nextY).left) * divider) / 3;
      context.strokeStyle = "rgba(190, 216, 236, 0.55)";
      context.lineWidth = Math.max(1, 2.5 * (y / height + 0.4));
      context.beginPath();
      context.moveTo(currentX, y);
      context.lineTo(nextX, nextY);
      context.stroke();
    }
  }

  context.fillStyle = "#3e5265";
  for (let index = 0; index < 6; index += 1) {
    const y = ((index * 88 + roadOffset * 0.65) % (height + 88)) - 20;
    const left = roadBoundsAt(y).left - 28;
    const right = roadBoundsAt(y).right + 28;
    context.fillRect(left, y, 4, 23);
    context.fillRect(right - 4, y, 4, 23);
  }

  obstacles.forEach((obstacle) => drawObstacle(context, obstacle));
  drawPlayerCar(context, laneCenter(playerLane, 340), 340);
}

function drawObstacle(context, obstacle) {
  const scale = 0.5 + obstacle.y / raceCanvas.height;
  const centerX = laneCenter(obstacle.lane, obstacle.y);
  const width = 42 * scale;
  const height = 60 * scale;
  context.fillStyle = obstacle.type === "van" ? "#d28c55" : "#596b84";
  context.beginPath();
  context.roundRect(centerX - width / 2, obstacle.y - height / 2, width, height, 8 * scale);
  context.fill();
  context.fillStyle = "#9ce5f4";
  context.fillRect(centerX - width * 0.31, obstacle.y - height * 0.31, width * 0.62, height * 0.22);
  context.fillStyle = "#ff735f";
  context.fillRect(centerX - width * 0.35, obstacle.y + height * 0.28, width * 0.18, height * 0.08);
  context.fillRect(centerX + width * 0.17, obstacle.y + height * 0.28, width * 0.18, height * 0.08);
}

function drawPlayerCar(context, centerX, centerY) {
  context.save();
  context.shadowColor = "rgba(47, 190, 255, 0.45)";
  context.shadowBlur = 20;
  context.fillStyle = "#36b9e8";
  context.beginPath();
  context.roundRect(centerX - 28, centerY - 43, 56, 88, 14);
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = "#122435";
  context.beginPath();
  context.roundRect(centerX - 19, centerY - 24, 38, 27, 8);
  context.fill();
  context.fillStyle = "#a9f1ff";
  context.fillRect(centerX - 21, centerY + 27, 9, 5);
  context.fillRect(centerX + 12, centerY + 27, 9, 5);
  context.fillStyle = "#111923";
  context.fillRect(centerX - 32, centerY - 24, 5, 18);
  context.fillRect(centerX + 27, centerY - 24, 5, 18);
  context.restore();
}

function startRace() {
  raceActive = true;
  raceSpeed = 0;
  raceDistance = 0;
  roadOffset = 0;
  obstacleTimer = 0;
  obstacles = [];
  playerLane = 1;
  raceControls.gas = false;
  raceControls.brake = false;
  raceOverlay.hidden = true;
  raceStatus.textContent = "หลบรถด้านหน้า แล้วคุมความเร็วให้ดี";
  raceLastFrame = performance.now();
  window.cancelAnimationFrame(raceFrameId);
  raceFrameId = window.requestAnimationFrame(updateRace);
  updateRaceStats();
}

function stopRace(message) {
  if (!raceActive) return;
  raceActive = false;
  window.cancelAnimationFrame(raceFrameId);
  raceControls.gas = false;
  raceControls.brake = false;
  raceOverlay.hidden = false;
  raceOverlay.querySelector("strong").textContent = "พักเกมไว้ก่อน";
  raceOverlay.querySelector("span:not(.race-overlay-mark)").textContent = message;
  raceStartButton.textContent = "ออกตัวอีกครั้ง →";
  drawRace();
}

function updateRaceStats() {
  raceSpeedDisplay.innerHTML = `${Math.round(raceSpeed)} <i>km/h</i>`;
  raceDistanceDisplay.innerHTML = `${Math.floor(raceDistance)} <i>m</i>`;
}

function updateRace(now) {
  if (!raceActive) return;
  const elapsed = Math.min((now - raceLastFrame) / 1000, 0.05);
  raceLastFrame = now;
  if (raceControls.gas) raceSpeed = Math.min(210, raceSpeed + 100 * elapsed);
  else raceSpeed = Math.max(0, raceSpeed - 12 * elapsed);
  if (raceControls.brake) raceSpeed = Math.max(0, raceSpeed - 190 * elapsed);
  raceDistance += raceSpeed * elapsed * 0.055;
  roadOffset = (roadOffset + raceSpeed * elapsed * 1.55) % 600;
  obstacleTimer += elapsed * 1000;

  if (raceSpeed > 30 && obstacleTimer > Math.max(680, 1650 - raceSpeed * 3.8)) {
    const availableLanes = [0, 1, 2].filter((lane) => lane !== playerLane || Math.random() > 0.45);
    obstacles.push({
      lane: availableLanes[Math.floor(Math.random() * availableLanes.length)],
      y: 28,
      type: Math.random() > 0.65 ? "van" : "car"
    });
    obstacleTimer = 0;
  }

  const obstacleSpeed = 180 + raceSpeed * 1.1;
  obstacles.forEach((obstacle) => {
    obstacle.y += obstacleSpeed * elapsed;
    if (obstacle.lane === playerLane && obstacle.y > 300 && obstacle.y < 380) {
      endRace();
    }
  });
  obstacles = obstacles.filter((obstacle) => obstacle.y < 480);
  updateRaceStats();
  drawRace();

  if (raceActive) raceFrameId = window.requestAnimationFrame(updateRace);
}

function endRace() {
  if (!raceActive) return;
  raceActive = false;
  window.cancelAnimationFrame(raceFrameId);
  raceControls.gas = false;
  raceControls.brake = false;
  raceOverlay.hidden = false;
  raceOverlay.querySelector("strong").textContent = "ชนแล้ว! ลองอีกรอบไหม";
  raceOverlay.querySelector("span:not(.race-overlay-mark)").textContent =
    `คุณขับไปได้ ${Math.floor(raceDistance)} เมตร`;
  raceStartButton.textContent = "ลองอีกครั้ง →";
  raceStatus.textContent = "ค่อย ๆ เร่ง แล้วเปลี่ยนเลนให้ทัน";
  drawRace();
}

raceStartButton.addEventListener("click", startRace);
drawRace();

document.querySelectorAll("[data-drive]").forEach((button) => {
  const action = button.dataset.drive;
  if (action === "left" || action === "right") {
    button.addEventListener("click", () => {
      if (!raceActive) return;
      playerLane = Math.max(0, Math.min(2, playerLane + (action === "left" ? -1 : 1)));
      drawRace();
    });
    return;
  }

  const setControl = (isPressed) => {
    raceControls[action] = isPressed;
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (raceActive) {
      setControl(true);
      button.setPointerCapture(event.pointerId);
    }
  });
  button.addEventListener("pointerup", () => setControl(false));
  button.addEventListener("pointercancel", () => setControl(false));
  button.addEventListener("lostpointercapture", () => setControl(false));
});

document.addEventListener("keydown", (event) => {
  if (activeGame !== "racing" || !raceActive || isEditableTarget(event.target)) return;
  if (event.key === "ArrowUp") raceControls.gas = true;
  if (event.key === "ArrowDown") raceControls.brake = true;
  if (event.key === "ArrowLeft") {
    playerLane = Math.max(0, playerLane - 1);
    drawRace();
  }
  if (event.key === "ArrowRight") {
    playerLane = Math.min(2, playerLane + 1);
    drawRace();
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key === "ArrowUp") raceControls.gas = false;
  if (event.key === "ArrowDown") raceControls.brake = false;
});

window.addEventListener("blur", () => {
  raceControls.gas = false;
  raceControls.brake = false;
});

const clickerArena = document.querySelector("#clicker-arena");
const clickerTarget = document.querySelector("#clicker-target");
const clickerTimeDisplay = document.querySelector("#clicker-time");
const clickerScoreDisplay = document.querySelector("#clicker-score");
const clickerStatus = document.querySelector("#clicker-status");
const clickerStartButton = document.querySelector("#clicker-start");
let clickerActive = false;
let clickerTimer = 0;
let clickerTime = 10;
let clickerScore = 0;

function moveClickerTarget() {
  const targetRadius = clickerTarget.offsetWidth / 2;
  const maxX = Math.max(targetRadius, clickerArena.clientWidth - targetRadius);
  const maxY = Math.max(targetRadius, clickerArena.clientHeight - targetRadius);
  clickerTarget.style.left =
    `${targetRadius + Math.random() * (maxX - targetRadius)}px`;
  clickerTarget.style.top =
    `${targetRadius + Math.random() * (maxY - targetRadius)}px`;
}

function stopClicker(message) {
  window.clearInterval(clickerTimer);
  clickerActive = false;
  clickerTarget.disabled = true;
  clickerStartButton.disabled = false;
  clickerStartButton.textContent = "เล่นอีกรอบ →";
  clickerStatus.textContent = message;
}

function finishClicker() {
  stopClicker(`หมดเวลา! คุณแตะได้ ${clickerScore} ครั้ง`);
}

function startClicker() {
  window.clearInterval(clickerTimer);
  clickerTime = 10;
  clickerScore = 0;
  clickerActive = true;
  clickerTimeDisplay.textContent = String(clickerTime);
  clickerScoreDisplay.textContent = String(clickerScore);
  clickerStatus.textContent = "เริ่มแล้ว! แตะเป้าให้ไวที่สุด";
  clickerTarget.disabled = false;
  clickerStartButton.disabled = true;
  moveClickerTarget();
  clickerTimer = window.setInterval(() => {
    clickerTime -= 1;
    clickerTimeDisplay.textContent = String(clickerTime);
    if (clickerTime <= 0) finishClicker();
  }, 1000);
}

clickerStartButton.addEventListener("click", startClicker);
clickerTarget.addEventListener("click", () => {
  if (!clickerActive) return;
  clickerScore += 1;
  clickerScoreDisplay.textContent = String(clickerScore);
  moveClickerTarget();
});

document.addEventListener("keydown", (event) => {
  if (activeGame !== "clicker" || !clickerActive || isEditableTarget(event.target)) return;
  if (event.code !== "Space" || event.repeat) return;
  const focusedButton = event.target instanceof Element && event.target.closest("button");
  if (focusedButton) return;
  event.preventDefault();
  clickerTarget.click();
});
