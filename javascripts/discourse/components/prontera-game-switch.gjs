import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { on } from "@ember/modifier";
import { action } from "@ember/object";
import { service } from "@ember/service";
import { i18n } from "discourse-i18n";
import { config, pageContext } from "../lib/prontera-game";
import { NETWORK, switchEntries } from "../lib/prontera-shell";

// `themePrefix` is injected by Discourse into theme JS.
/* global themePrefix */

// The game switch in the header, beside the logo (outlet
// `home-logo__after`): Network · RO3 · Ragnarok Zero — the same three
// destinations, in the same order, as in the hubs' network bar. Here every
// one of them stays in the forum: a game leads to its forum section, Network
// to the forum homepage. Which one is marked comes from the page's category
// alone (lib/prontera-game.js).
//
// One list, two presentations (common.scss): a pill in the header from the
// shell breakpoint up, and below it a button showing the current seal that
// opens the same list as a menu under the header.
export default class PronteraGameSwitch extends Component {
  @service router;

  @tracked open = false;

  onDocumentClick = (event) => {
    if (!event.target.closest?.(".prontera-gswitch")) {
      this.close();
    }
  };

  onDocumentKeydown = (event) => {
    if (event.key === "Escape") {
      this.close();
      document.querySelector(".prontera-gswitch__toggle")?.focus();
    }
  };

  get entries() {
    return switchEntries(pageContext(this.router), config()).map((entry) => ({
      ...entry,
      label:
        entry.key === NETWORK
          ? i18n(themePrefix("shell.switch.network"))
          : entry.label,
    }));
  }

  // The header is "minimized" while a topic's title is docked in it; the
  // switch then keeps its seals and drops the names.
  get compact() {
    return this.args.outletArgs?.minimized ? "--compact" : "";
  }

  get current() {
    return this.entries.find((entry) => entry.current);
  }

  get label() {
    return i18n(themePrefix("shell.switch.label"));
  }

  get toggleLabel() {
    return `${i18n(themePrefix("shell.switch.open"))}: ${this.current?.label ?? ""}`;
  }

  willDestroy() {
    super.willDestroy(...arguments);
    this.unlisten();
  }

  unlisten() {
    document.removeEventListener("click", this.onDocumentClick);
    document.removeEventListener("keydown", this.onDocumentKeydown);
  }

  @action
  toggle() {
    if (this.open) {
      this.close();
      return;
    }
    this.open = true;
    document.addEventListener("click", this.onDocumentClick);
    document.addEventListener("keydown", this.onDocumentKeydown);
  }

  @action
  close() {
    this.open = false;
    this.unlisten();
  }

  <template>
    <nav
      class="prontera-gswitch {{if this.open '--open'}} {{this.compact}}"
      aria-label={{this.label}}
    >
      <button
        type="button"
        class="prontera-gswitch__toggle"
        aria-expanded={{if this.open "true" "false"}}
        aria-controls="prontera-gswitch-list"
        aria-label={{this.toggleLabel}}
        {{on "click" this.toggle}}
      >
        {{#if this.current.seal}}
          <span
            class="prontera-seal"
            data-game={{this.current.key}}
            aria-hidden="true"
          >{{this.current.seal}}</span>
        {{else}}
          <svg
            class="prontera-gswitch__net"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <circle cx="10" cy="4.5" r="2.5" />
            <circle cx="4.5" cy="15" r="2.5" />
            <circle cx="15.5" cy="15" r="2.5" />
            <path d="M8.8 6.7 5.7 12.8M11.2 6.7l3.1 6.1M7 15h6" />
          </svg>
        {{/if}}
        <svg
          class="prontera-gswitch__chev"
          viewBox="0 0 10 6"
          aria-hidden="true"
        >
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>
      <div class="prontera-gswitch__list" id="prontera-gswitch-list">
        {{#each this.entries as |entry|}}
          <a
            href={{entry.href}}
            class="prontera-gswitch__opt {{if entry.current '--on'}}"
            data-game={{entry.key}}
            aria-current={{if entry.current "true"}}
            title={{entry.label}}
            {{on "click" this.close}}
          >
            {{#if entry.seal}}
              <span
                class="prontera-seal"
                data-game={{entry.key}}
                aria-hidden="true"
              >{{entry.seal}}</span>
            {{/if}}
            <span class="prontera-gswitch__name">{{entry.label}}</span>
          </a>
        {{/each}}
      </div>
    </nav>
  </template>
}
