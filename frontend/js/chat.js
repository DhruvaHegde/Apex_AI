(() => {
  const state = {
    isSending: false,
    messages: [],
    activeConversationId: null,
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMarkdown(content) {
    if (!content) return "<p></p>";

    const normalizeCodeFences = (text) => {
      let fixed = text.replace(/```([A-Za-z0-9_-]+)([^\n])/g, "```$1\n$2");
      const tickCount = (fixed.match(/```/g) || []).length;
      if (tickCount % 2 === 1) {
        fixed += "\n```";
      }
      return fixed;
    };

    const normalizedContent = normalizeCodeFences(String(content));
    const blocks = [];
    let prepared = normalizedContent.replace(/```([\w-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const token = `__CODE_${blocks.length}__`;
      blocks.push({ lang: lang || "code", code: code.trimEnd() });
      return token;
    });

    prepared = escapeHtml(prepared)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/(^|\s)([A-Z][A-Za-z0-9\s]{1,40}?):/g, "$1<strong>$2:</strong>");

    const lines = prepared.split(/\n/);
    let html = "";
    let listState = { type: null };

    const closeList = () => {
      if (listState.type === "ul") html += "</ul>";
      if (listState.type === "ol") html += "</ol>";
      listState.type = null;
    };

    const appendListItem = (type, line) => {
      if (listState.type !== type) {
        closeList();
        html += type === "ul" ? "<ul>" : "<ol>";
        listState.type = type;
      }
      html += `<li>${line}</li>`;
    };

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        closeList();
        return;
      }

      if (/^-\s+/.test(trimmed)) {
        appendListItem("ul", trimmed.replace(/^-\s+/, ""));
        return;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        appendListItem("ol", trimmed.replace(/^\d+\.\s+/, ""));
        return;
      }

      const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        closeList();
        const level = Math.min(headingMatch[1].length, 6);
        html += `<h${level}>${headingMatch[2]}</h${level}>`;
        return;
      }

      closeList();
      html += `<p>${trimmed}</p>`;
    });

    closeList();

    blocks.forEach((block, index) => {
      const codeHtml = `
        <pre data-lang="${escapeHtml(block.lang)}">
          <code>${escapeHtml(block.code)}</code>
          <button class="copy-code" type="button">Copy</button>
        </pre>
      `;
      html = html.replace(`__CODE_${index}__`, codeHtml);
    });

    return html || "<p></p>";
  }

  function createMessage(role, content) {
    const article = document.createElement("article");
    article.className = `message message--${role}`;

    let avatar;
    if (role === "ai") {
      avatar = document.createElement("img");
      avatar.src = window.VIDYASETU_LOGO_URL || "../assets/logo.png";
      avatar.alt = "AI Agent";
      avatar.className = "avatar-logo-img";
    } else {
      avatar = document.createElement("div");
      avatar.className = "user-avatar-badge";
      avatar.textContent = "U";
    }

    const body = document.createElement("div");
    body.className = "message__body";

    const meta = document.createElement("div");
    meta.className = "message__meta";
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    meta.textContent = role === "ai" ? `VIDYASETU Agent • ${timeStr}` : `You • ${timeStr}`;

    const bubble = document.createElement("div");
    bubble.className = "message__bubble";
    bubble.innerHTML = renderMarkdown(content);

    body.append(meta, bubble);
    article.append(avatar, body);

    attachCopyHandlers(bubble);
    return article;
  }

  function createThinkingIndicator() {
    const article = document.createElement("article");
    article.className = "message message--ai thinking-message";
    article.id = "thinking-indicator";

    const avatar = document.createElement("img");
    avatar.src = window.VIDYASETU_LOGO_URL || "../assets/logo.png";
    avatar.alt = "AI";
    avatar.className = "avatar-logo-img";

    const body = document.createElement("div");
    body.className = "message__body";

    const bubble = document.createElement("div");
    bubble.className = "message__bubble thinking-bubble";
    bubble.innerHTML = `
      <span class="thinking-dot"></span>
      <span class="thinking-dot"></span>
      <span class="thinking-dot"></span>
      <span style="font-size:0.8rem; color:var(--cyan-light); font-weight:600; margin-left:0.4rem;">Generating response...</span>
    `;

    body.append(bubble);
    article.append(avatar, body);
    return article;
  }

  function attachCopyHandlers(scope) {
    scope.querySelectorAll(".copy-code").forEach((btn) => {
      if (btn.dataset.bound === "true") return;
      btn.addEventListener("click", async () => {
        const code = btn.parentElement.querySelector("code");
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code.textContent || "");
          btn.textContent = "✓ Copied";
          btn.style.background = "var(--emerald)";
          btn.style.color = "#fff";
          setTimeout(() => {
            btn.textContent = "Copy";
            btn.style.background = "";
            btn.style.color = "";
          }, 1800);
        } catch (error) {
          btn.textContent = "Error";
          setTimeout(() => (btn.textContent = "Copy"), 1400);
        }
      });
      btn.dataset.bound = "true";
    });
  }

  function appendToFeed(element) {
    const feed = document.getElementById("chat-feed");
    if (!feed) return;
    feed.appendChild(element);
    feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" });
  }

  function scrollFeedToBottom() {
    const feed = document.getElementById("chat-feed");
    if (feed) feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" });
  }

  function hideHeroWelcome() {
    const hero = document.getElementById("hero-welcome");
    if (hero) hero.style.display = "none";
  }

  function showHeroWelcome() {
    const hero = document.getElementById("hero-welcome");
    if (hero) hero.style.display = "flex";
  }

  function setSending(isSending) {
    state.isSending = isSending;
    const sendBtn = document.getElementById("send-btn");
    const input = document.getElementById("chat-input");
    if (sendBtn) {
      sendBtn.disabled = isSending;
      const label = sendBtn.querySelector("span");
      if (label) label.textContent = isSending ? "..." : "Send";
    }
  }

  function resetComposer() {
    const input = document.getElementById("chat-input");
    if (!input) return;
    input.value = "";
    if (typeof window.autoResize === "function") {
      window.autoResize(input);
    }
    input.focus();
  }

  async function handleSend(messageOverride) {
    const input = document.getElementById("chat-input");
    const raw = typeof messageOverride === "string" ? messageOverride : input?.value || "";
    const message = raw.trim();
    if (!message || state.isSending) return;

    hideHeroWelcome();

    // Append user message
    const userMessage = createMessage("user", message);
    appendToFeed(userMessage);
    resetComposer();
    setSending(true);

    // Append thinking state
    const thinking = createThinkingIndicator();
    appendToFeed(thinking);

    try {
      let aiView = null;

      const result = await window.sendMessageToAgent(message, (partial) => {
        if (thinking && thinking.parentNode) thinking.remove();
        if (!aiView) {
          aiView = createMessage("ai", "");
          appendToFeed(aiView);
        }
        aiView.querySelector(".message__bubble").innerHTML = renderMarkdown(partial || "");
        attachCopyHandlers(aiView);
        scrollFeedToBottom();
      });

      if (thinking && thinking.parentNode) thinking.remove();

      if (!aiView) {
        aiView = createMessage("ai", result?.text || "");
        appendToFeed(aiView);
      } else {
        aiView.querySelector(".message__bubble").innerHTML = renderMarkdown(result?.text || "");
        attachCopyHandlers(aiView);
      }
    } catch (error) {
      console.error("[chat] send error", error);
      if (thinking && thinking.parentNode) thinking.remove();
      const errorMsg = "⚠️ Could not reach local Ollama / FastAPI service. Please verify that `ollama serve` and the backend are running.";
      const aiMessage = createMessage("ai", errorMsg);
      appendToFeed(aiMessage);
      scrollFeedToBottom();
    } finally {
      setSending(false);
    }
  }

  function resetChat() {
    const feed = document.getElementById("chat-feed");
    if (!feed) return;
    feed.innerHTML = "";
    showHeroWelcome();
    resetComposer();
  }

  // Bind Starter Prompt Cards
  function bindStarterCards() {
    document.querySelectorAll(".starter-card").forEach((card) => {
      if (card.dataset.bound === "true") return;
      card.addEventListener("click", () => {
        const prompt = card.getAttribute("data-prompt");
        if (prompt) {
          handleSend(prompt);
        }
      });
      card.dataset.bound = "true";
    });
  }

  // Conversation Search Filtering
  function initConversationSearch() {
    const searchInput = document.getElementById("conversation-search");
    if (!searchInput || searchInput.dataset.bound === "true") return;

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      const items = document.querySelectorAll("#recent-chats .conversation-item");
      items.forEach((item) => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(q) ? "flex" : "none";
      });
    });
    searchInput.dataset.bound = "true";
  }

  // Document Modal & RAG Upload Handler
  function initDocumentModal() {
    const modal = document.getElementById("doc-modal");
    const openBtn = document.getElementById("open-doc-modal-btn");
    const attachBtn = document.getElementById("attach-btn");
    const closeBtn = document.getElementById("close-doc-modal-btn");
    const browseBtn = document.getElementById("browse-files-btn");
    const fileInput = document.getElementById("modal-file-input");
    const dropzone = document.getElementById("modal-dropzone");
    const statusArea = document.getElementById("upload-status-area");
    const statusText = document.getElementById("upload-status-text");

    const openModal = () => {
      if (modal) modal.classList.add("open");
      loadDocumentList();
    };

    const closeModal = () => {
      if (modal) modal.classList.remove("open");
    };

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (attachBtn) attachBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    }

    if (browseBtn && fileInput) {
      browseBtn.addEventListener("click", () => fileInput.click());
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        if (e.dataTransfer.files.length) {
          handleFileUpload(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener("change", () => {
        if (fileInput.files.length) {
          handleFileUpload(fileInput.files[0]);
        }
      });
    }

    async function handleFileUpload(file) {
      if (!file) return;
      if (statusArea && statusText) {
        statusArea.style.display = "block";
        statusText.textContent = `Indexing "${file.name}" into Vector Knowledge Base...`;
      }

      try {
        if (typeof window.uploadDocument === "function") {
          await window.uploadDocument(file);
          if (statusText) statusText.textContent = `✓ Successfully indexed "${file.name}"!`;
          if (typeof window.showNotification === "function") {
            window.showNotification(`Indexed ${file.name} successfully`, "success");
          }
          loadDocumentList();
        } else {
          throw new Error("Upload handler not connected");
        }
      } catch (err) {
        console.error("Upload error", err);
        if (statusText) statusText.textContent = `❌ Upload failed: ${err.message}`;
      } finally {
        setTimeout(() => {
          if (statusArea) statusArea.style.display = "none";
        }, 4000);
      }
    }

    async function loadDocumentList() {
      const list = document.getElementById("modal-doc-list");
      if (!list) return;
      try {
        if (typeof window.getDocuments === "function") {
          const docs = await window.getDocuments();
          if (docs && docs.length) {
            list.innerHTML = docs
              .map(
                (d) => `
              <div class="chip" style="justify-content:space-between; width:100%;">
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">📄 ${escapeHtml(
                  d.filename || d.name || "Document"
                )}</span>
                <small style="color:var(--text-dim);">${d.chunks || 1} chunks</small>
              </div>
            `
              )
              .join("");
            return;
          }
        }
        list.innerHTML = `<div class="chip chip--ghost" style="justify-content:center; color:var(--text-dim);">No documents indexed yet</div>`;
      } catch (e) {
        list.innerHTML = `<div class="chip chip--ghost" style="justify-content:center; color:var(--text-dim);">No documents indexed yet</div>`;
      }
    }
  }

  // Health check & Beacon Polling
  async function checkBackendHealth() {
    const beacon = document.getElementById("status-beacon");
    const text = document.getElementById("status-text");
    if (!beacon) return;

    try {
      const res = await fetch("http://localhost:8000/health", { method: "GET", cache: "no-cache" });
      if (res.ok) {
        beacon.classList.remove("status-beacon--offline");
        if (text) text.textContent = "Connected";
        beacon.title = "Ollama & FastAPI Backend are Online";
      } else {
        throw new Error("Status " + res.status);
      }
    } catch (e) {
      beacon.classList.add("status-beacon--offline");
      if (text) text.textContent = "Offline";
      beacon.title = "Backend is currently unreachable";
    }
  }

  function bindForm() {
    const form = document.getElementById("chat-form");
    const input = document.getElementById("chat-input");

    if (form && form.dataset.formBound !== "true") {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        handleSend();
      });
      form.dataset.formBound = "true";
    }

    if (input && input.dataset.keydownBound !== "true") {
      // Plain ENTER = send message, SHIFT+ENTER = new line
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          if (event.shiftKey) {
            // Allow multiline — do nothing, browser inserts newline naturally
            return;
          }
          // Prevent default form submission / newline and send immediately
          event.preventDefault();
          handleSend();
        }
      });
      input.dataset.keydownBound = "true";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindForm();
    bindStarterCards();
    initConversationSearch();
    initDocumentModal();
    checkBackendHealth();
    setInterval(checkBackendHealth, 15000);

    if (typeof window.autoResize === "function") {
      const input = document.getElementById("chat-input");
      window.autoResize(input);
    }
    populateModelSelectors();
  });

  window.handleSend = handleSend;
  window.resetChat = resetChat;

  async function populateModelSelectors() {
    const selects = [
      document.getElementById("model-selector-top"),
      document.getElementById("model-selector"),
    ].filter(Boolean);

    const fallback = [
      { id: "gemma3:latest", label: "Gemma 3 (Fast Local)" },
      { id: "mistral:latest", label: "Mistral (General)" },
      { id: "deepseek-coder:latest", label: "DeepSeek Coder (Coding)" },
    ];

    const applyOptions = (models, defaultId) => {
      const deduped = [];
      const seen = new Set();
      (models || []).forEach((m) => {
        const id = m?.id || m?.name;
        if (!id || seen.has(id)) return;
        seen.add(id);
        deduped.push({ id, label: m.label || m.name || id });
      });

      selects.forEach((sel) => {
        sel.innerHTML = "";
        deduped.forEach((m) => {
          const opt = document.createElement("option");
          opt.value = m.id;
          opt.textContent = m.label;
          sel.appendChild(opt);
        });
        const target = defaultId || deduped[0]?.id;
        if (target) sel.value = target;
      });
    };

    try {
      const res = typeof window.getModels === "function" ? await window.getModels() : null;
      const models = res?.models;
      if (!models || !Array.isArray(models) || models.length === 0) {
        applyOptions(fallback, fallback[0].id);
        return;
      }
      applyOptions(models, res.defaultModel);
    } catch (error) {
      applyOptions(fallback, fallback[0].id);
    }
  }
})();
