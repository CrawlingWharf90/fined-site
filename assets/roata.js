(() => {
  const { load, save, el, num, scale } = App;
  const D = ["Sănătate și energie", "Liniște sufletească", "Familie și relații", "Prieteni și comunitate",
    "Muncă și împlinire", "Situația financiară", "Timp și odihnă", "Dăruire și sens"];
  const C = ["#9CC5A1", "#9DC3D6", "#E8A9A4", "#C9B6DC", "#F2CB8B", "#7FB7B0", "#BFCB8E", "#D8A7B8"];
  const saved = load("roata") || {};
  const S = {
    // two completions (now, end of course); null means not answered yet
    v: [0, 1].map(t => D.map((_, i) => num(((saved.v || [])[t] || [])[i], 0, 10))),
    s: [0, 1].map(t => num((saved.s || [])[t], 0, 10)),
    t: saved.t === 1 ? 1 : 0
  };
  const R = 88, pt = (r, a) => (r * Math.cos(a)).toFixed(2) + " " + (r * Math.sin(a)).toFixed(2);
  const sector = (i, r) => {
    const a = (i * 45 - 90) * Math.PI / 180;
    return `M0 0L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, a + Math.PI / 4)}Z`;
  };

  function draw() {
    let h = "";
    D.forEach((_, i) => {
      const a = (i * 45 - 67.5) * Math.PI / 180, v = S.v[S.t][i];
      h += `<path d="${sector(i, R)}" fill="${C[i]}" opacity=".2"/>`;
      if (v) h += `<path d="${sector(i, v * R / 10)}" fill="${C[i]}"/>`;
      h += `<text x="${(99 * Math.cos(a)).toFixed(1)}" y="${(99 * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${i + 1}</text>`;
    });
    for (let k = 1; k <= 10; k++) h += `<circle r="${k * R / 10}" fill="none" stroke="currentColor" stroke-opacity=".15"/>`;
    el("w").innerHTML = h;
  }

  const put = D.map((d, i) => {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<p class="ask" id="l${i}">${i + 1}. ${d}</p><div id="r${i}"></div>`;
    el("list").appendChild(c);
    return scale(el("r" + i), "r" + i, "l" + i, v => { S.v[S.t][i] = v; save("roata", S); draw(); });
  });
  const putStep = scale(el("step"), "step", "lstep", v => { S.s[S.t] = v; save("roata", S); });

  function show() {
    put.forEach((p, i) => p(S.v[S.t][i]));
    putStep(S.s[S.t]);
    [0, 1].forEach(k => el("t" + k).setAttribute("aria-pressed", k === S.t));
    draw();
  }
  [0, 1].forEach(k => el("t" + k).addEventListener("click", () => { S.t = k; save("roata", S); show(); }));
  show();
})();
