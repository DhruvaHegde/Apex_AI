(() => {
  const BASE_API_URL = "http://localhost:8000";

  function getCurrentUserId() {
    const userId =
      (typeof window.getUserId === "function" && window.getUserId()) ||
      window.getStoredUser?.()?.user_id ||
      window.getStoredUser?.()?.id;

    const offlineStored = localStorage.getItem("vidyasetu_offline_user_id");
    if (!userId && offlineStored) {
      return offlineStored;
    }

    if (!userId) {
      throw new Error("No authenticated user id is available.");
    }

    return userId;
  }

  function unwrapEnvelope(payload) {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return payload;
    }

    if (payload.data !== undefined) {
      return payload.data;
    }

    return payload;
  }

    function buildHeaders(extraHeaders = {}, includeAuth = true) {
  const headers = new Headers(extraHeaders);
  if (includeAuth && typeof window.getToken === "function") {
    const token = window.getToken();
    if (token) {
      // Use Bearer token when available. Protect against empty tokens.
      try {
        headers.set("Authorization", "Bearer " + String(token));
      } catch (e) {
        // Fallback: set raw token if stringification fails for some reason.
        headers.set("Authorization", String(token));
      }
    }
  }
  return headers;
}
  async function parseError(response) {
    try {
      const data = await response.clone().json();
      return data.detail || data.message || data.error || `Request failed with status ${response.status}`;
    } catch (error) {
      const text = await response.text();
      return text || `Request failed with status ${response.status}`;
    }
  }

  async function request(path, options = {}, config = {}) {
    const { includeAuth = true, isMultipart = false } = config;
    const requestOptions = { ...options };
    requestOptions.method = requestOptions.method || "GET";
    requestOptions.headers = buildHeaders(
      isMultipart ? options.headers : { "Content-Type": "application/json", ...(options.headers || {}) },
      includeAuth
    );

    const response = await fetch(`${BASE_API_URL}${path}`, requestOptions);
    if (!response.ok) {
      throw new Error(await parseError(response));
    }

    if (response.status === 204) {
      return {};
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return response.json();
    }

    const text = await response.text();
    return text ? { data: text } : {};
  }

  async function loginUser(identifier, password) {
    const response = await request(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          identifier,
          email: identifier,
          username: identifier,
          password,
        }),
      },
      { includeAuth: false }
    );

    const data = unwrapEnvelope(response) || {};
    return {
      ...data,
      message: response.message || "",
      success: response.success !== false,
    };
  }

  async function signupUser(username, email, password) {
    const response = await request(
      "/auth/signup",
      {
        method: "POST",
        body: JSON.stringify({ username, email, password }),
      },
      { includeAuth: false }
    );

    const data = unwrapEnvelope(response) || {};
    return {
      ...data,
      message: response.message || "",
      success: response.success !== false,
    };
  }

  async function getConversations() {
    const userId = getCurrentUserId();
    return request(`/conversations?user_id=${encodeURIComponent(userId)}`);
  }

  async function createConversation() {
    const userId = getCurrentUserId();
    const response = await request(`/conversations/create?user_id=${encodeURIComponent(userId)}`, {
      method: "POST",
    });

    return unwrapEnvelope(response) || {};
  }

  async function uploadDocument(file) {
    const userId = getCurrentUserId();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", userId);
    return request(
      "/documents/upload",
      {
        method: "POST",
        body: formData,
      },
      { isMultipart: true }
    );
  }

  async function getDocuments() {
    const userId = getCurrentUserId();
    return request(`/documents?user_id=${encodeURIComponent(userId)}`);
  }

  async function ensureOfflineAuth() {
    const cached = localStorage.getItem("vidyasetu_offline_user_id");
    if (cached) return cached;

    const response = await request(
      "/auth/offline",
      { method: "POST" },
      { includeAuth: false }
    );

    const data = unwrapEnvelope(response) || {};
    const token = data.access_token || data.token;
    const userId = data.user_id || data.id || data.user?.id || data.user?.user_id;
    const user =
      data.user || {
        id: userId,
        user_id: userId,
        email: data.email || "offline@local",
        username: data.username || "offline",
      };

    if (token && typeof window.storeToken === "function") {
      window.storeToken(token);
    }
    if (typeof window.storeUser === "function") {
      window.storeUser(user);
    }
    if (userId) {
      localStorage.setItem("vidyasetu_offline_user_id", String(userId));
    }

    return userId;
  }

  async function streamChatResponse(response, onChunk, fallbackConversationId) {
    const contentType = response.headers.get("content-type") || "";
    const isEventStream = contentType.includes("text/event-stream");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let fullText = "";
    let buffer = "";
    const metadata = {
      conversationId: fallbackConversationId || null,
      title: null,
    };

    function emitChunk(text) {
      if (!text) {
        return;
      }
      fullText += text;
      if (typeof onChunk === "function") {
        onChunk(text, fullText);
      }
    }

    function processPayload(payload) {
      const packet = payload.trim();
      if (!packet || packet === "[DONE]") {
        return;
      }

      try {
        const parsed = JSON.parse(packet);
        const chunk =
          parsed.chunk ||
          parsed.delta ||
          parsed.response ||
          parsed.message ||
          parsed.content ||
          parsed.answer ||
          "";

        metadata.conversationId = parsed.conversation_id || parsed.id || metadata.conversationId;
        metadata.title = parsed.title || metadata.title;

        if (typeof chunk === "string") {
          emitChunk(chunk);
        }
      } catch (error) {
        emitChunk(payload);
      }
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      if (isEventStream || chunk.includes("data:")) {
        buffer += chunk;
        const groups = buffer.split(/\r?\n\r?\n/);
        buffer = groups.pop() || "";

        groups.forEach((group) => {
          group.split(/\r?\n/).forEach((line) => {
            if (line.startsWith("data:")) {
              processPayload(line.slice(5));
            } else if (line.trim()) {
              processPayload(line);
            }
          });
        });
      } else {
        processPayload(chunk);
      }
    }

    const tail = decoder.decode();
    if (tail) {
      if (isEventStream) {
        buffer += tail;
      } else {
        processPayload(tail);
      }
    }

    if (buffer) {
      buffer.split(/\r?\n/).forEach((line) => {
        if (line.startsWith("data:")) {
          processPayload(line.slice(5));
        } else if (line.trim()) {
          processPayload(line);
        }
      });
    }

    return {
      text: fullText,
      conversationId: metadata.conversationId,
      title: metadata.title,
    };
  }

  async function sendMessage(message, model, conversationId, onChunk) {
    const payload = {
      message,
      model,
      conversation_id: Number(conversationId),
    };

    if (!Number.isFinite(payload.conversation_id) || payload.conversation_id <= 0) {
      throw new Error("A valid conversation must be created before sending a message.");
    }

    const response = await fetch(`${BASE_API_URL}/chat/stream`, {
      method: "POST",
      headers: buildHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(await parseError(response));
    }

    const contentType = response.headers.get("content-type") || "";
    if (!response.body || contentType.includes("application/json")) {
      const data = contentType.includes("application/json")
        ? await response.json()
        : { response: await response.text() };
      const text = data.response || data.answer || data.message || data.content || data.data || "";
      if (text && typeof onChunk === "function") {
        onChunk(text, text);
      }
      return {
        text,
        conversationId: data.conversation_id || data.id || conversationId || null,
        title: data.title || null,
      };
    }

    return streamChatResponse(response, onChunk, conversationId || null);
  }

  window.API_BASE_URL = BASE_API_URL;
  window.loginUser = loginUser;
  window.signupUser = signupUser;
  window.getConversations = getConversations;
  window.createConversation = createConversation;
  window.uploadDocument = uploadDocument;
  window.getDocuments = getDocuments;
  window.apiSendMessage = sendMessage;
  window.VIDYASETU_API = {
    createConversation,
    sendMessage,
  };

  async function getModels() {
    const response = await request("/chat/models", { method: "GET" }, { includeAuth: false });
    const data = unwrapEnvelope(response) || {};
    const models = data.models || [];
    const defaultModel = data.default || (models[0]?.id || "mistral:latest");
    return { models, defaultModel };
  }

  window.getModels = getModels;

  async function ensureConversationId() {
    let convId = localStorage.getItem("vidyasetu_conv_id");
    if (convId) return convId;

    let lastError = null;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const conv = await createConversation();
        convId = conv?.id || conv?.conversation_id || Date.now().toString();
        localStorage.setItem("vidyasetu_conv_id", convId);
        return convId;
      } catch (e) {
        lastError = e;
        try {
          await ensureOfflineAuth();
        } catch (authError) {
          lastError = authError;
          break;
        }
      }
    }

    throw lastError || new Error("Please log in to start a conversation.");
  }

  async function sendMessageToAgent(message, onChunk, attempt = 0) {
    const cleanMessage = String(message || "").trim();
    if (!cleanMessage) {
      return { text: "" };
    }

    try {
      const convId = 1;

      const modelSelect =
        document.getElementById("model-selector-top") ||
        document.getElementById("model-selector");
      const model = modelSelect?.value || "mistral:latest";

      const payload = {
    message: cleanMessage,
    model,
    conversation_id: 1,
};
      const response = await fetch(`${BASE_API_URL}/chat/stream`, {
        method: "POST",
        headers: buildHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const msg = await parseError(response);
        throw new Error(msg);
      }

      const contentType = response.headers.get("content-type") || "";
      // Streaming (SSE or chunked)
      if (response.body && !contentType.includes("application/json")) {
        return streamChatResponse(
          response,
          (_, fullText) => {
            if (typeof onChunk === "function") onChunk(fullText);
          },
          convId
        );
      }

      // JSON fallback
      const data = contentType.includes("application/json")
        ? await response.json()
        : { response: await response.text() };
      const text =
        data.response || data.answer || data.message || data.content || data.data || "";
      if (typeof onChunk === "function") onChunk(text || "");
      return { text: text || "No response content returned." };
    } catch (error) {
      const msg = error.message || "";
      const isConvError = /conversation/i.test(msg) && /not/i.test(msg);
      if (isConvError && attempt < 1) {
        // reset and retry once with fresh conversation
        localStorage.removeItem("vidyasetu_conv_id");
        return sendMessageToAgent(message, onChunk, attempt + 1);
      }
      const fallback = msg || "Unable to reach the backend.";
      if (typeof onChunk === "function") onChunk(fallback);
      return { text: fallback };
    }
  }

  window.sendMessageToAgent = sendMessageToAgent;
})();




