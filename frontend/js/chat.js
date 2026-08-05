(() => {
  const state = {
    isSending: false,
    messages: [],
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
      // Ensure there's a newline after the language token so fences render correctly.
      let fixed = text.replace(/```([A-Za-z0-9_-]+)([^\n])/g, "```$1\n$2");
      // If opening/closing backtick counts are unbalanced, close the fence at the end.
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
      blocks.push({ lang: lang || "text", code: code.trimEnd() });
      return token;
    });

    // inline formatting and label highlighting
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
      const codeHtml = `<pre data-lang="${escapeHtml(block.lang)}"><code>${escapeHtml(block.code)}</code><button class="copy-code" type="button">Copy</button></pre>`;
      html = html.replace(`__CODE_${index}__`, codeHtml);
    });

    return html || "<p></p>";
  }

  function formatMeta(role) {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return `${role === "ai" ? "Agent" : "You"} · ${time}`;
  }

  function createMessage(role, content) {
    const article = document.createElement("article");
    article.className = `message message--${role}`;

    const body = document.createElement("div");
    body.className = "message__body";

    const bubble = document.createElement("div");
    bubble.className = "message__bubble";
    bubble.innerHTML = renderMarkdown(content);

    body.append(bubble);
    article.append(body);

    attachCopyHandlers(bubble);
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
          btn.textContent = "Copied";
          setTimeout(() => (btn.textContent = "Copy"), 1400);
        } catch (error) {
          btn.textContent = "Failed";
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

  function addAgentState(label, meta, details) {
    const wrapper = document.createElement("div");
    wrapper.className = "agent-state";
    wrapper.innerHTML = `
      <span class="agent-state__pulse"></span>
      <div>
        <p class="agent-state__label">${escapeHtml(label)}</p>
        <p class="agent-state__meta">${escapeHtml(meta || "")}</p>
        <div class="agent-state__details">${escapeHtml(details || "")}</div>
      </div>
      <button class="agent-state__toggle" type="button">Details</button>
    `;

    const toggle = wrapper.querySelector(".agent-state__toggle");
    const detailsNode = wrapper.querySelector(".agent-state__details");
    if (toggle && detailsNode) {
      toggle.addEventListener("click", () => {
        const isOpen = wrapper.getAttribute("data-open") === "true";
        wrapper.setAttribute("data-open", isOpen ? "false" : "true");
      });
      if (!details) {
        toggle.style.display = "none";
      }
    }

    appendToFeed(wrapper);
    return wrapper;
  }

  function removeState(element) {
    if (element && element.remove) element.remove();
  }

  function setSending(isSending) {
    state.isSending = isSending;
    const sendBtn = document.getElementById("send-btn");
    const input = document.getElementById("chat-input");
    if (sendBtn) {
      sendBtn.disabled = isSending;
      const label = sendBtn.querySelector("span");
      if (label) label.textContent = isSending ? "Sending" : "Send";
    }
    if (input) {
      input.disabled = isSending;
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
    console.debug('[chat] handleSend invoked', { raw, messageOverrideProvided: typeof messageOverride === 'string' });
    if (!message || state.isSending) {
      console.debug('[chat] handleSend aborted', { messageEmpty: !message, isSending: state.isSending });
      return;
    }

    const userMessage = createMessage("user", message);
    appendToFeed(userMessage);
    console.debug('[chat] user message appended');
    resetComposer();
    setSending(true);

    try {
      const aiView = createMessage("ai", "");
      appendToFeed(aiView);
      console.debug('[chat] calling sendMessageToAgent', { message });

      const result = await window.sendMessageToAgent(message, (partial) => {
        console.debug('[chat] received partial chunk', { partial });
        aiView.querySelector(".message__bubble").innerHTML = renderMarkdown(partial || "");
        scrollFeedToBottom();
      });

      console.debug('[chat] sendMessageToAgent result', result);
      aiView.querySelector(".message__bubble").innerHTML = renderMarkdown(result?.text || "");
    } catch (error) {
      console.error('[chat] send error', error);
      const errorMsg = "I’m running locally and couldn’t reach the backend. Try again in a moment.";
      const bubble = document.querySelector(".message--ai:last-child .message__bubble") || document.querySelector(".chat-feed .message:last-child .message__bubble");
      if (bubble) {
        bubble.innerHTML = renderMarkdown(errorMsg);
      } else {
        const aiMessage = createMessage("ai", errorMsg);
        appendToFeed(aiMessage);
      }
      scrollFeedToBottom();
    } finally {
      setSending(false);
    }
  }

  function resetChat() {
    const feed = document.getElementById("chat-feed");
    if (!feed) return;
    feed.innerHTML = "";
    const hello = createMessage("ai", "New chat started. What should we tackle?");
    appendToFeed(hello);
  }

  function bindForm() {
    const form = document.getElementById("chat-form");
    const input = document.getElementById("chat-input");
    const attachBtn = document.getElementById("attach-btn");

   if (form && form.dataset.bound !== "true") {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleSend();
  });

  form.dataset.bound = "true";
}

 if (input && input.dataset.bound !== "true") {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  });

  input.dataset.bound = "true";
}

    if (attachBtn && attachBtn.dataset.bound !== "true") {
      attachBtn.addEventListener("click", () => {
        if (typeof window.startUploadFlow === "function") {
          window.startUploadFlow();
        } else {
          console.info("Attachment hook: connect js/upload.js startUploadFlow");
        }
      });
      attachBtn.dataset.bound = "true";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindForm();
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
      { id: "gemma3:9b", label: "Gemma3-9B" },
      { id: "gemma3:1b", label: "Gemma3-1B" },
      { id: "mistral:latest", label: "Mistral" },
      { id: "deepseek-coder:latest", label: "DeepSeek" },
    ];

    const applyOptions = (models, defaultId) => {
      const deduped = [];
      const seen = new Set();
      (models || []).forEach((m) => {
        const id = m?.id;
        if (!id || seen.has(id)) return;
        seen.add(id);
        deduped.push(m);
      });

      selects.forEach((sel) => {
        sel.innerHTML = "";
        deduped.forEach((m) => {
          const opt = document.createElement("option");
          opt.value = m.id;
          opt.textContent = m.label || m.id;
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
      if (typeof window.showNotification === "function") {
        window.showNotification("Using fallback model list; Ollama not reachable.", "error");
      }
    }
  }
})();
