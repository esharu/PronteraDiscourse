// The network shell's rules, as pure functions: which context a forum page
// is in, where the game switch leads and what the navigation rows show.
//
// Nothing here touches Discourse, the DOM or the theme-settings global, so
// node can run it (node-tests/prontera-shell.test.mjs). The wiring to the
// router and to `settings` lives in prontera-game.js.
//
// The contract these rules project is the hub's network shell
// (esharu/printera, docs/network-shell.md): same order of games, same
// sections, and "the area stays, the game changes" — inside the forum the
// area is the forum, so the switch leads to the other game's forum section.

// Order of the games in the switch. Fixed, and the same as on the hubs.
export const GAMES = ["ro3", "roz"];

// A page that belongs to neither game: homepage, shared categories,
// messages, profiles, search, admin.
export const NETWORK = "network";

const SEALS = { ro3: "3", roz: "Z" };

// The hub's sections, in the order of its navigation row. The forum is part
// of Community, which is why that one is marked as current here.
export const HUB_SECTIONS = [
  { key: "home", path: "/" },
  { key: "database", path: "/database" },
  { key: "map", path: "/maps" },
  { key: "guides", path: "/guides" },
  { key: "tools", path: "/tools" },
  { key: "builds", path: "/builds" },
  { key: "community", path: "/community" },
];
const CURRENT_SECTION = "community";

// The entries of the hub's Community menu, in its order. `forum` is this
// site; `feature` names the hub feature flag an entry depends on.
export const COMMUNITY_ENTRIES = [
  { key: "overview", path: "/community" },
  { key: "forum", forum: true },
  { key: "guilds", path: "/guilds" },
  { key: "woe", path: "/woe", feature: "woe" },
  { key: "raids", path: "/raids" },
  { key: "marketplace", path: "/marketplace", feature: "marketplace" },
];

// A category id as the theme settings and the category model give it: a
// positive integer, or a string of digits. Anything else is no category.
export function categoryId(value) {
  if (typeof value === "string" && /^[1-9]\d{0,9}$/.test(value)) {
    value = Number(value);
  }
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

// The origin a hub link may start with, or null. Only https — plain http
// is let through for a hub on the local machine, which is how a development
// forum reaches one. Path, query and credentials are never part of it.
export function hubOrigin(value) {
  if (typeof value !== "string") {
    return null;
  }
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.username || url.password) {
    return null;
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol === "https:" || (url.protocol === "http:" && local)) {
    return url.origin;
  }
  return null;
}

function gameConfig(key, settings) {
  const root = categoryId(settings[`${key}_root_category_id`]);
  const label = String(settings[`${key}_label`] ?? "").trim();
  return {
    key,
    label: label || key.toUpperCase(),
    seal: SEALS[key],
    hubUrl: hubOrigin(settings[`${key}_url`]),
    rootCategoryId: root,
    forumPath: root ? `/c/${root}` : null,
    features: {
      marketplace: settings[`${key}_marketplace`] === true,
      woe: settings[`${key}_woe`] === true,
    },
  };
}

// The theme settings, read once into the shape the functions below take.
export function shellConfig(settings) {
  return Object.fromEntries(GAMES.map((key) => [key, gameConfig(key, settings)]));
}

// The context of a page, from the id of its root category: a game when that
// category is the game's own, the network for everything else — no
// category, an unknown one, or a setting that is not a category id.
export function contextOf(rootCategoryId, config) {
  const id = categoryId(rootCategoryId);
  if (id === null) {
    return NETWORK;
  }
  return GAMES.find((key) => config[key].rootCategoryId === id) ?? NETWORK;
}

// The game switch: the network, then the games. Every target is inside the
// forum. A game whose forum section is not configured is left out rather
// than pointed somewhere else.
export function switchEntries(context, config) {
  const entries = [
    { key: NETWORK, href: "/", current: context === NETWORK },
  ];
  for (const key of GAMES) {
    const game = config[key];
    if (!game.forumPath) {
      continue;
    }
    entries.push({
      key,
      label: game.label,
      seal: game.seal,
      href: game.forumPath,
      current: context === key,
    });
  }
  return entries;
}

// The navigation row: the sections of the page's hub. Empty in the network
// context and for a hub without a usable address.
export function sectionLinks(context, config) {
  const hub = config[context]?.hubUrl;
  if (!hub) {
    return [];
  }
  return HUB_SECTIONS.map(({ key, path }) => ({
    key,
    href: hub + path,
    current: key === CURRENT_SECTION,
  }));
}

// The Community entries of the page's hub. "Forum" is the game's forum
// section and the current one; the rest are hub pages, shown when the hub
// has the feature.
export function communityLinks(context, config) {
  const game = config[context];
  if (!game?.hubUrl) {
    return [];
  }
  const links = [];
  for (const entry of COMMUNITY_ENTRIES) {
    if (entry.feature && !game.features[entry.feature]) {
      continue;
    }
    if (entry.forum) {
      links.push({ key: entry.key, href: game.forumPath, current: true });
    } else {
      links.push({
        key: entry.key,
        href: game.hubUrl + entry.path,
        current: false,
      });
    }
  }
  return links;
}
