(() => {
  const page = document.body ? document.body.dataset.page || "" : "";

  function initializeLandingPage() {
    const isAuthenticated = typeof window.checkAuth === "function"
      ? window.checkAuth({ redirectIfMissing: false, redirectIfPresent: false })
      : false;

    const startLink = document.getElementById("start-ai-link");
    const authCtaLink = document.getElementById("auth-cta-link");

    if (isAuthenticated) {
      if (startLink) {
        startLink.href = "dashboard.html";
        startLink.textContent = "Open Dashboard";
      }
      if (authCtaLink) {
        authCtaLink.href = "dashboard.html";
        authCtaLink.textContent = "Go to Chat";
      }
    }
  }

  function bindDashboardEvents() {
    const logoutButton = document.getElementById("logout-btn");
    const newChatButton = document.getElementById("new-chat-btn");
    const searchInput = document.getElementById("conversation-search");

    if (logoutButton && logoutButton.dataset.bound !== "true") {
      logoutButton.addEventListener("click", () => window.logoutUser());
      logoutButton.dataset.bound = "true";
    }

    if (newChatButton && newChatButton.dataset.bound !== "true") {
      newChatButton.addEventListener("click", () => window.createNewChat(true));
      newChatButton.dataset.bound = "true";
    }

    if (searchInput && searchInput.dataset.bound !== "true") {
      const debouncedFilter =
        typeof window.debounce === "function"
          ? window.debounce((value) => window.filterConversations(value), 150)
          : (value) => window.filterConversations(value);

      searchInput.addEventListener("input", (event) => debouncedFilter(event.target.value));
      searchInput.dataset.bound = "true";
    }
  }

  async function initializeDashboard() {
    if (typeof window.checkAuth === "function" && !window.checkAuth()) {
      return;
    }

    if (typeof window.initializeSidebar === "function") {
      window.initializeSidebar();
    }
    if (typeof window.initializeModelSelector === "function") {
      window.initializeModelSelector(document.getElementById("model-selector"));
    }
    if (typeof window.initializeUpload === "function") {
      window.initializeUpload();
    }
    if (typeof window.initializeChat === "function") {
      window.initializeChat();
    }

    bindDashboardEvents();

    await Promise.all([
      typeof window.loadConversations === "function"
        ? window.loadConversations({
            preferredId: typeof window.getLastConversationId === "function" ? window.getLastConversationId() : null,
            silent: true,
          })
        : Promise.resolve([]),
      typeof window.loadDocuments === "function" ? window.loadDocuments(true) : Promise.resolve([]),
    ]);

    if (typeof window.getCurrentConversation === "function" && !window.getCurrentConversation()) {
      window.createNewChat(false);
    }
  }

  function initializeSettingsPage() {
    if (typeof window.checkAuth === "function" && !window.checkAuth()) {
      return;
    }

    if (typeof window.initializeModelSelector === "function") {
      window.initializeModelSelector(document.getElementById("settings-model-selector"));
    }

    const profile = typeof window.getUserProfile === "function" ? window.getUserProfile() : {};
    const userName = document.getElementById("settings-user-name");
    const userEmail = document.getElementById("settings-user-email");
    const apiUrl = document.getElementById("settings-api-url");
    const logoutButton = document.getElementById("settings-logout-btn");
    const clearChatButton = document.getElementById("settings-clear-chat");
    const resetHiddenButton = document.getElementById("settings-reset-hidden");

    if (userName) {
      userName.textContent = profile.username || profile.name || "Authenticated user";
    }
    if (userEmail) {
      userEmail.textContent = profile.email || "Stored from login session";
    }
    if (apiUrl) {
      apiUrl.textContent = window.API_BASE_URL || "http://localhost:8000";
    }

    if (logoutButton && logoutButton.dataset.bound !== "true") {
      logoutButton.addEventListener("click", () => window.logoutUser());
      logoutButton.dataset.bound = "true";
    }

    if (clearChatButton && clearChatButton.dataset.bound !== "true") {
      clearChatButton.addEventListener("click", () => {
        if (typeof window.setLastConversationId === "function") {
          window.setLastConversationId(null);
        }
        window.showNotification("Last opened conversation cleared.", "success");
      });
      clearChatButton.dataset.bound = "true";
    }

    if (resetHiddenButton && resetHiddenButton.dataset.bound !== "true") {
      resetHiddenButton.addEventListener("click", () => {
        if (typeof window.setHiddenConversationIds === "function") {
          window.setHiddenConversationIds([]);
        }
        window.showNotification("Hidden conversations restored.", "success");
      });
      resetHiddenButton.dataset.bound = "true";
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (page === "index") {
      initializeLandingPage();
      return;
    }

    if (page === "dashboard") {
      await initializeDashboard();
      return;
    }

    if (page === "settings") {
      initializeSettingsPage();
    }
  });
})();
