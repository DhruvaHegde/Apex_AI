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

  const ALLOWED_EXTENSIONS = ["pdf", "docx", "txt"];
  const ALLOWED_MIME_TYPES = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "application/octet-stream",
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatFileSize(bytes) {
    if (!bytes) {
      return "Unknown size";
    }
    const size = Number(bytes);
    if (size < 1024) {
      return `${size} B`;
    }
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  function isAllowedFile(file) {
    const extension = (file.name.split(".").pop() || "").toLowerCase();
    return ALLOWED_EXTENSIONS.includes(extension) || ALLOWED_MIME_TYPES.includes(file.type);
  }

  function normalizeDocuments(payload) {
    const collection = Array.isArray(payload) ? payload : payload.documents || payload.items || payload.data || [];
    return collection.map((document, index) => ({
      id: document.id || document.document_id || `doc-${index}`,
      name: document.name || document.filename || `Document ${index + 1}`,
      size: document.size || document.file_size || 0,
      type: (document.name || document.filename || "").split(".").pop() || "FILE",
    }));
  }

  function renderDocuments() {
    const listElement = document.getElementById("documents-list");
    if (!listElement) {
      return;
    }

    if (!state.documents.length) {
      listElement.innerHTML = `<div class="documents-empty">No uploaded documents yet.</div>`;
      return;
    }

    listElement.innerHTML = state.documents
      .map(
        (document) => `
          <article class="document-item">
            <span class="document-item__badge">${String(document.type).slice(0, 4).toUpperCase()}</span>
            <div class="document-item__meta">
              <strong>${escapeHtml(document.name)}</strong>
              <span>${formatFileSize(document.size)}</span>
            </div>
          </article>
        `
      )
      .join("");
  }

  async function loadDocuments(silent = false) {
    try {
      const payload = await window.getDocuments();
      state.documents = normalizeDocuments(payload);
      renderDocuments();
      return state.documents;
    } catch (error) {
      state.documents = [];
      renderDocuments();
      if (!silent && typeof window.showNotification === "function") {
        window.showNotification(error.message || "Unable to load documents.", "error");
      }
      return [];
    }
  }

  async function handleUpload(file) {
    if (!isAllowedFile(file)) {
      window.showNotification("Only PDF, DOCX, and TXT files are supported.", "error");
      return;
    }

    try {
      await window.uploadDocument(file);
      window.showNotification(`${file.name} uploaded successfully.`, "success");
      await loadDocuments(true);
    } catch (error) {
      window.showNotification(error.message || "Upload failed.", "error");
    }
  }

  function initializeUpload() {
    const dropzone = document.getElementById("upload-dropzone");
    const documentInput = document.getElementById("document-input");
    const uploadTrigger = document.getElementById("upload-trigger");
    const attachButton = document.getElementById("attach-btn");

    if (uploadTrigger && uploadTrigger.dataset.bound !== "true") {
      uploadTrigger.addEventListener("click", () => documentInput?.click());
      uploadTrigger.dataset.bound = "true";
    }

    if (attachButton && attachButton.dataset.bound !== "true") {
      attachButton.addEventListener("click", () => documentInput?.click());
      attachButton.dataset.bound = "true";
    }

    if (documentInput && documentInput.dataset.bound !== "true") {
      documentInput.addEventListener("change", (event) => {
        const file = event.target.files && event.target.files[0];
        if (file) {
          handleUpload(file);
        }
        event.target.value = "";
      });
      documentInput.dataset.bound = "true";
    }

    if (dropzone && dropzone.dataset.bound !== "true") {
      ["dragenter", "dragover"].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
          event.preventDefault();
          dropzone.classList.add("is-dragover");
        });
      });

      ["dragleave", "drop"].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
          event.preventDefault();
          dropzone.classList.remove("is-dragover");
        });
      });

      dropzone.addEventListener("drop", (event) => {
        const file = event.dataTransfer.files && event.dataTransfer.files[0];
        if (file) {
          handleUpload(file);
        }
      });

      dropzone.dataset.bound = "true";
    }
  }

  window.loadDocuments = loadDocuments;
  window.initializeUpload = initializeUpload;
})();
