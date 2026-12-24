// Sale de Web.kt de la app Android (RESULTS): si se cambia, se cambia allí.
(function () {
  var h = location.hostname;
  var re = h.indexOf('metacritic') >= 0 ? /^\/game\/[^\/]+\/?(?:\?.*)?$/
         : h.indexOf('steampowered') >= 0 ? /^\/app\/\d+(?:\/[^\/]*)?\/?$/
         : /^\/game\/\d+\/?$/;
  if (re.test(location.pathname)) return 'here';
  var as = document.querySelectorAll('#search_resultsRows a.search_result_row[href], a.search_result_row[href]');
  if (!as.length) as = document.querySelectorAll('a[href]');
  var order = [], seen = {};
  function add(k, t) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    if (t && t.length <= 90 && seen[k].indexOf(t) < 0) seen[k].push(t);
  }
  for (var i = 0; i < as.length; i++) {
    var a = as[i], u;
    if (a.closest('header, nav, footer, [role="navigation"]')) continue;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { continue; }
    if (u.hostname !== location.hostname || !re.test(u.pathname)) continue;
    var k = u.origin + u.pathname;
    if (!seen[k]) { if (order.length >= 40) continue; seen[k] = []; order.push(k); }
    var last = u.pathname.replace(/\/$/, '').split('/').pop();
    if (!/^\d+$/.test(last)) add(k, decodeURIComponent(last).replace(/[-_]+/g, ' '));
    add(k, a.textContent); add(k, a.getAttribute('title')); add(k, a.getAttribute('aria-label'));
    var q = a.querySelectorAll('.title, h2, h3, h4, img[alt]');
    for (var j = 0; j < q.length; j++) add(k, q[j].tagName === 'IMG' ? q[j].getAttribute('alt') : q[j].textContent);
  }
  return order.length ? JSON.stringify(order.map(function (k) { return [k].concat(seen[k]); })) : '';
})()
