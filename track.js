/* Visitor counter — same Supabase track_site_visit method as Peter's other sites. */
(function () {
  var URL_ = "https://vyojkugrbaluricnyjsb.supabase.co";
  var KEY_ = "sb_publishable_ZW4QUoVCxYcnZQc718K4xg_2lxCV1qM";
  var SITE = "zeslabs";
  var isNew = false;
  try {
    isNew = !localStorage.getItem(SITE + "_visited");
    if (isNew) localStorage.setItem(SITE + "_visited", "1");
  } catch (e) {}
  fetch(URL_ + "/rest/v1/rpc/track_site_visit", {
    method: "POST",
    headers: { apikey: KEY_, Authorization: "Bearer " + KEY_, "Content-Type": "application/json" },
    body: JSON.stringify({ site_key: SITE, new_visitor: isNew })
  }).then(function (r) { return r.json(); }).then(function (data) {
    var row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row.visitors === "undefined") return;
    var n = Number(row.visitors);
    var el = document.getElementById("visitCount");
    if (!el) return;
    el.textContent = n.toLocaleString() + (n === 1 ? " visitor" : " visitors") + " so far";
    el.hidden = false;
  }).catch(function () {});
})();
