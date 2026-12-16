// Shared header/footer, auth state and helpers for every page.
// Theme first (this file loads in <head>), so pages don't flash light before going dark.
(function () {
  const saved = localStorage.getItem("vj-theme");
  const theme = saved || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
})();
(function () {
  const NAV = [
    { href: "/", label: "Home" },
    { href: "/about.html", label: "About VJ" },
    { href: "/games.html", label: "Games" },
    { href: "/blogs.html", label: "Blogs" },
    { href: "/microtools/", label: "Microtools" },
  ];

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      ...opts,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || "Request failed"), { status: res.status });
    return data;
  }

  let mePromise;
  const me = () => (mePromise ||= api("/api/auth/me").then((d) => d.user).catch(() => null));

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    location.href = "/";
  }

  function isActive(href) {
    const p = location.pathname;
    if (href === "/") return p === "/" || p === "/index.html";
    if (href === "/microtools/" && p.startsWith("/microtools/admin")) return false;
    return p.startsWith(href.replace(/\.html$/, ""));
  }

  function renderHeader() {
    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `
      <div class="wrap">
        <a class="brand" href="/"><span>VJLabs</span></a>
        <div class="hdr-right">
        <nav class="nav">
          ${NAV.map((n) => `<a href="${n.href}" class="${isActive(n.href) ? "active" : ""}">${n.label}</a>`).join("")}
          <span class="nav-auth"></span>
        </nav>
        <button class="theme-toggle" type="button" id="themeToggle"></button>
        <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
        </div>
      </div>`;
    document.body.prepend(header);
    const toggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".nav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });

    // Light / dark switch
    const tt = header.querySelector("#themeToggle");
    const paint = () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      tt.textContent = dark ? "☀️" : "🌙";
      tt.title = tt.ariaLabel = dark ? "Switch to light mode" : "Switch to dark mode";
    };
    tt.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("vj-theme", next);
      paint();
    });
    paint();

    const slot = header.querySelector(".nav-auth");
    me().then((user) => {
      if (user) {
        if (user.role === "superadmin") {
          const a = document.createElement("a");
          a.href = "/microtools/admin/"; a.textContent = "Admin";
          if (location.pathname.startsWith("/microtools/admin")) a.className = "active";
          slot.before(a);
        }
        slot.innerHTML = `<button class="btn ghost small" title="Signed in as ${esc(user.email)}">Sign out</button>`;
        slot.querySelector("button").addEventListener("click", logout);
      } else {
        slot.innerHTML = `<a class="btn small" href="/login.html">Sign in</a>`;
      }
    });
  }

  function renderFooter() {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="wrap">
        <div class="foot-grid">
          <div>
            <a class="brand" href="/"><span>VJLabs</span></a>
            <p style="color:var(--muted);max-width:34ch;margin:14px 0 0">Innovation leader, author and builder. Ideas, books, games and handy little tools — all in one place.</p>
          </div>
          <div><h4>Explore</h4><ul>
            <li><a href="/about.html">About VJ</a></li><li><a href="/about.html#books">Books</a></li><li><a href="/blogs.html">Blogs</a></li></ul></div>
          <div><h4>Build</h4><ul>
            <li><a href="/about.html#idea2poc">Idea2PoC</a></li><li><a href="/microtools/">Microtools</a></li><li><a href="/games.html">Games</a></li></ul></div>
          <div><h4>Account</h4><ul>
            <li><a href="/login.html">Sign in</a></li><li><a href="/login.html#signup">Create account</a></li><li><a href="/#faq">FAQs</a></li></ul></div>
        </div>
        <div class="foot-base">
          <span>© ${new Date().getFullYear()} VJ Labs · Vineeth John Abraham</span>
          <span>Bengaluru · Middle East</span>
        </div>
      </div>`;
    document.body.append(footer);
  }

  // <img data-fallback="Name"> → swaps to a monogram tile if the image fails
  function logoFallback(root = document) {
    root.querySelectorAll("img[data-fallback]").forEach((img) => {
      const swap = () => {
        const div = document.createElement("div");
        div.className = "monogram";
        div.textContent = img.dataset.fallback.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        img.replaceWith(div);
      };
      if (img.complete && img.naturalWidth === 0) swap();
      else img.addEventListener("error", swap, { once: true });
    });
  }

  function tabs(root = document) {
    root.querySelectorAll("[data-tabs]").forEach((group) => {
      const buttons = group.querySelectorAll(".tab");
      buttons.forEach((btn) => btn.addEventListener("click", () => {
        buttons.forEach((b) => {
          const on = b === btn;
          b.setAttribute("aria-selected", on);
          document.getElementById(b.dataset.panel).hidden = !on;
        });
        history.replaceState(null, "", "#" + btn.dataset.panel);
      }));
      const fromHash = location.hash && group.querySelector(`.tab[data-panel="${location.hash.slice(1)}"]`);
      if (fromHash) fromHash.click();
    });
    // A link to a nested panel (e.g. #nontechnical inside Books) also opens the tabs around it
    const target = location.hash && document.getElementById(location.hash.slice(1));
    let panel = target && target.parentElement && target.parentElement.closest(".tab-panel");
    const hash = location.hash;
    while (panel) {
      const tab = document.querySelector(`.tab[data-panel="${panel.id}"]`);
      if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
      panel = panel.parentElement && panel.parentElement.closest(".tab-panel");
    }
    if (hash && location.hash !== hash) history.replaceState(null, "", hash);
  }

  window.VJ = { api, me, esc, logout, logoFallback, tabs };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    tabs();
  });
})();
