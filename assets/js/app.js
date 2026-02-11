// App behavior extracted from index.html for easier scaling.
// Handles: theme toggle (desktop + mobile), mobile menu, nav shadow on scroll.

(function () {
  function $(id) {
    return document.getElementById(id);
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {
      return false;
    }
  }

  function initTypewriters() {
    const els = document.querySelectorAll(".sg-type");
    if (!els || els.length === 0) return;

    const reduce = prefersReducedMotion();

    els.forEach((el) => {
      let phrases = [];
      try {
        const raw = el.getAttribute("data-phrases") || "[]";
        phrases = JSON.parse(raw);
      } catch (_) {
        phrases = [];
      }

      const period = Number(el.getAttribute("data-period") || "2200");
      if (!Array.isArray(phrases) || phrases.length === 0) return;

      if (reduce) {
        el.textContent = phrases[0];
        return;
      }

      let loopNum = 0;
      let txt = "";
      let isDeleting = false;

      function tick() {
        const i = loopNum % phrases.length;
        const fullTxt = String(phrases[i] ?? "");

        txt = isDeleting ? fullTxt.substring(0, txt.length - 1) : fullTxt.substring(0, txt.length + 1);
        el.textContent = txt;

        let delta = isDeleting ? 40 : 70;

        if (!isDeleting && txt === fullTxt) {
          delta = Math.max(300, period);
          isDeleting = true;
        } else if (isDeleting && txt === "") {
          isDeleting = false;
          loopNum++;
          delta = 260;
        }

        window.setTimeout(tick, delta);
      }

      tick();
    });
  }

  const themeToggleBtn = $("theme-toggle");
  const themeToggleMobileBtn = $("theme-toggle-mobile");
  const mobileMenuBtn = $("mobile-menu-btn");
  const mobileMenu = $("mobile-menu");
  const siteNav = $("site-nav");

  function isDark() {
    return document.documentElement.classList.contains("dark");
  }

  function setThemeClass(nextIsDark) {
    document.documentElement.classList.toggle("dark", nextIsDark);
    try {
      localStorage.setItem("theme", nextIsDark ? "dark" : "light");
    } catch (_) {
      // ignore storage errors
    }
  }

  function setThemeIcons(nextIsDark) {
    if (themeToggleBtn) {
      const icon = themeToggleBtn.querySelector(".material-symbols-outlined");
      if (icon) icon.innerText = nextIsDark ? "light_mode" : "dark_mode";
    }
    if (themeToggleMobileBtn) {
      const icon = themeToggleMobileBtn.querySelector(".material-symbols-outlined");
      if (icon) icon.innerText = nextIsDark ? "light_mode" : "dark_mode";
    }
  }

  function toggleTheme() {
    const next = !isDark();
    setThemeClass(next);
    setThemeIcons(next);
  }

  function initThemeFromStorage() {
    let stored = null;
    try {
      stored = localStorage.getItem("theme");
    } catch (_) {
      stored = null;
    }

    if (stored === "dark") setThemeClass(true);
    else if (stored === "light") setThemeClass(false);

    setThemeIcons(isDark());
  }

  function updateNavShadow() {
    if (!siteNav) return;
    if (window.scrollY > 8) siteNav.classList.add("shadow-soft");
    else siteNav.classList.remove("shadow-soft");
  }

  function toggleMobileMenu() {
    if (!mobileMenuBtn || !mobileMenu) return;
    const willOpen = mobileMenu.classList.contains("hidden");
    mobileMenu.classList.toggle("hidden");
    mobileMenuBtn.setAttribute("aria-expanded", String(willOpen));
  }

  function closeMobileMenu() {
    if (!mobileMenuBtn || !mobileMenu) return;
    mobileMenu.classList.add("hidden");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeFromStorage();
    initTypewriters();

    if (themeToggleBtn) themeToggleBtn.addEventListener("click", toggleTheme);
    if (themeToggleMobileBtn) themeToggleMobileBtn.addEventListener("click", toggleTheme);

    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener("click", toggleMobileMenu);

      // Close menu when clicking a link inside it
      mobileMenu.addEventListener("click", (e) => {
        const target = e.target;
        if (target && target.closest && target.closest("a")) closeMobileMenu();
      });
    }

    updateNavShadow();
    window.addEventListener("scroll", updateNavShadow, { passive: true });
  });
})();


