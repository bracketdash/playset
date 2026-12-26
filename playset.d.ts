// Type definitions for Playset 1.5.0
// Framework typings for the elements (React and other JSX, Vue, Svelte) are in types/,
// generated from custom-elements.json.

export type ThemeMode = "auto" | "light" | "dark";
export type SpeedMode = "normal" | "fast";

/* ---------- the functions ---------- */

export interface ChoiceOption {
  id: string | number;
  name: string;
  disabled?: boolean;
}

export interface ChoiceControl {
  /** Show a new value without calling onPick. */
  set(id: string | number): void;
  get(): string | number;
}

export interface SeatLevel {
  id: string;
  name: string;
}

export interface SeatsControl {
  /** Show new values without calling onPick. */
  set(values: string[]): void;
  get(): string[];
  /** Turn that side's orb; -1 stops every orb. */
  thinking(side: number): void;
}

export interface ConfirmControl {
  /** Put the button back at once. */
  reset(): void;
}

/** What Playset.autoplay needs to know. */
export interface AutoplayOptions {
  /** Make the next move. Return how many milliseconds to wait before the one after, or nothing when there isn't one. */
  step(): number | void;
  /** How many times normal speed to go: a number, or a function asked before each wait. The speed switch's (Playset.speed) unless you say. */
  rate?: number | (() => number);
  /** The button's word. "Auto" unless you say. */
  label?: string;
  /** Asked when there's no move left: true to go on with a new game after `pause`. */
  again?(): boolean;
  /** Set up the new game. */
  restart?(): void;
  /** How long to wait before the new game, in milliseconds. 2500 unless you say. */
  pause?: number;
  /** Called when it starts or stops. */
  onChange?(on: boolean): void;
}

/** What Playset.autoplay returns. */
export interface AutoplayControl {
  readonly on: boolean;
  /** True between games: still on, and about to start another. */
  readonly waiting: boolean;
  start(): void;
  stop(): void;
  toggle(): void;
  /** Run `change`, such as dealing another puzzle, and carry on with it if it was on. */
  renew(change: () => void): void;
}

export interface HelpControl {
  dialog: HTMLDialogElement;
  open(): void;
  close(): void;
}

export interface Theme {
  /** Where the choice is saved in localStorage. Default "ps-theme". */
  storageKey: string;
  get(): ThemeMode;
  isDark(): boolean;
  /** Set and save the mode ("auto" clears the saved choice), and fire "ps-themechange" on document. */
  set(mode: ThemeMode): void;
  /** The mode a toggle moves to: light, then dark, then auto (the device's), then light again. */
  next(): ThemeMode;
  /** Move on to the next mode. */
  toggle(): void;
}

/** How quickly things move, saved for every page on the site. */
export interface Speed {
  /** Where the choice is saved in localStorage. Default "ps-speed". */
  storageKey: string;
  /** How many times normal speed fast is. Default 2.5. */
  fast: number;
  get(): SpeedMode;
  /** Set and save the speed ("normal" clears the saved choice), and fire "ps-speedchange" on document. */
  set(speed: SpeedMode): void;
  toggle(): void;
  /** How many times normal speed to go: 1, or `fast`. Divide a wait of your own by it. */
  rate(): number;
}

/** What Playset.motion returns: animations that all stop together. */
export interface MotionControl {
  /** element.animate(), at the speed switch's speed, with fill: "backwards" unless you say. */
  run(el: Element, frames: Keyframe[] | PropertyIndexedKeyframes | null, options?: KeyframeAnimationOptions): Animation;
  /** Cancel everything run() started, then call onStop. */
  stop(): void;
}

/** The elements a puzzle page uses, by the ids it looks for. */
export type PuzzlePart =
  | "bar"
  | "said"
  | "note"
  | "mode-hint"
  | "modes"
  | "sizes"
  | "undo"
  | "notes"
  | "clear"
  | "random"
  | "solve"
  | "step"
  | "auto"
  | "hints"
  | "again";

/** The answers a puzzle's solver found, two at most: each is a list of marks. */
export type PuzzleAnswers = number[][] & {
  /** It ran out of time. */
  gaveUp?: boolean;
  /** What's wrong with the puzzle, if it knows. */
  why?: string;
};

export interface PuzzleStep {
  /** The marks to make: [[place, mark], …]. */
  got: [place: number, mark: number][];
  /** What it did and why. */
  words: string;
  /** The place to select, if any. */
  select?: number;
}

