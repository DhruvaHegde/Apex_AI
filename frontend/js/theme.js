(() => {
  const THEME_KEY = "vidyasetu_theme";

  function resolveTheme(preferred) {
    if (preferred) {
      return preferred;
    }
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) {
      return stored;
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  function updateToggleLabels(theme) {
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", theme === "light");
      const label = button.querySelector("[data-theme-label]");
      if (label) {
        label.textContent = theme === "dark" ? "Light mode" : "Dark mode";
      }
      const dot = button.querySelector(".theme-toggle__dot");
      if (dot) {
        dot.style.background = theme === "dark" ? "#ffffff" : "#111111";
        dot.style.boxShadow =
          theme === "dark"
            ? "0 0 0 4px rgba(255,255,255,0.08)"
            : "0 0 0 4px rgba(0,0,0,0.08)";
      }
    });
  }

  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = normalized;
    localStorage.setItem(THEME_KEY, normalized);
    updateToggleLabels(normalized);
    return normalized;
  }

  function toggleTheme() {
    const current = document.documentElement.dataset.theme || "dark";
    return applyTheme(current === "dark" ? "light" : "dark");
  }

  function initTheme() {
    applyTheme(resolveTheme());

    document.addEventListener("DOMContentLoaded", () => {
      document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
        if (button.dataset.bound === "true") {
          return;
        }
        button.addEventListener("click", toggleTheme);
        button.dataset.bound = "true";
      });
      updateToggleLabels(document.documentElement.dataset.theme || "dark");
    });
  }

  initTheme();

  window.applyTheme = applyTheme;
  window.toggleTheme = toggleTheme;
  window.getTheme = () => document.documentElement.dataset.theme || "dark";
})();
