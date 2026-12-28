"use strict";
/* Fur & Glow — independent concept demo. Demo shop + demo form only:
   nothing is sold, sent or stored. */

const PRODUCTS = [
  { id: "bone-biscuits", name: "Classic Bone Biscuits", category: "cookies", price: 6.50, img: "assets/product-1.webp",
    alt: "AI-generated concept image of bone-shaped dog biscuits in a glass jar",
    desc: "Demo example: crunchy bone-shaped biscuits, the kind of bake the pantry is known for. Sold by the jar or bag in this concept." },
  { id: "oat-rounds", name: "Oat & Herb Cake Rounds", category: "cakes", price: 8.00, img: "assets/product-2.webp",
    alt: "AI-generated concept image of round oat dog cakes in a glass jar",
    desc: "Demo example: soft-baked oat rounds with garden herbs — a gentler bite for senior dogs and careful chewers." },
  { id: "treat-bag", name: "Pantry Treat Bag", category: "gifts", price: 9.50, img: "assets/product-3.webp",
    alt: "AI-generated concept image of a kraft paper bag of dog treats tied with twine",
    desc: "Demo example: a kraft gift bag of mixed pantry bakes, tied with twine — ready to take home after a groom." },
  { id: "golden-stack", name: "Golden Stack Biscuits", category: "cookies", price: 7.25, img: "assets/product-4.webp",
    alt: "AI-generated concept image of stacked round golden dog biscuits in a jar",
    desc: "Demo example: golden, stamped biscuits stacked high in the pantry jar. The cookie-finish favourite, in concept form." },
  { id: "heart-bakes", name: "Heart-Shaped Bakes", category: "cakes", price: 8.75, img: "assets/product-5.webp",
    alt: "AI-generated concept image of heart-shaped dog bakes beside a treat bag",
    desc: "Demo example: heart-shaped bakes for birthdays, gotcha days and very good dogs. Celebration cakes could be ordered ahead." },
  { id: "take-home-bag", name: "Take-Home Gift Bag", category: "gifts", price: 12.00, img: "assets/product-6.webp",
    alt: "AI-generated concept image of kraft gift bags of dog treats on a teal counter",
    desc: "Demo example: a larger gift bag of pantry treats for dog-loving friends — or for the dog who just had the full groom." },
];

const money = (n) => "£" + n.toFixed(2);
const cart = new Map();       // id -> qty
const wishlist = new Set();   // ids
let activeFilter = "all";
let modalProduct = null;

const $ = (s) => document.querySelector(s);
const grid = $("#productGrid");

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.hidden = true; }, 2600);
}

function renderProducts() {
  const q = $("#shopSearch").value.trim().toLowerCase();
  const items = PRODUCTS.filter((p) =>
    (activeFilter === "all" || p.category === activeFilter) &&
    (p.name + " " + p.desc).toLowerCase().includes(q));
  grid.innerHTML = items.map((p) => `
    <article class="product">
      <img src="${p.img}" alt="${p.alt}">
      <div class="product-body">
        <span class="demo-tag">Demo product</span>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-foot">
          <span class="price">${money(p.price)} <small>DEMO</small></span>
          <span class="product-actions">
            <button class="mini-btn wish ${wishlist.has(p.id) ? "wished" : ""}" data-wish="${p.id}" aria-label="Toggle ${p.name} on wishlist" aria-pressed="${wishlist.has(p.id)}">${wishlist.has(p.id) ? "♥" : "♡"}</button>
            <button class="mini-btn" data-view="${p.id}">Details</button>
            <button class="mini-btn add" data-add="${p.id}">Add</button>
          </span>
        </div>
      </div>
    </article>`).join("");
  $("#shopEmpty").hidden = items.length > 0;
}

function updateBadges() {
  const count = [...cart.values()].reduce((a, b) => a + b, 0);
  const cc = $("#cartCount"), wc = $("#wishlistCount");
  cc.textContent = count; cc.hidden = count === 0;
  wc.textContent = wishlist.size; wc.hidden = wishlist.size === 0;
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  updateBadges(); renderCart();
  const p = PRODUCTS.find((x) => x.id === id);
  toast(p.name + " added to your demo basket");
}

function toggleWish(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (wishlist.has(id)) { wishlist.delete(id); toast(p.name + " removed from wishlist"); }
  else { wishlist.add(id); toast(p.name + " saved to wishlist"); }
  updateBadges(); renderProducts();
}

