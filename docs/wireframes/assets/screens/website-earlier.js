/* test-g wireframe: Collect website details (S-7) and Earlier searches (S-8).
 * Documentation only: the app never serves or imports this file.
 *
 * Registers 'website-details' and 'earlier-searches'. All businesses, addresses, emails and
 * phone numbers are made up. No website link is ever drawn: social links are plain text.
 */
(function () {
  'use strict';

  const WF = window.WF;
  const ui = WF.ui;
  const esc = WF.esc;
  const icon = WF.icon;
  const M = WF.data.MESSAGES;
  const LIMIT = WF.data.LIMIT_PER_SEARCH; // 100 businesses per website collection

  /* ---------- Shared helpers ---------- */

  // pinner(notes): notes is [[key, text], ...]. p(key) draws the matching numbered marker.
  function pinner(notes) {
    const keys = notes.map((n) => n[0]);
    return (key) => {
      const at = keys.indexOf(key);
      return at < 0 ? '' : ` ${WF.pin(at + 1)}`;
    };
  }

  function noteTexts(notes) {
    return notes.map((n) => n[1]);
  }

  function slugOf(name) {
    return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  // Details for a business whose website was read. Every value is made up.
  function foundDetails(name, index, date) {
    const contact = WF.data.contactFor(name, index);
    return {
      kind: 'found',
      email: contact.email,
      phone: contact.phone,
      social: [
        { network: 'Instagram', handle: `@${slugOf(name)}.sample` },
        { network: 'Facebook', handle: `${name} (sample)` },
      ],
      description: 'Sample description: a made-up local business with a short line about what it offers.',
      pageKind: 'Contact',
      date,
    };
  }

  // A short website status for a table cell (the full block is ui.websiteDetails).
  function compact(kind, name, index) {
    const small = (text) => `<div class="wf-text-xs wf-text-muted wf-break">${esc(text)}</div>`;
    if (kind === 'found') {
      return `<div class="wf-stack-xs">${ui.badge('success', 'Details found')}${small(WF.data.contactFor(name, index).email)}</div>`;
    }
    if (kind === 'no-website') return `<div class="wf-stack-xs">${ui.badge('neutral', 'No website')}</div>`;
    if (kind === 'could-not-read') {
      return `<div class="wf-stack-xs">${ui.badge('danger', 'Website could not be read')}${small('no contact details were found')}</div>`;
    }
    if (kind === 'latest-failed') {
      return `<div class="wf-stack-xs">${ui.badge('warning', 'Latest attempt failed')}${small('Older details are shown')}</div>`;
    }
    if (kind === 'reading') return `<div class="wf-stack-xs">${ui.statusBadge('searching', 'Reading')}</div>`;
    return `<div class="wf-stack-xs">${ui.badge('outline', 'Not collected')}</div>`;
  }

  // What a row already shows before a collection starts.
  function existingKind(i) {
    if (i === 1 || i === 6 || i === 11) return 'found';
    if (i === 3) return 'no-website';
    if (i === 8) return 'could-not-read';
    if (i === 14) return 'latest-failed';
    return 'not-collected';
  }

  // What a row shows after it was read during a collection.
  function readKind(i) {
    if (i % 6 === 2) return 'no-website';
    if (i % 7 === 4) return 'could-not-read';
    return 'found';
  }

  /* =========================================================================
   * Collect website details (S-7)
   * ========================================================================= */

  const CITY = 'Mumbai';
  const CATEGORY = 'Restaurants';
  const PAGE_ROWS = WF.data.businesses(CITY, 20, 1);
  const ALL_ROWS = PAGE_ROWS.map((_, i) => i);
  const OVER_MESSAGE = `You can collect up to ${LIMIT} businesses at a time. Untick some to continue.`;
  const NONE_MESSAGE = 'Tick at least one business to collect website details.';

  // Per-state set-up. mode: select | run. focus: the website result shown in full on the first row.
  const STATES = {
    ticking: { mode: 'select', selected: [0, 2, 5], offset: 0 },
    'select-all': { mode: 'select', selected: ALL_ROWS, offset: 0 },
    'count-limit': { mode: 'select', selected: ALL_ROWS, offset: 60 },
    'over-limit': { mode: 'select', selected: ALL_ROWS, offset: 85 },
    'already-running': { mode: 'select', selected: [0, 2, 5], offset: 0, blocked: true },
    'details-found': { mode: 'select', selected: [], offset: 0, focus: 'found' },
    'no-website': { mode: 'select', selected: [], offset: 0, focus: 'no-website' },
    'could-not-read': { mode: 'select', selected: [], offset: 0, focus: 'could-not-read' },
    'not-collected': { mode: 'select', selected: [], offset: 0, focus: 'not-collected' },
    'latest-failed': { mode: 'select', selected: [], offset: 0, focus: 'latest-failed' },
    running: { mode: 'run', done: 8 },
    stopped: { mode: 'run', done: 8 },
    'daily-limit': { mode: 'run', done: 11 },
    'ended-early': { mode: 'run', done: 14 },
  };

  const TOTAL_TO_READ = 20;

  /* ----- Notes. Each entry is [key, text]; the key places its numbered marker in the markup. ----- */

  const N_TITLE = ['title', 'Page title, the search it belongs to (Mumbai, Restaurants) and the "Sample data" tag. Back to results returns to the Results screen. Every business, address, email and phone number is made up. (S-7)'];
  const N_TABLE = ['table', 'Name and Address come from Google Maps and are fetched live when shown. Website details are a separate, tinted column from the business\'s own website. No website link is ever shown, and social links are plain text.'];
  const N_CREDIT = ['credit', 'The Google credit is the plain text "Google Maps". There are no ratings and no photos.'];
  const N_PAGER = ['pager', 'Previous/Next, 20 businesses per page. In this wireframe they do nothing; page 2 looks the same. Ticked businesses stay ticked when you change page, so the count can pass 100.'];
  const N_COUNT = ['count', 'Selected count against the limit of 100 businesses for one website collection. It updates as you tick or untick. The Collect website details button is off when nothing is ticked or when more than 100 are ticked.'];
  const N_SELECT_ALL = ['selectall', 'Select all, in the table header, ticks only the 20 businesses on this page. It never ticks other pages.'];

  function selectNotes(extra, before) {
    return [N_TITLE, ...(before || []), N_COUNT, N_SELECT_ALL, N_TABLE, N_CREDIT, N_PAGER, ...(extra || [])];
  }

  const NOTES = {
    ticking: selectNotes([
      ['rule', 'Rule: tick the businesses you want. The count and the button react at once. Website reading is slow and polite, respects robots.txt and never opens private or internal addresses.'],
    ]),
    'select-all': selectNotes([
      ['rule', 'All 20 on this page are ticked. The header box is fully ticked; with only some rows ticked it shows a partly ticked mark. Untick one row to see it change.'],
    ]),
    'count-limit': selectNotes([
      ['rule', 'This example has 60 ticked on other pages plus the 20 on this page: 80 of 100. Collecting stays on while the total is 100 or fewer.'],
    ]),
    'over-limit': selectNotes([
      ['over', `Over the limit: more than ${LIMIT} are ticked. The message is proposed wording. Collect website details stays off until some are unticked.`],
    ], []),
    'already-running': selectNotes([
      ['running', 'Only one website collection can run at a time. The exact message is "A website collection is already running." and the button stays off. See progress opens the running collection.'],
    ], []),
    'details-found': selectNotes([
      ['detail', 'Details found, shown in the first row. Email, phone, social links (plain text), a short description, the kind of page it was found on (Home, Contact or About) and the date collected. The panel says it is from the business\'s own website, not from Google.'],
    ]),
    'no-website': selectNotes([
      ['detail', 'No website: Google lists no website for this business, so there is nothing to read. The sentence on the card is proposed wording.'],
    ]),
    'could-not-read': selectNotes([
      ['detail', 'Website could not be read, with one short reason, for example "no contact details were found". Reasons are short and friendly, never technical errors. The wording around the reason is proposed wording.'],
    ]),
    'not-collected': selectNotes([
      ['detail', 'Not collected: website details were never collected for this business. Tick it and collect to fill this in. The sentence on the card is proposed wording.'],
    ]),
    'latest-failed': selectNotes([
      ['detail', 'Latest attempt failed: the older details stay, with the date they were collected, and a note says the latest attempt failed. Nothing is lost. The note wording is proposed wording.'],
    ]),
    running: [
      N_TITLE,
      ['panel', 'Website collection panel with the status "Running". Only one website collection can run at a time, and it counts towards the daily limit of Google requests.'],
      ['progress', 'Progress for the whole collection: how many websites are read out of how many were chosen. The wording is proposed wording.'],
      ['stop', 'Stop ends the collection. Details already collected stay. In this wireframe it goes to the Stopped state. Stop has no confirm dialog in the stories.'],
      N_TABLE,
      N_CREDIT,
    ],
    stopped: [
      N_TITLE,
      ['panel', 'Status "Stopped". Details already collected stay. The sentence is proposed wording. The button lets the user choose businesses and collect again.'],
      ['progress', 'The progress bar stays where the collection stopped.'],
      N_TABLE,
      N_CREDIT,
    ],
    'daily-limit': [
      N_TITLE,
      ['panel', 'The daily limit of 500 Google requests per user was reached, so the collection ended early with the reason "daily limit reached". The message is the approved wording. Details already collected stay.'],
      ['progress', 'The progress bar stays where the collection ended.'],
      N_TABLE,
      N_CREDIT,
    ],
    'ended-early': [
      N_TITLE,
      ['panel', 'Status "Ended early" with one short reason, here "interrupted by a restart". The sentence around it is proposed wording. Details already collected stay.'],
      ['progress', 'The progress bar stays where the collection ended.'],
      N_TABLE,
      N_CREDIT,
    ],
  };

  /* ----- Markup ----- */

  function websiteCell(stateId, cfg, i, pin) {
    const name = PAGE_ROWS[i].name;
    if (cfg.mode === 'run') {
      if (i < cfg.done) return compact(readKind(i), name, i);
      if (stateId === 'running' && i === cfg.done) return compact('reading', name, i);
      return compact('not-collected', name, i);
    }
    if (cfg.focus && i === 0) {
      const date = '18 Dec 2026';
      let details;
      if (cfg.focus === 'found') details = foundDetails(name, 0, date);
      else if (cfg.focus === 'latest-failed') details = Object.assign(foundDetails(name, 0, '2 Dec 2026'), { kind: 'latest-failed' });
      else if (cfg.focus === 'could-not-read') details = { kind: 'could-not-read', reason: 'no contact details were found' };
      else details = { kind: cfg.focus };
      return `<div class="wf-stack-xs">${ui.websiteDetails(details)}<span>${pin('detail')}</span></div>`;
    }
    return compact(existingKind(i), name, i);
  }

  function selectPanel(stateId, cfg, p) {
    const blocked = Boolean(cfg.blocked);
    const alertBlock = blocked
      ? ui.alert('warning', `${esc(M.collectionRunning)} ${ui.button('See progress', { variant: 'outline', small: true, link: true, go: 'website-details/running' })}${p('running')}`)
      : '';
    const body = `<div class="wf-stack-sm">
      ${alertBlock}
      <div id="wf-sel-over" data-pin="${esc(p('over'))}"></div>
      <div class="wf-row wf-row-between">
        <div class="wf-stack-xs">
          <p class="wf-tabular" role="status" aria-live="polite" id="wf-sel-count"></p>
          <p class="wf-text-sm wf-text-muted wf-tabular" id="wf-sel-detail"></p>
        </div>
        <span id="wf-sel-badge"></span>
      </div>
      <p class="wf-text-sm wf-text-muted" id="wf-sel-hint"></p>
      <div class="wf-row">${ui.button('Collect website details', { id: 'wf-collect', icon: 'globe', go: 'website-details/running', disabled: true })}${p('rule')}</div>
    </div>`;
    return ui.card(body, {
      title: 'Collect website details',
      description: 'Website details are read from each business\'s own website. They are kept apart from the Google Maps data.',
    }).replace('</h2>', `${p('count')}</h2>`);
  }

  function runPanel(stateId, cfg, p) {
    const total = TOTAL_TO_READ;
    let status;
    let line;
    let actions;
    if (stateId === 'running') {
      status = ui.statusBadge('running', 'Running');
      line = `${cfg.done} of ${total} websites read.`;
      actions = ui.button('Stop', { variant: 'destructive', icon: 'square', go: 'website-details/stopped' }) + p('stop');
    } else if (stateId === 'stopped') {
      status = ui.statusBadge('stopped', 'Stopped');
      line = `Stopped after ${cfg.done} of ${total} websites. Details already collected stay.`;
      actions = ui.button('Collect website details', { icon: 'globe', link: true, go: 'website-details/ticking' });
    } else if (stateId === 'daily-limit') {
      status = `${ui.statusBadge('ended early', 'Ended early')} <span class="wf-text-sm wf-text-muted">daily limit reached</span>`;
      line = `${cfg.done} of ${total} websites read. Details already collected stay.`;
      actions = ui.button('Collect website details', { icon: 'globe', disabled: true });
    } else {
      status = `${ui.statusBadge('ended early', 'Ended early')} <span class="wf-text-sm wf-text-muted">interrupted by a restart</span>`;
      line = `${cfg.done} of ${total} websites read. Details already collected stay.`;
      actions = ui.button('Collect website details', { icon: 'globe', link: true, go: 'website-details/ticking' });
    }
    const alertBlock = stateId === 'daily-limit' ? ui.alert('warning', esc(M.dailyLimit)) : '';
    const body = `<div class="wf-stack-sm">
      <div class="wf-row">${status}${p('panel')}</div>
      ${alertBlock}
      <div class="wf-stack-xs">${ui.progress({ value: cfg.done, max: total, label: 'Websites read' })}<p class="wf-text-sm wf-tabular">${esc(line)}${p('progress')}</p></div>
      <div class="wf-row">${actions}</div>
    </div>`;
    return ui.card(body, { title: stateId === 'running' ? 'Collecting website details' : 'Website collection' });
  }

  function renderCollect(stateId) {
    const cfg = STATES[stateId];
    const notes = NOTES[stateId];
    const p = pinner(notes);
    const select = cfg.mode === 'select';
    const rows = PAGE_ROWS.map((row) => ({ name: row.name, address: row.address }));
    const table = ui.resultsTable({
      city: CITY,
      page: 1,
      rows,
      selectable: select,
      selected: select ? cfg.selected : [],
      websiteColumn: ALL_ROWS.map((i) => websiteCell(stateId, cfg, i, p)),
    });
    const hintLine = select
      ? `<p class="wf-text-sm wf-text-muted">Tick businesses, or use the box in the table header to select all 20 on this page.${p('selectall')}</p>`
      : '<p class="wf-text-sm wf-text-muted">Name and address are from Google Maps. Website details are from each business\'s own website.</p>';
    const pager = select
      ? ui.pager({ page: 1, pages: 3, label: 'Result pages', summary: 'Page 1 of 3' })
      : '';
    const content = `<div class="wf-stack-lg">
      <div class="wf-stack-sm">
        ${ui.button('Back to results', { variant: 'ghost', small: true, icon: 'arrow-left', link: true, go: 'results/by-city' })}
        <div class="wf-row"><h1 class="wf-page-h1">Collect website details${p('title')}</h1></div>
        <div class="wf-row"><span class="wf-text-muted">${esc(CITY)} · ${esc(CATEGORY)}</span>${ui.sampleDataTag()}</div>
      </div>
      <div data-wf-sel>
        <div class="wf-stack-lg">
          ${select ? selectPanel(stateId, cfg, p) : runPanel(stateId, cfg, p)}
          <div class="wf-stack-sm">
            ${hintLine}
            ${table}
            <div class="wf-row wf-row-between">${ui.googleCredit()}<span>${p('table')}${p('credit')}</span></div>
            ${pager ? `<div>${pager}${p('pager')}</div>` : ''}
          </div>
        </div>
      </div>
    </div>`;
    return WF.shell(content, { active: 'search' });
  }

  function afterCollect(rootEl, stateId) {
    const cfg = STATES[stateId];
    if (!cfg || cfg.mode !== 'select') return;
    const box = rootEl.querySelector('[data-wf-sel]');
    if (!box) return;
    const countEl = box.querySelector('#wf-sel-count');
    const detailEl = box.querySelector('#wf-sel-detail');
    const badgeEl = box.querySelector('#wf-sel-badge');
    const overEl = box.querySelector('#wf-sel-over');
    const hintEl = box.querySelector('#wf-sel-hint');
    const button = box.querySelector('#wf-collect');
    function update(onPage) {
      const total = onPage + cfg.offset;
      const over = total > LIMIT;
      countEl.innerHTML = `<strong>${total}</strong> of ${LIMIT} selected`;
      detailEl.textContent = cfg.offset > 0
        ? `${onPage} on this page · ${cfg.offset} on other pages`
        : `${onPage} on this page`;
      badgeEl.innerHTML = over ? ui.badge('danger', 'Over the limit') : ui.badge('neutral', `Limit of ${LIMIT}`);
      overEl.innerHTML = over ? ui.alert('destructive', `${esc(OVER_MESSAGE)}${overEl.getAttribute('data-pin') || ''}`) : '';
      hintEl.textContent = total === 0 ? NONE_MESSAGE : '';
      button.disabled = total < 1 || over || Boolean(cfg.blocked);
    }
    WF.bindSelection(box, { onChange: (count) => update(count) });
  }

  /* =========================================================================
   * Earlier searches (S-8)
   * ========================================================================= */

  const SEARCHES = {
    running: { cities: ['Ahmedabad', 'Vadodara'], category: 'Hotels', keyword: 'sea view', when: 'Today, 10:42 am', status: 'running' },
    cafes: { cities: ['Mumbai', 'Pune', 'Jaipur'], category: 'Cafes', keyword: 'filter coffee', when: '22 Dec 2026, 4:10 pm', status: 'finished' },
    dentists: { cities: ['Delhi', 'Lucknow', 'Agra'], category: 'Dentists', keyword: '', when: '20 Dec 2026, 11:05 am', status: 'finished', failed: ['Lucknow'] },
    gyms: { cities: ['Chennai', 'Kochi'], category: 'Gyms', keyword: '24 hours', when: '18 Dec 2026, 9:30 am', status: 'stopped', failed: ['Kochi'] },
    pharmacies: { cities: ['Bengaluru', 'Hyderabad', 'Nagpur', 'Indore'], category: 'Pharmacies', keyword: '', when: '15 Dec 2026, 6:45 pm', status: 'ended early', reason: '100 requests used', failed: ['Indore'] },
    restaurants: { cities: ['Mumbai', 'Pune', 'Surat'], category: 'Restaurants', keyword: 'vegetarian', when: '12 Dec 2026, 1:20 pm', status: 'stopped', failed: ['Pune'] },
  };

  const LIST_STATES = {
    list: ['cafes', 'dentists', 'gyms', 'pharmacies'],
    'running-entry': ['running', 'cafes', 'dentists', 'gyms'],
    'failed-marker': ['dentists', 'gyms', 'pharmacies', 'cafes', 'restaurants'],
  };

  const E_TITLE = ['title', 'Earlier searches is its own page in the side navigation. Only the searches of the signed-in user are listed, newest first. (S-8)'];
  const E_ENTRY = ['entry', 'Each entry shows its cities, category, keyword (or "No keyword") and when it was run. All made-up sample data.'];
  const E_STATUS = ['status', 'One status per search: running, finished, stopped or ended early. An ended early search shows its one short reason (100 requests used, daily limit reached or interrupted by a restart).'];
  const E_MARKER = ['marker', 'Failed-city marker: shown when at least one city failed. The marker wording "Failed city" is proposed wording. It never replaces the status.'];
  const E_OPEN = ['open', 'Reopen opens the search with its results, city by city. A running entry opens the running search instead.'];

  const EARLIER_NOTES = {
    list: [E_TITLE, E_ENTRY, E_STATUS, E_MARKER, E_OPEN],
    empty: [
      E_TITLE,
      ['empty', 'Empty list. The text is proposed wording. New search starts the journey.'],
    ],
    loading: [
      E_TITLE,
      ['loading', 'Loading: placeholder shapes while the list is fetched. Screen readers hear "Loading earlier searches…" once.'],
    ],
    'running-entry': [
      E_TITLE,
      E_ENTRY,
      ['status', 'A search that is still running shows the status "Running" and a View progress button. A user can have one full search running at a time.'],
      E_OPEN,
    ],
    'failed-marker': [
      E_TITLE,
      E_ENTRY,
      E_STATUS,
      ['marker', 'Failed-city marker on three entries, with the failed city named. A stopped search marks the city being searched as failed. The marker wording "Failed city" is proposed wording.'],
      E_OPEN,
    ],
    reopened: [
      ['title', 'Reopened search: the same cities, category and keyword, with one status and the failed-city marker. Back goes to the list. Sample data only. (S-8)'],
      ['summary', 'Summary of the search: cities, category, keyword, when it was run, its status and the failed-city marker.'],
      ['city-done', 'A city that finished, shown like the Results screen: 20 per page, Previous/Next and the "Google Maps" credit. Collect website details opens the S-7 screen.'],
      ['gone', 'A business Google no longer knows shows "no longer available" in place of its address. Its saved website details are kept and still shown, in the separate website panel.'],
      ['city-failed', 'A failed city keeps the businesses it found. Retry is only offered on a failed city, and it opens the Retry screen. The sentence is proposed wording.'],
      ['city-skipped', 'After a stop, cities that were waiting show as "not searched". The sentence is proposed wording.'],
    ],
  };

  function whenRow(when) {
    return `<span class="wf-text-sm wf-tabular wf-row">${icon('clock', { size: 14 })}<span><span class="wf-text-muted">Run</span> ${esc(when)}</span></span>`;
  }

  function entryHtml(e, index, p, used) {
    const status = e.status === 'ended early' ? ui.statusBadge('ended early', 'Ended early') : ui.statusBadge(e.status);
    const reason = e.reason ? ` <span class="wf-text-sm wf-text-muted">${esc(e.reason)}</span>` : '';
    const marker = e.failed && e.failed.length ? ui.failedCityMarker() : '';
    const showStatusPin = index === 0 && !used.status;
    const showMarkerPin = Boolean(marker) && !used.marker;
    if (showStatusPin) used.status = true;
    if (showMarkerPin) used.marker = true;
    const failedLine = e.failed && e.failed.length
      ? `<p class="wf-text-sm wf-text-muted">Failed: ${esc(e.failed.join(', '))}</p>`
      : '';
    const running = e.status === 'running';
    const action = running
      ? ui.button('View progress', { variant: 'outline', icon: 'arrow-right', link: true, go: 'running-search/running' })
      : ui.button('Reopen', { variant: 'outline', icon: 'arrow-right', link: true, go: 'earlier-searches/reopened', attrs: `aria-label="Reopen ${esc(e.cities.join(', '))}, ${esc(e.category)}"` });
    const keyword = e.keyword ? `<span class="wf-text-muted">Keyword</span> ${esc(e.keyword)}` : '<span class="wf-text-muted">No keyword</span>';
    const body = `<div class="wf-stack-sm">
      <div class="wf-row wf-row-between">
        <h2 class="wf-h3 wf-break wf-min-0">${esc(e.cities.join(', '))}${index === 0 ? p('entry') : ''}</h2>
        <div class="wf-row">${status}${showStatusPin ? p('status') : ''}${marker}${showMarkerPin ? p('marker') : ''}</div>
      </div>
      <div class="wf-row wf-text-sm"><span><span class="wf-text-muted">Category</span> ${esc(e.category)}</span><span aria-hidden="true" class="wf-text-muted">·</span><span>${keyword}</span>${reason ? `<span aria-hidden="true" class="wf-text-muted">·</span><span>${reason}</span>` : ''}</div>
      ${failedLine}
      <div class="wf-row wf-row-between">${whenRow(e.when)}<span>${action}${index === 0 ? p('open') : ''}</span></div>
    </div>`;
    return `<li>${ui.card(body)}</li>`;
  }

  function earlierPage(stateId, inner) {
    const p = pinner(EARLIER_NOTES[stateId]);
    return WF.shell(`<div class="wf-stack-lg">
      <div class="wf-stack-sm">
        <div class="wf-row"><h1 class="wf-page-h1">Earlier searches${p('title')}</h1></div>
        <div class="wf-row"><span class="wf-text-muted">Your own searches, newest first.</span>${ui.sampleDataTag()}</div>
      </div>
      ${inner(p)}
    </div>`, { active: 'earlier' });
  }

  function renderList(stateId) {
    return earlierPage(stateId, (p) => {
      const used = {};
      const items = LIST_STATES[stateId].map((key, i) => entryHtml(SEARCHES[key], i, p, used)).join('');
      return `<ul class="wf-stack" role="list" aria-label="Earlier searches">${items}</ul>`;
    });
  }

  function renderEmpty(stateId) {
    return earlierPage(stateId, (p) => `${ui.card(ui.emptyState({
      title: 'No earlier searches yet',
      description: 'Searches you run will show up here.',
      icon: 'history',
      action: ui.button('New search', { icon: 'search', link: true, go: 'new-search/empty' }),
    }))}<div class="wf-row">${p('empty')}</div>`);
  }

  function renderLoading(stateId) {
    return earlierPage(stateId, (p) => {
      const card = () => ui.card(`<div class="wf-stack-sm">${ui.skeleton('wf-h-5 wf-w-60')}${ui.skeleton('wf-h-4 wf-w-40')}${ui.skeleton('wf-h-9 wf-w-25')}</div>`);
      const items = [card(), card(), card()].map((c) => `<li>${c}</li>`).join('');
      return `<p class="wf-text-sm wf-text-muted">Loading earlier searches…${p('loading')}</p>${ui.loadingRegion('Loading earlier searches…', `<ul class="wf-stack" role="list">${items}</ul>`)}`;
    });
  }

  function reopenedRows(pin) {
    const base = WF.data.businesses('Mumbai', 20, 1);
    const rows = base.map((row) => ({ name: row.name, address: row.address }));
    rows[4] = { name: 'Name not available', address: '', unavailable: true };
    const column = rows.map((row, i) => {
      if (i === 4) return `<div class="wf-stack-xs">${ui.websiteDetails(foundDetails(base[4].name, 4, '9 Dec 2026'))}<span>${pin('gone')}</span></div>`;
      return compact(i % 3 === 0 ? 'found' : i % 5 === 2 ? 'no-website' : 'not-collected', row.name, i);
    });
    return { rows, column };
  }

  function metaItem(label, html) {
    return `<div class="wf-stack-xs"><span class="wf-text-sm wf-text-muted">${esc(label)}</span><span class="wf-break">${html}</span></div>`;
  }

  function renderReopened(stateId) {
    const p = pinner(EARLIER_NOTES[stateId]);
    const s = SEARCHES.restaurants;
    const data = reopenedRows(p);
    const table = ui.resultsTable({
      city: 'Mumbai',
      page: 1,
      rows: data.rows,
      websiteColumn: data.column,
    });
    const summary = ui.card(`<div class="wf-grid-2">
        ${metaItem('Cities', esc(s.cities.join(', ')))}
        ${metaItem('Category', esc(s.category))}
        ${metaItem('Keyword', esc(s.keyword))}
        ${metaItem('Run', esc(s.when))}
        ${metaItem('Status', ui.statusBadge('stopped', 'Stopped'))}
        ${metaItem('Failed city', ui.failedCityMarker())}
      </div>`, { title: `Search summary`, description: 'Reopened from Earlier searches.' }).replace('</h2>', `${p('summary')}</h2>`);

    const mumbai = ui.card(`<div class="wf-stack-sm">
        <div class="wf-row wf-row-between">
          <div class="wf-row"><h2 class="wf-h3">Mumbai</h2>${ui.statusBadge('done')}</div>
          <span>${ui.button('Collect website details', { variant: 'outline', icon: 'globe', link: true, go: 'website-details/ticking' })}</span>
        </div>
        <p class="wf-text-sm wf-text-muted">Name and address are from Google Maps. Website details are from each business's own website.${p('city-done')}</p>
        ${table}
        <div class="wf-row wf-row-between">${ui.googleCredit()}</div>
        ${ui.pager({ page: 1, pages: 3, label: 'Mumbai result pages', summary: 'Page 1 of 3' })}
      </div>`);

    const pune = ui.card(`<div class="wf-stack-sm">
        <div class="wf-row wf-row-between">
          <div class="wf-row"><h2 class="wf-h3">Pune</h2>${ui.statusBadge('failed')}${ui.failedCityMarker()}</div>
          <span>${ui.button('Retry', { variant: 'outline', icon: 'rotate-ccw', link: true, go: 'retry/retry-button' })}${p('city-failed')}</span>
        </div>
        ${ui.alert('destructive', `${esc(M.generic)} The 9 businesses found before it failed are kept.`)}
      </div>`);

    const surat = ui.card(`<div class="wf-stack-sm">
        <div class="wf-row"><h2 class="wf-h3">Surat</h2>${ui.statusBadge('not searched')}${p('city-skipped')}</div>
        <p class="wf-text-sm wf-text-muted">Not searched because the search was stopped.</p>
      </div>`);

    return WF.shell(`<div class="wf-stack-lg">
      <div class="wf-stack-sm">
        ${ui.button('Earlier searches', { variant: 'ghost', small: true, icon: 'arrow-left', link: true, go: 'earlier-searches/list' })}
        <div class="wf-row"><h1 class="wf-page-h1">${esc(s.category)} in ${esc(s.cities.join(', '))}${p('title')}</h1></div>
        <div class="wf-row"><span class="wf-text-muted">Reopened search</span>${ui.sampleDataTag()}</div>
      </div>
      ${summary}
      ${mumbai}
      ${pune}
      ${surat}
    </div>`, { active: 'earlier' });
  }

  /* ---------- Register ---------- */

  WF.registerScreen({
    id: 'website-details',
    render: renderCollect,
    notes: (stateId) => noteTexts(NOTES[stateId] || []),
    afterRender: afterCollect,
  });

  WF.registerScreen({
    id: 'earlier-searches',
    render(stateId) {
      if (stateId === 'empty') return renderEmpty(stateId);
      if (stateId === 'loading') return renderLoading(stateId);
      if (stateId === 'reopened') return renderReopened(stateId);
      return renderList(LIST_STATES[stateId] ? stateId : 'list');
    },
    notes: (stateId) => noteTexts(EARLIER_NOTES[stateId] || []),
  });
}());
