// Sale de Web.kt de la app Android (FIRST_RESULT): si se cambia, se cambia allí.
(function () {
  var h = location.hostname;
  var re = h.indexOf('metacritic') >= 0 ? /^\/game\/[^\/]+\/?(?:\?.*)?$/
         : h.indexOf('steampowered') >= 0 ? /^\/app\/\d+(?:\/[^\/]*)?\/?$/
         : /^\/game\/\d+\/?$/;
  if (re.test(location.pathname)) return 'here';
  var first = document.querySelector('#search_resultsRows a.search_result_row[href], a.search_result_row[href]');
  if (first) { try { var fu = new URL(first.getAttribute('href'), location.href); if (re.test(fu.pathname)) return fu.origin + fu.pathname; } catch (e) {} }
  var as = document.querySelectorAll('a[href]');
  for (var i = 0; i < as.length; i++) {
    var a = as[i];
    if (a.closest('header, nav, footer, [role="navigation"]')) continue;
    var u;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { continue; }
    if (u.hostname !== location.hostname) continue;
    if (re.test(u.pathname)) return u.origin + u.pathname;
  }
  return '';
})()
