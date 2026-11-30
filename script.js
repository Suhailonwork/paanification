/* ===== Paanification — front-end logic ===== */
(function () {
  "use strict";

  // Merge config.js defaults with any admin overrides saved in this browser.
  function getSettings() {
    var base = window.PAANIFICATION_CONFIG || {};
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem("paanification_settings") || "{}"); } catch (e) {}
    return Object.assign({}, base, saved);
  }
  window.getPaanificationSettings = getSettings;

  var s = getSettings();

  // ---- Year ----
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // ---- WhatsApp links ----
  var waDigits = (s.whatsapp || "").replace(/[^0-9]/g, "");
  var waMsg = encodeURIComponent("Hi Paanification! I'd like to know more about your shower / tap water filters.");
  var waUrl = waDigits ? ("https://wa.me/" + waDigits + "?text=" + waMsg) : "#";
  ["waOrder", "waFloat", "waIcon", "footWa", "waProduct"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.href = waUrl;
  });

  // ---- Amazon / Flipkart shop links (fall back to a store search) ----
  var amazonUrl = s.amazonUrl || "https://www.amazon.in/s?k=Paanification+shower+filter";
  var flipkartUrl = s.flipkartUrl || "https://www.flipkart.com/search?q=Paanification%20shower%20filter";
  ["amazonBtn", "footAmazon"].forEach(function (id) { var el = document.getElementById(id); if (el) el.href = amazonUrl; });
  ["flipkartBtn", "footFlipkart"].forEach(function (id) { var el = document.getElementById(id); if (el) el.href = flipkartUrl; });

  // ---- Phone / email ----
  var call = document.getElementById("callBtn");
  if (call && s.phone) call.href = "tel:" + s.phone.replace(/\s/g, "");
  var footPhone = document.getElementById("footPhone");
  if (footPhone && s.phone) { footPhone.href = "tel:" + s.phone.replace(/\s/g, ""); footPhone.textContent = s.phone; }
  var footEmail = document.getElementById("footEmail");
  if (footEmail && s.email) { footEmail.href = "mailto:" + s.email; footEmail.textContent = s.email; }

  // ---- Social follow links ----
  function setLink(id, url) { var el = document.getElementById(id); if (el && url) el.href = url; }
  setLink("igFollow", s.instagramProfile); setLink("igIcon", s.instagramProfile);
  setLink("fbFollow", s.facebookPageUrl); setLink("fbIcon", s.facebookPageUrl);

  // ---- Instagram embed ----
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

  // ---- Facebook embed (post if provided, else page plugin) ----
  var fbBox = document.getElementById("fbEmbed");
  if (fbBox && (s.facebookPostUrl || s.facebookPageUrl)) {
    if (window.location.protocol === "file:") {
      // FB SDK won't render from a local file:// preview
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

  // ---- FAQ accordion ----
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

  // ---- Mobile nav ----
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () { links.classList.toggle("open"); });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("open"); });
    });
  }
})();
