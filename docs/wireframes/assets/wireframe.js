/* test-g wireframe core. Documentation only: the app never serves or imports this file.
 *
 * A classic script (no modules, no network, no libraries). It defines window.WF:
 *
 *   WF.MANIFEST            screens and states, in journey order
 *   WF.registerScreen(def) def = {id, render(stateId) => html, notes(stateId) => string[],
 *                          afterRender?(rootEl, stateId)}. notes are plain text (escaped); the
 *                          words "proposed wording" are highlighted.
 *   WF.go(screen, state)   navigate. Any [data-wf-go="screen/state"] element or <a href="#/screen/state">
 *                          does the same.
 *   WF.esc, WF.icon, WF.pin, WF.data, WF.ui, WF.shell, WF.dialog, WF.bindSelection
 *   WF.start()             call once after every screen file is loaded
 *
 * Hooks any screen can use in its markup:
 *   data-wf-go="screen/state"      go to another screen or state
 *   data-wf-dialog="dialogId"      open the <dialog> with that id (focus returns to this element)
 *   data-wf-close                  close the dialog it is in
 *   data-wf-menu="account|phone"   open/close a menu panel made by WF.shell
 *   aria-disabled="true"           the click is ignored
 *   data-indeterminate             on a checkbox: shown as partly ticked
 */
