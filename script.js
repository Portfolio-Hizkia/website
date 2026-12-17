/* ==========================================================================
   Hizkia Gerald Garibaldi — Product Manager Portfolio Interactivity
   - Scroll progress & navbar glass elevation
   - Active section spy & mobile navigation drawer
   - IntersectionObserver reveal & impact number count-up
   - Project card spotlight & subtle magnetic CTA feedback
   - Subtle background constellation network canvas
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* 1. Navbar Elevation, Mobile Menu & Scroll Progress */
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navLinksContainer = document.getElementById("navLinks");
  const navLinks = navLinksContainer
    ? Array.from(navLinksContainer.querySelectorAll("a"))
    : [];
  const scrollProgress = document.getElementById("scrollProgress");

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = pct.toFixed(2) + "%";
    }
    if (nav) {
      nav.classList.toggle("scrolled", scrollTop > 24);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (navToggle && navLinksContainer) {
    navToggle.addEventListener("click", function () {
      const isOpen = navLinksContainer.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.textContent = isOpen ? "Close" : "Menu";
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        navLinksContainer.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.textContent = "Menu";
      });
    });

    document.addEventListener("click", function (e) {
      if (
        navLinksContainer.classList.contains("open") &&
        !navLinksContainer.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        navLinksContainer.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.textContent = "Menu";
      }
    });
  }

  /* 2. Active Section Highlighting in Navbar */
  const trackedSections = navLinks
    .map(function (link) {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const activeId = "#" + entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === activeId
              );
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    trackedSections.forEach(function (sec) {
      spyObserver.observe(sec);
    });
  }

  /* 3. Scroll Reveal & Metric Count-Up */
  function animateCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);

    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = current.toFixed(decimals);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toFixed(decimals);
      }
    }

    requestAnimationFrame(tick);
    setTimeout(function () {
      el.textContent = target.toFixed(decimals);
    }, duration + 120);
  }

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            entry.target
              .querySelectorAll(".count-up")
              .forEach(animateCounter);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
    document.querySelectorAll(".count-up").forEach(animateCounter);
  }

  /* 4. Project Card Cursor Spotlight */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".tilt-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
      });
    });
  }

  /* 5. Copy-Friendly Contact Buttons (Selectable Text + Clickable Button) */
  document.querySelectorAll(".btn-copyable-link").forEach(function (el) {
    let downX = 0;
    let downY = 0;
    let clickTimer = null;

    el.addEventListener("mousedown", function (e) {
      downX = e.clientX;
      downY = e.clientY;
    });

    function triggerLink() {
      const href = el.dataset.href;
      if (!href) return;
      if (el.dataset.external === "true") {
        window.open(href, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = href;
      }
    }

    el.addEventListener("dblclick", function () {
      if (clickTimer) {
        clearTimeout(clickTimer);
        clickTimer = null;
      }
    });

    el.addEventListener("click", function (e) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY) > 4;
      const sel = window.getSelection ? window.getSelection().toString().trim() : "";
      if (moved || sel.length > 0) {
        return;
      }

      /* Allow double/triple-click text selection on mailto labels without launching Mail */
      if (el.dataset.external !== "true" && e.target.closest(".btn-copy-text")) {
        if (clickTimer) clearTimeout(clickTimer);
        clickTimer = setTimeout(function () {
          clickTimer = null;
          const afterSel = window.getSelection
            ? window.getSelection().toString().trim()
            : "";
          if (afterSel.length === 0) {
            triggerLink();
          }
        }, 200);
        return;
      }

      triggerLink();
    });

    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerLink();
      }
    });
  });

  /* 6. YouTube Smart Preview Facade (Inline Play on Click) */
  document.querySelectorAll(".yt-thumb").forEach(function (img) {
    function checkFallback() {
      const fb = img.dataset.fallback;
      if (fb && img.src !== fb && img.naturalWidth > 0 && img.naturalWidth <= 120) {
        img.src = fb;
      }
    }
    img.addEventListener("load", checkFallback);
    img.addEventListener("error", function () {
      const fb = img.dataset.fallback;
      if (fb && img.src !== fb) img.src = fb;
    });
    if (img.complete) checkFallback();
  });

  document.querySelectorAll(".yt-facade").forEach(function (facade) {
    facade.addEventListener("click", function () {
      const videoId = facade.dataset.ytId;
      if (!videoId) return;

      /* Fallback to opening YouTube directly if opened via local file:// protocol */
      if (window.location.protocol === "file:") {
        window.open(
          "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId),
          "_blank",
          "noopener,noreferrer"
        );
        return;
      }

      const container = facade.parentElement;
      if (!container) return;

      const iframe = document.createElement("iframe");
      iframe.className = "yt-iframe";
      iframe.src =
        "https://www.youtube.com/embed/" +
        encodeURIComponent(videoId) +
        "?autoplay=1&rel=0";
      iframe.title = facade.dataset.ytTitle || "YouTube video player";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;

      container.innerHTML = "";
      container.appendChild(iframe);
    });
  });

  /* 7. Project Banner Zoom Lightbox */
  const lightbox = document.getElementById("bannerLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");
  let lastZoomTrigger = null;

  function openBannerLightbox(src, alt, triggerEl) {
    if (!lightbox || !lightboxImg || !src) return;
    lastZoomTrigger = triggerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "Project banner preview";
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    if (lightboxClose) {
      lightboxClose.focus({ preventScroll: true });
    }
  }

  function closeBannerLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lightboxImg) {
      lightboxImg.src = "";
      lightboxImg.alt = "";
    }
    if (lastZoomTrigger && typeof lastZoomTrigger.focus === "function") {
      lastZoomTrigger.focus({ preventScroll: true });
    }
    lastZoomTrigger = null;
  }

  document.querySelectorAll(".proj-preview-zoom").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const img = trigger.querySelector("img");
      const src = trigger.dataset.zoomSrc || (img ? img.getAttribute("src") : "");
      const alt = trigger.dataset.zoomAlt || (img ? img.getAttribute("alt") : "");
      openBannerLightbox(src, alt, trigger);
    });
  });

  if (lightbox) {
    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeBannerLightbox);
    }
    lightbox.addEventListener("click", function (e) {
      if (
        e.target.hasAttribute("data-lightbox-close") ||
        e.target === lightboxImg ||
        e.target === lightbox
      ) {
        closeBannerLightbox();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lightbox.hidden) {
        closeBannerLightbox();
      }
    });
  }
})();
