/* test-g wireframe: New search (S-3) and Estimate (S-4). Documentation only.
 *
 * Registers 'new-search' and 'estimate'. All business names and addresses are made up
 * (WF.data.businesses) and marked as sample data. Wording that the approved stories do not give
 * is written as one short friendly line and called "proposed wording" in the notes.
 */
(function () {
  'use strict';

  const WF = window.WF;
  const { esc, icon, pin, data, ui } = WF;
  const M = data.MESSAGES;

  // The demo search: three cities, one category, one keyword. Both screens use it.
  const CHOSEN = ['Mumbai', 'Pune', 'Jaipur'];
  const CATEGORY = 'Cafes';
  const KEYWORD = 'filter coffee';
  const SAMPLE_SIZE = 10;
  const DAILY_LIMIT = data.LIMIT_PER_DAY;
  const SEARCH_LIMIT = data.LIMIT_PER_SEARCH;

  // Notes and pins are made together so the numbers on the screen always match the notes list.
  const lastNotes = {};

  function noteMaker(screenId) {
    const list = [];
    lastNotes[screenId] = list;
    return function note(text) {
      list.push(text);
      return pin(list.length);
    };
  }

  // Put a pin just before the first closing tag in markup made by a shared part.
  function pinInside(html, closeTag, pinHtml) {
    return pinHtml ? html.replace(closeTag, `${pinHtml}${closeTag}`) : html;
  }

  /* ================================================================== */
  /* New search (S-3)                                                    */
  /* ================================================================== */

  const NS_STATES = {
    empty: { checked: [], category: '', keyword: '', region: 'none' },
    ready: { checked: CHOSEN, category: CATEGORY, keyword: KEYWORD, region: 'none' },
    'sample-loading': { checked: CHOSEN, category: CATEGORY, keyword: KEYWORD, region: 'loading' },
    sample: { checked: CHOSEN, category: CATEGORY, keyword: KEYWORD, region: 'sample' },
    'no-businesses': { checked: CHOSEN, category: CATEGORY, keyword: KEYWORD, region: 'no-businesses' },
    'sample-failed': { checked: CHOSEN, category: CATEGORY, keyword: KEYWORD, region: 'failed' },
    'daily-limit': { checked: CHOSEN, category: CATEGORY, keyword: KEYWORD, region: 'daily-limit' },
  };

  function formHtml(cfg, note, stateId) {
    const loading = cfg.region === 'loading';
    const canCheck = cfg.checked.length > 0 && cfg.category !== '';
    const full = stateId === 'empty' || stateId === 'ready';

    const cities = pinInside(
      ui.checkboxGroup({
        legend: 'Cities',
        name: 'cities',
        options: data.CITIES,
        checked: cfg.checked,
        description: 'Choose one or more cities. A full search runs once for each city.',
      }),
      '</legend>',
      full ? note('Cities: a checkbox group of the 25 approved Indian cities, in the approved order. At least one city is needed. Each chosen city is searched on its own. The helper line is proposed wording.') : '',
    );

    const category = pinInside(
      ui.select({
        id: 'ns-category',
        name: 'category',
        label: 'Category',
        placeholder: 'Choose a category',
        options: data.CATEGORIES,
        value: cfg.category,
      }),
      '</label>',
      full ? note('Category: exactly one of the 12 approved categories. "Choose a category" is proposed wording for the empty choice.') : '',
    );

    const keyword = pinInside(
      ui.field('Keyword', ui.input({ id: 'ns-keyword', name: 'keyword', value: cfg.keyword, placeholder: 'For example, filter coffee', autocomplete: 'off' }), {
        forId: 'ns-keyword',
        hint: '(optional)',
      }),
      '</label>',
      full ? note('Keyword: optional free text. The search works with the category alone.') : '',
    );

    const check = ui.button('Check sample', {
      go: 'new-search/sample',
      disabled: !canCheck,
      loading,
      icon: loading ? undefined : 'search',
      attrs: 'data-ns-check',
    });
    const checkPin = full || stateId === 'sample'
      ? note(full
        ? 'Check sample: off until at least one city and a category are chosen, then on. It fetches a small sample from the first chosen city so the user can see the search is right before it costs a full run. This is the only action on the screen.'
        : 'Check sample stays available so the user can change the cities, category or keyword and check again.')
      : '';
    const hint = `<p class="wf-text-sm wf-text-muted" data-ns-hint${canCheck ? ' hidden' : ''}>Choose at least one city and a category to check a sample.</p>`;

    return ui.card(
      `<form class="wf-stack-lg" aria-label="New search" novalidate>${cities}<div class="wf-grid-2">${category}${keyword}</div>
        <div class="wf-stack-sm"><div class="wf-row">${check}${checkPin}</div>${hint}</div></form>`,
      { title: 'Search details', description: 'Pick where and what to look for. Nothing is searched until you start a full search.' },
    );
  }

  function sampleRows(city) {
    return data.businesses(city, SAMPLE_SIZE, 1).map((b) => [`<span class="wf-biz-name">${esc(b.name)}</span>`, esc(b.address)]);
  }

  function regionHtml(cfg, note) {
    const first = CHOSEN[0];
    switch (cfg.region) {
      case 'loading': {
        const row = `<div class="wf-stack-xs">${ui.skeleton('wf-h-4 wf-w-40')}${ui.skeleton('wf-h-4 wf-w-75')}</div>`;
        const rows = Array.from({ length: 5 }, () => row).join('');
        const lead = note('Sample loading: the Check sample button shows it is busy and the sample area shows placeholder lines in the shape of the table. The line "Checking the first chosen city…" is proposed wording.');
        return ui.card(
          `<div class="wf-stack"><div class="wf-row"><span class="wf-text-sm wf-text-muted">Checking the first chosen city…</span>${lead}</div>${ui.loadingRegion('Loading the sample…', `<div class="wf-stack">${rows}</div>`)}</div>`,
          { title: `Sample from ${first}` },
        );
      }
      case 'sample': {
        const table = ui.table({ label: `Sample businesses from ${first}`, head: ['Name', 'Address'], rows: sampleRows(first) });
        const sampleNote = note('Sample: about 10 made-up names and addresses from the first chosen city, in a table that scrolls inside its own area on a narrow screen. The credit is the plain text "Google Maps" with a sample-data tag. There are no ratings, photos or website links. The line under the title is proposed wording.');
        const credit = `<div class="wf-row">${ui.googleCredit()}${ui.sampleDataTag('Sample data')}${sampleNote}</div>`;
        const footer = `${ui.button('Continue', { go: 'estimate/estimate', icon: 'arrow-right' })}${note('Continue: moves to the estimate, where the user sets how many businesses to find in each city.')}`;
        return ui.card(`<div class="wf-stack">${table}${credit}</div>`, {
          title: `Sample from ${first}`,
          description: `${SAMPLE_SIZE} names and addresses to check the search. Nothing is saved.`,
          footer,
        });
      }
      case 'no-businesses':
        return ui.card(`<div class="wf-row">${ui.alert('info', esc(M.noBusinesses), { className: 'wf-grow' })}${note('No businesses found: the exact message, shown instead of a sample. The user can change the category or keyword and check again.')}</div>`, { title: `Sample from ${first}` });
      case 'failed':
        return ui.card(`<div class="wf-row">${ui.alert('destructive', esc(M.sampleFailed), { className: 'wf-grow' })}${note('Sample failed: a short friendly message and no technical details. Check sample is on again, so the user can try again straight away.')}</div>`, { title: `Sample from ${first}` });
      case 'daily-limit':
        return ui.card(`<div class="wf-row">${ui.alert('warning', esc(M.dailyLimit), { className: 'wf-grow' })}${note('Daily limit reached: the exact message. Checking a sample uses Google requests, so it counts toward the 500 per user per day, which the server checks. The limit resets at midnight India time.')}</div>`, { title: `Sample from ${first}` });
      default:
        return '';
    }
  }

  function renderNewSearch(stateId) {
    const cfg = NS_STATES[stateId] || NS_STATES.empty;
    const note = noteMaker('new-search');
    // Notes are numbered in the order the pins appear on screen: form parts first, then the result area.
    const header = `<div class="wf-stack-xs"><h1 class="wf-h2">Search</h1><p class="wf-text-sm wf-text-muted">Section: New search. Find businesses in Indian cities by category and keyword.</p></div>`;
    const form = formHtml(cfg, note, stateId);
    const region = regionHtml(cfg, note);
    return WF.shell(`<div class="wf-stack-lg wf-enter">${header}${form}${region}</div>`, { active: 'search' });
  }

  // For the Whole page state: the form and the sample without notes (the Whole page has its own).
  WF.sections.newSearch = function () {
    const note = noteMaker('new-search');
    const cfg = NS_STATES.sample;
    return `${formHtml(cfg, note, 'sample')}${regionHtml(cfg, note)}`;
  };

  WF.registerScreen({
    id: 'new-search',
    render: renderNewSearch,
    notes() {
      return (lastNotes['new-search'] || []).concat(['Sample data: every business name and address on this screen is made up and marked as sample data. No real business and no real Google content is used.']);
    },
    afterRender(rootEl, stateId) {
      if (stateId !== 'empty' && stateId !== 'ready') return;
      const button = rootEl.querySelector('[data-ns-check]');
      const hint = rootEl.querySelector('[data-ns-hint]');
      const select = rootEl.querySelector('select[name="category"]');
      const boxes = Array.from(rootEl.querySelectorAll('input[name="cities"]'));
      if (!button || !select) return;
      function update() {
        const ok = boxes.some((box) => box.checked) && select.value !== '';
        if (ok) button.removeAttribute('disabled');
        else button.setAttribute('disabled', '');
        if (hint) hint.hidden = ok;
      }
      rootEl.addEventListener('change', update);
      update();
    },
  });

  /* ================================================================== */
  /* Estimate (S-4)                                                      */
  /* ================================================================== */

  const EST_STATES = {
    estimate: { values: ['100', '60', '10'], used: 40, running: false },
    'over-limit': { values: ['991', '60', '10'], used: 40, running: false },
    'over-daily': { values: ['100', '60', '10'], used: 490, running: false },
    'invalid-number': { values: ['100', '2.5', '10'], used: 40, running: false },
    'start-disabled': { values: ['', '', ''], used: 40, running: false },
    'already-running': { values: ['100', '60', '10'], used: 40, running: true },
  };

  // Worked out from the typed text. A valid number is a whole number of 1 or more.
  function analyse(values, left, running) {
    const items = values.map((raw) => {
      const text = String(raw).trim();
      if (text === '') return { kind: 'missing', requests: 0 };
      if (!/^\d+$/.test(text) || Number(text) < 1) return { kind: 'invalid', requests: 0 };
      const n = Number(text);
      return { kind: 'ok', count: n, requests: data.requestsForCity(n) };
    });
    const invalid = items.some((i) => i.kind === 'invalid');
    const missing = items.some((i) => i.kind === 'missing');
    const complete = !invalid && !missing;
    const sum = complete ? data.requestsTotal(items.map((i) => i.count)) : 0;
    const over = complete && sum > SEARCH_LIMIT;
    const overDaily = complete && !over && sum > left;
    return {
      items,
      invalid,
      missing,
      complete,
      total: sum,
      over,
      overDaily,
      running,
      canStart: complete && !over && !overDaily && !running,
    };
  }

  function summaryText(a) {
    return data.aboutRequests(a.complete ? a.total : '—');
  }

  function messagesHtml(a, left, pins) {
    const out = [];
    if (a.running) {
      out.push(`<div class="wf-row">${ui.alert('info', `${esc(M.searchRunning)} ${ui.button('Go to the running search', { variant: 'outline', small: true, link: true, go: 'running-search/running' })}`, { className: 'wf-grow' })}${pins.running || ''}</div>`);
    }
    if (a.over) {
      out.push(`<div class="wf-row">${ui.alert('warning', esc(M.overLimit), { className: 'wf-grow' })}${pins.over || ''}</div>`);
    }
    if (a.overDaily) {
      out.push(`<div class="wf-row">${ui.alert('warning', esc(`This search needs about ${a.total} requests, but only ${left} of today's ${DAILY_LIMIT} are left. Lower the numbers or try again tomorrow.`), { className: 'wf-grow' })}${pins.daily || ''}</div>`);
    }
    if (!a.complete && a.missing && !a.invalid) {
      out.push(`<p class="wf-text-sm wf-text-muted">Enter how many businesses you want in each city.${pins.missing || ''}</p>`);
    }
    return out.join('');
  }

  function rowHtml(city, index, raw, item, errPin) {
    const id = `est-${index}`;
    const errId = `${id}-error`;
    const invalid = item.kind === 'invalid';
    const field = ui.input({ id, name: `count-${index}`, type: 'text', value: raw, describedBy: invalid ? errId : undefined, invalid, attrs: 'inputmode="numeric" autocomplete="off" data-est-input' });
    const requests = item.kind === 'ok' ? `${item.requests} ${item.requests === 1 ? 'request' : 'requests'}` : '—';
    return `<div class="wf-stack-xs" data-est-row>
      <div class="wf-row wf-row-between">
        <label class="wf-label wf-grow" for="${id}">${esc(city)}</label>
        <div class="wf-est-field">${field}</div>
        <span class="wf-text-sm wf-tabular wf-nowrap wf-est-req" data-est-req aria-label="Requests for ${esc(city)}">${esc(requests)}</span>
      </div>
      <p class="wf-error" id="${errId}" data-est-err${invalid ? '' : ' hidden'}>${esc(M.wholeNumber)}${invalid ? errPin || '' : ''}</p>
    </div>`;
  }

  // The estimate section. `withHeader` is false when it is drawn inside the Whole page.
  function estimateContent(stateId, withHeader) {
    const cfg = EST_STATES[stateId] || EST_STATES.estimate;
    const left = DAILY_LIMIT - cfg.used;
    const a = analyse(cfg.values, left, cfg.running);
    const note = noteMaker('estimate');
    const pins = {};

    const header = `<div class="wf-stack-xs">${withHeader ? '<h1 class="wf-h2">Search</h1>' : '<h2 class="wf-h2">Estimate</h2>'}<p class="wf-text-sm wf-text-muted">${withHeader ? 'Section: Estimate. ' : ''}${esc(CATEGORY)} · keyword “${esc(KEYWORD)}” · ${CHOSEN.length} cities. Set how many businesses you want in each city.</p></div>`;

    const rowsPin = note('Number for each city: how many businesses to find in that city. It must be a whole number of 1 or more. The requests for the city are worked out as you type: up to 60 businesses = number / 20, rounded up; above 60 = 3 x (number / 30, rounded up). Checks: 10 gives 1, 60 gives 3, 61 gives 9, 100 gives 12, 990 gives 99, 991 gives 102. The line under the card title is proposed wording.');
    const errPin = stateId === 'invalid-number' ? note('Invalid number: the exact message "Enter a whole number of 1 or more" appears under that city, the field is marked invalid, and Start is off. Zero, decimals, negatives and letters are all invalid.') : '';
    const rows = CHOSEN.map((city, i) => rowHtml(city, i, cfg.values[i], a.items[i], errPin)).join('');

    const totalPin = note('Total: the sum over all cities, shown as "about X of 100 requests" (X is the total; 100 is the limit per search). It is announced to screen readers when it changes. Until every number is valid the total shows a dash.');
    if (stateId === 'over-limit') pins.over = note('Over the limit: when the total is more than 100 the exact message appears and Start is off. The server checks the limit again.');
    if (stateId === 'over-daily') pins.daily = note('More than left today: the total is within 100 but more than the requests left of today\'s 500, so Start is off. The sentence is proposed wording and names the requests left.');
    if (stateId === 'already-running') pins.running = note('A search is already running: only one full search can run per user, and a retry counts as that search. The exact message appears, Start is off, and a link goes to the running search. The link label is proposed wording.');
    if (stateId === 'start-disabled') pins.missing = note('Start disabled: until a number is entered for every city the total shows a dash and Start stays off. The line "Enter how many businesses you want in each city." is proposed wording.');
    estimatePins = pins;
    const leftLine = `<p class="wf-text-sm wf-text-muted">${left} of today's ${DAILY_LIMIT} requests are left.${note('Requests left today: the daily allowance is 500 per user, reset at midnight India time, shared with sample checks and viewing results. This line is proposed wording.')}</p>`;

    const startPin = note(`Start: on only when every number is valid and the total is within 100 and within today's requests. It begins the full search in the background and shows the progress section below on the same page.`);

    const summary = ui.card(
      `<div class="wf-stack-sm"><p class="wf-h2 wf-tabular" role="status" aria-live="polite" data-est-summary>${esc(summaryText(a))}</p>${totalPin}<div data-est-messages class="wf-stack-sm">${messagesHtml(a, left, pins)}</div>${leftLine}</div>`,
      { title: 'Estimate of Google requests' },
    );

    const list = ui.card(`<div class="wf-stack" data-est-list>${rows}</div>`, { title: 'Businesses in each city', description: 'Fewer than you ask for may be found if a city has fewer.' });
    const actions = `<div class="wf-row">${ui.button('Start', { go: 'running-search/running', icon: 'play', disabled: !a.canStart, attrs: 'data-est-start' })}${startPin}</div>`;

    return `<div class="wf-stack-lg wf-enter">${header}${list.replace('<div class="wf-stack" data-est-list>', `<div class="wf-stack" data-est-list>${rowsPin}`)}${summary}${actions}</div>`;
  }

  function renderEstimate(stateId) {
    return WF.shell(estimateContent(stateId, true), { active: 'search' });
  }

  // For the Whole page state: the estimate section without notes.
  WF.sections.estimate = function () {
    return estimateContent('estimate', false);
  };

  // The pins made at the last draw, so a message that appears while typing keeps its marker.
  let estimatePins = {};

  const estimateScreen = {
    id: 'estimate',
    render: renderEstimate,
    notes() {
      return (lastNotes.estimate || []).concat(['Sample data: the cities, category and keyword are only an example. Business names are never shown on this screen.']);
    },
    afterRender(rootEl, stateId) {
      const cfg = EST_STATES[stateId] || EST_STATES.estimate;
      const left = DAILY_LIMIT - cfg.used;
      const inputs = Array.from(rootEl.querySelectorAll('[data-est-input]'));
      const start = rootEl.querySelector('[data-est-start]');
      const summary = rootEl.querySelector('[data-est-summary]');
      const messages = rootEl.querySelector('[data-est-messages]');
      if (!start || !summary || !messages) return;

      function update() {
        const a = analyse(inputs.map((input) => input.value), left, cfg.running);
        summary.textContent = summaryText(a);
        messages.innerHTML = messagesHtml(a, left, estimatePins);
        inputs.forEach((input, i) => {
          const row = input.closest('[data-est-row]');
          const item = a.items[i];
          const error = row.querySelector('[data-est-err]');
          const requests = row.querySelector('[data-est-req]');
          const invalid = item.kind === 'invalid';
          if (invalid) {
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', error.id);
          } else {
            input.removeAttribute('aria-invalid');
            input.removeAttribute('aria-describedby');
          }
          error.hidden = !invalid;
          requests.textContent = item.kind === 'ok' ? `${item.requests} ${item.requests === 1 ? 'request' : 'requests'}` : '—';
        });
        if (a.canStart) start.removeAttribute('disabled');
        else start.setAttribute('disabled', '');
      }

      inputs.forEach((input) => input.addEventListener('input', update));
    },
  };

  WF.registerScreen(estimateScreen);
  WF.sections.estimateAfter = (rootEl) => estimateScreen.afterRender(rootEl, 'estimate');

  // Keep the shared helpers referenced so a later screen file can reuse them without a lint warning.
  void icon;
})();
