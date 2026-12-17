/* app.js — shared helpers, header/footer chrome, hash router. */
const App = (function () {
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function money(n) { return "PKR " + Number(n || 0).toLocaleString(); }
  function stars(r) {
    const full = Math.round(Number(r) || 0);
    return '<span class="stars" aria-label="' + (Number(r) || 0) + ' out of 5 stars">' + "★".repeat(full) + "☆".repeat(5 - full) + "</span>";
  }
  /* Original SVG product art in brand colours (works offline, no external images). */
  function art(name, hue, w, h) {
    const initial = esc((name || "N").trim().charAt(0).toUpperCase());
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (w || 400) + '" height="' + (h || 400) + '" viewBox="0 0 400 400" role="img" aria-label="Illustration of ' + initial + ' product">' +
      '<rect width="400" height="400" fill="hsl(' + (hue || 140) + ',26%,90%)"/>' +
      '<circle cx="200" cy="165" r="95" fill="hsl(' + (hue || 140) + ',30%,78%)"/>' +
      '<rect x="150" y="120" width="100" height="160" rx="18" fill="hsl(' + (hue || 140) + ',32%,42%)"/>' +
      '<rect x="165" y="150" width="70" height="52" rx="8" fill="hsl(45,55%,88%)"/>' +
      '<text x="200" y="188" font-family="Georgia,serif" font-size="34" fill="hsl(' + (hue || 140) + ',32%,30%)" text-anchor="middle">' + initial + "</text>" +
      '<path d="M80 340 Q200 300 320 340 L320 400 L80 400 Z" fill="hsl(' + (hue || 140) + ',24%,70%)"/>' +
      '<ellipse cx="200" cy="300" rx="120" ry="14" fill="hsl(' + (hue || 140) + ',20%,60%)"/></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function toast(msg, kind) {
    const t = document.createElement("div");
    t.className = "toast " + (kind || "ok");
    t.textContent = msg;
    document.getElementById("toastRoot").appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }
  const modalRoot = document.getElementById("modalRoot");
  function closeModal() { modalRoot.innerHTML = ""; }
  function modal(html) {
    modalRoot.innerHTML = '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' + html + "</div></div>";
    modalRoot.querySelector(".modal-backdrop").addEventListener("click", (e) => { if (e.target.classList.contains("modal-backdrop")) closeModal(); });
  }
  function confirmBox(title, text, onYes) {
    modal("<h2>" + esc(title) + "</h2><p>" + esc(text) + "</p>" +
      '<div class="form-foot"><button class="btn" id="mClose">No, go back</button><button class="btn btn-danger" id="mOk">Yes, continue</button></div>');
    document.getElementById("mClose").onclick = closeModal;
    document.getElementById("mOk").onclick = () => { closeModal(); onYes(); };
  }

  /* ---------- chrome ---------- */
  const NAV = [["#/shop", "Shop"], ["#/quiz", "Skin Quiz"], ["#/about", "About"], ["#/ingredients", "Ingredients"], ["#/blog", "Blog"], ["#/contact", "Contact"]];
  function renderChrome() {
    const banner = NOOR.all("banners").find((b) => b.active);
    document.getElementById("announceBar").textContent = banner ? banner.text : "Pure Nature, Honest Skin";
    const s = NOOR.user();
    document.getElementById("publicNav").innerHTML = NAV.map((n) => '<a href="' + n[0] + '">' + n[1] + "</a>").join("") +
      (s && s.admin ? '<a href="#/admin">Admin</a>' : "");
    document.getElementById("sessionBox").innerHTML =
      '<a class="icon-btn" href="#/wishlist" aria-label="Wishlist">♡</a>' +
      '<a class="icon-btn" href="#/cart" aria-label="Cart">🛍<span class="badge" data-cart-badge hidden>0</span></a>' +
      (s ? '<a class="btn btn-sm" href="#/account">' + esc(s.name.split(" ")[0]) + "</a>"
         : '<a class="btn btn-sm" href="#/login">Login</a>');
    document.getElementById("mobileNav").innerHTML =
      "<nav>" + NAV.map((n) => '<a href="' + n[0] + '">' + n[1] + "</a>").join("") +
      '<a href="#/wishlist">Wishlist</a><a href="#/cart">Cart</a><a href="#/track">Track Order</a><a href="#/faqs">FAQs</a><a href="#/policies">Policies</a>' +
      (s ? '<a href="#/account">My Account</a>' + (s.admin ? '<a href="#/admin">Admin Panel</a>' : "") : '<a href="#/login">Login / Sign up</a>') +
      "</nav>";
    document.getElementById("siteFooter").innerHTML =
      '<div class="inner"><div><h3 style="font-family:var(--font-display);font-size:1.2rem">Noor Organics</h3>' +
      '<p class="muted">Pure Nature, Honest Skin. Small-batch organic skincare made in Pakistan with 100% natural ingredients. This is a demo store with sample data.</p></div>' +
      "<div><h3>Shop</h3><a href=\"#/shop\">All products</a><a href=\"#/quiz\">Skin quiz</a><a href=\"#/wishlist\">Wishlist</a><a href=\"#/cart\">Cart</a></div>" +
      "<div><h3>Help</h3><a href=\"#/track\">Track order</a><a href=\"#/faqs\">FAQs</a><a href=\"#/policies\">Policies</a><a href=\"#/contact\">Contact us</a></div>" +
      "<div><h3>Company</h3><a href=\"#/about\">About us</a><a href=\"#/ingredients\">Ingredients</a><a href=\"#/blog\">Blog</a><a href=\"#/admin\">Admin</a></div>" +
      '<p class="legal">© ' + new Date().getFullYear() + " Noor Organics (demo). Sample data only — no real orders are processed.</p></div>";
    NOOR.refreshBadge();
  }

  /* ---------- router ---------- */
  const main = document.getElementById("main");
  function route() {
    const h = location.hash || "#/home";
    renderChrome();
    document.getElementById("mobileNav").hidden = true;
    document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
    const parts = h.slice(2).split("/");
    window.scrollTo(0, 0);
    if (parts[0] === "shop") return Store.shop(main, parts[1] ? decodeURIComponent(parts[1]) : "");
    if (parts[0] === "product") return Store.product(main, parts[1]);
    if (parts[0] === "blog" && parts[1]) return Pages.article(main, parts[1]);
    if (parts[0] === "thankyou") return Store.thankyou(main, parts[1]);
    if (parts[0] === "admin") return Admin.route(main, parts.slice(1).join("/"));
    if (Store[parts[0]]) return Store[parts[0]](main);
    if (Pages[parts[0]]) return Pages[parts[0]](main);
    return Store.home(main);
  }

  document.getElementById("menuBtn").addEventListener("click", () => {
    const d = document.getElementById("mobileNav");
    const open = d.hidden;
    d.hidden = !open;
    document.getElementById("menuBtn").setAttribute("aria-expanded", String(open));
  });
  document.getElementById("mobileNav").addEventListener("click", (e) => {
    if (e.target.tagName === "A" || e.target.id === "mobileNav") document.getElementById("mobileNav").hidden = true;
  });
  document.getElementById("headSearch").addEventListener("submit", (e) => {
    e.preventDefault();
    location.hash = "#/shop/" + encodeURIComponent(document.getElementById("headQ").value.trim());
  });
  window.addEventListener("hashchange", route);

  return { esc: esc, money: money, stars: stars, art: art, toast: toast, modal: modal, closeModal: closeModal, confirmBox: confirmBox, route: route };
})();