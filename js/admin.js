/* admin.js — admin dashboard with live totals + generic CRUD for all modules. */
const Admin = (function () {
  const { esc, money, toast, modal, closeModal, confirmBox, art } = App;
  const ORDER_STATUS = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

  function guard(main) {
    const s = NOOR.user();
    if (!s || !s.admin) {
      main.innerHTML = '<div class="wrap"><div class="card empty"><h1>Admin area</h1><p>Please log in with the admin checkbox enabled on the <a href="#/login">login page</a> (demo only).</p></div></div>';
      return false;
    }
    return true;
  }

  function route(main, sub) {
    if (!guard(main)) return;
    const mods = Object.keys(MODULES);
    if (!sub || sub === "" || sub === "dashboard") return dashboard(main);
    if (mods.indexOf(sub) !== -1) return crud(main, sub);
    return dashboard(main);
  }

  function dashboard(main) {
    const orders = NOOR.all("orders");
    const revenue = orders.filter((o) => o.status === "Delivered" || o.status === "Confirmed").reduce((t, o) => t + Number(o.total || 0), 0);
    const pending = orders.filter((o) => o.status === "Pending").length;
    const low = NOOR.all("products").filter((p) => Number(p.stock) <= 40);
    const recent = orders.slice(-5).reverse();
    const best = NOOR.all("products").slice().sort((a, b) => Number(b.sold) - Number(a.sold)).slice(0, 5);
    main.innerHTML = '<div class="wrap">' +
      '<div class="banner-cta"><div><strong>Do you want to make this DYNAMIC?</strong><br>This admin panel stores data only in this browser (localStorage). The next step is Python + PostgreSQL with real logins, online payments, many users and a live server.</div>' +
      '<a class="btn btn-accent" href="#/dynamic">See the upgrade path</a></div>' +
      '<div class="page-head"><div><h1>Admin dashboard</h1><p>Every number is calculated live from your saved data.</p></div></div>' +
      '<div class="kpis">' +
      kpi(NOOR.all("products").length, "Products") + kpi(orders.length, "Orders") +
      kpi(money(revenue), "Revenue (confirmed + delivered)") + kpi(pending, "Pending orders") +
      kpi(low.length, "Low-stock items (≤40)") + kpi(NOOR.all("customers").length, "Customers") + "</div>" +
      '<div class="grid-2">' +
      '<div class="card"><h2>Recent orders</h2>' + (recent.length
        ? '<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>' +
          recent.map((o) => "<tr><td>" + esc(o.orderNo) + "</td><td>" + esc(o.name) + "</td><td>" + money(o.total) + "</td><td>" + esc(o.status) + "</td></tr>").join("") + "</tbody></table></div>"
        : "<p class=\"muted\">No orders yet.</p>") + "</div>" +
      '<div class="card"><h2>Best-selling products</h2><ul class="list-plain">' +
      best.map((p) => "<li><span>" + esc(p.name) + '</span><span class="tag info">' + p.sold + " sold</span></li>").join("") + "</ul></div></div></div>";
  }
  function kpi(num, lbl) { return '<div class="kpi"><div class="num">' + num + '</div><div class="lbl">' + lbl + "</div></div>"; }

  function dynamic(main) {
    if (!guard(main)) return;
    main.innerHTML = '<div class="wrap" style="max-width:720px"><h1>Do you want to make this DYNAMIC?</h1>' +
      '<div class="card"><p>Right now this whole store — products, orders, customers, reviews — lives only in <strong>this browser\u2019s localStorage</strong>. That means your data is not shared with anyone else and disappears if the browser data is cleared.</p>' +
      "<h2>The upgrade path</h2><ol>" +
      "<li><strong>Python backend (Flask) + PostgreSQL database</strong> — data moves from the browser to a real database on a server, so it is safe, shared and backed up.</li>" +
      "<li><strong>Real logins and roles</strong> — hashed passwords, admin/staff accounts and protected routes instead of the demo checkbox.</li>" +
      "<li><strong>Online payments</strong> — real JazzCash/EasyPaisa/card integration in sandbox mode, then live keys.</li>" +
      "<li><strong>Many users at once</strong> — customers place real orders while staff manage them from the same live data.</li>" +
      "<li><strong>Live server</strong> — the app is published at a public URL with its own PostgreSQL database.</li></ol>" +
      '<p><a class="btn btn-primary" href="#/admin">Back to dashboard</a></p></div></div>';
  }

  /* ---------- generic CRUD ---------- */
  const st = { search: "", ff: "", fv: "", sort: null, dir: 1, page: 1 };

  function crud(main, key) {
    const def = MODULES[key];
    st.search = ""; st.ff = ""; st.fv = ""; st.sort = null; st.page = 1;
    const fltField = def.fields.find((f) => f.flt);
    const cols = def.fields.slice(0, 5);
    main.innerHTML = '<div class="wrap">' +
      '<p><a href="#/admin">← Dashboard</a></p>' +
      '<div class="admin-side" id="admSide"></div>' +
      '<div class="page-head"><div><h1>' + esc(def.title) + "</h1><p>" +
      (def.readOnly ? "Written automatically by the system. Read-only." : "Full create, read, update and delete for " + esc(def.title.toLowerCase()) + ".") + "</p></div>" +
      (def.readOnly ? "" : '<button class="btn btn-primary" id="addBtn">+ New ' + esc(def.title.replace(/s$/, "")) + "</button>") + "</div>" +
      '<div class="toolbar">' +
      '<input id="aq" type="search" placeholder="Search…" aria-label="Search ' + esc(def.title) + '">' +
      (fltField ? '<select id="aflt" aria-label="Filter"><option value="">All</option>' +
        (fltField.type === "ref" ? NOOR.options(fltField.module).map((o) => '<option value="' + o.id + '">' + esc(o.label) + "</option>").join("")
          : fltField.options.map((o) => "<option>" + esc(o) + "</option>").join("")) + "</select>" : "") +
      "</div><div id=\"aTbl\"></div></div>";
    document.getElementById("admSide").innerHTML = ["dashboard"].concat(Object.keys(MODULES)).map((k) =>
      '<a href="#/admin/' + k + '" class="' + (k === key ? "active" : "") + '">' + (k === "dashboard" ? "Dashboard" : esc(MODULES[k].title)) + "</a>").join("");
    document.getElementById("aq").addEventListener("input", (e) => { st.search = e.target.value; st.page = 1; draw(); });
    const fl = document.getElementById("aflt");
    if (fl && fltField) fl.addEventListener("change", (e) => { st.ff = fltField.name; st.fv = e.target.value; st.page = 1; draw(); });
    const add = document.getElementById("addBtn");
    if (add) add.onclick = () => openForm(key, null);

    function draw() {
      const res = NOOR.list(key, { search: st.search, filterField: st.ff, filterVal: st.fv, sort: st.sort, dir: st.dir, page: st.page });
      const tbl = document.getElementById("aTbl");
      if (!res.total) {
        tbl.innerHTML = '<div class="card empty"><span class="big">📋</span><p><strong>No ' + esc(def.title.toLowerCase()) + " yet.</strong></p><p>" +
          (def.readOnly ? "Entries appear here as the system is used." : "Use the “New” button to add the first record.") + "</p></div>";
        return;
      }
      tbl.innerHTML = '<div class="table-wrap"><table><thead><tr>' +
        cols.map((f) => '<th><button data-s="' + f.name + '">' + esc(f.label) + (st.sort === f.name ? (st.dir > 0 ? " ▲" : " ▼") : "") + "</button></th>").join("") +
        "<th>Actions</th></tr></thead><tbody>" +
        res.rows.map((r) => "<tr>" + cols.map((f) => "<td>" + esc(NOOR.display(key, r, f)) + "</td>").join("") +
          '<td class="actions"><button class="btn btn-sm" data-view="' + r.id + '">View</button>' +
          (def.readOnly ? "" : '<button class="btn btn-sm" data-edit="' + r.id + '">Edit</button>' +
          '<button class="btn btn-sm btn-danger" data-del="' + r.id + '">' + (key === "orders" ? "Cancel" : "Delete") + "</button>") +
          "</td></tr>").join("") +
        '</tbody></table></div><div class="pager"><span>Page ' + res.page + " of " + res.pages + " · " + res.total + " record(s)</span>" +
        '<button class="btn btn-sm" id="aPrev" ' + (res.page <= 1 ? "disabled" : "") + ">Prev</button>" +
        '<button class="btn btn-sm" id="aNext" ' + (res.page >= res.pages ? "disabled" : "") + ">Next</button></div>";
      tbl.querySelectorAll("th button").forEach((b) => b.onclick = () => {
        const f = b.dataset.s; st.dir = st.sort === f ? -st.dir : 1; st.sort = f; draw();
      });
      tbl.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => detail(key, b.dataset.view));
      tbl.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => openForm(key, b.dataset.edit));
      tbl.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => destroy(key, b.dataset.del));
      document.getElementById("aPrev").onclick = () => { st.page--; draw(); };
      document.getElementById("aNext").onclick = () => { st.page++; draw(); };
    }
    draw();
  }

  function fieldHTML(f, rec) {
    const v = rec[f.name] != null ? rec[f.name] : "";
    const id = 'id="af_' + f.name + '"';
    const req = f.required ? " required" : "";
    let input;
    if (f.type === "select") input = "<select " + id + req + '><option value="">— choose —</option>' + f.options.map((o) => "<option " + (v === o ? "selected" : "") + ">" + esc(o) + "</option>").join("") + "</select>";
    else if (f.type === "ref") input = "<select " + id + req + '><option value="">— choose —</option>' + NOOR.options(f.module).map((o) => '<option value="' + o.id + '" ' + (String(v) === String(o.id) ? "selected" : "") + ">" + esc(o.label) + "</option>").join("") + "</select>";
    else if (f.type === "textarea") input = "<textarea " + id + req + ">" + esc(v) + "</textarea>";
    else if (f.type === "checkbox") input = '<input type="checkbox" ' + id + " " + (v ? "checked" : "") + ' style="width:auto;min-height:24px">';
    else input = '<input type="' + (f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "email" ? "email" : "text") + '" ' + id + req + ' value="' + esc(v) + '"' + (f.min != null ? ' min="' + f.min + '"' : "") + ">";
    return '<div class="field"><label for="af_' + f.name + '">' + esc(f.label) + "</label>" + input + '<span class="err"></span></div>';
  }

  function openForm(key, idv) {
    const def = MODULES[key];
    const rec = idv ? NOOR.get(key, idv) : {};
    const editable = def.fields.filter((f) => !f.computed);
    modal("<h2>" + (idv ? "Edit " : "New ") + esc(def.title.replace(/s$/, "")) + "</h2>" +
      '<form id="aFrm" novalidate><div class="row">' + editable.map((f) => fieldHTML(f, rec)).join("") + "</div>" +
      '<div class="form-foot"><button type="button" class="btn" id="aCancel">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + (idv ? "Save changes" : "Create") + "</button></div></form>");
    document.getElementById("aCancel").onclick = closeModal;
    document.getElementById("aFrm").onsubmit = (e) => {
      e.preventDefault();
      const data = {}; let ok = true;
      editable.forEach((f) => {
        const el = document.getElementById("af_" + f.name);
        const wrap = el.closest(".field");
        wrap.classList.remove("invalid");
        const v = f.type === "checkbox" ? el.checked : el.value.trim();
        let err = "";
        if (f.required && (v === "" || v === undefined)) err = f.label + " is required.";
        else if (f.type === "number" && v !== "" && (isNaN(Number(v)) || (f.min != null && Number(v) < f.min))) err = "Enter a number" + (f.min != null ? " ≥ " + f.min : "") + ".";
        else if (f.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) err = "Enter a valid email.";
        if (err) { wrap.classList.add("invalid"); wrap.querySelector(".err").textContent = err; ok = false; }
        data[f.name] = f.type === "number" ? (v === "" ? 0 : Number(v)) : v;
      });
      if (!ok) { toast("Please fix the highlighted fields.", "err"); return; }
      try {
        if (idv) { NOOR.update(key, idv, data); toast("Record updated."); }
        else { NOOR.create(key, data); toast("Record created."); }
        closeModal(); App.route();
      } catch (err) { toast("Could not save: " + err.message, "err"); }
    };
  }

  function detail(key, idv) {
    const def = MODULES[key]; const r = NOOR.get(key, idv);
    let extra = "";
    if (key === "orders") {
      extra = '<div class="field" style="margin-top:12px"><label for="ordStatus">Change status</label><select id="ordStatus">' +
        ORDER_STATUS.map((s) => "<option " + (r.status === s ? "selected" : "") + ">" + s + "</option>").join("") + "</select></div>" +
        '<div class="form-foot"><button class="btn btn-primary" id="ordSave">Save status</button></div>';
    }
    modal("<h2>" + esc(def.title.replace(/s$/, "")) + " detail</h2><dl class=\"dl\" style=\"margin:0\">" +
      def.fields.map((f) => "<div style=\"display:flex;justify-content:space-between;gap:16px;border-bottom:1px dashed var(--border);padding:6px 0\"><dt class=\"muted\">" + esc(f.label) + "</dt><dd style=\"margin:0;font-weight:600;text-align:right\">" + esc(NOOR.display(key, r, f)) + "</dd></div>").join("") +
      "</dl>" + extra + '<div class="form-foot"><button class="btn" id="mClose">Close</button></div>');
    document.getElementById("mClose").onclick = closeModal;
    const sv = document.getElementById("ordSave");
    if (sv) sv.onclick = () => {
      const ns = document.getElementById("ordStatus").value;
      if (ns === "Cancelled" && r.status !== "Cancelled") { closeModal(); destroy(key, idv); return; }
      NOOR.update(key, idv, { status: ns });
      closeModal(); toast("Order status updated."); App.route();
    };
  }

  function destroy(key, idv) {
    const def = MODULES[key];
    if (key === "orders") {
      modal("<h2>Cancel order</h2><p>Orders are never erased. Cancelling restores the product stock and keeps the record with a reason. Please give a reason:</p>" +
        '<div class="field"><label for="ordReason">Reason</label><input id="ordReason" placeholder="e.g. customer changed mind"></div>' +
        '<div class="form-foot"><button class="btn" id="mClose">Keep order</button><button class="btn btn-danger" id="mOk">Cancel order</button></div>');
      document.getElementById("mClose").onclick = closeModal;
      document.getElementById("mOk").onclick = () => {
        const reason = document.getElementById("ordReason").value.trim();
        if (!reason) { toast("A reason is required.", "err"); return; }
        NOOR.remove(key, idv, reason);
        closeModal(); toast("Order cancelled, stock restored."); App.route();
      };
    } else {
      confirmBox("Delete this record?", "This will permanently remove it from this browser.", () => {
        NOOR.remove(key, idv); toast("Record deleted."); App.route();
      });
    }
  }

  /* ---------- data tools (export / import / reset) on dashboard ---------- */
  document.addEventListener("click", (e) => {
    if (e.target.id === "expBtn") {
      const blob = new Blob([NOOR.exportJSON()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "noor-organics-data.json"; a.click();
      toast("Backup downloaded.");
    }
  });

  return { route: route, dashboard: dashboard, dynamic: dynamic };
})();