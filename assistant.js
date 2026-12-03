/* The Secretariat Assistant: floating launcher + full-screen chat (demo replies, no backend) */
(function () {
  if (window.__tsAssistant) return;
  window.__tsAssistant = true;

  var KEY = "ts_assistant_chat";
  var css = [
    "#tsa-fab{position:fixed;right:max(20px,env(safe-area-inset-right,0px));bottom:max(20px,env(safe-area-inset-bottom,0px));z-index:9000;display:flex;align-items:center;gap:10px;height:56px;padding:0 22px 0 18px;background:#93402f;color:#fff;border:0;cursor:pointer;font:700 16px/1 'Cabinet Grotesk',system-ui,sans-serif;transition:transform .15s ease,background .15s ease}",
    "#tsa-fab:hover{background:#7d3426;transform:translateY(-2px)}#tsa-fab:focus-visible{outline:3px solid #1b6698;outline-offset:3px}",
    "#tsa-fab svg{width:22px;height:22px;flex:none}",
    "body.tsa-open #tsa-fab{display:none}body.tsa-open{overflow:hidden}",
    "#tsa{position:fixed;inset:0;z-index:99990;display:none;flex-direction:column;background:#f9edeb;color:#000;font-family:'Cabinet Grotesk',system-ui,sans-serif;height:100dvh}",
    "#tsa.tsa-on{display:flex}",
    "#tsa .tsa-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px calc(max(0px,(100vw - 1600px)/2) + max(16px,calc(9.09vw - 47px),env(safe-area-inset-right,0px))) 14px calc(max(0px,(100vw - 1600px)/2) + max(16px,calc(9.09vw - 47px),env(safe-area-inset-left,0px)));background:#1b6698;color:#f9edeb;flex:none}",
    "#tsa .tsa-hd .tsa-ti{display:flex;align-items:center;gap:16px;min-width:0}#tsa .tsa-hd .tsa-lgo{width:132px;height:auto;flex:none;display:block}#tsa .tsa-hd .tsa-ti h2{padding-left:16px;border-left:1px solid rgba(249,237,235,.45)}#tsa .tsa-hd h2{margin:0;font:800 18px/24px 'Cabinet Grotesk',sans-serif;letter-spacing:1.2px;text-transform:uppercase}",
    "#tsa .tsa-hd .tsa-ac{display:flex;gap:10px}",
    "#tsa .tsa-hd button{height:40px;padding:0 16px;background:transparent;color:#f9edeb;border:1.5px solid rgba(249,237,235,.7);cursor:pointer;font:500 15px/1 'Cabinet Grotesk',sans-serif}",
    "#tsa .tsa-hd button:hover{background:rgba(255,255,255,.12)}#tsa .tsa-hd button:focus-visible{outline:3px solid #fff;outline-offset:2px}",
    "#tsa .tsa-ms{flex:1;min-height:0;display:flex;flex-direction:column;overflow-y:auto;overflow-x:hidden;padding:24px max(16px,env(safe-area-inset-right,0px)) 24px max(16px,env(safe-area-inset-left,0px))}",
    "#tsa .tsa-in{max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:14px;flex:1 0 auto;width:100%;box-sizing:border-box}",
    "#tsa .tsa-em{margin:auto;text-align:center;max-width:560px}",
    "#tsa .tsa-em p{margin:0 0 14px;font:400 22px/30px Literata,serif;color:#000}","#tsa .tsa-em p.tsa-nt{margin:0 0 26px;font:400 14px/21px 'Cabinet Grotesk',sans-serif;color:#2e3e41;max-width:520px;margin-left:auto;margin-right:auto}",
    "#tsa .tsa-sg{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}",
    "#tsa .tsa-sg button{padding:12px 16px;background:#f4dcd7;border:0;color:#000;cursor:pointer;font:500 15px/20px 'Cabinet Grotesk',sans-serif;text-align:left}",
    "#tsa .tsa-sg button:hover{background:#e8b6ad}",
    "#tsa .tsa-b{max-width:88%;padding:14px 18px;font:400 17px/26px Literata,serif;white-space:pre-wrap;word-wrap:break-word}",
    "#tsa .tsa-b.tsa-u{align-self:flex-end;background:#2f7aab;color:#fff;font-family:'Cabinet Grotesk',sans-serif;font-weight:500}",
    "#tsa .tsa-b.tsa-a{align-self:flex-start;background:#f4dcd7;color:#000}","#tsa .tsa-b.tsa-a.tsa-ty::after{content:'';display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-.15em;background:#93402f;animation:tsac .8s steps(1) infinite}","@keyframes tsac{50%{opacity:0}}",
    "#tsa .tsa-b a{color:#1b5c82;font-weight:700;text-decoration:underline;text-underline-offset:3px}",
    "#tsa .tsa-b.tsa-t{display:flex;gap:5px;padding:18px}#tsa .tsa-b.tsa-t i{width:8px;height:8px;background:#93402f;border-radius:50%;animation:tsab 1s infinite ease-in-out}#tsa .tsa-b.tsa-t i:nth-child(2){animation-delay:.15s}#tsa .tsa-b.tsa-t i:nth-child(3){animation-delay:.3s}",
    "@keyframes tsab{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}",
    "#tsa .tsa-ft{flex:none;background:#fff;border-top:2px solid #93402f;padding:14px max(16px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}",
    "#tsa form{max-width:820px;margin:0 auto;display:flex;gap:10px}",
    "#tsa input{flex:1;min-width:0;height:52px;padding:0 16px;border:1px solid #d6aaa3;background:#fff;font:400 16px 'Cabinet Grotesk',sans-serif;color:#000;border-radius:0}",
    "#tsa input:focus,#tsa input:focus-visible{outline:none!important;border-color:#93402f}",
    "#tsa form button{height:52px;padding:0 26px;background:#1b6698;color:#fff;border:0;cursor:pointer;font:700 16px 'Cabinet Grotesk',sans-serif;letter-spacing:.04em}",
    "#tsa form button:hover{background:#17557e}#tsa form button:disabled{opacity:.5;cursor:default}",
        "@media(max-width:600px){#tsa .tsa-hd button{white-space:nowrap;padding:0 12px;font-size:14px}#tsa .tsa-hd .tsa-ac{gap:8px}#tsa .tsa-hd h2{font-size:14px!important;line-height:18px!important}#tsa .tsa-hd .tsa-lgo{width:104px}#tsa .tsa-hd .tsa-ti{gap:10px}#tsa .tsa-hd .tsa-ti h2{padding-left:10px}#tsa-fab{height:52px;padding:0 18px 0 14px;font-size:15px}#tsa .tsa-hd h2{font-size:15px;letter-spacing:.8px}#tsa .tsa-b{max-width:94%;font-size:16px;line-height:24px}#tsa .tsa-em p{font-size:18px;line-height:26px}#tsa form button{padding:0 18px}}",
    "#tsa,#tsa *,#tsa-fab,.tsa-dd{box-shadow:none!important;text-shadow:none!important}",
    "@media(prefers-reduced-motion:reduce){#tsa-fab,#tsa .tsa-b.tsa-t i{transition:none;animation:none}}"
  ].join("\n");

  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var NS = "http://www.w3.org/2000/svg";
  function icon() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z");
    s.appendChild(p);
    return s;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var fab = el("button");
  fab.id = "tsa-fab";
  fab.type = "button";
  fab.setAttribute("aria-label", "Open The Secretariat Assistant");
  fab.appendChild(icon());
  fab.appendChild(el("span", "", "Ask AI"));

  var root = el("div");
  root.id = "tsa";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "The Secretariat Assistant");

  var hd = el("div", "tsa-hd");
  var ttl = el("div", "tsa-ti");
  var srcLogo = document.querySelector("header a svg");
  if (srcLogo) { var lg = srcLogo.cloneNode(true); lg.removeAttribute("width"); lg.removeAttribute("height"); lg.setAttribute("class", "tsa-lgo"); lg.setAttribute("aria-hidden", "true"); ttl.appendChild(lg); }
  ttl.appendChild(el("h2", "", "Assistant"));
  hd.appendChild(ttl);
  var ac = el("div", "tsa-ac");
  var bNew = el("button", "", "New chat");
  bNew.type = "button";
  var bClose = el("button", "", "Close");
  bClose.type = "button";
  bClose.setAttribute("aria-label", "Close assistant");
  ac.appendChild(bNew);
  ac.appendChild(bClose);
  hd.appendChild(ac);

  var ms = el("div", "tsa-ms");
  ms.setAttribute("aria-live", "polite");
  var inner = el("div", "tsa-in");
  ms.appendChild(inner);

  var ft = el("div", "tsa-ft");
  var form = el("form");
  var input = el("input");
  input.type = "text";
  input.placeholder = "Ask about news, an officer, or a policy…";
  input.setAttribute("aria-label", "Your question");
  input.autocomplete = "off";
  var send = el("button", "", "Send");
  send.type = "submit";
  form.appendChild(input);
  form.appendChild(send);
  ft.appendChild(form);

  root.appendChild(hd);
  root.appendChild(ms);
  root.appendChild(ft);
  document.body.appendChild(fab);
  document.body.appendChild(root);

  var history = [];
  try { history = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { history = []; }
  var busy = false, lastFocus = null;

  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-40))); } catch (e) {} }
  function scroll() { ms.scrollTop = ms.scrollHeight; }

  function addLinks(box, text) {
    // [label](url) -> safe anchors, everything else plain text
    var re = /\[([^\]]+)\]\(([^)\s]+)\)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) box.appendChild(document.createTextNode(text.slice(last, m.index)));
      var url = m[2];
      if (/^(https?:\/\/|[a-z0-9\-]+\.html)/i.test(url)) {
        var a = el("a", "", m[1]);
        a.href = url;
        if (/^https?:/i.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
        box.appendChild(a);
      } else {
        box.appendChild(document.createTextNode(m[1]));
      }
      last = re.lastIndex;
    }
    if (last < text.length) box.appendChild(document.createTextNode(text.slice(last)));
  }

  function bubble(role, text) {
    var b = el("div", "tsa-b " + (role === "user" ? "tsa-u" : "tsa-a"));
    if (role === "user") b.textContent = text; else addLinks(b, text);
    inner.appendChild(b);
    scroll();
    return b;
  }

  function segs(text) {
    var re = /\[([^\]]+)\]\(([^)\s]+)\)/g, last = 0, m, out = [];
    while ((m = re.exec(text))) {
      if (m.index > last) out.push({ s: text.slice(last, m.index) });
      var ok = /^(https?:\/\/|[a-z0-9\-]+\.html)/i.test(m[2]);
      out.push(ok ? { s: m[1], href: m[2] } : { s: m[1] });
      last = re.lastIndex;
    }
    if (last < text.length) out.push({ s: text.slice(last) });
    return out;
  }

  function typeBubble(text, done) {
    var b = el("div", "tsa-b tsa-a tsa-ty");
    inner.appendChild(b);
    var parts = segs(text), pi = 0, ci = 0, node = null, finished = false, timer = null;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      b.textContent = "";
      addLinks(b, text);
      b.classList.remove("tsa-ty");
      scroll();
      done();
    }
    if (reduce) { finish(); return; }
    b.addEventListener("click", finish);
    var speed = text.length > 220 ? 6 : 11;
    function step() {
      if (finished) return;
      if (pi >= parts.length) { finish(); return; }
      var p = parts[pi];
      if (ci === 0) {
        if (p.href) {
          node = el("a", "", "");
          node.href = p.href;
          if (/^https?:/i.test(p.href)) { node.target = "_blank"; node.rel = "noopener"; }
          b.appendChild(node);
        } else {
          node = document.createTextNode("");
          b.appendChild(node);
        }
      }
      var chunk = p.s.charAt(ci);
      if (node.nodeType === 3) node.nodeValue += chunk; else node.textContent += chunk;
      ci++;
      if (ci >= p.s.length) { pi++; ci = 0; }
      scroll();
      var d = speed + (/[.,;:!?]/.test(chunk) ? 60 : 0) + Math.random() * 10;
      timer = setTimeout(step, d);
    }
    step();
  }

  function empty() {
    inner.textContent = "";
    var em = el("div", "tsa-em");
    em.appendChild(el("p", "", "Ask about The Secretariat's news, a Bureautrack officer, or a policy document."));
    em.appendChild(el("p", "tsa-nt", "Demo assistant: answers are limited to what is on this portal. Avoid entering sensitive personal information; questions and answers may be retained for quality review."));
    var sg = el("div", "tsa-sg");
    ["Who is Shreya Singhal?", "How do I search for an IAS officer?", "What are today's top stories?", "Tell me about Policytrack"].forEach(function (q) {
      var b = el("button", "", q);
      b.type = "button";
      b.addEventListener("click", function () { ask(q); });
      sg.appendChild(b);
    });
    em.appendChild(sg);
    inner.appendChild(em);
  }

  function render() {
    inner.textContent = "";
    if (!history.length) { empty(); return; }
    history.forEach(function (h) { bubble(h.r, h.t); });
  }

  function reply(q) {
    var s = q.toLowerCase();
    if (/shreya|singhal/.test(s))
      return "Shreya Singhal is an IAS officer of the 2020 batch, AGMUT cadre. She is currently Deputy Commissioner, Ganderbal District, Jammu and Kashmir, appointed on 09 Oct 2026, after serving as Managing Director of the J&K Tourism Development Corporation.\n\nSee her full profile: [Shreya Singhal on Bureautrack](officer.html)";
    if (/officer|ias|ips|irs|bureaucrat|posting|cadre|batch|transfer/.test(s))
      return "Bureautrack is The Secretariat's directory of IAS, IPS and IRS officers. Pick a service, optionally a cadre, then search by name, department or batch, for example “Das 1990”.\n\nOpen it here: [Bureautrack](bureautrack.html)";
    if (/polic|scheme|act\b|mission|budget|guideline|steel|health|wind|waste|solar|water|education|housing|tourism|msme|energy|agricultur|transport|skill/.test(s))
      return null;
    if (/news|story|stories|latest|headline|spotlight|today/.test(s))
      return "The home page leads with Spotlight, then Videos, Policy Plunge, From the Corridors and the latest transfers. Start here: [Home](index.html)";
    if (/app|download|play store|app store/.test(s))
      return "The Secretariat app adds Connections, In Recent News, Policy Finder and full IAS profiles. You can find the download links at the bottom of every page.";
    return "I can help with The Secretariat's news, Bureautrack officers and policies. Try asking about an officer by name, how to search Bureautrack, or what is in today's Spotlight.";
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q || busy) return;
    busy = true;
    send.disabled = true;
    if (!history.length) inner.textContent = "";
    history.push({ r: "user", t: q });
    bubble("user", q);
    save();
    var t = el("div", "tsa-b tsa-a tsa-t");
    t.appendChild(el("i"));
    t.appendChild(el("i"));
    t.appendChild(el("i"));
    inner.appendChild(t);
    scroll();
    function finish(a) {
      t.remove();
      history.push({ r: "assistant", t: a });
      save();
      typeBubble(a, function () {
        busy = false;
        send.disabled = false;
        if (root.classList.contains("tsa-on")) input.focus();
      });
    }
    setTimeout(function () {
      var a = reply(q);
      if (a === null) policyAnswer(q, finish); else finish(a);
    }, 650);
  }

  var STOP = /^(the|a|an|of|for|and|or|to|in|on|about|tell|me|give|show|find|what|is|are|was|who|how|do|you|please|policy|policies|scheme|schemes|guidelines|guideline|any|some|related|regarding)$/;
  function policyAnswer(q, cb) {
    function run() {
      var idx = window.TS_POLICY_INDEX || [];
      var tk = q.toLowerCase().split(/[^a-z0-9&+]+/).filter(function (w) { return w.length > 2 && !STOP.test(w); });
      var hits = [];
      if (tk.length) {
        hits = idx.filter(function (p) {
          var hay = (p.name + " " + p.sector + " " + p.geo + " " + p.snip).toLowerCase();
          return tk.some(function (w) { return hay.indexOf(w) > -1; });
        }).map(function (p) {
          var hay = (p.name + " " + p.sector + " " + p.geo).toLowerCase();
          var sc = 0;
          tk.forEach(function (w) { if (hay.indexOf(w) > -1) sc += 2; if (p.name.toLowerCase().indexOf(w) > -1) sc += 3; });
          return { p: p, sc: sc };
        }).sort(function (a, b) { return b.sc - a.sc || b.p.year - a.p.year; });
      }
      if (!hits.length) {
        cb("Policytrack explains government policies section by section: objectives, who benefits, who governs, how much money is behind each one.\n\nSearch by name or sector, for example Steel, Health or Wind power: [Open Policytrack](policytrack.html)");
        return;
      }
      var top = hits.slice(0, 3).map(function (h) { return "• [" + h.p.name + "](policy.html?slug=" + encodeURIComponent(h.p.slug) + ") (" + h.p.year + ", " + (/^(national|india)$/i.test(h.p.geo) ? "Centre" : h.p.geo) + ")"; }).join("\n");
      cb("I found " + hits.length + " polic" + (hits.length === 1 ? "y" : "ies") + " on Policytrack. The closest matches:\n\n" + top + "\n\nSee them all: [Search results](policy-results.html?q=" + encodeURIComponent(tk.join(" ")) + ")");
    }
    if (window.TS_POLICY_INDEX) { run(); return; }
    var sc = document.createElement("script");
    sc.src = "policy-index.js";
    sc.onload = run;
    sc.onerror = function () { cb("I couldn't load the policy list right now. You can search directly on [Policytrack](policytrack.html)."); };
    document.head.appendChild(sc);
  }

  function open() {
    lastFocus = document.activeElement;
    root.classList.add("tsa-on");
    document.body.classList.add("tsa-open");
    render();
    setTimeout(function () { input.focus(); }, 30);
  }
  function close() {
    root.classList.remove("tsa-on");
    document.body.classList.remove("tsa-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus(); else fab.focus();
  }

  fab.addEventListener("click", open);
  bClose.addEventListener("click", close);
  bNew.addEventListener("click", function () {
    history = [];
    save();
    busy = false;
    send.disabled = false;
    render();
    input.value = "";
    input.focus();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value;
    input.value = "";
    ask(v);
  });
  document.addEventListener("keydown", function (e) {
    if (!root.classList.contains("tsa-on")) return;
    if (e.key === "Escape") { close(); return; }
    if (e.key === "Tab") {
      var f = root.querySelectorAll("button,input,a[href]");
      var vis = Array.prototype.filter.call(f, function (n) { return !n.disabled && n.offsetParent !== null; });
      if (!vis.length) return;
      var first = vis[0], lastEl = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    }
  });
})();
