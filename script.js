const menuItems = [
  {
    name: "Karisik Tost",
    category: "Tost",
    price: 105,
    time: "10 dk",
    portion: "1 adet",
    description: "Sucuk, kasar, domates ve ozel sos ile bol malzemeli tost.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Kasarli Tost",
    category: "Tost",
    price: 75,
    time: "8 dk",
    portion: "1 adet",
    description: "Bol kasar peyniriyle citir ekmek arasinda klasik lezzet.",
    image: "https://images.unsplash.com/photo-1528736235302-52922df5c122?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Izgara Kofte",
    category: "Ana Yemek",
    price: 185,
    time: "18 dk",
    portion: "1 porsiyon",
    description: "Pilav, salata, kozlenmis biber ve domates ile servis edilir.",
    image: "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Tavuk Sis",
    category: "Ana Yemek",
    price: 165,
    time: "16 dk",
    portion: "1 porsiyon",
    description: "Marine tavuk sis, patates kizartmasi ve mevsim salata ile.",
    image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Mercimek Corbasi",
    category: "Corba",
    price: 70,
    time: "6 dk",
    portion: "1 kase",
    description: "Limon, pul biber ve kizardilmis ekmek ile sicak servis.",
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Ayran",
    category: "Icecek",
    price: 30,
    time: "Hemen",
    portion: "300 ml",
    description: "Soguk ve kopuklu geleneksel ayran.",
    image: "assets/ayran.png"
  }
];

const cartKey = "tostLezzetCart";
const categories = ["Tumu", ...new Set(menuItems.map((item) => item.category))];

function formatPrice(price) {
  return `${price} TL`;
}

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(cartKey)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(cartKey, JSON.stringify(cart));
  updateCartBadge();
}

function getCartTotal(cart = readCart()) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartBadge() {
  const badge = document.querySelector("[data-cart-count]");
  if (!badge) return;

  const count = readCart().reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = count;
}

function findItem(name) {
  return menuItems.find((item) => item.name === name);
}

function addToCart(item) {
  const cart = readCart();
  const existingItem = cart.find((cartItem) => cartItem.name === item.name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      name: item.name,
      category: item.category,
      price: item.price,
      quantity: 1
    });
  }

  saveCart(cart);
}

