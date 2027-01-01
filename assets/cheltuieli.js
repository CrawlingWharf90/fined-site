(() => {
  const { load, save, el, num, lei, MAX, amount } = App;
  // The first is the income, the rest are where it goes
  const C = ["Venit lunar", "Locuință și utilități", "Mâncare", "Transport", "Rate și datorii",
    "Telefon și abonamente", "Timp liber", "Economii", "Altele"], SAVINGS = 7;
  const saved = load("cheltuieli") || {};
  const S = {
    // two completions (estimate, after 30 days); null means not filled in
    v: [0, 1].map(t => C.map((_, i) => num(((saved.v || [])[t] || [])[i], 0, MAX))),
    t: saved.t === 1 ? 1 : 0
  };
  const round = n => Math.round(n * 100) / 100;

  const put = C.map((c, i) => {
    const d = document.createElement("div"), last = i === C.length - 1;
    d.className = "card field";
    d.innerHTML = `<label for="c${i}">${c}</label>
      <div class="box"><input type="text" id="c${i}" inputmode="decimal" enterkeyhint="${last ? "done" : "next"}" autocomplete="off" placeholder="0" aria-describedby="u${i}"><span id="u${i}">lei</span></div>`;
    el("fields").appendChild(d);
    // Enter moves to the next field; on the last one it closes the phone keyboard
    el("c" + i).addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      if (last) { e.target.blur(); el("sum").scrollIntoView({ block: "nearest" }); } else el("c" + (i + 1)).focus();
    });
    return amount(el("c" + i), v => { S.v[S.t][i] = v; save("cheltuieli", S); total(); });
  });

  function total() {
    const v = S.v[S.t], income = v[0], sum = round(v.slice(1).reduce((s, x) => s + (x || 0), 0));
    let h = `<p><b>Total repartizat: ${lei(sum)}</b>`;
    if (income === null) h += "<br>Scrie venitul lunar ca să vezi cât rămâne.";
    else {
      const rest = round(income - sum);
      h += rest >= 0 ? `<br>Nerepartizat: ${lei(rest)}` : `<br>Depășești venitul cu ${lei(-rest)}`;
      if (income > 0) h += `<br>Economii: ${Math.round((v[SAVINGS] || 0) / income * 100)}% din venit`;
    }
    h += "</p>";
    // Only what was filled in both times can be compared
    const both = C.map((_, i) => i).filter(i => S.v[0][i] !== null && S.v[1][i] !== null);
    if (both.length) {
      h += "<p><b>Real față de estimare</b></p>" + both.map(i => {
        const x = round(S.v[1][i] - S.v[0][i]);
        return `<div class="diff">${C[i]}<span>${x ? (x > 0 ? "+" : "−") + lei(Math.abs(x)) : "la fel"}</span></div>`;
      }).join("");
      if (both.length < C.length) h += "<small>Apar doar categoriile completate de ambele dăți.</small>";
    }
    el("sum").innerHTML = h;
  }
  function show() {
    put.forEach((p, i) => p(S.v[S.t][i]));
    [0, 1].forEach(k => el("t" + k).setAttribute("aria-pressed", k === S.t));
    total();
  }
  [0, 1].forEach(k => el("t" + k).addEventListener("click", () => { S.t = k; save("cheltuieli", S); show(); }));
  show();
})();
