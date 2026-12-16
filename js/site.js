/* Shared by every page (loaded right after js/config.js, before the page's own script):
   - same-page links in the header / menu / footer become plain "#section" links (no reload, smooth scroll)
   - the "Factory" drop-down in the header
   - the representative block (#representative) and the footer contact column, from MODU_CONFIG.rep
   The page scripts (js/home.js, js/app.js) call ModuSite.apply(t, lang) whenever the language changes. */
(() => {
  "use strict";
  const CFG = window.MODU_CONFIG || {}, R = CFG.rep || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const has = v => v != null && String(v).trim() !== "";
  const here = location.pathname.split("/").pop() || "index.html";

  /* links to this same page -> "#section" (the page scripts then scroll and close the menu as before) */
  $$("a[href]").forEach(a => {
    const m = a.getAttribute("href").match(/^([\w-]+\.html)(\?[^#]*)?(#[\w-]+)$/);
    if (m && m[1] === here) a.setAttribute("href", m[3]);
  });

  /* "Factory" drop-down: opens on hover (mouse) and on click / Enter (touch, keyboard) */
  const dd = $("#factoryDD");
  if (dd) {
    const btn = $(".nav__ddbtn", dd);
    const set = open => { dd.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", e => { e.stopPropagation(); set(!dd.classList.contains("is-open")); });
    document.addEventListener("click", e => { if (!dd.contains(e.target)) set(false); });
    $$("a", dd).forEach(a => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }

  /* representative block + footer contact */
  function apply(t, lang) {
    const todo = `<span class="todo">${esc(t("rep.todo"))}</span>`;
    const addr = (R.address || []).filter(has), phones = (R.phones || []).filter(has), mails = (R.emails || []).filter(has);
    const mail = mails[0] || CFG.email || "";
    const hours = (R.hours || {})[lang] || (R.hours || {}).en || "";
    const map = addr.length ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(addr.join(", ")) : "";
    const tel = p => `<a href="tel:${esc(p.replace(/[^+\d]/g, ""))}">${esc(p)}</a>`;
    const em = m => `<a href="mailto:${esc(m)}">${esc(m)}</a>`;
    const dl = $("#repDl");
    if (dl) {
      const rows = [
        ["rep.company", has(R.company) ? esc(R.company) + (has(R.regNo) ? `<small>${esc(R.regNo)}</small>` : "") : todo],
        ["rep.address", (addr.length ? addr.map(esc).join("<br>") : todo) + (map ? `<a class="rep__map" href="${map}" target="_blank" rel="noopener">${esc(t("rep.map"))}</a>` : "")],
        ["rep.phone", phones.length ? phones.map(tel).join("<br>") : todo],
        ["rep.email", mails.length ? mails.map(em).join("<br>") : todo],
        ["rep.hours", has(hours) ? esc(hours) : todo]];
      const sr = R.showroom && (R.showroom[lang] || R.showroom.en);
      if (has(sr)) rows.push(["rep.showroom", esc(sr)]);
      if (has(R.website)) rows.push(["rep.website", `<a href="${esc(R.website)}" target="_blank" rel="noopener">${esc(R.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))} ↗</a>`]);
      dl.innerHTML = rows.map(([k, v]) => `<div><dt>${esc(t(k))}</dt><dd>${v}</dd></div>`).join("");
    }
    const rm = $("#repMail");
    if (rm) rm.href = `mailto:${mail}?subject=${encodeURIComponent("ModuHome — " + t("rep.ask"))}`;
    const ph = $("#repPhoto");
    if (ph) ph.innerHTML = has(R.photo)
      ? `<img src="${esc(R.photo)}" alt="${esc(R.company || "ModuHome")}" loading="lazy" decoding="async">`
      : `<div class="rep__ph"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 56V24l24-14 24 14v32"/><path d="M8 56h48M20 56V36h10v20M38 36h8v8h-8z"/></svg><span>${esc(t("rep.photo"))}</span></div>`;
    const fc = $("#ftContact");
    if (fc) fc.innerHTML = [has(R.company) ? `<span>${esc(R.company)}</span>` : "", ...addr.map(a => `<span>${esc(a)}</span>`),
      ...(phones.length ? phones : has(CFG.phone) ? [CFG.phone] : []).map(tel), ...(mails.length ? mails : has(CFG.email) ? [CFG.email] : []).map(em),
      `<a href="#representative">${esc(t("nav.rep"))} →</a>`].filter(Boolean).join("");
  }

  window.ModuSite = { apply };
})();
