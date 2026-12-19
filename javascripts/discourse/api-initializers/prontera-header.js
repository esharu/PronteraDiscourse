import { apiInitializer } from "discourse/lib/api";
import PronteraBrand from "../components/prontera-brand";
import PronteraGameSwitch from "../components/prontera-game-switch";
import PronteraHubNav from "../components/prontera-hub-nav";
import { pageGame, rememberGame } from "../lib/prontera-game";

// The network shell: one navigation across the forum and both hubs, to the
// contract of the hubs' own shell (esharu/printera, docs/network-shell.md).
//
// Row 1 is Discourse's header itself — its search, notifications, user
// menu, login and sidebar button stay exactly where core puts them:
//  - `home-logo` (wrapper): Prontera brand lockup with the page's game
//  - `home-logo__after`: the game switch (Network / RO3 / Ragnarok Zero)
//
// Row 2 only exists on pages that belong to a game:
//  - `above-main-container`: that hub's sections and its Community entries
//
// All of these are Glimmer components in plugin outlets — no DOM
// injection, so header rewrites in core cannot silently break them.
//
// `settings` is the theme-settings global injected by Discourse.
/* global settings */

export default apiInitializer("1.14.0", (api) => {
  api.renderInOutlet("home-logo", PronteraBrand);

  if (settings.network_bar_enabled) {
    api.renderInOutlet("home-logo__after", PronteraGameSwitch);
  }

  if (settings.hub_nav_enabled) {
    api.renderInOutlet("above-main-container", PronteraHubNav);
  }

  // Game-scoped accent: inside RO Zero Global the shell turns gold, inside
  // Ragnarok Online 3 banner red — the same accent the matching hub uses.
  // Everywhere else the attribute is gone and the theme's own accent shows.
  const router = api.container.lookup("service:router");
  api.onPageChange(() => {
    const game = pageGame(router);
    if (game) {
      rememberGame(game);
      document.documentElement.setAttribute("data-prontera-game", game);
    } else {
      document.documentElement.removeAttribute("data-prontera-game");
    }
  });

  // Footer "Cookie settings" button → re-open Klaro.
  document.addEventListener("click", (e) => {
    const btn =
      e.target.closest && e.target.closest(".prontera-footer__cookie-settings");
    if (btn && window.klaro && typeof window.klaro.show === "function") {
      e.preventDefault();
      window.klaro.show();
    }
  });
});
