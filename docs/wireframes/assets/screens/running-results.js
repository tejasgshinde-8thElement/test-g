/* test-g wireframe: Running search (S-5), Results (S-5) and Retry a failed city (S-6).
 * Documentation only. Registers 'running-search', 'results' and 'retry' with the WF core.
 * All businesses, addresses and numbers are made up (sample data).
 */
(function () {
  'use strict';

  const WF = window.WF;
  if (!WF) return;

  const ui = WF.ui;
  const esc = WF.esc;
  const icon = WF.icon;
  const pin = WF.pin;
  const D = WF.data;
  const M = D.MESSAGES;

  /* ---------- Sample search used on all three screens ---------- */

  const ASKED = { Mumbai: 60, Pune: 20, Jaipur: 30, Kochi: 20 };
  const CITY_LIST = 'Mumbai, Pune, Jaipur, Kochi';
  const STARTED = 'Today, 10:42';
  const PAGE_SIZE = 20;

  function city(name, status, found) {
    return { name, status, found, asked: ASKED[name] };
  }

  // A pin helper: `show` false gives a no-op (used for the page behind a dialog).
  function pins(show) {
    return (k) => (show && k ? pin(k) : '');
  }

  function stackUl(items) {
    return `<ul class="wf-stack-sm" role="list" style="list-style:none;margin:0;padding:0">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  }

  function fact(label, value) {
    return `<div class="wf-stack-xs wf-min-0"><span class="wf-text-xs wf-text-muted">${esc(label)}</span><span class="wf-text-sm wf-strong wf-break">${esc(value)}</span></div>`;
  }

  function facts() {
    return `<div class="wf-grid-3">${fact('Cities', CITY_LIST)}${fact('Category and keyword', 'Restaurants · thali')}${fact('Started', STARTED)}</div>`;
  }

  // Every screen here is a section of the one Search page (/search), so the page title is "Search".
  function pageHead(section) {
    return `<div class="wf-row wf-row-between"><div class="wf-stack-xs wf-min-0"><h1 class="wf-page-title wf-break">Search</h1><p class="wf-text-sm wf-text-muted">Section: ${esc(section)} · Restaurants: thali</p></div>${ui.sampleDataTag()}</div>`;
  }

  // summary({status, marker, actions, alert, p, pStatus, pMarker})
  function summary(o) {
    const p = o.p;
    return ui.card(`<div class="wf-stack">
      <div class="wf-row wf-row-between">
        <div class="wf-row">${ui.statusBadge(o.status)}${p(o.pStatus)}${o.marker ? ui.failedCityMarker() + p(o.pMarker) : ''}</div>
        <div class="wf-row">${o.actions || ''}</div>
      </div>
      ${o.alert || ''}
      ${facts()}
    </div>`);
  }

  // cityRow(c, {actions, pBadge, pLine, p, note})
  function cityRow(c, o) {
    const x = o || {};
    const p = x.p || (() => '');
    return ui.card(`<div class="wf-stack-sm">
      <div class="wf-row wf-row-between"><h3 class="wf-h3">${esc(c.name)}</h3><span class="wf-row">${ui.statusBadge(c.status)}${p(x.pBadge)}</span></div>
      ${ui.progress({ value: c.found, max: c.asked, label: `${c.name}: ${c.found} of ${c.asked} found` })}
      <div class="wf-row wf-row-between"><p class="wf-text-sm wf-tabular">Found ${c.found} of ${c.asked} asked${p(x.pLine)}</p><div class="wf-row">${x.actions || ''}</div></div>
      ${x.note || ''}
    </div>`);
  }

  // Opens the results with this city selected (remembered for the next render of results/by-city).
  let pendingCity = null;
  document.addEventListener('click', (event) => {
    const t = event.target instanceof Element ? event.target.closest('[data-view-city]') : null;
    pendingCity = t ? t.getAttribute('data-view-city') : null;
  }, true);

  function viewResults(c) {
    return c.found > 0 ? ui.button('View results', { variant: 'ghost', small: true, link: true, go: 'results/by-city', attrs: `data-view-city="${esc(c.name)}"` }) : '';
  }

  function retryButton(go, opts) {
    return ui.button('Retry', Object.assign({ variant: 'outline', small: true, icon: 'rotate-ccw', go }, opts || {}));
  }

  function liveNote(p, k) {
    return `<p class="wf-live-note">${icon('loader-circle', { size: 16, className: 'wf-spin' })}<span>Searching in the background. You can leave this page.${p(k)}</span></p>`;
  }

  function frame(content) {
    return WF.shell(content, { active: 'search' });
  }

  /* ---------- Dialogs ---------- */

  function stopDialog(state, p, open) {
    return ui.confirmDialog({
      id: 'stop-dialog',
      title: 'Stop this search?',
      body: `<p>A stopped search cannot be continued.${p(1)}</p><p>Businesses already found are kept.${p(2)}</p>`,
      confirmLabel: 'Stop search',
      cancelLabel: 'Keep searching',
      confirmGo: 'running-search/stopped',
      state,
      errorText: M.generic,
      open: Boolean(open),
    });
  }

  function stopRetryDialog(p, open) {
    return ui.confirmDialog({
      id: 'stop-retry-dialog',
      title: 'Stop this retry?',
      body: `<p>This city can be retried again.${p(1)}</p><p>Businesses already found are kept.${p(2)}</p>`,
      confirmLabel: 'Stop retry',
      cancelLabel: 'Keep retrying',
      confirmGo: 'retry/retry-button',
      open: Boolean(open),
    });
  }

  /* =========================================================
   * Running search (S-5)
   * ========================================================= */

  const STOP_BTN = (pinHtml) => `${ui.button('Stop', { variant: 'destructive', icon: 'square', attrs: 'data-wf-dialog="stop-dialog"' })}${pinHtml}`;

  function runningPage(opts) {
    const o = opts || {};
    const p = pins(o.pins !== false);
    const c = [city('Mumbai', 'done', 60), city('Pune', 'searching', 8), city('Jaipur', 'waiting', 0), city('Kochi', 'waiting', 0)];
    const rows = [
      cityRow(c[0], { p, actions: viewResults(c[0]) }),
      cityRow(c[1], { p, pBadge: 4, pLine: 5 }),
      cityRow(c[2], { p }),
      cityRow(c[3], { p }),
    ];
    return `<div class="wf-stack-lg">
      ${pageHead('Progress')}
      ${summary({ status: 'running', p, pStatus: 1, actions: STOP_BTN(p(2)) })}
      <section class="wf-stack-sm" aria-labelledby="rs-cities"><h2 class="wf-h2" id="rs-cities">Cities${p(3)}</h2>${stackUl(rows)}</section>
      ${liveNote(p, 6)}
      ${o.dialog || stopDialog('idle', pins(false), false)}
    </div>`;
  }

  function finishedPage() {
    const p = pins(true);
    const c = [city('Mumbai', 'done', 60), city('Pune', 'done', 20), city('Jaipur', 'fewer than asked', 24), city('Kochi', 'done', 20)];
    const rows = [
      cityRow(c[0], { p, actions: viewResults(c[0]), pBadge: 3 }),
      cityRow(c[1], { p, actions: viewResults(c[1]) }),
      cityRow(c[2], { p, actions: viewResults(c[2]), pBadge: 4, pLine: 5 }),
      cityRow(c[3], { p, actions: viewResults(c[3]) }),
    ];
    const open = ui.button('View results', { link: true, go: 'results/by-city', icon: 'list-checks' });
    return `<div class="wf-stack-lg">
      ${pageHead('Progress')}
      ${summary({ status: 'finished', p, pStatus: 1, actions: open + p(2) })}
      <section class="wf-stack-sm" aria-labelledby="rs-cities"><h2 class="wf-h2" id="rs-cities">Cities</h2>${stackUl(rows)}</section>
    </div>`;
  }

  // Search ended before every city was searched: stopped or ended early.
  // The city being searched shows failed, waiting cities show not searched, found businesses stay.
  function haltedPage(status, reason, retryGo) {
    const p = pins(true);
    const c = [city('Mumbai', 'done', 60), city('Pune', 'done', 20), city('Jaipur', 'failed', 14), city('Kochi', 'not searched', 0)];
    if (status === 'stopped') {
      c[1] = city('Pune', 'failed', 8);
      c[2] = city('Jaipur', 'not searched', 0);
    }
    const stopped = status === 'stopped';
    const alert = stopped
      ? ui.alert('info', `<strong>This search was stopped.</strong> Businesses already found are kept.${p(2)}`)
      : ui.alert('warning', `<strong>Ended early: ${esc(reason)}.</strong> Businesses already found are kept.${p(2)}`);
    const failedAt = stopped ? 1 : 2;
    let notSearchedPinned = false;
    const rows = c.map((item, i) => {
      if (i === failedAt) return cityRow(item, { p, actions: viewResults(item) + retryButton(retryGo) + p(5), pBadge: 3, pLine: 4 });
      if (item.status === 'not searched') {
        const first = !notSearchedPinned;
        notSearchedPinned = true;
        return cityRow(item, { p, pBadge: first ? 6 : undefined });
      }
      return cityRow(item, { p, actions: viewResults(item) });
    });
    return `<div class="wf-stack-lg">
      ${pageHead('Progress')}
      ${summary({ status: stopped ? 'stopped' : 'ended early', marker: true, p, pStatus: 1, pMarker: 7, alert })}
      <section class="wf-stack-sm" aria-labelledby="rs-cities"><h2 class="wf-h2" id="rs-cities">Cities</h2>${stackUl(rows)}</section>
    </div>`;
  }

  function failedMarkerPage() {
    const p = pins(true);
    const c = [city('Mumbai', 'done', 60), city('Pune', 'done', 20), city('Jaipur', 'failed', 12), city('Kochi', 'done', 20)];
    const rows = c.map((item) => (item.status === 'failed'
      ? cityRow(item, { p, actions: viewResults(item) + retryButton('retry/retry-running') + p(4), pBadge: 3 })
      : cityRow(item, { actions: viewResults(item) })));
    return `<div class="wf-stack-lg">
      ${pageHead('Progress')}
      ${summary({ status: 'finished', marker: true, p, pStatus: 1, pMarker: 2 })}
      <section class="wf-stack-sm" aria-labelledby="rs-cities"><h2 class="wf-h2" id="rs-cities">Cities</h2>${stackUl(rows)}</section>
    </div>`;
  }

  function statusReference() {
    const p = pins(true);
    const cityRows = [
      ['waiting', 'The city is queued and has not started.', 'Found 0 of 30 asked'],
      ['searching', 'The city is being searched right now.', 'Found 8 of 20 asked'],
      ['done', 'All the businesses asked for were found.', 'Found 60 of 60 asked'],
      ['fewer than asked', 'Fewer businesses exist than were asked for.', 'Found 24 of 30 asked'],
      ['failed', 'The city could not be finished. A Retry button shows.', 'Found 14 of 30 asked'],
      ['not searched', 'The search ended before this city started.', 'Found 0 of 20 asked'],
    ].map((r) => [ui.statusBadge(r[0]), esc(r[1]), esc(r[2])]);
    const searchRows = [
      ['running', 'The search is going on in the background.'],
      ['finished', 'Every city was searched.'],
      ['stopped', 'The user pressed Stop and confirmed.'],
      ['ended early', 'One short reason shows: 100 requests used, daily limit reached, or interrupted by a restart.'],
    ].map((r) => [ui.statusBadge(r[0]), esc(r[1])]);
    return `<div class="wf-stack-lg">
      ${pageHead('Statuses (reference)')}
      ${ui.alert('info', `This page is a reference. These statuses never all show together on one real search.${p(4)}`)}
      <section class="wf-stack-sm" aria-labelledby="rs-search-st"><h2 class="wf-h2" id="rs-search-st">Search statuses${p(1)}</h2>
        ${ui.table({ label: 'Search statuses', head: ['Status', 'When it shows'], rows: searchRows })}</section>
      <section class="wf-stack-sm" aria-labelledby="rs-city-st"><h2 class="wf-h2" id="rs-city-st">City statuses${p(2)}</h2>
        ${ui.table({ label: 'City statuses', head: ['Status', 'When it shows', 'Example'], rows: cityRows })}</section>
      <p class="wf-text-sm">The failed-city marker ${ui.failedCityMarker()} shows next to the search status whenever at least one city failed.${p(3)}</p>
    </div>`;
  }

  const RUNNING_NOTES = {
    running: [
      'Search status. Only four exist: running, finished, stopped and ended early. This search is running.',
      'Stop opens a confirm dialog first. Each user can have one full search running at a time.',
      'One row for each chosen city, in the order the user chose them.',
      'City status. Only six exist: waiting, searching, done, fewer than asked, failed and not searched. Each has an icon and a word, so colour is never the only signal.',
      'The progress bar and "Found X of Y asked" show how many businesses are found for the city so far.',
      'The page updates by itself while the search runs in the background. Proposed wording for this line.',
    ],
    finished: [
      'Search status: finished. Every city was searched.',
      'View results opens the results city by city. Proposed wording for the button.',
      'A city with all the businesses asked for shows done.',
      'Fewer than asked: fewer businesses exist than were asked for. This is not a failure and has no Retry.',
      'The line shows the found and asked numbers, here 24 and 30.',
    ],
    stopped: [
      'Search status: stopped. A stopped search cannot be continued.',
      'Found businesses stay. Proposed wording for the line.',
      'The city that was being searched when Stop was confirmed now shows failed.',
      'Its line keeps the found and asked numbers; what was found stays.',
      'Retry is shown only on a failed city. It shows the retry section (S-6).',
      'Cities that were still waiting now show not searched.',
      'Failed-city marker: shown next to the status because a city failed.',
    ],
    'ended-100': [
      'Search status: ended early. One short reason is shown: 100 requests used (the limit for one search).',
      'Businesses already found are kept. Proposed wording for the line.',
      'The city being searched when the search ended shows failed, like after a Stop.',
      'Its line keeps the found and asked numbers.',
      'Retry is shown only on a failed city.',
      'Cities that had not started show not searched.',
      'Failed-city marker, because a city failed.',
    ],
    'ended-daily': [
      'Search status: ended early. One short reason is shown: daily limit reached (500 requests per user per day, reset at midnight India time).',
      'Businesses already found are kept. Proposed wording for the line.',
      'The city being searched when the limit was reached shows failed, like after a Stop.',
      'Its line keeps the found and asked numbers.',
      'Retry shows the retry section, which explains that no daily requests are left (S-6).',
      'Cities that had not started show not searched.',
      'Failed-city marker, because a city failed.',
    ],
    'ended-restart': [
      'Search status: ended early. One short reason is shown: interrupted by a restart.',
      'Businesses already found are kept. Proposed wording for the line.',
      'The city being searched when the restart happened shows failed, like after a Stop.',
      'Its line keeps the found and asked numbers.',
      'Retry is shown only on a failed city.',
      'Cities that had not started show not searched.',
      'Failed-city marker, because a city failed.',
    ],
    'city-statuses': [
      'The four search statuses and when each one shows. No other search status exists.',
      'The six city statuses and when each one shows. No other city status exists.',
      'The failed-city marker is separate from the statuses. Proposed wording for the marker: "Failed city".',
      'This page is a wireframe reference only, not a screen of the app.',
    ],
    'failed-marker': [
      'Search status: finished. The search can be finished and still have a failed city.',
      'Failed-city marker next to the status. Proposed wording for the marker: "Failed city". It also shows in Earlier searches (S-8).',
      'Only the failed city has the failed status.',
      'Retry is shown only on a failed city. It shows the retry section (S-6).',
    ],
    'stop-dialog': [
      'Dialog text: a stopped search cannot be continued. Proposed wording for the title and the buttons.',
      'Found businesses are kept. Keep searching (or Escape) closes the dialog and puts focus back on the Stop button; the search keeps running. Stop search confirms and moves to the stopped state.',
    ],
    'stop-loading': [
      'Dialog text: a stopped search cannot be continued.',
      'While stopping, the confirm button shows a spinner and both buttons are off. Escape and a click outside do nothing, so the dialog cannot be left half way.',
    ],
    'stop-failed': [
      'Dialog text: a stopped search cannot be continued.',
      'If stopping fails the dialog stays open with "Something went wrong. Please try again." and both buttons work again. The search is still running because it was not stopped.',
    ],
  };

  WF.registerScreen({
    id: 'running-search',
    render(stateId) {
      let page;
      if (stateId === 'stop-dialog') page = runningPage({ pins: false, dialog: stopDialog('idle', pins(true), true) });
      else if (stateId === 'stop-loading') page = runningPage({ pins: false, dialog: stopDialog('loading', pins(true), true) });
      else if (stateId === 'stop-failed') page = runningPage({ pins: false, dialog: stopDialog('failed', pins(true), true) });
      else if (stateId === 'finished') page = finishedPage();
      else if (stateId === 'stopped') page = haltedPage('stopped', '', 'retry/retry-running');
      else if (stateId === 'ended-100') page = haltedPage('ended', '100 requests used', 'retry/retry-running');
      else if (stateId === 'ended-daily') page = haltedPage('ended', 'daily limit reached', 'retry/no-daily-left');
      else if (stateId === 'ended-restart') page = haltedPage('ended', 'interrupted by a restart', 'retry/retry-running');
      else if (stateId === 'city-statuses') page = statusReference();
      else if (stateId === 'failed-marker') page = failedMarkerPage();
      else page = runningPage();
      return frame(page);
    },
    notes(stateId) {
      return RUNNING_NOTES[stateId] || RUNNING_NOTES.running;
    },
  });

  /* =========================================================
   * Results (S-5)
   * ========================================================= */

  // Results of a finished search with one failed city.
  const RESULT_CITIES = [
    city('Mumbai', 'fewer than asked', 40),
    city('Pune', 'done', 20),
    city('Jaipur', 'failed', 12),
    city('Kochi', 'fewer than asked', 0),
  ];

  function findCity(name) {
    return RESULT_CITIES.find((c) => c.name === name) || RESULT_CITIES[0];
  }

  function pagesFor(c) {
    return Math.max(1, Math.ceil(c.found / PAGE_SIZE));
  }

  function rowsOnPage(c, page) {
    return Math.max(0, Math.min(PAGE_SIZE, c.found - (page - 1) * PAGE_SIZE));
  }

  function resultsSummary(p, status) {
    const marker = RESULT_CITIES.some((c) => c.status === 'failed');
    return ui.card(`<div class="wf-stack">
      <div class="wf-row"><span class="wf-row">${ui.statusBadge(status || 'finished')}${p(1)}</span>${marker ? `<span class="wf-row">${ui.failedCityMarker()}</span>` : ''}</div>
      ${facts()}
    </div>`);
  }

  // City tabs. `live` tabs swap the table in place; the others open the normal results state.
  function cityTabs(active, live, p) {
    const buttons = RESULT_CITIES.map((c) => {
      const label = `${c.name} (${c.found})`;
      const isActive = c.name === active;
      const attrs = `aria-pressed="${isActive}"${live ? ` data-res-city="${esc(c.name)}"` : ''}`;
      return ui.button(label, { variant: isActive ? 'default' : 'outline', small: true, attrs, go: live ? undefined : 'results/by-city' });
    }).join('');
    return `<div class="wf-stack-xs"><span class="wf-text-sm wf-strong" id="res-tabs-label">City${p(2)}</span><div class="wf-row" role="group" aria-labelledby="res-tabs-label">${buttons}</div></div>`;
  }

  function cityHeading(c, p) {
    return `<div class="wf-row wf-row-between"><h2 class="wf-h2 wf-break">${esc(c.name)}</h2><span class="wf-row">${ui.statusBadge(c.status)}${p(3)}</span></div>
      <p class="wf-text-sm wf-tabular">Found ${c.found} of ${c.asked} asked</p>`;
  }

  function failedAlert(c, p) {
    return ui.alert('destructive', `<div class="wf-row wf-row-between"><span>This city failed. The ${c.found} businesses found so far are kept.</span>${retryButton('retry/retry-running')}${p(8)}</div>`);
  }

  function pager(c, page, p) {
    const pages = pagesFor(c);
    const from = c.found === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
    const to = (page - 1) * PAGE_SIZE + rowsOnPage(c, page);
    return `<div>${ui.pager({
      page,
      pages,
      summary: `Showing ${from}–${to} of ${c.found}`,
      prevGo: page > 1 ? 'results/by-city' : undefined,
      nextGo: page < pages && c.name === 'Mumbai' ? 'results/page-2' : undefined,
      label: 'Results pages',
    })}${p(5)}</div>`;
  }

  // The tick boxes, the count and the Collect button belong to the results section itself.
  function collectBar(p) {
    return `<span class="wf-row"><span class="wf-text-sm wf-tabular" role="status" aria-live="polite" data-res-count>0 of ${D.LIMIT_PER_SEARCH} selected</span>${ui.button('Collect website details', { variant: 'outline', icon: 'globe', go: 'website-details/running', disabled: true, attrs: 'data-res-collect' })}${p(7)}</span>`;
  }

  // The table with its pager and credit for one page of one city.
  // ov = {rows, websiteColumn} replaces the rows and the Website details column.
  function cityPanel(c, page, p, ov) {
    if (c.found === 0) {
      return `${cityHeading(c, p)}${ui.emptyState({
        title: 'No businesses found',
        description: M.noBusinesses,
        action: ui.button('Start a new search', { variant: 'outline', link: true, go: 'new-search/empty' }),
        headingLevel: 3,
      })}`;
    }
    const rows = (ov && ov.rows) || D.businesses(c.name, rowsOnPage(c, page), page);
    return `${cityHeading(c, p)}
      ${c.status === 'failed' ? failedAlert(c, p) : ''}
      <div class="wf-row wf-row-between"><span class="wf-text-sm wf-text-muted">Names and addresses are loaded from Google when shown.${p(4)}</span>${collectBar(p)}</div>
      ${ui.resultsTable({ city: c.name, page, rows, selectable: true, websiteColumn: (ov && ov.websiteColumn) || true })}
      ${pager(c, page, p)}
      <div>${ui.googleCredit()}${p(6)}</div>`;
  }

  function zone(name, page, live, p, ov) {
    const c = findCity(name);
    return `${cityTabs(name, live, p)}<div class="wf-stack-sm" id="res-panel">${cityPanel(c, page, p, name === 'Mumbai' && page === 1 ? ov : undefined)}</div>`;
  }

  function resultsPage(body) {
    const p = pins(true);
    return `<div class="wf-stack-lg">
      ${pageHead('Results')}
      ${resultsSummary(p)}
      ${body(p)}
    </div>`;
  }

  function loadingPanel(p) {
    const lines = [1, 2, 3, 4, 5, 6].map(() => ui.skeleton('wf-h-9 wf-w-full')).join('');
    return `${cityTabs('Mumbai', false, p)}<div class="wf-stack-sm">${cityHeading(findCity('Mumbai'), p)}${ui.loadingRegion('Loading results…', `<div class="wf-stack-sm">${lines}</div>`)}</div>
      <p class="wf-text-sm wf-text-muted">Loading the names and addresses.${p(4)}</p>`;
  }

  function dailyUsedPanel(p) {
    const rows = RESULT_CITIES.map((c) => [`<span class="wf-biz-name">${esc(c.name)}</span>`, ui.statusBadge(c.status), String(c.found), String(c.asked)]);
    return `${ui.alert('info', `<strong>${esc(M.namesTomorrow)}</strong> Today's Google requests are used up, so only the counts show.${p(2)}`)}
      <div class="wf-stack-sm"><h2 class="wf-h2">Counts for each city${p(3)}</h2>
      ${ui.table({ label: 'Counts for each city', head: ['City', 'Status', 'Found', 'Asked'], rows })}</div>`;
  }

  function googleProblemPanel(p) {
    const c = findCity('Mumbai');
    return `${cityTabs('Mumbai', false, p)}<div class="wf-stack-sm">${cityHeading(c, p)}
      ${ui.alert('warning', `<div class="wf-row wf-row-between"><span>Google Maps has a temporary problem. Please try again in a moment.${p(4)}</span>${ui.button('Try again', { variant: 'outline', small: true, icon: 'rotate-ccw', go: 'results/by-city' })}${p(5)}</div>`)}</div>`;
  }

  function unavailablePanel(p) {
    const c = findCity('Mumbai');
    const rows = D.businesses(c.name, 20, 1).map((r, i) => (i === 2 || i === 9 ? { name: 'Unknown business', address: '', unavailable: true } : r));
    return `${cityTabs('Mumbai', false, p)}<div class="wf-stack-sm">${cityPanel(c, 1, p, { rows })}</div>`;
  }

  const RESULT_NOTES = {
    'by-city': [
      'Search summary: the search status and, when a city failed, the failed-city marker.',
      'One city at a time. Each button shows the city and how many businesses were found. Choosing one swaps the table below.',
      'The city status and the found and asked numbers, here 40 of 60 asked.',
      'Names and addresses come from Google live when shown, so they are never stored.',
      'Previous and Next move between pages of 20 businesses. The line shows which businesses are on the page.',
      'The plain text credit "Google Maps". It shows wherever Google names and addresses show. There are no ratings, photos or website links.',
      'Tick businesses (or the box in the header for the 20 on this page); the count shows against the limit of 100 and Collect website details turns on. Website details are in their own column and come from the business\'s own website, not from Google (S-7). Proposed wording for the count line.',
      'Shown only when a failed city is chosen: choose Jaipur. Retry shows only on a failed city and shows the retry section (S-6).',
    ],
    'page-2': [
      'Search summary: the search status and, when a city failed, the failed-city marker.',
      'One city at a time. Each button shows the city and how many businesses were found.',
      'The city status and the found and asked numbers, here 40 of 60 asked.',
      'Names and addresses come from Google live when shown, so they are never stored.',
      'Page 2 of 2 shows the next 20 businesses. Next is off because this is the last page. Previous goes back to page 1.',
      'The plain text credit "Google Maps" shows on every page.',
      'Tick businesses (or the box in the header for the 20 on this page); the count shows against the limit of 100 and Collect website details turns on. Website details are in their own column and come from the business\'s own website, not from Google (S-7). Proposed wording for the count line.',
      'Shown only when a failed city is chosen: choose Jaipur. Retry shows only on a failed city (S-6).',
    ],
    'whole-page': [
      'New search section: the form with Check sample, then the sample of about 10 made-up names and addresses with the "Google Maps" credit.',
      'Estimate section: a number for each city and "about X of 100 requests", with Start. Start shows the progress below on the same page.',
      'Progress section: the search status, the failed-city marker and one row for each city, with Stop while running and Retry only on a failed city. View results selects that city in the results below.',
      'Results section: the city selector, the table of 20 per page with Previous/Next, the "Google Maps" credit, the tick boxes, the count and Collect website details, and the Website details column. All of it is on this one page, so results are loaded once and Google requests are not spent twice.',
    ],
    loading: [
      'Search summary: the search status and the failed-city marker.',
      'The city buttons stay in place while the table loads.',
      'The city status and the found and asked numbers show straight away, because they are saved.',
      'Grey shapes stand in for the rows while names and addresses are fetched. Screen readers hear "Loading results…" once. Proposed wording for the line.',
    ],
    empty: [
      'Search summary: the search status and the failed-city marker.',
      'Kochi has no businesses, so its button shows 0.',
      'City status: fewer than asked, with found 0 of 20 asked.',
    ],
    'daily-used': [
      'Search summary: the search status and the failed-city marker.',
      '"Names can be viewed tomorrow." Today\'s 500 Google requests are used up, and viewing results counts as a request. Proposed wording for the second sentence.',
      'Only counts show: the city, its status, how many were found and how many were asked. No names or addresses, so there is no Google credit.',
    ],
    'google-problem': [
      'Search summary: the search status and the failed-city marker.',
      'The city buttons still work.',
      'The city status and counts still show, because they are saved.',
      'A temporary Google problem. Names and addresses cannot be loaded right now. Proposed wording for the message.',
      'Try again loads the table again. Proposed wording for the button.',
    ],
    'no-longer-available': [
      'Search summary: the search status and the failed-city marker.',
      'One city at a time.',
      'The city status and the found and asked numbers.',
      'Names and addresses come from Google live. A business that Google no longer knows shows "no longer available" in place of its address (rows 3 and 10); the rest of the table is unaffected.',
      'Previous and Next still work.',
      'The credit "Google Maps" stays.',
      'Tick boxes, the count and Collect website details still work for the other businesses. Proposed wording for the count line.',
    ],
  };

  WF.registerScreen({
    id: 'results',
    render(stateId) {
      let page;
      if (stateId === 'whole-page') page = wholePage();
      else if (stateId === 'page-2') page = resultsPage((p) => `<div class="wf-stack" id="res-zone">${zone('Mumbai', 2, true, p)}</div>`);
      else if (stateId === 'loading') page = resultsPage((p) => `<div class="wf-stack">${loadingPanel(p)}</div>`);
      else if (stateId === 'empty') page = resultsPage((p) => `<div class="wf-stack">${cityTabs('Kochi', false, p)}<div class="wf-stack-sm">${cityPanel(findCity('Kochi'), 1, p)}</div></div>`);
      else if (stateId === 'daily-used') page = resultsPage((p) => `<div class="wf-stack">${dailyUsedPanel(p)}</div>`);
      else if (stateId === 'google-problem') page = resultsPage((p) => `<div class="wf-stack">${googleProblemPanel(p)}</div>`);
      else if (stateId === 'no-longer-available') page = resultsPage((p) => `<div class="wf-stack">${unavailablePanel(p)}</div>`);
      else {
        const chosen = pendingCity || 'Mumbai';
        pendingCity = null;
        page = resultsPage((p) => `<div class="wf-stack" id="res-zone">${zone(chosen, 1, true, p)}</div>`);
      }
      return frame(page);
    },
    notes(stateId) {
      return RESULT_NOTES[stateId] || RESULT_NOTES['by-city'];
    },
    afterRender(rootEl, stateId) {
      if (stateId === 'whole-page') WF.sections.estimateAfter(rootEl);
      bindResults(rootEl, undefined, stateId !== 'whole-page');
    },
  });

  // Ticking rows updates the count and turns Collect website details on.
  function bindCollect(scope) {
    const button = scope.querySelector('[data-res-collect]');
    const out = scope.querySelector('[data-res-count]');
    if (!button || !out) return;
    WF.bindSelection(scope, {
      onChange(count) {
        out.textContent = `${count} of ${D.LIMIT_PER_SEARCH} selected`;
        if (count > 0) button.removeAttribute('disabled');
        else button.setAttribute('disabled', '');
      },
    });
  }

  // City buttons (and View results) swap the table in place, on the same page.
  function bindResults(rootEl, ov, pinned) {
    const area = rootEl.querySelector('#res-zone');
    if (!area) {
      bindCollect(rootEl);
      return;
    }
    const p = pins(pinned !== false);
    const listener = rootEl;
    bindCollect(area);
    listener.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('[data-res-city]') : null;
      if (!target) return;
      const name = target.getAttribute('data-res-city');
      area.innerHTML = zone(name, 1, true, p, ov);
      bindCollect(area);
      const next = area.querySelector(`[data-res-city="${name}"]`);
      if (next) next.focus();
    });
  }

  WF.sections.bindResults = bindResults;

  // The progress section: the search status, the failed-city marker and a row for each city.
  WF.sections.progress = function () {
    const p = pins(false);
    const rows = RESULT_CITIES.map((c) => {
      let actions = '';
      if (c.found > 0) actions += ui.button('View results', { variant: 'ghost', small: true, attrs: `data-res-city="${esc(c.name)}"` });
      if (c.status === 'failed') actions += retryButton('retry/retry-running');
      return cityRow(c, { actions });
    });
    return `${summary({ status: 'finished', marker: true, p })}<section class="wf-stack-sm" aria-labelledby="rs-cities"><h2 class="wf-h2" id="rs-cities">Cities</h2>${stackUl(rows)}</section>`;
  };

  // The results section: the same city selector and table as on the Search page.
  WF.sections.results = function (ov) {
    return `<div class="wf-stack" id="res-zone">${zone('Mumbai', 1, true, pins(false), ov)}</div>`;
  };

  // The Whole page state: every section of the Search page, in order. Markers are numbered by hand.
  function wholePage() {
    const stripPins = (html) => html.replace(/<span class="wf-pin"[^>]*>\d+<\/span>/g, '');
    const label = (text, n) => `<div class="wf-row"><h2 class="wf-h2">${esc(text)}</h2>${pin(n)}</div>`;
    return frame(`<div class="wf-stack-lg" id="res-whole">
      ${pageHead('Whole page')}
      <section class="wf-stack-lg" aria-label="New search">${label('New search', 1)}${stripPins(WF.sections.newSearch())}</section>
      <section class="wf-stack-lg" aria-label="Estimate">${stripPins(WF.sections.estimate()).replace('</h2>', `${pin(2)}</h2>`)}</section>
      <section class="wf-stack-lg" aria-label="Progress">${label('Progress', 3)}${WF.sections.progress()}</section>
      <section class="wf-stack-lg" aria-label="Results">${label('Results', 4)}${WF.sections.results()}</section>
    </div>`);
  }

  /* =========================================================
   * Retry a failed city (S-6)
   * ========================================================= */

  function retryCities(mode, p) {
    const mumbai = city('Mumbai', 'done', 60);
    const pune = city('Pune', 'done', 20);
    const kochi = city('Kochi', 'done', 20);
    let jaipur;
    let actions = '';
    let note = '';
    let badge = 3;
    if (mode === 'running') {
      jaipur = city('Jaipur', 'searching', 15);
      actions = ui.button('Stop retry', { variant: 'destructive', small: true, icon: 'square', attrs: 'data-wf-dialog="stop-retry-dialog"' }) + p(5);
      note = `<p class="wf-text-sm wf-text-muted">Searching only what is missing. The 12 businesses already found are kept.${p(6)}</p>`;
    } else if (mode === 'failed-again') {
      jaipur = city('Jaipur', 'failed', 15);
      actions = retryButton('retry/retry-running') + p(5);
      note = ui.alert('destructive', `${esc(M.generic)}${p(6)}`);
    } else if (mode === 'no-daily') {
      jaipur = city('Jaipur', 'failed', 12);
      actions = retryButton('retry/retry-running', { disabled: true }) + p(5);
      note = ui.alert('warning', `${esc(M.dailyLimit)}${p(6)}`);
    } else {
      jaipur = city('Jaipur', 'failed', 12);
      actions = retryButton('retry/retry-running') + p(5);
      note = `<p class="wf-text-sm wf-text-muted">Retry looks only for what is missing. The 12 businesses found are kept.${p(6)}</p>`;
    }
    const rows = [
      cityRow(mumbai, { actions: viewResults(mumbai) }),
      cityRow(pune, { actions: viewResults(pune) }),
      cityRow(jaipur, { p, pBadge: badge, pLine: 4, actions, note }),
      cityRow(kochi, { actions: viewResults(kochi) }),
    ];
    return stackUl(rows);
  }

  function retryPage(mode, dialogHtml, showPins) {
    const p = pins(showPins !== false);
    const running = mode === 'running';
    const status = running ? 'running' : 'finished';
    const live = running ? liveNote(p, 7) : '';
    const sum = summary({
      status,
      marker: !running,
      p,
      pStatus: 1,
      pMarker: 2,
      alert: running ? ui.alert('info', `A retry counts as that search. A new search cannot start until it ends.${p(2)}`) : '',
    });
    return `<div class="wf-stack-lg">
      ${pageHead('Progress')}
      ${sum}
      <section class="wf-stack-sm" aria-labelledby="rt-cities"><h2 class="wf-h2" id="rt-cities">Cities</h2>${retryCities(mode, p)}</section>
      ${live}
      ${dialogHtml || ''}
    </div>`;
  }

  const RETRY_NOTES = {
    'retry-button': [
      'Search status: finished. The search is over but one city failed.',
      'Failed-city marker next to the status. Proposed wording for the marker: "Failed city".',
      'Only the failed city has the failed status.',
      'The line shows what was found before the failure: 12 of 30 asked.',
      'Retry shows only on a failed city. A city that is done, fewer than asked or not searched has no Retry. Proposed wording for the button.',
      'Retry searches only what is missing and keeps what was found. A retry counts as that search, so it counts against the 100 requests and the 500 for the day. Proposed wording for the line.',
    ],
    'retry-running': [
      'Search status: running. A retry counts as that search.',
      '"A search is already running." blocks a new search until the retry ends. Proposed wording for this line.',
      'The city status changes from failed to searching.',
      'Progress continues from the 12 already found, now 15 of 30 asked. What was found is kept.',
      'Stop retry opens a confirm dialog first. Proposed wording for the button.',
      'Only what is missing is searched. Proposed wording for the line.',
      'The page updates by itself while the retry runs. Proposed wording for the line.',
    ],
    'stop-retry-dialog': [
      'Dialog text: this city can be retried again. Proposed wording for the title and the buttons.',
      'Found businesses are kept. Keep retrying (or Escape) closes the dialog and puts focus back on Stop retry. Stop retry ends the retry and the city shows failed again with its Retry button.',
    ],
    'retry-failed': [
      'Search status: finished.',
      'Failed-city marker: the city failed again.',
      'The city is back to failed. It can be retried again.',
      'It now shows 15 of 30 asked: what the retry found is kept.',
      'Retry is available again.',
      'The message "Something went wrong. Please try again."',
    ],
    'no-daily-left': [
      'Search status: finished.',
      'Failed-city marker next to the status.',
      'The city is failed.',
      'The line shows 12 of 30 asked.',
      'Retry is off, because no daily requests are left. It comes back after midnight India time.',
      'The message "You\'ve reached today\'s limit for searches. Please try again tomorrow."',
    ],
  };

  WF.registerScreen({
    id: 'retry',
    render(stateId) {
      let page;
      if (stateId === 'retry-running') page = retryPage('running', stopRetryDialog(pins(false), false));
      else if (stateId === 'stop-retry-dialog') page = retryPage('running', stopRetryDialog(pins(true), true), false);
      else if (stateId === 'retry-failed') page = retryPage('failed-again');
      else if (stateId === 'no-daily-left') page = retryPage('no-daily');
      else page = retryPage('retry-button');
      return frame(page);
    },
    notes(stateId) {
      return RETRY_NOTES[stateId] || RETRY_NOTES['retry-button'];
    },
  });
})();
