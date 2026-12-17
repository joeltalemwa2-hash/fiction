(function () {
  'use strict';

  var engine = window.MUKISA_MARKET;
  if (!engine) return;

  var pathParts = location.pathname.replace(/\/+$/, '').split('/');
  var id = pathParts[pathParts.length - 2] || pathParts[pathParts.length - 1];
  if (!engine.holdings[id]) id = 'kmi';

  var item = engine.getHolding(id);
  var assetName = { kmi:'kmi', cmi:'cmi', menterprises:'ment', sisters:'sisters', group:'group' }[id];
  var founded = id === 'kmi' ? 'Founded at 18' : (id === 'group' ? 'The family policy' : 'Founded on a weekly transfer');
  var boardActions = {
    kmi: [
      { label:'Open a new position', desc:'KMI opens a growth-equity position.', min:-0.005, max:0.035 },
      { label:'Exit a mature holding', desc:'KMI exits a mature position at a premium.', min:-0.002, max:0.020 },
      { label:'Ride a volatile session', desc:'Markets swing hard this quarter.', min:-0.015, max:0.040 },
      { label:'Back a growth-stage startup', desc:'KMI backs a growth-stage startup pre-IPO.', min:-0.003, max:0.050 }
    ],
    cmi: [
      { label:'Open a new mine', desc:'CMI breaks ground on a new mine.', min:-0.008, max:0.030 },
      { label:'Win an infrastructure contract', desc:"CMI's civil engineering arm wins a major contract.", min:-0.005, max:0.025 },
      { label:'Ship a refined export order', desc:'A refined export shipment clears.', min:-0.003, max:0.020 },
      { label:'Navigate a commodity dip', desc:'Commodity prices wobble this quarter.', min:-0.010, max:0.020 }
    ],
    menterprises: [
      { label:'Sign a new artist', desc:'M Entertainment signs a global act.', min:-0.004, max:0.025 },
      { label:'Ship an M AI product', desc:'M AI ships a flagship release.', min:-0.005, max:0.040 },
      { label:'Launch an M Industries model', desc:'M Industries launches a new model line.', min:-0.003, max:0.025 },
      { label:'Weather a release delay', desc:'A release slips this quarter.', min:-0.012, max:0.015 }
    ],
    sisters: [
      { label:'Launch a fragrance line', desc:'Mukisa Sisters launches a fragrance line with LMHV.', min:-0.004, max:0.025 },
      { label:'Open a Beauty Garage clinic', desc:'A new Beauty Garage clinic opens.', min:-0.003, max:0.020 },
      { label:'Sign a global ambassador', desc:'A global ambassador signs on.', min:-0.005, max:0.030 },
      { label:'Navigate a trend shift', desc:'Fashion trends shift this quarter.', min:-0.010, max:0.018 }
    ],
    group: [
      { label:'Make an independent investment', desc:'Mukisa Group makes a new independent investment.', min:-0.004, max:0.025 },
      { label:'Rebalance the portfolio', desc:'The Group rebalances its independent portfolio.', min:-0.002, max:0.015 },
      { label:'Fund Greater Masaka City works', desc:'The Group funds new Greater Masaka works.', min:-0.002, max:0.012 },
      { label:'Stress-test the backstop reserve', desc:'The Group stress-tests its backstop reserve.', min:-0.008, max:0.010 }
    ]
  };

  document.body.innerHTML =
    '<div class="market-ticker"><div class="market-ticker-track" id="market-ticker"></div></div>' +
    '<header class="market-console-header">' +
      '<a class="market-brand" href="../../index.html"><i>M</i><span>Mukisa</span><small>· CONSOLE</small></a>' +
      '<nav class="market-nav" aria-label="Console navigation">' +
        '<a href="../../empire/index.html">Empire</a><a class="active" href="../../market.html">Market</a>' +
        '<a href="../../portfolio.html">Portfolio</a><a href="../../empire/index.html#tab=ledger">Ledger</a>' +
        '<a href="../../empire/index.html#tab=shop">Shop</a>' +
      '</nav><button class="market-theme" type="button" aria-label="Toggle theme">☼</button>' +
    '</header>' +
    '<main class="market-main market-detail-main">' +
      '<div class="detail-heading"><a class="back-button" href="../../market.html" aria-label="Back to stock market">←</a>' +
        '<img src="../../assets/' + assetName + '.png" alt="' + item.name + ' logo">' +
        '<div><h1>' + item.name + '</h1><p>' + item.owner + ' · ' + founded + '</p></div>' +
      '</div>' +
      '<section class="trade-chart" aria-label="Live share price chart">' +
        '<svg id="price-chart" viewBox="0 0 700 290" preserveAspectRatio="none"></svg>' +
        '<div class="chart-tooltip" id="chart-tooltip"></div>' +
        '<div class="chart-y"><span id="chart-max"></span><span id="chart-mid"></span><span id="chart-min"></span></div>' +
        '<div class="chart-x"><span id="chart-t1"></span><span id="chart-t2"></span><span id="chart-t3"></span><span id="chart-t4"></span><span id="chart-t5"></span></div>' +
      '</section>' +
      '<button class="buy-shares-button" id="buy-button" type="button">Buy shares</button>' +
      '<p class="trade-message" id="trade-message"></p>' +
      '<section class="details-card">' +
        '<h2>Details</h2><dl>' +
          '<div><dt>Share price</dt><dd><span class="detail-price" id="live-price"></span><small id="live-change"></small></dd></div>' +
          '<div><dt>Dividend yield in the period*</dt><dd><span id="dividend-yield"></span><small>*Period = 3 hours</small></dd></div>' +
          '<div><dt>Company capitalization</dt><dd id="market-cap"></dd></div>' +
          '<div><dt>Number of available shares</dt><dd id="available-shares"></dd></div>' +
        '</dl>' +
      '</section>' +
      '<section class="owner-card"><h2>Owner impact</h2><div id="owner-impact" class="owner-impact-list"></div></section>' +
      '<section class="board-card">' +
        '<div class="board-heading"><h2>Board decisions</h2><div class="meeting-countdown" id="meeting-countdown">Meeting ready</div></div>' +
        '<div class="board-options" id="board-options"></div>' +
      '</section>' +
    '</main>' +
    '<div class="trade-modal" id="trade-modal" aria-hidden="true"><div class="trade-modal-backdrop" data-close-modal></div>' +
      '<section class="trade-modal-card" role="dialog" aria-modal="true" aria-labelledby="trade-modal-title">' +
        '<div class="trade-modal-head"><h2 id="trade-modal-title">Buy shares</h2><button type="button" id="close-modal" aria-label="Close">×</button></div>' +
        '<div class="trade-modal-tabs"><button type="button" class="active" data-trade-mode="buy">Buy</button><button type="button" data-trade-mode="sell">Sell</button></div>' +
        '<label for="share-count">Number of shares</label><input id="share-count" type="number" min="1" step="1" value="1">' +
        '<dl class="trade-summary"><div><dt>Share price</dt><dd id="modal-price"></dd></div><div><dt>Total value</dt><dd id="modal-total"></dd></div><div><dt>Available balance</dt><dd id="modal-cash"></dd></div></dl>' +
        '<button type="button" class="confirm-trade" id="confirm-trade">Confirm purchase</button><p class="trade-message" id="modal-message"></p>' +
      '</section>' +
    '</div>';

  function formatMoney(value) {
    return '$' + value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  function renderTicker() {
    var html = '<span><b>MASAKA CITY</b> 7M people · 0% unemployment</span>';
    Object.keys(engine.holdings).forEach(function (holdingId) {
      var holding = engine.getHolding(holdingId);
      var tickerName = { kmi:'KMI', cmi:'CMI', menterprises:'MENT', sisters:'MSIS', group:'MGRP' }[holdingId];
      var cls = holding.change >= 0 ? 'up' : 'down';
      var sign = holding.change >= 0 ? '▲' : '▼';
      html += '<span><b>' + tickerName + '</b> $' + holding.price.toFixed(2) +
        ' <em class="' + cls + '">' + sign + ' ' + Math.abs(holding.percent).toFixed(2) + '%</em></span>';
    });
    html += '<strong>FAMILY NET WORTH ' + window.MUKISA.fmt1(window.MUKISA.familyTotalDisplay()) + '</strong>';
    document.getElementById('market-ticker').innerHTML = html + html;
  }

  function ownerCards() {
    var container = document.getElementById('owner-impact');
    var cards = [];
    if (!window.MUKISA) return;
    var co = window.MUKISA.BASE_COMPANIES[id];
    if (id === 'group') {
      ['joseph','allen'].forEach(function (ownerId) {
        cards.push('<div class="owner-impact-card"><span>' + window.MUKISA.BASE_MEMBERS[ownerId].name + '</span><strong>' +
          window.MUKISA.fmt1(window.MUKISA.memberNetWorth(ownerId)) + '</strong></div>');
      });
    } else if (co && co.owners) {
      co.owners.forEach(function (owner) {
        var ownerName = window.MUKISA.BASE_MEMBERS[owner.id].name;
        cards.push('<div class="owner-impact-card"><span>' + ownerName + '</span><strong>' +
          window.MUKISA.fmt1(window.MUKISA.memberNetWorth(owner.id)) + '</strong></div>');
      });
    }
    container.innerHTML = cards.join('');
  }

  function refreshDetails() {
    if (engine.accrueDividends) engine.accrueDividends();
    item = engine.getHolding(id);
    var state = engine.load();
    var changeClass = item.change >= 0 ? 'positive' : 'negative';
    var sign = item.change >= 0 ? '+' : '-';
    document.getElementById('live-price').textContent = '$' + item.price.toFixed(2);
    document.getElementById('live-change').className = changeClass;
    document.getElementById('live-change').textContent = sign + ' $' + Math.abs(item.change).toFixed(2) + ' (' + Math.abs(item.percent).toFixed(2) + '%)';
    document.getElementById('dividend-yield').textContent = item.dividend.toFixed(2) + '%';
    document.getElementById('market-cap').textContent = formatMoney(item.price * item.totalShares);
    document.getElementById('available-shares').textContent = item.availableShares.toLocaleString();
    ownerCards();
  }

  function drawChart() {
    item = engine.getHolding(id);
    var values = item.history.slice(-180);
    var svg = document.getElementById('price-chart');
    var tooltip = document.getElementById('chart-tooltip');
    var width = 700, height = 290, left = 12, right = 12, top = 12, bottom = 12;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var pad = Math.max((max - min) * 0.18, item.price * 0.006);
    var low = min - pad, high = max + pad;
    var points = values.map(function (value, index) {
      var x = left + (index / (values.length - 1)) * (width - left - right);
      var y = top + ((high - value) / (high - low)) * (height - top - bottom);
      return [x, y];
    });
    var line = points.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ');
    var area = line + ' L' + (width-right) + ',' + (height-bottom) + ' L' + left + ',' + (height-bottom) + ' Z';
    var grid = [0.2,0.4,0.6,0.8].map(function (n) {
      var y = n * height;
      return '<line x1="' + left + '" x2="' + (width-right) + '" y1="' + y + '" y2="' + y + '" stroke="#34395f" stroke-width="1"/>';
    }).join('');
    svg.innerHTML = grid +
      '<path d="' + area + '" fill="#26306a" opacity=".22"/>' +
      '<path d="' + line + '" fill="none" stroke="#65a4c8" stroke-width="2.5" vector-effect="non-scaling-stroke"/>';

    document.getElementById('chart-max').textContent = high.toFixed(2);
    document.getElementById('chart-mid').textContent = ((high + low) / 2).toFixed(2);
    document.getElementById('chart-min').textContent = low.toFixed(2);
    var now = Date.now();
    [34,25,16,8,0].forEach(function (minutes, index) {
      var stamp = new Date(now - minutes * 60000);
      document.getElementById('chart-t' + (index+1)).textContent = stamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hour12:false});
    });
    svg.onmousemove = function (event) {
      var rect = svg.getBoundingClientRect();
      var x = Math.max(left, Math.min(width-right, (event.clientX - rect.left) / rect.width * width));
      var index = Math.round((x-left) / (width-left-right) * (values.length-1));
      var point = points[index];
      tooltip.textContent = '$' + values[index].toFixed(2);
      tooltip.style.left = ((point[0] / width) * 100) + '%';
      tooltip.style.top = ((point[1] / height) * 100) + '%';
      tooltip.style.opacity = '1';
    };
    svg.onmouseleave = function () { tooltip.style.opacity = '0'; };
  }

  function openTradeModal(mode) {
    var modal = document.getElementById('trade-modal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    setTradeMode(mode || 'buy');
  }

  function closeTradeModal() {
    var modal = document.getElementById('trade-modal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
  }

  var tradeMode = 'buy';
  function setTradeMode(mode) {
    tradeMode = mode;
    document.querySelectorAll('.trade-modal-tabs button').forEach(function (button) {
      button.classList.toggle('active', button.dataset.tradeMode === mode);
    });
    document.getElementById('trade-modal-title').textContent = mode === 'buy' ? 'Buy shares' : 'Sell shares';
    document.getElementById('confirm-trade').textContent = mode === 'buy' ? 'Confirm purchase' : 'Confirm sale';
    document.getElementById('modal-message').textContent = '';
    updateModalSummary();
  }

  function updateModalSummary() {
    item = engine.getHolding(id);
    var state = engine.load();
    var count = Math.max(0, Math.floor(Number(document.getElementById('share-count').value) || 0));
    document.getElementById('modal-price').textContent = formatMoney(item.price);
    document.getElementById('modal-total').textContent = formatMoney(item.price * count);
    document.getElementById('modal-cash').textContent = formatMoney(state.cash);
  }

  document.getElementById('buy-button').addEventListener('click', function () { openTradeModal('buy'); });
  document.getElementById('close-modal').addEventListener('click', closeTradeModal);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeTradeModal();
  });
  document.querySelector('.trade-modal-backdrop').addEventListener('click', closeTradeModal);
  document.querySelectorAll('.trade-modal-tabs button').forEach(function (button) {
    button.addEventListener('click', function () { setTradeMode(button.dataset.tradeMode); });
  });
  document.getElementById('share-count').addEventListener('input', updateModalSummary);
  document.getElementById('confirm-trade').addEventListener('click', function () {
    var count = Number(document.getElementById('share-count').value);
    var result = tradeMode === 'buy' ? engine.buy(id, count) : engine.sell(id, count);
    document.getElementById('modal-message').textContent = result.ok
      ? (tradeMode === 'buy' ? 'Bought ' : 'Sold ') + count + ' shares.'
      : result.reason;
    if (result.ok) {
      refreshDetails();
      drawChart();
      updateModalSummary();
      document.getElementById('trade-message').textContent = document.getElementById('modal-message').textContent;
    }
  });

  document.querySelector('.market-theme').addEventListener('click', function () {
    document.body.classList.toggle('light-console');
  });

  function formatCountdown(ms) {
    var seconds = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(seconds/60)).padStart(2,'0') + ':' + String(seconds%60).padStart(2,'0');
  }

  function renderBoard() {
    var container = document.getElementById('board-options');
    var state = engine.getBoardDecisionState(id);
    container.innerHTML = boardActions[id].map(function (action) {
      var impact = action.min < 0
        ? (action.min*100).toFixed(1) + '% to +' + (action.max*100).toFixed(1) + '%'
        : '+' + (action.min*100).toFixed(1) + '% to +' + (action.max*100).toFixed(1) + '%';
      return '<button type="button" class="board-option" data-label="' + action.label + '" data-min="' + action.min + '" data-max="' + action.max + '"' + (state.active ? ' disabled' : '') + '>' +
        '<span>' + action.label + '</span><small>' + action.desc + '</small><em>' + impact + ' this quarter</em></button>';
    }).join('');
    container.querySelectorAll('.board-option').forEach(function (button) {
      button.addEventListener('click', function () {
        var min = Number(button.dataset.min), max = Number(button.dataset.max);
        var move = min + Math.random() * (max-min);
        var result = engine.applyBoardDecision(id, move, button.dataset.label);
        if (!result.ok) {
          document.getElementById('trade-message').textContent = 'Board decision cooldown: ' + formatCountdown(result.remainingMs);
          return;
        }
        document.getElementById('trade-message').textContent = button.dataset.label + ' implemented.';
        renderBoard();
        renderTicker();
        refreshDetails();
        drawChart();
      });
    });
  }

  function updateCountdown() {
    var state = engine.getBoardDecisionState(id);
    var countdown = document.getElementById('meeting-countdown');
    if (state.active) countdown.textContent = 'Next meeting ' + formatCountdown(state.remainingMs);
    else countdown.textContent = 'Meeting ready';
  }

  renderTicker();
  refreshDetails();
  drawChart();
  renderBoard();
  updateModalSummary();
  updateCountdown();
  setInterval(function () {
    engine.tick();
    item = engine.getHolding(id);
    renderTicker();
    refreshDetails();
    drawChart();
  }, 3000);
  setInterval(function () {
    updateCountdown();
    var state = engine.getBoardDecisionState(id);
    if (!state.active) renderBoard();
  }, 1000);
})();
