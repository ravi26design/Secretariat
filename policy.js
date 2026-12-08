/* Policytrack: search engine, typeahead, results page and policy page */
(function () {
  "use strict";
  var IDX = window.TS_POLICY_INDEX || [];
  var STATES = ["Andaman & Nicobar", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli", "Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Pondicherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
  var ALIAS = { pondicherry: ["puducherry"], delhi: ["nct of delhi", "delhi"], "jammu & kashmir": ["jammu and kashmir", "jammu & kashmir"], "andaman & nicobar": ["andaman and nicobar", "andaman & nicobar"] };

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function geoLabel(g) { return /^(national|india)$/i.test(g || "") ? "Centre" : g; }
  function inGeo(p, g) {
    if (!g || g === "All") return true;
    var pg = (p.geo || "").toLowerCase();
    if (g === "Centre") return /^(national|india)$/.test(pg);
    var names = ALIAS[g.toLowerCase()] || [g.toLowerCase()];
    return names.some(function (n) { return pg.indexOf(n) > -1; });
  }
  function tokens(q) { return (q || "").toLowerCase().split(/[^a-z0-9ऀ-ॿ&+]+/).filter(function (t) { return t.length > 0; }); }

  function search(q, g) {
    var tk = tokens(q), out = [];
    IDX.forEach(function (p) {
      if (!inGeo(p, g)) return;
      var name = p.name.toLowerCase();
      var hay = (p.name + " " + geoLabel(p.geo) + " " + p.geo + " " + p.sector + " " + p.type + " " + p.year + " " + p.snip).toLowerCase();
      var score = 0;
      for (var i = 0; i < tk.length; i++) {
        var t = tk[i];
        if (hay.indexOf(t) < 0) return;
        if (name.indexOf(t) > -1) score += new RegExp("\\b" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(name) ? 6 : 4;
        else if ((p.sector + " " + p.geo).toLowerCase().indexOf(t) > -1) score += 3;
        else score += 1;
      }
      if (tk.length && name.indexOf(tk.join(" ")) > -1) score += 8;
      out.push({ p: p, s: score });
    });
    out.sort(function (a, b) { return b.s - a.s || b.p.year - a.p.year; });
    return out.map(function (x) { return x.p; });
  }

  function hi(text, tk) {
    var s = esc(text);
    tk.filter(function (t) { return t.length > 1; }).forEach(function (t) {
      var re = new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      s = s.replace(/(<mark>.*?<\/mark>)|([^<]+)/g, function (m, a, b) { return a ? a : b.replace(re, "<mark>$1</mark>"); });
    });
    return s;
  }
  function metaLine(p) { return [p.year, geoLabel(p.geo), p.sector].filter(Boolean).join(" · "); }
  function resultsUrl(q, g) {
    var u = "policy-results.html", a = [];
    if (q) a.push("q=" + encodeURIComponent(q));
    if (g && g !== "All") a.push("g=" + encodeURIComponent(g));
    return u + (a.length ? "?" + a.join("&") : "");
  }
  function policyUrl(slug) { return "policy.html?slug=" + encodeURIComponent(slug); }

  /* ---------- typeahead ---------- */
  var dd = null;
  function ensureDD() {
    if (dd) return dd;
    dd = el("div", "pt-dd");
    dd.setAttribute("role", "listbox");
    document.body.appendChild(dd);
    return dd;
  }
  function attach(input, opt) {
    if (!input) return;
    var box = ensureDD(), idx = -1, items = [], host = opt.anchor || input;
    input.setAttribute("autocomplete", "off");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    function pos() {
      var r = host.getBoundingClientRect();
      box.style.left = r.left + "px"; box.style.top = (r.bottom + 4) + "px"; box.style.width = r.width + "px";
    }
    function close() { if (box.owner === input) { box.classList.remove("on"); } }
    function render() {
      var q = input.value.trim(), g = opt.geo ? opt.geo() : "All";
      if (!q) { close(); return; }
      box.owner = input;
      var res = search(q, g), tk = tokens(q), h = "";
      items = [];
      if (!res.length) {
        h = '<div class="none">No policies match “' + esc(q) + '”. Try a sector such as Health or Steel.</div>';
      } else {
        h = '<div class="hd">' + res.length + " polic" + (res.length === 1 ? "y" : "ies") + " found</div>";
        res.slice(0, 6).forEach(function (p, i) {
          h += '<a class="it" role="option" data-i="' + i + '" href="' + policyUrl(p.slug) + '"><span class="t">' + hi(p.name, tk) + '</span><span class="m">' + esc(metaLine(p)) + "</span></a>";
          items.push(policyUrl(p.slug));
        });
        if (res.length > 6) h += '<a class="ft" href="' + resultsUrl(q, g) + '">See all ' + res.length + " results →</a>";
      }
      box.innerHTML = h; idx = -1; pos(); box.classList.add("on");
    }
    input.addEventListener("input", render);
    input.addEventListener("focus", function () { if (input.value.trim()) render(); });
    input.addEventListener("keydown", function (e) {
      var els = $$("a.it", box);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!box.classList.contains("on") || box.owner !== input || !els.length) return;
        e.preventDefault();
        idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length;
        els.forEach(function (x, k) { x.classList.toggle("hl", k === idx); });
        els[idx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        if (box.classList.contains("on") && box.owner === input && idx > -1 && items[idx]) { e.preventDefault(); location.href = items[idx]; return; }
        e.preventDefault();
        close();
        if (opt.submit) opt.submit(input.value.trim(), opt.geo ? opt.geo() : "All");
      } else if (e.key === "Escape") close();
    });
    document.addEventListener("click", function (e) { if (box.owner === input && !box.contains(e.target) && e.target !== input) close(); });
    window.addEventListener("resize", function () { if (box.owner === input && box.classList.contains("on")) pos(); });
    window.addEventListener("scroll", function () { if (box.owner === input && box.classList.contains("on")) pos(); }, { passive: true });
  }

  function wireHeader() {
    var form = $("header form.search");
    if (!form || form.dataset.pt) return;
    form.dataset.pt = "1";
    form.classList.add("psearch");
    form.innerHTML =
      '<select class="ps-geo" aria-label="Policies for"><option value="All">All</option><option value="Centre">Centre</option>' + STATES.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("") + "</select>" +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2e3e41" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/></svg>' +
      '<input type="text" placeholder="Search policy by name…" aria-label="Search policies" autocomplete="off">';
    var inp = $("input", form), sel = $(".ps-geo", form);
    var P = new URLSearchParams(location.search);
    if (/policy-results/.test(location.pathname)) { var g = P.get("g"); if (g) sel.value = g; if (P.get("q")) inp.value = P.get("q"); }
    function go() { location.href = resultsUrl(inp.value.trim(), sel.value); }
    attach(inp, { anchor: form, geo: function () { return sel.value; }, submit: go });
    form.addEventListener("submit", function (e) { e.preventDefault(); go(); });
    sel.addEventListener("change", function () { if (inp.value.trim()) inp.dispatchEvent(new Event("input")); else if (/policy-results/.test(location.pathname)) go(); });
  }

  /* ---------- Policytrack home hero ---------- */
  function initHome() {
    var sel = $("#ptGeo"), inp = $("#ptQ"), btn = $("#ptGo");
    if (!sel || !inp) return;
    sel.innerHTML = '<option value="All">All</option><option value="Centre">Centre</option>' + STATES.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
    function go() { location.href = resultsUrl(inp.value.trim(), sel.value); }
    attach(inp, { anchor: $("#ptField"), geo: function () { return sel.value; }, submit: go });
    $("#ptForm").addEventListener("submit", function (e) { e.preventDefault(); go(); });
    if (btn) btn.addEventListener("click", function (e) { e.preventDefault(); go(); });
    $$("#ptTry a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var t = a.textContent.trim();
        if (STATES.indexOf(t) > -1) { sel.value = t; inp.value = ""; location.href = resultsUrl("", t); }
        else { sel.value = "All"; inp.value = t; location.href = resultsUrl(t, "All"); }
      });
    });
    sel.addEventListener("change", function () { if (inp.value.trim()) inp.dispatchEvent(new Event("input")); });
  }

  /* ---------- Results page ---------- */
  function initResults() {
    var app = $("#ptResults");
    if (!app) return;
    var P = new URLSearchParams(location.search);
    var st = { q: P.get("q") || "", g: P.get("g") || "All", sector: P.get("s") || "", year: P.get("y") || "", sort: P.get("o") || "rel", n: 10 };
    var sectors = Array.from(new Set(IDX.map(function (p) { return p.sector; }).filter(Boolean))).sort();
    var years = Array.from(new Set(IDX.map(function (p) { return p.year; }))).sort(function (a, b) { return b - a; });
    app.innerHTML =
      '<div class="pr-head"><div class="pt-eyebrow">POLICYTRACK</div><h1 id="prTitle"></h1><p id="prSub"></p></div>' +
      '<form class="pr-bar" id="prBar" role="search">' +
      '<label class="q">Search<input id="prQ" type="search" placeholder="Search policy by name, sector…" aria-label="Search policies"></label>' +
      '<label>Policies for<select id="prG"><option value="All">All</option><option value="Centre">Centre</option>' + STATES.map(function (s) { return '<option>' + esc(s) + "</option>"; }).join("") + "</select></label>" +
      '<label>Sector<select id="prS"><option value="">All sectors</option>' + sectors.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("") + "</select></label>" +
      '<label>Year<select id="prY"><option value="">Any year</option>' + years.map(function (y) { return "<option>" + y + "</option>"; }).join("") + "</select></label>" +
      '<label>Sort by<select id="prO"><option value="rel">Relevance</option><option value="new">Newest first</option><option value="old">Oldest first</option></select></label>' +
      "</form>" +
      '<div class="pr-chips" id="prChips"></div>' +
      '<div class="pr-count" id="prCount"></div><div class="pr-list" id="prList" aria-live="polite"></div><button class="pr-more" id="prMore" type="button" hidden>Show more policies</button>';
    var q = $("#prQ"), g = $("#prG"), s = $("#prS"), y = $("#prY"), o = $("#prO");
    q.value = st.q; g.value = st.g; s.value = st.sector; y.value = st.year; o.value = st.sort;
    if (!g.value) { g.value = "All"; st.g = "All"; }

    function filtered() {
      var res = search(st.q, st.g);
      if (st.sector) res = res.filter(function (p) { return p.sector === st.sector; });
      if (st.year) res = res.filter(function (p) { return p.year === st.year; });
      if (st.sort === "new") res.sort(function (a, b) { return b.year - a.year; });
      if (st.sort === "old") res.sort(function (a, b) { return a.year - b.year; });
      return res;
    }
    function sync() {
      var a = [];
      if (st.q) a.push("q=" + encodeURIComponent(st.q));
      if (st.g !== "All") a.push("g=" + encodeURIComponent(st.g));
      if (st.sector) a.push("s=" + encodeURIComponent(st.sector));
      if (st.year) a.push("y=" + st.year);
      if (st.sort !== "rel") a.push("o=" + st.sort);
      try { history.replaceState(null, "", location.pathname + (a.length ? "?" + a.join("&") : "")); } catch (e) {}
    }
    function chip(label, clear) {
      var c = el("button", "pr-chip", esc(label) + " <i aria-hidden='true'>×</i>");
      c.type = "button"; c.setAttribute("aria-label", "Remove filter " + label);
      c.addEventListener("click", clear);
      return c;
    }
    function render() {
      sync();
      var res = filtered(), tk = tokens(st.q);
      var title = st.q ? "Results for “" + st.q + "”" : (st.g !== "All" ? "Policies for " + st.g : "All policies");
      $("#prTitle").textContent = title;
      $("#prSub").textContent = "Policy summaries prepared from official government documents.";
      document.title = title + " – Policytrack – The Secretariat";
      var ch = $("#prChips"); ch.innerHTML = "";
      if (st.g !== "All") ch.appendChild(chip("For: " + st.g, function () { st.g = "All"; g.value = "All"; st.n = 10; render(); }));
      if (st.sector) ch.appendChild(chip(st.sector, function () { st.sector = ""; s.value = ""; st.n = 10; render(); }));
      if (st.year) ch.appendChild(chip(st.year, function () { st.year = ""; y.value = ""; st.n = 10; render(); }));
      $("#prCount").innerHTML = "<span>Showing <b>" + Math.min(st.n, res.length) + "</b> of <b>" + res.length + "</b> polic" + (res.length === 1 ? "y" : "ies") + "</span>";
      var list = $("#prList"); list.innerHTML = "";
      if (!res.length) {
        list.innerHTML = '<div class="pr-empty"><h2>No policies found</h2><p>Nothing matches your search and filters. Try fewer filters, or one of these:</p><div class="try"><a href="' + resultsUrl("steel", "All") + '">Steel</a><a href="' + resultsUrl("health", "All") + '">Health</a><a href="' + resultsUrl("wind", "All") + '">Wind power</a><a href="' + resultsUrl("waste", "All") + '">Waste to energy</a><a href="' + resultsUrl("", "Gujarat") + '">Gujarat</a></div></div>';
      } else {
        res.slice(0, st.n).forEach(function (p) {
          var a = el("a", "pr-card");
          a.href = policyUrl(p.slug);
          a.innerHTML = '<div><div class="meta"><span>' + esc(p.year) + "</span><span>" + esc(geoLabel(p.geo)) + "</span>" + (p.sector ? "<span>" + esc(p.sector) + "</span>" : "") + "</div><h2>" + hi(p.name, tk) + "</h2><p>" + esc(p.snip) + '</p></div><span class="go">Read policy →</span>';
          list.appendChild(a);
        });
      }
      $("#prMore").hidden = res.length <= st.n;
    }
    function read() { st.q = q.value.trim(); st.g = g.value; st.sector = s.value; st.year = y.value; st.sort = o.value; st.n = 10; render(); }
    [g, s, y, o].forEach(function (x) { x.addEventListener("change", read); });
    q.addEventListener("input", function () { clearTimeout(q.__t); q.__t = setTimeout(read, 160); });
    $("#prBar").addEventListener("submit", function (e) { e.preventDefault(); read(); });
    $("#prMore").addEventListener("click", function () { st.n += 10; render(); });
    render();
  }

  /* ---------- Policy page ---------- */
  var SECTIONS = [
    ["overview", "Overview", "M12 8v5M12 16h.01M12 21a9 9 0 100-18 9 9 0 000 18z"],
    ["scope", "Scope", "M12 21a9 9 0 100-18 9 9 0 000 18zM12 15a3 3 0 100-6 3 3 0 000 6z"],
    ["provisions", "Provisions", "M7 7h10v10H7zM4 4l3 3M20 4l-3 3M4 20l3-3M20 20l-3-3"],
    ["beneficiaries", "Beneficiaries", "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 8a2.5 2.5 0 110 5M18 15c2 .4 3 2 3 4"],
    ["compliance", "Compliance", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"],
    ["governance", "Governance", "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"],
    ["implementation", "Implementation", "M4 5h4v4H4zM16 15h4v4h-4zM8 7h5a3 3 0 013 3v5"],
    ["resource", "Resource", "M4 7h16v10H4zM12 14a2 2 0 100-4 2 2 0 000 4zM7 10v.01M17 14v.01"],
    ["impact", "Impact", "M4 19V9M10 19V5M16 19v-7M22 19H2"],
    ["document", "Policy Document", "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"],
    ["faq", "FAQ", "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 015 .3c0 1.7-2.5 2-2.5 3.7M12 17h.01"]
  ];
  var ALLOW = { UL: 1, OL: 1, LI: 1, STRONG: 1, B: 1, EM: 1, I: 1, P: 1, BR: 1 };
  function clean(html) {
    var t = document.createElement("template");
    t.innerHTML = html || "";
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 1) {
          if (!ALLOW[c.tagName]) { walk(c); while (c.firstChild) n.insertBefore(c.firstChild, c); n.removeChild(c); return; }
          while (c.attributes.length) c.removeAttribute(c.attributes[0].name);
          walk(c);
        } else if (c.nodeType !== 3) n.removeChild(c);
      });
    })(t.content);
    var d = document.createElement("div"); d.appendChild(t.content);
    return d.innerHTML;
  }
  function toast(msg) {
    var t = $(".pd-toast") || document.body.appendChild(el("div", "pd-toast"));
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t.__t); t.__t = setTimeout(function () { t.classList.remove("on"); }, 1800);
  }
  function svgIcon(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }

  function initPolicy() {
    var app = $("#ptPolicy");
    if (!app) return;
    var slug = new URLSearchParams(location.search).get("slug") || "";
    function miss(msg) {
      app.innerHTML = '<div class="pd-miss"><h1>Policy not found</h1><p>' + esc(msg || "We couldn’t find that policy.") + '</p><a class="pd-btn" href="policytrack.html">Search policies</a></div>';
      document.title = "Policy not found – Policytrack – The Secretariat";
    }
    if (!/^[a-z0-9\-]+$/i.test(slug)) { miss(); return; }
    // a script tag, not fetch, so it also works when the page is opened from a folder
    var data = document.createElement("script");
    data.src = "policies/" + slug + ".js";
    data.onload = function () { if (window.TS_POLICY) render(window.TS_POLICY); else miss(); };
    data.onerror = function () { miss(); };
    document.head.appendChild(data);

    function render(p) {
      document.title = (p.name.indexOf(p.year) > -1 ? p.name : p.name + " " + p.year) + " – " + geoLabel(p.geo) + " – Policytrack – The Secretariat";
      var secs = SECTIONS.filter(function (s) {
        if (s[0] === "document") return true;
        if (s[0] === "faq") return p.faq && p.faq.length;
        return true;
      });
      var pdfUrl = p.pdf ? "https://api.thesecretariat.in/the-secretariat-api/public/file/download-content-attachment?fileId=" + encodeURIComponent(p.pdf) : "";
      var h = "";
      h += '<nav class="pt-crumb" aria-label="Breadcrumb"><a href="policytrack.html">Policytrack</a><span class="sep">›</span><a href="' + resultsUrl("", geoLabel(p.geo) === "Centre" ? "Centre" : p.geo.split(",")[0].trim()) + '">' + esc(geoLabel(p.geo)) + '</a><span class="sep">›</span><span class="cur">' + esc(p.name) + "</span></nav>";
      h += '<div class="pd-body"><div class="pd-side"><header class="pd-top"><span class="pd-emb">' + svgIcon("M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18") + '</span><h1>' + esc(p.name) + "</h1>";
      h += '<p class="pd-meta"><span>' + esc(p.year) + "</span><span>" + esc(geoLabel(p.geo)) + "</span><span>" + esc(p.type) + "</span></p>" + (p.sector ? '<p class="pd-chip">' + esc(p.sector) + "</p>" : "") + "</header>";
      h += '<div class="pd-act">' + (pdfUrl ? '<a class="pd-btn" href="' + pdfUrl + '" target="_blank" rel="noopener">' + svgIcon("M12 3v12M7 10l5 5 5-5M5 21h14") + "Original document</a>" : "") + '<button class="pd-btn o" id="pdCopy" type="button">' + svgIcon("M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1") + 'Copy link</button><button class="pd-btn o" id="pdPrint" type="button">' + svgIcon("M7 9V3h10v6M7 17H5v-6h14v6h-2M7 14h10v7H7z") + "Print</button></div>";
      h += '<aside class="pd-nav" aria-label="Sections"><h3>Sections</h3><ol>' + secs.map(function (s) { return '<li><a href="#pd-' + s[0] + '" data-s="' + s[0] + '"><i>' + svgIcon(s[2]) + "</i>" + (s[0] === "faq" ? "Frequently Asked Questions" : s[1]) + "</a></li>"; }).join("") + '</ol></aside></div><div class="pd-main">';
      secs.forEach(function (s) {
        h += '<section class="pd-sec" id="pd-' + s[0] + '"><h2>' + svgIcon(s[2]) + s[1] + "</h2>";
        if (s[0] === "document") {
          h += '<div class="pd-card pd-doc"><p>' + (pdfUrl ? "Read the original government document for authoritative wording before relying on any detail." : "The original document is not available for this policy.") + "</p>" + (pdfUrl ? '<a class="pd-btn" href="' + pdfUrl + '" target="_blank" rel="noopener">' + svgIcon("M12 3v12M7 10l5 5 5-5M5 21h14") + "Open PDF</a>" : "") + "</div>";
        } else if (s[0] === "faq") {
          h += '<div class="pd-fh"><span>' + p.faq.length + (p.faq.length === 1 ? " QUESTION" : " QUESTIONS") + ' ANSWERED</span><button type="button" id="pdAll">Expand all</button></div>';
          h += '<div class="pd-faq">' + p.faq.map(function (f, i) {
            return '<div class="pd-q' + (i === 0 ? " open" : "") + '"><button type="button" aria-expanded="' + (i === 0) + '"><span class="n">' + ("0" + (i + 1)).slice(-2) + '</span><span class="t">' + esc(f.q) + '</span><span class="c"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></button><div class="a"><p>' + esc(f.a) + "</p></div></div>";
          }).join("") + "</div>";
        } else {
          var c = clean((p.s || {})[s[0]]);
          h += '<div class="pd-card">' + (c ? c : '<p class="none">No details available for this section.</p>') + "</div>";
        }
        h += "</section>";
      });
      h += '<p class="pd-note"><b>Data source and disclaimer</b>Policy summaries are prepared from official government documents. Discrepancies in data from government sources may exist. Always refer to the original policy document for authoritative wording before relying on any detail.</p></div></div>';
      var rel = IDX.filter(function (x) { return x.slug !== p.slug && (x.sector === p.sector || x.geo === p.geo); }).sort(function (a, b) { return (b.sector === p.sector) - (a.sector === p.sector) || b.year - a.year; }).slice(0, 3);
      app.innerHTML = '<div class="pt-wrap">' + h + "</div>" + (rel.length ? '<section class="pd-rel"><div class="pt-wrap"><div class="pt-eyebrow">MORE POLICIES' + (p.sector ? " IN " + esc(p.sector) : "") + '</div><div class="pr-list">' + rel.map(function (x) { return '<a class="pr-card" href="' + policyUrl(x.slug) + '"><div><div class="meta"><span>' + esc(x.year) + "</span><span>" + esc(geoLabel(x.geo)) + "</span></div><h2>" + esc(x.name) + "</h2></div></a>"; }).join("") + "</div></div></section>" : "");

      $$(".pd-q button", app).forEach(function (b) { b.addEventListener("click", function () { var q = b.parentNode, o = q.classList.toggle("open"); b.setAttribute("aria-expanded", o); }); });
      var all = $("#pdAll", app), qs = $$(".pd-q", app);
      function allLabel() { if (all) all.textContent = qs.every(function (q) { return q.classList.contains("open"); }) ? "Collapse all" : "Expand all"; }
      if (all) {
        all.addEventListener("click", function () {
          var o = all.textContent === "Expand all";
          qs.forEach(function (q) { q.classList.toggle("open", o); $("button", q).setAttribute("aria-expanded", o); });
          allLabel();
        });
        qs.forEach(function (q) { $("button", q).addEventListener("click", function () { setTimeout(allLabel, 0); }); });
        allLabel();
      }
      $("#pdCopy", app).addEventListener("click", function () {
        var u = location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { toast("Link copied"); }, function () { toast("Copy failed"); });
        else { var t = document.createElement("textarea"); t.value = u; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast("Link copied"); } catch (e) { toast("Copy failed"); } t.remove(); }
      });
      $("#pdPrint", app).addEventListener("click", function () { window.print(); });
      var links = {}; $$(".pd-nav a", app).forEach(function (a) { links[a.dataset.s] = a; });
      var cur = "";
      function setOn(id) {
        if (id === cur) return; cur = id;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle("on", k === id); });
        if (innerWidth <= 1000) { var ol = links[id].closest("ol"); ol.scrollTo({ left: links[id].parentNode.offsetLeft - ol.offsetLeft - 16, behavior: "smooth" }); }
      }
      Object.keys(links).forEach(function (k) {
        links[k].addEventListener("click", function (e) {
          e.preventDefault();
          document.getElementById("pd-" + k).scrollIntoView({ behavior: "smooth", block: "start" });
          try { history.replaceState(null, "", "#pd-" + k); } catch (er) {}
        });
      });
      var secEls = $$(".pd-sec", app), ticking = false;
      function spy() {
        ticking = false;
        var id = secEls[0].id.slice(3);
        secEls.forEach(function (x) { if (x.getBoundingClientRect().top <= 160) id = x.id.slice(3); });
        setOn(id);
      }
      window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
      spy();
      if (/^#pd-[a-z]+$/.test(location.hash)) { var t = document.querySelector(location.hash); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
    }
  }

  function boot() { wireHeader(); initHome(); initResults(); initPolicy(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.TSPolicy = { search: search, resultsUrl: resultsUrl, policyUrl: policyUrl };
})();
