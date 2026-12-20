/*!
 * Playset v0.1.0: the interactive parts. https://github.com/bracketdash/playset
 * MIT License · (c) Michael Hatch
 *
 * Load it after playset.css, anywhere (defer is fine):
 *   <script src="playset.js" defer></script>
 * or as a module:
 *   import Playset from "playset";          // or "./playset.mjs"
 *
 * Elements (light DOM, so your CSS and playset.css reach inside them):
 *   <ps-theme-toggle>   a light / dark switch for the header
 *   <ps-help>           a "?" button that opens its contents in a window
 *   <ps-choice>         a row of choices, one picked (a segmented control)
 *   <ps-confirm>        asks for a second tap before the button inside it acts
 *   <ps-seats>          who plays each side: a person, or an AI at Low, Mid or High
 *
 * Functions, for pages that build their own markup:
 *   Playset.theme          get, set and follow light / dark
 *   Playset.choice(el, o)  Playset.seats(el, o)  Playset.confirm(btn, o)  Playset.help(dialog)
 *   Playset.fly(layer, from, to, o)   a piece moving from one square to another
 *   Playset.calm()                    true when the device asks for reduced motion
 *   Playset.SPEEDS                    ["Normal", "Fast", "Instant"]
 *
 * The guide is docs/guide.md.
 */
