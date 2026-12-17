(function () {
  'use strict';
  var engine = window.MUKISA_MARKET;
  if (!engine) return;

  var pathParts = location.pathname.replace(/\/+$/, '').split('/');
  var id = pathParts[pathParts.length - 2] || pathParts[pathParts.length - 1];
  if (!engine.holdings[id]) id = 'kmi';
  var item = engine.getHolding(id);
  var assetName = { kmi:'kmi',cmi:'cmi',menterprises:'ment',sisters:'sisters',group:'group' }[id];

  document.body.innerHTML =
    '<div class="market-ticker"><div class="market-ticker-track" id="market-ticker"></div></div>' +
    '<header class="market-console-header"><a class="market-brand" href="../../index.html"><i>M</i><span>Mukisa</span><small>· CONSOLE</small></a>' +
    '<nav class="market-nav"><a href="../../empire/index.html">Empire</a><a class="active" href="../../market.html">Market</a><a href="../../portfolio.html">Portfolio</a><a href="../../empire/index.html#tab=ledger">Ledger</a><a href="../../empire/index.html#tab=shop">Shop</a></nav>' +
    '<button class="market-theme" type="button" aria-label="Toggle theme">☼</button></header>' +
    '<main class="market-main">' +
    '<div class="detail-heading"><a class="back-button" href="../../market.html">←</a><img src="../../assets/' + assetName + '.png" alt="' + item.name + ' logo"><div><h1>' + item.name + '</h1><p>' + item.owner + ' · ' + (item.id === 'kmi' ? 'Founded at 18' : item.description) + '</p></div></div>' +
    '<section class="trade-chart" aria-label="Live share price chart"><svg id="price-chart" viewBox="0 0 700 290" preserveAspectRatio="none"></svg><div class="chart-y"><span id="chart-max"></span><span id="chart-mid"></span><span id="chart-min"></span></div><div class="chart-x"><span id="chart-t1"></span><span id="chart-t2"></span><span id="chart-t3"></span><span id="chart-t4"></span><span id="chart-t5"></span></div></section>' +
    '<div class="trade-actions"><button class="buy" id="buy-button" type="button">Buy shares</button><button class="sell" id="sell-button" type="button">Sell shares</button></div>' +
    '<div class="trade-panel"><input id="share-count" type="number" min="1" step="1" value="1" aria-label="Share count"><span id="cash-label"></span></div><p class="trade-message" id="trade-message"></p>' +
    '<section class="details-card"><h2>Details</h2><dl>' +
    '<div><dt>Share price</dt><dd><span id="live-price">$ ' + item.price.toFixed(2) + '</span><small id="live-change">' + (item.change >= 0 ? '+ ' : '- ') + '$' + Math.abs(item.change).toFixed(2) + ' (' + Math.abs(item.percent).toFixed(2) + ' %)</small></dd></div>' +
    '<div><dt>Dividend yield in the period*</dt><dd>' + item.dividend.toFixed(2) + ' %<small>*Period = 3 hours</small></dd></div>' +
    '<div><dt>Company capitalization</dt><dd id="market-cap"></dd></div>' +
    '<div><dt>Number of available shares</dt><dd id="available-shares"></dd></div>' +
    '<div><dt>Total issued shares</dt><dd id="total-shares"></dd></div>' +
    '<div><dt>Dividends earned</dt><dd id="dividend-earned"></dd></div></dl></section>' +
    '<section class="details-card"><h2>Owner impact</h2><dl><div><dt>' + item.owner + '</dt><dd id="owner-impact"></dd></div></dl></section>' +
    '<section class="board-card"><h2>Board decisions</h2><div class="board-options">' +
    '<button type="button" data-effect="0.018">Open a new position<small>+0.5% to +3.5% this quarter</small></button>' +
    '<button type="button" data-effect="0.012">Exit a mature holding<small>+0.2% to +2.0% this quarter</small></button>' +
    '<button type="button" data-effect="0.015">Ride a volatile session<small>-1.5% to +4.0% this quarter</small></button>' +
    '<button type="button" data-effect="0.022">Back a growth-stage startup<small>+0.3% to +5.0% this quarter</small></button></div></section>' +
    '</main>';

  function renderTicker() {
    var html = '';
    Object.keys(engine.holdings).forEach(function (holdingId) {
      var holding = engine.getHolding(holdingId);
      var cls = holding.change >= 0 ? 'up' : 'down';
      var sign = holding.change >= 0 ? '▲' : '▼';
      html += '<span><b>' + holding.name + '</b> $' + holding.price.toFixed(2) + ' <em class="' + cls + '">' + sign + ' ' + Math.abs(holding.percent).toFixed(2) + '%</em></span>';
    });
    html += '<strong>FAMILY NET WORTH ' + window.MUKISA.fmt1(window.MUKISA.familyTotalDisplay()) + '</strong>';
    document.getElementById('market-ticker').innerHTML = html + html;
  }

  function refreshDetails() {
    if (engine.accrueDividends) engine.accrueDividends();
    item = engine.getHolding(id);
    var state = engine.load();
    document.getElementById('live-price').textContent = '$ ' + item.price.toFixed(2);
    document.getElementById('live-change').textContent = (item.change >= 0 ? '+ ' : '- ') + '$' + Math.abs(item.change).toFixed(2) + ' (' + Math.abs(item.percent).toFixed(2) + ' %)';
    document.getElementById('market-cap').textContent = '$' + (item.price * item.totalShares).toLocaleString(undefined, { maximumFractionDigits: 2 });
    document.getElementById('available-shares').textContent = item.availableShares.toLocaleString();
    document.getElementById('total-shares').textContent = item.totalShares.toLocaleString();
    document.getElementById('dividend-earned').textContent = '$' + (state.dividendEarned || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
    var ownerValue = window.MUKISA && id === 'group'
      ? window.MUKISA.groupNAV()
      : window.MUKISA ? window.MUKISA.currentCompanyValue(id) : 0;
    document.getElementById('owner-impact').textContent = window.MUKISA ? window.MUKISA.fmt1(ownerValue) : '$0';
    document.getElementById('cash-label').textContent = '$' + state.cash.toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' cash';
  }

  function drawChart() {
    item = engine.getHolding(id);
    var values = item.history.slice(-180);
    var width = 700, height = 290, left = 12, right = 12, top = 12, bottom = 12;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var pad = Math.max((max - min) * 0.18, item.price * 0.006);
    var low = min - pad, high = max + pad;
    var points = values.map(function (value, index) {
      var x = left + (index / (values.length - 1)) * (width - left - right);
      var y = top + ((high - value) / (high - low)) * (height - top - bottom);
      return [x, y];
    });
    var line = points.map(function (point, index) { return (index ? 'L' : 'M') + point[0].toFixed(2) + ',' + point[1].toFixed(2); }).join(' ');
    var area = line + ' L' + (width - right) + ',' + (height - bottom) + ' L' + left + ',' + (height - bottom) + ' Z';
    var grid = [0.2,0.4,0.6,0.8].map(function (n) { return '<line x1="' + left + '" x2="' + (width-right) + '" y1="' + (n*height) + '" y2="' + (n*height) + '" stroke="#34395f" stroke-width="1"/>'; }).join('');
    document.getElementById('price-chart').innerHTML = grid + '<path d="' + area + '" fill="#26306a" opacity=".18"/><path d="' + line + '" fill="none" stroke="#65a4c8" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    document.getElementById('chart-max').textContent = high.toFixed(2);
    document.getElementById('chart-mid').textContent = ((high+low)/2).toFixed(2);
    document.getElementById('chart-min').textContent = low.toFixed(2);
    var now = Date.now();
    [34,25,16,8,0].forEach(function (minutes, index) {
      var stamp = new Date(now - minutes * 60000);
      document.getElementById('chart-t' + (index+1)).textContent = stamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12:false});
    });
  }

  document.getElementById('buy-button').addEventListener('click', function () {
    var count = Number(document.getElementById('share-count').value);
    var result = engine.buy(id, count);
    document.getElementById('trade-message').textContent = result.ok ? 'Bought ' + count + ' shares for $' + result.cost.toLocaleString(undefined,{maximumFractionDigits:2}) + '.' : result.reason;
    refreshDetails(); drawChart();
  });
  document.getElementById('sell-button').addEventListener('click', function () {
    var count = Number(document.getElementById('share-count').value);
    var result = engine.sell(id, count);
    document.getElementById('trade-message').textContent = result.ok ? 'Sold ' + count + ' shares for $' + result.proceeds.toLocaleString(undefined,{maximumFractionDigits:2}) + '.' : result.reason;
    refreshDetails(); drawChart();
  });
  document.querySelector('.market-theme').addEventListener('click', function () { document.body.classList.toggle('light-console'); });
  document.querySelectorAll('.board-options button').forEach(function (button) {
    button.addEventListener('click', function () {
      var move = (Math.random() - 0.5) * Number(button.dataset.effect);
      var holding = engine.getHolding(id);
      var previous = holding.price;
      if (window.MUKISA) {
        engine.applyMarketMove(id, move);
        holding.price = (id === 'group' ? window.MUKISA.groupNAV() : window.MUKISA.currentCompanyValue(id)) / holding.totalShares;
      } else {
        holding.price *= 1 + move;
      }
      holding.change = holding.price - previous;
      holding.percent = holding.change / previous * 100;
      holding.history = holding.history.slice(-179).concat(holding.price);
      var state = engine.load();
      state.holdings[id] = { price:holding.price, change:holding.change, percent:holding.percent, totalShares:holding.totalShares, availableShares:holding.availableShares, history:holding.history };
      localStorage.setItem('mukisa-market-state-v1', JSON.stringify(state));
      document.getElementById('trade-message').textContent = button.textContent.trim().replace(/\s+/g,' ') + ' applied.';
      refreshDetails(); drawChart();
    });
  });

  renderTicker();
  refreshDetails();
  drawChart();
  setInterval(function () { engine.tick(); item = engine.getHolding(id); renderTicker(); refreshDetails(); drawChart(); }, 3000);
})();
