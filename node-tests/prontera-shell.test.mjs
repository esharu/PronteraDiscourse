// Run with `node --test` from the repository root. Discourse does not load
// this folder: theme tests for the browser would live under test/.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  categoryId,
  COMMUNITY_ENTRIES,
  communityLinks,
  contextOf,
  GAMES,
  HUB_SECTIONS,
  hubOrigin,
  NETWORK,
  sectionLinks,
  shellConfig,
  switchEntries,
} from "../javascripts/discourse/lib/prontera-shell.js";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// The defaults of settings.yml, as Discourse hands them to the theme.
const DEFAULTS = {
  roz_root_category_id: 32,
  ro3_root_category_id: 8,
  ro3_label: "Ragnarok Online 3",
  ro3_url: "https://ro3.prontera.info",
  ro3_marketplace: false,
  ro3_woe: false,
  roz_label: "Ragnarok Zero",
  roz_url: "https://roz.prontera.info",
  roz_marketplace: true,
  roz_woe: true,
};
const config = shellConfig(DEFAULTS);

test("a page is in a game only when its root category is that game's", () => {
  assert.equal(contextOf(32, config), "roz");
  assert.equal(contextOf(8, config), "ro3");
  assert.equal(contextOf("32", config), "roz");
});

test("everything else is the network, never a game", () => {
  for (const id of [undefined, null, 0, -8, 5, 3200, "", "abc", NaN, 8.5]) {
    assert.equal(contextOf(id, config), NETWORK, String(id));
  }
});

test("a setting that is no category id matches nothing", () => {
  const broken = shellConfig({ ...DEFAULTS, roz_root_category_id: 0 });
  assert.equal(contextOf(0, broken), NETWORK);
  assert.equal(contextOf(32, broken), NETWORK);
  assert.equal(contextOf(8, broken), "ro3");
});

test("categoryId takes positive integers and digit strings only", () => {
  assert.equal(categoryId(8), 8);
  assert.equal(categoryId("32"), 32);
  for (const bad of [0, -1, 1.5, "08", "8a", " 8", "", null, undefined, {}]) {
    assert.equal(categoryId(bad), null, JSON.stringify(bad));
  }
});

test("hubOrigin keeps the origin of an https address and nothing more", () => {
  assert.equal(hubOrigin("https://roz.prontera.info"), "https://roz.prontera.info");
  assert.equal(hubOrigin("https://roz.prontera.info/"), "https://roz.prontera.info");
  assert.equal(hubOrigin(" https://roz.prontera.info/x?y=1#z "), "https://roz.prontera.info");
  assert.equal(hubOrigin("http://localhost:3000"), "http://localhost:3000");
});

test("hubOrigin refuses what is not a plain https address", () => {
  for (const bad of [
    "http://roz.prontera.info",
    "javascript:alert(1)",
    "data:text/html,x",
    "//roz.prontera.info",
    "roz.prontera.info",
    "https://user:pw@roz.prontera.info",
    "",
    null,
    undefined,
    32,
  ]) {
    assert.equal(hubOrigin(bad), null, String(bad));
  }
});

test("the switch lists the network, then the games in the hubs' order", () => {
  const entries = switchEntries(NETWORK, config);
  assert.deepEqual(
    entries.map((e) => e.key),
    [NETWORK, ...GAMES]
  );
  assert.deepEqual(GAMES, ["ro3", "roz"]);
  assert.deepEqual(
    entries.map((e) => e.href),
    ["/", "/c/8", "/c/32"]
  );
});

test("the switch marks exactly the page's context", () => {
  for (const context of [NETWORK, "ro3", "roz"]) {
    const current = switchEntries(context, config).filter((e) => e.current);
    assert.deepEqual(
      current.map((e) => e.key),
      [context]
    );
  }
});

test("every switch target stays inside the forum", () => {
  for (const context of [NETWORK, "ro3", "roz"]) {
    for (const entry of switchEntries(context, config)) {
      assert.match(entry.href, /^\/(c\/[1-9]\d*)?$/);
    }
  }
});

test("a game without a forum section is left out of the switch", () => {
  const partial = shellConfig({ ...DEFAULTS, ro3_root_category_id: "none" });
  assert.deepEqual(
    switchEntries(NETWORK, partial).map((e) => e.key),
    [NETWORK, "roz"]
  );
});

