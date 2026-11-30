(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- split headings into words for the slide-up reveal ---------- */
  $$("[data-split]").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + "</span></span>";
    }).join(" ");
  });

  /* ---------- reveal on scroll ---------- */
  var revealTargets = $$("[data-split], [data-reveal], .hero, .svc, .contact, .crosshair, .about__year");
  if (reduce || !("IntersectionObserver" in window)) {
    revealTargets.forEach(function (n) { n.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    revealTargets.forEach(function (n) { io.observe(n); });
  }

  /* ---------- header colour follows the section underneath ---------- */
  var header = $("#header");
  var themed = $$("main [data-theme], footer[data-theme]");
  var callbar = $(".callbar");
  var hero = $(".hero");
  function onScroll() {
    var probe = 32, current = "light";
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe && !themed[i].hidden) { current = themed[i].getAttribute("data-theme"); }
    }
    header.setAttribute("data-theme", current);
    if (callbar) callbar.classList.toggle("is-visible", window.scrollY > hero.offsetHeight * .6);
    updateDrawing();
  }

  /* ---------- menu ---------- */
  var menu = $("#menu"), openBtn = $("#menu-open");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) setTimeout(function () { $(".menu__close").focus(); }, 50);
    else openBtn.focus({ preventScroll: true });
  }
  openBtn.addEventListener("click", function () { setMenu(true); });
  $$("[data-close]", menu).forEach(function (b) { b.addEventListener("click", function () { setMenu(false); }); });
  $$(".menu__links a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false); });

  /* ---------- exploded roof drawing ---------- */
  var drawing = $("#drawing"), layersSec = $("#layers"), steps = $$("#layer-steps li"), tbStep = $("#tb-step");
  var layerGroups = [], labelGroups = [];
  var LAYERS = [
    { name: "Roof deck", kind: "deck", t: 12 },
    { name: "Ice & water barrier", kind: "ice", t: 3 },
    { name: "Underlayment", kind: "under", t: 3 },
    { name: "Drip edge", kind: "drip", t: 9 },
    { name: "Shingles", kind: "shingle", t: 5 },
    { name: "Ridge vent", kind: "ridge", t: 8 }
  ];
  var U = [277, 160], V = [-190, 110];   // isometric axes: along the roof, down the slope
  function P(o, a, b) { return [o[0] + U[0] * a + V[0] * b, o[1] + U[1] * a + V[1] * b]; }
  function pts(list) { return list.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }

  function buildDrawing() {
    if (!drawing) return;
    drawing.setAttribute("viewBox", "0 0 760 620");
    var O = [250, 0];
    LAYERS.forEach(function (L, i) {
      var g = svg("g", { class: "layer" }, drawing);
      // which part of the plane this layer covers: [u0,u1] along, [v0,v1] down-slope
      var a0 = 0, a1 = 1, b0 = 0, b1 = 1;
      if (L.kind === "ice") { b0 = .68; }
      if (L.kind === "drip") { b0 = .94; }
      if (L.kind === "ridge") { a0 = .04; a1 = .96; b1 = .09; }
      var T = P(O, a0, b0), R = P(O, a1, b0), B = P(O, a1, b1), Lp = P(O, a0, b1);
      var t = L.t;
      // side faces (thickness)
      svg("polygon", { class: "face", points: pts([Lp, B, [B[0], B[1] + t], [Lp[0], Lp[1] + t]]) }, g);
      svg("polygon", { class: "face", points: pts([B, R, [R[0], R[1] + t], [B[0], B[1] + t]]) }, g);
      var top = svg("polygon", { class: "face top", points: pts([T, R, B, Lp]) }, g);
      top.dataset.i = i;

      var h = svg("g", { class: "hatch" }, g);
      function lineUV(ua, va, ub, vb, extra) {
        var p1 = P(O, ua, va), p2 = P(O, ub, vb);
        var a = { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] };
        for (var k in extra || {}) a[k] = extra[k];
        svg("line", a, h);
      }
      var s;
      if (L.kind === "deck") {
        [.25, .5, .75].forEach(function (v) { lineUV(0, v, 1, v); });
        for (var r = 0; r < 4; r++) {
          var off = r % 2 ? .25 : 0;
          for (s = off + .5; s < 1; s += .5) lineUV(s, r * .25, s, r * .25 + .25);
        }
      }
      if (L.kind === "ice") {
        for (s = .02; s < 1; s += .035) lineUV(s, .68, s + .06, 1);
      }
      if (L.kind === "under") {
        for (s = .1; s < 1; s += .1) lineUV(0, s, 1, s, { "stroke-dasharray": "6 5" });
      }
      if (L.kind === "drip") {
        lineUV(0, .97, 1, .97);
      }
      if (L.kind === "shingle") {
        var course = 0;
        for (s = .07; s < 1; s += .07, course++) {
          lineUV(0, s, 1, s);
          var o2 = course % 2 ? .04 : 0;
          for (var u = o2 + .04; u < 1; u += .08) lineUV(u, s - .07, u, s);
        }
      }
      if (L.kind === "ridge") {
        for (s = .08; s < .96; s += .03) lineUV(s, .02, s, .07);
      }

      // label with leader line
      var lab = svg("g", { class: "label" }, drawing);
      // every label sits at the same height relative to its layer, so they never collide
      var anchor = P(O, a1, (b0 + b1) / 2), ly = P(O, 1, .5)[1];
      svg("polyline", { class: "ln", points: pts([[anchor[0] + 4, anchor[1]], [566, ly], [590, ly]]) }, lab);
      svg("rect", { class: "solid", x: anchor[0], y: anchor[1] - 2, width: 4, height: 4 }, lab);
      var tx = svg("text", { class: "lbl", x: 598, y: ly + 4.5 }, lab);
      var n = svg("tspan", { class: "lbl-n" }, tx); n.textContent = "0" + (i + 1) + "  ";
      var nm = svg("tspan", {}, tx); nm.textContent = L.name;

      layerGroups.push(g);
      labelGroups.push(lab);
    });
    updateDrawing();
  }

  var lastStep = -2;
  function updateDrawing() {
    if (!layerGroups.length) return;
    var vh = window.innerHeight, p;
    var sticky = getComputedStyle($(".layers__sticky")).position === "sticky";
    if (sticky) {
      var r = layersSec.getBoundingClientRect();
      p = clamp(-r.top / (r.height - vh), 0, 1);
    } else {
      var d = drawing.getBoundingClientRect();
      p = clamp((vh * .85 - d.top) / (d.height + vh * .2), 0, 1);
    }
    if (reduce) p = 1;
    var e = ease(clamp(p / .5, 0, 1));
    var gap = 56, n = LAYERS.length;
    layerGroups.forEach(function (g, i) {
      // collapsed (e=0): every layer sits at y=150; exploded (e=1): spread from 300 up to 20
      var y = 150 + e * (150 - i * gap);
      g.setAttribute("transform", "translate(0," + y.toFixed(1) + ")");
      labelGroups[i].setAttribute("transform", "translate(0," + y.toFixed(1) + ")");
      var lo = clamp((e - .25 - i * .08) / .3, 0, 1);
      labelGroups[i].style.opacity = lo;
    });
    var step = p < .5 ? -1 : Math.min(n - 1, Math.floor((p - .5) / .5 * n));
    if (sticky === false && p >= .95) step = -1;
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach(function (li, i) { li.classList.toggle("on", step === -1 ? e > .98 : i === step); });
      layerGroups.forEach(function (g, i) {
        var topFace = g.querySelector(".top");
        topFace.style.fill = i === step ? "rgb(255 89 73 / .22)" : "";
      });
      tbStep.textContent = step >= 0 ? "0" + (step + 1) : "00";
    }
  }

  /* ---------- crosshair ---------- */
  function setupCrosshair() {
    var box = $("#crosshair");
    if (!box) return;
    var xl = $(".ch__x", box), yl = $(".ch__y", box);
    var hovering = false, visible = false, t0 = performance.now();
    function place(px, py) {
      var w = box.clientWidth, h = box.clientHeight;
      px = clamp(px, 0, w); py = clamp(py, 0, h);
      box.style.setProperty("--cx", px + "px");
      box.style.setProperty("--cy", py + "px");
      xl.textContent = "X: " + Math.round(px);
      yl.textContent = "Y: " + Math.round(py);
    }
    box.addEventListener("pointermove", function (e) {
      hovering = true;
      var r = box.getBoundingClientRect();
      place(e.clientX - r.left, e.clientY - r.top);
    });
    box.addEventListener("pointerleave", function () { hovering = false; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) tick(); }).observe(box);
    }
    function tick() {
      if (!visible) return;
      if (!hovering && !reduce) {
        var t = (performance.now() - t0) / 1000;
        var w = box.clientWidth, h = box.clientHeight;
        place(w * (.55 + .3 * Math.sin(t * .35)), h * (.5 + .3 * Math.sin(t * .5 + 1)));
      }
      requestAnimationFrame(tick);
    }
    place(box.clientWidth * .6, box.clientHeight * .55);
  }

  /* ---------- typing headline ---------- */
  function setupTyping() {
    var el = $("#type-target");
    if (!el || reduce || !("IntersectionObserver" in window)) return;
    var full = el.getAttribute("data-text");
    el.parentElement.setAttribute("aria-label", full);
    el.setAttribute("aria-hidden", "true");
    el.textContent = "";
    el.classList.add("typing");
    var ob = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      ob.disconnect();
      var i = 0;
      (function type() {
        el.textContent = full.slice(0, ++i);
        if (i < full.length) setTimeout(type, full[i - 1] === "?" || full[i - 1] === "." ? 380 : 32 + Math.random() * 40);
      })();
    }, { threshold: .6 });
    ob.observe(el.parentElement);
  }

  /* ---------- work carousel (fills from photos.js) ---------- */
  function setupWork() {
    var data = window.PUNCH_PRO_PHOTOS || {};
    var pairs = data.beforeAfter || [], photos = data.gallery || [];
    if (!pairs.length && !photos.length) {
      $$("[data-needs-photos]").forEach(function (n) { n.remove(); });
      return;
    }
    var sec = $("#work"), track = $("#work-track");
    sec.hidden = false;
    var total = pairs.length + photos.length, idx = 0;
    function tagFor(i) { return "P" + String(i + 1).padStart(3, "0"); }
    pairs.forEach(function (p, i) {
      var f = document.createElement("figure");
      f.className = "slide";
      f.innerHTML = '<img alt="Before" loading="lazy"><div class="ba__after"><img alt="After" loading="lazy"></div><span class="ba__handle"></span><input class="ba__range" type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after"><span class="slide__tag"></span><figcaption></figcaption>';
      var imgs = f.querySelectorAll("img");
      imgs[0].src = p.before; imgs[1].src = p.after;
      f.querySelector(".slide__tag").textContent = tagFor(i) + " · Before / After";
      f.querySelector("figcaption").textContent = p.caption || "";
      f.querySelector(".ba__range").addEventListener("input", function (e) { f.style.setProperty("--pos", e.target.value + "%"); });
      track.appendChild(f);
    });
    photos.forEach(function (p, j) {
      var f = document.createElement("figure");
      f.className = "slide";
      var img = document.createElement("img");
      img.src = p.src; img.alt = p.alt || p.caption || ""; img.loading = "lazy";
      f.appendChild(img);
      var tag = document.createElement("span"); tag.className = "slide__tag"; tag.textContent = tagFor(pairs.length + j); f.appendChild(tag);
      if (p.caption) { var c = document.createElement("figcaption"); c.textContent = p.caption; f.appendChild(c); }
      track.appendChild(f);
    });
    var count = $("#work-count");
    function pad(n) { return String(n).padStart(2, "0"); }
    function upd() { idx = Math.round(track.scrollLeft / track.clientWidth); count.textContent = pad(idx + 1) + " / " + pad(total); }
    track.addEventListener("scroll", upd, { passive: true });
    $("#work-prev").addEventListener("click", function () { track.scrollTo({ left: Math.max(0, idx - 1) * track.clientWidth, behavior: "smooth" }); });
    $("#work-next").addEventListener("click", function () { track.scrollTo({ left: ((idx + 1) % total) * track.clientWidth, behavior: "smooth" }); });
    upd();
  }

  /* ---------- estimate form: builds a text message ---------- */
  function setupForm() {
    var form = $("#quote"), out = $("#quote-out");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "phone"].forEach(function (n) {
        var f = form.elements[n], bad = !f.value.trim();
        f.classList.toggle("invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) { out.textContent = "Please add your name and phone number."; return; }
      var needs = $$('input[name="need"]:checked', form).map(function (c) { return c.value; });
      var v = function (n) { return form.elements[n].value.trim(); };
      var lines = ["Hi Punch Pro, I'd like an estimate.", "Name: " + v("name"), "Phone: " + v("phone")];
      if (v("address")) lines.push("Address: " + v("address"));
      if (needs.length) lines.push("Need: " + needs.join(", "));
      if (v("notes")) lines.push("Notes: " + v("notes"));
      var body = lines.join("\n");
      var ua = navigator.userAgent;
      if (/Android|iPhone|iPad|iPod/i.test(ua)) {
        window.location.href = "sms:+14792258085" + (/iPhone|iPad|iPod/i.test(ua) ? "&" : "?") + "body=" + encodeURIComponent(body);
        out.textContent = "Opening your messages app…";
      } else {
        out.textContent = "On a computer? Text this to (479) 225-8085, or call and read it to us:";
        var pre = document.createElement("pre"); pre.textContent = body; out.appendChild(pre);
        if (navigator.clipboard) navigator.clipboard.writeText(body).then(function () {
          out.appendChild(document.createTextNode("Copied to your clipboard."));
        }, function () {});
      }
    });
  }

  $("#yr").textContent = new Date().getFullYear();
  buildDrawing();
  setupCrosshair();
  setupTyping();
  setupWork();
  setupForm();
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
