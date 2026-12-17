# Mukisa Migration Audit

## Phase status

The repository is on the safe branch `migration-audit-20261218`. Existing changes were preserved.

## Route inventory and source limitations

| Application / route | Result |
|---|---|
| OnHercules `/` | Accessible; public homepage content and links identified |
| OnHercules `/story` | Accessible |
| OnHercules `/family` | Accessible |
| OnHercules `/family/<member>` | 404 in the public source deployment |
| OnHercules `/companies` | Accessible |
| OnHercules `/city` | Accessible |
| OnHercules `/wealth-index` | 404 in the public source deployment |
| OnHercules `/ranking` | 404 in the public source deployment |
| OnHercules `/empire` | Accessible |
| OnHercules `/shop` | Accessible |
| OnHercules `/ledger` | Accessible |
| OnHercules `/market` | Accessible |
| OnHercules `/market/<holding>` | Accessible for tested KMI/CMI and listed holdings |
| GitHub public pages | Verified 200 for homepage, Story, Family, Companies, City, Wealth Index, Empire, Market and Portfolio |

## Comparison report

| Feature or page | OnHercules implementation | GitHub implementation | Difference | Required correction | Status |
|---|---|---|---|---|---|
| Homepage data | Live current valuation and family totals | Old fallback HTML plus live patching | Incorrect fallback values before JavaScript/session updates | Update baseline markup and retain live patching | Completed |
| Homepage company navigation | Source Manage links open market detail pages | Manage links opened Empire drill-in pages | Navigation mismatch | Link all five cards and company records directly to market detail routes | Completed |
| Company and city images | Logos and Greater Masaka City image | Logos and city image existed as assets but public cards/page omitted them | Visual mismatch | Add actual repository assets to public company cards, company records and city page | Completed |
| Family profiles | Nine public profile pages with profiles and live wealth | Nine `.html` profile pages | Route style differs | Preserve working `.html` routes; add static aliases where practical | In progress |
| Companies | Five company records and live valuations | Five company records | Old fallback values in HTML | Synchronize fallback values with authoritative engine | In progress |
| City | Working city page and image | Working city page | Assets/content mostly preserved | Verify asset route and layout | Pending visual verification |
| Wealth Index | Source `/wealth-index` link is 404 | Working `ranking.html` | Source route unavailable; GitHub route differs | Keep working page and add static aliases | Completed |
| Market list | Five live holdings, sortable list | Five holdings and sort controls | Initial rows and family ticker were hardcoded | Derive every live value from shared engine | Completed |
| Market detail | Share price, chart, purchases, dividends, board moves | Chart and trading exist; dividends do not accrue | Missing dividend engine and owner-impact UI | Add accrual, owner impact and period balances | Completed |
| Portfolio | Portfolio display and share positions | Working portfolio page | Needs shared-market-state verification | Preserve and test end-to-end | Completed |
| Ledger | Live ranked family ledger | Empire Ledger tab plus public snapshot | No standalone route previously | Add static `/ledger` route/alias | Completed |
| Shop | Standalone shop with live budget | Empire Shop tab plus catalog | Missing standalone route previously | Add static `/shop` route/alias | Completed |
| Financial state | Single live simulation state | Deltas and market state are partly separate | Cross-page consistency needed | Connect market valuation, company delta, wealth and shop state | Completed |
| Dividends | 3-hour dividend period yield | No balance accrual implementation previously | Broken interaction | Implement 3-hour dividend periods in shared market state | Completed |
| GitHub Pages | Static hosting | Static repository with direct HTML routes | Relative assets/SPA-style route aliases need care | Preserve project-base-relative paths and add static aliases | Completed |

## Testing completed

- JavaScript syntax checks passed for the market engine/detail/list, shared wealth engine and Empire app.
- Five market capitalizations match their shared company valuations.
- Market ticks update the wealth engine.
- Buy and sell transactions update portfolio and cash.
- Three-hour dividend accrual was tested with an elapsed period.
- The existing repository shop catalog was preserved at 57 entries; no catalog entries were removed or replaced.
- Local route checks returned 200 for homepage, market detail, Shop, Ledger, Wealth Index and family profile aliases.
- The local Empire Ledger tab was verified and now ranks the nine members by live net worth.

## Deployment verification

- Safety branch: `migration-audit-20261218`
- Final commit: `84e8a73`
- Remote `main`: pushed to `origin/main`
- GitHub Pages critical routes: 13/13 returned HTTP 200
- Deployment target: https://joeltalemwa2-hash.github.io/fiction/index.html
- Browser verification: GitHub Pages Market detail and Companies pages loaded successfully
