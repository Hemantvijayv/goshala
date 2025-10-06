// ===== Responsive Header + Auth Guard =====
(function () {
  const loggedIn = localStorage.getItem("loggedIn") === "true";
  const role = localStorage.getItem("role") || "people"; // "admin" or "people"
  const name = localStorage.getItem("name") || "";       // optional display name

  // Page guard for login-required pages
  const requireLogin = document.body.dataset.requireLogin === "true";
  if (requireLogin && !loggedIn) {
    localStorage.setItem("postLoginRedirect", location.pathname);
    location.href = "login.html";
    return;
  }

  const displayName = name ? name : (role === "admin" ? "Admin" : "User");

  // Build header HTML
  const headerHtml = `
    <header>
      <div class="logo">
        <img src="images/logo.jpg" alt="Logo">
        <h2>Shree Ram Narayan Goshala</h2>
      </div>

      <div class="hamburger">☰</div>

      <nav>
        <a href="index.html">Home</a>
        <a href="Gallery.html" class="protected">Gallery</a>
        <a href="donate.html" class="protected">Donate</a>
        <a href="complaint.html" class="protected">Complaint</a>
        <a href="events.html" class="protected">Events</a>
        <a href="contact.html" class="protected">Contact</a>

        <!-- Admin-only -->
        <a href="manage-complaints.html" class="protected admin-only" style="display:none;">Manage Complaints</a>
        <a href="manage-donation.html" class="protected admin-only" style="display:none;">Manage Donations</a>
        <a href="admin.html" class="protected admin-only" style="display:none;">ADMIN Panel</a>
        <a href="event-admin.html" class="protected admin-only" style="display:none;">EVENT Panel</a>

        <span class="greet" style="margin-left:8px; ${loggedIn ? '' : 'display:none;'}">👋 ${displayName}</span>
        <button id="modeToggle">🌙 Dark Mode</button>
        <button class="login-btn" id="authBtn">${loggedIn ? "Logout" : "Login"}</button>
      </nav>
    </header>
  `;

  // Inject header
  const mount = document.getElementById("site-header");
  if (mount) mount.innerHTML = headerHtml;

  // Hamburger toggle
  const hamburger = document.querySelector(".hamburger");
  const nav = document.querySelector("header nav");
  if (hamburger && nav) {
    hamburger.addEventListener("click", () => nav.classList.toggle("show"));
  }

  // Toggle admin links
  if (role === "admin") {
    document.querySelectorAll(".admin-only").forEach(a => a.style.display = "inline-block");
  }

  // Protect links
  document.querySelectorAll(".protected").forEach(link => {
    link.addEventListener("click", (e) => {
      if (!loggedIn) {
        if (!requireLogin) {
          e.preventDefault();
          localStorage.setItem("postLoginRedirect", link.getAttribute("href"));
          alert("Please login first to access this page.");
          location.href = "login.html";
        }
      } else if (role === "people" && link.classList.contains("admin-only")) {
        e.preventDefault();
        alert("You are not authorized to access this page.");
      }
    });
  });

  // Login/Logout behavior
  const authBtn = document.getElementById("authBtn");
  if (authBtn) {
    authBtn.addEventListener("click", () => {
      if (loggedIn) {
        localStorage.removeItem("loggedIn");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        location.href = "index.html";
      } else {
        location.href = "login.html";
      }
    });
  }

  // Dark mode toggle
  document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById("modeToggle");
    const body = document.body;

    if (localStorage.getItem("theme") === "dark") {
      body.classList.add("dark-mode");
      if (toggleBtn) toggleBtn.textContent = "☀️ Light Mode";
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        body.classList.toggle("dark-mode");
        if (body.classList.contains("dark-mode")) {
          toggleBtn.textContent = "☀️ Light Mode";
          localStorage.setItem("theme", "dark");
        } else {
          toggleBtn.textContent = "🌙 Dark Mode";
          localStorage.setItem("theme", "light");
        }
      });
    }
  });
})();
