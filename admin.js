(function () {
  "use strict";
  var ENDPOINT = "https://imnotsure.xyz/api/feedback/view";
  var KEY = "sp_admin_pw";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };

  function pw() { try { return sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setPw(v) { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch (e) {} }

  function call(extra) {
    var body = { password: pw() };
    if (extra) for (var k in extra) body[k] = extra[k];
    return fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); });
  }

  function cell(v) { return v > 0 ? v + "/5" : "n. z."; }
  function avg(entries, k) {
    var v = entries.map(function (e) { return e[k]; }).filter(function (x) { return x > 0; });
    return v.length ? (v.reduce(function (a, b) { return a + b; }, 0) / v.length).toFixed(1) : "–";
  }

  function render(entries) {
    $("stats").innerHTML =
      '<div><span>Bewertungen</span><b>' + entries.length + "</b></div>" +
      '<div><span>Zufriedenheit</span><b>' + avg(entries, "overall") + "</b></div>" +
      '<div><span>Freundlichkeit</span><b>' + avg(entries, "friendliness") + "</b></div>" +
      '<div><span>Problemlösung</span><b>' + avg(entries, "solution") + "</b></div>";
    $("count").textContent = entries.length + (entries.length === 1 ? " Eintrag" : " Einträge");
    $("list").innerHTML = entries.length
      ? entries.map(function (e) {
          var d = new Date(e.at);
          return '<li data-id="' + esc(e.id) + '"><div class="top"><b>' + esc(e.name || "Anonym") + "</b>" +
            "<time>" + d.toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) + "</time>" +
            '<button type="button" data-del="' + esc(e.id) + '">Löschen</button></div>' +
            '<p class="rates">Zufriedenheit ' + cell(e.overall) + " · Freundlichkeit " + cell(e.friendliness) + " · Problemlösung " + cell(e.solution) + "</p>" +
            (e.comment ? '<p class="c">' + esc(e.comment) + "</p>" : "") + "</li>";
        }).join("")
      : "<li>Noch keine Bewertungen.</li>";
    Array.prototype.forEach.call(document.querySelectorAll("[data-del]"), function (btn) {
      btn.addEventListener("click", function () {
        if (!confirm("Diese Bewertung löschen?")) return;
        call({ delete: btn.getAttribute("data-del") }).then(function (r) { if (r.j && r.j.ok) render(r.j.entries); });
      });
    });
  }

  function show(ok) { $("login").hidden = ok; $("dash").hidden = !ok; }

  function load() {
    return call().then(function (r) {
      if (r.j && r.j.ok) { show(true); render(r.j.entries); return true; }
      if (r.status === 401) { setPw(""); }
      return false;
    });
  }

  $("lf").addEventListener("submit", function (e) {
    e.preventDefault();
    $("lerr").hidden = true;
    setPw($("pw").value);
    load().then(function (ok) {
      if (!ok) { $("lerr").hidden = false; $("lerr").textContent = "Falsches Passwort oder zu viele Versuche."; }
    }).catch(function () { $("lerr").hidden = false; $("lerr").textContent = "Keine Verbindung."; });
  });
  $("reload").addEventListener("click", function () { load(); });
  $("logout").addEventListener("click", function () { setPw(""); show(false); $("pw").value = ""; });

  if (pw()) load().catch(function () {});
})();
