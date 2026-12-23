// Sale de Web.kt de la app Android (SCRIPT): si se cambia, se cambia allí.
(function () {
  function hoursOf(t) {
    if (!t) return null;
    t = String(t).replace(',', '.');
    var hm = t.match(/(\d+)\s*h\s*(\d+)\s*m/i);
    if (hm) return parseInt(hm[1]) + parseInt(hm[2]) / 60;
    var m = t.match(/(\d+(?:\.\d+)?)\s*(½)?\s*(hours?|hrs?|h\b|mins?|m\b)?/i);
    if (!m) return null;
    var v = parseFloat(m[1]) + (m[2] ? 0.5 : 0);
    if (m[3] && /^m/i.test(m[3])) v = v / 60;
    return v;
  }
  function after(text, labelRe) {
    var m = text.match(new RegExp(labelRe + '[\\s|:]*([0-9][0-9.,]*\\s*½?\\s*(?:h\\s*[0-9]+\\s*m|hours?|hrs?|h|mins?|m)?)', 'i'));
    return m ? hoursOf(m[1]) : null;
  }
  var r = { url: location.href, title: document.title, page: '' };
  var host = location.hostname;
  var body = document.body ? document.body.innerText : '';
  var h1 = document.querySelector('h1');
  if (h1) r.name = h1.innerText.trim();

  if (host.indexOf('howlongtobeat') >= 0) {
    r.site = 'hltb';
    r.page = location.pathname.indexOf('/game/') === 0 ? 'game' : 'other';
    try {
      var nd = document.getElementById('__NEXT_DATA__');
      if (nd) {
        var g = JSON.parse(nd.textContent).props.pageProps.game.data.game[0];
        if (g.game_name) r.name = g.game_name;
        if (g.comp_main) r.main = g.comp_main / 3600;
        if (g.comp_plus) r.plus = g.comp_plus / 3600;
        if (g.comp_100) r.comp = g.comp_100 / 3600;
        if (g.game_image) r.cover = 'https://howlongtobeat.com/games/' + encodeURIComponent(g.game_image);
        r.release = g.release_eu || g.release_world || g.release_na || '';
      }
    } catch (e) {}
    // Carátula: la de los datos de la página o, si no, la imagen de vista previa o la del juego
    if (!r.cover && r.page === 'game') {
      var og = document.querySelector('meta[property="og:image"]');
      if (og && /\/games\//.test(og.content || '')) r.cover = og.content;
      else {
        var im = document.querySelector('img[src*="/games/"]');
        if (im) r.cover = new URL(im.getAttribute('src'), location.href).href.split('?')[0];
      }
    }
    if (r.page === 'game') {
      if (r.main == null) r.main = after(body, 'Main Story');
      if (r.plus == null) r.plus = after(body, 'Main \\+ Extras?');
      if (r.comp == null) r.comp = after(body, 'Completionist');
    }
  }

  if (host.indexOf('metacritic') >= 0) {
    r.site = 'metacritic';
    r.page = location.pathname.indexOf('/game/') === 0 ? 'game' : 'other';
    if (r.page === 'game') {
      var ld = document.querySelectorAll('script[type="application/ld+json"]');
      for (var i = 0; i < ld.length; i++) {
        try {
          var o = JSON.parse(ld[i].textContent);
          var list = Array.isArray(o) ? o : [o];
          for (var k = 0; k < list.length; k++) {
            var a = list[k].aggregateRating;
            if (a && a.ratingValue != null) {
              var v = parseFloat(a.ratingValue);
              if (a.bestRating && parseFloat(a.bestRating) <= 10) v = v * 10;
              if (r.meta == null && v > 0) r.meta = Math.round(v);
              if (list[k].name) r.name = list[k].name;
            }
          }
        } catch (e) {}
      }
      function scoreIn(sel) {
        var el = document.querySelector(sel);
        if (!el) return null;
        var s = el.querySelector('.c-siteReviewScore') || el;
        var m = s.innerText.match(/\d+(?:[.,]\d)?/);
        return m ? parseFloat(m[0].replace(',', '.')) : null;
      }
      var c = scoreIn('[data-testid="critic-score-info"]');
      if (c != null && c > 10) r.meta = Math.round(c);
      var u = scoreIn('[data-testid="user-score-info"]');
      if (u != null && u <= 10) r.user = u;
      if (r.meta == null) { var mm = body.match(/Metascore[\s\S]{0,120}?\b(\d{2,3})\b(?!\s*(?:critic|reviews?|ratings?))/i); if (mm) r.meta = parseInt(mm[1]); }
      if (r.user == null) { var um = body.match(/User\s*Score[\s\S]{0,120}?\b(\d(?:\.\d)|10(?:\.0)?)\b(?!\s*(?:critic|reviews?|ratings?|user\s*(?:reviews?|ratings?)))/i); if (um) r.user = parseFloat(um[1]); }
    }
  }
  if (host.indexOf('steampowered') >= 0) {
    r.site = 'steam';
    r.page = /^\/app\/\d+/.test(location.pathname) ? 'game' : 'other';
    if (r.page === 'game') {
      var an = document.getElementById('appHubAppName') || document.querySelector('.apphub_AppName');
      if (an && an.innerText.trim()) r.name = an.innerText.trim();
      // Filas de reseñas: se prefiere «Todas las reseñas»; nunca las recientes
      var rows = document.querySelectorAll('.user_reviews_summary_row, .user_reviews_summary_bar, #userReviews .user_reviews_summary_row');
      var best = null, fallback = null;
      for (var q = 0; q < rows.length; q++) {
        var t = (rows[q].getAttribute('data-tooltip-html') || '') + ' ' + rows[q].innerText;
        var pm = t.match(/(\d{1,3})\s*%/);
        if (!pm) continue;
        var isRecent = /recent|recient/i.test(rows[q].innerText) || rows[q].querySelector('.recent');
        var isAll = /all reviews|todas las rese/i.test(rows[q].innerText) || rows[q].querySelector('.all');
        if (isAll && best == null) best = parseInt(pm[1]);
        else if (!isRecent && fallback == null) fallback = parseInt(pm[1]);
      }
      var st = best != null ? best : fallback;
      if (st == null) {
        var lines = body.split('\n');
        for (var L = 0; L < lines.length && st == null; L++) {
          if (/recient|recent/i.test(lines[L])) continue;
          var lm = lines[L].match(/\((\d{1,3})\s*%\s*(?:de|of)\s*[\d.,]+\)/i);
          if (lm) st = parseInt(lm[1]);
        }
      }
      if (st != null) r.steam = st;
    }
  }
  return JSON.stringify(r);
})()