(function () {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const WF = {};
  window.WF = WF;

  /* ---------- Small helpers ---------- */

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(text) {
    if (text === undefined || text === null) return '';
    return String(text).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  }

  function cx(...parts) {
    return parts.filter(Boolean).join(' ');
  }

  function capitalise(text) {
    const s = String(text);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function attr(name, value) {
    return value === undefined || value === null || value === false ? '' : ` ${name}="${esc(value)}"`;
  }

  function raw(attrs) {
    return attrs ? ' ' + attrs : '';
  }

  let uid = 0;
  function nextId(prefix) {
    uid += 1;
    return `${prefix}-${uid}`;
  }

  /* ---------- Icons (lucide path data, inline SVG) ---------- */

  const ICONS = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    menu: '<path d="M4 12h16"/><path d="M4 18h16"/><path d="M4 6h16"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    tablet: '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><line x1="12" x2="12.01" y1="18" y2="18"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    'circle-user': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-up': '<path d="m18 15-6-6-6 6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'log-out': '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
    'loader-circle': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    'circle-alert': '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    minus: '<path d="M5 12h14"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
    phone: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
    'at-sign': '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    square: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
    'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    'list-checks': '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    'clipboard-check': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
  };

  function icon(name, opts) {
    const o = opts || {};
    const size = o.size || 16;
    const body = ICONS[name] || ICONS.info;
    const a11y = o.label ? `role="img" aria-label="${esc(o.label)}"` : 'aria-hidden="true"';
    return `<svg class="${cx('wf-icon', o.className)}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false" ${a11y}>${body}</svg>`;
  }

  /* Screens that are sections of the one Search page have a first note about that, so their
     own markers are moved up by one. */
  let pinOffset = 0;

  function pinRaw(n) {
    return `<span class="wf-pin" role="img" aria-label="Note ${esc(n)}">${esc(n)}</span>`;
  }

  function pin(n) {
    return pinRaw(Number(n) + pinOffset);
  }

  const SEARCH_SECTIONS = ['new-search', 'estimate', 'running-search', 'results', 'retry', 'website-details'];
  const SECTION_NOTE = 'Section of the one Search page (/search). New search, estimate, progress and results are sections of this one page, in this order, so results are loaded once and never again on another page.';
  const WHOLE_PAGE_NOTE = 'The whole Search page (/search): every section in the order the user sees it. Section of the one Search page.';

  /* ---------- Manifest: every screen and state, in journey order ---------- */

  // [screen id, title, story, [[state id, short label, one-line checklist text], ...]]
  const SCREEN_DEFS = [
    ['sign-in', 'Sign in', 'S-12', [
      ['normal', 'Normal', 'Email and password form with the theme switch'],
      ['wrong-details', 'Wrong details', 'Shows "Email or password is incorrect."'],
      ['unavailable', 'Unavailable', 'Shows "Something went wrong. Please try again."'],
      ['signing-in', 'Signing in', 'Button is busy and shows "Signing in…"'],
    ]],
    ['app-frame', 'App frame', 'S-11', [
      ['top-bar', 'Top bar', 'Top bar with the name, theme switch and account button'],
      ['side-nav', 'Side navigation', 'Home, Search and Earlier searches from 1024 px'],
      ['account-menu', 'Account menu open', 'Account menu with the email and Sign out'],
      ['phone-menu', 'Phone menu panel open', 'Sliding panel with the same three links'],
      ['long-email', 'Very long email', 'A very long email does not break the layout'],
    ]],
    ['home', 'Home', 'S-11', [
      ['default', 'Home', 'Welcome text with links into the search journey'],
    ]],
    ['new-search', 'New search', 'S-3', [
      ['empty', 'Nothing chosen', '25 cities, one category, optional keyword; Check sample is off'],
      ['ready', 'Ready to check', 'A city and a category are chosen; Check sample is on'],
      ['sample-loading', 'Sample loading', 'Sample is being fetched'],
      ['sample', 'Sample shown', 'About 10 names and addresses from the first chosen city, with the Google Maps credit'],
      ['no-businesses', 'No businesses found', '"No businesses found. Try a different category or keyword."'],
      ['sample-failed', 'Sample failed', '"We couldn\'t load a sample right now. Please try again."'],
      ['daily-limit', 'Daily limit reached', '"You\'ve reached today\'s limit for searches. Please try again tomorrow."'],
    ]],
    ['estimate', 'Estimate', 'S-4', [
      ['estimate', 'Estimate', 'A number for each city and "about X of 100 requests"'],
      ['over-limit', 'Over the limit', 'Over-the-limit warning for more than 100 requests'],
      ['over-daily', 'More than left today', 'More requests than remain of today\'s 500'],
      ['invalid-number', 'Invalid number', '"Enter a whole number of 1 or more"'],
      ['start-disabled', 'Start disabled', 'Start is off while the numbers are not valid'],
      ['already-running', 'A search is already running', '"A search is already running."'],
    ]],
    ['running-search', 'Running search', 'S-5', [
      ['running', 'Running', 'Progress for each city and a Stop button'],
      ['stop-dialog', 'Stop dialog', 'Says a stopped search cannot be continued'],
      ['stop-loading', 'Stop dialog loading', 'Stop dialog while stopping'],
      ['stop-failed', 'Stop dialog failed', 'Stop dialog after stopping failed'],
      ['finished', 'Finished', 'Search status: finished'],
      ['stopped', 'Stopped', 'Search status: stopped; found businesses stay'],
      ['ended-100', 'Ended early: 100 requests used', 'Search status: ended early, with its one short reason'],
      ['ended-daily', 'Ended early: daily limit reached', 'Search status: ended early, with its one short reason'],
      ['ended-restart', 'Ended early: interrupted by a restart', 'Search status: ended early, with its one short reason'],
      ['city-statuses', 'City statuses', 'Waiting, searching, done, fewer than asked, failed, not searched'],
      ['failed-marker', 'Failed-city marker', 'The failed-city marker on a search'],
    ]],
    ['results', 'Results', 'S-5', [
      ['by-city', 'City by city', 'Table of 20 per page with Previous/Next and the Google Maps credit'],
      ['page-2', 'Page 2', 'Second page of the table'],
      ['loading', 'Loading', 'Results are loading'],
      ['empty', 'Empty', 'A city with no results'],
      ['daily-used', 'Daily limit used up', 'Only counts show; "Names can be viewed tomorrow."'],
      ['google-problem', 'Temporary Google problem', 'Names cannot be loaded right now'],
      ['no-longer-available', 'No longer available', 'A business that is "no longer available"'],
      ['whole-page', 'Whole page', 'All sections of the Search page together, in order'],
    ]],
    ['retry', 'Retry a failed city', 'S-6', [
      ['retry-button', 'Retry button', 'Retry button only on a failed city'],
      ['retry-running', 'Retry running', 'Searches only what is missing and keeps what was found'],
      ['stop-retry-dialog', 'Stop retry dialog', 'Says this city can be retried again'],
      ['retry-failed', 'Retry failed again', 'The retry failed again'],
      ['no-daily-left', 'No daily requests left', 'Retry is not possible today'],
    ]],
    ['website-details', 'Collect website details', 'S-7', [
      ['ticking', 'Ticking rows', 'Tick businesses in the table'],
      ['select-all', 'Select all 20 on the page', 'Select all chooses only the 20 on the page'],
      ['count-limit', 'Count and limit of 100', 'Selected count against the limit of 100'],
      ['over-limit', 'Over the limit', 'More than 100 selected'],
      ['running', 'Running', 'Progress and a Stop button'],
      ['stopped', 'Stopped', 'Website collection was stopped'],
      ['daily-limit', 'Daily limit reached', 'Today\'s limit was reached'],
      ['ended-early', 'Ended early', 'Website collection ended early'],
      ['already-running', 'Already running', '"A website collection is already running."'],
      ['details-found', 'Details found', 'Email, phone, social links, description, page kind and date'],
      ['no-website', 'No website', 'Business has no website'],
      ['could-not-read', 'Website could not be read', 'Short reason, for example "no contact details were found"'],
      ['not-collected', 'Not collected', 'Details were never collected'],
      ['latest-failed', 'Latest attempt failed', 'Older details stay, shown with their date and a note'],
    ]],
    ['earlier-searches', 'Earlier searches', 'S-8', [
      ['list', 'List', 'Cities, category, keyword, when, one status and the failed-city marker'],
      ['empty', 'Empty list', 'No earlier searches yet'],
      ['loading', 'Loading', 'List is loading'],
      ['running-entry', 'Running entry', 'An entry for a search that is still running'],
      ['failed-marker', 'Failed-city marker', 'An entry with a failed city'],
      ['reopened', 'Reopened search', 'A business Google no longer knows shows "no longer available" and keeps its saved details'],
    ]],
    ['error-pages', 'Error and Not found', 'S-12', [
      ['error', 'Error page', '"Something went wrong. Please try again." with Try again'],
      ['global-error', 'Whole-app error page', '"Something went wrong. Please try again." with Try again'],
      ['not-found', 'Not found', '"Page not found." with Go to Home'],
    ]],
  ];

  WF.MANIFEST = SCREEN_DEFS.map((s) => ({
    id: s[0],
    title: s[1],
    story: s[2],
    states: s[3].map((st) => ({ id: st[0], label: st[1], desc: st[2] })),
  }));

  function findScreen(id) {
    return WF.MANIFEST.find((s) => s.id === id) || null;
  }

  /* ---------- Sample data and the request formula ---------- */

  const CITIES = [
    'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Pune', 'Surat',
    'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal', 'Visakhapatnam', 'Patna', 'Vadodara',
    'Nashik', 'Coimbatore', 'Kochi', 'Chandigarh', 'Ludhiana', 'Agra', 'Madurai',
  ];

  const CATEGORIES = [
    'Restaurants', 'Cafes', 'Clinics', 'Dentists', 'Gyms', 'Pharmacies', 'Beauty salons', 'Hotels',
    'Schools', 'Real estate agencies', 'Car repair', 'Lawyers',
  ];

  const ADJECTIVES = ['Amber', 'Cedar', 'Coral', 'Maple', 'Lotus', 'Indigo', 'Saffron', 'Willow', 'Harbour', 'Meadow', 'Ember', 'Juniper'];
  const NOUNS = ['Kitchen', 'Corner', 'Studio', 'House', 'Point', 'Works', 'Lane', 'Hub', 'Court', 'Place'];
  const ROADS = ['Sample Road', 'Example Marg', 'Demo Street', 'Placeholder Lane', 'Mock Nagar Road', 'Test Chowk'];
  const AREAS = ['Sector 4', 'Ward 12', 'Block C', 'Phase 2', 'Zone 7'];

  function requestsForCity(n) {
    if (!Number.isInteger(n) || n < 1) return 0;
    return n <= 60 ? Math.ceil(n / 20) : 3 * Math.ceil(n / 30);
  }

  function requestsTotal(ns) {
    return (ns || []).reduce((sum, n) => sum + requestsForCity(n), 0);
  }

  // `count` made-up businesses for one page: page 1 starts at the first, page 2 after `count`, and so on.
  function businesses(city, count, page) {
    const p = page && page > 0 ? page : 1;
    const seed = Math.max(0, CITIES.indexOf(city)) * 7;
    const list = [];
    for (let i = 0; i < count; i += 1) {
      const n = (p - 1) * count + i + seed;
      const name = `${ADJECTIVES[n % ADJECTIVES.length]} ${NOUNS[(n * 3 + Math.floor(n / ADJECTIVES.length)) % NOUNS.length]}`;
      const house = 1 + ((n * 7) % 98);
      list.push({
        name,
        address: `${house}, ${ROADS[n % ROADS.length]}, ${AREAS[(n * 2) % AREAS.length]}, ${city}`,
      });
    }
    return list;
  }

  // Made-up contact details for a sample business name. Never a real address or number.
  function contactFor(name, index) {
    const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const n = 10000 + (((index || 0) * 3719 + 1234) % 89999);
    return { email: `hello@${slug}.example`, phone: `+91 90000 ${n}` };
  }

  const MESSAGES = {
    noBusinesses: 'No businesses found. Try a different category or keyword.',
    sampleFailed: "We couldn't load a sample right now. Please try again.",
    dailyLimit: "You've reached today's limit for searches. Please try again tomorrow.",
    aboutRequests: 'about {x} of 100 requests',
    wholeNumber: 'Enter a whole number of 1 or more',
    overLimit: 'This search is over the limit of 100 requests. Lower the numbers or choose fewer cities.',
    searchRunning: 'A search is already running.',
    collectionRunning: 'A website collection is already running.',
    namesTomorrow: 'Names can be viewed tomorrow.',
    noLongerAvailable: 'no longer available',
    signInWrong: 'Email or password is incorrect.',
    generic: 'Something went wrong. Please try again.',
    notFound: 'Page not found.',
  };

  WF.data = {
    CITIES,
    CATEGORIES,
    LIMIT_PER_SEARCH: 100,
    LIMIT_PER_DAY: 500,
    requestsForCity,
    requestsTotal,
    businesses,
    contactFor,
    aboutRequests: (x) => MESSAGES.aboutRequests.replace('{x}', String(x)),
    SEARCH_STATUS: ['running', 'finished', 'stopped', 'ended early'],
    ENDED_REASONS: ['100 requests used', 'daily limit reached', 'interrupted by a restart'],
    CITY_STATUS: ['waiting', 'searching', 'done', 'fewer than asked', 'failed', 'not searched'],
    MESSAGES,
  };

  /* ---------- Shared parts (mirror src/components/ui) ---------- */

  const ui = {};
  WF.ui = ui;

  // button(label, {variant: default|outline|ghost|destructive, disabled, loading, go, link, id,
  //   attrs, icon, iconOnly, block, small, className, type}). `go` = "screen/state". With `link`
  // it renders an <a> (the app's asChild link buttons). Label is plain text.
  ui.button = function (label, opts) {
    const o = opts || {};
    const unavailable = Boolean(o.disabled || o.loading);
    const classes = cx(
      'wf-btn',
      `wf-btn-${o.variant || 'default'}`,
      o.block && 'wf-btn-block',
      o.small && 'wf-btn-sm',
      o.iconOnly && 'wf-icon-btn',
      o.className,
    );
    let lead = '';
    if (o.loading) lead = icon('loader-circle', { size: 16, className: 'wf-spin' });
    else if (o.icon) lead = icon(o.icon, { size: 16 });
    const text = o.iconOnly ? '' : esc(label);
    const common = `${attr('id', o.id)}${o.iconOnly ? attr('aria-label', label) : ''}${o.loading ? ' aria-busy="true"' : ''}${raw(o.attrs)}`;
    if (o.link && o.go) {
      const link = unavailable ? ' aria-disabled="true" tabindex="-1"' : ` href="#/${esc(o.go)}"`;
      return `<a class="${classes}"${link}${common}>${lead}${text}</a>`;
    }
    return `<button type="${o.type || 'button'}" class="${classes}"${unavailable ? ' disabled' : ''}${o.go ? attr('data-wf-go', o.go) : ''}${common}>${lead}${text}</button>`;
  };

  const ALERT_ICONS = { destructive: 'circle-alert', success: 'circle-check', warning: 'triangle-alert', info: 'info', default: 'info' };

  // alert(variant: default|destructive|success|warning|info, html, {icon: false, className, id})
  ui.alert = function (variant, html, opts) {
    const o = opts || {};
    const v = variant === 'danger' || variant === 'error' ? 'destructive' : variant || 'default';
    const lead = o.icon === false ? '' : icon(ALERT_ICONS[v] || 'info', { size: 16 });
    return `<div role="alert" class="${cx('wf-alert', `wf-alert-${v}`, o.className)}"${attr('id', o.id)}>${lead}<div class="wf-alert-body">${html}</div></div>`;
  };

  // badge(variant: neutral|accent|success|warning|danger|outline, text)
  ui.badge = function (variant, text) {
    const v = variant || 'neutral';
    return `<span class="${cx('wf-badge', v !== 'neutral' && `wf-badge-${v}`)}">${esc(text)}</span>`;
  };

  // card(html, {title, description, footer, className, id, headingLevel}); title/description plain text, footer html
  ui.card = function (html, opts) {
    const o = opts || {};
    const level = o.headingLevel || 2;
    const head = o.title || o.description
      ? `<div class="wf-card-head">${o.title ? `<h${level} class="wf-card-title">${esc(o.title)}</h${level}>` : ''}${o.description ? `<p class="wf-card-desc">${esc(o.description)}</p>` : ''}</div>`
      : '';
    const foot = o.footer ? `<div class="wf-card-foot">${o.footer}</div>` : '';
    return `<div class="${cx('wf-card', o.className)}"${attr('id', o.id)}>${head}${html || ''}${foot}</div>`;
  };

  // field(label, inputHtml, {forId, description, error, descId, hint}); label plain text
  ui.field = function (label, inputHtml, opts) {
    const o = opts || {};
    const hint = o.hint ? ` <span class="wf-label-hint">${esc(o.hint)}</span>` : '';
    return `<div class="wf-field"><label class="wf-label"${attr('for', o.forId)}>${esc(label)}${hint}</label>${inputHtml}${o.description ? `<p class="wf-desc"${attr('id', o.descId)}>${esc(o.description)}</p>` : ''}${o.error ? `<p class="wf-error"${attr('id', o.errorId)}>${esc(o.error)}</p>` : ''}</div>`;
  };

  // input({id, name, type, value, placeholder, disabled, invalid, autocomplete, describedBy, attrs, className})
  ui.input = function (opts) {
    const o = opts || {};
    return `<input class="${cx('wf-input', o.className)}" type="${esc(o.type || 'text')}"${attr('id', o.id)}${attr('name', o.name)}${attr('value', o.value)}${attr('placeholder', o.placeholder)}${attr('autocomplete', o.autocomplete)}${attr('aria-describedby', o.describedBy)}${o.invalid ? ' aria-invalid="true"' : ''}${o.disabled ? ' disabled' : ''}${raw(o.attrs)}>`;
  };

  // select({id, name, label, options: [{value,label}|string], value, placeholder, description, error, disabled})
  // Returns the whole field (label, select, hint, error) like the app's Select.
  ui.select = function (opts) {
    const o = opts || {};
    const id = o.id || nextId('wf-select');
    const descId = o.description ? `${id}-desc` : '';
    const errId = o.error ? `${id}-error` : '';
    const describedBy = [descId, errId].filter(Boolean).join(' ');
    const options = (o.options || []).map((item) => (typeof item === 'string' ? { value: item, label: item } : item));
    const placeholder = o.placeholder ? `<option value=""${o.value ? '' : ' selected'}>${esc(o.placeholder)}</option>` : '';
    const list = options
      .map((item) => `<option value="${esc(item.value)}"${item.value === o.value ? ' selected' : ''}${item.disabled ? ' disabled' : ''}>${esc(item.label)}</option>`)
      .join('');
    const control = `<div class="wf-select-wrap"><select class="wf-select" id="${esc(id)}"${attr('name', o.name)}${attr('aria-describedby', describedBy)}${o.error ? ' aria-invalid="true"' : ''}${o.disabled ? ' disabled' : ''}${raw(o.attrs)}>${placeholder}${list}</select>${icon('chevron-down', { size: 16 })}</div>`;
    return ui.field(o.label || '', control, { forId: id, description: o.description, descId, error: o.error, errorId: errId, hint: o.hint });
  };

  // checkbox({id, name, value, label, ariaLabel, checked, indeterminate, disabled, invalid, attrs})
  ui.checkbox = function (opts) {
    const o = opts || {};
    const box = `<span class="wf-cb"><input type="checkbox"${attr('id', o.id)}${attr('name', o.name)}${attr('value', o.value)}${attr('aria-label', o.label ? undefined : o.ariaLabel)}${o.checked ? ' checked' : ''}${o.indeterminate ? ' data-indeterminate' : ''}${o.disabled ? ' disabled' : ''}${o.invalid ? ' aria-invalid="true"' : ''}${raw(o.attrs)}>${icon('check', { size: 12, className: 'wf-cb-check' }).replace('stroke-width="2"', 'stroke-width="3"')}${icon('minus', { size: 12, className: 'wf-cb-minus' }).replace('stroke-width="2"', 'stroke-width="3"')}</span>`;
    if (!o.label) return box;
    return `<label class="wf-cb-label">${box}<span>${esc(o.label)}</span></label>`;
  };

  // checkboxGroup({legend, name, options: [{value,label,disabled}|string], checked: [values], description, error, attrs})
  ui.checkboxGroup = function (opts) {
    const o = opts || {};
    const checked = o.checked || [];
    const items = (o.options || [])
      .map((item) => (typeof item === 'string' ? { value: item, label: item } : item))
      .map((item) => ui.checkbox({ name: o.name, value: item.value, label: item.label, checked: checked.indexOf(item.value) !== -1, disabled: item.disabled, invalid: Boolean(o.error) }))
      .join('');
    return `<fieldset class="wf-checkgroup"${raw(o.attrs)}><legend class="wf-legend">${esc(o.legend)}</legend>${o.description ? `<p class="wf-desc">${esc(o.description)}</p>` : ''}<div class="wf-checkgroup-grid">${items}</div>${o.error ? `<p class="wf-error">${esc(o.error)}</p>` : ''}</fieldset>`;
  };

  // emptyState({title, description, action (html), icon (name), headingLevel})
  ui.emptyState = function (opts) {
    const o = opts || {};
    const level = o.headingLevel || 2;
    return `<div class="wf-empty"><div class="wf-empty-icon">${icon(o.icon || 'inbox', { size: 24 })}</div><h${level} class="wf-empty-title">${esc(o.title)}</h${level}><p class="wf-empty-desc">${esc(o.description)}</p>${o.action ? `<div class="wf-empty-action">${o.action}</div>` : ''}</div>`;
  };

  // skeleton('wf-h-4 wf-w-60'): a placeholder shape
  ui.skeleton = function (cls) {
    return `<div class="${cx('wf-skel', cls)}" aria-hidden="true"></div>`;
  };

  // loadingRegion(label, html): announces loading once; the shapes inside are hidden from screen readers
  ui.loadingRegion = function (label, html) {
    return `<div role="status" aria-live="polite"><span class="wf-sr">${esc(label || 'Loading…')}</span><div aria-hidden="true">${html || ''}</div></div>`;
  };

  // table({label, head: [text | {html, className}], rows: [[html | {html, className}] | {cells, selected}]})
  // A wide table scrolls inside its own focusable area.
  ui.table = function (opts) {
    const o = opts || {};
    const th = (h) => {
      const item = typeof h === 'string' ? { text: h } : h;
      const content = item.html !== undefined ? item.html : esc(item.text);
      return `<th scope="col"${item.className ? attr('class', item.className) : ''}>${content}</th>`;
    };
    const td = (c) => {
      const item = typeof c === 'string' ? { html: c } : c;
      return `<td${item.className ? attr('class', item.className) : ''}>${item.html}</td>`;
    };
    const body = (o.rows || [])
      .map((row) => {
        const r = Array.isArray(row) ? { cells: row } : row;
        return `<tr${r.selected ? ' data-state="selected"' : ''}>${r.cells.map(td).join('')}</tr>`;
      })
      .join('');
    return `<div class="wf-table-wrap" role="region" aria-label="${esc(o.label)}" tabindex="0"><table class="wf-table"><thead><tr>${(o.head || []).map(th).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
  };

  // progress({value, max, label}); leave value out for "in progress, amount unknown"
  ui.progress = function (opts) {
    const o = opts || {};
    const max = o.max || 100;
    const determinate = typeof o.value === 'number' && isFinite(o.value);
    const value = determinate ? Math.min(Math.max(o.value, 0), max) : null;
    const percent = determinate ? (value / max) * 100 : 0;
    return `<div class="wf-progress" role="progressbar" aria-label="${esc(o.label || 'Progress')}" aria-valuemin="0" aria-valuemax="${max}"${determinate ? ` aria-valuenow="${value}"` : ''} data-state="${determinate ? 'determinate' : 'indeterminate'}"><div class="wf-progress-bar"${determinate ? ` style="transform:translateX(-${100 - percent}%)"` : ''}></div></div>`;
  };

  // confirmDialog({id, title, body (html), confirmLabel, cancelLabel, confirmGo, state, errorText, open})
  // state: idle | loading | failed. `open: true` shows it as soon as the state is drawn.
  ui.confirmDialog = function (opts) {
    const o = opts || {};
    const state = o.state || 'idle';
    const titleId = `${o.id}-title`;
    const descId = `${o.id}-desc`;
    const loading = state === 'loading';
    const failed = state === 'failed';
    const cancel = `<button type="button" class="wf-btn wf-btn-outline" data-wf-close data-wf-autofocus${loading ? ' aria-disabled="true"' : ''}>${esc(o.cancelLabel || 'Cancel')}</button>`;
    const confirm = `<button type="button" class="wf-btn wf-btn-default"${o.confirmGo ? attr('data-wf-go', o.confirmGo) : ' data-wf-close'}${loading ? ' aria-disabled="true" aria-busy="true"' : ''}>${loading ? icon('loader-circle', { size: 16, className: 'wf-spin' }) : ''}${esc(o.confirmLabel || 'Confirm')}</button>`;
    return `<dialog id="${esc(o.id)}" class="wf-dialog" role="alertdialog" aria-labelledby="${esc(titleId)}" aria-describedby="${esc(descId)}" data-state="${state}"${o.open ? ' data-wf-open' : ''}><div class="wf-dialog-body"><div class="wf-stack-sm"><h2 id="${esc(titleId)}" class="wf-dialog-title">${esc(o.title)}</h2><div id="${esc(descId)}" class="wf-dialog-desc">${o.body || ''}</div></div>${failed ? ui.alert('destructive', esc(o.errorText || MESSAGES.generic), { icon: false }) : ''}<div class="wf-dialog-actions">${cancel}${confirm}</div></div></dialog>`;
  };

  const STATUS_STYLE = {
    running: ['accent', 'loader-circle', true],
    finished: ['success', 'circle-check'],
    stopped: ['neutral', 'square'],
    'ended early': ['warning', 'triangle-alert'],
    waiting: ['neutral', 'clock'],
    searching: ['accent', 'loader-circle', true],
    done: ['success', 'check'],
    'fewer than asked': ['warning', 'triangle-alert'],
    failed: ['danger', 'circle-alert'],
    'not searched': ['outline', 'minus'],
  };

  // statusBadge(kind, text): kind is one of the search or city statuses; text defaults to the kind.
  // An icon always goes with the colour, so status never relies on colour alone.
  ui.statusBadge = function (kind, text) {
    const style = STATUS_STYLE[kind] || ['neutral', 'info'];
    const variant = style[0];
    return `<span class="${cx('wf-badge', variant !== 'neutral' && `wf-badge-${variant}`)}">${icon(style[1], { size: 12, className: style[2] ? 'wf-spin' : '' })}${esc(text || capitalise(kind))}</span>`;
  };

  // failedCityMarker(text): text defaults to the proposed wording "Failed city"
  ui.failedCityMarker = function (text) {
    return `<span class="wf-marker">${icon('circle-alert', { size: 12 })}${esc(text || 'Failed city')}</span>`;
  };

  ui.googleCredit = function () {
    return '<p class="wf-credit">Google Maps</p>';
  };

  ui.sampleDataTag = function (text) {
    return `<span class="wf-sample-tag">${icon('info', { size: 12 })}${esc(text || 'Sample data')}</span>`;
  };

  // pager({page, pages, summary, prevGo, nextGo, label}): Previous / Next with the page position
  ui.pager = function (opts) {
    const o = opts || {};
    const page = o.page || 1;
    const pages = o.pages || 1;
    return `<nav class="wf-pager" aria-label="${esc(o.label || 'Pages')}"><p class="wf-text-sm wf-text-muted wf-tabular">${esc(o.summary || `Page ${page} of ${pages}`)}</p><div class="wf-row">${ui.button('Previous', { variant: 'outline', icon: 'chevron-left', disabled: page <= 1, go: o.prevGo })}${ui.button('Next', { variant: 'outline', disabled: page >= pages, go: o.nextGo }).replace('</button>', `${icon('chevron-right', { size: 16 })}</button>`)}</div></nav>`;
  };

  // resultsTable({city, page, rows: [{name, address, unavailable}], selectable, selected: [row indexes], websiteColumn})
  // websiteColumn: true (a "Not collected" badge per row) or an array of html, one per row.
  // Business names and addresses are Google data. Website details are a separate column.
  ui.resultsTable = function (opts) {
    const o = opts || {};
    const rows = o.rows || [];
    const selected = o.selected || [];
    const head = [];
    if (o.selectable) {
      const all = rows.length > 0 && selected.length === rows.length;
      head.push({
        html: ui.checkbox({ ariaLabel: `Select all ${rows.length} on this page`, checked: all, indeterminate: selected.length > 0 && !all, attrs: 'data-wf-select-all' }),
        className: 'wf-col-check',
      });
    }
    head.push('Name', 'Address');
    if (o.websiteColumn) head.push({ html: 'Website details', className: 'wf-col-website' });
    const body = rows.map((row, i) => {
      const cells = [];
      const isSelected = selected.indexOf(i) !== -1;
      if (o.selectable) {
        cells.push({ html: ui.checkbox({ ariaLabel: `Select ${row.name}`, checked: isSelected, attrs: 'data-wf-row' }), className: 'wf-col-check' });
      }
      cells.push(`<span class="wf-biz-name">${esc(row.name)}</span>`);
      cells.push(row.unavailable
        ? `<span class="wf-text-muted">${esc(MESSAGES.noLongerAvailable)}</span>`
        : esc(row.address));
      if (o.websiteColumn) {
        const custom = Array.isArray(o.websiteColumn) ? o.websiteColumn[i] : '';
        cells.push(custom || ui.badge('outline', 'Not collected'));
      }
      return { cells, selected: isSelected };
    });
    return ui.table({ label: `${o.city ? `${o.city}: ` : ''}businesses, page ${o.page || 1}`, head, rows: body });
  };

  // websiteDetails({kind: found|no-website|could-not-read|not-collected|latest-failed,
  //   email, phone, social: [{network, handle}], description, pageKind: Home|Contact|About, date, reason})
  // Website details are drawn apart from Google data (own tinted block) and never show a website link.
  // Wording not given in the stories is proposed wording.
  ui.websiteDetails = function (opts) {
    const o = opts || {};
    const kind = o.kind || 'not-collected';
    const rowHtml = (iconName, html) => `<div class="wf-wd-row">${icon(iconName, { size: 14 })}<span>${html}</span></div>`;
    const foundRows = () => {
      const rows = [];
      if (o.email) rows.push(rowHtml('mail', esc(o.email)));
      if (o.phone) rows.push(rowHtml('phone', esc(o.phone)));
      if (o.social && o.social.length) {
        rows.push(rowHtml('at-sign', o.social.map((s) => `${esc(s.network)} ${esc(s.handle)}`).join(' · ')));
      }
      if (o.description) rows.push(rowHtml('file-text', esc(o.description)));
      if (o.pageKind) rows.push(rowHtml('layout', `Found on the ${esc(o.pageKind)} page`));
      if (o.date) rows.push(rowHtml('calendar', `Collected ${esc(o.date)}`));
      return rows.join('');
    };
    let badge;
    let inner;
    if (kind === 'found') {
      badge = ui.badge('success', 'Details found');
      inner = foundRows();
    } else if (kind === 'no-website') {
      badge = ui.badge('neutral', 'No website');
      inner = rowHtml('ban', 'Google lists no website for this business.');
    } else if (kind === 'could-not-read') {
      badge = ui.badge('danger', 'Website could not be read');
      inner = rowHtml('circle-alert', `Reason: ${esc(o.reason || 'no contact details were found')}`);
    } else if (kind === 'latest-failed') {
      badge = ui.badge('warning', 'Latest attempt failed');
      inner = rowHtml('triangle-alert', `The latest attempt failed. Showing older details${o.date ? ` from ${esc(o.date)}` : ''}.`) + foundRows();
    } else {
      badge = ui.badge('outline', 'Not collected');
      inner = rowHtml('clock', 'Details have not been collected yet.');
    }
    return `<div class="wf-wd" data-kind="${esc(kind)}"><div class="wf-wd-head"><span class="wf-wd-title">Website details</span>${badge}</div><div class="wf-text-xs wf-wd-muted">From the business's own website, not from Google.</div><div class="wf-wd-rows">${inner}</div></div>`;
  };

  // themeSwitch(className): the app's Light / Dark / System switch; it changes the whole wireframe
  ui.themeSwitch = function (className) {
    const name = nextId('wf-theme');
    const current = root.getAttribute('data-theme') || 'light';
    const options = [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'monitor']];
    return `<fieldset class="${cx('wf-seg', 'wf-seg-theme', className)}"><legend class="wf-sr">Theme</legend>${options
      .map((opt) => `<label><input class="wf-sr" type="radio" name="${name}" value="${opt[0]}" data-wf-theme="${opt[0]}"${current === opt[0] ? ' checked' : ''}>${icon(opt[2], { size: 16 })}<span class="wf-sr">${opt[1]}</span></label>`)
      .join('')}</fieldset>`;
  };

  // statusScreen({title, action (html)}): the card used by the error and Not found pages
  ui.statusScreen = function (opts) {
    const o = opts || {};
    return `<main class="wf-center" tabindex="-1"><div class="wf-status-card"><h1 class="wf-status-title">${esc(o.title)}</h1>${o.action || ''}</div></main>`;
  };

  /* ---------- App frame (mirrors src/components/layout) ---------- */

  const NAV_ITEMS = [
    ['home', 'Home', 'home', 'home/default'],
    ['search', 'Search', 'search', 'new-search/empty'],
    ['earlier', 'Earlier searches', 'history', 'earlier-searches/list'],
  ];

  // shell(contentHtml, {active: home|search|earlier, email, menu: none|account|phone})
  WF.shell = function (content, opts) {
    const o = opts || {};
    const active = o.active || 'home';
    const email = o.email || 'asha.rao@example.com';
    const menu = o.menu || 'none';
    const nav = `<ul class="wf-navlist">${NAV_ITEMS.map((item) => `<li><a class="wf-navlink" href="#/${item[3]}"${active === item[0] ? ' aria-current="page"' : ''}>${icon(item[2], { size: 16 })}${esc(item[1])}</a></li>`).join('')}</ul>`;
    const phoneOpen = menu === 'phone';
    const accountOpen = menu === 'account';
    const hint = phoneOpen
      ? `<div class="wf-only-lg wf-hint">${ui.alert('info', 'The phone menu panel only exists below 1024 px. Choose the Tablet or Phone width to see it.')}</div>`
      : '';
    return `<div class="wf-app" data-menu="${esc(menu)}">
      <header class="wf-topbar">
        <div class="wf-topbar-left">
          <button type="button" class="wf-btn wf-btn-ghost wf-icon-btn wf-nav-toggle" aria-label="Open navigation" aria-expanded="${phoneOpen}" aria-controls="wf-phone-panel" data-wf-menu="phone">${icon('menu', { size: 20 })}</button>
          <span class="wf-topbar-name">test-g</span>
        </div>
        <div class="wf-topbar-right">
          ${ui.themeSwitch()}
          <button type="button" class="wf-btn wf-btn-ghost wf-account-btn" aria-label="Account menu for ${esc(email)}" aria-haspopup="menu" aria-expanded="${accountOpen}" data-wf-menu="account">${icon('circle-user', { size: 16 })}<span class="wf-account-email">${esc(email)}</span>${icon('chevron-down', { size: 16 })}</button>
        </div>
      </header>
      <div class="wf-body">
        <aside class="wf-side"><nav aria-label="Main">${nav}</nav></aside>
        <main class="wf-main" tabindex="-1" id="wf-app-main">${hint}${content || ''}</main>
      </div>
      <div class="wf-phone-panel" id="wf-phone-panel" role="dialog" aria-modal="true" aria-label="Navigation" data-wf-menu-panel="phone"${phoneOpen ? '' : ' hidden'}>
        <div class="wf-phone-backdrop" data-wf-menu-backdrop></div>
        <div class="wf-phone-sheet"><nav aria-label="Main">${nav}</nav></div>
      </div>
      <div class="wf-menu" role="menu" aria-label="Account menu" data-wf-menu-panel="account"${accountOpen ? '' : ' hidden'}>
        <div class="wf-menu-label" title="${esc(email)}">${esc(email)}</div>
        <div class="wf-menu-sep" role="separator"></div>
        <button type="button" class="wf-menu-item" role="menuitem" data-wf-go="sign-in/normal">${icon('log-out', { size: 16 })}Sign out</button>
      </div>
    </div>`;
  };

  /* ---------- Navigation ---------- */

  const screens = {};
  let pendingFocus = null; // 'canvas' | 'title' | null: where focus goes after the next draw

  function go(screenId, stateId) {
    const target = `#/${screenId || ''}${stateId ? `/${stateId}` : ''}`;
    if (window.location.hash === target) render();
    else window.location.hash = target;
  }

  WF.go = go;
  WF.esc = esc;
  WF.icon = icon;
  WF.pin = pin;

  WF.sections = {};

  WF.registerScreen = function (def) {
    if (def && def.id) screens[def.id] = def;
  };

  function parseRoute() {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const def = findScreen(parts[0]);
    if (!def) return { def: null, stateId: '' };
    const known = def.states.some((s) => s.id === parts[1]);
    return { def, stateId: known ? parts[1] : def.states[0].id };
  }

  /* ---------- Dialogs (native <dialog>) ---------- */

  const openers = {};

  function dialogFocusables(dialog) {
    return Array.from(dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((el) => !el.hasAttribute('disabled'));
  }

  WF.dialog = {
    open(id, trigger) {
      const dialog = doc.getElementById(id);
      if (!dialog || typeof dialog.showModal !== 'function' || dialog.open) return;
      openers[id] = trigger || doc.activeElement;
      dialog.showModal();
      const first = dialog.querySelector('[data-wf-autofocus]') || dialogFocusables(dialog)[0];
      if (first) first.focus();
    },
    close(id) {
      const dialog = doc.getElementById(id);
      if (dialog && dialog.open) dialog.close();
    },
  };

  function restoreAfterDialog(dialog) {
    const opener = openers[dialog.id];
    delete openers[dialog.id];
    const canvas = doc.getElementById('wf-canvas');
    if (opener && opener.isConnected && !opener.disabled && opener.getAttribute('aria-disabled') !== 'true') opener.focus();
    else if (canvas) canvas.focus();
  }

  // `close` and `cancel` do not bubble, so listen while the event travels down.
  doc.addEventListener('close', (event) => {
    const dialog = event.target;
    if (dialog instanceof HTMLDialogElement && dialog.classList.contains('wf-dialog')) restoreAfterDialog(dialog);
  }, true);

  doc.addEventListener('cancel', (event) => {
    const dialog = event.target;
    if (dialog instanceof HTMLDialogElement && dialog.getAttribute('data-state') === 'loading') event.preventDefault();
  }, true);

  /* ---------- Menus made by WF.shell (account menu, phone menu panel) ---------- */

  function menuParts(kind) {
    const canvas = doc.getElementById('wf-canvas');
    if (!canvas) return null;
    const panel = canvas.querySelector(`[data-wf-menu-panel="${kind}"]`);
    const button = canvas.querySelector(`[data-wf-menu="${kind}"]`);
    return panel && button ? { panel, button } : null;
  }

  function openMenu(kind) {
    const parts = menuParts(kind);
    if (!parts) return;
    const other = kind === 'account' ? 'phone' : 'account';
    closeMenu(other, false);
    parts.panel.hidden = false;
    parts.button.setAttribute('aria-expanded', 'true');
    const first = kind === 'account' ? parts.panel.querySelector('[role="menuitem"]') : parts.panel.querySelector('a[href]');
    if (first) first.focus();
  }

  function closeMenu(kind, restoreFocus) {
    const parts = menuParts(kind);
    if (!parts || parts.panel.hidden) return;
    parts.panel.hidden = true;
    parts.button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) parts.button.focus();
  }

  function openMenuKind() {
    return ['account', 'phone'].find((kind) => {
      const parts = menuParts(kind);
      return parts && !parts.panel.hidden;
    });
  }

  /* ---------- Toolbar: theme and width ---------- */

  function setTheme(choice) {
    root.setAttribute('data-theme', choice);
    syncControls();
  }

  const WIDTHS = { desktop: 1280, tablet: 768, phone: 320 };

  function setWidth(key) {
    root.setAttribute('data-width', key);
    syncControls();
    updateWidthHint();
  }

  function syncControls() {
    const theme = root.getAttribute('data-theme');
    const width = root.getAttribute('data-width');
    doc.querySelectorAll('input[data-wf-theme]').forEach((input) => {
      input.checked = input.getAttribute('data-wf-theme') === theme;
    });
    doc.querySelectorAll('input[data-wf-width]').forEach((input) => {
      input.checked = input.getAttribute('data-wf-width') === width;
    });
  }

  WF.setTheme = setTheme;
  WF.setWidth = setWidth;

  function updateWidthHint() {
    const hint = doc.getElementById('wf-width-hint');
    const canvas = doc.getElementById('wf-canvas');
    if (!hint || !canvas) return;
    const target = WIDTHS[root.getAttribute('data-width')] || 1280;
    const actual = Math.round(canvas.getBoundingClientRect().width);
    hint.textContent = actual < target - 1 ? `Shown at ${actual} px because this window is narrower than ${target} px.` : '';
  }

  /* ---------- Selection helper for tables with tick boxes ---------- */

  // bindSelection(rootEl, {onChange(selectedCount, rowCount)}): wires input[data-wf-row] and
  // input[data-wf-select-all] (made by ui.resultsTable). "Select all" ticks only the rows drawn.
  WF.bindSelection = function (rootEl, opts) {
    const o = opts || {};
    const all = rootEl.querySelector('input[data-wf-select-all]');
    const rows = Array.from(rootEl.querySelectorAll('input[data-wf-row]'));
    function update() {
      const count = rows.filter((r) => r.checked).length;
      if (all) {
        all.checked = rows.length > 0 && count === rows.length;
        all.indeterminate = count > 0 && count < rows.length;
      }
      rows.forEach((r) => {
        const tr = r.closest('tr');
        if (!tr) return;
        if (r.checked) tr.setAttribute('data-state', 'selected');
        else tr.removeAttribute('data-state');
      });
      if (o.onChange) o.onChange(count, rows.length);
    }
    rows.forEach((r) => r.addEventListener('change', update));
    if (all) {
      all.addEventListener('change', () => {
        rows.forEach((r) => {
          r.checked = all.checked;
        });
        update();
      });
    }
    update();
  };

  /* ---------- Drawing: index and screens ---------- */

  const STORE_KEY = 'wf-checklist-v1';

  function loadTicks() {
    try {
      const saved = window.localStorage.getItem(STORE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }

  function saveTicks(ticks) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(ticks));
    } catch {
      /* Saving is a convenience only. */
    }
  }

  const FLOW = [
    ['sign-in/normal', 'Sign in', 'S-12', ''],
    ['new-search/empty', 'New search', 'S-3', ''],
    ['new-search/sample', 'Sample', 'S-3', ''],
    ['estimate/estimate', 'Estimate', 'S-4', ''],
    ['running-search/running', 'Running search', 'S-5', ''],
    ['results/by-city', 'Results', 'S-5', ''],
    ['retry/retry-button', 'Retry a failed city', 'S-6', 'only if a city failed'],
    ['website-details/ticking', 'Collect website details', 'S-7', ''],
    ['earlier-searches/list', 'Earlier searches', 'S-8', ''],
  ];

  function flowHtml() {
    return `<ol class="wf-flow" aria-label="Main flow">${FLOW.map((step, i) => {
      const last = i === FLOW.length - 1;
      const arrows = last ? '' : `<span class="wf-flow-arrow wf-flow-arrow-v">${icon('arrow-down', { size: 18 })}</span><span class="wf-flow-arrow wf-flow-arrow-h">${icon('arrow-right', { size: 18 })}</span>`;
      return `<li><a class="${cx('wf-node', step[3] && 'wf-node-dashed')}" href="#/${step[0]}"><span class="wf-node-n">${i + 1}</span><span><span class="wf-node-title">${esc(step[1])}</span><span class="wf-node-sub">${esc(step[2])}${step[3] ? ` · ${esc(step[3])}` : ''}</span></span></a>${arrows}</li>`;
    }).join('')}</ol>`;
  }

  function mapHtml() {
    return `<div class="wf-map">${WF.MANIFEST.map((s, i) => `<section class="wf-map-card" aria-labelledby="map-${s.id}">
      <div class="wf-map-top"><span class="wf-map-n">${i + 1}</span><h3 class="wf-map-title" id="map-${s.id}"><a href="#/${s.id}/${s.states[0].id}">${esc(s.title)}</a></h3><span class="wf-story">${esc(s.story)}</span></div>
      <p class="wf-text-sm wf-text-muted">${s.states.length} ${s.states.length === 1 ? 'state' : 'states'}</p>
      <div class="wf-chips">${s.states.map((st) => `<a class="wf-chip" href="#/${s.id}/${st.id}">${esc(st.label)}</a>`).join('')}</div>
    </section>`).join('')}</div>`;
  }

  function checklistHtml(ticks) {
    const total = WF.MANIFEST.reduce((n, s) => n + s.states.length, 0);
    const done = Object.keys(ticks).filter((k) => ticks[k]).length;
    const groups = WF.MANIFEST.map((s) => `<div class="wf-check-group"><h3>${esc(s.title)} <span class="wf-story">${esc(s.story)}</span></h3><ul class="wf-check-list">${s.states.map((st) => {
      const key = `${s.id}/${st.id}`;
      const id = `tick-${s.id}-${st.id}`;
      return `<li><div class="wf-check-item"><span class="wf-cb"><input type="checkbox" id="${id}" data-wf-tick="${key}"${ticks[key] ? ' checked' : ''} aria-label="${esc(`${s.title}: ${st.label}`)}">${icon('check', { size: 12, className: 'wf-cb-check' }).replace('stroke-width="2"', 'stroke-width="3"')}</span><span><a href="#/${key}">${esc(st.label)}</a><span class="wf-check-desc">${esc(st.desc)}</span></span></div></li>`;
    }).join('')}</ul></div>`).join('');
    return `<div class="wf-row wf-row-between"><p class="wf-text-sm wf-tabular" role="status" id="wf-tick-count">${done} of ${total} states ticked</p>${ui.button('Clear ticks', { variant: 'outline', small: true, attrs: 'data-wf-clear-ticks' })}</div>${groups}`;
  }

  function indexNotes() {
    return [
      'Toolbar: the Light/Dark switch and the Desktop (1280), Tablet (768) and Phone (320) buttons apply to every screen.',
      'Main flow: the order a user moves through the app. Each box opens its screen. Retry only appears when a city failed.',
      'Screen map: every screen in journey order with its source story. Each chip opens one state of that screen.',
      'Approved facts: the limits and the request formula used on every screen. The check table is worked out live.',
      'Checklist: one line per state so a reviewer can tick each one off. Ticks are kept only in this browser.',
      'The rule: build every screen from this wireframe. If a screen must differ, change the wireframe first. Product rules, limits and security still come from the approved stories.',
      'All businesses, addresses, emails and phone numbers are made up (sample data). There are no ratings, no real Google content and no website links. The Google credit is the plain text "Google Maps".',
    ];
  }

  function indexHtml() {
    const ticks = loadTicks();
    const total = WF.MANIFEST.reduce((n, s) => n + s.states.length, 0);
    const check = [10, 60, 61, 100, 990, 991].map((n) => [`${n}`, `${requestsForCity(n)}`]);
    const facts = [
      [`${CITIES.length}`, 'cities, India only'],
      [`${CATEGORIES.length}`, 'categories, one per search'],
      ['100', 'requests per search'],
      ['500', 'requests per user per day'],
      ['Midnight', 'India time: when the day resets'],
    ];
    return `<div class="wf-view">
      <section class="wf-hero" aria-labelledby="wf-index-title">
        <h1 id="wf-index-title" tabindex="-1">test-g wireframe</h1>
        <p class="wf-hero-lead">A clickable picture of every screen and state before it is built. It opens from a double-click with no server, no build step and no internet. ${WF.MANIFEST.length} screens, ${total} states. Use the toolbar above for Light/Dark and the width. ${pin(1)}</p>
        ${ui.alert('info', 'Build every screen from <strong>docs/wireframes/index.html</strong>: its layout, parts, states and wording. If a screen must differ, change the wireframe first. Product rules, limits and security still come from the approved stories. ' + pin(6))} 
        <p class="wf-text-sm wf-text-muted">Pick a screen below, then use <strong>State</strong> to move between its states. The numbered markers on the screen match the notes. Press <kbd>Esc</kbd> to close a dialog or menu. The app's own font (Geist) is used when it is installed; otherwise the system font is shown. ${pin(7)}</p>
      </section>
      <section class="wf-section" aria-labelledby="wf-flow-h"><h2 class="wf-h2" id="wf-flow-h">Main flow ${pin(2)}</h2>${flowHtml()}</section>
      <section class="wf-section" aria-labelledby="wf-map-h"><h2 class="wf-h2" id="wf-map-h">All screens, in journey order ${pin(3)}</h2>${mapHtml()}</section>
      <section class="wf-section" aria-labelledby="wf-facts-h"><h2 class="wf-h2" id="wf-facts-h">Approved facts ${pin(4)}</h2>
        <div class="wf-facts">${facts.map((f) => `<div class="wf-fact"><span class="wf-fact-value">${esc(f[0])}</span><span class="wf-fact-label">${esc(f[1])}</span></div>`).join('')}</div>
        <p class="wf-text-sm">One city: up to 60 businesses = number / 20, rounded up; above 60 = 3 x (number / 30, rounded up). The total is the sum.</p>
        ${ui.table({ label: 'Request formula check', head: ['Businesses asked for (one city)', 'Requests'], rows: check })}
      </section>
      <section class="wf-section" aria-labelledby="wf-check-h"><h2 class="wf-h2" id="wf-check-h">Checklist ${pin(5)}</h2><div id="wf-checklist">${checklistHtml(ticks)}</div></section>
    </div>`;
  }

  function notesHtml(story, notes) {
    const items = (notes || []).map((text, i) => `<li>${pinRaw(i + 1)}<span>${esc(text).replace(/proposed wording/gi, '<mark class="wf-proposed">$&</mark>')}</span></li>`).join('');
    return `<div class="wf-notes-head"><h2 class="wf-h2" id="wf-notes-h">Notes</h2>${story ? `<span class="wf-story">Story ${esc(story)}</span>` : ''}</div>${items ? `<ol class="wf-notes-list" role="list">${items}</ol>` : '<p class="wf-text-sm wf-text-muted">No notes for this state yet.</p>'}`;
  }

  function placeholderHtml(title, message) {
    return `<div class="wf-main">${ui.emptyState({ title, description: message, icon: 'layout' })}</div>`;
  }

  let currentScreen = null;

  function showIndex(main) {
    currentScreen = null;
    pinOffset = 0;
    main.classList.add('wf-has-notes');
    main.innerHTML = `${indexHtml()}<aside class="wf-notes" aria-labelledby="wf-notes-h">${notesHtml('', indexNotes())}</aside>`;
    doc.title = 'test-g wireframe';
    announce('Index of all screens');
  }

  function screenSkeleton(def) {
    return `<div class="wf-view">
      <nav class="wf-crumbs" aria-label="Breadcrumb"><a href="#/">Index</a><span aria-hidden="true">/</span><span>${esc(def.title)}</span></nav>
      <div class="wf-head">
        <div class="wf-head-title"><h1 class="wf-page-title" id="wf-title" tabindex="-1">${esc(def.title)}</h1><span class="wf-story" title="The approved story this screen comes from">Story ${esc(def.story)}</span></div>
        <div class="wf-picker">
          <label class="wf-label" for="wf-state">State</label>
          <button type="button" class="wf-btn wf-btn-outline wf-icon-btn" id="wf-prev" aria-label="Previous state">${icon('chevron-left', { size: 16 })}</button>
          <div class="wf-select-wrap"><select class="wf-select" id="wf-state">${def.states.map((s, i) => `<option value="${s.id}">${i + 1}. ${esc(s.label)}</option>`).join('')}</select>${icon('chevron-down', { size: 16 })}</div>
          <button type="button" class="wf-btn wf-btn-outline wf-icon-btn" id="wf-next" aria-label="Next state">${icon('chevron-right', { size: 16 })}</button>
        </div>
      </div>
      <div class="wf-bar"><label class="wf-pins-toggle"><span class="wf-cb"><input type="checkbox" id="wf-pins"${root.getAttribute('data-pins') === 'off' ? '' : ' checked'}>${icon('check', { size: 12, className: 'wf-cb-check' }).replace('stroke-width="2"', 'stroke-width="3"')}</span><span>Show note markers</span></label><span class="wf-tabular" id="wf-pos"></span><span id="wf-width-hint" class="wf-text-xs"></span></div>
      <div class="wf-device"><div class="wf-canvas" id="wf-canvas" role="region" aria-label="${esc(def.title)} wireframe" tabindex="-1"></div></div>
    </div>
    <aside class="wf-notes" aria-labelledby="wf-notes-h" id="wf-notes"></aside>`;
  }

  function announce(text) {
    const live = doc.getElementById('wf-live');
    if (live) live.textContent = text;
  }

  function drawScreen(def, stateId) {
    const canvas = doc.getElementById('wf-canvas');
    const reg = screens[def.id];
    const state = def.states.find((s) => s.id === stateId);
    let html;
    let notes;
    const isSection = SEARCH_SECTIONS.indexOf(def.id) !== -1;
    pinOffset = isSection ? 1 : 0;
    if (!reg) {
      html = placeholderHtml(`${def.title} is not loaded`, 'This screen file did not register itself, so there is nothing to show yet.');
      notes = ['This screen is not available in this build of the wireframe.'];
    } else {
      try {
        html = reg.render(stateId);
        notes = reg.notes ? reg.notes(stateId) : [];
      } catch (error) {
        html = placeholderHtml('This state could not be drawn', error && error.message ? error.message : 'Unknown problem.');
        notes = ['This state failed to draw. See the message on the screen.'];
      }
    }
    if (isSection) notes = [stateId === 'whole-page' ? WHOLE_PAGE_NOTE : SECTION_NOTE].concat(notes);
    canvas.innerHTML = html;
    canvas.querySelectorAll('input[data-indeterminate]').forEach((input) => {
      input.indeterminate = true;
    });
    if (reg && reg.afterRender) {
      try {
        reg.afterRender(canvas, stateId);
      } catch (error) {
        canvas.insertAdjacentHTML('afterbegin', ui.alert('destructive', `afterRender failed: ${esc(error && error.message)}`));
      }
    }
    doc.getElementById('wf-notes').innerHTML = notesHtml(def.story, notes);
    const select = doc.getElementById('wf-state');
    select.value = stateId;
    const index = def.states.findIndex((s) => s.id === stateId);
    doc.getElementById('wf-prev').disabled = index <= 0;
    doc.getElementById('wf-next').disabled = index >= def.states.length - 1;
    doc.getElementById('wf-pos').textContent = `${index + 1} of ${def.states.length}`;
    const label = state ? state.label : stateId;
    doc.title = `${def.title}: ${label} · test-g wireframe`;
    announce(`${def.title}, state ${label}`);
    // Dialogs that belong to the chosen state open straight away.
    canvas.querySelectorAll('dialog[data-wf-open]').forEach((dialog) => {
      WF.dialog.open(dialog.id, canvas.querySelector(`[data-wf-dialog="${dialog.id}"]`));
    });
    updateWidthHint();
  }

  function render() {
    const main = doc.getElementById('wf-main');
    if (!main) return;
    const route = parseRoute();
    const focusMode = pendingFocus;
    pendingFocus = null;
    if (!route.def) {
      const wasScreen = currentScreen !== null;
      showIndex(main);
      if (wasScreen) window.scrollTo(0, 0);
      if (focusMode) doc.getElementById('wf-index-title').focus();
      return;
    }
    const changedScreen = currentScreen !== route.def.id;
    if (changedScreen) {
      currentScreen = route.def.id;
      main.classList.add('wf-has-notes');
      main.innerHTML = screenSkeleton(route.def);
      window.scrollTo(0, 0);
    }
    drawScreen(route.def, route.stateId);
    if (focusMode && changedScreen) doc.getElementById('wf-title').focus();
    else if (focusMode === 'canvas') doc.getElementById('wf-canvas').focus();
    else if (focusMode === 'title') doc.getElementById('wf-title').focus();
  }

  /* ---------- Events ---------- */

  function onClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    // An aria-disabled control does nothing (it stays focusable, like the app's).
    if (target.closest('[aria-disabled="true"]')) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (target.closest('.wf-skip')) {
      event.preventDefault();
      const main = doc.getElementById('wf-main');
      const first = main && main.querySelector('h1');
      if (first) first.focus();
      return;
    }

    const closer = target.closest('[data-wf-close]');
    if (closer) {
      const dialog = closer.closest('dialog');
      if (dialog) WF.dialog.close(dialog.id);
      return;
    }

    // A click on the dark area around a dialog closes it (not while it is busy).
    if (target instanceof HTMLDialogElement && target.classList.contains('wf-dialog')) {
      if (target.getAttribute('data-state') !== 'loading') WF.dialog.close(target.id);
      return;
    }

    const opener = target.closest('[data-wf-dialog]');
    if (opener) {
      WF.dialog.open(opener.getAttribute('data-wf-dialog'), opener);
      return;
    }

    const menuButton = target.closest('[data-wf-menu]');
    if (menuButton) {
      const kind = menuButton.getAttribute('data-wf-menu');
      const parts = menuParts(kind);
      if (parts && parts.panel.hidden) openMenu(kind);
      else closeMenu(kind, true);
      return;
    }

    if (target.closest('[data-wf-menu-backdrop]')) {
      closeMenu('phone', true);
      return;
    }

    const clear = target.closest('[data-wf-clear-ticks]');
    if (clear) {
      saveTicks({});
      const box = doc.getElementById('wf-checklist');
      if (box) box.innerHTML = checklistHtml({});
      return;
    }

    const navTarget = target.closest('[data-wf-go]');
    const anchor = target.closest('a[href^="#/"]');
    const dest = navTarget ? navTarget.getAttribute('data-wf-go') : anchor ? anchor.getAttribute('href').slice(2) : null;
    if (dest !== null && !event.defaultPrevented) {
      // Let the browser handle Ctrl/Cmd/Shift-clicks on real links.
      if (anchor && !navTarget && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
      event.preventDefault();
      const inCanvas = Boolean(target.closest('#wf-canvas'));
      pendingFocus = inCanvas ? 'canvas' : 'title';
      const parts = dest.split('/');
      go(parts[0], parts[1]);
      return;
    }

    // Anything else clicked outside an open account menu closes it.
    const open = openMenuKind();
    if (open === 'account' && !target.closest('[data-wf-menu-panel="account"]')) closeMenu('account', false);
  }

  function onChange(event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement)) return;
    if (input.hasAttribute('data-wf-theme')) {
      setTheme(input.getAttribute('data-wf-theme'));
    } else if (input.hasAttribute('data-wf-width')) {
      setWidth(input.getAttribute('data-wf-width'));
    } else if (input.id === 'wf-state') {
      const def = findScreen(currentScreen);
      if (def) go(def.id, input.value);
    } else if (input.id === 'wf-pins') {
      root.setAttribute('data-pins', input.checked ? 'on' : 'off');
    } else if (input.hasAttribute('data-wf-tick')) {
      const ticks = loadTicks();
      ticks[input.getAttribute('data-wf-tick')] = input.checked;
      saveTicks(ticks);
      const done = Object.keys(ticks).filter((k) => ticks[k]).length;
      const total = WF.MANIFEST.reduce((n, s) => n + s.states.length, 0);
      const count = doc.getElementById('wf-tick-count');
      if (count) count.textContent = `${done} of ${total} states ticked`;
    }
  }

  function stepState(delta) {
    const def = findScreen(currentScreen);
    if (!def) return;
    const select = doc.getElementById('wf-state');
    const index = def.states.findIndex((s) => s.id === select.value) + delta;
    if (index >= 0 && index < def.states.length) go(def.id, def.states[index].id);
  }

  function onKeydown(event) {
    const dialog = doc.querySelector('dialog.wf-dialog[open]');
    // A dialog that is busy ignores Escape (stopping the keystroke also stops the browser's own close).
    if (dialog && event.key === 'Escape' && dialog.getAttribute('data-state') === 'loading') {
      event.preventDefault();
      return;
    }
    if (dialog && event.key === 'Tab') {
      const items = dialogFocusables(dialog);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = doc.activeElement;
      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (dialog) return;

    const kind = openMenuKind();
    if (!kind) return;
    const parts = menuParts(kind);
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(kind, true);
    } else if (kind === 'account' && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const items = Array.from(parts.panel.querySelectorAll('[role="menuitem"]'));
      const at = items.indexOf(doc.activeElement);
      const next = event.key === 'ArrowDown' ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
      if (items[next]) items[next].focus();
    } else if (event.key === 'Tab') {
      if (kind === 'account') {
        closeMenu('account', true);
      } else {
        // The phone menu panel is modal: keep Tab inside it.
        const items = Array.from(parts.panel.querySelectorAll('a[href], button'));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (!parts.panel.contains(doc.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
  }

  function fillIcons() {
    doc.querySelectorAll('[data-wf-icon]').forEach((el) => {
      el.innerHTML = icon(el.getAttribute('data-wf-icon'), { size: Number(el.getAttribute('data-size')) || 16 });
    });
  }

  let started = false;

  WF.start = function () {
    if (started) return;
    started = true;
    fillIcons();
    root.setAttribute('data-theme', root.getAttribute('data-theme') || 'light');
    root.setAttribute('data-width', root.getAttribute('data-width') || 'desktop');
    syncControls();

    doc.addEventListener('click', onClick, true);
    doc.addEventListener('change', onChange);
    doc.addEventListener('keydown', onKeydown);
    // The screens are mock-ups: nothing is ever really submitted.
    doc.addEventListener('submit', (event) => event.preventDefault());
    // The state picker's Previous / Next buttons are redrawn with each screen, so listen on the document.
    doc.addEventListener('click', (event) => {
      const button = event.target instanceof Element ? event.target.closest('#wf-prev, #wf-next') : null;
      if (!button || button.disabled) return;
      stepState(button.id === 'wf-next' ? 1 : -1);
    });

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash;
      if (hash === '' || hash.indexOf('#/') === 0) render();
    });
    window.addEventListener('resize', updateWidthHint);
    render();
  };
})();
