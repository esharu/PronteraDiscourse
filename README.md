# Prontera — Discourse Theme

Brand skin for the Prontera community forum on the root domain
(**prontera.info**), the DiscourseConnect SSO master for the whitelabel
Ragnarok Online hubs. It mirrors the Nuxt hub design system 1:1 — the same
color tokens, the same Cinzel/Inter typography and the same card/badge
vocabulary — so the forum and the game hubs read as one product.

The design is derived from the hub sources in
[`esharu/printera`](https://github.com/esharu/printera):
`docs/branding.md`, `app/assets/css/tokens.css` and `app/assets/css/ui.css`.

## This repo = the main theme (skin)

Discourse installs one theme per repository root, so the skin and the
homepage portal live in **two repos**:

| Repo | Discourse artifact | Install as |
|---|---|---|
| **esharu/PronteraDiscourse** (this repo) | **Prontera** — the main theme (skin) | Theme |
| [**esharu/PronteraDiscoursePortal**](https://github.com/esharu/PronteraDiscoursePortal) | **Prontera Portal** — homepage hero + RO3/ROZ instance cards | Component of the Prontera theme |

## Install

Both are installed via **Admin → Customize → Themes → Install → From a git
repository** (use the `.git` clone URL, not a GitHub `/tree/...` browser URL).

1. **Theme (this repo):**
   ```
   https://github.com/esharu/PronteraDiscourse.git
   ```
   It ships two color schemes — **Prontera Dark** (default) and **Prontera
   Light**. Set Prontera Dark as the default scheme and Prontera Light as the
   light-mode scheme so Discourse's built-in dark/light toggle matches the
   hub ("Dark ist Default, Light per Toggle", `docs/branding.md`).
2. **Portal component:**
   ```
   https://github.com/esharu/PronteraDiscoursePortal.git
   ```
   Then add it as a component of the Prontera theme under *Included
   components*.

## Design mapping

Color tokens (`docs/branding.md`) → Discourse color scheme:

| Prontera token | Hex | Discourse role |
|---|---|---|
| Midnight | `#1d2d3f` | `header_background` (both schemes) |
| Parchment | `#f4ead2` | `primary` (dark) / `header_primary` |
| Verdigris | `#37877b` | `tertiary` (links, buttons, active) |
| Gold | `#d9a441` | `highlight` / dates |
| Banner Red | `#c4453c` | `danger` + RO3 seal |
| Poring | `#f08ba5` | `love` |
| bg (dark) | `#16232f` | `secondary` (dark) |
| bg (light) | `#efe7d2` | `secondary` (light) |

Typography rule (kept from the hub's lesson learned): **Cinzel** is used only
for the brand wordmark, the hero and static-page H1 — **never** on topic
titles or list rows, which stay in **Inter** for readability.

## Features

- **Network shell** — one navigation across the forum and both hubs, built
  from Glimmer components in plugin outlets (no DOM injection). See
  [Network shell](#network-shell) below.
- **Database links in posts** — links to hub entity pages (items, monsters,
  maps, NPCs on either hub) become typed chips with a hovercard; a onebox of
  such a page — e.g. the context post the hub writes when it opens a
  discussion topic — becomes a database card. Data from the hub's public
  `/api/portal/entity`; without it the post stays exactly as rendered.
- **Insert from the database** — a composer toolbar button opens a search
  over the hub of the page's game — outside both games, the one the visitor
  was in last (`/api/portal/search`, switchable RO3 / Ragnarok Zero) and inserts the pick as a link to its hub page, which
  then renders as a chip.
- **Hub typography** — topic titles in ink (unread) / dim (read), text tokens
  taken from the hub's `tokens.css`.
- **Umami** — self-hosted analytics + recorder as an opt-in Klaro service.
- **Cookie consent (Klaro!)** — open-source CMP. Analytics load **only** after
  consent; a *Cookie settings* link in the footer re-opens it. Declared
  services: *Essential (Discourse)* and *Discord login* (necessary, always on),
  *Google Analytics 4* (opt-in), *Discord widget* (opt-in, social).
- **GA4** — loaded via `gtag.js` through the Klaro `google-analytics` service,
  so nothing tracks before consent.
- **Self-hosted fonts** — Cinzel + Inter (variable woff2) ship as theme assets;
  no request to Google Fonts (avoids the German GDPR issue with
  `fonts.gstatic.com`).
- **Legal footer** — the non-commercial fan-project disclaimer, site-wide.

## Network shell

The forum follows the hubs' shell contract (`docs/network-shell.md` in
[`esharu/printera`](https://github.com/esharu/printera)). Its measures live in
this theme as its own values (`common/common.scss`, "network shell"); nothing
is imported from the hub repository.

| Row | In the forum | Where |
|---|---|---|
| 1 — network bar, 56px (52px up to 820px), always Midnight | Discourse's own header: brand lockup, game switch, then core's search, notifications, user menu, login and sidebar button, untouched | outlets `home-logo`, `home-logo__after` |
| 2 — hub navigation, 46px | the hub's sections and, under them, the entries of its Community menu; scrolls with the page | outlet `above-main-container` |

**Context.** A page belongs to a game when its category — or its topic's
category — sits under that game's root category (`roz_root_category_id`,
`ro3_root_category_id`). Every other page is the **network**: the homepage,
shared categories, a topic whose category is gone, messages, profiles, search
and admin. In the network context no game is marked, the brand subline is
`board_subline`, the accent is the theme's own and row 2 is not shown. The
header never falls back to "the game you looked at last".

**Game switch.** Network · RO3 · Ragnarok Zero, in the hubs' order. Every
target stays in the forum: a game leads to its root category (`/c/<id>`),
Network to the forum homepage. A game without a valid root category id is left
out. Up to 820px the switch is a button showing the current seal; it opens the
same list as a menu under the header.

**Hub navigation.** Home · Database · Map · Guides & Info · Tools · Build
Planner · Community, linking to the hub of the page's game; Community is
marked. Below it: Overview · Forum · Guilds · Castle control · Raids & Parties
· Marketplace — "Forum" is this site, Castle control and Marketplace follow
`*_woe` and `*_marketplace`. The row is flat on purpose: the hub's menus
arrive with its navigation manifest, until then each entry leads to the
section's landing page. On narrow screens both rows keep every entry and
scroll sideways. A hub whose address setting is not a valid `https` address
gets no hub links at all.

**Labels** come from `locales/*.yml` (`shell.*`, English and German); the
game names come from the settings.

### Settings of the shell

| Setting | Default | Effect |
|---|---|---|
| `network_bar_enabled` | on | Game switch in the header. Off: brand only. |
| `hub_nav_enabled` | on | Row 2 on game pages. Off: no hub navigation. |
| `roz_root_category_id` / `ro3_root_category_id` | 32 / 8 | Decide a page's context and the switch targets. **Check these against the forum before the first install** — they are the ids of this forum's categories, not constants. |
| `roz_url` / `ro3_url` | the hub domains | Hub address, `https`, no path. |
| `roz_label` / `ro3_label` | Ragnarok Zero / Ragnarok Online 3 | Names in the switch and the brand subline. |
| `roz_marketplace` / `ro3_marketplace` | on / off | Marketplace entry, mirrors the hub's `features.marketplace`. |
| `roz_woe` / `ro3_woe` | on / off | Castle control entry, mirrors the hub's `features.woe`. New in this version. |
| `board_subline` | Community Board | Brand subline in the network context. |
| `default_game` | roz | Only for "Insert from the database": the hub it searches first when the visitor has not been in a game's section yet. |

No setting was renamed or removed. An installation that updates keeps its
values; the two new `*_woe` settings start at their defaults.

### Updating and rolling back

1. **Admin → Customize → Themes → Prontera → Check for updates → Update.**
   Discourse pulls the default branch of this repository; there is no build
   step and nothing to migrate.
2. Reload the forum and check one page of each context: the homepage
   (network), a topic in each game's section, and a phone-sized window.
3. To try a branch before it is merged, install it as a second theme (*Install
   → From a git repository → Advanced → branch name*), leave it non-default
   and open the forum with *Preview* from its theme page. Visitors keep the
   live theme.

Rolling back: both switches above turn the shell's parts off without a
deploy. To return to the previous layout, revert the merge commit on the
default branch and update the theme again.

### Checks

```bash
node --test
```

runs `node-tests/` — the context, switch and navigation rules
(`javascripts/discourse/lib/prontera-shell.js`), the locale keys and the
settings defaults. It needs Node 22 or newer and no dependencies. Discourse
ignores that folder. The components and styles themselves have no automated
test; they are checked in a forum.

## Settings

Interactive accent (Verdigris / Banner Red / Gold), parchment texture, the
network shell ([see above](#settings-of-the-shell)), cookie consent (enable),
**`ga4_measurement_id`** (e.g. `G-XXXX`), Umami host + website ID, and the
privacy-policy URL.

> **Important:** put your GA4 ID in `ga4_measurement_id` and keep Discourse's
> built-in Google Analytics setting **empty**, otherwise analytics load
> ungated (bypassing consent).

### Klaro is self-hosted

`assets/klaro.js` (Klaro 0.7.21, CSS bundled) ships with the theme and is
declared in `about.json` under `assets.klaro`. It is loaded from the forum
origin via `discourse/lib/load-script` in the `prontera-consent`
api-initializer (`settings.theme_uploads.klaro`), so Discourse's
Content-Security-Policy does not block it and no external CDN request is made.
The banner is initialised explicitly with `klaro.setup()`. To upgrade Klaro,
replace that file.

### Fonts are self-hosted

`assets/fonts/cinzel.woff2` and `assets/fonts/inter.woff2` (variable, latin) are
declared as `assets.cinzel` / `assets.inter` and `@font-face`'d in
`common.scss` via `$cinzel` / `$inter`. Latin covers German umlauts; add the
`latin-ext` subset if you need more glyphs.

### Wiring an embedded Discord widget to consent

The `discord-widget` service is opt-in but inert until you embed a widget. To
gate an embed, mark its script/iframe with `data-name="discord-widget"` and
`data-type="text/plain"` so Klaro shows a placeholder until the visitor
consents (Klaro contextual blocking).

## Local development

There is no build step. Edit the SCSS / `.gjs` / YAML and re-import (or use
the Discourse Theme CLI `discourse_theme watch` for live reload against a
dev forum).
