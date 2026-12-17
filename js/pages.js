/* pages.js — about, ingredients, blog, FAQs, contact, policies, login, account. */
const Pages = (function () {
  const { esc, money, toast } = App;

  function about(main) {
    main.innerHTML = '<section class="section"><div class="inner">' +
      '<h1>About Noor Organics</h1><p>Noor Organics began in a Lahore kitchen in 2021, when our founder started blending ubtan for friends using her grandmother\u2019s recipe. Today we make small-batch skincare with Pakistani herbs, cold-pressed oils and steam-distilled waters — every ingredient printed on the label, nothing hidden.</p>' +
      '<div class="grid-3" style="margin-top:24px">' +
      ["Small batches, made weekly", "Herbs sourced from Pakistani farms", "No parabens, no hidden fragrance"].map((t) => '<div class="card"><h3>' + t + "</h3></div>").join("") +
      "</div>" +
      '<div class="card" style="margin-top:24px"><h2>Our promise</h2><p>Pure Nature, Honest Skin means we would rather make less and tell the truth. If an ingredient is not good enough to explain simply, it does not go in the bottle. This page is part of a demo store with sample data.</p></div>' +
      "</div></section>";
  }

  function ingredients(main) {
    const list = [
      ["Multani Mitti", "Fuller\u2019s earth that lifts oil and grime from pores. Sun-dried and finely sifted."],
      ["Rose water", "Steam-distilled from Multan Rosa damascena petals. One ingredient, nothing else."],
      ["Neem", "A classic antibacterial herb used in our cleansers for breakout-prone skin."],
      ["Sandalwood", "Calms visible redness and gives our day cream its soft, earthy scent."],
      ["Rosehip oil", "Cold-pressed, rich in vitamin A, used in our brightening serum."],
      ["Amla", "Amla (Indian gooseberry) strengthens hair and adds natural shine."],
      ["Shea butter", "Unrefined shea whips into our body butters for lasting softness."],
      ["Turmeric", "The heart of traditional ubtan; a well-known antioxidant."]
    ];
    main.innerHTML = '<section class="section"><div class="inner"><h1>Ingredients</h1>' +
      '<p>Everything we use, in plain language. If you want the INCI name for any product, it is on the product page.</p>' +
      '<div class="grid-2">' + list.map((i) => '<div class="card"><h3>' + i[0] + "</h3><p class=\"muted\">" + i[1] + "</p></div>").join("") + "</div></div></section>";
  }

  function blog(main) {
    const posts = NOOR.all("posts");
    main.innerHTML = '<section class="section"><div class="inner"><h1>Blog</h1><div class="grid-2">' +
      posts.map((p) => '<article class="card"><h2><a href="#/blog/' + p.id + '">' + esc(p.title) + "</a></h2>" +
        '<p class="muted">' + esc(p.date) + "</p><p>" + esc(p.excerpt) + '</p><a class="btn btn-sm" href="#/blog/' + p.id + '">Read more</a></article>').join("") +
      "</div></div></section>";
  }
  function article(main, idv) {
    const p = NOOR.get("posts", idv);
    if (!p) { blog(main); return; }
    main.innerHTML = '<section class="section"><div class="inner" style="max-width:720px">' +
      '<p><a href="#/blog">← All posts</a></p><h1>' + esc(p.title) + "</h1><p class=\"muted\">" + esc(p.date) + "</p>" +
      '<div class="card">' + String(p.body).split("\n").filter(Boolean).map((par) => "<p>" + esc(par) + "</p>").join("") + "</div></div></section>";
  }

  function faqs(main) {
    const faqs = [
      ["Are your products really 100% natural?", "Every active ingredient is plant-derived. We use gentle, plant-based preservatives where a water-based formula needs one — always listed on the label."],
      ["How long does delivery take?", "2-4 working days anywhere in Pakistan. Orders above PKR 3,000 ship free; below that shipping is PKR 250."],
      ["What is your return policy?", "Unopened items can be returned within 14 days. If a product irritated your skin, contact us even if it is opened."],
      ["Do you test on animals?", "Never. We are cruelty free and so are our suppliers."],
      ["How do I know which product suits me?", "Take the Skin Quiz, or start with a sample-friendly product like rose water or ubtan."]
    ];
    main.innerHTML = '<section class="section"><div class="inner" style="max-width:720px"><h1>FAQs</h1>' +
      faqs.map((f) => '<div class="faq-item"><button aria-expanded="false"><span>' + f[0] + "</span><span aria-hidden=\"true\">+</span></button><div class=\"a\"><p>" + f[1] + "</p></div></div>").join("") +
      "</div></section>";
    main.querySelectorAll(".faq-item button").forEach((b) => b.onclick = () => {
      const item = b.closest(".faq-item");
      const open = item.classList.toggle("open");
      b.setAttribute("aria-expanded", String(open));
    });
  }

  function contact(main) {
    main.innerHTML = '<section class="section"><div class="inner" style="max-width:560px"><h1>Contact us</h1>' +
      '<div class="card"><form id="ctForm" novalidate>' +
      '<div class="field"><label for="ctName">Name</label><input id="ctName" required><span class="err"></span></div>' +
      '<div class="field"><label for="ctEmail">Email</label><input id="ctEmail" type="email" required><span class="err"></span></div>' +
      '<div class="field"><label for="ctSub">Subject</label><input id="ctSub"></div>' +
      '<div class="field"><label for="ctMsg">Message</label><textarea id="ctMsg" required></textarea><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit">Send message</button></form></div></div></section>';
    document.getElementById("ctForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("ctName").value.trim();
      const email = document.getElementById("ctEmail").value.trim();
      const msg = document.getElementById("ctMsg").value.trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !msg) { toast("Please fill name, a valid email and your message.", "err"); return; }
      NOOR.create("messages", { name: name, email: email, subject: document.getElementById("ctSub").value.trim(),
        message: msg, date: new Date().toISOString().slice(0, 10), status: "New" });
      toast("Message sent — we reply within one working day.");
      e.target.reset();
    };
  }

  function policies(main) {
    main.innerHTML = '<section class="section"><div class="inner" style="max-width:720px"><h1>Policies</h1>' +
      '<div class="card"><h2>Shipping policy</h2><p>Orders ship in 1 working day and arrive in 2-4 working days. Free shipping above PKR 3,000; otherwise PKR 250 flat.</p></div>' +
      '<div class="card" style="margin-top:16px"><h2>Returns policy</h2><p>Unopened items: return within 14 days for a refund. Opened items: contact us — if a formula did not suit your skin we will make it right.</p></div>' +
      '<div class="card" style="margin-top:16px"><h2>Privacy policy</h2><p>This demo stores your details only in your own browser (localStorage). Nothing is sent to any server and no real payment data is ever collected.</p></div>' +
      '<div class="card" style="margin-top:16px"><h2>Terms of use</h2><p>Demo store for learning purposes. Products, prices and reviews are sample data for the Noor Organics demo brand.</p></div></div></section>';
  }

  /* ---------- DEMO AUTH + ACCOUNT ---------- */
  function login(main) {
    main.innerHTML = '<section class="section"><div class="wrap card" style="max-width:440px;margin:0 auto"><h1>Login / Sign up</h1>' +
      '<p class="muted" style="font-size:.9rem">Demo only — do NOT enter a real password. Any text works and nothing is sent anywhere.</p>' +
      '<form id="lgForm" novalidate>' +
      '<div class="field"><label for="lgName">Your name</label><input id="lgName" required><span class="err"></span></div>' +
      '<div class="field"><label for="lgEmail">Email</label><input id="lgEmail" type="email" required><span class="err"></span></div>' +
      '<div class="field"><label for="lgPass">Password (demo)</label><input id="lgPass" type="password" placeholder="anything works"><span class="err"></span></div>' +
      '<label style="display:flex;gap:8px;align-items:center;font-weight:600;margin-bottom:12px"><input type="checkbox" id="lgAdmin" style="width:auto"> Sign in as admin (demo)</label>' +
      '<button class="btn btn-primary" type="submit" style="width:100%">Enter demo</button></form></div></section>';
    document.getElementById("lgForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("lgName").value.trim();
      const email = document.getElementById("lgEmail").value.trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast("Enter a name and a valid email.", "err"); return; }
      localStorage.setItem("noor_session", JSON.stringify({ name: name, email: email, admin: document.getElementById("lgAdmin").checked }));
      toast("Welcome, " + name + ".");
      location.hash = document.getElementById("lgAdmin").checked ? "#/admin" : "#/account";
    };
  }

  function account(main) {
    const s = NOOR.user();
    if (!s) { location.hash = "#/login"; return; }
    const myOrders = NOOR.all("orders").filter((o) => o.email === s.email || o.name === s.name);
    const myWish = NOOR.wish().map((idv) => NOOR.get("products", idv)).filter(Boolean);
    main.innerHTML = '<div class="wrap"><h1>My account</h1>' +
      '<div class="card"><h2>My details</h2><p>' + esc(s.name) + "<br>" + esc(s.email) + (s.admin ? ' <span class="tag info">admin (demo)</span>' : "") + "</p>" +
      '<button class="btn btn-sm" id="accOut">Log out</button></div>' +
      '<div class="card" style="margin-top:16px"><h2>My orders</h2>' +
      (myOrders.length ? '<div class="table-wrap"><table><thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>' +
        myOrders.map((o) => "<tr><td>" + esc(o.orderNo) + "</td><td>" + esc(o.items) + "</td><td>" + money(o.total) + "</td><td>" + esc(o.status) + "</td></tr>").join("") + "</tbody></table></div>"
        : '<p class="muted">No orders yet for this email (guest checkouts will not appear here).</p>') + "</div>" +
      '<div class="card" style="margin-top:16px"><h2>My wishlist</h2>' +
      (myWish.length ? '<ul class="list-plain">' + myWish.map((p) => '<li><span>' + esc(p.name) + '</span><a class="btn btn-sm" href="#/product/' + p.id + '">View</a></li>').join("") + "</ul>"
        : '<p class="muted">Your wishlist is empty.</p>') + "</div></div>";
    document.getElementById("accOut").onclick = () => {
      localStorage.removeItem("noor_session");
      toast("Logged out.");
      App.route();
    };
  }

  return { about: about, ingredients: ingredients, blog: blog, article: article, faqs: faqs, contact: contact, policies: policies, login: login, account: account };
})();