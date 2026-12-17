/* ===========================================================
   MUKISA EMPIRE CONSOLE — app logic
   Shared by empire/index.html (tabs: Empire / Ledger / Session)
   and empire/manage.html (the per-company drill-in dashboard).
   =========================================================== */
(function () {
  'use strict';
  var M = window.MUKISA;
  if (!M) return;

  var ACTIONS = {
    kmi: [
      { label: 'Open a new position', min: 0.005, max: 0.035, desc: 'KMI opens a new growth-equity position.' },
      { label: 'Exit a mature holding', min: 0.002, max: 0.020, desc: 'KMI exits a mature position at a premium.' },
      { label: 'Ride a volatile session', min: -0.015, max: 0.040, desc: 'Markets swing hard this quarter.' },
      { label: 'Back a growth-stage startup', min: 0.003, max: 0.050, desc: 'KMI backs a growth-stage startup pre-IPO.' }
    ],
    cmi: [
      { label: 'Open a new mine', min: 0.008, max: 0.030, desc: 'CMI breaks ground on a new mine.' },
      { label: 'Win an infrastructure contract', min: 0.005, max: 0.025, desc: "CMI's civil engineering arm wins a major contract." },
      { label: 'Ship a refined export order', min: 0.003, max: 0.020, desc: 'A refined shipment clears for export.' },
      { label: 'Navigate a commodity dip', min: -0.010, max: 0.020, desc: 'Commodity prices wobble this quarter.' }
    ],
    menterprises: [
      { label: 'Sign a new artist', min: 0.004, max: 0.025, desc: 'M Entertainment signs a global act.' },
      { label: 'Ship an M AI product', min: 0.005, max: 0.040, desc: 'M AI ships a flagship release.' },
      { label: 'Launch an M Industries model', min: 0.003, max: 0.025, desc: 'M Industries launches a new model line.' },
      { label: 'Weather a release delay', min: -0.012, max: 0.015, desc: 'A release slips this quarter.' }
    ],
    sisters: [
      { label: 'Launch a fragrance line', min: 0.004, max: 0.025, desc: 'Mukisa Sisters launches a fragrance line with LMHV.' },
      { label: 'Open a Beauty Garage clinic', min: 0.003, max: 0.020, desc: 'A new Beauty Garage clinic opens.' },
      { label: 'Sign a global ambassador', min: 0.005, max: 0.030, desc: 'A global ambassador signs on.' },
      { label: 'Navigate a trend shift', min: -0.010, max: 0.018, desc: 'Fashion trends shift this quarter.' }
    ],
    group: [
      { label: 'Make an independent investment', min: 0.004, max: 0.025, desc: 'Mukisa Group makes a new independent investment.' },
      { label: 'Rebalance the portfolio', min: 0.002, max: 0.015, desc: 'The Group rebalances its independent portfolio.' },
      { label: 'Fund Greater Masaka City works', min: 0.002, max: 0.012, desc: 'The Group funds new works in Greater Masaka City.' },
      { label: 'Stress-test the backstop reserve', min: -0.008, max: 0.010, desc: 'The Group stress-tests its backstop reserve.' }
    ]
  };

  var ICON = { kmi: 'K', cmi: 'C', menterprises: 'M', sisters: 'S', group: 'G' };
  var HOLDING = {
    keith: 'KMI', collin: 'CMI', noah: 'M Enterprises',
    doreen: 'Mukisa Sisters', rachel: 'Mukisa Sisters', sarah: 'Mukisa Sisters', faith: 'Mukisa Sisters',
    joseph: 'Chairman, Mukisa Group', allen: 'Chairwoman, Mukisa Foundation'
  };
  var COOLDOWN_MS = 6000;
  var memberPage = { keith: '../keith.html', collin: '../collin.html', noah: '../noah.html',
    doreen: '../doreen.html', rachel: '../rachel.html', sarah: '../sarah.html', faith: '../faith.html',
    joseph: '../joseph.html', allen: '../allen.html' };

  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function txt(s) { return document.createTextNode(s); }
  function pulse(node, cls) {
    if (!node) return;
    cls = cls || 'pulse';
    node.classList.add(cls);
    setTimeout(function () { node.classList.remove(cls); }, 500);
  }

  // ---------------------------------------------------------------
  // Ticker — shared by both pages
  // ---------------------------------------------------------------
  function renderTicker() {
    var track = document.getElementById('tickerTrack');
    if (!track) return;
    var deltas = M.loadDeltas();
    var parts = [];
    M.COMPANY_ORDER.forEach(function (cid) {
      var co = M.BASE_COMPANIES[cid];
      var val = cid === 'group' ? M.groupNAV(deltas) : M.currentCompanyValue(cid, deltas);
      parts.push('<span>' + co.name.toUpperCase() + ' ' + M.fmt1(val) + (cid === 'group' ? ' NAV' : '') + '</span>');
    });
    parts.push('<span class="hi">COMBINED FAMILY NET WORTH ' + M.fmt1(M.familyTotalDisplay(deltas)) + '</span>');
    parts.push('<span>GREATER MASAKA CITY \u00B7 0% UNEMPLOYMENT</span>');
    var html = parts.join('');
    track.innerHTML = html + html; // duplicated once for a seamless scroll loop
  }

  // ---------------------------------------------------------------
  // Bottom nav — local tabs on the hub, cross-page links on manage
  // ---------------------------------------------------------------
  function activateTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(function (t) { t.classList.remove('active'); });
    document.querySelectorAll('.bottom-nav .nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabId);
    });
    var target = document.getElementById('tab-' + tabId);
    if (target) target.classList.add('active');
  }

  function wireBottomNav() {
    var isHub = !!document.getElementById('tab-empire');
    document.querySelectorAll('.bottom-nav .nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (isHub) {
          var tabId = btn.getAttribute('data-tab');
          activateTab(tabId);
          try { history.replaceState(null, '', '#tab=' + tabId); } catch (e) {}
        } else {
          var href = btn.getAttribute('data-nav-href');
          if (href) location.href = href;
        }
      });
    });
    if (isHub) {
      var m = /tab=([a-z]+)/.exec(location.hash);
      if (m) activateTab(m[1]);
    }
  }

  // ---------------------------------------------------------------
  // Leaderboard list — used in the hub's Ledger tab
  // ---------------------------------------------------------------
  function renderLedgerList(container) {
    if (!container) return;
    container.innerHTML = '';
    var ranked = M.MEMBER_ORDER.slice().sort(function (a, b) {
      return M.memberNetWorth(b) - M.memberNetWorth(a);
    });
    ranked.forEach(function (id, i) {
      var m = M.BASE_MEMBERS[id];
      var row = el('a', { class: 'bl-row' + (i < 3 ? ' owner' : ''), href: memberPage[id] });
      row.appendChild(el('div', { class: 'bl-rank' }, [txt(String(i + 1))]));
      row.appendChild(el('div', { class: 'bl-avatar' }, [txt(m.name.charAt(0))]));
      var info = el('div', { class: 'bl-info' });
      info.appendChild(el('div', { class: 'bl-name' }, [txt(m.name)]));
      info.appendChild(el('div', { class: 'bl-source' }, [txt(HOLDING[id])]));
      row.appendChild(info);
      row.appendChild(el('div', { class: 'bl-worth' }, [txt(M.fmt1(M.memberNetWorth(id)))]));
      container.appendChild(row);
    });
  }

  // ---------------------------------------------------------------
  // Toast — shared by both pages
  // ---------------------------------------------------------------
  var toastTimer = null;
  function showToast(msg) {
    var toast = document.getElementById('shopToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  // ---------------------------------------------------------------
  // Shop — owner picker, category filter, item grid, receipt
  // ---------------------------------------------------------------
  var shopState = { ownerId: 'keith', catId: 'vehicles' };

  function renderShop() {
    var ownerRow = document.getElementById('shopOwnerRow');
    if (!ownerRow || !window.MUKISA_SHOP) return;

    var budgetBar = document.getElementById('shopBudgetBar');
    var catRow = document.getElementById('shopCatRow');
    var itemGrid = document.getElementById('shopItemGrid');
    var receipt = document.getElementById('shopReceipt');
    var returnBtn = document.getElementById('returnItemsBtn');

    function drawOwnerRow() {
      ownerRow.innerHTML = '';
      M.MEMBER_ORDER.forEach(function (id) {
        var m = M.BASE_MEMBERS[id];
        var chip = el('button', { class: 'shop-owner-chip' + (id === shopState.ownerId ? ' active' : ''), type: 'button' });
        chip.appendChild(el('div', { class: 'bl-avatar' }, [txt(m.name.charAt(0))]));
        chip.appendChild(el('div', { class: 'soc-name' }, [txt(m.name.split(' ')[0])]));
        chip.addEventListener('click', function () { shopState.ownerId = id; drawAll(); });
        ownerRow.appendChild(chip);
      });
    }

    function drawBudgetBar() {
      var m = M.BASE_MEMBERS[shopState.ownerId];
      var budget = M.lifestyleBudget(shopState.ownerId);
      budgetBar.innerHTML = '';
      var left = el('div', {}, [
        el('div', { class: 'sb-label' }, [txt('Shopping For')]),
        el('div', { class: 'sb-owner' }, [txt(m.name)])
      ]);
      var right = el('div', {}, [
        el('div', { class: 'sb-val' }, [txt(M.fmtLifestyle(budget))]),
        el('div', { class: 'sb-sub' }, [txt('budget remaining · 1% of net worth')])
      ]);
      budgetBar.appendChild(left);
      budgetBar.appendChild(right);
    }

    function drawCatRow() {
      catRow.innerHTML = '';
      window.MUKISA_SHOP.CATEGORIES.forEach(function (c) {
        var pill = el('button', { class: 'shop-cat-pill' + (c.id === shopState.catId ? ' active' : ''), type: 'button' }, [txt(c.label)]);
        pill.addEventListener('click', function () { shopState.catId = c.id; drawItemGrid(); drawBudgetBar(); });
        catRow.appendChild(pill);
      });
    }

    function drawItemGrid() {
      itemGrid.innerHTML = '';
      var budget = M.lifestyleBudget(shopState.ownerId);
      var items = window.MUKISA_SHOP.ITEMS.filter(function (it) { return it.shopCat === shopState.catId; });
      items.forEach(function (it) {
        var afford = it.price <= budget + 1;
        var row = el('div', { class: 'shop-item' });
        var main = el('div', { class: 'shop-item-main' });
        main.appendChild(el('div', { class: 'shop-item-name' }, [txt(it.name)]));
        main.appendChild(el('div', { class: 'shop-item-price' }, [txt(M.fmtLifestyle(it.price) + ' · ' + M.LIFESTYLE_LABELS[it.targetCat])]));
        row.appendChild(main);
        var buyBtn = el('button', { class: 'shop-buy-btn', type: 'button' }, [txt(afford ? 'Buy' : 'Over budget')]);
        buyBtn.disabled = !afford;
        buyBtn.addEventListener('click', function () { buy(it); });
        row.appendChild(buyBtn);
        itemGrid.appendChild(row);
      });
    }

    function drawReceipt() {
      receipt.innerHTML = '';
      var items = M.getOwnerItems(shopState.ownerId);
      if (!items.length) {
        receipt.appendChild(el('div', { class: 'shop-receipt-empty' }, [txt('Nothing bought yet for ' + M.BASE_MEMBERS[shopState.ownerId].name + '.')]));
        if (returnBtn) returnBtn.disabled = true;
        return;
      }
      items.slice().reverse().forEach(function (it) {
        var row = el('div', { class: 'shop-receipt-row' });
        row.appendChild(el('span', {}, [txt(it.name + ' · ' + M.LIFESTYLE_LABELS[it.category])]));
        row.appendChild(el('span', { class: 'sr-val' }, [txt(M.fmtLifestyle(it.value))]));
        receipt.appendChild(row);
      });
      if (returnBtn) returnBtn.disabled = false;
    }

    function buy(item) {
      var res = M.buyItem(shopState.ownerId, item.targetCat, item.name, item.price);
      if (!res.ok) {
        showToast("Not enough budget left for " + M.BASE_MEMBERS[shopState.ownerId].name + '.');
        return;
      }
      var firstName = M.BASE_MEMBERS[shopState.ownerId].name.split(' ')[0];
      showToast('Added to ' + firstName + "'s " + M.LIFESTYLE_LABELS[item.targetCat] + ' — live on their page now.');
      drawAll();
      renderTicker();
    }

    function drawAll() {
      drawOwnerRow();
      drawBudgetBar();
      drawItemGrid();
      drawReceipt();
    }

    if (returnBtn) {
      returnBtn.addEventListener('click', function () {
        var m = M.BASE_MEMBERS[shopState.ownerId];
        if (confirm('Return every item bought for ' + m.name + ' this session? This cannot be undone.')) {
          M.returnAllItems(shopState.ownerId);
          drawAll();
        }
      });
    }

    drawCatRow();
    drawAll();

    window.addEventListener('storage', function (e) {
      if (e.key === M.LIFESTYLE_KEY || e.key === M.STORAGE_KEY) drawAll();
    });
  }

  // ---------------------------------------------------------------
  // HUB PAGE (empire/index.html)
  // ---------------------------------------------------------------
  function renderHub() {
    var grid = document.getElementById('companyGrid');
    if (!grid) return;

    var ledgerList = document.getElementById('billionairesList');
    var topEmpireEl = document.getElementById('topEmpireValue');
    var fortuneEl = document.getElementById('fortuneDisplay');
    var marketSharesEl = document.getElementById('marketSharesHeld');
    var welcomeBack = document.getElementById('welcomeBack');
    var welcomeBackText = document.getElementById('welcomeBackText');
    var resetBtn = document.getElementById('resetAllBtn');

    function draw() {
      var deltas = M.loadDeltas();
      var total = M.familyTotalDisplay(deltas);

      if (topEmpireEl) topEmpireEl.textContent = M.fmt1(total);
      if (fortuneEl) fortuneEl.textContent = M.fmt1(total);
      if (marketSharesEl && window.MUKISA_MARKET) {
        var marketState = window.MUKISA_MARKET.load();
        var shareCount = 0;
        Object.keys(marketState.portfolio || {}).forEach(function (id) {
          shareCount += marketState.portfolio[id] || 0;
        });
        marketSharesEl.textContent = shareCount.toLocaleString();
      }

      if (M.hasChanges()) {
        var itemCount = 0;
        var li = M.loadLifestyleItems();
        Object.keys(li).forEach(function (id) { itemCount += (li[id] || []).length; });
        var deltaChanged = Object.keys(M.loadDeltas()).length > 0;
        var msg;
        if (deltaChanged && itemCount > 0) {
          msg = 'Your empire has moved since the published baseline — combined net worth now ' + M.fmt1(total) + ', with ' + itemCount + ' item' + (itemCount === 1 ? '' : 's') + ' bought in the Shop.';
        } else if (deltaChanged) {
          msg = 'Your empire has moved since the published baseline. Combined net worth now ' + M.fmt1(total) + '.';
        } else {
          msg = itemCount + ' item' + (itemCount === 1 ? '' : 's') + ' bought in the Shop so far — visit a profile page to see them live.';
        }
        if (welcomeBack) welcomeBack.style.display = '';
        if (welcomeBackText) welcomeBackText.textContent = msg;
        if (resetBtn) resetBtn.disabled = false;
      } else {
        if (welcomeBack) welcomeBack.style.display = 'none';
        if (resetBtn) resetBtn.disabled = false;
      }

      grid.innerHTML = '';
      M.COMPANY_ORDER.forEach(function (cid) {
        var co = M.BASE_COMPANIES[cid];
        var val = cid === 'group' ? M.groupNAV(deltas) : M.currentCompanyValue(cid, deltas);
        var ownerText = cid === 'group'
          ? 'Joseph & Allen Mukisa · Chairman & Chairwoman'
          : co.owners.length > 1
            ? 'Doreen, Rachel, Sarah & Faith Mukisa · ' + co.sector
            : M.BASE_MEMBERS[co.owners[0].id].name + ' · ' + co.sector;

        var row = el('a', { class: 'emp-row', href: 'manage.html?co=' + cid });
        row.appendChild(el('div', { class: 'emp-icon' }, [txt(ICON[cid])]));
        var main = el('div', { class: 'emp-row-main' });
        main.appendChild(el('div', { class: 'emp-row-title' }, [txt(co.name), el('span', { class: 'emp-row-badge' }, [txt(co.founded)])]));
        main.appendChild(el('div', { class: 'emp-row-sub' }, [txt(ownerText)]));
        main.appendChild(el('div', { class: 'emp-row-val' }, [txt(M.fmt1(val) + (cid === 'group' ? ' NAV' : ''))]));
        row.appendChild(main);
        row.appendChild(el('div', { class: 'emp-row-arrow' }, [txt('→')]));
        grid.appendChild(row);
      });

      renderLedgerList(ledgerList);
      renderTicker();
    }

    draw();

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!M.hasChanges()) return;
        if (confirm('Reset every company, every net worth figure, and every Shop purchase back to the published baseline? This cannot be undone.')) {
          M.resetAll();
          if (window.MUKISA_MARKET) window.MUKISA_MARKET.reset();
          draw();
          try { window.dispatchEvent(new StorageEvent('storage', { key: M.LIFESTYLE_KEY })); } catch (e) {}
        }
      });
    }

    window.addEventListener('storage', function (e) { if (e.key === M.STORAGE_KEY) draw(); });
  }

  // ---------------------------------------------------------------
  // MANAGE PAGE (empire/manage.html)
  // ---------------------------------------------------------------
  function renderManage() {
    var root = document.getElementById('manageRoot');
    if (!root) return;

    var params = new URLSearchParams(location.search);
    var cid = params.get('co');
    if (!cid || !M.BASE_COMPANIES[cid]) { location.replace('index.html'); return; }
    var co = M.BASE_COMPANIES[cid];
    var actions = ACTIONS[cid];

    document.title = co.name + ' — Manage — Mukisa';
    var log = [];
    var cooldownUntil = 0;
    var cooldownTimer = null;

    document.getElementById('coFounded').textContent = co.founded;
    document.getElementById('coName').textContent = co.name;
    document.getElementById('coSectorHead').textContent = co.sector;
    document.getElementById('coFoundedHead').textContent = co.founded;

    var ownerLinksWrap = document.getElementById('coOwnerLinks');
    ownerLinksWrap.innerHTML = '';
    if (co.owners) {
      co.owners.forEach(function (o) {
        var m = M.BASE_MEMBERS[o.id];
        ownerLinksWrap.appendChild(el('a', { href: memberPage[o.id] }, [txt(m.name.split(' ')[0] + ' →')]));
      });
    }
    if (cid === 'group') {
      ownerLinksWrap.appendChild(el('a', { href: memberPage.joseph }, [txt('Joseph →')]));
      ownerLinksWrap.appendChild(el('a', { href: memberPage.allen }, [txt('Allen →')]));
    }

    var valuationEl = document.getElementById('coValuation');
    var impactWrap = document.getElementById('impactWrap');
    var actionGrid = document.getElementById('actionGrid');
    var logFeed = document.getElementById('logFeed');
    var resetCoBtn = document.getElementById('resetCoBtn');

    function currentVal() {
      return cid === 'group' ? M.groupNAV() : M.currentCompanyValue(cid);
    }

    function affectedMembers() {
      if (cid === 'group') return M.MEMBER_ORDER.slice();
      return co.owners.map(function (o) { return o.id; });
    }

    function renderImpact(flash) {
      impactWrap.innerHTML = '';
      affectedMembers().forEach(function (id) {
        var m = M.BASE_MEMBERS[id];
        var chip = el('div', { class: 'impact-chip' + (flash ? ' flash' : '') });
        chip.appendChild(el('div', { class: 'who' }, [txt(m.name), el('small', {}, [txt('Owner net worth')])]));
        chip.appendChild(el('div', { class: 'val pulse-value' }, [txt(M.fmt1(M.memberNetWorth(id)))]));
        impactWrap.appendChild(chip);
      });
      var groupChip = el('div', { class: 'impact-chip' + (flash ? ' flash' : '') });
      groupChip.appendChild(el('div', { class: 'who' }, [txt('Mukisa Group'), el('small', {}, [txt('Total NAV — 10% stake, shared by all 9')])]));
      groupChip.appendChild(el('div', { class: 'val pulse-value' }, [txt(M.fmt1(M.groupNAV()))]));
      impactWrap.appendChild(groupChip);
      if (flash) { impactWrap.querySelectorAll('.pulse-value').forEach(function (n) { pulse(n); }); }
    }

    function renderValuation() {
      valuationEl.textContent = M.fmt1(currentVal()) + (cid === 'group' ? ' NAV' : '');
      pulse(valuationEl);
    }

    function renderLog() {
      logFeed.innerHTML = '';
      if (!log.length) {
        logFeed.appendChild(el('div', { class: 'log-empty' }, [txt('No moves yet this session. Make your first call below.')]));
        return;
      }
      log.slice().reverse().forEach(function (entry) {
        var row = el('div', { class: 'log-entry' });
        var left = el('div', { class: 'l-text' }, [
          el('span', { class: 'l-tag' }, [txt('Q' + entry.q + ' · ' + entry.time)]),
          txt(entry.desc)
        ]);
        var right = el('div', { class: 'l-delta ' + (entry.pct >= 0 ? 'up' : 'down') }, [txt(M.pctStr(entry.pct))]);
        row.appendChild(left); row.appendChild(right);
        logFeed.appendChild(row);
      });
    }

    function renderActionGrid() {
      actionGrid.innerHTML = '';
      actions.forEach(function (a) {
        var btn = el('button', { class: 'action-btn', type: 'button' });
        btn.appendChild(el('span', { class: 'a-label' }, [txt(a.label)]));
        btn.appendChild(el('span', { class: 'a-range' }, [txt(M.pctStr(a.min) + ' to ' + M.pctStr(a.max) + ' this quarter')]));
        btn.appendChild(document.createElement('br'));
        btn.appendChild(el('span', { class: 'a-cooldown', 'data-cd': '1' }, [txt('')]));
        btn.addEventListener('click', function () { runAction(a, btn); });
        actionGrid.appendChild(btn);
      });
      updateCooldownUI();
    }

    function updateCooldownUI() {
      var remaining = cooldownUntil - Date.now();
      var buttons = actionGrid.querySelectorAll('.action-btn');
      buttons.forEach(function (b) {
        b.disabled = remaining > 0;
        var cd = b.querySelector('[data-cd]');
        cd.textContent = remaining > 0 ? ('Next board meeting in ' + Math.ceil(remaining / 1000) + 's') : 'Ready';
      });
      if (remaining > 0) {
        if (cooldownTimer) clearTimeout(cooldownTimer);
        cooldownTimer = setTimeout(updateCooldownUI, 250);
      }
    }

    function runAction(a, btnEl) {
      if (Date.now() < cooldownUntil) return;
      var pct = a.min + Math.random() * (a.max - a.min);
      M.applyAction(cid, pct);
      var now = new Date();
      log.push({
        q: log.length + 1,
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        desc: a.desc,
        pct: pct
      });
      cooldownUntil = Date.now() + COOLDOWN_MS;

      if (btnEl) {
        var pop = el('div', { class: 'collect-pop' + (pct < 0 ? ' down' : '') }, [txt(M.pctStr(pct))]);
        btnEl.appendChild(pop);
        window.requestAnimationFrame(function () { pop.classList.add('show'); });
        setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 900);
      }

      renderValuation();
      renderImpact(true);
      renderLog();
      renderTicker();
      updateCooldownUI();
    }

    resetCoBtn.addEventListener('click', function () {
      if (confirm('Reset ' + co.name + ' back to its published valuation? This cannot be undone.')) {
        M.resetCompany(cid);
        log = [];
        renderValuation();
        renderImpact(false);
        renderLog();
        renderTicker();
      }
    });

    renderValuation();
    renderImpact(false);
    renderActionGrid();
    renderLog();
    renderTicker();

    window.addEventListener('storage', function (e) {
      if (e.key === M.STORAGE_KEY) { renderValuation(); renderImpact(true); renderTicker(); }
    });
  }

  // ---------------------------------------------------------------
  // PWA install prompt (both pages)
  // ---------------------------------------------------------------
  function wireInstallBanner() {
    var banner = document.getElementById('installBanner');
    if (!banner) return;
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      banner.classList.add('show');
    });
    var btn = document.getElementById('installBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.finally(function () { banner.classList.remove('show'); deferred = null; });
      });
    }
    var dismiss = document.getElementById('installDismiss');
    if (dismiss) dismiss.addEventListener('click', function () { banner.classList.remove('show'); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHub();
    renderManage();
    renderShop();
    renderTicker();
    wireBottomNav();
    wireInstallBanner();
  });
})();
