(() => {
  const { load, save, el, fmt, count, num, amount, MAX } = App;
  const luni = n => count(n, "lună", "luni");
  // key, label, unit, placeholder, error if missing (null = empty means 0)
  const F = [
    ["g", "1. Estimarea ta", "luni", "ex. 6", "Scrie câte luni estimezi."],
    ["s", "2. Bani disponibili azi", "lei", "ex. 20.000", "Scrie o sumă. Poate fi și 0."],
    ["c", "3. Cheltuieli într-o lună", "lei", "ex. 4.000", "Scrie cheltuielile tale lunare, o sumă mai mare decât 0."],
    ["p", "4. Venit lunar fără muncă (chirii, dobânzi, dividende)", "lei", "0", null]
  ];
  const saved = load("luni") || {}, V = {};

  const money = n => fmt(n, 2);

  function setError(k, msg) {
    el(k).setAttribute("aria-invalid", !!msg);
    el("e" + k).textContent = msg || "";
  }

  F.forEach(([k, label, unit, hint], i) => {
    const whole = k === "g", d = document.createElement("div");
    d.className = "card field";
    d.innerHTML = `<label for="${k}">${label}</label>
      <div class="box"><input type="text" id="${k}" inputmode="${whole ? "numeric" : "decimal"}" enterkeyhint="${i < 3 ? "next" : "done"}" autocomplete="off" placeholder="${hint}" aria-describedby="u${k} e${k}"><span id="u${k}">${unit}</span></div>
      <p class="err" id="e${k}"></p>`;
    el("fields").appendChild(d);
    const r = el(k), s = num(saved[k], 0, MAX);
    const put = amount(r, v => {
      if (v === null) delete V[k]; else V[k] = v;
      setError(k);
      el("out").hidden = true;
      save("luni", V);
    }, whole);
    if (s !== null) { V[k] = s; put(s); }
    // Enter moves to the next field; on the last one it shows the answer
    r.addEventListener("keydown", e => {
      if (e.key === "Enter" && i < 3) { e.preventDefault(); el(F[i + 1][0]).focus(); }
    });
  });

  el("form").addEventListener("submit", e => {
    e.preventDefault();
    const bad = F.filter(([k, , , , msg]) => {
      const wrong = msg && (V[k] === undefined || (k === "c" && V.c <= 0));
      setError(k, wrong ? msg : "");
      return wrong;
    });
    if (bad.length) { el("out").hidden = true; el(bad[0][0]).focus(); return; }
    if (V.p === undefined) { V.p = 0; el("p").value = "0"; }
    save("luni", V);
    const gap = V.c - V.p, cov = Math.round(V.p / V.c * 100), o = el("out");
    if (gap <= 0) {
      o.innerHTML = `<b>Venitul fără muncă îți acoperă integral cheltuielile (${fmt(cov)}%).</b>`;
    } else {
      o.innerHTML = `<b>Reziști ${luni(V.s / gap)}.</b><br>Estimarea ta: ${luni(V.g)}.<br>Calcul: ${money(V.s)} ÷ (${money(V.c)} − ${money(V.p)})<br>Capitalul tău acoperă acum ${cov}% din cheltuieli.`;
    }
    o.hidden = false;
    if (document.activeElement) document.activeElement.blur(); // closes the phone keyboard
    o.scrollIntoView({ block: "nearest" });
  });
})();
