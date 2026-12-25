// Type definitions for Playset utils 1.5.0
import type { PlaysetPlugin } from "../../playset.js";

/** A function that gives numbers in [0, 1), like Math.random. */
export type Rng = () => number;

export interface Random {
  /** Shuffle `list` in place and return it. */
  shuffle<T>(list: T[], rng?: Rng): T[];
  /** A random item from `list` (undefined if it's empty). */
  pick<T>(list: readonly T[], rng?: Rng): T | undefined;
  /** `k` different items from `list`, in a random order, as a new array. */
  sample<T>(list: readonly T[], k: number, rng?: Rng): T[];
  /** A random whole number from `min` to `max`, both included. */
  int(min: number, max: number, rng?: Rng): number;
  /** A random item from `list`, but not `last` when there's another to give. */
  another<T>(list: readonly T[], last?: T, rng?: Rng): T;
  /**
   * A repeatable stand-in for Math.random: the same seed gives the same numbers. Whole numbers
   * that are close together start with nearly the same number; text seeds don't.
   */
  seeded(seed?: number | string): Rng;
  /** A seed (a whole number) from some text. */
  seedFrom(text: string): number;
  /** A date as a number, 20260314 for 14 March 2026: today's unless you pass one. For a daily puzzle, seeded(String(today())). */
  today(date?: Date): number;
}

export interface UndoHistory<Step> {
  /** The plain array of steps, oldest first, to save. */
  readonly list: Step[];
  readonly length: number;
  push(step: Step): void;
  undo(): Step | undefined;
  canUndo(): boolean;
  clear(): void;
  /** Drop the oldest half; false when there's nothing to drop. For write()'s `shrink`. */
  halve(): boolean;
}

export interface Store {
  /** The saved value under `key`, or `fallback` if there's none or it can't be read. */
  read<T = unknown>(key: string, fallback?: T): T;
  /** Save `value` under `key`. Returns true if it was saved. */
  write(key: string, value: unknown, options?: { shrink?(value: any): boolean | void }): boolean;
  /** Delete the save under `key`. */
  forget(key: string): void;
  /** An undo history that keeps at most `limit` steps. */
  history<Step = unknown>(limit?: number, start?: unknown, normalize?: (step: any) => Step): UndoHistory<Step>;
}

export type ArrowKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

/** Keyboard play on a board, from grid.keys(). */
export interface BoardKeys {
  /**
   * Call it once the board is drawn: if the square the keyboard was on can't be used any more, the
   * nearest one that can gets the focus.
   */
  keep(): void;
  /** Stop listening. */
  stop(): void;
}

export interface BoardKeysOptions {
  /** The squares in reading order. A gap in the board can be null. */
  cells: ArrayLike<HTMLElement | null> | (() => ArrayLike<HTMLElement | null>);
  /** How many columns the board has. */
  cols: number | (() => number);
  /** How many rows; worked out from the squares unless you say. */
  rows?: number | (() => number);
  /** Squares to pass over. Unless you say, the ones that are disabled or have a negative tabIndex. */
  skip?: (square: number, el: HTMLElement | null) => boolean;
  /** Going off one edge comes back on at the other. */
  wrap?: boolean;
  /** Left and right run on to the row before or after. */
  flow?: boolean;
  /** Where a key goes from square i: a square, -1 to leave the key alone, or nothing for the usual way. */
  to?: ((square: number, event: KeyboardEvent) => number | void) | null;
}

export interface Grid {
  /** For every square, the squares touching it: `orth` (up to 4) and `around` (up to 8). */
  neighbors(rows: number, cols?: number): { orth: number[][]; around: number[][] };
  /** The square at row r, column c, or -1 if that's off the board. */
  at(r: number, c: number, cols: number, rows?: number): number;
  /** [row, column] of square i. */
  rowCol(i: number, cols: number): [number, number];
  /** Steps from square a to square b, across and up and down only. */
  distance(a: number, b: number, cols: number): number;
  /** Where an arrow key goes from square i: i if it can't move, -1 for any other key. */
  arrow(
    i: number,
    key: ArrowKey | (string & {}),
    cols: number,
    rows?: number,
    options?: { wrap?: boolean; flow?: boolean; skip?: ((square: number) => boolean) | null },
  ): number;
  /** Keyboard play on a board of buttons: arrow keys, and keeping the keyboard's place. */
  keys(board: HTMLElement, options: BoardKeysOptions): BoardKeys;
  /** Every straight run of `length` squares: across, down and both diagonals. */
  lines(length: number, cols: number, rows?: number): number[][];
  /** For every square, the squares in each of the 8 directions, nearest first. */
  rays(cols: number, rows?: number): number[][][];
}

export interface Dice {
  /** Roll one die: a whole number from 1 to `sides`. */
  roll(sides?: number, rng?: Rng): number;
  /** Roll k dice: an array of faces. */
  rollMany(k: number, sides?: number, rng?: Rng): number[];
  /** Every different way k dice can land, ignoring order, each with its chance. */
  outcomes(k: number, sides?: number): { counts: number[]; p: number }[];
  /** The faces in a counts array, lowest first. */
  diceOf(counts: readonly number[]): number[];
  /** The counts array for some faces. */
  countsOf(dice: readonly number[], sides?: number): number[];
}

export interface Combos {
  /** Every way to choose k items from `list`, keeping their order. */
  combinations<T>(list: readonly T[], k: number): T[][];
  /** Every choice of between `min` and `max` items, the smallest choices first. */
  subsets<T>(list: readonly T[], options?: { min?: number; max?: number }): T[][];
  /** Every ordering of `list`. */
  permutations<T>(list: readonly T[]): T[][];
}

/** A code: a string, or an array of symbols. */
export type Code = string | readonly unknown[];
/** A guess with its score: [guess, exact, near]. */
export type Clue = [guess: Code, exact: number, near: number];
export type Color = "green" | "yellow" | "gray";

export interface Codes {
  /** Score a guess against a code: [exact, near]. */
  score(guess: Code, code: Code): [exact: number, near: number];
  /** Every code of `length` symbols drawn from `symbols`, as arrays. */
  allCodes<T>(symbols: Iterable<T>, length: number): T[][];
  /** Whether `code` could be the secret, given the clues so far. */
  fits(clues: readonly Clue[], code: Code): boolean;
  /** Every score a guess of `length` symbols can get. */
  scores(length: number): [exact: number, near: number][];
  /** The green, yellow and gray marks a word game gives `guess` when the answer is `answer`. */
  colors(guess: Code, answer: Code): Color[];
}

export interface PlaysetUtils {
  version: string;
  plugin: PlaysetPlugin;
  random: Random;
  store: Store;
  grid: Grid;
  dice: Dice;
  combos: Combos;
  codes: Codes;
}

declare const PlaysetUtils: PlaysetUtils;
export default PlaysetUtils;
export const version: string;
export const plugin: PlaysetPlugin;
export const random: Random;
export const store: Store;
export const grid: Grid;
export const dice: Dice;
export const combos: Combos;
export const codes: Codes;

// With the plugin installed, each group is on Playset too.
declare module "../../playset.js" {
  interface PlaysetAPI {
    random: Random;
    store: Store;
    grid: Grid;
    dice: Dice;
    combos: Combos;
    codes: Codes;
  }
}

declare global {
  interface Window {
    PlaysetUtils: PlaysetUtils;
  }
}
