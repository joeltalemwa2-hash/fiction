/* ===========================================================
   MUKISA EMPIRE — shared data & calculation engine
   Base figures below match the published figures on companies.html,
   family.html and each member's own page exactly. Anything the
   Empire Console changes is stored as a delta in localStorage —
   the published base numbers themselves are never altered.
   =========================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'mukisa-empire-state-v1';

  // ---- Base companies (published valuations) ----------------------------
  // Updated for the two-year mark: M Enterprises' M AI division broke out
  // into hyperscale AI infrastructure, driving the family's steepest growth
  // rate by far. Everyone else grew too, just nowhere near as fast.
  var BASE_COMPANIES = {
    kmi: {
      id: 'kmi', name: 'KMI', full: 'Keith Mukisa Investments',
      sector: 'Public markets & growth equity', founded: 'Founded at 18',
      value: 8.11e12, groupShare: 0.10,
      owners: [{ id: 'keith', share: 0.90 }],
      page: '../keith.html', pageLabel: "Keith's profile"
    },
    cmi: {
      id: 'cmi', name: 'CMI', full: 'Collin Mukisa Investments',
      sector: 'Mining, refining & civil engineering', founded: 'Founded on a weekly transfer',
      value: 6.27e12, groupShare: 0.10,
      owners: [{ id: 'collin', share: 0.90 }],
      page: '../collin.html', pageLabel: "Collin's profile"
    },
    menterprises: {
      id: 'menterprises', name: 'M Enterprises', full: 'M Entertainment & M Technologies',
      sector: 'Entertainment, AI & manufacturing', founded: 'Founded on a weekly transfer',
      value: 26.5e12, groupShare: 0.10,
      owners: [{ id: 'noah', share: 0.90 }],
      page: '../noah.html', pageLabel: "Noah's profile"
    },
    sisters: {
      id: 'sisters', name: 'Mukisa Sisters', full: 'Mukisa Sisters',
      sector: 'Beauty, fashion & fragrance', founded: 'Founded on a weekly transfer',
      value: 3.4e12, groupShare: 0.10,
      owners: [
        { id: 'doreen', share: 0.225 }, { id: 'rachel', share: 0.225 },
        { id: 'sarah', share: 0.225 }, { id: 'faith', share: 0.225 }
      ],
      page: '../doreen.html', pageLabel: "The sisters' profiles"
    },
    group: {
      id: 'group', name: 'Mukisa Group', full: 'Mukisa Group',
      sector: 'Holding company & independent investment', founded: 'The family policy',
      independent: 7.09e12,
      page: '../companies.html', pageLabel: 'Company record'
    }
  };

  // ---- Base members (non-company "premium" wealth, unaffected by sim) ---
  var BASE_MEMBERS = {
    keith:  { name: 'Keith Mukisa',  premium: 58e10,   premiumLabel: 'Career earnings & endorsements' },
    collin: { name: 'Collin Mukisa', premium: 7.5e10,  premiumLabel: 'Portfolio management premium' },
    noah:   { name: 'Noah Mukisa',   premium: 22.21e12, premiumLabel: 'Personal balance, share portfolio & digital assets' },
    doreen: { name: 'Doreen Mukisa', premium: 1.4e10,  premiumLabel: 'Brand premium' },
    rachel: { name: 'Rachel Mukisa', premium: 0.5e10,  premiumLabel: 'Brand premium' },
    sarah:  { name: 'Sarah Mukisa',  premium: 0.35e10, premiumLabel: 'Brand premium' },
    faith:  { name: 'Faith Mukisa',  premium: 0.18e10, premiumLabel: 'Brand premium' },
    joseph: { name: 'Joseph Mukisa', premium: 1.5e10,  premiumLabel: "Chairman's oversight value", extra: 0.45e11, extraLabel: 'Accumulated family savings' },
    allen:  { name: 'Allen Mukisa',  premium: 1.4e10,  premiumLabel: 'Foundation endowment oversight', extra: 0.45e11, extraLabel: 'Accumulated family savings' }
  };

  var MEMBER_ORDER = ['keith', 'collin', 'noah', 'doreen', 'rachel', 'sarah', 'faith', 'joseph', 'allen'];
  var COMPANY_ORDER = ['kmi', 'cmi', 'menterprises', 'sisters', 'group'];

  // ---- Published lifestyle baselines (from each member's own page) --------
  // These match the totals already printed on keith.html, collin.html, etc.
  // Shop purchases are added on top of these, never replacing them.
  var BASE_LIFESTYLE = {
    keith: 14333500000, collin: 3273900000, noah: 4916000000,
    doreen: 1601300000, rachel: 1297100000, sarah: 1297100000, faith: 887100000,
    joseph: 1706650000, allen: 1706650000
  };
  var LIFESTYLE_CATEGORIES = ['residence', 'garage', 'hangar', 'harbor', 'collection'];
  var LIFESTYLE_LABELS = { residence: 'Residence', garage: 'Garage', hangar: 'Hangar', harbor: 'Harbor', collection: 'Collection' };
  var LIFESTYLE_KEY = 'mukisa-lifestyle-items-v1';
  var LIFESTYLE_BUDGET_RATE = 0.01; // 1% of current net worth, shared across all shop categories

  // ---- Persistence --------------------------------------------------------
  function loadDeltas() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) { return {}; }
  }
  function saveDeltas(d) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  function loadLifestyleItems() {
    try {
      var raw = global.localStorage.getItem(LIFESTYLE_KEY);
      return raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) { return {}; }
  }
  function saveLifestyleItems(items) {
    try { global.localStorage.setItem(LIFESTYLE_KEY, JSON.stringify(items)); } catch (e) {}
  }
  function getOwnerItems(ownerId) {
    var all = loadLifestyleItems();
    return all[ownerId] || [];
  }
  function purchasedTotal(ownerId) {
    return getOwnerItems(ownerId).reduce(function (sum, it) { return sum + it.value; }, 0);
  }
  function lifestyleTotal(ownerId) {
    return (BASE_LIFESTYLE[ownerId] || 0) + purchasedTotal(ownerId);
  }
  function lifestyleBudget(ownerId) {
    var nw = memberNetWorth(ownerId);
    return Math.max(0, nw * LIFESTYLE_BUDGET_RATE - purchasedTotal(ownerId));
  }
  function buyItem(ownerId, category, name, value) {
    if (LIFESTYLE_CATEGORIES.indexOf(category) === -1) return { ok: false, reason: 'category' };
    var budget = lifestyleBudget(ownerId);
    if (value > budget + 1) return { ok: false, reason: 'budget', budget: budget };
    var all = loadLifestyleItems();
    if (!all[ownerId]) all[ownerId] = [];
    all[ownerId].push({ category: category, name: name, value: value, ts: Date.now() });
    saveLifestyleItems(all);
    return { ok: true };
  }
  function returnAllItems(ownerId) {
    var all = loadLifestyleItems();
    delete all[ownerId];
    saveLifestyleItems(all);
  }

  // ---- Core calculations ---------------------------------------------------
  function currentCompanyValue(id, deltas) {
    deltas = deltas || loadDeltas();
    var base = BASE_COMPANIES[id];
    if (!base) return 0;
    if (id === 'group') {
      return (deltas.group && typeof deltas.group.independent === 'number')
        ? deltas.group.independent : base.independent;
    }
    return (deltas[id] && typeof deltas[id].value === 'number') ? deltas[id].value : base.value;
  }

  function groupIndependent(deltas) { return currentCompanyValue('group', deltas); }

  function groupStakesHeld(deltas) {
    deltas = deltas || loadDeltas();
    var stakes = 0;
    ['kmi', 'cmi', 'menterprises', 'sisters'].forEach(function (id) {
      stakes += currentCompanyValue(id, deltas) * BASE_COMPANIES[id].groupShare;
    });
    return stakes;
  }

  function groupNAV(deltas) {
    deltas = deltas || loadDeltas();
    return groupIndependent(deltas) + groupStakesHeld(deltas);
  }

  function memberNetWorth(id, deltas) {
    deltas = deltas || loadDeltas();
    var m = BASE_MEMBERS[id];
    if (!m) return 0;
    var total = 0;
    COMPANY_ORDER.forEach(function (cid) {
      if (cid === 'group') return;
      var co = BASE_COMPANIES[cid];
      co.owners.forEach(function (o) {
        if (o.id === id) total += currentCompanyValue(cid, deltas) * o.share;
      });
    });
    total += (m.premium || 0) + (m.extra || 0);
    total += groupNAV(deltas) * 0.10; // each of 9 members holds a flat 10% stake
    return total;
  }

  function familyTotalRaw(deltas) {
    deltas = deltas || loadDeltas();
    var t = 0;
    MEMBER_ORDER.forEach(function (id) { t += memberNetWorth(id, deltas); });
    return t;
  }

  // Matches the site's published $684.2B headline exactly at baseline (post
  // two-year update): sum of each member's total rounded to $0.1B first,
  // then summed.
  function familyTotalDisplay(deltas) {
    deltas = deltas || loadDeltas();
    var t = 0;
    MEMBER_ORDER.forEach(function (id) {
      t += Math.round(memberNetWorth(id, deltas) / 1e8) * 1e8;
    });
    return t;
  }

  // ---- Actions --------------------------------------------------------------
  function applyAction(companyId, pct) {
    var d = loadDeltas();
    if (companyId === 'group') {
      var cur = groupIndependent(d);
      d.group = { independent: Math.max(1e9, cur * (1 + pct)) };
    } else {
      var curV = currentCompanyValue(companyId, d);
      d[companyId] = { value: Math.max(1e9, curV * (1 + pct)) };
    }
    saveDeltas(d);
    return d;
  }

  function resetCompany(id) {
    var d = loadDeltas();
    delete d[id];
    saveDeltas(d);
  }
  function resetAll() { saveDeltas({}); saveLifestyleItems({}); }
  function hasChanges() {
    var d = loadDeltas();
    var li = loadLifestyleItems();
    return Object.keys(d).length > 0 || Object.keys(li).length > 0;
  }

  // ---- Formatting -------------------------------------------------------------
  function fmt1(v) {
    if (v >= 1e12) return '$' + (v / 1e12).toFixed(2) + 'T';
    return '$' + (v / 1e9).toFixed(1) + 'B';
  }
  function fmt2(v) {
    if (v >= 1e12) {
      var t = (v / 1e12).toFixed(2);
      if (t.charAt(t.length - 1) === '0') t = t.slice(0, -1);
      return '$' + t + 'T';
    }
    var s = (v / 1e9).toFixed(2);
    if (s.charAt(s.length - 1) === '0') s = s.slice(0, -1);
    return '$' + s + 'B';
  }
  function pctStr(pct) {
    var s = (pct * 100).toFixed(1);
    return (pct >= 0 ? '+' : '') + s + '%';
  }
  // Matches the Lifestyle section's own formatting ($320M, $650K) rather than
  // the $X.XB scale used for net worth and company valuations.
  function fmtLifestyle(v) {
    if (v >= 1e9) {
      var b = (v / 1e9).toFixed(2);
      if (b.charAt(b.length - 1) === '0') b = b.slice(0, -1);
      return '$' + b + 'B';
    }
    if (v >= 1e6) {
      var m = v / 1e6;
      var s = m.toFixed(1);
      if (s.charAt(s.length - 1) === '0') s = s.slice(0, -2);
      return '$' + s + 'M';
    }
    return '$' + Math.round(v / 1e3) + 'K';
  }

  global.MUKISA = {
    BASE_COMPANIES: BASE_COMPANIES, BASE_MEMBERS: BASE_MEMBERS,
    MEMBER_ORDER: MEMBER_ORDER, COMPANY_ORDER: COMPANY_ORDER,
    loadDeltas: loadDeltas, saveDeltas: saveDeltas,
    currentCompanyValue: currentCompanyValue,
    groupIndependent: groupIndependent, groupStakesHeld: groupStakesHeld, groupNAV: groupNAV,
    memberNetWorth: memberNetWorth, familyTotalRaw: familyTotalRaw, familyTotalDisplay: familyTotalDisplay,
    applyAction: applyAction, resetCompany: resetCompany, resetAll: resetAll, hasChanges: hasChanges,
    fmt1: fmt1, fmt2: fmt2, pctStr: pctStr, fmtLifestyle: fmtLifestyle, STORAGE_KEY: STORAGE_KEY,
    BASE_LIFESTYLE: BASE_LIFESTYLE, LIFESTYLE_CATEGORIES: LIFESTYLE_CATEGORIES,
    LIFESTYLE_LABELS: LIFESTYLE_LABELS, LIFESTYLE_KEY: LIFESTYLE_KEY, LIFESTYLE_BUDGET_RATE: LIFESTYLE_BUDGET_RATE,
    loadLifestyleItems: loadLifestyleItems, saveLifestyleItems: saveLifestyleItems,
    getOwnerItems: getOwnerItems, purchasedTotal: purchasedTotal, lifestyleTotal: lifestyleTotal,
    lifestyleBudget: lifestyleBudget, buyItem: buyItem, returnAllItems: returnAllItems
  };
})(window);
