/* Fills in how much of each exercise has been answered. */
(() => {
  const { load } = App;
  const luni = load("luni") || {}, roata = load("roata") || {}, pers = load("personalitate");
  const chelt = load("cheltuieli") || {}, ev = load("evaluare") || {};
  const filled = a => Array.isArray(a) ? a.filter(v => typeof v === "number").length : 0;
  const done = {
    luni: ["g", "s", "c", "p"].filter(k => typeof luni[k] === "number").length,
    roata: filled(roata.v && roata.v[0]),
    personalitate: filled(pers),
    cheltuieli: filled(chelt.v && chelt.v[0]),
    evaluare: String(ev.v && ev.v[0] || "").replace(/[^012]/g, "").length
  };
  document.querySelectorAll("[data-progress]").forEach(p => {
    const total = +p.dataset.total, n = Math.min(done[p.dataset.progress], total);
    p.innerHTML = `<small>${n} din ${total} răspunsuri</small><div class="bar"><i style="width:${n / total * 100}%"></i></div>`;
  });
})();
