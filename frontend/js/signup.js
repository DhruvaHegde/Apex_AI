document.addEventListener("DOMContentLoaded", () => {
  if (typeof window.checkAuth === "function") {
    window.checkAuth({ redirectIfMissing: false, redirectIfPresent: true });
  }

  const form = document.getElementById("signup-form");
  const submitButton = document.getElementById("signup-submit");

  if (!form || !submitButton) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("signup-username").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("signup-confirm-password").value;

    if (!username || !email || !password || !confirmPassword) {
      window.showNotification("All fields are required.", "error");
      return;
    }

    if (password !== confirmPassword) {
      window.showNotification("Passwords do not match.", "error");
      return;
    }

    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Creating...";

    try {
      const result = await window.signupUser(username, email, password);
      const token = result?.access_token || result?.token;
      const userId = result?.user_id || result?.id || result?.user?.id || username;
      const user = result?.user || { id: userId, user_id: userId, username, email };

      if (token && typeof window.storeToken === "function") {
        window.storeToken(token);
      }
      if (typeof window.storeUser === "function") {
        window.storeUser(user);
      }

      if (token) {
        window.showNotification("Account created. Redirecting to chat.", "success");
        window.setTimeout(() => {
          window.location.href = "index.html";
        }, 400);
      } else {
        window.showNotification("Account created. Please log in.", "success");
        window.setTimeout(() => {
          window.location.href = "login.html";
        }, 400);
      }
    } catch (error) {
      window.showNotification(error.message || "Unable to create account.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  });
});
