(function (global) {
  'use strict';

  var MARKET_KEY = 'mukisa-market-state-v1';
  var holdings = {
    kmi: { id: 'kmi', name: 'KMI', description: 'Public markets & growth equity', owner: 'Keith Mukisa', price: 436.56, change: -14.21, percent: -3.15, dividend: 0.01, color: '#5A53A6', volatility: 0.0018 },
    cmi: { id: 'cmi', name: 'CMI', description: 'Mining, refining & civil engineering', owner: 'Collin Mukisa', price: 370.07, change: -5.10, percent: -1.36, dividend: 0.03, color: '#B66A38', volatility: 0.0012 },
    menterprises: { id: 'menterprises', name: 'M Enterprises', description: 'Entertainment, AI & manufacturing', owner: 'Noah Mukisa', price: 641.02, change: -41.01, percent: -6.01, dividend: 0.02, color: '#607DA9', volatility: 0.0022 },
    sisters: { id: 'sisters', name: 'Mukisa Sisters', description: 'Beauty, fashion & fragrance', owner: 'Doreen, Rachel, Sarah & Faith', price: 320.54, change: -3.76, percent: -1.16, dividend: 0.04, color: '#A65A82', volatility: 0.0015 },
    group: { id: 'group', name: 'Mukisa Group', description: 'Holding company & independent investment', owner: 'Joseph & Allen Mukisa', price: 482.41, change: -0.77, percent: -0.16, dividend: 0.05, color: '#A79457', volatility: 0.0008 }
  };

  var initialState = load();
  var issuedShares = {};
  Object.keys(holdings).forEach(function (id) {
    var saved = initialState.holdings[id];
    issuedShares[id] = saved && typeof saved.totalShares === 'number'
      ? saved.totalShares
      : Math.max(1, Math.round(publishedValue(id) / holdings[id].price));
    holdings[id].totalShares = issuedShares[id];
  });

  function publishedValue(id) {
    var data = global.MUKISA;
    if (!data) return 0;
    return id === 'group' ? data.groupNAV() : data.currentCompanyValue(id);
  }

  function load() {
    try {
      var raw = global.localStorage.getItem(MARKET_KEY);
      if (!raw) return { holdings: {}, portfolio: {}, cash: 1000000000, dividendEarned: 0, lastDividendAt: Date.now(), board: {}, transactions: [] };
      var state = JSON.parse(raw);
      state.holdings = state.holdings || {};
      state.portfolio = state.portfolio || {};
      state.transactions = state.transactions || [];
      state.board = state.board || {};
      state.cash = typeof state.cash === 'number' ? state.cash : 1000000000;
      state.dividendEarned = typeof state.dividendEarned === 'number' ? state.dividendEarned : 0;
      state.lastDividendAt = typeof state.lastDividendAt === 'number' ? state.lastDividendAt : Date.now();
      return state;
    } catch (e) {
      return { holdings: {}, portfolio: {}, cash: 1000000000, dividendEarned: 0, lastDividendAt: Date.now(), board: {}, transactions: [] };
    }
  }

  function save(state) {
    try { global.localStorage.setItem(MARKET_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function getHolding(id) {
    var state = load();
    var base = holdings[id];
    if (!base) return null;
    var saved = state.holdings[id] || {};
    var result = Object.assign({}, base, saved);
    result.totalShares = issuedShares[id];
    if (global.MUKISA) {
      result.price = publishedValue(id) / result.totalShares;
    }
    result.availableShares = !saved.totalShares
      ? Math.max(0, Math.floor(result.totalShares * 0.10) - (state.portfolio[id] || 0))
      : typeof result.availableShares === 'number'
      ? result.availableShares
      : Math.floor(result.totalShares * 0.10);
    result.history = saved.history && saved.history.length ? saved.history : seedHistory(result);
    return result;
  }

  function seedHistory(item) {
    var out = [];
    var value = item.price * (1 - item.percent / 100);
    for (var i = 0; i < 180; i++) {
      var pull = (item.price - value) / (180 - i);
      value += pull + (Math.random() - 0.5) * item.price * item.volatility;
      out.push(Number(value.toFixed(2)));
    }
    return out;
  }

  function tick() {
    var state = load();
    state = accrueDividends(state);
    Object.keys(holdings).forEach(function (id) {
      var item = getHolding(id);
      var move = (Math.random() - 0.48) * item.price * item.volatility;
      var previous = item.price;
      if (global.MUKISA) {
        applyMarketMove(id, Math.max(-0.95, move / previous));
        item.price = publishedValue(id) / item.totalShares;
      } else {
        item.price = Math.max(1, item.price + move);
      }
      item.change = item.price - previous;
      item.percent = (item.change / previous) * 100;
      item.history = item.history.slice(-179).concat(item.price);
      state.holdings[id] = {
        price: item.price,
        change: item.change,
        percent: item.percent,
        totalShares: item.totalShares,
        availableShares: item.availableShares,
        history: item.history
      };
    });
    save(state);
  }

  var DIVIDEND_PERIOD_MS = 3 * 60 * 60 * 1000;

  function accrueDividends(state) {
    state = state || load();
    var now = Date.now();
    var periods = Math.floor((now - state.lastDividendAt) / DIVIDEND_PERIOD_MS);
    if (periods < 1) return state;

    var paid = 0;
    Object.keys(state.portfolio || {}).forEach(function (id) {
      var count = state.portfolio[id] || 0;
      var item = getHolding(id);
      if (!count || !item) return;
      var amount = count * item.price * (item.dividend / 100) * periods;
      paid += amount;
      state.cash += amount;
      state.transactions.unshift({
        type: 'dividend',
        id: id,
        count: count,
        amount: amount,
        ts: now
      });
    });
    state.dividendEarned = (state.dividendEarned || 0) + paid;
    state.lastDividendAt += periods * DIVIDEND_PERIOD_MS;
    save(state);
    return state;
  }

  function applyMarketMove(id, pct) {
    if (!global.MUKISA) return;
    if (id === 'group') {
      var currentNAV = global.MUKISA.groupNAV();
      var independent = global.MUKISA.groupIndependent();
      var stakes = global.MUKISA.groupStakesHeld();
      global.MUKISA.applyAction(id, (currentNAV * (1 + pct) - stakes) / independent - 1);
    } else {
      global.MUKISA.applyAction(id, pct);
    }
  }

  function buy(id, count) {
    var state = load();
    var item = getHolding(id);
    count = Math.max(0, Math.floor(Number(count) || 0));
    if (!count) return { ok: false, reason: 'Enter a valid share count.' };
    if (count > item.availableShares) return { ok: false, reason: 'Not enough shares available.' };
    var cost = item.price * count;
    if (cost > state.cash) return { ok: false, reason: 'Insufficient cash.' };
    state.cash -= cost;
    state.portfolio[id] = (state.portfolio[id] || 0) + count;
    item.availableShares -= count;
    state.holdings[id] = {
      price: item.price,
      change: item.change,
      percent: item.percent,
      totalShares: item.totalShares,
      availableShares: item.availableShares,
      history: item.history
    };
    state.transactions.unshift({ type: 'buy', id: id, count: count, price: item.price, ts: Date.now() });
    save(state);
    return { ok: true, cost: cost };
  }

  function sell(id, count) {
    var state = load();
    var item = getHolding(id);
    count = Math.max(0, Math.floor(Number(count) || 0));
    if (!count) return { ok: false, reason: 'Enter a valid share count.' };
    if (count > (state.portfolio[id] || 0)) return { ok: false, reason: 'Not enough shares in your portfolio.' };
    var proceeds = item.price * count;
    state.cash += proceeds;
    state.portfolio[id] -= count;
    if (state.portfolio[id] <= 0) delete state.portfolio[id];
    item.availableShares = Math.min(item.totalShares, item.availableShares + count);
    state.holdings[id] = {
      price: item.price,
      change: item.change,
      percent: item.percent,
      totalShares: item.totalShares,
      availableShares: item.availableShares,
      history: item.history
    };
    state.transactions.unshift({ type: 'sell', id: id, count: count, price: item.price, ts: Date.now() });
    save(state);
    return { ok: true, proceeds: proceeds };
  }

  function reset() {
    save({ holdings: {}, portfolio: {}, cash: 1000000000, dividendEarned: 0, lastDividendAt: Date.now(), board: {}, transactions: [] });
  }

  var BOARD_COOLDOWN_MS = 6000;

  function getBoardDecisionState(id) {
    var state = load();
    var record = state.board[id] || null;
    var remaining = record ? Math.max(0, record.nextAt - Date.now()) : 0;
    return {
      active: remaining > 0,
      remainingMs: remaining,
      label: record ? record.label : '',
      at: record ? record.at : 0
    };
  }

  function applyBoardDecision(id, move, label) {
    var state = load();
    var record = state.board[id] || null;
    if (record && record.nextAt > Date.now()) {
      return { ok: false, remainingMs: record.nextAt - Date.now() };
    }
    var item = getHolding(id);
    var previous = item.price;
    if (global.MUKISA) {
      applyMarketMove(id, move);
      item.price = publishedValue(id) / item.totalShares;
    } else {
      item.price = Math.max(1, item.price * (1 + move));
    }
    item.change = item.price - previous;
    item.percent = previous ? item.change / previous * 100 : 0;
    item.history = item.history.slice(-179).concat(item.price);
    state.holdings[id] = {
      price: item.price,
      change: item.change,
      percent: item.percent,
      totalShares: item.totalShares,
      availableShares: item.availableShares,
      history: item.history
    };
    var now = Date.now();
    state.board[id] = { at: now, nextAt: now + BOARD_COOLDOWN_MS, label: label };
    state.transactions.unshift({ type: 'board', id: id, label: label, move: move, ts: now });
    save(state);
    return { ok: true, holding: getHolding(id) };
  }

  global.MUKISA_MARKET = {
    holdings: holdings,
    load: load,
    getHolding: getHolding,
    applyMarketMove: applyMarketMove,
    accrueDividends: accrueDividends,
    dividendPeriodMs: DIVIDEND_PERIOD_MS,
    tick: tick,
    buy: buy,
    sell: sell,
    reset: reset,
    boardCooldownMs: BOARD_COOLDOWN_MS,
    getBoardDecisionState: getBoardDecisionState,
    applyBoardDecision: applyBoardDecision
  };
})(window);
