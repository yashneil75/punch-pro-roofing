(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- helpers ---------- */
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  // small seeded random so the shingles look the same every load
  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- the house drawing in the hero ---------- */
  function drawHouse() {
    var svg = document.getElementById("house");
    if (!svg) return;

    var groundY = 420, wallTop = 252, eaveY = 252, ridgeY = 98;
    var wallL = 82, wallR = 518, eaveL = 40, eaveR = 560, ridgeL = 172, ridgeR = 428;

    var defs = el("defs", {}, svg);
    var clip = el("clipPath", { id: "roofClip" }, defs);
    el("polygon", { points: eaveL + "," + eaveY + " " + ridgeL + "," + ridgeY + " " + ridgeR + "," + ridgeY + " " + eaveR + "," + eaveY }, clip);
    var wallClip = el("clipPath", { id: "wallClip" }, defs);
    el("rect", { x: wallL, y: wallTop, width: wallR - wallL, height: groundY - wallTop }, wallClip);
    var glass = el("linearGradient", { id: "glass", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0", "stop-color": "#f7cf8c" }, glass);
    el("stop", { offset: "1", "stop-color": "#e08a45" }, glass);

    // sun
    el("circle", { cx: 498, cy: 92, r: 50, fill: "#d0682e", opacity: ".9", class: "fade-in", style: "animation-delay:2.9s" }, svg);
    el("circle", { cx: 498, cy: 92, r: 72, fill: "none", stroke: "#d0682e", "stroke-opacity": ".25", "stroke-width": 1.5, class: "fade-in", style: "animation-delay:3.1s" }, svg);

    // chimney (behind the roof)
    var ch = el("g", { class: "fade-in", style: "animation-delay:2.7s" }, svg);
    el("rect", { x: 352, y: 70, width: 38, height: 110, fill: "#8e4a26" }, ch);
    el("rect", { x: 346, y: 62, width: 50, height: 12, fill: "#1d2327" }, ch);
    for (var b = 0; b < 8; b++) el("line", { x1: 352, x2: 390, y1: 84 + b * 12, y2: 84 + b * 12, stroke: "#6f3819", "stroke-width": 1.5 }, ch);

    // walls
    var walls = el("g", { class: "fade-in", style: "animation-delay:.1s" }, svg);
    el("rect", { x: wallL, y: wallTop, width: wallR - wallL, height: groundY - wallTop, fill: "#e9e4d8" }, walls);

    // lap siding lines
    var siding = el("g", { "clip-path": "url(#wallClip)" }, svg);
    var i = 0;
    for (var y = wallTop + 14; y < groundY; y += 13, i++) {
      el("line", { x1: wallL, x2: wallR, y1: y, y2: y, stroke: "#c7c0b0", "stroke-width": 2, class: "siding-line", style: "animation-delay:" + (0.3 + i * 0.06).toFixed(2) + "s" }, siding);
      el("line", { x1: wallL, x2: wallR, y1: y + 2, y2: y + 2, stroke: "#f6f2ea", "stroke-width": 1, class: "siding-line", style: "animation-delay:" + (0.3 + i * 0.06).toFixed(2) + "s" }, siding);
    }

    // corner boards
    var trim = el("g", { class: "fade-in", style: "animation-delay:1.1s" }, svg);
    el("rect", { x: wallL, y: wallTop, width: 10, height: groundY - wallTop, fill: "#faf8f3" }, trim);
    el("rect", { x: wallR - 10, y: wallTop, width: 10, height: groundY - wallTop, fill: "#faf8f3" }, trim);

    // windows + door
    var openings = el("g", { class: "fade-in", style: "animation-delay:1.2s" }, svg);
    [[122, 292], [398, 292]].forEach(function (p) {
      el("rect", { x: p[0] - 8, y: p[1] - 8, width: 96, height: 86, fill: "#faf8f3" }, openings);
      el("rect", { x: p[0], y: p[1], width: 80, height: 70, fill: "url(#glass)", class: "window-glow" }, openings);
      el("rect", { x: p[0] + 38, y: p[1], width: 4, height: 70, fill: "#faf8f3" }, openings);
      el("rect", { x: p[0], y: p[1] + 33, width: 80, height: 4, fill: "#faf8f3" }, openings);
      el("rect", { x: p[0] - 12, y: p[1] + 78, width: 104, height: 8, fill: "#1d2327" }, openings);
      // shutters
      el("rect", { x: p[0] - 30, y: p[1] - 8, width: 18, height: 86, fill: "#2b3236" }, openings);
      el("rect", { x: p[0] + 92, y: p[1] - 8, width: 18, height: 86, fill: "#2b3236" }, openings);
    });
    el("rect", { x: 262, y: 304, width: 76, height: 116, fill: "#faf8f3" }, openings);
    el("rect", { x: 270, y: 312, width: 60, height: 108, fill: "#d0682e" }, openings);
    el("rect", { x: 278, y: 322, width: 44, height: 36, fill: "none", stroke: "#a84f1f", "stroke-width": 3 }, openings);
    el("rect", { x: 278, y: 368, width: 44, height: 40, fill: "none", stroke: "#a84f1f", "stroke-width": 3 }, openings);
    el("circle", { cx: 320, cy: 368, r: 3.5, fill: "#f3efe6" }, openings);
    el("path", { d: "M252 304 L300 276 L348 304 Z", fill: "#1d2327" }, openings);

    // soffit / fascia
    var fascia = el("g", { class: "fade-in", style: "animation-delay:1.3s" }, svg);
    el("rect", { x: eaveL, y: eaveY - 2, width: eaveR - eaveL, height: 14, fill: "#faf8f3" }, fascia);
    el("rect", { x: eaveL, y: eaveY + 12, width: eaveR - eaveL, height: 4, fill: "#c7c0b0" }, fascia);

    // shingles, laid from the eave up to the ridge
    var roof = el("g", { "clip-path": "url(#roofClip)" }, svg);
    el("rect", { x: eaveL, y: ridgeY, width: eaveR - eaveL, height: eaveY - ridgeY, fill: "#1b2023" }, roof);
    var shades = ["#2a3034", "#30373b", "#363d42", "#2d3337", "#3b4247", "#262b2f"];
    var rowH = 14, tab = 34, row = 0;
    for (var ry = eaveY - rowH; ry > ridgeY - rowH; ry -= rowH, row++) {
      var g = el("g", { class: "shingle-row", style: "animation-delay:" + (1.45 + row * 0.11).toFixed(2) + "s" }, roof);
      var off = row % 2 ? -tab / 2 : 0;
      for (var x = eaveL - tab + off; x < eaveR; x += tab) {
        el("rect", { x: x + 1, y: ry, width: tab - 2, height: rowH + 1, fill: shades[Math.floor(rand() * shades.length)] }, g);
      }
      el("rect", { x: eaveL, y: ry + rowH - 2, width: eaveR - eaveL, height: 2, fill: "#14181b", opacity: ".55" }, g);
    }
    var lastDelay = 1.45 + row * 0.11;

    // ridge cap
    var ridge = el("g", { class: "fade-in", style: "animation-delay:" + lastDelay.toFixed(2) + "s" }, svg);
    el("rect", { x: ridgeL - 6, y: ridgeY - 8, width: ridgeR - ridgeL + 12, height: 12, fill: "#1d2327" }, ridge);
    el("rect", { x: ridgeL - 6, y: ridgeY - 8, width: ridgeR - ridgeL + 12, height: 3, fill: "#3b4247" }, ridge);

    // ground + shrubs
    el("rect", { x: 0, y: groundY, width: 600, height: 4, fill: "#f3efe6", opacity: ".2" }, svg);
    var shrubs = el("g", { class: "fade-in", style: "animation-delay:1.6s" }, svg);
    [[100, 410, 26], [138, 414, 20], [462, 412, 24], [500, 410, 28], [230, 416, 14], [370, 416, 14]].forEach(function (s) {
      el("circle", { cx: s[0], cy: s[1], r: s[2], fill: "#6f8069" }, shrubs);
      el("circle", { cx: s[0] - s[2] * .3, cy: s[1] - s[2] * .35, r: s[2] * .55, fill: "#9fae9a", opacity: ".55" }, shrubs);
    });
    el("rect", { x: 0, y: groundY + 4, width: 600, height: 40, fill: "#14181b" }, svg);
  }

  /* ---------- nav ---------- */
  function setupNav() {
    var nav = document.getElementById("nav");
    var toggle = nav.querySelector(".nav__toggle");
    var menu = document.getElementById("mobile-menu");
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      menu.hidden = open;
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); }
    });
    var callbar = document.querySelector(".callbar");
    var hero = document.querySelector(".hero");
    function onScroll() {
      nav.classList.toggle("is-scrolled", window.scrollY > 10);
      if (callbar) callbar.classList.toggle("is-visible", window.scrollY > hero.offsetHeight * 0.7);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- reveal on scroll ---------- */
  function setupReveal() {
    var items = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n, idx) {
      // stagger siblings a little
      var sibs = n.parentElement.querySelectorAll(":scope > .reveal");
      var pos = Array.prototype.indexOf.call(sibs, n);
      n.style.transitionDelay = Math.min(pos, 5) * 80 + "ms";
      io.observe(n);
    });
  }

  /* ---------- work photos ---------- */
  function setupWork() {
    var data = window.PUNCH_PRO_PHOTOS || {};
    var pairs = data.beforeAfter || [];
    var photos = data.gallery || [];
    var section = document.getElementById("work");
    if (!pairs.length && !photos.length) {
      document.querySelectorAll("[data-needs-photos]").forEach(function (a) { a.remove(); });
      return;
    }
    section.hidden = false;

    var baList = document.getElementById("ba-list");
    pairs.forEach(function (p) {
      var fig = document.createElement("figure");
      fig.className = "ba reveal";
      fig.innerHTML =
        '<div class="ba__frame">' +
        '<img loading="lazy" alt="Before">' +
        '<img class="ba__after" loading="lazy" alt="After">' +
        '<span class="ba__tag ba__tag--b">Before</span><span class="ba__tag ba__tag--a">After</span>' +
        '<span class="ba__handle"></span>' +
        '<input class="ba__range" type="range" min="0" max="100" value="50" aria-label="Slide to compare before and after">' +
        "</div>" + (p.caption ? "<figcaption></figcaption>" : "");
      var imgs = fig.querySelectorAll("img");
      imgs[0].src = p.before; imgs[1].src = p.after;
      if (p.caption) fig.querySelector("figcaption").textContent = p.caption;
      var frame = fig.querySelector(".ba__frame");
      fig.querySelector(".ba__range").addEventListener("input", function (e) {
        frame.style.setProperty("--pos", e.target.value + "%");
      });
      baList.appendChild(fig);
    });

    var gallery = document.getElementById("gallery");
    var box = document.getElementById("lightbox");
    photos.forEach(function (p) {
      var fig = document.createElement("figure");
      fig.className = "reveal " + (p.size || "");
      fig.tabIndex = 0;
      var img = document.createElement("img");
      img.src = p.src; img.alt = p.alt || p.caption || ""; img.loading = "lazy";
      fig.appendChild(img);
      if (p.caption) {
        var cap = document.createElement("figcaption");
        cap.textContent = p.caption;
        fig.appendChild(cap);
      }
      function open() {
        if (!box.showModal) return;
        box.querySelector("img").src = p.src;
        box.querySelector("img").alt = img.alt;
        box.querySelector(".lightbox__cap").textContent = p.caption || "";
        box.showModal();
      }
      fig.addEventListener("click", open);
      fig.addEventListener("keydown", function (e) { if (e.key === "Enter") open(); });
      gallery.appendChild(fig);
    });
    box.querySelector(".lightbox__close").addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  }

  /* ---------- estimate form: builds a text message ---------- */
  function setupForm() {
    var form = document.getElementById("quote");
    var out = document.getElementById("quote-out");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "phone"].forEach(function (n) {
        var f = form.elements[n];
        var bad = !f.value.trim();
        f.classList.toggle("invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) { out.textContent = "Please add your name and phone number."; return; }
      var needs = Array.prototype.filter.call(form.querySelectorAll('input[name="need"]:checked'), function (c) { return true; })
        .map(function (c) { return c.value; });
      var lines = [
        "Hi Punch Pro, I'd like an estimate.",
        "Name: " + form.elements.name.value.trim(),
        "Phone: " + form.elements.phone.value.trim()
      ];
      if (form.elements.address.value.trim()) lines.push("Address: " + form.elements.address.value.trim());
      if (needs.length) lines.push("Need: " + needs.join(", "));
      if (form.elements.notes.value.trim()) lines.push("Notes: " + form.elements.notes.value.trim());
      var body = lines.join("\n");
      var isPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isPhone) {
        var sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
        window.location.href = "sms:+14792258085" + sep + "body=" + encodeURIComponent(body);
        out.textContent = "Opening your messages app…";
      } else {
        out.innerHTML = "On a computer? Text this to <strong>(479) 225-8085</strong> or read it to us over the phone:";
        var code = document.createElement("code");
        code.textContent = body;
        out.appendChild(code);
        if (navigator.clipboard) navigator.clipboard.writeText(body).then(function () {
          out.insertAdjacentHTML("beforeend", "<small>Copied to your clipboard.</small>");
        }, function () {});
      }
    });
  }

  document.getElementById("yr").textContent = new Date().getFullYear();
  drawHouse();
  setupNav();
  setupWork();
  setupReveal();
  setupForm();
})();
