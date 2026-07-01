const CART_KEY = "roampuckCart";

const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = document.querySelector("[data-nav-links]");

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function updateCartCount() {
  const count = readCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(count);
  });
}

function addItem(button) {
  const item = {
    sku: button.dataset.sku,
    name: button.dataset.name,
    price: Number(button.dataset.price || 0),
    monthly: Number(button.dataset.monthly || 0),
    image: button.dataset.image,
    quantity: 1
  };

  const cart = readCart();
  const existing = cart.find((entry) => entry.sku === item.sku);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push(item);
  }

  writeCart(cart);
  button.textContent = "Added";
  window.setTimeout(() => {
    button.textContent = "Add to Cart";
  }, 1100);
}

function renderCart() {
  const container = document.querySelector("[data-cart-items]");
  const empty = document.querySelector("[data-empty-cart]");
  const subtotalNode = document.querySelector("[data-cart-subtotal]");
  const monthlyNode = document.querySelector("[data-cart-monthly]");

  if (!container || !empty || !subtotalNode || !monthlyNode) return;

  const cart = readCart();
  container.innerHTML = "";
  empty.hidden = cart.length > 0;

  let subtotal = 0;
  let monthly = 0;

  cart.forEach((item) => {
    subtotal += item.price * item.quantity;
    monthly += item.monthly * item.quantity;

    const row = document.createElement("article");
    row.className = "cart-row";
    row.innerHTML = `
      <img src="${item.image}" alt="">
      <div>
        <h3>${item.name}</h3>
        <p>${money(item.price)} hardware${item.monthly ? ` + ${money(item.monthly)}/mo LTE service` : ""}</p>
      </div>
      <div class="cart-controls" aria-label="${item.name} quantity controls">
        <button class="qty-button" type="button" data-cart-dec="${item.sku}" aria-label="Decrease ${item.name} quantity">-</button>
        <strong>${item.quantity}</strong>
        <button class="qty-button" type="button" data-cart-inc="${item.sku}" aria-label="Increase ${item.name} quantity">+</button>
        <button class="remove-button" type="button" data-cart-remove="${item.sku}">Remove</button>
      </div>
    `;
    container.append(row);
  });

  subtotalNode.textContent = money(subtotal);
  monthlyNode.textContent = `${money(monthly)}/mo`;
}

function updateQuantity(sku, delta) {
  const cart = readCart();
  const item = cart.find((entry) => entry.sku === sku);
  if (!item) return;

  item.quantity += delta;
  const nextCart = cart.filter((entry) => entry.quantity > 0);
  writeCart(nextCart);
  renderCart();
}

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    }
  });
}

document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => addItem(button));
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const inc = target.dataset.cartInc;
  const dec = target.dataset.cartDec;
  const remove = target.dataset.cartRemove;

  if (inc) updateQuantity(inc, 1);
  if (dec) updateQuantity(dec, -1);
  if (remove) {
    const nextCart = readCart().filter((item) => item.sku !== remove);
    writeCart(nextCart);
    renderCart();
  }
});

const checkoutForm = document.querySelector("[data-checkout-form]");
if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = document.querySelector("[data-checkout-note]");
    if (note) {
      note.textContent = "Preorder request captured locally for this prototype.";
    }
  });
}

updateCartCount();
renderCart();
