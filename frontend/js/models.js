(() => {
  const MODEL_KEY = "vidyasetu_selected_model";
  const MODELS = ["Gemma3-1B", "Gemma3-9B", "Mistral", "DeepSeek"];

  function getSelectedModel() {
    return localStorage.getItem(MODEL_KEY) || MODELS[0];
  }

  function setSelectedModel(model) {
    localStorage.setItem(MODEL_KEY, model);
    return model;
  }

  function populateModelSelector(selector) {
    if (!selector) {
      return;
    }

    selector.innerHTML = MODELS.map((model) => `<option value="${model}">${model}</option>`).join("");
    selector.value = getSelectedModel();
  }

  function initializeModelSelector(selector) {
    if (!selector || selector.dataset.bound === "true") {
      populateModelSelector(selector);
      return;
    }

    populateModelSelector(selector);
    selector.addEventListener("change", (event) => {
      const model = setSelectedModel(event.target.value);
      if (typeof window.showNotification === "function") {
        window.showNotification(`Model switched to ${model}`, "success");
      }
    });
    selector.dataset.bound = "true";
  }

  window.VIDYASETU_MODELS = MODELS;
  window.getSelectedModel = getSelectedModel;
  window.setSelectedModel = setSelectedModel;
  window.populateModelSelector = populateModelSelector;
  window.initializeModelSelector = initializeModelSelector;
})();
