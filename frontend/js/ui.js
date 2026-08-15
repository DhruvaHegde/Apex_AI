(() => {
  const THEME_KEY = "vidyasetu_theme";

  function getPreferredTheme() {
    if (window.__VS_THEME) return window.__VS_THEME;
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    document.body.dataset.theme = safeTheme;
    document.documentElement.style.colorScheme = safeTheme;
    localStorage.setItem(THEME_KEY, safeTheme);

    const toggle = document.getElementById("theme-toggle-input");
    if (toggle) {
      toggle.checked = safeTheme === "dark";
    }
  }

  function initThemeToggle() {
    applyTheme(getPreferredTheme());
    const toggle = document.getElementById("theme-toggle-input");
    if (!toggle || toggle.dataset.bound === "true") return;
    toggle.addEventListener("change", () => applyTheme(toggle.checked ? "dark" : "light"));
    toggle.dataset.bound = "true";
  }

  function toggleSidebar(forceOpen) {
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : !document.body.classList.contains("sidebar-open");
    document.body.classList.toggle("sidebar-open", shouldOpen);
  }

  function initSidebarControls() {
    const openBtn = document.getElementById("sidebar-open-btn");
    const closeBtn = document.getElementById("sidebar-close-btn");
    const overlay = document.getElementById("sidebar-overlay");

    if (openBtn && openBtn.dataset.bound !== "true") {
      openBtn.addEventListener("click", () => toggleSidebar());
      openBtn.dataset.bound = "true";
    }

    if (closeBtn && closeBtn.dataset.bound !== "true") {
      closeBtn.addEventListener("click", () => toggleSidebar(false));
      closeBtn.dataset.bound = "true";
    }

    if (overlay && overlay.dataset.bound !== "true") {
      overlay.addEventListener("click", () => toggleSidebar(false));
      overlay.dataset.bound = "true";
    }
  }

  function autoResize(textarea) {
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }

  function initComposer() {
    const input = document.getElementById("chat-input");
    if (!input || input.dataset.resizeBound === "true") return;

    const handler = () => autoResize(input);
    input.addEventListener("input", handler);
    handler();
    input.dataset.resizeBound = "true";
  }

  function initNewChatButton() {
    const btn = document.getElementById("new-chat-btn");
    if (!btn || btn.dataset.bound === "true") return;
    btn.addEventListener("click", () => {
      if (typeof window.resetChat === "function") {
        window.resetChat();
      }
      toggleSidebar(false);
    });
    btn.dataset.bound = "true";
  }

  function initLogout() {
    document.querySelectorAll("#logout-btn").forEach((btn) => {
      if (!btn || btn.dataset.bound === "true") return;
      btn.addEventListener("click", () => {
        if (typeof window.logoutUser === "function") {
          window.logoutUser();
        }
        localStorage.removeItem("vidyasetu_conv_id");
        window.location.href = "login.html";
      });
      btn.dataset.bound = "true";
    });
  }

  function setUserChip() {
    const chip = document.getElementById("user-chip");
    if (!chip) return;
    const storedUser =
      (typeof window.getStoredUser === "function" && window.getStoredUser()) || null;
    const name =
      storedUser?.username ||
      storedUser?.name ||
      storedUser?.user_id ||
      storedUser?.id ||
      "Guest";
    chip.textContent = name;
  }

  function wireAuthLinks() {
    const loginLink = document.querySelector('a[href="login.html"]');
    const signupLink = document.querySelector('a[href="signup.html"]');
    [loginLink, signupLink].forEach((link) => {
      if (!link || link.dataset.bound === "true") return;
      link.addEventListener("click", (e) => {
        if (typeof window.logoutUser === "function") {
          window.logoutUser();
        }
      });
      link.dataset.bound = "true";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initSidebarControls();
    initComposer();
    initNewChatButton();
    initLogout();
    setUserChip();
    wireAuthLinks();
  });

  window.applyTheme = applyTheme;
  window.toggleSidebar = toggleSidebar;
  window.autoResize = autoResize;

  // Lightweight toast notifications so auth forms don't break when calling showNotification
  if (typeof window.showNotification !== "function") {
    const injectToastStyles = () => {
      if (document.getElementById("vs-toast-styles")) return;
      const style = document.createElement("style");
      style.id = "vs-toast-styles";
      style.textContent = `
        .toast-stack{position:fixed;top:16px;right:16px;z-index:2000;display:flex;flex-direction:column;gap:8px;pointer-events:none;}
        .toast{min-width:240px;max-width:320px;background:#1f1f1f;color:#f7f7f7;border-radius:10px;padding:12px 14px;box-shadow:0 8px 30px rgba(0,0,0,0.25);border:1px solid rgba(255,255,255,0.08);font-size:14px;pointer-events:auto;opacity:0;transform:translateY(-6px);transition:opacity .18s ease,transform .18s ease;}
        .toast--success{border-color:rgba(82, 196, 26, 0.5);}
        .toast--error{border-color:rgba(255, 77, 79, 0.6);}
        .toast[data-show="true"]{opacity:1;transform:translateY(0);}
      `;
      document.head.appendChild(style);
    };

    window.showNotification = (message, type = "info", duration = 2600) => {
      injectToastStyles();
      const containerId = "toast-container";
      let container = document.getElementById(containerId);
      if (!container) {
        container = document.createElement("div");
        container.id = containerId;
        container.className = "toast-stack";
        document.body.appendChild(container);
      }

      const toast = document.createElement("div");
      toast.className = `toast toast--${type}`;
      toast.textContent = message || "Notification";
      container.appendChild(toast);

      requestAnimationFrame(() => toast.setAttribute("data-show", "true"));

      setTimeout(() => {
        toast.setAttribute("data-show", "false");
        setTimeout(() => toast.remove(), 220);
      }, duration);
    };
  }
})();
