/* Preview mode for Microtools pages.
   Anyone can open a tool and look around. If you're not signed in, or you don't have access to this
   tool yet, a banner explains how to get in and the action buttons are locked:
   every .btn, submit button and file picker inside <main>. Mark a control with data-preview-ok to keep it usable.
   The server still checks sign-in and access on every data request; this only shapes the page.
   Pages use:  VJ.gate.then(({ user, tool, preview }) => …)  */
(function () {
  const LOCK = 'button[type="submit"], input[type="submit"], .btn, input[type="file"]';
  const css = document.createElement("style");
  css.textContent = `
    .preview-banner { display: flex; gap: 14px; align-items: center; justify-content: space-between; flex-wrap: wrap;
      background: var(--y-light); border: 2px solid var(--y); border-radius: 18px; padding: 14px 18px; margin: 0 0 22px; }
    .preview-banner p { margin: 0; font-weight: 600; }
    .preview-banner p small { display: block; font-weight: 400; color: var(--muted); }
    .preview-banner .acts { display: flex; gap: 8px; flex-wrap: wrap; }
    .preview-banner.flash { animation: vj-flash .7s ease 2; }
    @keyframes vj-flash { 50% { box-shadow: 0 0 0 6px var(--soft); transform: scale(1.01); } }
    body.preview-mode main [data-locked] { opacity: .45; cursor: not-allowed; }
    body.preview-mode main [data-locked]:hover { transform: none; box-shadow: none; }`;
  document.head.appendChild(css);

  const inBanner = (el) => el.closest(".preview-banner");
  function markLocked(root) {
    root.querySelectorAll(LOCK).forEach((el) => {
      if (inBanner(el) || el.closest("[data-preview-ok]")) return;
      el.setAttribute("data-locked", "");
      el.setAttribute("aria-disabled", "true");
      el.title = "Sign in to use this";
    });
  }

  function banner(user, tool) {
    const name = tool ? tool.name : "this tool";
    const here = encodeURIComponent(location.pathname);
    const div = document.createElement("div");
    div.className = "preview-banner";
    div.setAttribute("role", "status");
    if (!user) {
      div.innerHTML = `<p>👀 You're previewing ${VJ.esc(name)}.<small>Have a look around — sign in to use it. It's free.</small></p>
        <div class="acts"><a class="btn small" href="/login.html?next=${here}">Sign in to use</a>
        <a class="btn small ghost" href="/login.html?next=${here}#signup">Create free account</a></div>`;
    } else {
      div.innerHTML = `<p>🔒 You don't have access to ${VJ.esc(name)} yet.<small>${tool && tool.requested ? "You've asked — VJ will grant it soon." : "Ask VJ and you'll get an email when it's on."}</small></p>
        <div class="acts">${tool && !tool.requested ? `<button class="btn small" type="button" id="pvRequest">Request access</button>` : `<span class="pill">⏳ Requested</span>`}</div>`;
    }
    const main = document.querySelector("main");
    const back = main && main.querySelector(".back-link");
    if (back) {
      // after the back link (or after the header block that contains it)
      const anchor = back.parentElement === main ? back : back.closest("main > *");
      anchor.after(div);
    } else if (main) main.prepend(div);
    const req = div.querySelector("#pvRequest");
    if (req) req.addEventListener("click", async () => {
      req.disabled = true;
      try {
        const r = await VJ.api("/api/access/request", { method: "POST", body: { tool: tool.id } });
        div.querySelector("p small").textContent = r.message;
        req.replaceWith(Object.assign(document.createElement("span"), { className: "pill", textContent: "⏳ Requested" }));
      } catch (e) { req.disabled = false; alert(e.message); }
    });
    return div;
  }

  function lock(bannerEl) {
    document.body.classList.add("preview-mode");
    const main = document.querySelector("main");
    if (!main) return;
    markLocked(main);
    new MutationObserver(() => markLocked(main)).observe(main, { childList: true, subtree: true });
    const nudge = () => { bannerEl.classList.remove("flash"); void bannerEl.offsetWidth; bannerEl.classList.add("flash"); bannerEl.scrollIntoView({ behavior: "smooth", block: "center" }); };
    // Block locked actions (capture phase, so it runs before the page's own handlers)
    document.addEventListener("click", (e) => {
      const el = e.target.closest && e.target.closest("[data-locked]");
      if (!el || !main.contains(el)) return;
      e.preventDefault(); e.stopImmediatePropagation(); nudge();
    }, true);
    document.addEventListener("submit", (e) => {
      if (!main.contains(e.target)) return;
      e.preventDefault(); e.stopImmediatePropagation(); nudge();
    }, true);
  }

  VJ.gate = (async () => {
    const [user, tools] = await Promise.all([VJ.me(), VJ.api("/api/tools").catch(() => [])]);
    const tool = tools.find((t) => location.pathname.startsWith(t.url)) || null;
    const preview = !user || !!(tool && !tool.access);
    const ready = () => { if (preview) lock(banner(user, tool)); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
    return { user, tool, preview };
  })();
})();
