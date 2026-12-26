/**
 * This type can be used to create scoped tags for your components.
 *
 * Usage:
 *
 * ```ts
 * import type { ScopedElements } from "path/to/library/jsx-integration";
 *
 * declare module "my-library" {
 *   namespace JSX {
 *     interface IntrinsicElements
 *       extends ScopedElements<'test-', ''> {}
 *   }
 * }
 * ```
 *
 */
export type ScopedElements<Prefix extends string = "", Suffix extends string = ""> = {
  [Key in keyof CustomElements as `${Prefix}${Key}${Suffix}`]: CustomElements[Key];
};

type BaseProps = {
  /** Content added between the opening and closing tags of the element */
  children?: any;
  /** Used for declaratively styling one or more elements using CSS (Cascading Stylesheets) */
  class?: string;
  /** Used for declaratively styling one or more elements using CSS (Cascading Stylesheets) */
  className?: string;
  /** Takes an object where the key is the class name(s) and the value is a boolean expression. When true, the class is applied, and when false, it is removed. */
  classList?: Record<string, boolean | undefined>;
  /** Specifies the text direction of the element. */
  dir?: "ltr" | "rtl";
  /** Contains a space-separated list of the part names of the element that should be exposed on the host element. */
  exportparts?: string;
  /** For <label> and <output>, lets you associate the label with some control. */
  htmlFor?: string;
  /** Specifies whether the element should be hidden. */
  hidden?: boolean | string;
  /** A unique identifier for the element. */
  id?: string;
  /** Keys tell React which array item each component corresponds to */
  key?: string | number;
  /** Specifies the language of the element. */
  lang?: string;
  /** Contains a space-separated list of the part names of the element. Part names allows CSS to select and style specific elements in a shadow tree via the ::part pseudo-element. */
  part?: string;
  /** Use the ref attribute with a variable to assign a DOM element to the variable once the element is rendered. */
  ref?: unknown | ((e: unknown) => void);
  /** Adds a reference for a custom element slot */
  slot?: string;
  /** Prop for setting inline styles */
  style?: Record<string, string | number>;
  /** Overrides the default Tab button behavior. Avoid using values other than -1 and 0. */
  tabIndex?: number;
  /** Specifies the tooltip text for the element. */
  title?: string;
  /** Passing 'no' excludes the element content from being translated. */
  translate?: "yes" | "no";
};

type BaseEvents = {};

export type PsThemeToggleProps = {
  /** Where the choice is saved in localStorage. Default "ps-theme". */
  "storage-key"?: string;

  /** The theme was switched. */
  onchange?: (e: CustomEvent<{ theme: "auto" | "light" | "dark"; dark: boolean }>) => void;
};

export type PsSpeedToggleProps = {
  /** Where the choice is saved in localStorage. Default "ps-speed". */
  "storage-key"?: string;

  /** The speed was switched. */
  onchange?: (e: CustomEvent<{ speed: "normal" | "fast"; rate: number }>) => void;
};

export type PsHelpProps = {
  /** The button's name. Without it, a title starting "How to play" gives "How to play", any other "Help". */
  label?: string;

  /** The window opened. */
  onopen?: (e: CustomEvent<never>) => void;
  /** The window closed. */
  onclose?: (e: CustomEvent<never>) => void;
};

export type PsChoiceProps = {
  /** The picked option's value. */
  value?: string;
  /** The group's accessible name. */
  label?: string;

  /** A person picked an option. Setting `value` doesn't fire it. */
  onchange?: (e: CustomEvent<{ value: string }>) => void;
};

export type PsConfirmProps = {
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

export type PsSeatsProps = {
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
  "ps-theme-toggle": Partial<PsThemeToggleProps & BaseProps & BaseEvents>;

  /**
   * A normal / fast switch for animations, saved in the browser.
   * ---
   *
   *
   * ### **Events:**
   *  - **change** - The speed was switched.
   */
  "ps-speed-toggle": Partial<PsSpeedToggleProps & BaseProps & BaseEvents>;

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
  "ps-help": Partial<PsHelpProps & BaseProps & BaseEvents>;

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
  "ps-choice": Partial<PsChoiceProps & BaseProps & BaseEvents>;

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
  "ps-confirm": Partial<PsConfirmProps & BaseProps & BaseEvents>;

  /**
   * Who plays each side: a person, or an AI at Low, Mid or High.
   * ---
   *
   *
   * ### **Events:**
   *  - **change** - A person picked who plays a side. Setting `value` doesn't fire it.
   */
  "ps-seats": Partial<PsSeatsProps & BaseProps & BaseEvents>;
};