(function (root) {
  "use strict";

  const VERSION = "0.1.0";
  const SPEEDS = ["Normal", "Fast", "Instant"];
  const hasDOM = typeof document !== "undefined";

  /* ---------- small helpers ---------- */

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /** True when the device asks for less motion: skip flights and flashes, keep pauses short. */
  const calm = () => !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);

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

  const ICONS = {
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/>'
      + '<path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    question: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/>'
      + '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 3.9"/>'
      + '<circle cx="12" cy="17.1" r="1.15" fill="currentColor"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>',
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
      return m === "dark" || (m === "auto" && !!(root.matchMedia && root.matchMedia("(prefers-color-scheme: dark)").matches));
    },
    /** Set and save the mode, and tell the page (a "ps-themechange" event on document). */
    set(mode) {
      if (!hasDOM) return;
      const m = mode === "light" || mode === "dark" ? mode : "auto";
      document.documentElement.dataset.psTheme = m;
      try {
        if (m === "auto") localStorage.removeItem(theme.storageKey);
        else localStorage.setItem(theme.storageKey, m);
      } catch (e) { /* private browsing: still switches this page */ }
      changed();
    },
    toggle() { theme.set(theme.isDark() ? "light" : "dark"); },
  };

  function changed() {
    // Match the phone's browser bar to the header, which is darker in dark mode.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--ps-header-bg").trim();
      if (bg) meta.content = bg;
    }
    document.dispatchEvent(new CustomEvent("ps-themechange", { detail: { theme: theme.get(), dark: theme.isDark() } }));
  }

  if (hasDOM) {
    const html = document.documentElement;
    // Without the head line, pick up a saved choice now (the page may flash once).
    if (!html.dataset.psTheme) {
      let saved = null;
      try { saved = localStorage.getItem(theme.storageKey); } catch (e) { /* none */ }
      if (saved === "light" || saved === "dark") html.dataset.psTheme = saved;
    }
    // Follow the device (while on auto) and other tabs.
    if (root.matchMedia) root.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", changed);
    root.addEventListener("storage", (e) => {
      if (e.key !== theme.storageKey) return;
      html.dataset.psTheme = e.newValue || "auto";
      changed();
    });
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
    el.innerHTML = options.map((o, i) => `<button type="button" role="radio" data-i="${i}"${o.disabled ? " disabled" : ""}>${esc(o.name)}</button>`).join("");
    const buttons = [...el.children];
    let current = value;
    const set = (id) => {
      current = id;
      buttons.forEach((b, i) => {
        const on = String(options[i].id) === String(id);
        b.setAttribute("aria-checked", on);
        b.tabIndex = on ? 0 : -1;
      });
      // Nothing picked: the first button still takes Tab.
      if (!buttons.some((b) => b.tabIndex === 0) && buttons[0]) buttons[0].tabIndex = 0;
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

  const LEVELS = [{ id: "low", name: "Low" }, { id: "medium", name: "Mid" }, { id: "high", name: "High" }];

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
    el.innerHTML = sides.map((s, i) => `
      <div class="ps-seat" role="radiogroup" aria-label="${esc(s.name)}, player ${i + 1}${i === 0 ? ", who moves first" : ""}">
        <span class="ps-seat__who" aria-hidden="true">${esc(s.name)}</span>
        <div class="ps-segmented ps-seat__manual"><button type="button" role="radio" data-side="${i}" data-id="manual">${esc(manual)}</button></div>
        <div class="ps-seat__levels"><span class="ps-seat__label" aria-hidden="true">${esc(label)}</span>
          <div class="ps-segmented">${levels.map((l) => `<button type="button" role="radio" data-side="${i}" data-id="${esc(l.id)}" aria-label="${esc(label)}, ${esc(l.name)}">${esc(l.name)}</button>`).join("")}</div>
        </div>
        <span class="ps-orb" aria-hidden="true"></span>
      </div>`).join("");
    const rows = [...el.querySelectorAll(".ps-seat")];
    let current = sides.map((_, i) => (value[i] === undefined ? "manual" : String(value[i])));
    const show = () => rows.forEach((row, i) => row.querySelectorAll('[role="radio"]').forEach((b) => {
      const on = b.dataset.id === current[i];
      b.setAttribute("aria-checked", on);
      b.tabIndex = on ? 0 : -1;
    }));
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
    const thinking = (side) => rows.forEach((row, i) => row.querySelector(".ps-orb").classList.toggle("is-active", i === side));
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
    button.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== button) reset(); }, 0));
    return { reset };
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
    dialog.addEventListener("pointerdown", (e) => { downOutside = e.target === dialog; });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog && downOutside) dialog.close();
      downOutside = false;
    });
    dialog.addEventListener("close", () => { if (opener) opener.focus(); });
    dialog.addEventListener("keydown", (e) => e.stopPropagation());

    return {
      dialog,
      open() {
        if (dialog.open) return;
        dialog.showModal();
        body.scrollTop = 0;
        close.focus();
      },
      close() { dialog.close(); },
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
    const zoom = box.width / (layer.offsetWidth || box.width) || 1;
    const el = document.createElement("div");
    el.className = "ps-flyer";
    el.textContent = text;
    if (dot) el.style.setProperty("--ps-dot", dot);
    const at = (r) => [(r.left - box.left + r.width / 2) / zoom - size / 2, (r.top - box.top + r.height / 2) / zoom - size / 2];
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
      if (!el.animate) { done(); return; }
      const dx = x1 - x0;
      const dy = y1 - y0;
      const anim = el.animate([
        { transform: "translate(0, 0) scale(0.8)" },
        { transform: `translate(${dx / 2}px, ${dy / 2 - size / 3}px) scale(1.1)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(1)` },
      ], { duration: ms, easing: "cubic-bezier(0.4, 0, 0.3, 1)" });
      anim.onfinish = done;
      anim.oncancel = done;
    });
  }

  /* ---------- elements ---------- */

  const Playset = { version: VERSION, SPEEDS, calm, theme, choice, seats, confirm, help, fly, icons: ICONS };

  if (hasDOM && root.customElements && root.HTMLElement) {
    // True while this script defines the elements. Elements already on the page are
    // upgraded right then, with all their children parsed, so they can set up at once.
    let defining = false;

    /** Base: runs setup() once, after the element's children have been parsed. */
    class PsElement extends HTMLElement {
      connectedCallback() {
        if (this._ready) return;
        const go = () => {
          if (this._ready || !this.isConnected) return;
          this._ready = true;
          this.setup();
        };
        // An element the parser has only just opened (playset.js loaded in <head>
        // without defer) has no children yet: one that needs them waits for the page.
        const early = document.readyState === "loading" && !defining && this.constructor.usesChildren && !this.childNodes.length;
        if (early) document.addEventListener("DOMContentLoaded", go, { once: true });
        else go();
      }
      emit(name, detail) {
        this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
      }
    }

    /** <ps-theme-toggle storage-key="ps-theme">: a moon (go dark) or a sun (go light). */
    class PsThemeToggle extends PsElement {
      setup() {
        if (this.hasAttribute("storage-key")) theme.storageKey = this.getAttribute("storage-key");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ps-header-btn ps-theme-toggle";
        this.replaceChildren(button);
        this.button = button;
        const show = () => {
          const on = theme.isDark();
          button.innerHTML = on ? ICONS.sun : ICONS.moon;
          button.setAttribute("aria-label", on ? "Switch to light mode" : "Switch to dark mode");
          button.title = button.getAttribute("aria-label");
        };
        button.addEventListener("click", () => {
          theme.toggle();
          this.emit("change", { theme: theme.get(), dark: theme.isDark() });
        });
        this._show = show;
        document.addEventListener("ps-themechange", show);
        show();
      }
      disconnectedCallback() {
        if (this._show) document.removeEventListener("ps-themechange", this._show);
      }
    }

    /**
     * <ps-help label="How to play">…</ps-help>: its contents (an <h2> title first) go in
     * a window that a "?" button opens. Without `label`, a title starting "How to play"
     * gives "How to play", any other gives "Help".
     */
    class PsHelp extends PsElement {
      static get usesChildren() { return true; }
      setup() {
        const dialog = document.createElement("dialog");
        dialog.append(...this.childNodes);
        const title = dialog.querySelector("h2");
        const label = this.getAttribute("label")
          || (title && /^\s*How to play/i.test(title.textContent) ? "How to play" : "Help");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ps-header-btn ps-help-toggle";
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-haspopup", "dialog");
        button.title = label;
        button.innerHTML = ICONS.question;
        this.append(button, dialog);
        this.button = button;
        this._win = help(dialog, { opener: button });
        button.addEventListener("click", () => this.open());
        dialog.addEventListener("close", () => this.emit("close"));
      }
      open() { if (this._win) { this._win.open(); this.emit("open"); } }
      close() { if (this._win) this._win.close(); }
      get dialog() { return this._win ? this._win.dialog : null; }
    }

    /**
     * <ps-choice label="Speed" value="fast">
     *   <option value="normal">Normal</option><option value="fast">Fast</option>
     * </ps-choice>
     * `value` is the picked option's value; picking one fires "change" (detail.value).
     */
    class PsChoice extends PsElement {
      static get observedAttributes() { return ["value"]; }
      static get usesChildren() { return true; }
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
      attributeChangedCallback(name, old, now) {
        if (this._ctl && !this._quiet) this._ctl.set(now);
      }
      get value() { return this._ctl ? this._ctl.get() : this.getAttribute("value"); }
      set value(v) { this.setAttribute("value", v); }
    }

    /**
     * <ps-confirm again="Tap again to start over" ms="4000"><button>New game</button></ps-confirm>
     * The first tap turns the button red and asks again; the second fires "confirm".
     * Set el.shouldAsk = () => boolean to skip the question when there's nothing to lose.
     * (Not `when`: browsers now give every element a built-in when() method.)
     */
    class PsConfirm extends PsElement {
      static get usesChildren() { return true; }
      setup() {
        const button = this.querySelector("button");
        if (!button) return;
        this.button = button;
        this._ctl = confirm(button, {
          again: () => this.getAttribute("again") || "Tap again to be sure",
          ms: +this.getAttribute("ms") || 4000,
          when: () => (typeof this.shouldAsk === "function" ? !!this.shouldAsk() : true),
          onConfirm: () => this.emit("confirm"),
        });
      }
      reset() { if (this._ctl) this._ctl.reset(); }
    }

    /**
     * <ps-seats sides="P1,P2" value="manual,medium"></ps-seats>
     * Optional: levels="low:Low,medium:Mid,high:High", manual="Manual", label="AI".
     * A pick fires "change" (detail: { side, value, values }). el.thinking(side) turns
     * that side's orb; el.thinking(-1) stops it. el.value is the array of choices.
     */
    class PsSeats extends PsElement {
      setup() {
        const list = (a) => (this.getAttribute(a) || "").split(",").map((s) => s.trim()).filter(Boolean);
        const sides = (list("sides").length ? list("sides") : ["P1", "P2"]).map((name) => ({ name }));
        const levels = list("levels").length
          ? list("levels").map((l) => { const [id, name] = l.split(":"); return { id, name: name || id }; })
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
      get value() { return this._ctl ? this._ctl.get() : (this.getAttribute("value") || "").split(","); }
      set value(v) { if (this._ctl) this._ctl.set(v); else this.setAttribute("value", v.join(",")); }
      thinking(side) { if (this._ctl) this._ctl.thinking(side); }
    }

    const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
    defining = true;
    try {
      define("ps-theme-toggle", PsThemeToggle);
      define("ps-help", PsHelp);
      define("ps-choice", PsChoice);
      define("ps-confirm", PsConfirm);
      define("ps-seats", PsSeats);
    } finally {
      defining = false;
    }
  }

  if (typeof module === "object" && module.exports) module.exports = Playset;
  root.Playset = Playset;
})(typeof globalThis !== "undefined" ? globalThis : this);