function renderCart() {
  const wrap = $("#cartItems");
  const entries = [...cart.entries()];
  $("#cartEmpty").hidden = entries.length > 0;
  $("#cartFoot").hidden = entries.length === 0;
  let total = 0;
  wrap.innerHTML = entries.map(([id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    total += p.price * qty;
    return `<div class="cart-item">
      <img src="${p.img}" alt="">
      <div><h4>${p.name}</h4><span class="fineprint">${money(p.price)} demo each</span>
        <div class="qty">
          <button data-dec="${id}" aria-label="Decrease quantity of ${p.name}">−</button>
          <span aria-label="Quantity">${qty}</span>
          <button data-inc="${id}" aria-label="Increase quantity of ${p.name}">+</button>
        </div></div>
      <strong>${money(p.price * qty)}</strong>
    </div>`;
  }).join("");
  $("#cartTotal").textContent = money(total);
}

function openOverlay(id) { $(id).hidden = false; document.body.style.overflow = "hidden"; }
function closeOverlays() {
  $("#productModal").hidden = true;
  $("#cartOverlay").hidden = true;
  document.body.style.overflow = "";
}

function openProduct(id) {
  modalProduct = PRODUCTS.find((p) => p.id === id);
  $("#modalImg").src = modalProduct.img;
  $("#modalImg").alt = modalProduct.alt;
  $("#modalTitle").textContent = modalProduct.name;
  $("#modalDesc").textContent = modalProduct.desc;
  $("#modalPrice").innerHTML = money(modalProduct.price) + ' <small class="fineprint">DEMO PRICE</small>';
  openOverlay("#productModal");
}

/* Shop events (delegated) */
grid.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  const wish = e.target.closest("[data-wish]");
  const view = e.target.closest("[data-view]");
  if (add) addToCart(add.dataset.add);
  else if (wish) toggleWish(wish.dataset.wish);
  else if (view) openProduct(view.dataset.view);
});
$("#shopSearch").addEventListener("input", renderProducts);
document.querySelectorAll(".filter-btn").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((x) => x.classList.remove("is-active"));
    b.classList.add("is-active");
    activeFilter = b.dataset.filter;
    renderProducts();
  }));

$("#modalAdd").addEventListener("click", () => { if (modalProduct) { addToCart(modalProduct.id); closeOverlays(); openOverlay("#cartOverlay"); } });
$("#modalWish").addEventListener("click", () => { if (modalProduct) toggleWish(modalProduct.id); });
$("#cartBtn").addEventListener("click", () => { renderCart(); openOverlay("#cartOverlay"); });
$("#wishlistBtn").addEventListener("click", () => {
  if (!wishlist.size) { toast("Your wishlist is empty — tap a heart in the pantry"); return; }
  const names = [...wishlist].map((id) => PRODUCTS.find((p) => p.id === id).name).join(", ");
  toast("Wishlist: " + names);
});
$("#cartItems").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (inc) cart.set(inc.dataset.inc, cart.get(inc.dataset.inc) + 1);
  if (dec) {
    const q = cart.get(dec.dataset.dec) - 1;
    if (q <= 0) cart.delete(dec.dataset.dec); else cart.set(dec.dataset.dec, q);
  }
  if (inc || dec) { updateBadges(); renderCart(); }
});
$("#checkoutBtn").addEventListener("click", () => {
  $("#checkoutMsg").textContent = "This is a concept demo — no order was placed and no payment was taken. In a live shop, secure checkout would happen here.";
});
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeOverlays));
document.querySelectorAll(".overlay").forEach((o) =>
  o.addEventListener("click", (e) => { if (e.target === o) closeOverlays(); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeOverlays(); });

/* Mobile nav */
const navToggle = $("#navToggle"), mainNav = $("#mainNav");
navToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
mainNav.addEventListener("click", (e) => {
  if (e.target.tagName === "A") { mainNav.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }
});

/* FAQ accordion */
document.querySelectorAll(".faq-q").forEach((btn) =>
  btn.addEventListener("click", () => {
    const panel = btn.nextElementSibling;
    const open = btn.getAttribute("aria-expanded") === "true";
    document.querySelectorAll(".faq-q").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
      b.nextElementSibling.hidden = true;
      b.querySelector("span").textContent = "+";
    });
    if (!open) {
      btn.setAttribute("aria-expanded", "true");
      panel.hidden = false;
      btn.querySelector("span").textContent = "−";
    }
  }));

/* Demo enquiry form */
$("#enquiryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const err = $("#formError"), ok = $("#formSuccess");
  err.hidden = true; ok.hidden = true;
  const problems = [];
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const dog = form.dog.value.trim();
  const service = form.service.value;
  const mark = (field, bad) => field.classList.toggle("invalid", bad);
  mark(form.name, !name); if (!name) problems.push("your name");
  const emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  mark(form.email, emailBad); if (emailBad) problems.push("a valid email address");
  mark(form.dog, !dog); if (!dog) problems.push("your dog's name and breed");
  mark(form.service, !service); if (!service) problems.push("a grooming option");
  if (problems.length) {
    err.textContent = "Please add " + problems.join(", ") + " so the salon could quote properly.";
    err.hidden = false;
    return;
  }
  ok.textContent = "Thank you, " + name.split(" ")[0] + " — this demo enquiry for " + dog +
    " validated successfully. Nothing was sent or stored; message @furandglow on Instagram to reach the real salon.";
  ok.hidden = false;
  form.reset();
});

renderProducts();
updateBadges();
