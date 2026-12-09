const productGrid = document.querySelector("#product-grid");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const checkoutButton = document.querySelector("#checkout-button");
const checkoutMessage = document.querySelector("#checkout-message");
const cart = new Map();
let products = [];

function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

function renderProducts() {
  productGrid.replaceChildren();

  for (const product of products) {
    const card = document.createElement("article");
    card.className = "product-card";

    const art = document.createElement("div");
    art.className = "product-art";
    art.setAttribute("aria-hidden", "true");
    art.textContent = product.emoji;

    const info = document.createElement("div");
    info.className = "product-info";
    const name = document.createElement("h3");
    name.textContent = product.name;
    const bottom = document.createElement("div");
    bottom.className = "product-bottom";
    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);
    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.textContent = "Add to bag";
    addButton.addEventListener("click", () => {
      cart.set(product.id, (cart.get(product.id) || 0) + 1);
      checkoutMessage.textContent = "";
      renderCart();
    });

    bottom.append(price, addButton);
    info.append(name, bottom);
    card.append(art, info);
    productGrid.append(card);
  }
}

function renderCart() {
  cartItems.replaceChildren();
  let count = 0;
  let total = 0;

  for (const [productId, quantity] of cart) {
    const product = products.find((item) => item.id === productId);
    if (!product) continue;

    count += quantity;
    total += product.price * quantity;

    const row = document.createElement("div");
    row.className = "cart-row";
    const description = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const quantityText = document.createElement("p");
    quantityText.textContent = `Quantity: ${quantity}`;
    description.append(name, quantityText);
    const subtotal = document.createElement("span");
    subtotal.textContent = formatPrice(product.price * quantity);
    const removeButton = document.createElement("button");
    removeButton.className = "remove-button";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      cart.delete(productId);
      renderCart();
    });
    row.append(description, subtotal, removeButton);
    cartItems.append(row);
  }

  if (count === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = "Your bag is waiting for something lovely.";
    cartItems.append(emptyMessage);
  }

  cartCount.textContent = String(count);
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = count === 0;
}

checkoutButton.addEventListener("click", () => {
  checkoutMessage.textContent = "Demo checkout only — no payment will be taken.";
});

async function loadProducts() {
  const response = await fetch("/api/products");
  if (!response.ok) {
    throw new Error(`Catalog request failed with status ${response.status}`);
  }

  products = await response.json();
  renderProducts();
  renderCart();
}

loadProducts().catch((error) => {
  productGrid.textContent = "The catalog could not be loaded. Please refresh to try again.";
  console.error(error);
});
