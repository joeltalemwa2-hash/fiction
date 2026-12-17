(function () {
  'use strict';
  var engine = window.MUKISA_MARKET;
  if (!engine) return;

  function renderTicker() {
    var ticker = document.getElementById('market-ticker');
    var html = '<span><b>MASAKA CITY</b> 7M people · 0% unemployment</span>';
    Object.keys(engine.holdings).forEach(function (id) {
      var item = engine.getHolding(id);
      var cls = item.change >= 0 ? 'up' : 'down';
      var sign = item.change >= 0 ? '▲' : '▼';
      html += '<span><b>' + item.name.toUpperCase().replace('M ENTERPRISES', 'MENT').replace('MUKISA SISTERS', 'MSIS').replace('MUKISA GROUP', 'MGRP') + '</b> $' + item.price.toFixed(2) + ' <em class="' + cls + '">' + sign + ' ' + Math.abs(item.percent).toFixed(2) + '%</em></span>';
    });
    html += '<strong>FAMILY NET WORTH ' + MUKISA.fmt1(MUKISA.familyTotalDisplay()) + '</strong>';
    ticker.innerHTML = html + html;
  }

  function row(item) {
    var sign = item.change >= 0 ? '+' : '-';
    var cls = item.change >= 0 ? 'up' : '';
    return '<a class="market-row" href="market/' + item.id + '/index.html">' +
      '<img src="assets/' + ({ kmi:'kmi',cmi:'cmi',menterprises:'ment',sisters:'sisters',group:'group' })[item.id] + '.png" alt="' + item.name + ' logo">' +
      '<div><h2>' + item.name + '</h2><p>' + item.description + '</p></div>' +
      '<div class="market-quote"><strong>$ ' + item.price.toFixed(2) + '</strong><small class="' + cls + '">' + sign + ' $' + Math.abs(item.change).toFixed(2) + ' (' + Math.abs(item.percent).toFixed(2) + ' %)</small></div></a>';
  }

  var sort = 'highest-dividend';
  function render() {
    var items = Object.keys(engine.holdings).map(function (id) { return engine.getHolding(id); });
    if (sort === 'lowest-dividend') items.sort(function (a,b) { return a.dividend-b.dividend; });
    if (sort === 'cheap-first') items.sort(function (a,b) { return a.price-b.price; });
    if (sort === 'expensive-first') items.sort(function (a,b) { return b.price-a.price; });
    if (sort === 'top-gainers') items.sort(function (a,b) { return b.percent-a.percent; });
    document.getElementById('market-list').innerHTML = items.map(row).join('');
  }

  document.querySelectorAll('.market-filters button').forEach(function (button) {
    button.addEventListener('click', function () {
      document.querySelectorAll('.market-filters button').forEach(function (b) { b.classList.remove('active'); });
      button.classList.add('active');
      sort = button.dataset.sort;
      render();
    });
  });
  document.querySelector('.market-theme').addEventListener('click', function () {
    document.body.classList.toggle('light-console');
  });
  renderTicker();
  render();
  setInterval(function () { engine.tick(); renderTicker(); render(); }, 3000);
})();
