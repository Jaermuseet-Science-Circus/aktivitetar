// GIF-animasjonar: stillbiletet blir vist til lesaren trykkjer «Spel av» (WCAG 2.2.2: rørsle skal kunne stoppast).
// Utan JavaScript er knappen ei vanleg lenkje til animasjonen.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("figure.animasjon"), function (fig) {
    var img = fig.querySelector("img[data-gif]"), lenkje = fig.querySelector(".animasjon-lenkje");
    if (!img || !lenkje) return;
    var plakat = img.getAttribute("src"), gif = img.getAttribute("data-gif");
    var knapp = document.createElement("button");
    knapp.type = "button"; knapp.className = "knapp sekundaer animasjon-knapp"; knapp.textContent = "Spel av animasjonen"; knapp.setAttribute("aria-pressed", "false");
    knapp.addEventListener("click", function () {
      var spel = knapp.getAttribute("aria-pressed") !== "true";
      img.setAttribute("src", spel ? gif : plakat);
      knapp.setAttribute("aria-pressed", String(spel));
      knapp.textContent = spel ? "Stopp animasjonen" : "Spel av animasjonen";
    });
    lenkje.parentNode.replaceChild(knapp, lenkje);
  });
})();

// Tilpassar aktivitetsteksten til vald gjennomføring (type), trinn og ABC-nivå.
// Vala står som valknappar i sidefeltet. Valet blir berre lagra i adressa (?type=forsok&trinn=5-7&niva=B),
// ikkje i informasjonskapslar eller lokal lagring.
(function () {
  var skjema = document.getElementById("variantval");
  var tilpassa = document.getElementById("tilpassa");
  if (!skjema) return;
  skjema.hidden = false;
  var q = new URLSearchParams(location.search);
  var grupper = ["type", "trinn", "niva"].filter(function (n) { return skjema.querySelector("input[name=" + n + "]"); });
  var knappar = function (n) { return Array.prototype.slice.call(skjema.querySelectorAll("input[name=" + n + "]")); };
  var valt = function (n) { var r = skjema.querySelector("input[name=" + n + "]:checked"); return r ? r.value : "alle"; };
  // Val frå adressa (t.d. frå filteret på framsida eller ei lenkje som er delt)
  grupper.forEach(function (n) { knappar(n).forEach(function (r) { if (r.value === q.get(n)) r.checked = true; }); });

  // Typar per trinn: eit val i éi gruppe gjer det som ikkje passar i den andre, utilgjengeleg (data-passar)
  function avgrens(sist) {
    if (grupper.indexOf("type") === -1 || grupper.indexOf("trinn") === -1) return;
    var par = { type: "trinn", trinn: "type" };
    // Det brukaren nett valde, vinn: passar ikkje valet i den andre gruppa, blir det nullstilt
    if (sist && par[sist]) {
      var o = skjema.querySelector("input[name=" + sist + "]:checked"), p = o && o.getAttribute("data-passar"), annan = valt(par[sist]);
      if (p && annan !== "alle" && p.split(" ").indexOf(annan) === -1) {
        var standard = knappar(par[sist]).filter(function (r) { return r.value === "alle" || !r.getAttribute("data-passar") || r.getAttribute("data-passar").split(" ").indexOf(o.value) !== -1; })[0];
        if (standard) standard.checked = true;
      }
    }
    // Trinn er alltid tilgjengelege (vel ein eit trinn typen ikkje passar for, blir typen bytt); typar som ikkje passar valt trinn, blir merkte
    ["type"].forEach(function (n) {
      var annan = valt(par[n]);
      knappar(n).forEach(function (r) {
        var p = r.getAttribute("data-passar");
        r.disabled = !!p && annan !== "alle" && p.split(" ").indexOf(annan) === -1;
        r.parentNode.classList.toggle("utilgjengeleg", r.disabled);
      });
    });
  }

  function passar(verdiar, v) { return !verdiar || v === "alle" || verdiar.split(" ").indexOf(v) !== -1; }
  var første = true;
  function oppdater(e) {
    avgrens(e && e.target && e.target.name);
    var val = { type: valt("type"), trinn: valt("trinn"), niva: valt("niva") }, tekstar = [];
    grupper.forEach(function (n) {
      var r = skjema.querySelector("input[name=" + n + "]:checked");
      if (r && r.value !== "alle") tekstar.push(n === "niva" ? "Nivå " + r.value : r.parentNode.textContent.trim() + (n === "trinn" && r.value !== "vgs" ? " trinn" : ""));
    });
    Object.keys(val).forEach(function (k) { document.body.setAttribute("data-" + k, val[k]); });

    Array.prototype.forEach.call(document.querySelectorAll(".variant"), function (v) {
      v.hidden = !Object.keys(val).every(function (k) { return passar(v.getAttribute("data-" + k), val[k]); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-fase-typar]"), function (f) {
      f.hidden = val.type !== "alle" && f.getAttribute("data-fase-typar").split(" ").indexOf(val.type) === -1;
    });
    // Fasar med typar som berre gjeld nokre trinn
    Array.prototype.forEach.call(document.querySelectorAll("[data-fase-trinn]"), function (f) {
      if (val.trinn !== "alle" && f.getAttribute("data-fase-trinn").split(" ").indexOf(val.trinn) === -1) f.hidden = true;
    });
    // Typar utan elevark (rein demonstrasjon): skjul elevarket og utskriftene for det
    var utan = (skjema.getAttribute("data-utan-elevark") || "").split(" ").indexOf(val.type) !== -1 && val.type !== "alle";
    Array.prototype.forEach.call(document.querySelectorAll(".del-elev, .krev-elevark"), function (el) {
      (el.closest("li") || el).hidden = utan;
      if (el.classList.contains("del-elev")) el.hidden = utan;
    });
    Array.prototype.forEach.call(document.querySelectorAll(".ingen-elevark"), function (el) { el.hidden = !utan; });
    // Rapportmalen høyrer til forsøket
    Array.prototype.forEach.call(document.querySelectorAll("[data-vis-type]"), function (el) {
      el.hidden = val.type !== "alle" && el.getAttribute("data-vis-type") !== val.type;
    });
    var tekst = tekstar.length ? tekstar.join(" · ") : "Alle variantar";
    Array.prototype.forEach.call(document.querySelectorAll(".valt-variant"), function (s) { s.textContent = tekstar.length ? " – " + tekstar.join(", ") : ""; });
    Array.prototype.forEach.call(document.querySelectorAll(".tilpassa-hovud"), function (h) { h.hidden = false; h.querySelector(".tilpassa-val").textContent = tekst; });
    // Ein kort markering viser at det er teksten til høgre som er endra (ikkje ved første lasting)
    if (tilpassa && !første) {
      tilpassa.classList.remove("oppdatert"); void tilpassa.offsetWidth; tilpassa.classList.add("oppdatert");
    }
    første = false;

    var p = new URLSearchParams();
    Object.keys(val).forEach(function (k) { if (val[k] !== "alle") p.set(k, val[k]); });
    var qs = p.toString() ? "?" + p.toString() : "";
    Array.prototype.forEach.call(document.querySelectorAll("a.behald-val"), function (a) {
      a.href = a.getAttribute("href").split("?")[0] + qs;
    });
    try { history.replaceState(null, "", location.pathname + qs); } catch (err) { /* t.d. file:// */ }
  }
  skjema.addEventListener("change", oppdater);
  skjema.addEventListener("submit", function (e) { e.preventDefault(); });
  oppdater();
})();
