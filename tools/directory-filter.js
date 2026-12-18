/* Free maps by state: the "Find a state or a national forest" box. Without JavaScript the page shows every state and the
   jump list; with it, typing narrows the list. Nothing is sent anywhere. Tested by tests/directory.test.cjs. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DirectoryFilter = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function normalize(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  /** True when every word typed appears in the state's search text (its name, postal code and forests). */
  function matches(searchText, query) {
    var q = normalize(query);
    if (!q) return true;
    var hay = ' ' + normalize(searchText) + ' ';
    return q.split(' ').every(function (w) {
      return w.length <= 2 ? hay.indexOf(' ' + w + ' ') >= 0 : hay.indexOf(w) >= 0;
    });
  }
  function init(doc) {
    var box = doc.querySelector('.state-find');
    var input = doc.getElementById('state-filter');
    if (!box || !input) return;
    box.hidden = false;
    var sections = Array.prototype.slice.call(doc.querySelectorAll('section.state'));
    var count = doc.getElementById('state-count');
    input.addEventListener('input', function () {
      var shown = 0;
      sections.forEach(function (s) {
        var on = matches(s.getAttribute('data-search'), input.value);
        s.hidden = !on;
        if (on) shown++;
      });
      count.textContent = input.value.trim() ? (shown ? shown + (shown === 1 ? ' state matches.' : ' states match.') : 'No state or forest matches.') : '';
    });
  }
  if (typeof document !== 'undefined') init(document);
  return { matches: matches, normalize: normalize };
});
