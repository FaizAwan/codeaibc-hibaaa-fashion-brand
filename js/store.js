/* store.js — storefront: home, shop, product detail, cart, checkout, wishlist, quiz, track. */
const Store = (function () {
  const { esc, money, stars, art, toast, modal, closeModal, confirmBox } = App;

  function pcard(p) {
    const wished = NOOR.wish().indexOf(String(p.id)) !== -1;
    const disc = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    return '<article class="pcard">' +
      (disc ? '<span class="disc-badge">-' + disc + "%</span>" : "") +
      '<button class="wish-btn" data-wish="' + p.id + '" aria-pressed="' + wished + '" aria-label="Toggle wishlist for ' + esc(p.name) + '">' + (wished ? "♥" : "♡") + "</button>" +
      '<a class="art" href="#/product/' + p.id + '" aria-label="' + esc(p.name) + '"><img src="' + art(p.name, p.hue) + '" alt="' + esc(p.name) + '" width="400" height="400" loading="lazy"></a>' +
      '<div class="body"><span class="cat">' + esc(NOOR.labelOf("categories", p.cat)) + "</span>" +
      '<a class="name" href="#/product/' + p.id + '">' + esc(p.name) + "</a>" + stars(p.rating) +
      '<div class="price">' + money(p.price) + (p.oldPrice ? '<span class="old">' + money(p.oldPrice) + "</span>" : "") + "</div>" +
      '<div class="row"><button class="btn btn-primary btn-sm" data-add="' + p.id + '">Add to cart</button>' +
      '<a class="btn btn-sm" href="#/product/' + p.id + '">View</a></div></div></article>';
  }
  function wireCards(root) {
    root.querySelectorAll("[data-add]").forEach((b) => b.onclick = () => {
      const p = NOOR.get("products", b.dataset.add);
      if (!p || p.stock < 1) { toast("Sorry, this item is out of stock.", "err"); return; }
      const c = NOOR.cart(); const line = c.find((l) => l.id === p.id);
      if (line) line.qty++; else c.push({ id: p.id, name: p.name, price: Number(p.price), qty: 1 });
      NOOR.setCart(c); toast(p.name + " added to cart.");
    });
    root.querySelectorAll("[data-wish]").forEach((b) => b.onclick = () => {
      const w = NOOR.wish(); const idv = b.dataset.wish;
      const i = w.indexOf(idv);
      if (i === -1) { w.push(idv); toast("Added to wishlist."); } else { w.splice(i, 1); toast("Removed from wishlist."); }
      NOOR.setWish(w); App.route();
    });
  }

  /* ---------- HOME ---------- */
  function home(main) {
    const products = NOOR.all("products");
    const best = products.slice().sort((a, b) => Number(b.sold) - Number(a.sold)).slice(0, 4);
    const cats = NOOR.all("categories");
    const concerns = [["acne", "Acne & breakouts"], ["dryness", "Dryness"], ["dullness", "Dullness"], ["pigmentation", "Pigmentation"], ["sensitive", "Sensitive skin"]];
    const revs = NOOR.all("reviews").filter((r) => r.status === "Approved").slice(0, 3);
    main.innerHTML =
      '<section class="hero"><div><h1>Pure Nature, Honest Skin</h1>' +
      "<p>Small-batch organic skincare made in Pakistan — cold-pressed oils, steam-distilled waters and heritage recipes like ubtan, with nothing hidden on the label.</p>" +
      '<div class="cta"><a class="btn btn-primary" href="#/shop">Shop Now</a><a class="btn" href="#/quiz">Take the Skin Quiz</a></div></div>' +
      '<div class="hero-art"><img src="' + art("Noor", 140, 600, 450) + '" alt="Noor Organics botanical illustration" width="600" height="450"></div></section>' +

      '<section class="section alt"><div class="inner"><h2 class="center">Shop by category</h2><div class="cat-tiles">' +
      cats.map((c) => '<a class="cat-tile" href="#/shop/' + encodeURIComponent(c.name) + '"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" fill="hsl(' + (120 + c.id * 25) + ',28%,80%)"/><text x="28" y="35" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="hsl(' + (120 + c.id * 25) + ',30%,32%)">' + esc(c.name.charAt(0)) + "</text></svg>" + esc(c.name) + "</a>").join("") +
      "</div></div></section>" +

      '<section class="section"><div class="inner"><div class="page-head"><h2>Bestsellers</h2><a class="btn btn-sm" href="#/shop">Shop all</a></div>' +
      '<div class="grid" id="bestGrid">' + best.map(pcard).join("") + "</div></div></section>" +

      '<section class="section alt"><div class="inner"><h2 class="center">Shop by skin concern</h2><p class="center muted">Tell us what bothers you — we will point you to the right herbs.</p>' +
      '<div class="cat-tiles">' + concerns.map((c) => '<a class="cat-tile" href="#/shop/' + encodeURIComponent(c[0]) + '">' + esc(c[1]) + "</a>").join("") + "</div></div></section>" +

      '<section class="section"><div class="inner grid-2">' +
      [["100% natural ingredients", "Every ingredient is plant-derived and listed in full — no hidden fragrance or parabens."],
       ["Cruelty free", "Never tested on animals, and no ingredient of ours is either."],
       ["Dermatologist tested", "Every formula is patch-tested and reviewed before it reaches you."],
       ["Made in Pakistan", "Blended and packed in small batches by our team in Lahore."]].map((f) =>
        '<div class="card"><h3>' + f[0] + "</h3><p class=\"muted\">" + f[1] + "</p></div>").join("") +
      "</div></div></section>" +

      '<section class="section alt"><div class="inner"><h2 class="center">Ingredient spotlight: Multani Mitti</h2>' +
      '<p class="center" style="max-width:60ch;margin:0 auto">Fuller\u2019s earth has cleaned and cooled skin across South Asia for generations. Ours is sun-dried and finely sifted, nothing added.</p>' +
      '<p class="center"><a class="btn" href="#/ingredients">Explore all ingredients</a></p></div></section>' +

      '<section class="section"><div class="inner"><h2 class="center">What customers say</h2><div class="grid-3">' +
      revs.map((r) => '<div class="card"><div>' + stars(r.rating) + "</div><p>\u201C" + esc(r.text) + "\u201D</p><p class=\"muted\">— " + esc(r.name) + " (sample review)</p></div>").join("") +
      "</div></div></section>" +

      '<section class="section alt"><div class="inner"><h2 class="center">From the community</h2><div class="gallery-strip">' +
      [140, 160, 180, 200, 220, 240, 300, 320].map((h) => '<div class="g"><img src="' + art("Noor", h, 200, 200) + '" alt="Community photo placeholder" width="200" height="200" loading="lazy"></div>').join("") +
      "</div></div></section>" +

      '<section class="section"><div class="inner" style="max-width:560px"><div class="card center"><h2>Join the Noor letter</h2>' +
      '<p class="muted">Skin tips and new launches, once a month. No spam.</p>' +
      '<form id="nlForm"><div class="field"><label for="nlEmail">Email</label><input id="nlEmail" type="email" required><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit">Subscribe</button></form></div></div></section>';
    wireCards(main);
    document.getElementById("nlForm").onsubmit = (e) => {
      e.preventDefault();
      const em = document.getElementById("nlEmail").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast("Please enter a valid email.", "err"); return; }
      NOOR.create("subscribers", { email: em, date: new Date().toISOString().slice(0, 10) });
      toast("Thank you for subscribing!");
      e.target.reset();
    };
  }

  /* ---------- SHOP ---------- */
  function shop(main, presetQuery) {
    const cats = NOOR.all("categories");
    const concerns = ["acne", "dryness", "dullness", "pigmentation", "sensitive", "oily", "hairfall"];
    const st = { q: presetQuery || "", cat: "", concern: "", max: "", sort: "pop", page: 1 };
    main.innerHTML = '<section class="section"><div class="inner"><div class="page-head"><div><h1>Shop all products</h1>' +
      "<p>Filter by category, concern and price. Every formula is fully listed.</p></div></div>" +
      '<div class="toolbar">' +
      '<input id="sq" type="search" placeholder="Search…" aria-label="Search products" value="' + esc(st.q) + '">' +
      '<select id="scat" aria-label="Category"><option value="">All categories</option>' + cats.map((c) => "<option>" + esc(c.name) + "</option>").join("") + "</select>" +
      '<select id="scon" aria-label="Skin concern"><option value="">All concerns</option>' + concerns.map((c) => "<option>" + c + "</option>").join("") + "</select>" +
      '<select id="smax" aria-label="Price range"><option value="">Any price</option><option value="750">Under PKR 750</option><option value="1200">Under PKR 1,200</option><option value="1800">Under PKR 1,800</option></select>' +
      '<select id="ssort" aria-label="Sort"><option value="pop">Most popular</option><option value="plo">Price: low to high</option><option value="phi">Price: high to low</option><option value="new">Newest</option><option value="rate">Top rated</option></select>' +
      "</div><div id=" + '"sOut"></div></div></section>';

    function draw() {
      let rows = NOOR.all("products").filter((p) => {
        if (st.q && (p.name + " " + p.short + " " + p.concerns).toLowerCase().indexOf(st.q.toLowerCase()) === -1) return false;
        if (st.cat && NOOR.labelOf("categories", p.cat) !== st.cat) return false;
        if (st.concern && String(p.concerns).indexOf(st.concern) === -1) return false;
        if (st.max && Number(p.price) > Number(st.max)) return false;
        return true;
      });
      if (st.sort === "plo") rows.sort((a, b) => a.price - b.price);
      if (st.sort === "phi") rows.sort((a, b) => b.price - a.price);
      if (st.sort === "pop") rows.sort((a, b) => Number(b.sold) - Number(a.sold));
      if (st.sort === "rate") rows.sort((a, b) => Number(b.rating) - Number(a.rating));
      if (st.sort === "new") rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      const per = 8, pages = Math.max(1, Math.ceil(rows.length / per));
      st.page = Math.min(st.page, pages);
      const slice = rows.slice((st.page - 1) * per, st.page * per);
      const out = document.getElementById("sOut");
      out.innerHTML = slice.length
        ? '<div class="grid">' + slice.map(pcard).join("") + "</div>" +
          (pages > 1 ? '<div class="pager">' + Array.from({ length: pages }, (_, i) =>
            '<button class="btn btn-sm pg' + '" data-pg="' + (i + 1) + '" ' + (st.page === i + 1 ? 'aria-current="page"' : "") + ">" + (i + 1) + "</button>").join("") + "</div>" : "")
        : '<div class="card empty"><span class="big">🌱</span><p><strong>No products match those filters.</strong></p><p>Try clearing the search or widening the price range.</p></div>';
      wireCards(out);
      out.querySelectorAll("[data-pg]").forEach((b) => b.onclick = () => { st.page = Number(b.dataset.pg); draw(); window.scrollTo(0, 0); });
    }
    document.getElementById("sq").addEventListener("input", (e) => { st.q = e.target.value; st.page = 1; draw(); });
    ["scat", "scon", "smax", "ssort"].forEach((id) => document.getElementById(id).addEventListener("change", (e) => {
      if (id === "scat") st.cat = e.target.value;
      if (id === "scon") st.concern = e.target.value;
      if (id === "smax") st.max = e.target.value;
      if (id === "ssort") st.sort = e.target.value;
      st.page = 1; draw();
    }));
    if (st.q) { /* preset from header search may be a category or concern name */
      const asCat = cats.find((c) => c.name.toLowerCase() === st.q.toLowerCase());
      const asCon = concerns.indexOf(st.q.toLowerCase()) !== -1 ? st.q.toLowerCase() : "";
      if (asCat) { document.getElementById("scat").value = asCat.name; st.cat = asCat.name; st.q = ""; document.getElementById("sq").value = ""; }
      if (asCon) { document.getElementById("scon").value = asCon; st.concern = asCon; st.q = ""; document.getElementById("sq").value = ""; }
    }
    draw();
  }

  /* ---------- PRODUCT DETAIL ---------- */
  function product(main, idv) {
    const p = NOOR.get("products", idv);
    if (!p) { main.innerHTML = '<div class="wrap"><div class="card empty"><p>Product not found.</p><a class="btn" href="#/shop">Back to shop</a></div></div>'; return; }
    const sizes = String(p.sizes || "Standard").split(",").map((s) => s.trim()).filter(Boolean);
    const revs = NOOR.all("reviews").filter((r) => String(r.product) === String(p.id) && r.status === "Approved");
    const related = NOOR.all("products").filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    const wished = NOOR.wish().indexOf(String(p.id)) !== -1;
    const disc = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    main.innerHTML = '<section class="section"><div class="inner">' +
      '<p><a href="#/shop">Shop</a> / ' + esc(NOOR.labelOf("categories", p.cat)) + "</p>" +
      '<div class="pd-layout"><div class="pd-gallery">' +
      (disc ? '<span class="disc-badge">-' + disc + "%</span>" : "") +
      '<div class="main-art"><img id="pdMain" src="' + art(p.name, p.hue, 600, 600) + '" alt="' + esc(p.name) + '" width="600" height="600"></div>' +
      '<div class="thumbs">' + [p.hue, (Number(p.hue) + 20) % 360, (Number(p.hue) + 40) % 360].map((h, i) =>
        '<button data-thumb="' + i + '" aria-label="Image ' + (i + 1) + '" ' + (i === 0 ? 'aria-current="true"' : "") + '><img src="' + art(p.name, h, 140, 140) + '" alt=""></button>').join("") + "</div></div>" +
      '<div><h1>' + esc(p.name) + "</h1>" + stars(p.rating) + " <span class=\"muted\">" + p.rating + " · " + revs.length + " review(s)</span>" +
      '<div class="price" style="font-size:1.4rem;font-weight:700;margin:12px 0">' + money(p.price) + (p.oldPrice ? '<span class="old">' + money(p.oldPrice) + "</span>" : "") + "</div>" +
      '<p class="muted">' + esc(p.short) + "</p>" +
      '<h3>Size</h3><div class="size-opts" id="sizeOpts">' + sizes.map((s, i) => '<button data-size="' + esc(s) + '" aria-pressed="' + (i === 0) + '">' + esc(s) + "</button>").join("") + "</div>" +
      '<h3 style="margin-top:16px">Quantity</h3><div class="qty"><button id="qMinus" aria-label="Decrease quantity">−</button><span id="qVal">1</span><button id="qPlus" aria-label="Increase quantity">+</button></div>' +
      '<p style="margin-top:16px;display:flex;gap:12px;flex-wrap:wrap">' +
      '<button class="btn btn-primary" id="addCart">Add to Cart</button><button class="btn btn-accent" id="buyNow">Buy Now</button></p>' +
      '<p class="muted" style="margin-top:8px">' + (p.stock > 0 ? '<span class="tag ok">In stock — ' + p.stock + " left</span>" : '<span class="tag bad">Out of stock</span>') + "</p>" +
      '<div class="card" style="margin-top:20px"><h3>Benefits</h3><ul>' + String(p.benefits || "").split("\n").filter(Boolean).map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul>" +
      "<h3>How to use</h3><p>" + esc(p.howTo) + "</p>" +
      "<h3>Full ingredients</h3><p>" + esc(p.ingredients) + "</p>" +
      "<h3>Delivery & returns</h3><p>Delivery in 2-4 working days across Pakistan. Free shipping over PKR 3,000, otherwise PKR 250. Unopened items can be returned within 14 days.</p></div></div></div>" +

      '<div class="card" style="margin-top:32px"><h2>Reviews</h2><div id="revList">' +
      (revs.length ? revs.map((r) => '<div class="review"><strong>' + esc(r.name) + "</strong> " + stars(r.rating) + "<p>" + esc(r.text) + "</p></div>").join("")
        : '<p class="muted">No approved reviews yet — be the first.</p>') + "</div>" +
      '<h3 style="margin-top:20px">Write a review</h3><form id="revForm" novalidate>' +
      '<div class="row"><div class="field"><label for="rvName">Your name</label><input id="rvName" required><span class="err"></span></div>' +
      '<div class="field"><label for="rvRating">Rating (1-5)</label><input id="rvRating" type="number" min="1" max="5" required><span class="err"></span></div></div>' +
      '<div class="field"><label for="rvText">Your review</label><textarea id="rvText" required></textarea><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit">Submit review</button></form></div>' +

      (related.length ? '<h2 style="margin-top:32px">You may also like</h2><div class="grid">' + related.map(pcard).join("") + "</div>" : "") +
      "</div></section>";

    let qty = 1, size = sizes[0] || "Standard";
    document.querySelectorAll("#sizeOpts button").forEach((b) => b.onclick = () => {
      size = b.dataset.size;
      document.querySelectorAll("#sizeOpts button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
    document.getElementById("qMinus").onclick = () => { qty = Math.max(1, qty - 1); document.getElementById("qVal").textContent = qty; };
    document.getElementById("qPlus").onclick = () => { qty++; document.getElementById("qVal").textContent = qty; };
    document.querySelectorAll("[data-thumb]").forEach((b, i) => b.onclick = () => {
      document.getElementById("pdMain").src = art(p.name, (Number(p.hue) + i * 20) % 360, 600, 600);
      document.querySelectorAll("[data-thumb]").forEach((x) => x.removeAttribute("aria-current"));
      b.setAttribute("aria-current", "true");
    });
    function addToCart() {
      if (p.stock < qty) { toast("Only " + p.stock + " unit(s) in stock.", "err"); return false; }
      const c = NOOR.cart(); const line = c.find((l) => l.id === p.id);
      if (line) line.qty += qty; else c.push({ id: p.id, name: p.name, price: Number(p.price), qty: qty });
      NOOR.setCart(c); toast(p.name + " (" + size + ") x" + qty + " added to cart."); return true;
    }
    document.getElementById("addCart").onclick = addToCart;
    document.getElementById("buyNow").onclick = () => { if (addToCart()) location.hash = "#/checkout"; };
    wireCards(main);
    document.getElementById("revForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("rvName").value.trim();
      const rating = Number(document.getElementById("rvRating").value);
      const text = document.getElementById("rvText").value.trim();
      if (!name || !text || !(rating >= 1 && rating <= 5)) { toast("Please fill your name, a rating from 1-5 and a review.", "err"); return; }
      NOOR.create("reviews", { name: name, product: p.id, rating: rating, text: text, status: "Hidden" });
      toast("Thank you! Your review will appear once approved.");
      e.target.reset();
    };
  }

  /* ---------- CART ---------- */
  function cartPage(main) {
    const c = NOOR.cart();
    if (!c.length) {
      main.innerHTML = '<div class="wrap"><div class="card empty"><span class="big">🛍</span><p><strong>Your cart is empty.</strong></p><a class="btn btn-primary" href="#/shop">Start shopping</a></div></div>';
      return;
    }
    let code = "";
    main.innerHTML = '<div class="wrap"><h1>Your cart</h1><div id="lines"></div>' +
      '<div class="totals card" style="margin-top:24px">' +
      '<div class="field"><label for="cpCode">Coupon code</label><div style="display:flex;gap:8px"><input id="cpCode" placeholder="e.g. WELCOME10"><button class="btn" id="cpApply" type="button">Apply</button></div><span class="err" id="cpErr"></span></div>' +
      '<div id="totLines"></div>' +
      '<button class="btn btn-primary" id="toCheckout" style="width:100%;margin-top:12px">Proceed to checkout</button></div></div>';
    function draw() {
      const t = NOOR.totals(NOOR.cart(), code);
      document.getElementById("lines").innerHTML = NOOR.cart().map((l) =>
        '<div class="cart-line"><img src="' + art(l.name, 150, 80, 80) + '" alt="" width="80" height="80" style="border-radius:8px">' +
        '<div><div class="nm">' + esc(l.name) + "</div><div class=\"muted\">" + money(l.price) + " each</div>" +
        '<div class="qty" style="margin-top:6px"><button data-dec="' + l.id + '" aria-label="Decrease">−</button><span>' + l.qty + "</span><button data-inc=\"" + l.id + '" aria-label="Increase">+</button></div></div>' +
        '<div style="text-align:right"><strong>' + money(l.price * l.qty) + '</strong><br><button class="btn btn-sm btn-danger" data-rm="' + l.id + '" style="margin-top:6px">Remove</button></div></div>').join("");
      document.getElementById("totLines").innerHTML =
        '<div class="line"><span>Subtotal</span><span>' + money(t.subtotal) + "</span></div>" +
        '<div class="line"><span>Discount' + (t.coupon ? " (" + esc(t.coupon.code) + " -" + t.coupon.percent + "%)" : "") + "</span><span>− " + money(t.discount) + "</span></div>" +
        '<div class="line"><span>Shipping' + (t.shipping === 0 ? " (free)" : "") + "</span><span>" + money(t.shipping) + "</span></div>" +
        '<div class="line grand"><span>Grand total</span><span>' + money(t.total) + "</span></div>";
      document.querySelectorAll("[data-inc]").forEach((b) => b.onclick = () => change(b.dataset.inc, 1));
      document.querySelectorAll("[data-dec]").forEach((b) => b.onclick = () => change(b.dataset.dec, -1));
      document.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => {
        NOOR.setCart(NOOR.cart().filter((l) => String(l.id) !== b.dataset.rm)); draw();
      });
    }
    function change(idv, d) {
      const c2 = NOOR.cart(); const line = c2.find((l) => String(l.id) === String(idv));
      if (!line) return;
      const p = NOOR.get("products", idv);
      line.qty += d;
      if (line.qty < 1) { NOOR.setCart(c2.filter((l) => l !== line)); }
      else if (p && line.qty > p.stock) { line.qty -= d; toast("Only " + p.stock + " in stock.", "err"); }
      NOOR.setCart(c2); draw();
    }
    document.getElementById("cpApply").onclick = () => {
      code = document.getElementById("cpCode").value.trim();
      const cp = NOOR.couponFor(code);
      document.getElementById("cpErr").textContent = code && !cp ? "That coupon is not valid." : "";
      if (cp) toast("Coupon " + cp.code + " applied: " + cp.percent + "% off.");
      draw();
    };
    document.getElementById("toCheckout").onclick = () => { location.hash = "#/checkout"; };
    draw();
  }

  /* ---------- CHECKOUT ---------- */
  function checkout(main) {
    const c = NOOR.cart();
    if (!c.length) { location.hash = "#/cart"; return; }
    let code = "";
    main.innerHTML = '<div class="wrap"><h1>Checkout</h1><div class="grid-2">' +
      '<form id="coForm" novalidate>' +
      '<div class="card"><h2>Your details</h2>' +
      '<div class="field"><label for="coName">Full name</label><input id="coName" required><span class="err"></span></div>' +
      '<div class="field"><label for="coPhone">Phone</label><input id="coPhone" required placeholder="03xx-xxxxxxx"><span class="err"></span></div>' +
      '<div class="field"><label for="coEmail">Email</label><input id="coEmail" type="email" required><span class="err"></span></div></div>' +
      '<div class="card"><h2>Delivery address</h2>' +
      '<div class="field"><label for="coAddr">Street address</label><input id="coAddr" required><span class="err"></span></div>' +
      '<div class="field"><label for="coCity">City</label><input id="coCity" required><span class="err"></span></div>' +
      '<div class="field"><label for="coPay">Payment method</label><select id="coPay"><option>Cash on Delivery</option><option>JazzCash</option><option>EasyPaisa</option><option>Card (demo)</option></select><span class="err"></span></div>' +
      '<p class="muted" style="font-size:.88rem">Demo store: card/wallet options are never charged and no real payment details are collected.</p></div>' +
      '<button class="btn btn-primary" type="submit" style="width:100%">Place order</button></form>' +
      '<div><div class="card"><h2>Order summary</h2><div id="coLines"></div>' +
      '<div class="field" style="margin-top:12px"><label for="coCode">Coupon code</label><input id="coCode" placeholder="e.g. WELCOME10"></div>' +
      '<div id="coTot"></div></div></div></div></div>';
    function draw() {
      code = document.getElementById("coCode").value.trim();
      const t = NOOR.totals(NOOR.cart(), code);
      document.getElementById("coLines").innerHTML = NOOR.cart().map((l) =>
        '<div class="line" style="display:flex;justify-content:space-between"><span>' + esc(l.name) + " x" + l.qty + "</span><span>" + money(l.price * l.qty) + "</span></div>").join("");
      document.getElementById("coTot").innerHTML =
        '<div class="line" style="display:flex;justify-content:space-between"><span>Subtotal</span><span>' + money(t.subtotal) + "</span></div>" +
        '<div class="line" style="display:flex;justify-content:space-between"><span>Discount</span><span>− ' + money(t.discount) + "</span></div>" +
        '<div class="line" style="display:flex;justify-content:space-between"><span>Shipping</span><span>' + money(t.shipping) + "</span></div>" +
        '<div class="line grand" style="display:flex;justify-content:space-between;border-top:2px solid var(--ink);font-weight:700"><span>Grand total</span><span>' + money(t.total) + "</span></div>";
    }
    document.getElementById("coCode").addEventListener("input", draw);
    draw();
    document.getElementById("coForm").onsubmit = (e) => {
      e.preventDefault();
      const g = (id) => document.getElementById(id).value.trim();
      const vals = { name: g("coName"), phone: g("coPhone"), email: g("coEmail"), addr: g("coAddr"), city: g("coCity") };
      let ok = true;
      if (!vals.name) { ok = false; }
      if (!/^0\d{3}-?\d{7}$/.test(vals.phone.replace(/\s/g, ""))) { toast("Enter a valid phone like 0300-1234567.", "err"); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(vals.email)) { toast("Enter a valid email.", "err"); return; }
      if (!vals.addr || !vals.city) ok = false;
      if (!ok) { toast("Please fill all fields.", "err"); return; }
      const t = NOOR.totals(NOOR.cart(), code);
      const orderNo = "NO-" + (1000 + NOOR.all("orders").length + 1);
      const order = NOOR.create("orders", {
        orderNo: orderNo, name: vals.name, phone: vals.phone, address: vals.addr, city: vals.city,
        payment: g("coPay"), items: NOOR.cart().map((l) => l.qty + " x " + l.name).join(", "),
        subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total, status: "Pending", reason: ""
      });
      NOOR.reduceStock(order); // placing the order reduces product stock
      if (!NOOR.all("customers").some((x) => x.email === vals.email)) {
        NOOR.create("customers", { name: vals.name, email: vals.email, phone: vals.phone, city: vals.city });
      }
      NOOR.setCart([]);
      location.hash = "#/thankyou/" + orderNo;
    };
  }

  function thankyou(main, orderNo) {
    const o = NOOR.all("orders").find((x) => x.orderNo === orderNo);
    main.innerHTML = '<div class="wrap"><div class="card empty"><span class="big">🌿</span><h1>Thank you' + (o ? ", " + esc(o.name) : "") + "!</h1>" +
      "<p>Your order <strong>" + esc(orderNo) + "</strong> has been placed" + (o ? " — total " + money(o.total) + " via " + esc(o.payment) : "") + ".</p>" +
      "<p>Save your order number to <a href=\"#/track\">track</a> it. (Demo store — sample data only.)</p>" +
      '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary" href="#/shop">Continue shopping</a><a class="btn" href="#/track">Track order</a></div></div></div>';
  }

  /* ---------- WISHLIST ---------- */
  function wishlist(main) {
    const w = NOOR.wish();
    const items = w.map((idv) => NOOR.get("products", idv)).filter(Boolean);
    main.innerHTML = '<div class="wrap"><h1>Wishlist</h1>' +
      (items.length ? '<div class="grid">' + items.map(pcard).join("") + "</div>"
        : '<div class="card empty"><span class="big">♡</span><p><strong>Nothing saved yet.</strong></p><p>Tap the heart on any product to save it here.</p><a class="btn btn-primary" href="#/shop">Browse products</a></div>') +
      "</div>";
    wireCards(main);
  }

  /* ---------- SKIN QUIZ ---------- */
  function quiz(main) {
    const QS = [
      { q: "How does your skin feel a few hours after washing?", opts: [["tight or flaky", "dryness"], ["shiny all over", "oily"], ["shiny only in the T-zone", "acne"], ["comfortable", "normal"]] },
      { q: "What bothers you most right now?", opts: [["breakouts", "acne"], ["dark spots or uneven tone", "pigmentation"], ["dull, tired look", "dullness"], ["redness and stinging", "sensitive"]] },
      { q: "How does your skin react to new products?", opts: [["often stings or turns red", "sensitive"], ["rarely reacts", "normal"], ["breaks out sometimes", "acne"], ["gets flaky", "dryness"]] },
      { q: "Where do you spend your days?", opts: [["mostly outdoors", "pigmentation"], ["air-conditioned rooms", "dryness"], ["city traffic and dust", "acne"], ["a mix", "dullness"]] },
      { q: "What is your main goal?", opts: [["glow", "dullness"], ["clear skin", "acne"], ["deep moisture", "dryness"], ["even tone", "pigmentation"]] }
    ];
    let step = 0; const picks = [];
    function draw() {
      if (step >= QS.length) {
        const key = picks[0] || "dullness";
        const matches = NOOR.all("products").filter((p) => String(p.concerns).indexOf(key) !== -1).slice(0, 4);
        main.innerHTML = '<div class="wrap"><div class="quiz-q"><h1>Your matches</h1>' +
          "<p>We focused on <strong>" + esc(key) + "</strong> — here are the formulas that target it. (Demo recommendation based on your answers.)</p>" +
          '<div class="grid">' + matches.map(pcard).join("") + "</div>" +
          '<p style="margin-top:20px"><a class="btn" href="#/shop">Keep browsing</a></p></div></div>';
        wireCards(main);
        return;
      }
      main.innerHTML = '<div class="wrap"><div class="quiz-q card"><p class="muted">Question ' + (step + 1) + " of " + QS.length + "</p>" +
        "<h2>" + QS[step].q + "</h2><div class=\"opts\">" +
        QS[step].opts.map((o) => '<button data-k="' + o[1] + '">' + esc(o[0]) + "</button>").join("") +
        "</div></div></div>";
      main.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => { picks.push(b.dataset.k); step++; draw(); });
    }
    draw();
  }

  /* ---------- TRACK ORDER ---------- */
  function track(main) {
    main.innerHTML = '<div class="wrap" style="max-width:560px"><h1>Track your order</h1>' +
      '<div class="card"><form id="trForm" novalidate>' +
      '<div class="field"><label for="trNo">Order number</label><input id="trNo" placeholder="NO-1001" required><span class="err"></span></div>' +
      '<div class="field"><label for="trPhone">Phone used at checkout</label><input id="trPhone" placeholder="0300-1234567" required><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit">Track</button></form><div id="trOut" style="margin-top:16px"></div></div></div>';
    document.getElementById("trForm").onsubmit = (e) => {
      e.preventDefault();
      const no = document.getElementById("trNo").value.trim();
      const ph = document.getElementById("trPhone").value.trim();
      const o = NOOR.all("orders").find((x) => x.orderNo.toLowerCase() === no.toLowerCase() && x.phone.replace(/\s/g, "") === ph.replace(/\s/g, ""));
      document.getElementById("trOut").innerHTML = o
        ? '<div class="card"><h3>Order ' + esc(o.orderNo) + '</h3><p>Status: <span class="tag ' + (o.status === "Delivered" ? "ok" : o.status === "Cancelled" ? "bad" : "info") + '">' + esc(o.status) + "</span></p>" +
          "<p>" + esc(o.items) + "</p><p>Total: <strong>" + money(o.total) + "</strong></p>" +
          (o.reason ? '<p class="muted">Reason: ' + esc(o.reason) + "</p>" : "") + "</div>"
        : '<p class="muted">No order found with that number and phone. Check both and try again.</p>';
    };
  }

  return { home: home, shop: shop, product: product, cart: cartPage, checkout: checkout, thankyou: thankyou, wishlist: wishlist, quiz: quiz, track: track };
})();