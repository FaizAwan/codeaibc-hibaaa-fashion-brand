/* data.js — single storage layer over localStorage.
   Every screen talks only to NOOR.list/get/all/create/update/remove, so this
   can later be replaced by a real API without touching the screens. */
const NOOR = (function () {
  const KEY = "noor_db_v1", CART = "noor_cart", WISH = "noor_wish", SES = "noor_session";
  let db = null;

  function today(off) { const d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.toISOString().slice(0, 10); }

  function p(name, cat, concerns, price, oldPrice, sizes, stock, sold, rating, short, benefits, howTo, ingredients, hue) {
    return { name: name, cat: cat, concerns: concerns, price: price, oldPrice: oldPrice, sizes: sizes,
      stock: stock, sold: sold, rating: rating, short: short, benefits: benefits, howTo: howTo,
      ingredients: ingredients, hue: hue };
  }

  function seed() {
    const s = { seq: {} };
    const id = (m) => (s.seq[m] = (s.seq[m] || 0) + 1);
    const row = (m, o) => Object.assign({ id: id(m), createdAt: today(0) }, o);

    s.categories = [
      row("categories", { name: "Cleansers", desc: "Gentle face washes and cleansers" }),
      row("categories", { name: "Serums", desc: "Targeted treatment serums" }),
      row("categories", { name: "Moisturizers", desc: "Creams and gels for every skin" }),
      row("categories", { name: "Sun Care", desc: "Mineral sun protection" }),
      row("categories", { name: "Hair Care", desc: "Oils and treatments for hair" }),
      row("categories", { name: "Traditional", desc: "Ubtan, multani and heritage recipes" }),
      row("categories", { name: "Mists & Waters", desc: "Rose water and facial mists" }),
      row("categories", { name: "Lip & Body", desc: "Balms and body care" })
    ];
    s.products = [
      p("Neem & Aloe Face Wash", 1, "acne,oily", 850, 999, "100ml,200ml", 60, 210, 4.6, "A calming gel wash with neem leaf extract and aloe vera juice for skin that stays fresh without feeling tight.",
        "Helps keep breakouts in check\nRemoves excess oil without stripping\nSoothes redness with aloe", "Massage a small amount on damp skin morning and night. Rinse with lukewarm water.",
        "Aqua, Aloe barbadensis (Aloe Vera) Juice, Azadirachta indica (Neem) Leaf Extract, Coco-glucoside, Glycerin", 145),
      p("Rosehip Glow Serum", 2, "dullness,pigmentation", 1650, 1950, "30ml", 40, 175, 4.8, "Cold-pressed rosehip oil blended with vitamin C rich seabuckthorn to visibly brighten tired skin.",
        "Visibly brightens dull skin\nFades the look of dark spots\nLightweight, non-greasy finish", "Apply 3-4 drops at night after cleansing. Follow with moisturizer.",
        "Rosa canina (Rosehip) Seed Oil, Hippophae rhamnoides (Seabuckthorn) Oil, Tocopherol (Vitamin E)", 330),
      p("Hyaluron Dew Serum", 2, "dryness", 1890, null, "30ml", 35, 140, 4.7, "A water-light hydrating serum with plant-derived humectants that plump dry, tight skin.",
        "Deep, lasting hydration\nPlumps fine dehydration lines\nLayers well under makeup", "Press 2-3 drops into damp skin morning and evening.",
        "Aqua, Glycerin, Sodium Hyaluronate, Betaine, Panthenol", 200),
      p("Sandalwood Day Cream", 3, "dryness,sensitive", 1250, 1450, "50g", 50, 190, 4.5, "A whipped cream with sandalwood powder and shea butter that keeps skin soft through dry afternoons.",
        "24-hour softness\nCalms sensitive skin\nNon-comedogenic base", "Smooth a pea-sized amount over face and neck after serum.",
        "Aqua, Butyrospermum parkii (Shea) Butter, Santalum album (Sandalwood) Powder, Sweet Almond Oil", 40),
      p("Mineral Sunscreen SPF 35", 4, "pigmentation,sensitive", 1750, null, "50g", 45, 260, 4.7, "A non-chalky zinc sunscreen that leaves no white cast on desi skin tones.",
        "Broad-spectrum SPF 35\nNo white cast\nSafe for sensitive skin", "Apply generously 15 minutes before sun. Reapply every 3 hours outdoors.",
        "Zinc Oxide (non-nano), Aqua, Aloe Vera Juice, Raspberry Seed Oil, Vitamin E", 55),
      p("Onion Black Seed Hair Oil", 5, "hairfall", 1150, 1350, "100ml", 70, 320, 4.6, "A traditional slow-infused oil with onion seed, amla and curry leaf for stronger roots.",
        "Strengthens hair roots\nReduces breakage\nNon-sticky blend", "Warm a little oil, massage into the scalp twice a week. Wash after 2 hours.",
        "Cocos nucifera (Coconut) Oil, Allium cepa (Onion) Seed Extract, Emblica officinalis (Amla), Murraya koenigii (Curry Leaf)", 25),
      p("Herbal Ubtan Face Mask", 6, "dullness", 750, 890, "100g", 80, 280, 4.8, "The classic bridal ubtan: chickpea flour, turmeric and rose, ground fresh in small batches.",
        "Instant natural glow\nGentle exfoliation\nTraditional recipe, no chemicals", "Mix 1 tbsp with rose water or milk. Apply 10 minutes, then rinse while massaging.",
        "Besan (Chickpea Flour), Curcuma longa (Turmeric), Rose Petal Powder, Sandalwood Powder", 45),
      p("Steam-Distilled Rose Water", 7, "sensitive,dryness", 650, null, "200ml", 90, 410, 4.9, "Single-ingredient rose water from Multani roses, distilled slowly for a pure, clean scent.",
        "Instantly refreshes and calms\nSets makeup\nOne ingredient, nothing else", "Spritz over clean skin anytime, or apply with a cotton pad as a toner.",
        "Rosa damascena (Rose) Flower Water 100%", 350),
      p("Multani Clay Mask", 6, "acne,oily", 700, null, "100g", 65, 160, 4.4, "Pure multani mitti (fuller's earth) that lifts oil and grime out of pores in one use.",
        "Deep-cleans pores\nControls oil for hours\nSmooths skin texture", "Mix with rose water, apply 10 minutes, rinse before it fully dries.",
        "Multani Mitti (Fuller's Earth), Kaolin Clay", 30),
      p("Vitamin C Brightening Serum", 2, "dullness,pigmentation", 1990, 2290, "30ml", 30, 230, 4.7, "A stabilized 10% vitamin C serum with pomegranate extract for even, lit-from-within skin.",
        "Evens skin tone\nBoosts natural radiance\nAntioxidant protection", "Use 3 drops every morning under sunscreen.",
        "Aqua, Sodium Ascorbyl Phosphate (Vitamin C), Punica granatum (Pomegranate) Extract, Glycerin", 48),
      p("Tea Tree Spot Gel", 2, "acne", 890, null, "15ml", 55, 150, 4.3, "A targeted gel with tea tree and calendula for the occasional spot, applied just where needed.",
        "Dries out spots overnight\nDoes not over-dry skin\nSoothing calendula base", "Dab a thin layer on spots morning and night.",
        "Aqua, Melaleuca alternifolia (Tea Tree) Leaf Oil, Calendula officinalis Extract, Aloe Vera", 165),
      p("Shea & Cocoa Body Butter", 8, "dryness", 1350, 1550, "200g", 48, 180, 4.6, "A rich, whipped body butter of shea and cocoa butters for elbows, knees and winter skin.",
        "Deeply nourishes rough patches\nMelts into skin\nNo mineral oil", "Massage into damp skin after bathing, daily.",
        "Butyrospermum parkii (Shea) Butter, Theobroma cacao (Cocoa) Butter, Coconut Oil, Vitamin E", 28),
      p("Beetroot Lip Balm", 8, "dryness", 450, 550, "10g", 120, 520, 4.8, "A tinted balm with beetroot extract and desi ghee that tints lips a soft natural pink.",
        "Heals chapped lips\nNatural pink tint\nEdible-grade oils", "Apply as often as needed, especially at night.",
        "Beeswax, Desi Ghee, Beta vulgaris (Beetroot) Extract, Sweet Almond Oil", 15),
      p("Charcoal Detox Face Wash", 1, "acne,oily", 950, null, "100ml", 40, 130, 4.2, "Activated charcoal and witch hazel draw out city grime without harsh sulphates.",
        "Removes deep grime\nControls shine\nSulphate-free", "Use at night; follow with moisturizer.",
        "Aqua, Activated Charcoal, Hamamelis (Witch Hazel), Coco-glucoside, Glycerin", 210),
      p("Papaya Enzyme Scrub", 1, "dullness", 990, 1150, "75g", 38, 110, 4.4, "Fruit enzymes from papaya gently dissolve dead skin — no harsh scrubbing needed.",
        "Smooths rough texture\nBrightens gradually\nGentle enough for weekly use", "Apply on damp skin twice a week, wait 5 minutes, rinse.",
        "Carica papaya (Papaya) Extract, Glycerin, Jojoba Esters, Aloe Vera", 320),
      p("Amla Strengthening Hair Mask", 5, "hairfall,dullness", 1250, null, "200g", 42, 95, 4.5, "A pre-wash mask of amla, bhringraj and yogurt powder that softens and thickens hair.",
        "Thicker-feeling hair\nAdds natural shine\nReduces seasonal hair fall", "Mix with yogurt or water, apply 30 minutes before washing, once a week.",
        "Emblica officinalis (Amla) Powder, Eclipta alba (Bhringraj), Yogurt Powder, Fenugreek", 130),
      p("Kojic Even-Tone Night Cream", 3, "pigmentation", 1690, 1990, "50g", 28, 170, 4.5, "A night cream with kojic acid and licorice root that works on stubborn marks while you sleep.",
        "Fades the look of old marks\nEvens tone overnight\nNon-irritating strength", "Apply a thin layer at night only. Use sunscreen in the morning.",
        "Aqua, Kojic Acid, Glycyrrhiza glabra (Licorice) Root Extract, Shea Butter, Niacinamide", 300),
      p("Cucumber Cooling Mist", 7, "sensitive,acne", 590, null, "150ml", 75, 205, 4.3, "A cucumber and mint hydrosol that cools sun-warmed, irritated skin in seconds.",
        "Instantly cools and calms\nReduces afternoon redness\nGreat after sun exposure", "Mist over face whenever skin feels hot or tight. Keep refrigerated for extra cooling.",
        "Cucumis sativus (Cucumber) Hydrosol, Mentha (Mint) Water, Glycerin", 180)
    ].map((o) => row("products", o));

    s.customers = [
      row("customers", { name: "Hina Saleem", email: "hina@example.com", phone: "0300-1234567", city: "Lahore" }),
      row("customers", { name: "Usman Tariq", email: "usman@example.com", phone: "0321-7654321", city: "Karachi" })
    ];
    s.coupons = [
      row("coupons", { code: "WELCOME10", percent: 10, active: true }),
      row("coupons", { code: "NOOR20", percent: 20, active: true })
    ];
    s.reviews = [
      row("reviews", { name: "Hina S.", product: 8, rating: 5, text: "The purest rose water I have used — the scent is like fresh petals, not perfume. Sample review for the demo.", status: "Approved" }),
      row("reviews", { name: "Sana K.", product: 7, rating: 4, text: "Ubtan gave me an instant glow before a wedding. Would love a bigger pack. (Sample review)", status: "Approved" }),
      row("reviews", { name: "Ahmed R.", product: 5, rating: 5, text: "No white cast at all, finally a sunscreen made for our skin tones. (Sample review)", status: "Approved" }),
      row("reviews", { name: "Guest", product: 2, rating: 3, text: "Sample pending review awaiting admin approval.", status: "Hidden" })
    ];
    s.posts = [
      row("posts", { title: "5 Pakistani herbs your skin will love", excerpt: "From neem to sandalwood, these kitchen-shelf classics earn their place in skincare.", body: "Neem has been used for centuries to keep skin clear, and modern studies back its antibacterial nature.\n\nSandalwood calms redness and gives our creams their soft, earthy scent. Turmeric, used in ubtan for generations, is a well-known antioxidant.\n\nThe key is dosage and formulation: a herb works best in a balanced recipe, not straight from the spice box.", date: today(-6) }),
      row("posts", { title: "How to layer serums the simple way", excerpt: "Thin to thick, water before oil — a two-minute guide to layering without confusion.", body: "Start with the lightest, water-based product: a hydrating serum on damp skin.\n\nNext comes any treatment serum, like vitamin C in the morning or rosehip at night.\n\nSeal everything with a moisturizer, and sunscreen last in the morning. Two or three products are enough; more layers rarely help.", date: today(-13) }),
      row("posts", { title: "Why we distill our own rose water", excerpt: "A visit to the distillery in Multan, and why single-ingredient matters.", body: "Every bottle of our rose water starts with Rosa damascena petals picked at dawn.\n\nWe distill slowly at low heat so the delicate scent compounds survive. There is nothing else in the bottle — no fragrance, no preservatives.\n\nThat is why it smells like a garden after rain, and why we make it in small batches.", date: today(-21) })
    ];
    s.banners = [
      row("banners", { text: "Free delivery on orders above PKR 3,000 — use code WELCOME10 for 10% off your first order", active: true }),
      row("banners", { text: "New: Kojic Even-Tone Night Cream is now in stock", active: false })
    ];
    s.orders = [
      row("orders", { orderNo: "NO-1001", name: "Hina Saleem", phone: "0300-1234567", address: "House 12, Gulberg III", city: "Lahore",
        payment: "Cash on Delivery", items: "2 x Steam-Distilled Rose Water", subtotal: 1300, discount: 130, shipping: 250, total: 1420, status: "Delivered", reason: "" }),
      row("orders", { orderNo: "NO-1002", name: "Usman Tariq", phone: "0321-7654321", address: "Flat 4B, Clifton", city: "Karachi",
        payment: "JazzCash", items: "1 x Mineral Sunscreen SPF 35", subtotal: 1750, discount: 0, shipping: 250, total: 2000, status: "Pending", reason: "" })
    ];
    s.messages = [
      row("messages", { name: "Fatima Noor", email: "fatima@example.com", subject: "Bulk order", message: "Do you offer discounts for a bridal shower order of 20 ubtan packs?", date: today(-2), status: "New" })
    ];
    s.subscribers = [
      row("subscribers", { email: "hina@example.com", date: today(-5) })
    ];
    s.settings = [
      row("settings", { key: "storeName", value: "Noor Organics" }),
      row("settings", { key: "freeShipAbove", value: "3000" }),
      row("settings", { key: "shipFee", value: "250" })
    ];
    s.auditlog = [
      row("auditlog", { ts: new Date().toISOString(), user: "system", action: "SEED", module: "system", detail: "Sample store data loaded" })
    ];
    return s;
  }

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.products) { db = seed(); save(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  function user() {
    try { return JSON.parse(localStorage.getItem(SES)); } catch (e) { return null; }
  }
  function audit(action, m, detail) {
    db.auditlog.push({
      id: (db.seq.auditlog = (db.seq.auditlog || 0) + 1),
      createdAt: new Date().toISOString(), ts: new Date().toISOString(),
      user: (user() ? user().name : "guest"), action: action, module: m, detail: detail
    });
  }

  function labelOf(m, idv) {
    const def = MODULES[m]; if (!def) return String(idv);
    const rec = (db[m] || []).find((r) => String(r.id) === String(idv));
    if (!rec) return "—";
    return rec[def.refLabel] || ("#" + rec.id);
  }
  function display(m, rec, f) {
    if (f.type === "ref") return labelOf(f.module, rec[f.name]);
    const v = rec[f.name];
    if (v === true) return "Yes"; if (v === false) return "No";
    return v === "" || v == null ? "—" : String(v);
  }

  function list(m, opts) {
    opts = opts || {};
    let rows = (db[m] || []).slice();
    const def = MODULES[m];
    if (opts.search) {
      const q = opts.search.toLowerCase();
      rows = rows.filter((r) => def.fields.some((f) => String(display(m, r, f)).toLowerCase().indexOf(q) !== -1));
    }
    if (opts.filterField && opts.filterVal) {
      rows = rows.filter((r) => String(r[opts.filterField]) === String(opts.filterVal));
    }
    if (opts.sort) {
      const f = def.fields.find((x) => x.name === opts.sort);
      rows.sort((a, b) => {
        let av = f ? display(m, a, f) : a[opts.sort], bv = f ? display(m, b, f) : b[opts.sort];
        if (!isNaN(Number(av)) && !isNaN(Number(bv))) return (Number(av) - Number(bv)) * opts.dir;
        return String(av).localeCompare(String(bv)) * opts.dir;
      });
    }
    const total = rows.length, per = opts.perPage || 8;
    const pages = Math.max(1, Math.ceil(total / per));
    const page = Math.min(Math.max(1, opts.page || 1), pages);
    return { rows: rows.slice((page - 1) * per, page * per), total: total, page: page, pages: pages };
  }
  function get(m, idv) { return (db[m] || []).find((r) => String(r.id) === String(idv)); }
  function all(m) { return (db[m] || []).slice(); }
  function options(m) { return all(m).map((r) => ({ id: r.id, label: r[MODULES[m].refLabel] })); }

  function create(m, obj) {
    obj.id = (db.seq[m] = (db.seq[m] || 0) + 1);
    obj.createdAt = new Date().toISOString();
    db[m].push(obj);
    audit("CREATE", m, JSON.stringify(obj).slice(0, 120));
    save(); return obj;
  }
  function update(m, idv, changes) {
    const rec = get(m, idv); if (!rec) return null;
    Object.assign(rec, changes);
    audit("UPDATE", m, "record #" + idv);
    save(); return rec;
  }
  function remove(m, idv, reason) {
    const rec = get(m, idv); if (!rec) return false;
    if (m === "orders") { /* orders are never erased */
      rec.status = "Cancelled"; rec.reason = reason || "";
      restoreStock(rec);
      audit("CANCEL", m, "order " + rec.orderNo + " — " + (reason || "no reason"));
    } else {
      db[m] = db[m].filter((r) => String(r.id) !== String(idv));
      audit("DELETE", m, "record #" + idv);
    }
    save(); return true;
  }

  /* ---- money + stock rules (single source of truth) ---- */
  function shippingFor(subtotal) {
    const free = Number((all("settings").find((x) => x.key === "freeShipAbove") || {}).value || 3000);
    const fee = Number((all("settings").find((x) => x.key === "shipFee") || {}).value || 250);
    return subtotal >= free ? 0 : fee;
  }
  function couponFor(code) {
    if (!code) return null;
    return all("coupons").find((c) => c.code.toUpperCase() === code.toUpperCase() && c.active) || null;
  }
  function totals(cart, code) {
    const subtotal = cart.reduce((t, l) => t + l.price * l.qty, 0);
    const cp = couponFor(code);
    const discount = cp ? Math.round(subtotal * cp.percent / 100) : 0;
    const shipping = shippingFor(subtotal - discount);
    return { subtotal: subtotal, discount: discount, shipping: shipping, total: subtotal - discount + shipping, coupon: cp };
  }
  function reduceStock(order) {
    // order.items format: "2 x Product Name, 1 x Other"
    String(order.items).split(",").forEach((part) => {
      const mm = part.trim().match(/^(\d+)\s+x\s+(.+)$/i);
      if (!mm) return;
      const qty = Number(mm[1]), name = mm[2].trim();
      const pr = all("products").find((x) => x.name === name);
      if (pr) { pr.stock = Math.max(0, Number(pr.stock) - qty); pr.sold = Number(pr.sold || 0) + qty; }
    });
    save();
  }
  function restoreStock(order) {
    String(order.items).split(",").forEach((part) => {
      const mm = part.trim().match(/^(\d+)\s+x\s+(.+)$/i);
      if (!mm) return;
      const qty = Number(mm[1]), name = mm[2].trim();
      const pr = all("products").find((x) => x.name === name);
      if (pr) { pr.stock = Number(pr.stock) + qty; pr.sold = Math.max(0, Number(pr.sold || 0) - qty); }
    });
    save();
  }

  /* ---- cart & wishlist (persist in localStorage) ---- */
  function cart() { try { return JSON.parse(localStorage.getItem(CART)) || []; } catch (e) { return []; } }
  function setCart(c) { localStorage.setItem(CART, JSON.stringify(c)); refreshBadge(); }
  function wish() { try { return JSON.parse(localStorage.getItem(WISH)) || []; } catch (e) { return []; } }
  function setWish(w) { localStorage.setItem(WISH, JSON.stringify(w)); refreshBadge(); }
  function refreshBadge() {
    const n = cart().reduce((t, l) => t + l.qty, 0);
    document.querySelectorAll("[data-cart-badge]").forEach((b) => { b.textContent = n; b.hidden = !n; });
  }

  function exportJSON() { return JSON.stringify(db, null, 2); }
  function importJSON(text) {
    const d = JSON.parse(text);
    if (!d || !d.products) throw new Error("File does not look like a Noor Organics backup.");
    db = d; save(); return true;
  }
  function resetDemo() { db = seed(); save(); }

  load();
  return { list: list, get: get, all: all, options: options, create: create, update: update, remove: remove,
    display: display, labelOf: labelOf, totals: totals, couponFor: couponFor, reduceStock: reduceStock,
    cart: cart, setCart: setCart, wish: wish, setWish: setWish, refreshBadge: refreshBadge,
    exportJSON: exportJSON, importJSON: importJSON, resetDemo: resetDemo, user: user };
})();