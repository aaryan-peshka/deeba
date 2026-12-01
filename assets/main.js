/* ==========================================================================
   Deeba's Delhi Girl — interactions
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ----------------------------------------------------------------------
     Loader
     ---------------------------------------------------------------------- */
  var loader = document.getElementById("loader");
  var loaderDone = false;

  function finishLoading() {
    if (loaderDone) return;
    loaderDone = true;
    if (loader) loader.classList.add("is-done");
    document.querySelectorAll(".hero .split, .hero .frame").forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  window.addEventListener("load", function () {
    setTimeout(finishLoading, 420);
  });
  setTimeout(finishLoading, 2400); // failsafe if a font or image stalls

  /* ----------------------------------------------------------------------
     Mobile menu — single source of truth, always reversible
     ---------------------------------------------------------------------- */
  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var menu = document.getElementById("site-menu");
  var menuOpen = false;
  var lockedY = 0;
  var mqDesktop = window.matchMedia("(min-width: 1101px)");
  var menuFocusables = menu ? menu.querySelectorAll("a, button") : [];

  function setMenu(open) {
    if (!menu || !burger || menuOpen === open) return;
    menuOpen = open;

    burger.classList.toggle("is-active", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    if (open) menu.setAttribute("aria-hidden", "false");
    if (header) {
      header.classList.toggle("is-menu-open", open);
      header.classList.remove("is-hidden");
    }

    if (open) {
      lockedY = window.pageYOffset || doc.scrollTop || 0;
      var scrollbarGap = Math.max(0, window.innerWidth - doc.clientWidth);
      body.style.top = "-" + lockedY + "px";
      if (scrollbarGap > 0) {
        body.style.width = "calc(100% - " + scrollbarGap + "px)";
        if (header) header.style.width = "calc(100% - " + scrollbarGap + "px)";
      }
      body.classList.add("is-locked");
      var firstLink = menu.querySelector("a");
      if (firstLink) {
        setTimeout(function () {
          firstLink.focus({ preventScroll: true });
        }, 420);
      }
    } else {
      body.classList.remove("is-locked");
      body.style.top = "";
      body.style.width = "";
      if (header) header.style.width = "";
      var prevBehavior = doc.style.scrollBehavior;
      doc.style.scrollBehavior = "auto";
      window.scrollTo(0, lockedY);
      doc.style.scrollBehavior = prevBehavior;
      burger.focus({ preventScroll: true });
      menu.setAttribute("aria-hidden", "true");
    }

    if (menuFocusables.length) {
      menuFocusables.forEach(function (el) {
        el.setAttribute("tabindex", open ? "0" : "-1");
      });
    }
  }

  if (burger) {
    burger.addEventListener("click", function (event) {
      event.preventDefault();
      setMenu(!menuOpen);
    });
  }

  if (menu) {
    // Any link inside the overlay closes it; the anchor itself still navigates.
    menu.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link) {
        setMenu(false);
        return;
      }
      // Tapping the empty backdrop closes the menu.
      if (event.target === menu || event.target.classList.contains("wrap")) setMenu(false);
    });
  }

  // Keep the overlay out of the tab order while it is closed.
  if (menuFocusables.length) {
    menuFocusables.forEach(function (el) { el.setAttribute("tabindex", "-1"); });
  }

  // Click on the header logo while the menu is open: close, then let the link run.
  var brand = document.querySelector(".brand");
  if (brand) {
    brand.addEventListener("click", function () {
      if (menuOpen) setMenu(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menuOpen) setMenu(false);
  });

  function handleDesktop(e) {
    if (e.matches && menuOpen) setMenu(false);
  }
  if (mqDesktop.addEventListener) mqDesktop.addEventListener("change", handleDesktop);
  else if (mqDesktop.addListener) mqDesktop.addListener(handleDesktop);

  /* ----------------------------------------------------------------------
     Header, scroll progress
     ---------------------------------------------------------------------- */
  var progress = document.getElementById("progress");
  var lastY = window.pageYOffset || 0;

  function scrollChrome() {
    var y = window.pageYOffset || doc.scrollTop || 0;

    if (header) {
      header.classList.toggle("is-scrolled", y > 40);
      if (!menuOpen) {
        if (y > 360 && y > lastY + 6) header.classList.add("is-hidden");
        else if (y < lastY - 6 || y < 140) header.classList.remove("is-hidden");
      }
    }

    if (progress) {
      var max = doc.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    }

    lastY = y;
  }

  /* ----------------------------------------------------------------------
     Reveals
     ---------------------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(".reveal, .split, .frame, .footer__word");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ----------------------------------------------------------------------
     Word-by-word scroll lit paragraphs
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-words]").forEach(function (el) {
    var nodes = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var parts = node.textContent.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (!part.trim()) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          var span = document.createElement("span");
          span.className = "w";
          span.textContent = part;
          nodes.push(span);
          frag.appendChild(span);
        });
        el.replaceChild(frag, node);
      }
    });
    el.dataset.wordCount = nodes.length;
  });

  var wordsEls = Array.prototype.slice.call(document.querySelectorAll("[data-words]"));

  function paintWords() {
    var vh = window.innerHeight;
    wordsEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      var words = el.querySelectorAll(".w");
      if (!words.length) return;
      var start = vh * 0.88;
      var span = rect.height + vh * 0.25;
      var p = (start - rect.top) / span;
      p = Math.max(0, Math.min(1, p));
      var lit = Math.ceil(p * words.length);
      for (var i = 0; i < words.length; i++) {
        words[i].classList.toggle("on", i < lit);
      }
    });
  }

  /* ----------------------------------------------------------------------
     Parallax layers
     ---------------------------------------------------------------------- */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));

  function paintParallax() {
    var vh = window.innerHeight;
    var enabled = !reduceMotion && window.innerWidth > 900;
    parallaxEls.forEach(function (el) {
      if (!enabled) {
        el.style.transform = "";
        return;
      }
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -240 || rect.top > vh + 240) return;
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
      var shift = (rect.top + rect.height / 2 - vh / 2) * speed;
      el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    });
  }

  /* ----------------------------------------------------------------------
     Horizontal gallery: vertical scroll drives horizontal travel
     ---------------------------------------------------------------------- */
  var gallery = document.getElementById("gallery");
  var track = document.getElementById("hscrollTrack");
  var galleryBar = document.getElementById("galleryBar");
  var travel = 0;

  function measureGallery() {
    if (!gallery || !track) return;
    if (window.innerWidth <= 900) {
      gallery.style.height = "";
      travel = 0;
      track.style.transform = "";
      if (galleryBar) galleryBar.style.transform = "scaleX(0)";
      return;
    }
    travel = Math.max(0, track.scrollWidth - doc.clientWidth);
    gallery.style.height = window.innerHeight + travel + "px";
  }

  function paintGallery() {
    if (!gallery || !track) return;
    if (travel <= 0 && window.innerWidth > 900) {
      measureGallery();
    }
    if (travel <= 0) return;
    var rect = gallery.getBoundingClientRect();
    var total = gallery.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.max(0, Math.min(1, -rect.top / total));
    track.style.transform = "translate3d(" + (-p * travel).toFixed(1) + "px,0,0)";
    if (galleryBar) galleryBar.style.transform = "scaleX(" + p + ")";
  }

  /* ----------------------------------------------------------------------
     Counters
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (isNaN(target)) return;

    var run = function () {
      if (reduceMotion) {
        el.textContent = target.toFixed(decimals);
        return;
      }
      var start = null;
      var duration = 1500;
      var step = function (now) {
        if (start === null) start = now;
        var p = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals);
      };
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            counterObserver.disconnect();
            run();
          });
        },
        { threshold: 0.6 }
      );
      counterObserver.observe(el);
    } else {
      run();
    }
  });

  /* ----------------------------------------------------------------------
     Ritual accordion + cursor-following preview
     ---------------------------------------------------------------------- */
  var ritualButtons = document.querySelectorAll(".ritual__btn");
  ritualButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".ritual");
      if (!item) return;
      var willOpen = !item.classList.contains("is-open");

      document.querySelectorAll(".ritual").forEach(function (other) {
        if (other === item) return;
        other.classList.remove("is-open");
        var otherBtn = other.querySelector(".ritual__btn");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        var otherPanel = other.querySelector(".ritual__panel");
        if (otherPanel) otherPanel.setAttribute("aria-hidden", "true");
      });

      item.classList.toggle("is-open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      var panel = item.querySelector(".ritual__panel");
      if (panel) panel.setAttribute("aria-hidden", willOpen ? "false" : "true");
    });
  });

  var preview = document.querySelector(".ritual-preview");
  if (preview && finePointer && !reduceMotion) {
    var previewImg = preview.querySelector("img");
    document.querySelectorAll(".ritual").forEach(function (item) {
      var src = item.getAttribute("data-img");
      item.addEventListener("mouseenter", function () {
        if (!src || !previewImg) return;
        previewImg.src = src;
        preview.classList.add("is-on");
      });
      item.addEventListener("mouseleave", function () {
        preview.classList.remove("is-on");
      });
    });
    window.addEventListener(
      "pointermove",
      function (event) {
        if (!preview.classList.contains("is-on")) return;
        preview.style.left = event.clientX + 40 + "px";
        preview.style.top = event.clientY + "px";
      },
      { passive: true }
    );
  }

  /* ----------------------------------------------------------------------
     Reviews rail — drag to scroll (mouse), arrows, snap (touch)
     ---------------------------------------------------------------------- */
  var rail = document.querySelector(".reviews__rail");
  if (rail) {
    var dragging = false;
    var dragStartX = 0;
    var dragStartLeft = 0;

    rail.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true;
      dragStartX = event.clientX;
      dragStartLeft = rail.scrollLeft;
      rail.classList.add("is-dragging");
    });

    rail.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      rail.scrollLeft = dragStartLeft - (event.clientX - dragStartX);
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(function (type) {
      rail.addEventListener(type, function () {
        dragging = false;
        rail.classList.remove("is-dragging");
      });
    });

    var step = function () {
      var card = rail.querySelector(".review");
      return card ? card.getBoundingClientRect().width + 20 : 360;
    };
    var prevBtn = document.getElementById("reviewsPrev");
    var nextBtn = document.getElementById("reviewsNext");
    if (prevBtn) prevBtn.addEventListener("click", function () { rail.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (nextBtn) nextBtn.addEventListener("click", function () { rail.scrollBy({ left: step(), behavior: "smooth" }); });
  }

  /* ----------------------------------------------------------------------
     Today's hours
     ---------------------------------------------------------------------- */
  var today = new Date().getDay(); // 0 = Sunday
  document.querySelectorAll(".hours [data-day]").forEach(function (row) {
    if (parseInt(row.getAttribute("data-day"), 10) === today) row.classList.add("is-today");
  });

  /* ----------------------------------------------------------------------
     Custom cursor (fine pointers only)
     ---------------------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    var dot = document.querySelector(".cursor-dot");
    var ring = document.querySelector(".cursor-ring");
    if (dot && ring) {
      doc.classList.add("has-cursor");
      var mx = window.innerWidth / 2;
      var my = window.innerHeight / 2;
      var rx = mx;
      var ry = my;

      window.addEventListener(
        "pointermove",
        function (event) {
          mx = event.clientX;
          my = event.clientY;
          dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
        },
        { passive: true }
      );

      (function loop() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
        requestAnimationFrame(loop);
      })();

      document.querySelectorAll("a, button, .shot, .review").forEach(function (el) {
        el.addEventListener("mouseenter", function () { doc.classList.add("cursor-hover"); });
        el.addEventListener("mouseleave", function () { doc.classList.remove("cursor-hover"); });
      });
    }
  }

  /* ----------------------------------------------------------------------
     Scroll loop
     ---------------------------------------------------------------------- */
  var ticking = false;

  function onFrame() {
    scrollChrome();
    paintParallax();
    paintWords();
    paintGallery();
    ticking = false;
  }

  function requestFrame() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onFrame);
  }

  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener(
    "resize",
    function () {
      measureGallery();
      requestAnimationFrame(function () {
        measureGallery();
        requestFrame();
      });
    },
    { passive: true }
  );

  if ("ResizeObserver" in window && track) {
    var galleryObserver = new ResizeObserver(function () {
      measureGallery();
      requestFrame();
    });
    galleryObserver.observe(track);
  }
  window.addEventListener("load", function () {
    measureGallery();
    requestFrame();
  });

  measureGallery();
  scrollChrome();
  paintParallax();
  paintWords();
  paintGallery();
})();
