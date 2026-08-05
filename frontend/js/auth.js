(() => {
  const TOKEN_KEY = "vidyasetu_token";
  const USER_KEY = "vidyasetu_user";
  const LAST_CHAT_KEY = "vidyasetu_last_chat";
  const HIDDEN_CONVERSATIONS_KEY = "vidyasetu_hidden_conversations";

  function storeToken(token) {
    if (!token) {
      return;
    }
    localStorage.setItem(TOKEN_KEY, token);
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function storeUser(user) {
    if (!user) {
      return;
    }
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function getStoredUser() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function getUserId() {
    const stored = getStoredUser();
    if (stored?.user_id || stored?.id) {
      return stored.user_id || stored.id;
    }

    const claims = parseJwt(getToken()) || {};
    return claims.user_id || claims.id || claims.sub || null;
  }

  function parseJwt(token) {
    if (!token) {
      return null;
    }

    try {
      const payload = token.split(".")[1];
      const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
      const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
      return JSON.parse(atob(padded));
    } catch (error) {
      return null;
    }
  }

  function getUserProfile() {
    const stored = getStoredUser();
    if (stored && (stored.email || stored.username || stored.name)) {
      return stored;
    }

    const claims = parseJwt(getToken()) || {};
    return {
      username: claims.username || claims.name || claims.preferred_username || claims.sub || "Authenticated User",
      email: claims.email || claims.sub || "session@local",
    };
  }

  function setLastConversationId(conversationId) {
    if (!conversationId) {
      localStorage.removeItem(LAST_CHAT_KEY);
      return;
    }
    localStorage.setItem(LAST_CHAT_KEY, String(conversationId));
  }

  function getLastConversationId() {
    return localStorage.getItem(LAST_CHAT_KEY);
  }

  function getHiddenConversationIds() {
    const raw = localStorage.getItem(HIDDEN_CONVERSATIONS_KEY);
    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function setHiddenConversationIds(ids) {
    localStorage.setItem(HIDDEN_CONVERSATIONS_KEY, JSON.stringify(ids));
  }

  function logoutUser() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LAST_CHAT_KEY);
    window.location.href = "login.html";
  }

  function checkAuth(options = {}) {
    const {
      redirectIfMissing = true,
      redirectIfPresent = false,
      loginPath = "login.html",
      dashboardPath = "dashboard.html",
    } = options;

    const token = getToken();
    const currentPage = window.location.pathname.split("/").pop();
    const authPages = ["login.html", "signup.html"];

    if (token && redirectIfPresent && authPages.includes(currentPage)) {
      window.location.replace(dashboardPath);
      return true;
    }

    if (!token && redirectIfMissing) {
      window.location.replace(loginPath);
      return false;
    }

    return Boolean(token);
  }

  window.storeToken = storeToken;
  window.getToken = getToken;
  window.storeUser = storeUser;
  window.getStoredUser = getStoredUser;
  window.getUserId = getUserId;
  window.getUserProfile = getUserProfile;
  window.logoutUser = logoutUser;
  window.checkAuth = checkAuth;
  window.setLastConversationId = setLastConversationId;
  window.getLastConversationId = getLastConversationId;
  window.getHiddenConversationIds = getHiddenConversationIds;
  window.setHiddenConversationIds = setHiddenConversationIds;
})();
