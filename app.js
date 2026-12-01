(function () {
  "use strict";
  var ENDPOINT = "https://imnotsure.xyz/api/feedback";

  // Build the 1 to 5 + "trifft nicht zu" scales
  document.querySelectorAll(".q").forEach(function (fs) {
    var q = fs.getAttribute("data-q");
    var html = '<div class="scale" role="radiogroup">';
    for (var i = 1; i <= 5; i++) {
      html += '<label><input type="radio" name="' + q + '" value="' + i + '" aria-label="' + i + ' von 5"><span>' + i + "</span></label>";
    }
    html += '<label class="na"><input type="radio" name="' + q + '" value="0"><span>trifft nicht zu</span></label></div>';
    html += '<div class="ends"><span>1 = schlecht</span><span>5 = sehr gut</span></div>';
    fs.insertAdjacentHTML("beforeend", html);
  });

  var form = document.getElementById("f");
  var err = document.getElementById("err");
  var send = document.getElementById("send");
  function val(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? Number(el.value) : null;
  }
  function showErr(msg) { err.textContent = msg; err.hidden = false; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.hidden = true;
    var data = {
      overall: val("overall"),
      friendliness: val("friendliness"),
      solution: val("solution"),
      comment: document.getElementById("comment").value.trim(),
      name: document.getElementById("name").value.trim(),
      consent: document.getElementById("consent").checked,
      website: document.getElementById("website").value,
    };
    if (data.overall == null || data.friendliness == null || data.solution == null) {
      return showErr("Bitte alle drei Fragen beantworten.");
    }
    if (!data.consent) return showErr("Bitte Einwilligung bestätigen.");
    send.disabled = true;
    send.textContent = "Senden …";
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (j && j.ok) {
          form.hidden = true;
          document.getElementById("thanks").hidden = false;
          window.scrollTo({ top: 0 });
          return;
        }
        showErr(j && j.error === "too_many" ? "Zu viele Anfragen. Bitte später erneut versuchen." : "Übermittlung fehlgeschlagen. Bitte erneut versuchen.");
      })
      .catch(function () { showErr("Keine Verbindung. Bitte später erneut versuchen."); })
      .then(function () { send.disabled = false; send.textContent = "Absenden"; });
  });
})();
