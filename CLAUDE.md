# CLAUDE.md

Read this before planning or changing anything. It says what the app is for and which rules always hold. The code is the truth for what exists today; this guide describes the product we are building towards.

## What the app is and who uses it

Signed-in users find businesses in Indian cities by category and keyword. They check a small sample, see an estimated number of Google requests, and run a full search for each city. Then they collect contact details (emails, phones, social links and a short description) from each business's own website.

It is a work tool used in long sessions with many results. It must be calm, fast and easy to scan.

## How a user moves through it

1. Choose cities, a category and a keyword.
2. Check a small sample.
3. See the estimate of Google requests.
4. Run the full search in the background, with progress and a Stop button.
5. Read results city by city, 20 per page.
6. Retry a city that failed.
7. Select businesses and collect details from their websites.
8. Reopen earlier searches.

## Product rules that always hold

- India only, from a fixed list of cities.
- Search data comes only from the official Google Places service. Its key stays on the server.
- From Google, only place IDs are stored permanently. Names, addresses, phones, websites, ratings and photos are fetched live when shown. Coordinates may be kept for at most 30 days.
- Each user can have one full search running at a time. A retry counts as that search.
- Google requests are limited per search and per user per day. Everything that calls Google counts, including viewing results and looking up a business's website. The server checks both limits.
- Only the user who ran a search can see it, its results and its website details. USER and ADMIN have the same abilities here.
- Website reading respects robots.txt, is slow and polite, and never opens private or internal addresses, including after a redirect.
- Users see short, friendly messages, never internal errors.
- Every protected page calls `requireSession()` itself, and every server action uses `authActionClient`.
- Build every screen from [docs/wireframes/index.html](docs/wireframes/index.html): its layout, parts, states and wording. If a screen must differ, change the wireframe first. Product rules, limits and security still come from the approved stories.

## Look and feel

- One shared theme and shared parts. No one-off colours or fonts on pages.
- Light and dark modes.
- WCAG AA contrast.
- Everything works with the keyboard.
- Motion is short and purposeful, and respects the reduced-motion setting.

## Planned work (not built yet)

These are planned and not built yet. Do not assume any of it works.

- The search epic, TMVD-223: the journey and rules above.
- The theme and user experience epic: the shared theme, light and dark modes, accessibility and motion rules above.

The code is the truth for what exists today.

## Setup and development rules

See [README.md](README.md) for setup, commands, and the folder and import rules. They are not repeated here, so the two files cannot disagree.
