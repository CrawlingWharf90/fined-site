/* Shared by every page: saving answers, Romanian number formatting, the 0-10 scale. */
const App = (() => {
  // "cookie" saves answers in cookies. "local" uses localStorage instead:
  // same behaviour for visitors, but answers are never sent to the web host.
  const STORAGE = "cookie";

  const YEAR = 60 * 60 * 24 * 365;
  // Folder the site lives in, so it works at a domain root or in /repo-name/.
  const base = new URL("../", document.currentScript.src).pathname;
  const names = ["luni", "roata", "personalitate"];
  const key = n => "fined-" + n;
  const flags = ";path=" + base + ";SameSite=Lax" + (location.protocol === "https:" ? ";Secure" : "");

  function load(name) {
    try {
      if (STORAGE === "local") return JSON.parse(localStorage.getItem(key(name)));
      const hit = document.cookie.split("; ").find(c => c.startsWith(key(name) + "="));
      return hit ? JSON.parse(decodeURIComponent(hit.slice(key(name).length + 1))) : null;
    } catch (e) { return null; }
  }
  function save(name, data) {
    try {
      const s = JSON.stringify(data);
      if (STORAGE === "local") localStorage.setItem(key(name), s);
      else document.cookie = key(name) + "=" + encodeURIComponent(s) + ";max-age=" + YEAR + flags;
    } catch (e) {}
  }
  function clear() {
    names.forEach(n => {
      try {
        if (STORAGE === "local") localStorage.removeItem(key(n));
        else document.cookie = key(n) + "=;max-age=0" + flags;
      } catch (e) {}
    });
  }

  // Every visit renews the one-year expiry.
  names.forEach(n => { const d = load(n); if (d) save(n, d); });

  const el = id => document.getElementById(id);
  const fmt = (n, d = 0) => n.toLocaleString("ro-RO", { maximumFractionDigits: d, useGrouping: true });
  // 1 lună, 5 luni, 20 de luni, 7,5 luni
  const count = (n, one, many) => {
    const r = Math.round(n * 10) / 10, t = r % 100;
    return fmt(r, 1) + " " + (r === 1 ? one : Number.isInteger(r) && r !== 0 && (t === 0 || t >= 20) ? "de " + many : many);
  };
  // A saved value is used only if it is a number inside the allowed range.
  const num = (v, min, max) => typeof v === "number" && v >= min && v <= max ? v : null;

  // A row of tappable numbers, 0 to 10, inside `box`. Returns a function that
  // shows a value (null = nothing chosen yet). `labelId` names the question.
  function scale(box, name, labelId, pick) {
    box.className = "scale";
    box.setAttribute("role", "radiogroup");
    box.setAttribute("aria-labelledby", labelId);
    box.innerHTML = Array.from({ length: 11 }, (_, n) =>
      `<label><input type="radio" name="${name}" value="${n}"><span>${n}</span></label>`).join("");
    box.addEventListener("change", e => pick(+e.target.value));
    return v => box.querySelectorAll("input").forEach(r => { r.checked = v !== null && +r.value === v; });
  }

  // Custom confirmation modal. Resolves to true only if the visitor confirms;
  // Escape, "Renunță" and a click outside all cancel.
  function ask(title, text, yes) {
    return new Promise(done => {
      const d = document.createElement("dialog");
      d.className = "modal";
      d.setAttribute("aria-labelledby", "modal-title");
      d.setAttribute("aria-describedby", "modal-text");
      d.innerHTML = '<h2 id="modal-title"></h2><p id="modal-text"></p><div><button type="button" class="no" autofocus>Renunță</button><button type="button" class="yes"></button></div>';
      d.querySelector("h2").textContent = title;
      d.querySelector("p").textContent = text;
      d.querySelector(".yes").textContent = yes;
      d.querySelector(".yes").onclick = () => d.close("yes");
      d.querySelector(".no").onclick = () => d.close();
      d.addEventListener("click", e => {
        const b = d.getBoundingClientRect();
        if (e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) d.close();
      });
      d.addEventListener("close", () => { d.remove(); done(d.returnValue === "yes"); });
      document.body.appendChild(d);
      d.showModal();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const note = el("privacy");
    if (note) note.textContent = STORAGE === "local"
      ? "Răspunsurile rămân doar pe acest dispozitiv."
      : "Răspunsurile sunt păstrate în cookie-uri, în acest browser. Site-ul nu le colectează și nu le analizează.";
    const wipe = el("wipe");
    if (wipe) wipe.addEventListener("click", () => {
      ask("Ștergi răspunsurile?", "Toate răspunsurile tale de pe acest site vor fi șterse definitiv.", "Șterge")
        .then(yes => { if (yes) { clear(); location.reload(); } });
    });
  });

  return { load, save, el, fmt, count, num, scale };
})();
