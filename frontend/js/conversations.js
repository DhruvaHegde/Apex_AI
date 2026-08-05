(() => {
  const state =
    window.VIDYASETU_STATE ||
    (window.VIDYASETU_STATE = {
      conversations: [],
      documents: [],
      currentConversationId: null,
      conversationSearch: "",
      isSending: false,
    });

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeMessage(message, index) {
    return {
      id: message.id || `${message.role || "assistant"}-${index}`,
      role: message.role || message.sender || (index % 2 === 0 ? "user" : "assistant"),
      content: message.content || message.message || message.text || "",
      timestamp: message.timestamp || message.created_at || new Date().toISOString(),
    };
  }

  function deriveConversationTitle(messages, fallbackTitle) {
    if (fallbackTitle) {
      return fallbackTitle;
    }
    const firstUserMessage = messages.find((message) => message.role === "user" && message.content);
    if (!firstUserMessage) {
      return "New conversation";
    }
    return firstUserMessage.content.trim().slice(0, 48) || "New conversation";
  }

  function normalizeConversation(conversation, index) {
    const rawMessages =
      conversation.messages ||
      conversation.history ||
      conversation.chat_history ||
      conversation.entries ||
      [];

    const messages = rawMessages.map(normalizeMessage);
    return {
      id: conversation.id || conversation.conversation_id || conversation._id || `server-${index}`,
      title: deriveConversationTitle(messages, conversation.title || conversation.name),
      messages,
      timestamp:
        conversation.timestamp ||
        conversation.updated_at ||
        conversation.created_at ||
        (messages[messages.length - 1] ? messages[messages.length - 1].timestamp : new Date().toISOString()),
    };
  }

  function normalizeConversationCollection(payload) {
    const collection = Array.isArray(payload)
      ? payload
      : payload.conversations || payload.items || payload.data || [];
    return collection.map(normalizeConversation);
  }

  function formatConversationDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return "Recent";
    }

    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  }

  function getConversationList() {
    const hiddenIds = new Set((window.getHiddenConversationIds && window.getHiddenConversationIds()) || []);
    const query = state.conversationSearch.trim().toLowerCase();

    const visible = state.conversations.filter((conversation) => !hiddenIds.has(String(conversation.id)));
    if (!query) {
      return visible;
    }

    return visible.filter((conversation) => {
      const haystack = `${conversation.title} ${conversation.messages
        .map((message) => message.content)
        .join(" ")}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  function getCurrentConversation() {
    return state.conversations.find((conversation) => String(conversation.id) === String(state.currentConversationId)) || null;
  }

  function renderConversationList() {
    const listElement = document.getElementById("conversation-list");
    const countElement = document.getElementById("conversation-count");
    if (!listElement) {
      return;
    }

    const conversations = getConversationList();
    if (countElement) {
      countElement.textContent = String(state.conversations.length);
    }

    if (!conversations.length) {
      listElement.innerHTML = `<div class="conversation-empty">No conversations found.</div>`;
      return;
    }

    listElement.innerHTML = conversations
      .map((conversation) => {
        const activeClass = String(conversation.id) === String(state.currentConversationId) ? "is-active" : "";
        const latestMessage = conversation.messages[conversation.messages.length - 1];
        const excerpt = latestMessage ? escapeHtml(latestMessage.content) : "Start a new conversation";
        return `
          <article class="conversation-item ${activeClass}">
            <button class="conversation-item__button" type="button" data-open-conversation="${escapeHtml(conversation.id)}">
              <strong class="conversation-item__title">${escapeHtml(conversation.title)}</strong>
              <div class="conversation-item__meta">
                <span>${formatConversationDate(conversation.timestamp)}</span>
                <span>${conversation.messages.length} msgs</span>
              </div>
              <span class="conversation-item__excerpt">${excerpt}</span>
            </button>
            <button class="icon-btn icon-btn--ghost" type="button" data-delete-conversation="${escapeHtml(conversation.id)}" aria-label="Hide conversation">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12M9 7V5h6v2m-7 4v6m4-6v6m4-6v6M8 7l1 12h6l1-12"/></svg>
            </button>
          </article>
        `;
      })
      .join("");

    listElement.querySelectorAll("[data-open-conversation]").forEach((button) => {
      button.addEventListener("click", () => openConversation(button.dataset.openConversation));
    });

    listElement.querySelectorAll("[data-delete-conversation]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        deleteConversation(button.dataset.deleteConversation);
      });
    });
  }

  function createNewChat(focusComposer = true) {
    const current = getCurrentConversation();
    if (current && String(current.id).startsWith("draft-") && current.messages.length === 0) {
      if (focusComposer) {
        document.getElementById("chat-input")?.focus();
      }
      return current;
    }

    const draftConversation = {
      id: `draft-${Date.now()}`,
      title: "New conversation",
      messages: [],
      timestamp: new Date().toISOString(),
    };

    state.conversations.unshift(draftConversation);
    state.currentConversationId = draftConversation.id;
    if (typeof window.setLastConversationId === "function") {
      window.setLastConversationId(draftConversation.id);
    }
    renderConversationList();
    if (typeof window.renderConversationMessages === "function") {
      window.renderConversationMessages(draftConversation);
    }
    if (focusComposer) {
      document.getElementById("chat-input")?.focus();
    }
    return draftConversation;
  }

  function openConversation(conversationId) {
    const conversation = state.conversations.find((item) => String(item.id) === String(conversationId));
    if (!conversation) {
      return false;
    }

    state.currentConversationId = conversation.id;
    if (typeof window.setLastConversationId === "function") {
      window.setLastConversationId(conversation.id);
    }
    renderConversationList();
    if (typeof window.renderConversationMessages === "function") {
      window.renderConversationMessages(conversation);
    }
    if (typeof window.toggleSidebar === "function" && window.innerWidth <= 1024) {
      window.toggleSidebar(false);
    }
    return true;
  }

  function deleteConversation(conversationId) {
    const hiddenIds = (window.getHiddenConversationIds && window.getHiddenConversationIds()) || [];
    if (!hiddenIds.includes(String(conversationId)) && !String(conversationId).startsWith("draft-")) {
      hiddenIds.push(String(conversationId));
      if (typeof window.setHiddenConversationIds === "function") {
        window.setHiddenConversationIds(hiddenIds);
      }
    }

    state.conversations = state.conversations.filter((conversation) => String(conversation.id) !== String(conversationId));
    if (String(state.currentConversationId) === String(conversationId)) {
      state.currentConversationId = null;
    }
    renderConversationList();

    const nextConversation = state.conversations[0];
    if (nextConversation) {
      openConversation(nextConversation.id);
    } else if (typeof window.renderConversationMessages === "function") {
      createNewChat(false);
    }

    if (typeof window.showNotification === "function") {
      window.showNotification("Conversation hidden from the sidebar.", "success");
    }
  }

  function filterConversations(query = "") {
    state.conversationSearch = query;
    renderConversationList();
  }

  function mergeFallbackConversation(fallbackConversation) {
    if (!fallbackConversation) {
      return;
    }

    const index = state.conversations.findIndex(
      (conversation) => String(conversation.id) === String(fallbackConversation.id)
    );

    if (index === -1) {
      state.conversations.unshift(fallbackConversation);
      return;
    }

    const existing = state.conversations[index];
    if ((fallbackConversation.messages || []).length >= (existing.messages || []).length) {
      state.conversations[index] = fallbackConversation;
    }
  }

  async function loadConversations(options = {}) {
    const { preferredId = null, silent = false, fallbackConversation = null } = options;

    try {
      const payload = await window.getConversations();
      const normalized = normalizeConversationCollection(payload).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      state.conversations = normalized;
      mergeFallbackConversation(fallbackConversation);
      renderConversationList();

      const restoreId =
        preferredId ||
        (typeof window.getLastConversationId === "function" ? window.getLastConversationId() : null) ||
        (state.conversations[0] ? state.conversations[0].id : null);

      if (restoreId && !openConversation(restoreId) && state.conversations[0]) {
        openConversation(state.conversations[0].id);
      } else if (!restoreId && typeof window.renderConversationMessages === "function") {
        window.renderConversationMessages(null);
      }

      return state.conversations;
    } catch (error) {
      mergeFallbackConversation(fallbackConversation);
      renderConversationList();
      if (!silent && typeof window.showNotification === "function") {
        window.showNotification(error.message || "Unable to load conversations.", "error");
      }
      return state.conversations;
    }
  }

  window.loadConversations = loadConversations;
  window.createNewChat = createNewChat;
  window.openConversation = openConversation;
  window.deleteConversation = deleteConversation;
  window.filterConversations = filterConversations;
  window.renderConversationList = renderConversationList;
  window.getCurrentConversation = getCurrentConversation;
})();
