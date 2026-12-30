(() => {
  const { load, save, el, fmt, num, scale } = App;
  // name, strength, risk, next step
  const T = [
    ["Cheltuitorul", "Te bucuri de prezent și ești generos.", "Cumpărături din impuls și rezerve mici.", "Așteaptă 24 de ore înaintea unei cumpărături neplanificate."],
    ["Economul", "Ești disciplinat și pregătit pentru neprevăzut.", "Amâni și cheltuieli utile sau bucurii reale.", "Stabilește în buget o sumă lunară pe care o cheltuiești fără vinovăție."],
    ["Evitantul", "Nu lași banii să îți domine gândurile.", "Facturi, datorii sau decizii amânate.", "Alege 15 minute pe săptămână pentru conturi."],
    ["Ascetul", "Pui valorile înaintea câștigului.", "Refuzi venituri sau economii care ți-ar face bine.", "Scrie un lucru bun pe care banii îl fac posibil."],
    ["Acumulatorul", "Ești ambițios și atent la creștere.", "Valoarea personală legată de sumă, timp puțin pentru altele.", "Definește în scris cât înseamnă destul."]
  ];
  // Question i belongs to pattern i % 5
  const Q = [
    "Cumpăr ceva când vreau să mă simt mai bine.", "Mă simt liniștit doar când am bani puși deoparte.", "Amân să mă uit la extrasul de cont.", "Cred că mulți bani schimbă omul în rău.", "Vreau ca averea mea să crească mereu, oricât aș avea.",
    "Îmi place să ofer cadouri și experiențe, chiar peste buget.", "Îmi vine greu să cheltuiesc, chiar pentru lucruri necesare.", "Las facturile sau deciziile financiare în grija altcuiva.", "Mă simt stânjenit să cer mai mulți bani pentru munca mea.", "Îmi măsor reușita în primul rând prin cât câștig.",
    "La final de lună mă întreb unde s-au dus banii.", "Verific des soldul și cheltuielile, ca să mă simt în control.", "Nu știu exact cât cheltuiesc într-o lună.", "Când am bani în plus, mă simt vinovat.", "Îmi sacrific timpul liber pentru a câștiga mai mult."
  ];
  const saved = load("personalitate") || [];
  let A = Q.map((_, i) => num(saved[i], 0, 10));

  const put = Q.map((t, i) => {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<p class="ask" id="l${i}">${i + 1}. ${t}</p>
      <div class="ends"><span>0 = deloc</span><span>10 = complet</span></div><div id="q${i}"></div>`;
    el("q").appendChild(c);
    return scale(el("q" + i), "q" + i, "l" + i, v => { A[i] = v; save("personalitate", A); result(); });
  });

  function result() {
    const left = A.filter(v => v === null).length, r = el("res");
    if (left) {
      r.innerHTML = `<h2>Rezultatul tău</h2><small>Mai ai ${left === 1 ? "o afirmație" : left + " afirmații"}.</small>`;
      return;
    }
    const sc = T.map((_, k) => Math.round((A[k] + A[k + 5] + A[k + 10]) / 3 * 10) / 10), mx = Math.max(...sc);
    const top = T.map((_, k) => k).filter(k => mx >= 4 && sc[k] >= mx - 1);
    const n = top.map(k => T[k][0]), list = n.length > 2 ? n.slice(0, -1).join(", ") + " și " + n[n.length - 1] : n.join(" și ");
    r.innerHTML = `<h2>${n.length ? (n.length > 1 ? "Combinația ta: " : "Tiparul tău principal: ") + list : "Niciun tipar nu iese în evidență"}</h2>
      ${T.map((t, k) => `<div>${t[0]}: ${fmt(sc[k], 1)} din 10</div><div class="bar"><i style="width:${sc[k] * 10}%"></i></div>`).join("")}
      ${top.map(k => `<p><b>${T[k][0]}</b><br>Punct forte: ${T[k][1]}<br>Risc: ${T[k][2]}<br>Pasul tău: ${T[k][3]}</p>`).join("")}`;
  }
  const up = () => { put.forEach((p, i) => p(A[i])); result(); };
  el("rst").addEventListener("click", () => { A = Q.map(() => null); save("personalitate", A); up(); window.scrollTo(0, 0); });
  up();
})();