function changeQuantity(name, amount) {
  const cart = readCart()
    .map((item) => item.name === name ? { ...item, quantity: item.quantity + amount } : item)
    .filter((item) => item.quantity > 0);

  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function renderOrderSummary(target, options = {}) {
  if (!target) return;

  const cart = readCart();

  if (cart.length === 0) {
    target.innerHTML = `
      <p class="empty-cart">Sepet bos. Once menuden urun secmelisin.</p>
      <a class="button primary" href="index.html#menu">Menuye don</a>
    `;
    return;
  }

  const lines = cart.map((item) => `
    <div class="cart-line">
      <div>
        <strong>${item.name}</strong>
        <span>${item.quantity} adet x ${formatPrice(item.price)}</span>
      </div>
      <strong>${formatPrice(item.price * item.quantity)}</strong>
      ${options.editable ? `
        <div class="quantity-actions" aria-label="${item.name} adet duzenle">
          <button type="button" data-qty-minus="${item.name}">-</button>
          <button type="button" data-qty-plus="${item.name}">+</button>
        </div>
      ` : ""}
    </div>
  `).join("");

  target.innerHTML = `
    ${lines}
    <div class="cart-total">
      <span>Toplam</span>
      <span>${formatPrice(getCartTotal(cart))}</span>
    </div>
    ${options.actions ? `
      <div class="cart-actions">
        <a class="button ghost-dark" href="index.html#menu">Menuye don</a>
        <a class="button primary" href="odeme.html">Odemeye gec</a>
      </div>
    ` : ""}
  `;
}

function initMenuPage() {
  const filters = document.querySelector("#filters");
  const menuGrid = document.querySelector("#menuGrid");
  const toastStrip = document.querySelector("#toastStrip");

  if (!filters || !menuGrid || !toastStrip) return;

  function renderFilters() {
    filters.innerHTML = categories.map((category, index) => `
      <button class="filter-button ${index === 0 ? "is-active" : ""}" type="button" data-category="${category}">
        ${category}
      </button>
    `).join("");
  }

  function renderMenu(activeCategory = "Tumu") {
    const visibleItems = activeCategory === "Tumu"
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

    menuGrid.innerHTML = visibleItems.map((item) => `
      <article class="menu-card" aria-label="${item.name}">
        <img src="${item.image}" alt="${item.name}">
        <div class="menu-card-body">
          <div class="card-top">
            <h3>${item.name}</h3>
            <span class="price-pill">${formatPrice(item.price)}</span>
          </div>
          <p>${item.description}</p>
          <div class="meta-row">
            <span>${item.category}</span>
            <span>${item.time}</span>
            <span>${item.portion}</span>
          </div>
          <button class="add-button" type="button" data-add="${item.name}">Sepete ekle</button>
        </div>
      </article>
    `).join("");
  }

  function renderToastOptions() {
    const toastItems = menuItems.filter((item) => item.category === "Tost");
    toastStrip.innerHTML = toastItems.map((item) => `
      <article class="toast-card">
        <span class="panel-kicker">${item.time}</span>
        <h3>${item.name}</h3>
        <p class="muted">${item.description}</p>
        <strong>${formatPrice(item.price)}</strong>
        <button class="add-button" type="button" data-add="${item.name}">Sepete ekle</button>
      </article>
    `).join("");
  }

  document.addEventListener("click", (event) => {
    const filterButton = event.target.closest("[data-category]");
    const addButton = event.target.closest("[data-add]");

    if (filterButton) {
      document.querySelectorAll(".filter-button").forEach((button) => button.classList.remove("is-active"));
      filterButton.classList.add("is-active");
      renderMenu(filterButton.dataset.category);
    }

    if (addButton) {
      const item = findItem(addButton.dataset.add);
      if (item) {
        addToCart(item);
      }
    }
  });

  renderFilters();
  renderMenu();
  renderToastOptions();
}

function initCartPage() {
  const cartDetail = document.querySelector("#cartDetail");
  if (!cartDetail) return;

  renderOrderSummary(cartDetail, { editable: true, actions: true });

  document.addEventListener("click", (event) => {
    const minus = event.target.closest("[data-qty-minus]");
    const plus = event.target.closest("[data-qty-plus]");
    const clear = event.target.closest("[data-clear-cart]");

    if (minus) changeQuantity(minus.dataset.qtyMinus, -1);
    if (plus) changeQuantity(plus.dataset.qtyPlus, 1);
    if (clear) clearCart();

    if (minus || plus || clear) {
      renderOrderSummary(cartDetail, { editable: true, actions: true });
    }
  });
}

function initCheckoutPage() {
  const checkoutSummary = document.querySelector("#checkoutSummary");
  const form = document.querySelector("#checkoutForm");
  const result = document.querySelector("#orderResult");
  const paymentFields = document.querySelector("#cardFields");

  if (!checkoutSummary || !form || !result || !paymentFields) return;

  renderOrderSummary(checkoutSummary);

  function syncPaymentFields() {
    const selectedPayment = form.querySelector('input[name="payment"]:checked');
    paymentFields.hidden = !selectedPayment || selectedPayment.value !== "Kart";
  }

  function normalizeDigits(value) {
    return value.replace(/\D/g, "");
  }

  function showCheckoutErrors(errors) {
    if (errors.length === 0) {
      result.classList.remove("is-error");
      result.textContent = "";
      return;
    }

    result.classList.add("is-error");
    result.innerHTML = `
      <strong>Lutfen bilgileri kontrol et.</strong>
      ${errors.map((error) => `<span>${error}</span>`).join("")}
    `;
  }

  function validateCheckout(formData) {
    const errors = [];
    const customerName = String(formData.get("customerName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const address = String(formData.get("address") || "").trim();
    const payment = formData.get("payment");
    const namePattern = /^[A-Za-zCĞİÖŞÜÇcğıöşüç\s]{2,}$/;
    const phoneDigits = normalizeDigits(phone);

    if (!customerName) {
      errors.push("Ad soyad alani bos birakilamaz.");
    } else if (!namePattern.test(customerName)) {
      errors.push("Ad soyad sadece harf ve bosluk icermeli.");
    }

    if (!phone) {
      errors.push("Telefon alani bos birakilamaz.");
    } else if (/[A-Za-zCĞİÖŞÜÇcğıöşüç]/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 11) {
      errors.push("Telefon sadece rakamlardan olusmali ve 10-11 haneli olmali.");
    }

    if (!address) {
      errors.push("Teslimat adresi bos birakilamaz.");
    } else if (address.length < 10) {
      errors.push("Teslimat adresi en az 10 karakter olmali.");
    }

    if (!payment) {
      errors.push("Odeme tipi secmelisin.");
    }

    if (payment === "Kart") {
      const cardNumber = normalizeDigits(String(formData.get("cardNumber") || ""));
      const cardExpiry = String(formData.get("cardExpiry") || "").trim();
      const cardCvv = normalizeDigits(String(formData.get("cardCvv") || ""));

      if (cardNumber.length !== 16) {
        errors.push("Kart numarasi 16 haneli rakam olmali.");
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        errors.push("Son kullanma tarihi AA/YY formatinda olmali.");
      }

      if (cardCvv.length !== 3) {
        errors.push("CVV 3 haneli rakam olmali.");
      }
    }

    return { errors, customerName, address, payment };
  }

  form.addEventListener("change", (event) => {
    if (event.target.name === "payment") {
      syncPaymentFields();
      showCheckoutErrors([]);
    }
  });

  form.addEventListener("input", () => {
    if (result.classList.contains("is-error")) {
      showCheckoutErrors([]);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (readCart().length === 0) {
      result.textContent = "Siparis olusturmak icin once sepete urun eklemelisin.";
      return;
    }

    const formData = new FormData(form);
    const validation = validateCheckout(formData);

    if (validation.errors.length > 0) {
      showCheckoutErrors(validation.errors);
      return;
    }

    result.classList.remove("is-error");
    result.innerHTML = `
      <strong>Siparis alindi.</strong>
      <span>${validation.customerName}, siparisin ${validation.payment} odeme ile hazirlaniyor.</span>
      <span>Teslimat adresi: ${validation.address}</span>
    `;

    clearCart();
    renderOrderSummary(checkoutSummary);
    form.reset();
    syncPaymentFields();
  });

  syncPaymentFields();
}

updateCartBadge();
initMenuPage();
initCartPage();
initCheckoutPage();
