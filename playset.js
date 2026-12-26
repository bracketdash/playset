/*!
 * Playset v1.6.0: the interactive parts. https://github.com/bracketdash/playset
 * MIT License · (c) Michael Hatch
 *
 * Load it after playset.css, anywhere (defer is fine):
 *   <script src="playset.js" defer></script>
 * or as a module:
 *   import Playset from "playset";          // or "./playset.mjs"
 *
 * Elements (light DOM, so your CSS and playset.css reach inside them):
 *   <ps-theme-toggle>   a light / dark / system switch for the header
 *   <ps-speed-toggle>   a normal / fast switch for how quickly things move
 *   <ps-help>           a "?" button that opens its contents in a window
 *   <ps-choice>         a row of choices, one picked (a segmented control)
 *   <ps-confirm>        asks for a second tap before the button inside it acts
 *   <ps-seats>          who plays each side: a person, or an AI at Low, Mid or High
 *
 * Functions, for pages that build their own markup:
 *   Playset.theme          get, set and follow light / dark / system
 *   Playset.choice(el, o)  Playset.seats(el, o)  Playset.confirm(btn, o)  Playset.help(dialog)
 *   Playset.autoplay(btn, o)          a button that plays by itself until it's tapped again
 *   Playset.puzzle(app)               a puzzle to play that the page can also solve
 *   Playset.motion()                  animations that all stop together, at the speed switch's speed
 *   Playset.speed                     normal or fast: get, set and rate()
 *   Playset.zoom(el)                  how much bigger the page is drawn than its CSS says
 *   Playset.fly(layer, from, to, o)   a piece moving from one square to another
 *   Playset.calm()                    true when the device asks for reduced motion
 *   Playset.SPEEDS                    ["Normal", "Fast", "Instant"]
 *
 * Plugins add to Playset (helpers, word lists, a game engine, your own):
 *   Playset.use(plugin)    Playset.has(name)    Playset.plugins
 *   Playset.Element, Playset.define(tag, Class)   for plugins that add elements
 *
 * The guide: https://bracketdash.github.io/playset/guide.html
 */
