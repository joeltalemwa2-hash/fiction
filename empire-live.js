/* ===========================================================
   MUKISA EMPIRE — live figure patcher
   Runs on every page that includes it. If the visitor has never
   opened the Empire Console, every figure on the page is left
   exactly as published. Once they've managed a company, the
   tagged figures below update to match — the underlying markup
   and copy are never removed or rewritten, only the numbers.
   =========================================================== */
(function () {
  'use strict';
  if (!window.MUKISA) return;
  var M = window.MUKISA;

  function patch() {
    var deltas = M.loadDeltas();
    var live = M.hasChanges();

    document.querySelectorAll('[data-mk-member]').forEach(function (el) {
      var id = el.getAttribute('data-mk-member');
      if (M.BASE_MEMBERS[id]) el.textContent = M.fmt1(M.memberNetWorth(id, deltas));
    });

    document.querySelectorAll('[data-mk-co-val]').forEach(function (el) {
      var id = el.getAttribute('data-mk-co-val');
      if (M.BASE_COMPANIES[id]) el.textContent = M.fmt1(M.currentCompanyValue(id, deltas));
    });

    document.querySelectorAll('[data-mk-equity]').forEach(function (el) {
      var parts = el.getAttribute('data-mk-equity').split(':');
      var id = parts[0], share = parseFloat(parts[1]);
      if (M.BASE_COMPANIES[id] && !isNaN(share)) {
        el.textContent = M.fmt2(M.currentCompanyValue(id, deltas) * share);
      }
    });

    document.querySelectorAll('[data-mk-group-stake]').forEach(function (el) {
      el.textContent = M.fmt2(M.groupNAV(deltas) * 0.10);
    });

    document.querySelectorAll('[data-mk-group-nav]').forEach(function (el) {
      el.textContent = M.fmt1(M.groupNAV(deltas));
    });

    document.querySelectorAll('[data-mk-group-independent]').forEach(function (el) {
      el.textContent = M.fmt2(M.groupIndependent(deltas));
    });

    document.querySelectorAll('[data-mk-group-stakes-held]').forEach(function (el) {
      el.textContent = M.fmt2(M.groupStakesHeld(deltas));
    });

    document.querySelectorAll('[data-mk-family-total]').forEach(function (el) {
      el.textContent = M.fmt1(M.familyTotalDisplay(deltas));
    });

    // Small "live" badges — only shown once the visitor has actually
    // changed something in the Empire Console, so the base page looks
    // completely untouched until then.
    document.querySelectorAll('[data-mk-live-badge]').forEach(function (el) {
      el.style.display = live ? '' : 'none';
    });

    applyLifestylePurchases();
    resortRankingTable();
  }

  // Injects any items bought for this page's owner through the Empire
  // Console shop into the matching Lifestyle category, and refreshes the
  // total/percentage. Re-runs cleanly on every call — nothing here removes
  // or edits the published rows already on the page.
  function applyLifestylePurchases() {
    var ownerId = document.body.getAttribute('data-mk-owner');
    if (!ownerId || !M.BASE_MEMBERS[ownerId]) return;

    var items = M.getOwnerItems(ownerId);
    var byCat = {};
    items.forEach(function (it) {
      (byCat[it.category] = byCat[it.category] || []).push(it);
    });

    M.LIFESTYLE_CATEGORIES.forEach(function (cat) {
      var figuresEl = document.querySelector('[data-mk-lifestyle-cat="' + cat + '"]');
      if (!figuresEl) return;
      var container = figuresEl.querySelector('.mk-purchased-container');
      if (!container) return;
      container.innerHTML = '';
      (byCat[cat] || []).forEach(function (it) {
        var row = document.createElement('div');
        row.className = 'row mk-purchased-row';
        var nameSpan = document.createElement('span');
        nameSpan.textContent = it.name;
        var valSpan = document.createElement('span');
        valSpan.className = 'v';
        valSpan.textContent = M.fmtLifestyle(it.value);
        row.appendChild(nameSpan);
        row.appendChild(valSpan);
        container.appendChild(row);
      });
    });

    var totalEl = document.querySelector('[data-mk-lifestyle-total]');
    var pctEl = document.querySelector('[data-mk-lifestyle-pct]');
    var noteEl = document.querySelector('[data-mk-lifestyle-live-note]');
    if (totalEl || pctEl) {
      var total = M.lifestyleTotal(ownerId);
      var nw = M.memberNetWorth(ownerId);
      if (totalEl) totalEl.textContent = M.fmtLifestyle(total);
      if (pctEl) pctEl.textContent = (nw > 0 ? (total / nw * 100) : 0).toFixed(2);
    }
    if (noteEl) {
      if (items.length > 0) {
        noteEl.style.display = '';
        noteEl.textContent = ' ● ' + items.length + ' item' + (items.length === 1 ? '' : 's') + ' added via the Empire Console shop.';
      } else {
        noteEl.style.display = 'none';
      }
    }
  }

  // Re-sorts every Wealth Index table on the page (Family / Africa / World tabs
  // each have their own) by current net worth — Mukisa rows are computed live;
  // the fixed real-world rows are read from their published text. Each table
  // is sorted independently since a member's rank differs by tab.
  function resortRankingTable() {
    document.querySelectorAll('.rank-table tbody').forEach(resortOneTable);
  }

  function resortOneTable(tbody) {
    var rows = Array.prototype.slice.call(tbody.querySelectorAll('tr'));
    if (!rows.length) return;

    function rowValue(row) {
      var memberEl = row.querySelector('[data-mk-member]');
      if (memberEl) {
        var id = memberEl.getAttribute('data-mk-member');
        if (M.BASE_MEMBERS[id]) return M.memberNetWorth(id);
      }
      var ledger = row.querySelector('.rank-net .ledger');
      if (!ledger) return 0;
      var num = parseFloat(ledger.textContent.replace(/[^0-9.]/g, ''));
      return isNaN(num) ? 0 : num * 1e9;
    }

    var paired = rows.map(function (row) {
      return { row: row, rect: row.getBoundingClientRect(), val: rowValue(row) };
    });
    paired.sort(function (a, b) { return b.val - a.val; });

    paired.forEach(function (p, i) {
      tbody.appendChild(p.row);
      var numCell = p.row.querySelector('.rank-num');
      if (numCell) {
        numCell.textContent = String(i + 1).length < 2 ? '0' + (i + 1) : String(i + 1);
        numCell.classList.toggle('gold', i < 3);
      }
      var baserank = p.row.getAttribute('data-mk-baserank');
      var moveCell = p.row.querySelector('.rank-move-cell');
      if (baserank && moveCell) {
        var delta = parseInt(baserank, 10) - (i + 1); // positive = climbed
        if (delta > 0) moveCell.innerHTML = '<span class="up">▲' + delta + '</span>';
        else if (delta < 0) moveCell.innerHTML = '<span class="down">▼' + (-delta) + '</span>';
        else moveCell.innerHTML = '<span class="flat">–</span>';
      }
    });

    // FLIP: rows that changed vertical position slide into place instead of jumping.
    paired.forEach(function (p) {
      var newRect = p.row.getBoundingClientRect();
      var deltaY = p.rect.top - newRect.top;
      if (Math.abs(deltaY) < 1) return;
      p.row.style.transition = 'none';
      p.row.style.transform = 'translateY(' + deltaY + 'px)';
      p.row.getBoundingClientRect(); // force reflow before animating
      window.requestAnimationFrame(function () {
        p.row.style.transition = 'transform 480ms cubic-bezier(.2,.8,.2,1)';
        p.row.style.transform = '';
      });
    });
    setTimeout(function () {
      paired.forEach(function (p) { p.row.style.transition = ''; p.row.style.transform = ''; });
    }, 600);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', patch);
  } else {
    patch();
  }

  // Keep pages in sync if the Empire Console is open in another tab.
  window.addEventListener('storage', function (e) {
    if (e.key === M.STORAGE_KEY || e.key === M.LIFESTYLE_KEY) patch();
  });
})();