/** What Playset.puzzle needs to know: how the puzzle works. P is a puzzle, which has to be plain data. */
export interface PuzzleOptions<P = any> {
  /** What it's saved under. */
  storageKey: string;
  /** A clean puzzle from saved data, or null. */
  read(saved: any): P | null;
  /** A random puzzle, and not `last` again. With no size, the one to start with. */
  random(size?: number, last?: P | null): P;
  /** The puzzle with nothing in it, at the same size. */
  clear(puzzle: P): P;
  /** The puzzle at another size, keeping what fits. Only needed with "sizes". */
  resize?(puzzle: P, size: number): P;
  blank(puzzle: P): boolean;
  /** How many marks there are room for. */
  count(puzzle: P): number;
  /** The biggest mark. Marks are whole numbers, 0 for none. */
  most: number;
  solve(puzzle: P): PuzzleAnswers;
  /** Could this mark be part of the answer? Without it, a mark has to be the same as the answer's. */
  right?(mark: number, answer: number): boolean;
  /** The next step from here, or null. */
  next(puzzle: P, marks: number[], answer: number[]): PuzzleStep | null;
  finished(puzzle: P, marks: number[]): boolean;
  /** Has every place a mark? */
  full?(puzzle: P, marks: number[]): boolean;
  /** Such as "The 4 at row 1, column 2". */
  name(place: number, mark: number, puzzle: P): string;
  /** What marks are called: "numbers". */
  things: string;
  /** What to say when there's no answer. */
  none: string;
  /** A line on what a tap does, playing and setting up. */
  how: { play: string; setup: string };
  draw(page: PuzzleControl<P>): void;
  /** Move the keyboard to a place. */
  focus(place: number): void;
  /** A key that isn't an arrow. */
  key?(event: KeyboardEvent, page: PuzzleControl<P>): void;
  /** Shift and an arrow: 0 up, 1 right, 2 down, 3 left. */
  side?(page: PuzzleControl<P>, way: number): void;
  /** How long Auto waits after a step, in milliseconds. 420 unless you say. */
  pace?(puzzle: P): number;
  /** How many places can be selected, if it isn't one for each mark. */
  places?(puzzle: P): number;
  /** Your own elements, in place of the ones with these ids. */
  parts?: Partial<Record<PuzzlePart, HTMLElement>>;
  /** How many Undo steps to keep. 200 unless you say. */
  limit?: number;
}

/** What Playset.puzzle returns, and what draw() gets. */
export interface PuzzleControl<P = any> {
  readonly puzzle: P;
  readonly marks: number[];
  /** 1 for each mark the solver made. */
  readonly by: number[];
  /** Each place's small notes, a bit for each number. */
  readonly notes: number[];
  /** Is the puzzle being changed, rather than played? */
  readonly setup: boolean;
  readonly hints: boolean;
  readonly solved: boolean;
  /** Undefined during the first draw, before Auto is ready. */
  readonly auto: AutoplayControl;
  selected: number;
  /** The places the last step showed. */
  latest: Set<number>;
  /** True while the pad makes small notes. */
  noting: boolean;
  /** Make marks. Those with the same `join` as the last ones go in one Undo step with them. */
  mark(list: [place: number, mark: number][], join?: unknown): void;
  /** Write a small note in a place, or take it out. */
  note(place: number, mark: number): void;
  /** Change the puzzle itself. The marks go, since they were for another one. */
  change(puzzle: P): void;
  /** Draw it all again, with a line to say under the board. */
  update(words?: string): void;
}

/**
 * A plugin: something that adds to Playset. A plugin's own types can describe what it adds
 * by extending PlaysetAPI:
 *
 *   declare module "playset" {
 *     interface PlaysetAPI { confetti: { burst(): void } }
 *   }
 */
export interface PlaysetPlugin<Options = unknown> {
  /** The plugin's name. What install returns becomes Playset[name]. */
  name: string;
  version?: string;
  /** Names of plugins that must be installed first. */
  requires?: string[];
  /** Adds to Playset, or returns what becomes Playset[name]. */
  install(Playset: PlaysetAPI, options?: Options): unknown;
}

