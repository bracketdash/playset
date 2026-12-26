import type { DefineComponent } from "vue";

type PsThemeToggleProps = {
  /** Where the choice is saved in localStorage. Default "ps-theme". */
  "storage-key"?: string;

  /** The theme was switched. */
  onchange?: (e: CustomEvent<{ theme: "auto" | "light" | "dark"; dark: boolean }>) => void;
};

type PsSpeedToggleProps = {
  /** Where the choice is saved in localStorage. Default "ps-speed". */
  "storage-key"?: string;

  /** The speed was switched. */
  onchange?: (e: CustomEvent<{ speed: "normal" | "fast"; rate: number }>) => void;
};

type PsHelpProps = {
  /** The button's name. Without it, a title starting "How to play" gives "How to play", any other "Help". */
  label?: string;

  /** The window opened. */
  onopen?: (e: CustomEvent<never>) => void;
  /** The window closed. */
  onclose?: (e: CustomEvent<never>) => void;
};

type PsChoiceProps = {
  /** The picked option's value. */
  value?: string;
  /** The group's accessible name. */
  label?: string;

  /** A person picked an option. Setting `value` doesn't fire it. */
  onchange?: (e: CustomEvent<{ value: string }>) => void;
};

type PsConfirmProps = {
  /** What the button says while it waits. Default "Tap again to be sure". */
  again?: string;
  /** How long it waits, in milliseconds. Default 4000. */
  ms?: number;
  /** When it returns false (there's nothing to lose), one tap confirms. Not `when`:
browsers now give every element a built-in when() method. */
  shouldAsk?: (() => boolean) | null;
  /** The second tap, or the only one when `shouldAsk` returns false. */
  onconfirm?: (e: CustomEvent<never>) => void;
};

type PsSeatsProps = {
  /** Who plays each side: "manual" or a level id, one per side. As an attribute,
comma-separated: value="manual,medium". */
  value?: string[];
  /** Comma-separated side names; the first moves first. Default "P1,P2". */
  sides?: string;
  /** Comma-separated id:name pairs. Default "low:Low,medium:Mid,high:High". */
  levels?: string;
  /** The word for a person playing. Default "Manual". */
  manual?: string;
  /** The heading over the levels. Default "AI". */
  label?: string;

  /** A person picked who plays a side. Setting `value` doesn't fire it. */
  onchange?: (e: CustomEvent<{ side: number; value: string; values: string[] }>) => void;
};

export type CustomElements = {
  /**
   * A light / dark / system switch, saved in the browser.
   * ---
   *
   *
   * ### **Events:**
   *  - **change** - The theme was switched.
   */
  "ps-theme-toggle": DefineComponent<PsThemeToggleProps>;

  /**
   * A normal / fast switch for animations, saved in the browser.
   * ---
   *
   *
   * ### **Events:**
   *  - **change** - The speed was switched.
   */
  "ps-speed-toggle": DefineComponent<PsSpeedToggleProps>;

  /**
   * A "?" button that opens its contents in a help window.
   * ---
   *
   *
   * ### **Events:**
   *  - **open** - The window opened.
   * - **close** - The window closed.
   *
   * ### **Slots:**
   *  - _default_ - The window's contents: an <h2> title, then paragraphs, lists and so on.
   */
  "ps-help": DefineComponent<PsHelpProps>;

  /**
   * A row of choices, one picked.
   * ---
   *
   *
   * ### **Events:**
   *  - **change** - A person picked an option. Setting `value` doesn't fire it.
   *
   * ### **Slots:**
   *  - _default_ - <option value="…"> elements, one per choice. Disabled ones can't be picked.
   */
  "ps-choice": DefineComponent<PsChoiceProps>;

  /**
   * Asks for a second tap before the button inside it acts.
   * ---
   *
   *
   * ### **Events:**
   *  - **confirm** - The second tap, or the only one when `shouldAsk` returns false.
   *
   * ### **Slots:**
   *  - _default_ - One <button>.
   */
  "ps-confirm": DefineComponent<PsConfirmProps>;

  /**
   * Who plays each side: a person, or an AI at Low, Mid or High.
   * ---
   *
   *
   * ### **Events:**
   *  - **change** - A person picked who plays a side. Setting `value` doesn't fire it.
   */
  "ps-seats": DefineComponent<PsSeatsProps>;
};

declare module "vue" {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface GlobalComponents extends CustomElements {}
}

declare global {
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface IntrinsicElements extends CustomElements {}
  }
}