(function (root) {
  "use strict";

  const VERSION = "1.6.0";
  const SPEEDS = ["Normal", "Fast", "Instant"];
  const hasDOM = typeof document !== "undefined";

  /* ---------- small helpers ---------- */

  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /** True when the device asks for less motion: skip flights and flashes, keep pauses short. */
  const calm = () => !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /**
   * How much bigger an element is drawn than its own CSS says: 1, or more on a big screen, where Playset
   * scales the page up. getBoundingClientRect() measures the screen, so divide by this for a
   * position or a move in CSS pixels.
   */
  const zoom = (el) => el.getBoundingClientRect().width / el.offsetWidth || 1;

  /** Arrow keys move along a radio group (and pick), as in any radio group. */
  function arrows(group, pick) {
    group.addEventListener("keydown", (e) => {
      const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!dir) return;
      const all = [...group.querySelectorAll('[role="radio"]:not(:disabled)')];
      const at = all.indexOf(document.activeElement);
      if (at < 0) return;
      e.preventDefault();
      const next = all[(at + dir + all.length) % all.length];
      next.focus();
      pick(next);
    });
  }

  /** One Tab stop for a radio group: the picked button, or the first that works if none is picked (or it's disabled). */
  function tabStop(buttons) {
    const works = buttons.filter((b) => !b.disabled);
    const stop = works.find((b) => b.getAttribute("aria-checked") === "true") || works[0];
    for (const b of buttons) b.tabIndex = b === stop ? 0 : -1;
  }

  const ICONS = {
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/>' +
      '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    monitor:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 20.5h6M12 16.5v4"/></svg>',
    question:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
      '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 3.9"/>' +
      '<circle cx="12" cy="17.1" r="1.15" fill="currentColor"/></svg>',
    cross:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12-7.5z"/></svg>',
    slow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6"/></svg>',
    fast: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M6 6l6 6-6 6M12 6l6 6-6 6"/></svg>',
    pause:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  };

  /* ---------- theme ---------- */

  /**
   * Light and dark. The mode is "auto" (follow the device), "light" or "dark", kept
   * on <html data-ps-theme> and saved in localStorage under theme.storageKey.
   * To avoid a flash of the wrong theme, put this line in <head> before the stylesheet:
   *   <script>try{document.documentElement.dataset.psTheme=localStorage.getItem("ps-theme")||"auto"}catch(e){document.documentElement.dataset.psTheme="auto"}</script>
   */
  const theme = {
    storageKey: "ps-theme",
    get() {
      const m = hasDOM && document.documentElement.dataset.psTheme;
      return m === "light" || m === "dark" ? m : "auto";
    },
    isDark() {
      const m = theme.get();
      return (
        m === "dark" || (m === "auto" && !!(root.matchMedia && root.matchMedia("(prefers-color-scheme: dark)").matches))
      );
    },
    /** Set and save the mode, and tell the page (a "ps-themechange" event on document). */
    set(mode) {
      if (!hasDOM) return;
      const m = mode === "light" || mode === "dark" ? mode : "auto";
      document.documentElement.dataset.psTheme = m;
      try {
        if (m === "auto") localStorage.removeItem(theme.storageKey);
        else localStorage.setItem(theme.storageKey, m);
      } catch (e) {
        /* private browsing: still switches this page */
      }
      changed();
    },
    /** The next mode, as the toggle cycles them: light, dark, then auto (the device's). */
    next() {
      return { light: "dark", dark: "auto", auto: "light" }[theme.get()];
    },
    /** Move on to the next mode. */
    toggle() {
      theme.set(theme.next());
    },
  };

  /** Match the phone's browser bar to the header, which is darker in dark mode. */
  function matchBar() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--ps-header-bg").trim();
      if (bg) meta.content = bg;
    }
  }

  function changed() {
    matchBar();
    document.dispatchEvent(new CustomEvent("ps-themechange", { detail: { theme: theme.get(), dark: theme.isDark() } }));
  }

  /** Without the head line, pick up a saved choice now (the page may flash once). True if there was one. */
  function useSaved() {
    const html = document.documentElement;
    if (html.dataset.psTheme) return false;
    let saved = null;
    try {
      saved = localStorage.getItem(theme.storageKey);
    } catch (e) {
      /* none */
    }
    if (saved !== "light" && saved !== "dark") return false;
    html.dataset.psTheme = saved;
    return true;
  }

  if (hasDOM) {
    const html = document.documentElement;
    useSaved();
    // The page may open dark, so match the bar now (once <head> is parsed, if it isn't yet).
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", matchBar, { once: true });
    else matchBar();
    // Follow the device (while on auto) and other tabs.
    if (root.matchMedia) root.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", changed);
    root.addEventListener("storage", (e) => {
      if (e.key !== theme.storageKey) return;
      html.dataset.psTheme = e.newValue || "auto";
      changed();
    });
  }

  /* ---------- speed ---------- */

  /**
   * How quickly things move: "normal" or "fast", saved in localStorage under speed.storageKey, so every
   * page on the site shares it. <ps-speed-toggle> is the switch. Playset.autoplay and Playset.motion
   * go at this speed by themselves; for a wait of your own, divide it by speed.rate().
   */
  const speed = {
    storageKey: "ps-speed",
    /** How many times normal speed fast is. */
    fast: 2.5,
    get() {
      return pace;
    },
    /** Set and save the speed, and tell the page (a "ps-speedchange" event on document). */
    set(value) {
      pace = value === "fast" ? "fast" : "normal";
      if (!hasDOM) return;
      try {
        if (pace === "fast") localStorage.setItem(speed.storageKey, pace);
        else localStorage.removeItem(speed.storageKey);
      } catch (e) {
        /* private browsing: it lasts until the page closes */
      }
      speedChanged();
    },
    toggle() {
      speed.set(pace === "fast" ? "normal" : "fast");
    },
    /** How many times normal speed to go: 1, or speed.fast. */
    rate() {
      return pace === "fast" ? speed.fast : 1;
    },
  };
  let pace = "normal";

  function readSpeed() {
    try {
      pace = localStorage.getItem(speed.storageKey) === "fast" ? "fast" : "normal";
    } catch (e) {
      /* no storage: normal */
    }
  }

  function speedChanged() {
    document.dispatchEvent(new CustomEvent("ps-speedchange", { detail: { speed: pace, rate: speed.rate() } }));
  }

  if (hasDOM) {
    readSpeed();
    root.addEventListener("storage", (e) => {
      if (e.key !== speed.storageKey && e.key !== null) return;
      readSpeed();
      speedChanged();
    });
  }

  /* ---------- motion ---------- */

  /**
   * Animations that belong together, such as the parts of one move, so one call stops them all.
   *   const motion = Playset.motion();
   *   motion.run(piece, [{ transform: "translateY(-14px)" }, { transform: "none" }], { duration: 220 });
   *   motion.stop();   // a tap, Undo or a new move: show the board as it is
   * run() is element.animate() at the speed of the speed switch, with fill: "backwards" unless you
   * say, and returns the Animation. `onStop` runs after stop(), to take away any extra elements.
   * It doesn't look at Playset.calm(): ask that first, and skip the whole move.
   */
  function motion({ onStop = () => {} } = {}) {
    let running = [];
    return {
      run(el, frames, options) {
        const a = el.animate(frames, { fill: "backwards", ...options });
        a.playbackRate = speed.rate();
        running.push(a);
        return a;
      },
      stop() {
        const list = running;
        running = []; // first, in case an animation's oncancel starts or stops something
        for (const a of list) a.cancel();
        onStop();
      },
    };
  }

  /* ---------- choice ---------- */

  /**
   * A row of choices, one picked, as a .ps-segmented radio group.
   *   Playset.choice(el, { label: "Speed", options: [{ id: 0, name: "Normal" }, …], value: 0, onPick(id) {} })
   * Options may also have `disabled: true`. Returns { set(id), get() }: set shows a new
   * value without calling onPick.
   */
  function choice(el, { label, options, value, onPick }) {
    el.classList.add("ps-segmented");
    el.setAttribute("role", "radiogroup");
    if (label) el.setAttribute("aria-label", label);
    el.innerHTML = options
      .map(
        (o, i) =>
          `<button type="button" role="radio" data-i="${i}"${o.disabled ? " disabled" : ""}>${esc(o.name)}</button>`,
      )
      .join("");
    const buttons = [...el.children];
    let current = value;
    const set = (id) => {
      current = id;
      buttons.forEach((b, i) => {
        const on = String(options[i].id) === String(id);
        b.setAttribute("aria-checked", on);
      });
      tabStop(buttons);
    };
    const pick = (b) => {
      const o = options[+b.dataset.i];
      if (String(o.id) === String(current)) return;
      set(o.id);
      if (onPick) onPick(o.id);
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest('[role="radio"]');
      if (b && !b.disabled && el.contains(b)) pick(b);
    });
    arrows(el, pick);
    set(value);
    return { set, get: () => current };
  }

  /* ---------- seats ---------- */

  const LEVELS = [
    { id: "low", name: "Low" },
    { id: "medium", name: "Mid" },
    { id: "high", name: "High" },
  ];

  /**
   * Who plays each side: "P1", Manual (a person plays that side), then Low, Mid and
   * High under an "AI" label, and an orb that turns while that side thinks.
   *   Playset.seats(el, {
   *     sides: [{ name: "P1" }, { name: "P2" }],   // the first moves first
   *     levels: [{ id: "low", name: "Low" }, …],   // optional: these three are the default
   *     manual: "Manual", label: "AI",             // optional words
   *     value: ["manual", "medium"],               // "manual" or a level id, per side
   *     onPick(side, id) {}
   *   })
   * Returns { set(values), get(), thinking(side) }: thinking(-1) stops every orb.
   */
  function seats(el, { sides, levels = LEVELS, manual = "Manual", label = "AI", value = [], onPick }) {
    el.classList.add("ps-seats");
    el.innerHTML = sides
      .map(
        (s, i) => `
      <div class="ps-seat" role="radiogroup" aria-label="${esc(s.name)}, player ${i + 1}${i === 0 ? ", who moves first" : ""}">
        <span class="ps-seat__who" aria-hidden="true">${esc(s.name)}</span>
        <div class="ps-segmented ps-seat__manual"><button type="button" role="radio" data-side="${i}" data-id="manual">${esc(manual)}</button></div>
        <div class="ps-seat__levels"><span class="ps-seat__label" aria-hidden="true">${esc(label)}</span>
          <div class="ps-segmented">${levels.map((l) => `<button type="button" role="radio" data-side="${i}" data-id="${esc(l.id)}" aria-label="${esc(label)}, ${esc(l.name)}">${esc(l.name)}</button>`).join("")}</div>
        </div>
        <span class="ps-orb" aria-hidden="true"></span>
      </div>`,
      )
      .join("");
    const rows = [...el.querySelectorAll(".ps-seat")];
    let current = sides.map((_, i) => (value[i] === undefined ? "manual" : String(value[i])));
    const show = () =>
      rows.forEach((row, i) => {
        const buttons = [...row.querySelectorAll('[role="radio"]')];
        for (const b of buttons) b.setAttribute("aria-checked", b.dataset.id === current[i]);
        tabStop(buttons);
      });
    const set = (values) => {
      current = sides.map((_, i) => (values[i] === undefined ? current[i] : String(values[i])));
      show();
    };
    const pick = (b) => {
      const side = +b.dataset.side;
      if (current[side] === b.dataset.id) return;
      current[side] = b.dataset.id;
      show();
      if (onPick) onPick(side, b.dataset.id);
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest('[role="radio"]');
      if (b && !b.disabled && el.contains(b)) pick(b);
    });
    rows.forEach((row) => arrows(row, pick));
    show();
    const thinking = (side) =>
      rows.forEach((row, i) => row.querySelector(".ps-orb").classList.toggle("is-active", i === side));
    return { set, get: () => current.slice(), thinking };
  }

  /* ---------- confirm ---------- */

  /**
   * Ask for a second tap before `onConfirm`, but only while `when()` says there's
   * something to lose (a game under way). The button reads `again` in the danger color
   * until it's tapped again, or for `ms`, then goes back to how it was. `again` may be
   * a function, for words that depend on the moment ("2 orders unused").
   *   Playset.confirm(button, { again: "Tap again to start over", when: () => moved, onConfirm() {} })
   * Returns { reset() } to put the button back at once.
   */
  function confirm(button, { again = "Tap again to be sure", ms = 4000, when = () => true, onConfirm }) {
    let timer = null;
    let label = null;
    const reset = () => {
      if (timer === null) return;
      clearTimeout(timer);
      timer = null;
      button.classList.remove("ps-confirming");
      button.innerHTML = label;
    };
    button.addEventListener("click", () => {
      if (timer !== null) {
        reset();
        onConfirm();
        return;
      }
      if (!when()) {
        onConfirm();
        return;
      }
      label = button.innerHTML;
      button.classList.add("ps-confirming");
      button.textContent = typeof again === "function" ? again() : again;
      timer = setTimeout(reset, ms);
    });
    button.addEventListener("blur", () =>
      setTimeout(() => {
        if (document.activeElement !== button) reset();
      }, 0),
    );
    return { reset };
  }

  /* ---------- autoplay ---------- */

  /**
   * A button that plays by itself until it's tapped again, or there's nothing left to do.
   *   const auto = Playset.autoplay(button, { step() { move(best()); return 400; } });
   * `step` makes the next move and returns how many milliseconds to wait before the one
   * after, or nothing when there isn't one. `rate` (a number or a function, asked before
   * each wait) is how many times normal speed to go. `onChange(on)` is called when it
   * starts or stops. Without `rate` it goes at the speed of the speed switch (Playset.speed).
   *
   * To carry on with a new game: when `step` has nothing left and `again()` says true, it
   * waits `pause` ms (time to see how it ended), calls `restart()` and goes on. It counts
   * as on while it waits, so a tap still stops it.
   *
   * It holds off while a dialog is open. The button gets a play or pause icon beside
   * `label`, and aria-pressed. Returns { on, waiting, start(), stop(), toggle(), renew() }.
   * renew(change) runs `change`, such as dealing another puzzle, and carries on with it if it was on.
   */
  function autoplay(
    button,
    {
      step,
      rate = speed.rate,
      label = "Auto",
      again = () => false,
      restart = () => {},
      pause = 2500,
      onChange = () => {},
    },
  ) {
    let on = false;
    let waiting = false;
    let timer = 0;
    const after = (ms, job) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (button.ownerDocument.querySelector("dialog[open]")) after(300, job);
        else job();
      }, ms);
    };
    const times = () => (typeof rate === "function" ? rate() : rate) || 1;
    const move = () => {
      const ms = step();
      if (!on) return; // the move itself stopped it
      if (typeof ms === "number") after(ms / times(), move);
      else if (again()) {
        waiting = true;
        after(pause, () => {
          waiting = false;
          if (!again()) return set(false); // turned off in the meantime
          restart();
          if (on) after(0, move);
        });
      } else set(false);
    };
    function set(value) {
      if (on === value) return;
      on = value;
      waiting = false;
      clearTimeout(timer);
      show();
      if (on) after(0, move);
      onChange(on);
    }
    const icon = document.createElement("span");
    icon.className = "ps-autoplay__icon";
    const show = () => {
      icon.innerHTML = on ? ICONS.pause : ICONS.play;
      button.setAttribute("aria-pressed", String(on));
    };
    button.classList.add("ps-autoplay");
    button.replaceChildren(icon, label);
    show();
    button.addEventListener("click", () => set(!on));
    return {
      get on() {
        return on;
      },
      get waiting() {
        return waiting;
      },
      start: () => set(true),
      stop: () => set(false),
      toggle: () => set(!on),
      renew(change) {
        const was = on;
        set(false);
        change();
        if (was) set(true);
      },
    };
  }

  /* ---------- a puzzle page ---------- */

  /**
   * A puzzle to play that the page can also solve: the moves, hints, Auto, Undo and saving. It returns
   * the page: the puzzle, and the marks someone (or the solver) has made on it, a list of whole
   * numbers with 0 for none. `app` says how the puzzle works:
   *   storageKey                 what it's saved under
   *   read(saved)                a clean puzzle from saved data, or null
   *   random(size, last), clear(puzzle), resize(puzzle, size), blank(puzzle)
   *   count(puzzle), most        how many marks there are room for, and the biggest one
   *   solve(puzzle)              the answers found, two at most, each a list of marks
   *                              (`gaveUp` if it ran out of time, `why` if it knows what's wrong)
   *   right(mark, answer)        optional: could this mark be part of the answer?
   *   next(puzzle, marks, answer)   the next step, { got: [[place, mark], …], words, select? }, or null
   *   finished(puzzle, marks)    is it solved? full(puzzle, marks), optional: has every place a mark?
   *   name(place, mark, puzzle)  such as "The 4 at row 1, column 2", and things: "numbers"
   *   how: { play, setup }       a line on what a tap does; none: what to say with no answer
   *   draw(page), focus(place), key(event, page), side(page, way), pace(puzzle), places(puzzle)
   *   parts, limit               optional: your own elements, and how many Undo steps to keep (200)
   * Its controls are found by id: bar, said, note, mode-hint, modes, sizes, undo, notes, clear, random,
   * solve, step, auto, hints and again. Any but the first three can be left out, and `parts` gives
   * others by the same names. Whatever has data-for="play" or "setup" shows only then.
   * It needs the utils plugin, for saving, Undo and the arrow keys.
   */
  function puzzle(app) {
    const { store, grid } = Playset;
    if (!store || !grid) throw new Error("Playset.puzzle needs the utils plugin. Load it after playset.js.");
    const { parts = {}, limit = 200 } = app;
    const $ = (id) => parts[id] || document.getElementById(id);
    const using = (id, fn) => {
      const el = $(id);
      if (el) fn(el);
    };
    const listen = (id, type, fn) => using(id, (el) => el.addEventListener(type, fn));
    const bar = $("bar"),
      said = $("said"),
      note = $("note"),
      hintEl = $("mode-hint"),
      modesEl = $("modes"),
      sizesEl = $("sizes"),
      notesButton = $("notes");
    if (!bar || !said || !note) throw new Error('Playset.puzzle needs elements with the ids "bar", "said" and "note".');
    const right = app.right || ((mark, answer) => !mark || mark === answer);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

    const fresh = (puzzle) => {
      const none = () => new Array(app.count(puzzle)).fill(0);
      return { puzzle, marks: none(), by: none(), notes: none() }; // by: 1 for the solver's marks
    };

    /** A saved game, or null: whatever comes in, only a good one comes out. */
    function clean(s) {
      const puzzle = s && typeof s === "object" ? app.read(s.puzzle || s) : null;
      if (!puzzle) return null;
      const out = fresh(puzzle);
      const list = (name, most) => {
        const x = s[name];
        if (
          Array.isArray(x) &&
          x.length === out[name].length &&
          x.every((v) => Number.isInteger(v) && v >= 0 && v <= most)
        )
          out[name] = x.slice();
      };
      list("marks", app.most);
      list("by", 1);
      list("notes", 1023);
      return out;
    }

    let last = null; // the last random puzzle, so the next is another
    const deal = (size) => fresh((last = app.random(size, last)));

    const saved = store.read(app.storageKey) || {};
    let state = clean(saved.state);
    let history = store.history(limit, state ? saved.history : [], (s) => clean(s) || fresh(app.clear(state.puzzle)));
    let hints = saved.hints !== false; // Solve, and the next step with its reason
    let again = saved.again === true; // Auto goes on to another puzzle
    let setup = !!state && saved.setup === true; // changing the puzzle, rather than playing it
    if (!state || (app.blank(state.puzzle) && !setup)) state = deal(state ? state.puzzle.size : undefined); // there's always one to play
    let found = null; // the answers, once worked out
    let pending = 0; // so answers to a puzzle since changed are never used
    let busy = false,
      stuck = false; // working them out; or there are none
    let words = ""; // the line under the board
    let noteHeight = 0; // the most the words have needed while Auto works
    let joining = null; // moves that make one Undo step

    const page = {
      selected: 0,
      latest: new Set(), // what the last step showed, to point it out
      noting: false, // the pad makes small notes
      get puzzle() {
        return state.puzzle;
      },
      get marks() {
        return state.marks;
      },
      get by() {
        return state.by;
      },
      get notes() {
        return state.notes;
      },
      get setup() {
        return setup;
      },
      get hints() {
        return hints;
      },
      get solved() {
        return !setup && !app.blank(state.puzzle) && app.finished(state.puzzle, state.marks);
      },
    };

    const save = () =>
      store.write(
        app.storageKey,
        { state, history: history.list, hints, again, setup },
        { shrink: () => history.halve() },
      );
    const remember = () => {
      history.push(state);
      joining = null;
    };

    /** Anything worked out is no longer about this puzzle. */
    function forget() {
      found = null;
      busy = stuck = false;
      pending++;
    }

    function update(say = "") {
      words = say;
      const done = page.solved,
        blank = app.blank(state.puzzle),
        marked = state.marks.some(Boolean) || state.notes.some(Boolean);
      if (page.selected >= Math.max(1, app.places ? app.places(state.puzzle) : state.marks.length)) page.selected = 0;
      if (!words && done) words = state.by.some(Boolean) ? "" : "You solved it!";
      if (!words && !setup && !stuck && app.full && app.full(state.puzzle, state.marks) && !done)
        words = "Every square is filled, but something isn't right yet.";
      bar.className = "ps-status-bar" + (busy ? " is-busy" : stuck ? " is-error" : done ? " is-done" : "");
      note.hidden = !words && !auto.on; // (it keeps its place while Auto works, so the buttons below stay put)
      note.textContent = words;
      note.style.minHeight = "";
      if (auto.on) note.style.minHeight = `${(noteHeight = Math.max(noteHeight, note.offsetHeight))}px`;
      else noteHeight = 0;
      said.textContent = auto.on && !done ? "" : done ? `Solved. ${words}`.trim() : words;
      document.querySelectorAll("[data-for]").forEach((el) => {
        el.hidden = el.dataset.for !== (setup ? "setup" : "play");
      });
      if (modesEl)
        modesEl
          .querySelectorAll("[data-mode]")
          .forEach((b) => b.setAttribute("aria-checked", String((b.dataset.mode === "setup") === setup)));
      if (sizesEl)
        sizesEl
          .querySelectorAll("[data-size]")
          .forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.size === state.puzzle.size)));
      if (notesButton) notesButton.setAttribute("aria-pressed", String(page.noting));
      if (hintEl) hintEl.textContent = setup ? app.how.setup : app.how.play;
      using("solve", (el) => {
        el.hidden = !hints && !setup;
        el.disabled = blank || done;
      });
      using("step", (el) => {
        el.hidden = !hints;
        el.disabled = blank || done;
      });
      using("hints", (el) => (el.checked = hints));
      using("again", (el) => (el.checked = again));
      using("undo", (el) => (el.disabled = !history.canUndo()));
      using("clear", (el) => {
        el.textContent = setup ? "Clear" : "Start over";
        el.disabled = setup ? blank : !marked;
      });
      app.draw(page);
      if (!auto.on || done) save(); // (it saves when it stops, too)
    }
    page.update = update;

    /* ---------- moves ---------- */

    /** Make marks, [[place, mark], …]. Those with the same `join` as the last ones go in one Undo step with them. */
    page.mark = (list, join = null) => {
      auto.stop();
      const news = list.filter(([i, v]) => state.marks[i] !== v || (v && state.by[i]));
      if (!news.length) return;
      if (join === null || join !== joining) remember();
      joining = join;
      state = { ...state, marks: state.marks.slice(), by: state.by.slice(), notes: state.notes.slice() };
      for (const [i, v] of news) {
        state.marks[i] = v;
        state.by[i] = 0;
        state.notes[i] = 0;
      }
      page.latest = new Set();
      stuck = false;
      update();
    };

    /** Write a small note in a square, or take it out. */
    page.note = (i, v) => {
      auto.stop();
      if (state.marks[i]) return;
      remember();
      state = { ...state, notes: state.notes.slice() };
      state.notes[i] ^= 1 << v;
      update();
    };

    /** Change the puzzle itself. The marks go, since they were for another one. */
    page.change = (puzzle) => {
      if (same(puzzle, state.puzzle)) return;
      auto.stop();
      remember();
      state = fresh(app.read(puzzle));
      page.latest = new Set();
      forget();
      update();
    };

    /** Another random puzzle, ready to play. */
    function another(size = state.puzzle.size) {
      remember();
      state = deal(size);
      setup = false;
      page.selected = 0;
      page.latest = new Set();
      forget();
      update();
    }

    /* ---------- hints ---------- */

    /** Work out the answers, if they aren't known yet, then go on. */
    function work(then) {
      setup = false;
      if (found && found.length) return then();
      const mine = ++pending;
      busy = true;
      stuck = false;
      update();
      setTimeout(() => {
        if (mine !== pending) return;
        busy = false;
        found = app.solve(state.puzzle);
        if (found.length) return then();
        stuck = true;
        update(
          found.why ||
            (found.gaveUp
              ? "This one was taking too long, so it stopped. Check the puzzle in Set up."
              : `${app.none} Check it in Set up.`),
        );
        if (auto.on) auto.stop();
      }, 30);
      return undefined;
    }

    /** The answer the marks so far belong to, or the first one. */
    const answer = () => found.find((a) => state.marks.every((m, i) => right(m, a[i]))) || found[0];

    function solve() {
      work(() => {
        const a = answer();
        remember();
        const marks = a.map((v, i) => v || (right(state.marks[i], v) ? state.marks[i] : 0));
        state = {
          ...state,
          marks,
          by: marks.map((v, i) => (v && v === state.marks[i] ? state.by[i] : v ? 1 : 0)),
          notes: state.notes.map(() => 0),
        };
        page.latest = new Set();
        update(
          found.length > 1
            ? "This puzzle has more than one answer. Here's one."
            : found.gaveUp
              ? "Here's one answer. It ran out of time to check for a second."
              : "",
        );
      });
    }

    /** The next thing that can be worked out, and why; or first, take off anything that isn't right. */
    function step() {
      work(() => {
        const a = answer();
        const wrong = state.marks.map((m, i) => i).filter((i) => !right(state.marks[i], a[i]));
        const s = wrong.length ? null : app.next(state.puzzle, state.marks, a);
        if (!wrong.length && !s) {
          update();
          return;
        }
        remember();
        const before = state;
        state = { ...state, marks: state.marks.slice(), by: state.by.slice(), notes: state.notes.slice() };
        if (wrong.length) {
          for (const i of wrong) state.marks[i] = state.by[i] = 0;
          page.latest = new Set(wrong);
          update(
            `${wrong.length === 1 ? `${app.name(wrong[0], before.marks[wrong[0]], state.puzzle)} isn't right, so it's gone.` : `${wrong.length} of your ${app.things} aren't right, so they're gone.`} Undo brings ${wrong.length === 1 ? "it" : "them"} back.`,
          );
          return;
        }
        for (const [i, v] of s.got)
          if (state.marks[i] !== v) {
            state.marks[i] = v;
            state.by[i] = 1;
            state.notes[i] = 0;
          }
        page.latest = new Set(s.got.map(([i]) => i));
        if (s.select !== undefined) page.selected = s.select;
        update(
          s.words +
            (found.length > 1 ? " (This puzzle has more than one answer. These steps lead to one of them.)" : ""),
        );
      });
    }

    const auto = (page.auto = autoplay($("auto") || document.createElement("button"), {
      step() {
        if (busy) return 60;
        if (stuck || page.solved) return undefined; // (the words say what's wrong)
        step();
        return busy ? 60 : page.solved ? undefined : app.pace ? app.pace(state.puzzle) : 420;
      },
      again: () => again && page.solved,
      restart: () => another(),
      pause: 3000,
      onChange(on) {
        // With nothing to solve, or with it solved already, start on a new one.
        if (on && (app.blank(state.puzzle) || page.solved || stuck)) another();
        else if (on) {
          setup = false;
          update();
        } else update(words);
      },
    }));

    /* ---------- the controls ---------- */

    listen("solve", "click", () => {
      auto.stop();
      solve();
    });
    listen("step", "click", () => {
      auto.stop();
      step();
    });
    listen("random", "click", () => auto.renew(() => another()));
    listen("again", "change", (e) => {
      again = e.target.checked;
      save();
    });
    listen("hints", "change", (e) => {
      hints = e.target.checked;
      page.latest = new Set();
      update(auto.on || stuck ? words : "");
    });
    if (notesButton)
      notesButton.addEventListener("click", () => {
        page.noting = !page.noting;
        update(words);
      });

    if (modesEl)
      modesEl.addEventListener("click", (e) => {
        const b = e.target.closest("[data-mode]");
        if (!b || (b.dataset.mode === "setup") === setup) return;
        auto.stop();
        setup = !setup;
        page.latest = new Set();
        forget();
        update();
      });

    if (sizesEl)
      sizesEl.addEventListener("click", (e) => {
        const b = e.target.closest("[data-size]"),
          n = b && +b.dataset.size;
        if (!n || n === state.puzzle.size) return;
        if (setup)
          page.change(app.resize(state.puzzle, n)); // what still fits stays where it was
        else auto.renew(() => another(n));
      });

    listen("undo", "click", () => {
      if (!history.canUndo()) return;
      auto.stop();
      const was = state.puzzle;
      state = history.undo();
      joining = null;
      page.latest = new Set();
      if (!same(was, state.puzzle)) forget();
      stuck = busy = false;
      update();
    });

    listen("clear", "click", () => {
      page.selected = 0;
      if (setup) {
        page.change(app.clear(state.puzzle));
        return;
      }
      auto.stop();
      remember();
      state = fresh(state.puzzle);
      page.latest = new Set();
      update();
    });

    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, dialog")) return;
      if (e.shiftKey && app.side && !setup && e.key.startsWith("Arrow")) {
        // that side of the square
        e.preventDefault();
        app.side(page, ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key));
        return;
      }
      const to = grid.arrow(page.selected, e.key, state.puzzle.size); // stops at the edge
      if (to >= 0) {
        e.preventDefault();
        page.selected = to;
        app.draw(page);
        app.focus(to);
      } else if ((e.key === "n" || e.key === "N") && notesButton && !setup) notesButton.click();
      else app.key?.(e, page);
    });

    root.addEventListener("pagehide", save);
    update();
    return page;
  }

  /* ---------- help window ---------- */

  let helpCount = 0;

  /**
   * Turn a <dialog> into a help window: its first <h2> goes in a bar with a close
   * button above a body that scrolls. Esc, the close button or a tap outside closes it;
   * keys typed in it never reach the page behind. Returns { open(), close(), dialog }.
   * `opener`, if given, gets the focus back when the window closes.
   */
  function help(dialog, { opener = null } = {}) {
    dialog.classList.add("ps-help");
    const title = dialog.querySelector("h2");
    const bar = document.createElement("div");
    bar.className = "ps-help__bar";
    const body = document.createElement("div");
    body.className = "ps-help__body";
    if (title) {
      if (!title.id) title.id = "ps-help-title-" + ++helpCount;
      dialog.setAttribute("aria-labelledby", title.id);
      bar.append(title);
    }
    const close = document.createElement("button");
    close.type = "button";
    close.className = "ps-help__close";
    close.setAttribute("aria-label", "Close");
    close.title = "Close";
    close.innerHTML = ICONS.cross;
    bar.append(close);
    body.append(...dialog.childNodes);
    dialog.append(bar, body);

    close.addEventListener("click", () => dialog.close());
    // A tap on the dimmed page lands on the dialog itself. Only a press that starts
    // there too counts, so selecting text and letting go outside doesn't close it.
    let downOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      downOutside = e.target === dialog;
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog && downOutside) dialog.close();
      downOutside = false;
    });
    dialog.addEventListener("close", () => {
      if (opener) opener.focus();
    });
    dialog.addEventListener("keydown", (e) => e.stopPropagation());

    // Text too long for the window scrolls, so then it takes Tab, for the arrow keys to
    // scroll it. A short one is no Tab stop. Its height can change while it's open (the
    // page is resized, a <details> in it opens), so keep checking.
    const scrolls = () => {
      if (body.scrollHeight > body.clientHeight) {
        body.tabIndex = 0;
        body.setAttribute("role", "group");
        if (title) body.setAttribute("aria-labelledby", title.id);
        else body.setAttribute("aria-label", "Help");
      } else for (const name of ["tabindex", "role", "aria-labelledby", "aria-label"]) body.removeAttribute(name);
    };
    if (root.ResizeObserver) new ResizeObserver(scrolls).observe(body);

    return {
      dialog,
      open() {
        if (dialog.open) return;
        dialog.showModal();
        scrolls();
        body.scrollTop = 0;
        close.focus();
      },
      close() {
        dialog.close();
      },
    };
  }

  /* ---------- flying pieces ---------- */

  /**
   * Fly a dot from square `from` to square `to` over `layer` (a positioned box that
   * holds the board), with `text` on it, in the color `dot` (a CSS color or var()).
   * Resolves when it lands, at once for ms = 0 or reduced motion.
   */
  function fly(layer, from, to, { text = "", dot = "", ms = 300 } = {}) {
    if (!ms || calm() || !layer || !from || !to || !from.isConnected) return Promise.resolve();
    const box = layer.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const size = Math.round(Math.min(a.width, a.height) * 0.62);
    // The layer may sit inside a zoomed column: positions are measured on screen, so scale them back.
    const scale = zoom(layer);
    const el = document.createElement("div");
    el.className = "ps-flyer";
    el.textContent = text;
    if (dot) el.style.setProperty("--ps-dot", dot);
    const at = (r) => [
      (r.left - box.left + r.width / 2) / scale - size / 2,
      (r.top - box.top + r.height / 2) / scale - size / 2,
    ];
    const [x0, y0] = at(a);
    const [x1, y1] = at(b);
    Object.assign(el.style, { left: x0 + "px", top: y0 + "px", width: size + "px", height: size + "px" });
    layer.appendChild(el);
    return new Promise((resolve) => {
      let landed = false;
      const done = () => {
        if (landed) return;
        landed = true;
        el.remove();
        resolve();
      };
      // A page in the background may hold animations back: land on time anyway.
      setTimeout(done, ms + 80);
      if (!el.animate) {
        done();
        return;
      }
      const dx = x1 - x0;
      const dy = y1 - y0;
      const anim = el.animate(
        [
          { transform: "translate(0, 0) scale(0.8)" },
          { transform: `translate(${dx / 2}px, ${dy / 2 - size / 3}px) scale(1.1)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(1)` },
        ],
        { duration: ms, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
      );
      anim.onfinish = done;
      anim.oncancel = done;
    });
  }

  /* ---------- elements ---------- */

  const Playset = {
    version: VERSION,
    SPEEDS,
    calm,
    zoom,
    theme,
    speed,
    choice,
    seats,
    confirm,
    autoplay,
    puzzle,
    motion,
    help,
    fly,
    icons: ICONS,
  };

  /* ---------- plugins ---------- */

  const installed = {}; // name → { name, version }
  let waiting = []; // plugins queued before the plugins they need: [plugin, options]

  /**
   * Add a plugin: an object with a name and an install function.
   *   Playset.use({
   *     name: "confetti", version: "1.0.0",
   *     requires: ["utils"],                 // optional: plugins that must be there first
   *     install(Playset, options) { return { burst() {} }; },
   *   });
   *   Playset.confetti.burst();
   * What install returns becomes Playset[name]; it can also add to Playset itself, but
   * can't replace what's already there. Using a plugin a second time does nothing.
   * Returns Playset, so calls chain.
   *
   * A plugin file loaded with a <script> doesn't need Playset to be there yet. It can queue itself:
   *   (globalThis.PlaysetPlugins = globalThis.PlaysetPlugins || []).push(plugin);
   * and it's installed as soon as Playset, and every plugin it requires, has loaded.
   */
  function use(plugin, options) {
    if (!plugin || typeof plugin.name !== "string" || !plugin.name || typeof plugin.install !== "function")
      throw new TypeError("Playset.use: a plugin is an object with a name and an install function.");
    const { name } = plugin;
    if (installed[name]) return Playset;
    for (const need of plugin.requires || []) {
      if (!installed[need])
        throw new Error(`Playset: the "${name}" plugin needs the "${need}" plugin. Load "${need}" first.`);
    }
    const before = Object.assign({}, Playset);
    const api = plugin.install(Playset, options);
    for (const key of Object.keys(before)) {
      if (Playset[key] !== before[key]) {
        Playset[key] = before[key];
        throw new Error(
          `Playset: the "${name}" plugin tried to replace Playset.${key}. Plugins add; they don't replace.`,
        );
      }
    }
    if (api !== undefined) {
      if (name in Playset)
        throw new Error(`Playset: the "${name}" plugin can't be Playset.${name}: that name is taken.`);
      Playset[name] = api;
    }
    installed[name] = Object.freeze({ name, version: String(plugin.version || "") });
    retry();
    return Playset;
  }

  /** Is the plugin with this name installed? */
  const has = (name) => Object.prototype.hasOwnProperty.call(installed, name);

  /** Install a queued plugin now, or keep it until the plugins it requires arrive. @ignore */
  function queue(entry) {
    const [plugin, options] = Array.isArray(entry) ? entry : [entry];
    const ready = !plugin || !Array.isArray(plugin.requires) || plugin.requires.every(has);
    if (ready) use(plugin, options);
    else waiting.push([plugin, options]);
  }

  /** After an install: plugins that were waiting for it can go in now. @ignore */
  function retry() {
    const ready = waiting.filter(([plugin]) => plugin.requires.every(has));
    if (!ready.length) return;
    waiting = waiting.filter((entry) => !ready.includes(entry));
    for (const [plugin, options] of ready) use(plugin, options);
  }

  Object.assign(Playset, { use, has, plugins: installed });

  // The classes are declared even without a DOM (in Node they extend a stand-in and
  // are never defined), so tools like the custom elements analyzer can read them.
  const BaseElement = root.HTMLElement || class {};

  // True while this script defines the elements. Elements already on the page are
  // upgraded right then, with all their children parsed, so they can set up at once.
  let defining = false;

  /**
   * Base: runs setup() once, after the element's children have been parsed.
   * @ignore
   */
  class PsElement extends BaseElement {
    /** @ignore */
    connectedCallback() {
      if (this._ready) return;
      const go = () => {
        if (this._ready || !this.isConnected) return;
        this._ready = true;
        this.setup();
      };
      // An element the parser has only just opened (playset.js loaded in <head>
      // without defer) has no children yet: one that needs them waits for the page.
      const early =
        document.readyState === "loading" && !defining && this.constructor.usesChildren && !this.childNodes.length;
      if (early) document.addEventListener("DOMContentLoaded", go, { once: true });
      else go();
    }

    /** Runs once, the first time the element is on the page. @ignore */
    setup() {}

    /** @ignore */
    emit(name, detail) {
      this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
    }
  }

  /**
   * A light / dark / system switch for the header. Each tap moves on: light, dark, then
   * system (follow the device), which is where everyone starts. The icon shows the mode
   * (a sun, a moon or a screen), and a tooltip says it and what a tap does next, such as
   * "Light mode — click for dark". A light or dark choice is saved, so every page on the
   * site shares it; system clears it.
   *
   * @tag ps-theme-toggle
   * @summary A light / dark / system switch, saved in the browser.
   * @attr {string} storage-key - Where the choice is saved in localStorage. Default "ps-theme".
   * @fires {CustomEvent<{ theme: "auto" | "light" | "dark", dark: boolean }>} change - The theme was switched.
   */
  class PsThemeToggle extends PsElement {
    /** @ignore */
    setup() {
      if (this.hasAttribute("storage-key")) {
        theme.storageKey = this.getAttribute("storage-key");
        if (useSaved()) changed();
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ps-header-btn ps-theme-toggle";
      this.replaceChildren(button);
      this._button = button;
      const name = { light: "light", dark: "dark", auto: "system" };
      const show = () => {
        const mode = theme.get();
        const label = `${name[mode][0].toUpperCase() + name[mode].slice(1)} mode — click for ${name[theme.next()]}`;
        button.innerHTML = { light: ICONS.sun, dark: ICONS.moon, auto: ICONS.monitor }[mode];
        button.setAttribute("aria-label", label);
        button.dataset.psTip = label;
      };
      button.addEventListener("click", () => {
        theme.toggle();
        this.emit("change", { theme: theme.get(), dark: theme.isDark() });
      });
      this._show = show;
      document.addEventListener("ps-themechange", show);
      show();
    }

    /** @ignore */
    connectedCallback() {
      super.connectedCallback();
      // Moved to another place on the page: listen again, and catch up.
      if (this._show) {
        document.addEventListener("ps-themechange", this._show);
        this._show();
      }
    }

    /** @ignore */
    disconnectedCallback() {
      if (this._show) document.removeEventListener("ps-themechange", this._show);
    }

    /**
     * The button it draws.
     * @type {HTMLButtonElement | null}
     * @readonly
     */
    get button() {
      return this._button || null;
    }
  }

  /**
   * A normal / fast switch for the header, for how quickly things move. The icon shows the speed (one
   * chevron or two), and a tooltip says it and what a tap does next. The choice is saved, so
   * every page on the site shares it. It hides itself when the device asks for reduced motion,
   * as there's nothing to speed up.
   *
   * @tag ps-speed-toggle
   * @summary A normal / fast switch for animations, saved in the browser.
   * @attr {string} storage-key - Where the choice is saved in localStorage. Default "ps-speed".
   * @fires {CustomEvent<{ speed: "normal" | "fast", rate: number }>} change - The speed was switched.
   */
  class PsSpeedToggle extends PsElement {
    /** @ignore */
    setup() {
      if (this.hasAttribute("storage-key")) {
        speed.storageKey = this.getAttribute("storage-key");
        readSpeed();
        speedChanged();
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ps-header-btn ps-speed-toggle";
      this.replaceChildren(button);
      this._button = button;
      button.addEventListener("click", () => {
        speed.toggle();
        this.emit("change", { speed: speed.get(), rate: speed.rate() });
      });
      this._show = () => {
        const fast = speed.get() === "fast";
        const label = fast ? "Fast animations — click for normal" : "Normal animations — click for fast";
        button.innerHTML = fast ? ICONS.fast : ICONS.slow;
        button.setAttribute("aria-label", label);
        button.dataset.psTip = label;
        button.hidden = calm();
      };
      this._still = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)");
      this._listen();
    }

    /** @ignore */
    _listen() {
      document.addEventListener("ps-speedchange", this._show);
      if (this._still) this._still.addEventListener("change", this._show);
      this._show();
    }

    /** @ignore */
    connectedCallback() {
      super.connectedCallback();
      if (this._show) this._listen(); // moved to another place on the page: listen again, and catch up
    }

    /** @ignore */
    disconnectedCallback() {
      if (!this._show) return;
      document.removeEventListener("ps-speedchange", this._show);
      if (this._still) this._still.removeEventListener("change", this._show);
    }

    /**
     * The button it draws.
     * @type {HTMLButtonElement | null}
     * @readonly
     */
    get button() {
      return this._button || null;
    }
  }

  /**
   * A "?" button that opens its contents in a window. Put an <h2> first: it becomes the
   * title, in a bar with a close button, and the rest scrolls under it.
   *
   * @tag ps-help
   * @summary A "?" button that opens its contents in a help window.
   * @attr {string} label - The button's name. Without it, a title starting "How to play" gives "How to play", any other "Help".
   * @slot - The window's contents: an <h2> title, then paragraphs, lists and so on.
   * @fires {CustomEvent} open - The window opened.
   * @fires {CustomEvent} close - The window closed.
   */
  class PsHelp extends PsElement {
    /** @ignore */
    static get usesChildren() {
      return true;
    }

    /** @ignore */
    setup() {
      const dialog = document.createElement("dialog");
      dialog.append(...this.childNodes);
      const title = dialog.querySelector("h2");
      const label =
        this.getAttribute("label") || (title && /^\s*How to play/i.test(title.textContent) ? "How to play" : "Help");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ps-header-btn ps-help-toggle";
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-haspopup", "dialog");
      button.dataset.psTip = label;
      button.innerHTML = ICONS.question;
      this.append(button, dialog);
      this._button = button;
      this._win = help(dialog, { opener: button });
      button.addEventListener("click", () => this.open());
      dialog.addEventListener("close", () => this.emit("close"));
    }

    /** Open the window. */
    open() {
      if (this._win && !this._win.dialog.open) {
        this._win.open();
        this.emit("open");
      }
    }

    /** Close the window. */
    close() {
      if (this._win) this._win.close();
    }

    /**
     * The window.
     * @type {HTMLDialogElement | null}
     * @readonly
     */
    get dialog() {
      return this._win ? this._win.dialog : null;
    }

    /**
     * The "?" button.
     * @type {HTMLButtonElement | null}
     * @readonly
     */
    get button() {
      return this._button || null;
    }
  }

  /**
   * A row of choices, one picked: a segmented radio group with arrow keys, built from
   * the <option>s inside it.
   *
   * @tag ps-choice
   * @summary A row of choices, one picked.
   * @attr {string} label - The group's accessible name.
   * @slot - <option value="…"> elements, one per choice. Disabled ones can't be picked.
   * @fires {CustomEvent<{ value: string }>} change - A person picked an option. Setting `value` doesn't fire it.
   */
  class PsChoice extends PsElement {
    /** @ignore */
    static get observedAttributes() {
      return ["value"];
    }

    /** @ignore */
    static get usesChildren() {
      return true;
    }

    /** @ignore */
    setup() {
      const options = [...this.querySelectorAll("option")].map((o) => ({
        id: o.hasAttribute("value") ? o.value : o.textContent.trim(),
        name: o.textContent.trim(),
        disabled: o.disabled,
      }));
      const start = this.getAttribute("value") ?? (options.find((o) => !o.disabled) || {}).id;
      this._ctl = choice(this, {
        label: this.getAttribute("label"),
        options,
        value: start,
        onPick: (id) => {
          this._quiet = true;
          this.setAttribute("value", id);
          this._quiet = false;
          this.emit("change", { value: id });
        },
      });
    }

    /** @ignore */
    attributeChangedCallback(name, old, now) {
      if (this._ctl && !this._quiet) this._ctl.set(now);
    }

    /**
     * The picked option's value.
     * @type {string}
     * @attr value
     */
    get value() {
      return this._ctl ? this._ctl.get() : this.getAttribute("value");
    }

    set value(v) {
      this.setAttribute("value", v);
    }
  }

  /**
   * Wraps a button and asks for a second tap before it acts. The first tap turns it red
   * and asks again; the second fires `confirm`. After `ms` without a second tap, or if
   * focus leaves, it goes back to how it was.
   *
   * @tag ps-confirm
   * @summary Asks for a second tap before the button inside it acts.
   * @attr {string} again - What the button says while it waits. Default "Tap again to be sure".
   * @attr {number} ms - How long it waits, in milliseconds. Default 4000.
   * @slot - One <button>.
   * @fires {CustomEvent} confirm - The second tap, or the only one when `shouldAsk` returns false.
   */
  class PsConfirm extends PsElement {
    constructor() {
      super();
      /**
       * When it returns false (there's nothing to lose), one tap confirms. Not `when`:
       * browsers now give every element a built-in when() method.
       * @type {(() => boolean) | null}
       */
      this.shouldAsk = null;
    }

    /** @ignore */
    static get usesChildren() {
      return true;
    }

    /** @ignore */
    setup() {
      const button = this.querySelector("button");
      if (!button) return;
      this._button = button;
      this._ctl = confirm(button, {
        again: () => this.getAttribute("again") || "Tap again to be sure",
        ms: +this.getAttribute("ms") || 4000,
        when: () => (typeof this.shouldAsk === "function" ? !!this.shouldAsk() : true),
        onConfirm: () => this.emit("confirm"),
      });
    }

    /** Put the button back at once. */
    reset() {
      if (this._ctl) this._ctl.reset();
    }

    /**
     * The button it wraps.
     * @type {HTMLButtonElement | null}
     * @readonly
     */
    get button() {
      return this._button || null;
    }
  }

  /**
   * Who plays each side: Manual (a person) or the AI at a level, with an orb per side
   * that turns while that side thinks.
   *
   * @tag ps-seats
   * @summary Who plays each side: a person, or an AI at Low, Mid or High.
   * @attr {string} sides - Comma-separated side names; the first moves first. Default "P1,P2".
   * @attr {string} levels - Comma-separated id:name pairs. Default "low:Low,medium:Mid,high:High".
   * @attr {string} manual - The word for a person playing. Default "Manual".
   * @attr {string} label - The heading over the levels. Default "AI".
   * @fires {CustomEvent<{ side: number, value: string, values: string[] }>} change - A person picked who plays a side. Setting `value` doesn't fire it.
   */
  class PsSeats extends PsElement {
    /** @ignore */
    setup() {
      const list = (a) =>
        (this.getAttribute(a) || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      const sides = (list("sides").length ? list("sides") : ["P1", "P2"]).map((name) => ({ name }));
      const levels = list("levels").length
        ? list("levels").map((l) => {
            const [id, name] = l.split(":");
            return { id, name: name || id };
          })
        : undefined;
      this._ctl = seats(this, {
        sides,
        levels,
        manual: this.getAttribute("manual") || "Manual",
        label: this.getAttribute("label") || "AI",
        value: list("value"),
        onPick: (side, value) => this.emit("change", { side, value, values: this._ctl.get() }),
      });
    }

    /**
     * Who plays each side: "manual" or a level id, one per side. As an attribute,
     * comma-separated: value="manual,medium".
     * @type {string[]}
     * @attr value
     */
    get value() {
      return this._ctl ? this._ctl.get() : (this.getAttribute("value") || "").split(",");
    }

    set value(v) {
      if (this._ctl) this._ctl.set(v);
      else this.setAttribute("value", v.join(","));
    }

    /**
     * Turn that side's orb while its AI thinks; -1 stops every orb.
     * @param {number} side
     */
    thinking(side) {
      if (this._ctl) this._ctl.thinking(side);
    }
  }

  if (hasDOM && root.customElements && root.HTMLElement) {
    // Written out in full (not in a loop) so tools can see which class is which tag.
    defining = true;
    try {
      if (!customElements.get("ps-theme-toggle")) customElements.define("ps-theme-toggle", PsThemeToggle);
      if (!customElements.get("ps-speed-toggle")) customElements.define("ps-speed-toggle", PsSpeedToggle);
      if (!customElements.get("ps-help")) customElements.define("ps-help", PsHelp);
      if (!customElements.get("ps-choice")) customElements.define("ps-choice", PsChoice);
      if (!customElements.get("ps-confirm")) customElements.define("ps-confirm", PsConfirm);
      if (!customElements.get("ps-seats")) customElements.define("ps-seats", PsSeats);
    } finally {
      defining = false;
    }
  }

  /**
   * For plugins that add elements: the base class Playset's own elements use, and a
   * define that's safe to call twice.
   *   class MyTimer extends Playset.Element {
   *     static get usesChildren() { return true; }   // wait until my children are parsed
   *     setup() { … }                                // runs once, when I'm on the page
   *   }
   *   Playset.define("my-timer", MyTimer);
   * Pick your own prefix: ps- is for Playset's elements.
   */
  function define(tag, Class) {
    if (!hasDOM || !root.customElements || customElements.get(tag)) return;
    const was = defining;
    defining = true;
    try {
      customElements.define(tag, Class);
    } finally {
      defining = was;
    }
  }

  Object.assign(Playset, { Element: PsElement, define });

  if (typeof module === "object" && module.exports) module.exports = Playset;
  root.Playset = Playset;

  // Plugins that loaded first queued themselves: install them, and take later ones straight away.
  const queued = Array.isArray(root.PlaysetPlugins) ? root.PlaysetPlugins : [];
  root.PlaysetPlugins = { push: (...entries) => entries.forEach(queue) };
  for (const entry of queued) {
    try {
      queue(entry);
    } catch (e) {
      console.error(e); // one bad plugin doesn't stop Playset or the others
    }
  }
  if (hasDOM && root.addEventListener) {
    root.addEventListener("load", () => {
      for (const [plugin] of waiting) {
        const missing = plugin.requires.filter((n) => !has(n)).join('", "');
        console.error(`Playset: the "${plugin.name}" plugin is waiting for "${missing}", which never loaded.`);
      }
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
