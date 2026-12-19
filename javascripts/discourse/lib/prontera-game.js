// Which context a forum page is in, read from the router and the theme
// settings. The rules themselves are in prontera-shell.js; this file only
// hands them what Discourse knows.
//
// The forum is shared by both whitelabel hubs (ro3 / roz). A page belongs to
// a game when its category — or its topic's category — sits under that
// game's root category (theme settings *_root_category_id). Every other
// page is the network: the shell marks no game there and shows no hub
// navigation, so a page never claims a game it does not belong to.
//
// `settings` is the theme-settings global injected by Discourse.
/* global settings */
import { contextOf, GAMES, NETWORK, shellConfig } from "./prontera-shell";

const LAST_GAME_KEY = "prontera:last-game";

// Read on every call: Discourse replaces the settings object when an admin
// saves the theme, and building this is a handful of property reads.
export function config() {
  return shellConfig(settings);
}

function rootCategory(router) {
  let route = router.currentRoute;
  while (route) {
    const category = route.attributes?.category;
    if (category) {
      let root = category;
      while (root.parentCategory) {
        root = root.parentCategory;
      }
      return root;
    }
    route = route.parent;
  }
  return null;
}

// "ro3", "roz" or "network".
// Reading router.currentURL keeps callers' getters tracked across navigation.
export function pageContext(router) {
  // eslint-disable-next-line no-unused-expressions
  router.currentURL;
  return contextOf(rootCategory(router)?.id, config());
}

// The game a page belongs to, or null in the network context.
export function pageGame(router) {
  const context = pageContext(router);
  return context === NETWORK ? null : context;
}

function readLastGame() {
  try {
    const value = window.localStorage.getItem(LAST_GAME_KEY);
    return GAMES.includes(value) ? value : null;
  } catch {
    return null;
  }
}

// Called on every page change (api-initializers/prontera-header.js).
export function rememberGame(game) {
  if (!GAMES.includes(game)) {
    return;
  }
  try {
    window.localStorage.setItem(LAST_GAME_KEY, game);
  } catch {
    // Private mode / blocked storage: the fallback is default_game.
  }
}

// The game a tool should start with when the page itself has none: the one
// the visitor was in last, else default_game. Only for choices the visitor
// can change on the spot ("Insert from the database") — the shell never
// uses it, a page outside both games shows the network.
export function preferredGame(router) {
  return (
    pageGame(router) ||
    readLastGame() ||
    (GAMES.includes(settings.default_game) ? settings.default_game : "roz")
  );
}

// Label, seal and hub address of a game. `hubUrl` is "" when the setting is
// not a usable https address.
export function gameInfo(game) {
  const info = config()[game === "ro3" ? "ro3" : "roz"];
  return {
    key: info.key,
    label: info.label,
    seal: info.seal,
    hubUrl: info.hubUrl ?? "",
    forumPath: info.forumPath,
  };
}
