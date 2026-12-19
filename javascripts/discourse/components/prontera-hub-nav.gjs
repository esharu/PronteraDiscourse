import Component from "@glimmer/component";
import { service } from "@ember/service";
import { i18n } from "discourse-i18n";
import { config, pageContext } from "../lib/prontera-game";
import { communityLinks, sectionLinks } from "../lib/prontera-shell";

// `themePrefix` is injected by Discourse into theme JS.
/* global themePrefix */

// The hub's navigation on pages that belong to a game, at the top of the
// content column (outlet `above-main-container`). Two rows:
//
//   1. the hub's sections — Home · Database · Map · Guides · Tools · Build
//      Planner · Community — the same row the hub shows under its network
//      bar. Community is marked: the forum is part of it.
//   2. the entries of the hub's Community menu — Overview · Forum · Guilds ·
//      Castle control · Raids & Parties · Marketplace. "Forum" is this site
//      and marked; the rest are hub pages, shown when the hub has the
//      feature (theme settings *_woe, *_marketplace).
//
// Every link is a plain link to the hub of the page's game. Nothing is
// rendered in the network context: there is no single hub to point at.
//
// In the content column, not under the header: anything between the header
// and the main container adds to the stack the sidebar is positioned
// against. Both rows scroll with the page, and sideways on narrow screens.
//
// Flat on purpose. The hub's menus under each section arrive with the
// navigation manifest; until then the row leads to each section's landing
// page instead of carrying a second copy of the hub's menus.
export default class PronteraHubNav extends Component {
  @service router;

  get context() {
    return pageContext(this.router);
  }

  get game() {
    return config()[this.context];
  }

  get sections() {
    return sectionLinks(this.context, config()).map((link) => ({
      ...link,
      label: i18n(themePrefix(`shell.sections.${link.key}`)),
    }));
  }

  get community() {
    return communityLinks(this.context, config()).map((link) => ({
      ...link,
      label: i18n(themePrefix(`shell.community.${link.key}`)),
    }));
  }

  get hubLabel() {
    return i18n(themePrefix("shell.nav.hub"), { game: this.game?.label });
  }

  get communityLabel() {
    return i18n(themePrefix("shell.nav.community"), {
      game: this.game?.label,
    });
  }

  <template>
    {{#if this.sections.length}}
      <div class="prontera-shellnav" data-game={{this.context}}>
        <nav class="prontera-ctxnav" aria-label={{this.hubLabel}}>
          {{#each this.sections as |link|}}
            <a
              href={{link.href}}
              class="prontera-ctxnav__link {{if link.current '--on'}}"
              aria-current={{if link.current "true"}}
            >{{link.label}}</a>
          {{/each}}
        </nav>
        <nav class="prontera-subnav" aria-label={{this.communityLabel}}>
          {{#each this.community as |link|}}
            <a
              href={{link.href}}
              class="prontera-subnav__link {{if link.current '--on'}}"
              aria-current={{if link.current "true"}}
            >{{link.label}}</a>
          {{/each}}
        </nav>
      </div>
    {{/if}}
  </template>
}
