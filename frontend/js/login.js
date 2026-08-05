document.addEventListener("DOMContentLoaded", () => {
  if (typeof window.checkAuth === "function") {
    window.checkAuth({ redirectIfMissing: false, redirectIfPresent: true });
  }

  const form = document.getElementById("login-form");
  const submitButton = document.getElementById("login-submit");

  if (!form || !submitButton) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const identifier = document.getElementById("login-identifier").value.trim();
    const password = document.getElementById("login-password").value;

    if (!identifier || !password) {
      window.showNotification("Email/username and password are required.", "error");
      return;
    }

    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Signing in...";

    try {
      const response = await window.loginUser(identifier, password);
      const token = response.access_token || response.token;
      const userId = response.user_id || response.id || response.user?.id || response.user?.user_id || identifier;
      const user = response.user || {
        id: userId,
        user_id: userId,
        email: identifier.includes("@") ? identifier : undefined,
        username: response.username || identifier.split("@")[0],
      };

      if (!token) {
        throw new Error("Login failed: no token returned. Please check credentials.");
      }

      window.storeToken(token);
      if (typeof window.storeUser === "function") {
        window.storeUser(user);
      }
      window.showNotification("Login successful. Redirecting to dashboard.", "success");
      window.setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 400);
    } catch (error) {
      window.showNotification(error.message || "Unable to login. Please try again.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  });
});