export interface PlaysetAPI {
  version: string;
  /** Install a plugin (once). Returns Playset, so calls chain. */
  use<Options>(plugin: PlaysetPlugin<Options>, options?: Options): PlaysetAPI;
  /** Is the plugin with this name installed? */
  has(name: string): boolean;
  /** The installed plugins, by name. */
  plugins: Readonly<Record<string, { readonly name: string; readonly version: string }>>;
  /** The base class of Playset's elements, for plugins that add their own: setup() runs once. */
  Element: typeof PsElement;
  /** Define a custom element, unless that tag is already defined. */
  define(tag: string, Class: CustomElementConstructor): void;
  SPEEDS: ["Normal", "Fast", "Instant"];
  /** True when the device asks for reduced motion. */
  calm(): boolean;
  /** How much bigger an element is drawn than its CSS says: 1, or more where Playset scales the page up. */
  zoom(el: HTMLElement): number;
  theme: Theme;
  speed: Speed;
  choice(
    el: HTMLElement,
    options: {
      label?: string | null;
      options: ChoiceOption[];
      value?: string | number;
      onPick?(id: string | number): void;
    },
  ): ChoiceControl;
  seats(
    el: HTMLElement,
    options: {
      sides: { name: string }[];
      levels?: SeatLevel[];
      manual?: string;
      label?: string;
      value?: string[];
      onPick?(side: number, id: string): void;
    },
  ): SeatsControl;
  confirm(
    button: HTMLButtonElement,
    options: {
      again?: string | (() => string);
      ms?: number;
      when?(): boolean;
      onConfirm(): void;
    },
  ): ConfirmControl;
  /** A button that plays by itself until it's tapped again, or there's nothing left to do. */
  autoplay(button: HTMLButtonElement, options: AutoplayOptions): AutoplayControl;
  /** A puzzle to play that the page can also solve: moves, hints, Auto, Undo and saving. Needs the utils plugin. */
  puzzle<P = any>(app: PuzzleOptions<P>): PuzzleControl<P>;
  /** Animations that all stop together, at the speed switch's speed. */
  motion(options?: { onStop?(): void }): MotionControl;
  help(dialog: HTMLDialogElement, options?: { opener?: HTMLElement | null }): HelpControl;
  fly(
    layer: HTMLElement,
    from: Element,
    to: Element,
    options?: { text?: string; dot?: string; ms?: number },
  ): Promise<void>;
  icons: {
    moon: string;
    sun: string;
    monitor: string;
    question: string;
    cross: string;
    play: string;
    pause: string;
    slow: string;
    fast: string;
  };
}

declare const Playset: PlaysetAPI;
export default Playset;
export const version: PlaysetAPI["version"];
export const SPEEDS: PlaysetAPI["SPEEDS"];
export const calm: PlaysetAPI["calm"];
export const zoom: PlaysetAPI["zoom"];
export const theme: PlaysetAPI["theme"];
export const speed: PlaysetAPI["speed"];
export const choice: PlaysetAPI["choice"];
export const seats: PlaysetAPI["seats"];
export const confirm: PlaysetAPI["confirm"];
export const autoplay: PlaysetAPI["autoplay"];
export const puzzle: PlaysetAPI["puzzle"];
export const motion: PlaysetAPI["motion"];
export const help: PlaysetAPI["help"];
export const fly: PlaysetAPI["fly"];
export const icons: PlaysetAPI["icons"];
export const use: PlaysetAPI["use"];
export const has: PlaysetAPI["has"];
export const plugins: PlaysetAPI["plugins"];
export const define: PlaysetAPI["define"];

/**
 * The base class of Playset's elements. Extend it (as Playset.Element) for an element
 * that sets itself up once, after its children have been parsed.
 */
export declare class PsElement extends HTMLElement {
  /** Return true to wait until the element's children are parsed before setup(). */
  static readonly usesChildren?: boolean;
  /** Runs once, the first time the element is on the page. */
  setup(): void;
  /** Dispatches a bubbling CustomEvent. */
  emit(name: string, detail?: unknown): void;
}

/* ---------- the elements ---------- */

/** The detail of <ps-theme-toggle>'s change event. */
export interface PsThemeChangeDetail {
  theme: ThemeMode;
  dark: boolean;
}

/** The detail of <ps-speed-toggle>'s change event. */
export interface PsSpeedChangeDetail {
  speed: SpeedMode;
  rate: number;
}

/** The detail of <ps-choice>'s change event. */
export interface PsChoiceChangeDetail {
  value: string;
}

/** The detail of <ps-seats>' change event. */
export interface PsSeatsChangeDetail {
  /** Which side changed, from 0. */
  side: number;
  /** What it changed to: "manual" or a level id. */
  value: string;
  /** Every side's choice. */
  values: string[];
}

type Listener<T, E> = (this: T, ev: E) => any;

/** Events of <ps-theme-toggle>, <ps-speed-toggle>, <ps-choice> and <ps-seats>: the DOM's, with their own change. */
type WithChange<D> = Omit<HTMLElementEventMap, "change"> & { change: CustomEvent<D> };