test("the navigation row is the page's hub, with Community current", () => {
  const links = sectionLinks("roz", config);
  assert.deepEqual(
    links.map((l) => l.key),
    HUB_SECTIONS.map((s) => s.key)
  );
  assert.equal(links[0].href, "https://roz.prontera.info/");
  assert.equal(links[1].href, "https://roz.prontera.info/database");
  assert.deepEqual(
    links.filter((l) => l.current).map((l) => l.key),
    ["community"]
  );
  assert.ok(sectionLinks("ro3", config).every((l) => l.href.startsWith("https://ro3.prontera.info/")));
});

test("the network context has no navigation row and no Community entries", () => {
  assert.deepEqual(sectionLinks(NETWORK, config), []);
  assert.deepEqual(communityLinks(NETWORK, config), []);
});

test("a hub without a usable address gets no hub links", () => {
  const broken = shellConfig({ ...DEFAULTS, roz_url: "javascript:alert(1)" });
  assert.deepEqual(sectionLinks("roz", broken), []);
  assert.deepEqual(communityLinks("roz", broken), []);
  // The switch does not depend on the hub: its targets are forum paths.
  assert.equal(switchEntries("roz", broken).length, 3);
});

test("Community entries follow the hub's order and feature flags", () => {
  assert.deepEqual(
    communityLinks("roz", config).map((l) => l.key),
    ["overview", "forum", "guilds", "woe", "raids", "marketplace"]
  );
  assert.deepEqual(
    communityLinks("ro3", config).map((l) => l.key),
    ["overview", "forum", "guilds", "raids"]
  );
});

test("Forum is the current Community entry and points at the game's section", () => {
  const forum = communityLinks("ro3", config).find((l) => l.key === "forum");
  assert.deepEqual(forum, { key: "forum", href: "/c/8", current: true });
  assert.equal(communityLinks("roz", config).filter((l) => l.current).length, 1);
});

test("an installation without the new settings still works", () => {
  // Settings that predate this version: no *_woe keys at all.
  const old = { ...DEFAULTS };
  delete old.ro3_woe;
  delete old.roz_woe;
  const oldConfig = shellConfig(old);
  assert.equal(contextOf(32, oldConfig), "roz");
  assert.ok(!communityLinks("roz", oldConfig).some((l) => l.key === "woe"));
  assert.equal(switchEntries("roz", oldConfig).length, 3);
});

test("a missing label falls back to the game's key", () => {
  const unnamed = shellConfig({ ...DEFAULTS, roz_label: "  " });
  assert.equal(unnamed.roz.label, "ROZ");
});

// Every label the shell renders has to exist in every locale file, or the
// forum shows a raw translation key.
test("every locale names all sections, Community entries and switch labels", () => {
  const keys = [
    ...HUB_SECTIONS.map((s) => `sections.${s.key}`),
    ...COMMUNITY_ENTRIES.map((e) => `community.${e.key}`),
    "switch.network",
    "switch.label",
    "switch.open",
    "nav.hub",
    "nav.community",
  ];
  for (const locale of ["en", "de"]) {
    const yml = read(`locales/${locale}.yml`);
    const shell = yml.slice(yml.indexOf("\n  shell:"));
    assert.ok(shell.startsWith("\n  shell:"), `${locale}: shell block`);
    for (const key of keys) {
      const [group, name] = key.split(".");
      const block = shell.slice(shell.indexOf(`\n    ${group}:`));
      assert.ok(block.startsWith(`\n    ${group}:`), `${locale}: ${group}`);
      const next = block.slice(1).search(/\n {4}\S/);
      const body = next === -1 ? block : block.slice(0, next + 1);
      assert.match(body, new RegExp(`\\n {6}${name}: "\\S`), `${locale}: ${key}`);
    }
  }
});

// The defaults above are a copy; they must be the ones the theme ships.
test("the test's defaults are the defaults of settings.yml", () => {
  const yml = read("settings.yml");
  for (const [key, value] of Object.entries(DEFAULTS)) {
    const at = yml.indexOf(`\n${key}:\n`);
    assert.notEqual(at, -1, key);
    const rest = yml.slice(at + 1);
    const end = rest.slice(1).search(/\n\S/);
    const block = end === -1 ? rest : rest.slice(0, end + 1);
    const m = block.match(/\n {2}default: (.+)(\n|$)/);
    assert.ok(m, `${key}: default`);
    assert.equal(m[1].replace(/^"|"$/g, ""), String(value), key);
  }
});
