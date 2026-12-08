/* Portal-styled dropdown list for every <select>. The native select keeps the value, so
   existing code keeps working. Touch devices keep their own native picker. */
(function () {
  "use strict";
  if (window.matchMedia && window.matchMedia("(pointer:coarse)").matches) return;

  var blue = /polic/i.test(location.pathname);
  var accent = blue ? "#154a73" : "#93402f";
  var hover = blue ? "#dbecf3" : "#f4dcd7";
  var edge = blue ? "#b7d2e1" : "#d9b1a9";

  var css = document.createElement("style");
  css.textContent =
    ".tsd{position:fixed;z-index:99980;box-sizing:border-box;background:#fff;border:1px solid " + edge + ";border-top:2px solid " + accent + ";overflow-y:auto;overscroll-behavior:contain;padding:4px 0;font-family:'Cabinet Grotesk',system-ui,sans-serif;outline:0}" +
    ".tsd [role=option]{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 16px;font-size:15px;line-height:20px;font-weight:500;color:#000;cursor:pointer;white-space:nowrap;text-align:left}" +
    ".tsd [role=option].hl{background:" + hover + "}" +
    ".tsd [role=option][aria-selected=true]{font-weight:800;color:" + accent + "}" +
    ".tsd [role=option][aria-selected=true]::after{content:'';flex:none;width:5px;height:10px;border-right:2px solid " + accent + ";border-bottom:2px solid " + accent + ";transform:rotate(45deg) translateY(-2px)}" +
    ".tsd [aria-disabled=true]{opacity:.45;cursor:default}" +
    ".tsd::-webkit-scrollbar{width:8px}.tsd::-webkit-scrollbar-thumb{background:" + edge + "}";
  document.head.appendChild(css);

  var box = null, sel = null, items = [], idx = -1, typed = "", typedTimer = null;

  function anchorOf(s) { return s.closest(".bseg,.pth-for2") || s; }

  function place() {
    if (!box || !sel) return;
    var r = anchorOf(sel).getBoundingClientRect();
    var w = Math.max(r.width, 180);
    box.style.minWidth = w + "px";
    box.style.maxWidth = Math.min(360, window.innerWidth - 16) + "px";
    var below = window.innerHeight - r.bottom - 12, above = r.top - 12;
    var up = below < 220 && above > below;
    box.style.maxHeight = Math.max(160, Math.min(340, up ? above : below)) + "px";
    var bw = box.offsetWidth;
    box.style.left = Math.max(8, Math.min(r.left, window.innerWidth - bw - 8)) + "px";
    box.style.top = (up ? r.top - box.offsetHeight - 4 : r.bottom + 4) + "px";
  }

  function highlight(i, scroll) {
    if (!items.length) return;
    idx = Math.max(0, Math.min(items.length - 1, i));
    items.forEach(function (el, k) { el.classList.toggle("hl", k === idx); });
    box.setAttribute("aria-activedescendant", items[idx].id);
    if (scroll) {
      var el = items[idx];
      if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight;
    }
  }

  function close(refocus) {
    if (!box) return;
    box.remove();
    box = null;
    if (sel) { sel.setAttribute("aria-expanded", "false"); if (refocus) sel.focus(); }
    sel = null;
  }

  function choose(i) {
    var s = sel, o = s && s.options[i];
    if (!o || o.disabled) return;
    var changed = s.selectedIndex !== i;
    s.selectedIndex = i;
    close(true);
    if (changed) {
      s.dispatchEvent(new Event("input", { bubbles: true }));
      s.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function open(s) {
    if (s.disabled) return;
    if (sel === s) { close(true); return; }
    close(false);
    sel = s;
    box = document.createElement("div");
    box.className = "tsd";
    box.setAttribute("role", "listbox");
    box.setAttribute("tabindex", "-1");
    box.setAttribute("aria-label", s.getAttribute("aria-label") || "Options");
    items = Array.prototype.map.call(s.options, function (o, i) {
      var d = document.createElement("div");
      d.id = "tsd-" + i;
      d.setAttribute("role", "option");
      d.setAttribute("aria-selected", i === s.selectedIndex);
      if (o.disabled) d.setAttribute("aria-disabled", "true");
      d.textContent = o.textContent;
      d.addEventListener("mousemove", function () { highlight(i, false); });
      d.addEventListener("click", function () { choose(i); });
      box.appendChild(d);
      return d;
    });
    box.addEventListener("mousedown", function (e) { e.preventDefault(); });
    box.addEventListener("keydown", keys);
    document.body.appendChild(box);
    s.setAttribute("aria-expanded", "true");
    place();
    highlight(Math.max(0, s.selectedIndex), true);
    box.focus({ preventScroll: true });
  }

  function keys(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); highlight(idx + 1, true); }
    else if (e.key === "ArrowUp") { e.preventDefault(); highlight(idx - 1, true); }
    else if (e.key === "Home") { e.preventDefault(); highlight(0, true); }
    else if (e.key === "End") { e.preventDefault(); highlight(items.length - 1, true); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(idx); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === "Tab") { close(true); }
    else if (e.key.length === 1) {
      clearTimeout(typedTimer);
      typed += e.key.toLowerCase();
      typedTimer = setTimeout(function () { typed = ""; }, 600);
      for (var i = 0; i < items.length; i++) {
        if (items[i].textContent.toLowerCase().indexOf(typed) === 0) { highlight(i, true); break; }
      }
    }
  }

  function selectFrom(target) {
    if (!target || !target.closest) return null;
    var s = target.closest("select");
    if (!s) { var l = target.closest("label"); if (l) s = l.querySelector("select"); }
    return s && !s.multiple && !(s.size > 1) ? s : null;
  }

  document.addEventListener("mousedown", function (e) {
    if (e.button !== 0) return;
    if (box && box.contains(e.target)) return;
    var s = selectFrom(e.target);
    if (s) { e.preventDefault(); open(s); } else close(false);
  }, true);

  // a click on a label would otherwise focus the select behind our list
  document.addEventListener("click", function (e) {
    if (selectFrom(e.target)) e.preventDefault();
  }, true);

  document.addEventListener("keydown", function (e) {
    var s = e.target && e.target.tagName === "SELECT" ? e.target : null;
    if (s && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); open(s); }
  }, true);

  window.addEventListener("resize", function () { close(false); });
  window.addEventListener("scroll", function (e) { if (box && e.target !== box) place(); }, true);
})();
