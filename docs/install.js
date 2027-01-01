(function () {
  "use strict";
  var cfg = window.PLAY_CONFIG || {};
  var repo = cfg.repo || "";
  var m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
  if (!repo && m) {
    var seg = location.pathname.split("/").filter(Boolean)[0];
    if (seg) repo = m[1] + "/" + seg;
  }
  var dl = repo ? "https://github.com/" + repo + "/releases/download" : "";
  var webUrl = /^https:\/\//.test(cfg.webUrl || "") ? cfg.webUrl : "";

  var devices = {
    windows: { name: "Ordinateur Windows", hint: "IPTV Player" },
    tv: { name: "Android TV / Fire TV", hint: "PLAY TV" },
    android: { name: "Téléphone ou tablette Android", hint: "PLAY TV" },
    ios: { name: "iPhone / iPad", hint: "PLAY Web" }
  };

  function detect() {
    var ua = navigator.userAgent || "";
    if (/AFTT|AFTM|AFTB|AFTS|AFTN|Android TV|SMART-TV|SmartTV|BRAVIA|Fire TV|GoogleTV|Tizen|Web0S/i.test(ua)) return "tv";
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    if (/Android/i.test(ua)) return "android";
    if (/Windows/i.test(ua)) return "windows";
    return "windows";
  }

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function li(text) { return el("li", { text: text }); }
  function link(text, href, cls) { return el("a", { href: href, "class": cls || "btn", text: text, rel: "noopener" }); }

  var info = { win: null, tv: null, winZip: null };

  function card(kind) {
    var box = document.getElementById("main");
    box.replaceChildren();
    document.getElementById("lead").textContent = "Installation : " + devices[kind].name;
    if (!dl && kind !== "ios") {
      box.appendChild(el("p", { text: "Cette page n'a pas pu deviner le dépôt des fichiers. Ouvre config.js et renseigne la ligne « repo »." }));
      return;
    }
    if (kind === "windows") {
      box.appendChild(el("h3", { text: "IPTV Player pour Windows" }));
      box.appendChild(el("p", { "class": "muted", text: versionLine(info.win) }));
      box.appendChild(link("Télécharger le paquet Windows", dl + "/win/IPTV-Player-Windows.zip"));
      var ol = el("ol");
      ["Ouvre le zip téléchargé et extrais le dossier « IPTV-Player » à un endroit où tu peux écrire (Documents, Bureau…). Pas dans « Program Files ».",
       "Lance IPTV-Player.exe. Si Windows affiche « Windows a protégé votre ordinateur », clique sur « Informations complémentaires » puis « Exécuter quand même ».",
       "Connecte-toi à PLAY Cloud comme d'habitude.",
       "Les versions suivantes : Compte → Mises à jour → « Rechercher une mise à jour »."].forEach(function (t) { ol.appendChild(li(t)); });
      box.appendChild(ol);
      box.appendChild(el("p", { "class": "warn", text: "Si la protection « Smart App Control » de Windows 11 est activée, elle peut refuser l'exécutable (il n'est pas signé par un éditeur payant). Dans ce cas, installe-le sur un appareil où elle est désactivée ou en mode évaluation." }));
      if (info.winZip === false) box.appendChild(el("p", { "class": "warn", text: "Le paquet n'est pas encore déposé dans le dépôt public : demande à Sacha de lancer « 2 - Fabriquer le paquet d'installation Windows » avec publication." }));
    } else if (kind === "tv" || kind === "android") {
      var apk = dl + "/tv/PLAY-TV.apk";
      box.appendChild(el("h3", { text: "PLAY TV" + (kind === "tv" ? " pour Android TV / Fire TV" : " pour Android") }));
      box.appendChild(el("p", { "class": "muted", text: versionLine(info.tv) }));
      if (kind === "android") {
        box.appendChild(link("Télécharger PLAY TV (APK)", apk));
        var o2 = el("ol");
        ["Ouvre le fichier téléchargé.", "Si Android le demande, autorise ton navigateur à installer des applications, puis reviens en arrière et relance l'installation.",
         "Touche « Installer ». Les versions suivantes : Compte → Mises à jour."].forEach(function (t) { o2.appendChild(li(t)); });
        box.appendChild(o2);
      } else {
        var o = el("ol");
        o.appendChild(li("Installe l'application gratuite « Downloader » (éditeur AFTVnews) depuis la boutique d'applications de ta TV."));
        o.appendChild(li("Dans les paramètres de la TV, autorise « Downloader » à installer des applications inconnues."));
        o.appendChild(li("Ouvre Downloader et saisis cette adresse exactement :"));
        box.appendChild(o);
        var shortTv = (window.PLAY_CONFIG && window.PLAY_CONFIG.tvShortUrl) || "";
        box.appendChild(el("div", { "class": "code", text: shortTv || apk }));
        if (shortTv) box.appendChild(el("p", { "class": "muted", text: "Adresse complète (si l'adresse courte ne marche pas) : " + apk }));
        box.appendChild(el("ol", { start: "4" }, [li("Laisse le téléchargement se terminer, puis « Installer »."), li("Ouvre PLAY TV et connecte-toi avec le QR code. Les versions suivantes : Compte → Mises à jour.")]));
        if (!shortTv) box.appendChild(el("p", { "class": "muted", text: "Astuce : l'adresse est longue. Tu peux aussi la copier depuis cette page sur un téléphone et utiliser le clavier de la télécommande mobile de ta TV." }));
      }
    } else {
      box.appendChild(el("h3", { text: "PLAY Web pour iPhone et iPad" }));
      box.appendChild(el("p", { "class": "muted", text: "Pas d'application à installer : un site à mettre sur l'écran d'accueil." }));
      if (webUrl) box.appendChild(link("Ouvrir PLAY Web", webUrl));
      var o3 = el("ol");
      ["Ouvre PLAY Web dans Safari.", "Touche le bouton Partager, puis « Sur l'écran d'accueil ».", "Connecte-toi avec ton compte PLAY. Pour lire, installe VLC (gratuit) depuis l'App Store.",
       "PLAY Web se met à jour tout seul à chaque ouverture."].forEach(function (t) { o3.appendChild(li(t)); });
      box.appendChild(o3);
    }
  }

  function versionLine(i) {
    return i ? "Dernière version : " + i.v + (i.d ? " (" + i.d + ")" : "") : "";
  }

  function tiles(current) {
    var g = document.getElementById("grid");
    g.replaceChildren();
    Object.keys(devices).forEach(function (k) {
      var b = el("button", { "class": "tile" + (k === current ? " on" : ""), type: "button" }, [el("b", { text: devices[k].name }), el("span", { text: devices[k].hint })]);
      b.addEventListener("click", function () { card(k); tiles(k); window.scrollTo(0, 0); });
      g.appendChild(b);
    });
  }

  function fetchTag(tag, slot) {
    if (!repo) return;
    fetch("https://api.github.com/repos/" + repo + "/releases/tags/" + tag, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) return;
        var names = (j.assets || []).map(function (a) { return a.name; });
        var v = /Version ([0-9]+(?:\.[0-9]+){1,3})/.exec(j.body || "");
        if (slot === "win") info.winZip = names.indexOf("IPTV-Player-Windows.zip") >= 0;
        var when = "";
        (j.assets || []).forEach(function (a) { if (a.name === (slot === "win" ? "IPTV-Player.exe" : "PLAY-TV.apk")) when = String(a.updated_at || "").slice(0, 10); });
        if (v) info[slot] = { v: v[1], d: when };
      }).catch(function () {}).then(function () { card(current); });
  }

  var current = detect();
  card(current);
  tiles(current);

  // QR de cette page, utile depuis un ordinateur pour l'envoyer à un téléphone.
  if (current === "windows" && typeof qrcode === "function") {
    try {
      var q = qrcode(0, "M");
      q.addData(location.href.split("#")[0]);
      q.make();
      document.getElementById("qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
      document.getElementById("pageAddr").textContent = location.href.split("#")[0];
      document.getElementById("share").hidden = false;
    } catch (e) {}
  }
  fetchTag("win", "win");
  fetchTag("tv", "tv");
})();
