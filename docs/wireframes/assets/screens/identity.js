/* Wireframe screens: Sign in (S-12), App frame (S-11), Home (S-11), Error and Not found pages (S-12).
 * Documentation only. A classic script: it registers its screens on window.WF (see wireframe.js).
 * The look and wording are copied from the merged app:
 *   src/app/sign-in/page.tsx, src/features/identity/components/sign-in-form.tsx,
 *   src/components/layout/status-screen.tsx, src/app/error.tsx, global-error.tsx, not-found.tsx,
 *   src/components/layout/{top-bar,side-nav,mobile-nav,nav-links}.tsx, account-menu.tsx, src/app/(app)/page.tsx.
 * Wording the stories do not give is marked "proposed wording" in the notes.
 */
(function () {
  'use strict';

  const ui = WF.ui;
  const M = WF.data.MESSAGES;

  const EMAIL = 'asha.rao@example.com';
  const LONG_EMAIL = 'a-very-long-first-name.and-an-even-longer-family-name.with-many-parts@a-very-long-company-name.sample-example-domain.example';

  // Puts a numbered note marker next to a part that was drawn by a shared piece (WF.shell, WF.ui).
  function pinAt(rootEl, selector, n, where) {
    const el = rootEl.querySelector(selector);
    if (el) el.insertAdjacentHTML(where || 'beforeend', WF.pin(n));
  }

  /* ---------- 1. Sign in (S-12) ---------- */

  function signInRender(stateId) {
    const filled = stateId !== 'normal';
    const busy = stateId === 'signing-in';
    let message = '';
    if (stateId === 'wrong-details') message = ui.alert('destructive', WF.esc(M.signInWrong));
    if (stateId === 'unavailable') message = ui.alert('destructive', WF.esc(M.generic));
    const email = ui.input({ id: 'wf-si-email', name: 'email', type: 'email', autocomplete: 'email', value: filled ? EMAIL : undefined, attrs: 'required' });
    const password = ui.input({ id: 'wf-si-password', name: 'password', type: 'password', autocomplete: 'current-password', value: filled ? 'sample-password' : undefined, attrs: 'required' });
    const button = ui.button(busy ? 'Signing in…' : 'Sign in', { type: 'submit', block: true, loading: busy, go: busy ? undefined : 'home/default' });
    return `<div class="wf-center wf-relative">
      ${ui.themeSwitch('wf-theme-corner')}
      <div class="wf-auth-card">
        <div class="wf-auth-head wf-stack-xs"><p class="wf-auth-brand">test-g</p><h2 class="wf-auth-title">Sign in</h2></div>
        <form class="wf-stack" novalidate>
          ${message}
          ${ui.field('Email', email, { forId: 'wf-si-email' })}
          ${ui.field('Password', password, { forId: 'wf-si-password' })}
          ${button}
        </form>
      </div>
    </div>`;
  }

  function signInAfter(canvas, stateId) {
    pinAt(canvas, '.wf-theme-corner', 1, 'beforebegin');
    pinAt(canvas, '.wf-auth-title', 2);
    if (stateId === 'wrong-details' || stateId === 'unavailable') {
      pinAt(canvas, '.wf-alert-body', 3);
      pinAt(canvas, 'label[for="wf-si-email"]', 4);
      pinAt(canvas, 'label[for="wf-si-password"]', 5);
      pinAt(canvas, 'form > .wf-btn', 6, 'afterend');
    } else {
      pinAt(canvas, 'label[for="wf-si-email"]', 3);
      pinAt(canvas, 'label[for="wf-si-password"]', 4);
      pinAt(canvas, 'form > .wf-btn', 5, 'afterend');
    }
  }

  function signInNotes(stateId) {
    const base = [
      'Theme switch (Light, Dark, System) in the top-right corner. It works before signing in. The sign-in page has no top bar and no side navigation.',
      'One centred card, at most 384 px wide, with the small name "test-g" above the heading "Sign in".',
    ];
    const fields = [
      'Email field: label "Email", an email box that the browser may autofill. It is required. The browser does not check it; the server decides.',
      'Password field: label "Password", hidden characters, required. The sample values shown are made up.',
    ];
    const button = 'Sign in button, full width. In this wireframe it opens Home. In the app, a person who is already signed in is sent straight on to the page they asked for, and only a safe address on this site is accepted.';
    if (stateId === 'normal') {
      return [...base, ...fields, button];
    }
    if (stateId === 'wrong-details') {
      return [
        ...base,
        'Message "Email or password is incorrect." in a red alert above the fields. It is the same whether the email or the password was wrong, so it never says which one.',
        ...fields,
        'The button is ready again, so the person can try once more. What they typed stays in the boxes.',
      ];
    }
    if (stateId === 'unavailable') {
      return [
        ...base,
        'Message "Something went wrong. Please try again." in a red alert. It shows when sign-in itself could not be checked (the service or the connection failed), not when the details are wrong. It never shows an internal error.',
        ...fields,
        'The button is ready again, so the person can try once more.',
      ];
    }
    return [
      ...base,
      'Email field, filled with a made-up sample address. No message is shown while signing in.',
      'Password field, filled with a made-up sample value.',
      'Button shows a spinner and the label "Signing in…" and is busy, so it cannot be pressed twice. When it finishes the person goes to Home (or the page they asked for), or one of the two messages appears.',
    ];
  }

  /* ---------- 2 and 3. App frame and Home (S-11) ---------- */

  // The Home text is the merged S-11 text. The two links are proposed wording.
  function homeContent() {
    return `<div class="wf-stack">
      <div class="wf-stack-xs">
        <h1 class="wf-page-h1">Welcome to test-g</h1>
        <p class="wf-lead">test-g finds businesses in Indian cities by category and keyword, then collects their contact details from each business's own website.</p>
      </div>
      <div class="wf-row" data-wf-home-links>
        ${ui.button('Start a new search', { link: true, go: 'new-search/empty', icon: 'search' })}
        ${ui.button('Earlier searches', { link: true, go: 'earlier-searches/list', variant: 'outline', icon: 'history' })}
      </div>
      <div class="wf-row">${ui.sampleDataTag('Sample data: the email in the account button is made up')}</div>
    </div>`;
  }

  function frameRender(stateId) {
    const common = { active: 'home' };
    if (stateId === 'account-menu') return WF.shell(homeContent(), { ...common, menu: 'account' });
    if (stateId === 'phone-menu') return WF.shell(homeContent(), { ...common, menu: 'phone' });
    if (stateId === 'long-email') return WF.shell(homeContent(), { ...common, email: LONG_EMAIL, menu: 'account' });
    return WF.shell(homeContent(), common);
  }

  function frameAfter(canvas, stateId) {
    if (stateId === 'top-bar') {
      pinAt(canvas, '.wf-topbar-name', 1, 'afterend');
      pinAt(canvas, '.wf-seg-theme', 2, 'afterend');
      pinAt(canvas, '.wf-account-btn', 3, 'beforebegin');
      pinAt(canvas, 'main h1', 4);
    } else if (stateId === 'side-nav') {
      pinAt(canvas, '.wf-side nav', 1, 'beforebegin');
      pinAt(canvas, '.wf-side [aria-current="page"]', 2);
      pinAt(canvas, '.wf-side li:nth-child(2) a', 3);
      pinAt(canvas, '.wf-side li:nth-child(3) a', 4);
    } else if (stateId === 'account-menu') {
      pinAt(canvas, '.wf-account-btn', 1, 'beforebegin');
      pinAt(canvas, '.wf-menu-label', 2);
      pinAt(canvas, '.wf-menu-item', 3);
    } else if (stateId === 'phone-menu') {
      pinAt(canvas, '.wf-nav-toggle', 1, 'afterend');
      pinAt(canvas, '.wf-phone-sheet nav', 2, 'beforebegin');
      // The dimmed area has no content of its own, so the marker sits inside it, near the right edge.
      const backdrop = canvas.querySelector('.wf-phone-backdrop');
      if (backdrop) backdrop.insertAdjacentHTML('beforeend', `<span style="position:absolute;right:16px;top:72px">${WF.pin(3)}</span>`);
    } else if (stateId === 'long-email') {
      pinAt(canvas, '.wf-account-btn', 1, 'beforebegin');
      pinAt(canvas, '.wf-menu-label', 2);
      pinAt(canvas, 'main h1', 3);
    }
  }

  function frameNotes(stateId) {
    if (stateId === 'top-bar') {
      return [
        'Top bar: always at the top, 56 px high, with a line under it. On Tablet and Phone a menu button comes first, then the name "test-g". The name shortens with "…" if there is no room.',
        'Theme switch: Light, Dark, System. It changes the whole app and is kept for next time.',
        'Account button: a person icon, the signed-in email and a small arrow. The email is hidden below 640 px, where only the icon and arrow show. Its spoken name is always "Account menu for" plus the email. It opens the account menu.',
        'Page area: each page shows its own heading and content here. Every page below the sign-in page uses this same frame.',
      ];
    }
    if (stateId === 'side-nav') {
      return [
        'Side navigation: from 1024 px wide it stays on the left, 224 px wide, and keeps its place while the page scrolls. Choose Desktop width to see it. Below 1024 px it is replaced by the menu button and the sliding phone menu.',
        'The page you are on is highlighted and marked as the current page. Here it is Home.',
        'Search opens New search (S-3). The Search entry is part of the approved S-11 story.',
        'Earlier searches opens the list of earlier searches (S-8). Every link works by keyboard and shows a visible focus ring.',
      ];
    }
    if (stateId === 'account-menu') {
      return [
        'Account button, open. Press Esc, click outside or press the button again to close it. Focus returns to the button.',
        'The signed-in email, shown as a label. A long email is cut short with "…" and the full email shows on hover.',
        'Sign out. It ends the session and goes to the Sign in page. In this wireframe it opens Sign in. Arrow keys move between menu items.',
      ];
    }
    if (stateId === 'phone-menu') {
      return [
        'Menu button, shown below 1024 px. It says "Open navigation" and tells screen readers whether the panel is open. This state needs Tablet or Phone width.',
        'Sliding panel from the left: 288 px wide, never more than 85% of the screen, with the same three links as the side navigation (Home, Search, Earlier searches). The slide is skipped when reduced motion is on.',
        'The page behind is dimmed. Esc, a click on the dimmed area, picking a link, or widening the screen to 1024 px closes the panel. Focus stays inside it while open and returns to the menu button when it closes.',
      ];
    }
    return [
      'Account button with a very long made-up email. The email is cut short with "…" at 12 rem wide, so the top bar never breaks or scrolls sideways.',
      'The menu label is cut short as well, and the full email shows on hover. The menu is never wider than the screen.',
      'The page area is not pushed wider by the long email. Nothing scrolls sideways.',
    ];
  }

  function homeNotes() {
    return [
      'Heading "Welcome to test-g", copied from the merged Home page.',
      'Short text: what the app does, copied from the merged Home page.',
      'Two links into the journey: "Start a new search" opens New search, "Earlier searches" opens the list of earlier searches. The wording of these two links is proposed wording; the Home text above them is approved. The side navigation offers the same places.',
      'The note marks the email in the top bar as made-up sample data. Home is the page a person lands on after signing in, and the page "Go to Home" and "Try again" lead to.',
    ];
  }

  /* ---------- 4. Error pages (S-12) ---------- */

  function errorRender(stateId) {
    if (stateId === 'not-found') {
      return ui.statusScreen({
        title: M.notFound,
        action: ui.button('Go to Home', { link: true, go: 'home/default' }),
      });
    }
    return ui.statusScreen({
      title: M.generic,
      action: ui.button('Try again', { go: 'home/default' }),
    });
  }

  function errorAfter(canvas) {
    pinAt(canvas, '.wf-status-title', 1);
    pinAt(canvas, '.wf-status-card .wf-btn', 2, 'afterend');
  }

  function errorNotes(stateId) {
    if (stateId === 'not-found') {
      return [
        'Message "Page not found." shown for any address the app does not have, centred on a card.',
        'Button "Go to Home" is a link to Home (the real page, not a reload).',
        'Never shows the address that was asked for or any other detail.',
      ];
    }
    if (stateId === 'global-error') {
      return [
        'Message "Something went wrong. Please try again." It looks the same as the error page, but it is used when the whole app failed, including the top bar and side navigation. It brings its own page, fonts and theme, because the normal page could not load. It never shows the error text or its code.',
        'Button "Try again" runs the failed part again. In this wireframe it opens Home. There is no theme switch on this page, but it keeps the Light or Dark choice the person had.',
      ];
    }
    return [
      'Message "Something went wrong. Please try again." shown when one page fails, instead of that page. It never shows the error text or its code.',
      'Button "Try again" runs the failed part again without leaving the page. In this wireframe it opens Home.',
    ];
  }

  /* ---------- Registration ---------- */

  WF.registerScreen({
    id: 'sign-in',
    render: signInRender,
    notes: signInNotes,
    afterRender: signInAfter,
  });

  WF.registerScreen({
    id: 'app-frame',
    render: frameRender,
    notes: frameNotes,
    afterRender: frameAfter,
  });

  WF.registerScreen({
    id: 'home',
    render() {
      return WF.shell(homeContent(), { active: 'home' });
    },
    notes: homeNotes,
    afterRender(canvas) {
      pinAt(canvas, 'main h1', 1);
      pinAt(canvas, 'main .wf-lead', 2, 'afterend');
      pinAt(canvas, '[data-wf-home-links] a:last-child', 3, 'afterend');
      pinAt(canvas, '.wf-sample-tag', 4, 'afterend');
    },
  });

  WF.registerScreen({
    id: 'error-pages',
    render: errorRender,
    notes: errorNotes,
    afterRender: errorAfter,
  });
})();