export type PsThemeToggleEventMap = WithChange<PsThemeChangeDetail>;
export type PsSpeedToggleEventMap = WithChange<PsSpeedChangeDetail>;
export type PsHelpEventMap = HTMLElementEventMap & { open: CustomEvent<undefined>; close: CustomEvent<undefined> };
export type PsChoiceEventMap = WithChange<PsChoiceChangeDetail>;
export type PsConfirmEventMap = HTMLElementEventMap & { confirm: CustomEvent<undefined> };
export type PsSeatsEventMap = WithChange<PsSeatsChangeDetail>;

/** <ps-theme-toggle>: a light / dark / system switch, saved in the browser. */
export declare class PsThemeToggle extends HTMLElement {
  /** The button it draws. */
  readonly button: HTMLButtonElement | null;
  addEventListener<K extends keyof PsThemeToggleEventMap>(
    type: K,
    listener: Listener<PsThemeToggle, PsThemeToggleEventMap[K]>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof PsThemeToggleEventMap>(
    type: K,
    listener: Listener<PsThemeToggle, PsThemeToggleEventMap[K]>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/** <ps-speed-toggle>: a normal / fast switch for animations, saved in the browser. */
export declare class PsSpeedToggle extends HTMLElement {
  /** The button it draws. */
  readonly button: HTMLButtonElement | null;
  addEventListener<K extends keyof PsSpeedToggleEventMap>(
    type: K,
    listener: Listener<PsSpeedToggle, PsSpeedToggleEventMap[K]>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof PsSpeedToggleEventMap>(
    type: K,
    listener: Listener<PsSpeedToggle, PsSpeedToggleEventMap[K]>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/** <ps-help>: a "?" button that opens its contents in a help window. */
export declare class PsHelp extends HTMLElement {
  /** The window. */
  readonly dialog: HTMLDialogElement | null;
  /** The "?" button. */
  readonly button: HTMLButtonElement | null;
  /** Open the window. */
  open(): void;
  /** Close the window. */
  close(): void;
  addEventListener<K extends keyof PsHelpEventMap>(
    type: K,
    listener: Listener<PsHelp, PsHelpEventMap[K]>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof PsHelpEventMap>(
    type: K,
    listener: Listener<PsHelp, PsHelpEventMap[K]>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/** <ps-choice>: a row of choices, one picked. */
export declare class PsChoice extends HTMLElement {
  /** The picked option's value. Setting it doesn't fire change. */
  value: string;
  addEventListener<K extends keyof PsChoiceEventMap>(
    type: K,
    listener: Listener<PsChoice, PsChoiceEventMap[K]>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof PsChoiceEventMap>(
    type: K,
    listener: Listener<PsChoice, PsChoiceEventMap[K]>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/** <ps-confirm>: asks for a second tap before the button inside it acts. */
export declare class PsConfirm extends HTMLElement {
  /** When it returns false (there's nothing to lose), one tap confirms. */
  shouldAsk: (() => boolean) | null;
  /** The button it wraps. */
  readonly button: HTMLButtonElement | null;
  /** Put the button back at once. */
  reset(): void;
  addEventListener<K extends keyof PsConfirmEventMap>(
    type: K,
    listener: Listener<PsConfirm, PsConfirmEventMap[K]>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof PsConfirmEventMap>(
    type: K,
    listener: Listener<PsConfirm, PsConfirmEventMap[K]>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

/** <ps-seats>: who plays each side, a person or an AI at a level. */
export declare class PsSeats extends HTMLElement {
  /** Who plays each side: "manual" or a level id. Setting it doesn't fire change. */
  value: string[];
  /** Turn that side's orb while its AI thinks; -1 stops every orb. */
  thinking(side: number): void;
  addEventListener<K extends keyof PsSeatsEventMap>(
    type: K,
    listener: Listener<PsSeats, PsSeatsEventMap[K]>,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof PsSeatsEventMap>(
    type: K,
    listener: Listener<PsSeats, PsSeatsEventMap[K]>,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface Window {
    Playset: PlaysetAPI;
    /** Where a plugin loaded by a <script> queues itself: PlaysetPlugins.push(plugin). */
    PlaysetPlugins?: { push(...plugins: (PlaysetPlugin | [PlaysetPlugin, unknown])[]): unknown };
  }
  interface HTMLElementTagNameMap {
    "ps-theme-toggle": PsThemeToggle;
    "ps-speed-toggle": PsSpeedToggle;
    "ps-help": PsHelp;
    "ps-choice": PsChoice;
    "ps-confirm": PsConfirm;
    "ps-seats": PsSeats;
  }
  interface DocumentEventMap {
    "ps-themechange": CustomEvent<PsThemeChangeDetail>;
    "ps-speedchange": CustomEvent<PsSpeedChangeDetail>;
  }
}
