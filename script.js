/* ============================================================
   The Top Man Collection — heritage menswear, Peshawar
   Restrained motion. Native smooth scroll. No animation libs.
   ============================================================ */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero split-text ----------
     Wraps each character of the headline in a span with a staggered
     animation-delay so the words rise into place letter by letter. */
  const splitHeroTitle = () => {
    const title = document.querySelector(".hero__title[data-split]");
    if (!title) return;

    const wrapChars = (textNode, startDelay) => {
      const text = textNode.textContent;
      const frag = document.createDocumentFragment();
      let delay = startDelay;
      [...text].forEach((char) => {
        if (char === " " || char === "\n") {
          frag.appendChild(document.createTextNode(" "));
          delay += 0.018;
          return;
        }
        const span = document.createElement("span");
        span.className = "hero__title-char";
        span.textContent = char;
        span.style.animationDelay = `${delay.toFixed(3)}s`;
        delay += 0.038;
        frag.appendChild(span);
      });
      return { fragment: frag, nextDelay: delay };
    };

    const lines = [];
    title.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        lines.push({ node, isEm: false });
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "EM") {
        lines.push({ node, isEm: true });
      }
    });

    let delay = 0.25;
    lines.forEach((line) => {
      if (line.isEm) {
        const text = line.node.textContent;
        line.node.textContent = "";
        const result = wrapChars({ textContent: text }, delay);
        line.node.appendChild(result.fragment);
        delay = result.nextDelay + 0.08;
      } else {
        const result = wrapChars(line.node, delay);
        line.node.parentNode.replaceChild(result.fragment, line.node);
        delay = result.nextDelay + 0.08;
      }
    });
  };

  /* ---------- Loader ---------- */
  const fadeLoader = () => {
    const loader = document.getElementById("loader");
    if (!loader) return;
    const dismiss = () => {
      loader.classList.add("is-done");
      setTimeout(() => loader.remove(), 1200);
    };
    if (prefersReducedMotion) {
      dismiss();
    } else {
      window.addEventListener("load", () => setTimeout(dismiss, 900), { once: true });
      setTimeout(dismiss, 2400);
    }
  };

  /* ---------- Header sticky-scroll state ---------- */
  const headerScrollState = () => {
    const header = document.getElementById("site-header");
    if (!header) return;
    let raf = 0;
    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      raf = 0;
    };
    window.addEventListener("scroll", () => {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  };

  /* ---------- Mobile nav toggle ---------- */
  const mobileNav = () => {
    const toggle = document.querySelector(".header__menu-toggle");
    const nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        nav.hidden = false;
        requestAnimationFrame(() => nav.classList.add("is-open"));
        document.body.style.overflow = "hidden";
      } else {
        nav.classList.remove("is-open");
        setTimeout(() => { nav.hidden = true; }, 350);
        document.body.style.overflow = "";
      }
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  };

  /* ---------- Scroll reveals ---------- */
  const scrollReveals = () => {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.08,
    });

    els.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
      io.observe(el);
    });
  };

  /* ---------- Year stamp ---------- */
  const yearStamp = () => {
    const el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  };

  /* ---------- Boot ---------- */
  const boot = () => {
    splitHeroTitle();
    fadeLoader();
    headerScrollState();
    mobileNav();
    scrollReveals();
    yearStamp();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
