(() => {
  const { load, save, el, choices } = App;
  const OPT = ["Nu", "Parțial", "Da"]; // worth 0, 1 and 2 points
  const TABS = ["Acum", "La final de curs"], COLOR = ["#8FAF9A", "#5B86B0"];
  const A = [
    ["Venituri", [
      "Știu cât îmi intră, în medie, pe lună.",
      "Sursa mea principală de venit e stabilă pentru cel puțin încă un an.",
      "Am și o a doua sursă de venit, chiar mică.",
      "Am venituri care vin și când nu muncesc (dobânzi, chirii, dividende).",
      "Văd un drum clar de creștere a venitului meu în următorii ani."
    ]],
    ["Cheltuieli", [
      "Îmi notez cheltuielile, măcar o dată pe lună.",
      "Cunosc cheltuielile fixe (chirie, rate, facturi) și cât reprezintă din venit.",
      "Am un buget și îl respect în cea mai mare parte.",
      "În fiecare lună cheltuiesc mai puțin decât încasez.",
      "Am renunțat la cheltuielile repetitive de care nu mai am nevoie, cum sunt abonamentele uitate."
    ]],
    ["Datorii", [
      "Știu exact cât datorez și cui.",
      "Ratele mele sunt confortabile: nu mă strâng ca să le plătesc.",
      "Îmi plătesc ratele și facturile la timp.",
      "Nu am datorii cu dobânzi mari (card de credit, împrumuturi rapide).",
      "Nu iau un credit nou ca să plătesc unul vechi."
    ]],
    ["Economii și rezervă", [
      "Pun bani deoparte în fiecare lună, înainte să cheltuiesc restul.",
      "Am o rezervă pentru cel puțin 3 luni de cheltuieli esențiale.",
      "Am la îndemână o sumă pentru urgențe mici, de câteva zile.",
      "Am pus pe calendar cheltuielile mari ale anului și știu cât economisesc lunar pentru ele.",
      "Banii de rezervă stau într-un loc separat, unde nu îi cheltui din greșeală."
    ]],
    ["Protecție", [
      "Am asigurare medicală sau acces la servicii medicale când am nevoie.",
      "Asigurările obligatorii (locuința, mașina) sunt la zi.",
      "Dacă familia depinde de venitul meu, am o asigurare de viață sau un plan pentru ea.",
      "Actele importante sunt organizate și am copii ale lor.",
      "O persoană de încredere știe unde se află actele și conturile mele."
    ]],
    ["Investiții", [
      "Știu pentru ce investesc și pe ce termen.",
      "Investesc doar bani de care nu am nevoie în următorii 3 până la 5 ani.",
      "Banii sunt împărțiți în mai multe tipuri de active.",
      "Investesc regulat, în sume mici, nu din impuls.",
      "Știu ce scădere pot suporta fără să vând în panică."
    ]],
    ["Educație și informare", [
      "Citesc sau ascult ceva despre bani măcar o dată pe lună.",
      "Cunosc diferența dintre bani, venit și capital.",
      "Mă informez din surse de încredere, nu doar din rețele sociale.",
      "Pot explica pe scurt cuiva apropiat unde îmi sunt banii și de ce.",
      "Am învățat ceva nou despre bani sau despre meseria mea în ultimul an."
    ]],
    ["Mentalitate și sprijin", [
      "Iau deciziile financiare mari după ce am așteptat o zi.",
      "Mă opresc înainte să acționez când simt frică sau entuziasm puternic.",
      "Vorbesc deschis despre bani cu familia sau cu partenerul.",
      "Am pe cineva de încredere cu care mă pot sfătui.",
      "Știu să spun nu unei oferte care promite câștig garantat."
    ]]
  ];
  // Saved as two strings of 40 characters, one per completion: "0", "1", "2",
  // or "-" for an unanswered statement. Statement j of domain i is at i * 5 + j.
  const saved = load("evaluare") || {};
  const S = {
    v: [0, 1].map(t => Array.from({ length: 40 }, (_, n) => {
      const c = String((saved.v || [])[t] || "")[n];
      return c === "0" || c === "1" || c === "2" ? +c : null;
    })),
    t: saved.t === 1 ? 1 : 0
  };
  const store = () => save("evaluare", { v: S.v.map(a => a.map(x => x === null ? "-" : x).join("")), t: S.t });
  const started = t => S.v[t].some(x => x !== null);
  const score = (t, i) => S.v[t].slice(i * 5, i * 5 + 5).reduce((s, x) => s + (x || 0), 0);
  const pt = (i, r) => {
    const a = (i * 45 - 90) * Math.PI / 180;
    return [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)];
  };
  const shape = (r, style) => `<polygon points="${A.map((_, i) => pt(i, r(i)).join(",")).join(" ")}" ${style}/>`;

  function draw() {
    let h = "";
    [2, 4, 6, 8, 10].forEach(k => { h += shape(() => k * 9, 'fill="none" stroke="currentColor" stroke-opacity=".18"'); });
    const shown = [0, 1].filter(started);
    shown.forEach(t => { h += shape(i => score(t, i) * 9, `fill="${COLOR[t]}" fill-opacity=".3" stroke="${COLOR[t]}" stroke-width="2" stroke-linejoin="round"`); });
    A.forEach((_, i) => {
      const [x, y] = pt(i, 101);
      h += `<text x="${x}" y="${+y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${i + 1}</text>`;
    });
    el("w").innerHTML = h;
    el("legend").innerHTML = shown.length > 1 ? shown.map(t => `<span><i style="background:${COLOR[t]}"></i>${TABS[t]}</span>`).join("") : "";
    el("scores").innerHTML = A.map((a, i) => `<div><span>${i + 1}. ${a[0]}</span><b>${text(i)}</b></div>`).join("");
    A.forEach((_, i) => { el("s" + i).textContent = text(i); });
    const left = S.v[S.t].filter(x => x === null).length;
    el("left").textContent = left === 0 ? "Ai răspuns la toate afirmațiile." : left === 1 ? "Mai ai o afirmație." : `Mai ai ${left} ${left >= 20 ? "de " : ""}afirmații.`;
  }
  // "–" until the domain has at least one answer
  const text = i => S.v[S.t].slice(i * 5, i * 5 + 5).every(x => x === null) ? "–" : score(S.t, i) + " din 10";

  const put = [];
  A.forEach(([name, qs], i) => {
    const c = document.createElement("section");
    c.className = "card domain";
    c.innerHTML = `<h2>${i + 1}. ${name}<span id="s${i}"></span></h2>` + qs.map((q, j) =>
      `<p class="ask" id="l${i * 5 + j}">${q}</p><div class="choice" id="q${i * 5 + j}"></div>`).join("");
    el("list").appendChild(c);
    qs.forEach((_, j) => {
      const n = i * 5 + j;
      put.push(choices(el("q" + n), "q" + n, "l" + n, OPT, v => { S.v[S.t][n] = v; store(); draw(); }));
    });
  });

  function show() {
    put.forEach((p, n) => p(S.v[S.t][n]));
    [0, 1].forEach(k => el("t" + k).setAttribute("aria-pressed", k === S.t));
    draw();
  }
  [0, 1].forEach(k => el("t" + k).addEventListener("click", () => { S.t = k; store(); show(); }));
  el("see").addEventListener("click", () => el("chart").scrollIntoView({ block: "start" }));
  show();
})();
