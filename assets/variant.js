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

// Tilpassar aktivitetsteksten til vald type, trinn og ABC-nivå.
// Valet blir berre lagra i adressa (?type=forsok&trinn=5-7&niva=B), ikkje i informasjonskapslar eller lokal lagring.
(function () {
  var skjema = document.getElementById("variantval");
  if (!skjema) return;
  skjema.hidden = false;
  var menyar = Array.prototype.slice.call(skjema.querySelectorAll("select"));
  var radioar = Array.prototype.slice.call(skjema.querySelectorAll("input[name=niva]"));
  var q = new URLSearchParams(location.search);

  menyar.forEach(function (m) {
    var v = q.get(m.name);
    for (var i = 0; i < m.options.length; i++) if (m.options[i].value === v) m.value = v;
  });
  radioar.forEach(function (r) { if (r.value === q.get("niva")) r.checked = true; });

  function passar(verdiar, valt) {
    return !verdiar || valt === "alle" || verdiar.split(" ").indexOf(valt) !== -1;
  }
  // Typar per trinn: eit val i éin meny skjuler det som ikkje passar i den andre (data-passar på valet)
  function avgrens() {
    menyar.forEach(function (m) {
      var annan = menyar.filter(function (x) { return x !== m; })[0];
      if (!annan) return;
      Array.prototype.forEach.call(m.options, function (o) {
        var passar = o.getAttribute("data-passar");
        var ok = !passar || annan.value === "alle" || passar.split(" ").indexOf(annan.value) !== -1;
        o.disabled = !ok; o.hidden = !ok;
      });
    });
    menyar.forEach(function (m) { if (m.options[m.selectedIndex] && m.options[m.selectedIndex].disabled) m.value = "alle"; });
  }
  function oppdater(e) {
    // Den menyen brukaren nett endra, vinn: den andre blir sett til «alle» om valet ikkje passar
    if (e && e.target && e.target.tagName === "SELECT") {
      var annan = menyar.filter(function (x) { return x !== e.target; })[0], o = e.target.options[e.target.selectedIndex];
      if (annan && o && o.getAttribute("data-passar") && annan.value !== "alle" && o.getAttribute("data-passar").split(" ").indexOf(annan.value) === -1) annan.value = "alle";
    }
    avgrens();
    var val = { type: "alle", trinn: "alle", niva: "alle" }, tekstar = [];
    menyar.forEach(function (m) {
      val[m.name] = m.value;
      if (m.value !== "alle") tekstar.push(m.options[m.selectedIndex].text);
    });
    var r = skjema.querySelector("input[name=niva]:checked");
    if (r) val.niva = r.value;
    if (val.niva !== "alle") tekstar.push("Nivå " + val.niva);
    Object.keys(val).forEach(function (k) { document.body.setAttribute("data-" + k, val[k]); });

    Array.prototype.forEach.call(document.querySelectorAll(".variant"), function (v) {
      v.hidden = !Object.keys(val).every(function (k) { return passar(v.getAttribute("data-" + k), val[k]); });
    });
    // Fasane i lærarrettleiinga (5E) som berre gjeld bestemte typar, t.d. engage = demonstrasjon
    Array.prototype.forEach.call(document.querySelectorAll("[data-fase-typar]"), function (f) {
      f.hidden = val.type !== "alle" && f.getAttribute("data-fase-typar").split(" ").indexOf(val.type) === -1;
    });
    // Fasar med typar som berre gjeld nokre trinn
    Array.prototype.forEach.call(document.querySelectorAll("[data-fase-trinn]"), function (f) {
      if (val.trinn !== "alle" && f.getAttribute("data-fase-trinn").split(" ").indexOf(val.trinn) === -1) f.hidden = true;
    });
    // Typar utan elevark (t.d. demonstrasjon): skjul elevarket og utskriftsknappane for det
    var utan = (skjema.getAttribute("data-utan-elevark") || "").split(" ").indexOf(val.type) !== -1 && val.type !== "alle";
    Array.prototype.forEach.call(document.querySelectorAll(".del-elev, .krev-elevark"), function (e) {
      (e.closest("li") || e).hidden = utan;
      if (e.classList.contains("del-elev")) e.hidden = utan;
    });
    Array.prototype.forEach.call(document.querySelectorAll(".ingen-elevark"), function (e) { e.hidden = !utan; });
    Array.prototype.forEach.call(document.querySelectorAll(".valt-variant"), function (s) {
      s.textContent = tekstar.length ? " – " + tekstar.join(", ") : "";
    });

    var p = new URLSearchParams();
    Object.keys(val).forEach(function (k) { if (val[k] !== "alle") p.set(k, val[k]); });
    var qs = p.toString() ? "?" + p.toString() : "";
    Array.prototype.forEach.call(document.querySelectorAll("a.behald-val"), function (a) {
      a.href = a.getAttribute("href").split("?")[0] + qs;
    });
    try { history.replaceState(null, "", location.pathname + qs); } catch (e) { /* t.d. file:// */ }
  }
  skjema.addEventListener("change", oppdater);
  skjema.addEventListener("submit", function (e) { e.preventDefault(); });
  oppdater();
})();
