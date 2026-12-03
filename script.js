/* ===== Paanification — front-end logic ===== */
(function () {
  "use strict";

  var cfg = window.PAANIFICATION_CONFIG || {};

  function readLocal() {
    try { return JSON.parse(localStorage.getItem("paanification_settings") || "{}"); }
    catch (e) { return {}; }
  }
  // Precedence: config defaults < live database < this device's saved preview.
  function merge(remote) { return Object.assign({}, cfg, remote || {}, readLocal()); }
  window.getPaanificationSettings = function () { return merge(null); };

  // ---- Static bits that don't depend on settings ----
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
  setupFaq();
  setupNav();

  // ---- Apply settings (links & contact) — can run more than once ----
  function applyLinks(s) {
    var waDigits = (s.whatsapp || "").replace(/[^0-9]/g, "");
    var waMsg = encodeURIComponent("Hi Paanification! I'd like to know more about your shower / tap water filters.");
    var waUrl = waDigits ? ("https://wa.me/" + waDigits + "?text=" + waMsg) : "#";
    setHref(["waOrder", "waFloat", "waIcon", "footWa", "waProduct"], waUrl);

    var amazonUrl = s.amazonUrl || "https://www.amazon.in/s?k=Paanification+shower+filter";
    var flipkartUrl = s.flipkartUrl || "https://www.flipkart.com/search?q=Paanification%20shower%20filter";
    setHref(["amazonBtn", "footAmazon"], amazonUrl);
    setHref(["flipkartBtn", "footFlipkart"], flipkartUrl);

    var call = document.getElementById("callBtn");
    if (call && s.phone) call.href = "tel:" + s.phone.replace(/\s/g, "");
    var footPhone = document.getElementById("footPhone");
    if (footPhone && s.phone) { footPhone.href = "tel:" + s.phone.replace(/\s/g, ""); footPhone.textContent = s.phone; }
    var footEmail = document.getElementById("footEmail");
    if (footEmail && s.email) { footEmail.href = "mailto:" + s.email; footEmail.textContent = s.email; }

    setHref(["igFollow", "igIcon"], s.instagramProfile);
    setHref(["fbFollow", "fbIcon"], s.facebookPageUrl);
  }

  function setHref(ids, url) {
    if (!url) return;
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) el.href = url; });
  }

  // ---- Social embeds — build ONCE, from the authoritative settings ----
  var embedsBuilt = false;
  function buildEmbeds(s) {
    if (embedsBuilt) return;
    embedsBuilt = true;

    var igBox = document.getElementById("igEmbed");
    if (igBox && s.instagramReelUrl && /instagram\.com/.test(s.instagramReelUrl)) {
      var clean = s.instagramReelUrl.split("?")[0].replace(/\/?$/, "/");
      igBox.innerHTML =
        '<blockquote class="instagram-media" data-instgrm-permalink="' + clean +
        '" data-instgrm-version="14" style="width:100%;max-width:400px;margin:0 auto;"></blockquote>';
      loadScript("https://www.instagram.com/embed.js", function () {
        if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
      });
    }

    var fbBox = document.getElementById("fbEmbed");
    if (fbBox && (s.facebookPostUrl || s.facebookPageUrl)) {
      if (window.location.protocol === "file:") {
        fbBox.innerHTML = '<div class="placeholder"><div class="big">👍</div>' +
          '<p>Facebook feed renders on the live site.<br>It won\'t load from a local file preview.</p></div>';
      } else if (s.facebookPostUrl) {
        fbBox.innerHTML = '<div id="fb-root"></div><div class="fb-post" data-href="' +
          s.facebookPostUrl + '" data-width="400"></div>';
        loadFbSdk();
      } else {
        fbBox.innerHTML = '<div id="fb-root"></div><div class="fb-page" data-href="' +
          s.facebookPageUrl + '" data-tabs="timeline" data-width="400" data-height="500" ' +
          'data-small-header="false" data-adapt-container-width="true" data-hide-cover="false" ' +
          'data-show-facepile="true"></div>';
        loadFbSdk();
      }
    }
  }

  function loadFbSdk() {
    loadScript("https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v19.0", function () {
      if (window.FB && window.FB.XFBML) window.FB.XFBML.parse();
    });
  }
  function loadScript(src, cb) {
    if (document.querySelector('script[src="' + src + '"]')) { if (cb) cb(); return; }
    var sc = document.createElement("script");
    sc.src = src; sc.async = true; sc.onload = cb || null;
    document.body.appendChild(sc);
  }

  // ---- Boot: show local instantly, then refresh from the live API ----
  applyLinks(merge(null));
  fetchRemote(function (remote) {
    var s = merge(remote);
    applyLinks(s);
    buildEmbeds(s);
  });

  function fetchRemote(cb) {
    if (window.location.protocol === "file:") { cb(null); return; }
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; cb(null); } }, 3500);
    fetch("/api/settings", { headers: { accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (done) return; done = true; clearTimeout(t); cb(j && typeof j === "object" ? j : null); })
      .catch(function () { if (done) return; done = true; clearTimeout(t); cb(null); });
  }

  // ---- FAQ accordion ----
  function setupFaq() {
    document.querySelectorAll(".faq-q").forEach(function (q) {
      q.addEventListener("click", function () {
        var item = q.parentElement;
        var a = item.querySelector(".faq-a");
        var isOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item.open").forEach(function (o) {
          o.classList.remove("open"); o.querySelector(".faq-a").style.maxHeight = null;
        });
        if (!isOpen) { item.classList.add("open"); a.style.maxHeight = a.scrollHeight + "px"; }
      });
    });
  }

  // ---- Mobile nav ----
  function setupNav() {
    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");
    if (toggle && links) {
      toggle.addEventListener("click", function () { links.classList.toggle("open"); });
      links.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { links.classList.remove("open"); });
      });
    }
  }
})();
