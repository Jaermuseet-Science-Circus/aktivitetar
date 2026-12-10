// Søk og filtrering i nettlesaren. Utan JavaScript blir alle aktivitetane viste.
(function () {
  var skjema = document.getElementById("filter");
  var kort = Array.prototype.slice.call(document.querySelectorAll("#liste .kort"));
  var tal = document.getElementById("tal");
  var ingen = document.getElementById("ingen");
  var felt = ["fag", "trinn", "type", "tema"];

  function valde(namn) {
    return Array.prototype.slice.call(skjema.querySelectorAll('input[name="' + namn + '"]:checked')).map(function (i) { return i.value; });
  }
  /* Tema blir først viste når eitt eller fleire fag er valde, og då berre tema som finst i aktivitetar
     med desse faga. Utan JavaScript blir alle tema viste. */
  var temaHint = document.getElementById("tema-hint");
  var temaEtikettar = Array.prototype.slice.call(skjema.querySelectorAll('input[name="tema"]')).map(function (i) { return i.parentNode; });
  function oppdaterTema() {
    var fag = valde("fag"), lov = {};
    kort.forEach(function (k) {
      var kf = JSON.parse(k.dataset.fag);
      if (fag.some(function (f) { return kf.indexOf(f) !== -1; })) JSON.parse(k.dataset.tema).forEach(function (t) { lov[t] = true; });
    });
    var synlege = 0;
    temaEtikettar.forEach(function (l) {
      var inp = l.querySelector("input"), vis = !!lov[inp.value];
      l.hidden = !vis;
      if (!vis) inp.checked = false;
      if (vis) synlege++;
    });
    if (temaHint) {
      temaHint.hidden = synlege > 0;
      temaHint.textContent = fag.length ? "Ingen tema for dei valde faga." : "Vel eitt eller fleire fag for å sjå tema.";
    }
  }
  function oppdater() {
    oppdaterTema();
    var ord = document.getElementById("sok").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var filter = {};
    felt.forEach(function (f) { filter[f] = valde(f); });
    var synlege = 0;
    kort.forEach(function (k) {
      var ok = ord.every(function (o) { return k.dataset.sok.indexOf(o) !== -1; });
      // Innan same gruppe: eitt av vala (ELLER). Mellom grupper: alle (OG).
      felt.forEach(function (f) {
        if (ok && filter[f].length) {
          var verdiar = JSON.parse(k.dataset[f]);
          ok = filter[f].some(function (v) { return verdiar.indexOf(v) !== -1; });
        }
      });
      // Både type og trinn valt: aktiviteten må ha ein av typane for eitt av trinna (typar per trinn)
      if (ok && filter.type.length && filter.trinn.length && k.dataset.kombi) {
        var kombi = JSON.parse(k.dataset.kombi);
        ok = filter.type.some(function (t) { return filter.trinn.some(function (x) { return kombi.indexOf(t + "|" + x) !== -1; }); });
      }
      k.hidden = !ok;
      if (ok) synlege++;
    });
    // Er nøyaktig eitt trinn eller éin type vald, blir aktiviteten opna med tekst for det valet.
    var p = [];
    if (filter.trinn.length === 1) p.push("trinn=" + encodeURIComponent(filter.trinn[0]));
    if (filter.type.length === 1) p.push("type=" + encodeURIComponent(typeId(filter.type[0])));
    var typeParam = p.length ? "?" + p.join("&") : "";
    kort.forEach(function (k) {
      var a = k.querySelector("h2 a");
      a.href = a.getAttribute("href").split("?")[0] + typeParam;
    });
    tal.textContent = synlege === 1 ? "1 aktivitet" : synlege + " aktivitetar";
    ingen.hidden = synlege !== 0;
  }
  function typeId(s) {
    return s.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  skjema.addEventListener("input", oppdater);
  skjema.addEventListener("change", oppdater);
  skjema.addEventListener("submit", function (e) { e.preventDefault(); });
  skjema.addEventListener("reset", function () { setTimeout(oppdater, 0); });
  oppdater();
})();
