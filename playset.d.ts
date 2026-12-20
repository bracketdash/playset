// Type definitions for Playset 0.1.0

export type ThemeMode = "auto" | "light" | "dark";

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
  /** Set and save the mode, and fire "ps-themechange" on document. */
  set(mode: ThemeMode): void;
  toggle(): void;
}

export interface PlaysetAPI {
  version: string;
  SPEEDS: ["Normal", "Fast", "Instant"];
  /** True when the device asks for reduced motion. */
  calm(): boolean;
  theme: Theme;
  choice(el: HTMLElement, options: {
    label?: string;
    options: ChoiceOption[];
    value?: string | number;
    onPick?(id: string | number): void;
  }): ChoiceControl;
  seats(el: HTMLElement, options: {
    sides: { name: string }[];
    levels?: SeatLevel[];
    manual?: string;
    label?: string;
    value?: string[];
    onPick?(side: number, id: string): void;
  }): SeatsControl;
  confirm(button: HTMLButtonElement, options: {
    again?: string | (() => string);
    ms?: number;
    when?(): boolean;
    onConfirm(): void;
  }): ConfirmControl;
  help(dialog: HTMLDialogElement, options?: { opener?: HTMLElement | null }): HelpControl;
  fly(layer: HTMLElement, from: Element, to: Element, options?: { text?: string; dot?: string; ms?: number }): Promise<void>;
  icons: { moon: string; sun: string; question: string; cross: string };
}

declare const Playset: PlaysetAPI;
export default Playset;
export const version: PlaysetAPI["version"];
export const SPEEDS: PlaysetAPI["SPEEDS"];
export const calm: PlaysetAPI["calm"];
export const theme: PlaysetAPI["theme"];
export const choice: PlaysetAPI["choice"];
export const seats: PlaysetAPI["seats"];
export const confirm: PlaysetAPI["confirm"];
export const help: PlaysetAPI["help"];
export const fly: PlaysetAPI["fly"];
export const icons: PlaysetAPI["icons"];

export interface PsThemeToggleElement extends HTMLElement {
  readonly button: HTMLButtonElement;
}

export interface PsHelpElement extends HTMLElement {
  readonly button: HTMLButtonElement;
  readonly dialog: HTMLDialogElement | null;
  open(): void;
  close(): void;
}

export interface PsChoiceElement extends HTMLElement {
  value: string;
}

export interface PsConfirmElement extends HTMLElement {
  readonly button: HTMLButtonElement;
  /** When it returns false (nothing to lose), one tap confirms. */
  shouldAsk: (() => boolean) | null;
  reset(): void;
}

export interface PsSeatsElement extends HTMLElement {
  value: string[];
  thinking(side: number): void;
}

declare global {
  interface Window { Playset: PlaysetAPI; }
  interface HTMLElementTagNameMap {
    "ps-theme-toggle": PsThemeToggleElement;
    "ps-help": PsHelpElement;
    "ps-choice": PsChoiceElement;
    "ps-confirm": PsConfirmElement;
    "ps-seats": PsSeatsElement;
  }
  interface DocumentEventMap {
    "ps-themechange": CustomEvent<{ theme: ThemeMode; dark: boolean }>;
  }
}
