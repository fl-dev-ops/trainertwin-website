/* Prototype guide (v5 only).
   Highlights ONE recommended next place on whatever page the visitor is on.
   Nothing is blocked: every control stays clickable. This layer is not part of
   the product, which is why it uses its own blue. It reads the app's `state`
   but never changes what the app does.

   To change a recommendation, edit PAGES below. Each step is:
     [selector, label, options]
   options.keep  = the only way forward, so it is never "used up".
     options.side  = put the label beside the target, where there is room.
     options.below = put the label under the target.
     options.after = wait this many milliseconds before suggesting it.
     options.loop  = equally good choices: the highlight takes turns between
                     them, dropping each one once it has been tried. */
(function () {
  "use strict";

  const KEY = "tt-v5-guide-2";
  const PHONE = window.matchMedia("(max-width: 767px)");
  const TURN_MS = 2600; // how long each choice in a loop stays lit

  const nav = (id) => `.rail [data-action="nav"][data-id="${id}"]`;

  const PAGES = {
    login: [], // chosen in pick(): it depends on how the visitor got here
    signup: [[".auth-submit", "Start here: the details are filled in", { keep: true, side: true }]],
    verify: [["#auth-verified", "Continue", { keep: true, side: true }]],

    "ob-link": [['[data-action="ob-next"]', "Next: let it find your profiles", { keep: true }]],
    "ob-found": [['[data-action="ob-looks-right"]', "Confirm what it found", { keep: true }]],
    // Record or pick from the library: both are fine, so neither is highlighted.
    "ob-persona": [],
    "ob-voices": [['[data-action="ob-pick-lib"]', "Choose this voice", { keep: true }]],
    "ob-recorded": [['[data-action="ob-voice-finish"]', "Meet your twin", { keep: true }]],
    "ob-ready": [['[data-action="ob-ready-agents"]', "Go to your twin agents", { keep: true }]],

    talk: [
      ['[data-action="talk-end-yes"]', "End the call to continue", { keep: true }],
      ['[data-action^="talk-like"]', "Tell your twin this sounds like you"],
      ['[data-action="talk-end"]', "End the call when you’re ready", { keep: true, after: 9000 }]
    ],

    "talk-ended": [
      ['[data-action="go-studio"]', "Back to your twin agents", { keep: true }],
      ['[data-action="talk-close"]', "Go back", { keep: true }]
    ],

    agents: [
      ['main .twin-all[data-action="twin-bot-open"]', "Open your twin", { loop: true }],
      ['main [data-action="create-bot"]', "Or create a new one", { loop: true }],
      ['main [data-action="twin-bot-open"]:not(.twin-all)', "Or open a use-case twin", { loop: true }]
    ],
    botdetail: [
      ['main [data-action="respond-open"]', "Answer a question your twin couldn’t"],
      ['main [data-action="calib-open"]', "Open a calibration call"]
    ],
    calibration: [
      ['main [data-action="calib-rate"]', "Say whether this sounds like you"],
      ['main [data-action="calib-back"]', "Go back to your twin"]
    ],
    calibrations: [['main [data-action="twin-session-open"]', "Open a learner’s session"]],
    twinsession: [['main [data-action="twin-rate"]', "Rate how your twin answered"]],
    knowledge: [
      ['main [data-action="talk-open"]', "Talk to your twin"],
      ['main [data-action="brain-tab"][data-id="questions"]', "See what learners asked"]
    ],

    scenarios: [['main [data-action="role-open"]', "Open a practice roleplay"]],
    rolecreate: [
      ['main [data-action="tee-suggest"]', "Pick a suggestion to try it"],
      ['main [data-action="role-exit"]', "Go back to the roleplays"]
    ],
    botcreate: [
      ['main [data-action="bot-suggest"]', "Pick a suggestion to try it"],
      ['main [data-action="bot-exit"]', "Go back to your twins"]
    ],
    roledetail: [['main [data-action="role-member-assign"]', "Assign this roleplay to a learner"]],
    sessions: [['main [data-action="session-open"]', "Open a practice session report"]],
    rpreport: [['main [data-action="role-report-seek"]', "Jump to a key moment in the call"]],
    rolereport: [['[data-action="role-report-seek"]', "Jump to a key moment in the call"]],
    personas: [['main [data-action="rps-persona-view"]', "Meet a client persona"]],
    persona: [['main [data-action="rps-persona-back"]', "Back to all personas"]],

    twinusers: [['main [data-action="learner-open"]', "Open a learner"]],

    // Web embed: the list, one widget, and the create / configure steps.
    embed: [['main [data-action="emb-open"]', "Open a widget"]],
    embeddetail: [
      ['main [data-action="emb-test"]', "Try the widget on this page"],
      ['main [data-action="emb-configure"]', "See how it’s set up"]
    ],
    embedsetup: [
      ['main [data-action="emb-next"]:not([disabled])', "Next step", { keep: true }],
      ['main [data-action="emb-save"], main [data-action="emb-publish"], main [data-action="emb-done"]', "Finish", { keep: true }]
    ],
    learnerdetail: [['main [data-action="learner-tab"][aria-selected="false"], main [data-action="learner-tab"][aria-pressed="false"]', "See more about this learner"]],
    usage: [
      ['main [data-action="usage-tab"][data-id="details"]', "See where the minutes went"],
      ['main [data-action="activity-open"]', "Open the activity log"]
    ],
    billing: [['main [data-action="bill-edit"]', "Check the billing details"]],

    learner: [
      ['[data-action="learner-menu"][data-id="roleplays"]', "See the learner’s roleplays"],
      [".portal-switch-btn", "Switch back to the trainer portal"],
      ['[data-action="portal-pick"][data-id="trainer"]', "Back to the trainer portal"]
    ]
  };

  // When a page has nothing new left, point to the next place not seen yet.
  const ROUTE = [
    ["agents", nav("setup"), "Explore Twin agents"],
    ["calibrations", nav("calibrations"), "Next: Twin sessions"],
    ["knowledge", nav("knowledge"), "Next: Twin’s brain"],
    ["scenarios", nav("roleplay"), "Next: practice roleplays"],
    ["sessions", nav("sessions"), "Next: Roleplay sessions"],
    ["personas", nav("rpsettings"), "Next: client personas"],
    ["twinusers", nav("twinusers"), "Next: the people using your twin"],
    ["embed", nav("embed"), "Next: put your twin on a website"],
    ["usage", nav("usage"), "Next: Usage"],
    ["billing", nav("billing"), "Next: Billing"]
  ];

  let memo = load();
  let current = null; // { el, id, label }
  let pageKey = "";
  let pageSince = 0;
  let topModal = null;
  let finishClosed = false;
  let leaving = false; // restarting: leave the fresh memo alone until the page goes
  let turnId = ""; // which loop choice is lit, and since when
  let turnSince = 0;

  function load() {
    // The guide starts closed, behind "Show prototype guide". Once started, hint
    // text is off: the border alone shows until "Show hint" is pressed.
    const blank = { done: {}, seen: {}, noText: true, closed: true, phoneNote: false };
    try { return Object.assign(blank, JSON.parse(sessionStorage.getItem(KEY) || "{}")); } catch (err) { return blank; }
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(memo)); } catch (err) { /* private mode */ }
  }

  // A refresh (or opening the prototype again) puts the guide back to its closed
  // starting state. Log in and Log out also load a new page, but
  // that is the visitor moving around the prototype, so their choice stays.
  (function resetBarOnRefresh() {
    const entry = performance.getEntriesByType("navigation")[0];
    // Every move inside the prototype starts from an address with a query. The
    // bare link does not, so opening it again counts as a fresh visit.
    const movedWithin = !!entry && entry.type === "navigate"
      && document.referrer.startsWith(location.origin + location.pathname + "?");
    if (movedWithin) return;
    memo.noText = true;
    memo.closed = true;
    save();
  })();

  const has = (sel) => !!document.querySelector(sel);

  function page() {
    const s = state;
    if (s.auth) {
      if (s.auth === "verify") return "verify";
      return s.authMode === "login" ? "login" : "signup";
    }
    // A live call has an End call button; the screen after it does not.
    if (s.talkOpen) return has('[data-action^="talk-end"]') ? "talk" : "talk-ended";
    if (has('[data-action="ob-next"]')) return "ob-link";
    if (has('[data-action="ob-looks-right"]')) return "ob-found";
    if (has('[data-action="ob-voices"]')) return "ob-persona";
    if (has('[data-action="ob-pick-lib"]')) return "ob-voices";
    if (has('[data-action="ob-voice-finish"]')) return "ob-recorded";
    if (has('[data-action="ob-ready-agents"]')) return "ob-ready";
    if (s.portalView === "learner" && isAppSurface()) return "learner";
    if (s.roleReport) return "rolereport";
    if (s.twinSessionId) return "twinsession";
    if (s.sessionReportId) return "rpreport";
    if (s.calibId) return "calibration";
    if (s.botCreate) return "botcreate";
    if (s.roleCreate && activeNav() === "roleplay") return "rolecreate";
    const id = activeNav();
    if (s.learnerId && (id === "usage" || id === "twinusers")) return "learnerdetail";
    if (id === "embed") {
      const view = state.embed && state.embed.view;
      return view === "detail" ? "embeddetail" : view === "setup" ? "embedsetup" : "embed";
    }
    if (id === "setup") return has('main [data-action="bot-detail-back"]') ? "botdetail" : "agents";
    if (id === "roleplay") return has('main [data-action="role-detail-back"]') ? "roledetail" : "scenarios";
    if (id === "rpsettings") return has('main [data-action="rps-persona-back"]') ? "persona" : "personas";
    return id || "";
  }

  function onScreen(r) {
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  }

  // The first match that is really there: drawn, enabled and not under a panel.
  function usable(sel) {
    const modal = topModal;
    for (const el of document.querySelectorAll(sel)) {
      if (el.disabled || el.getAttribute("aria-disabled") === "true") continue;
      if (modal && !modal.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      if (getComputedStyle(el).visibility === "hidden") continue;
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (x >= 0 && x < innerWidth && y >= 0 && y < innerHeight) {
        const hit = document.elementFromPoint(x, y);
        if (hit && hit !== el && !el.contains(hit) && !hit.contains(el)) continue;
      }
      return el;
    }
    return null;
  }

  // Move to the next choice when its time is up. A choice under the pointer
  // stays lit, so it never moves away just as someone goes to click it.
  function takeTurns(list) {
    const now = Date.now();
    let i = list.findIndex((c) => c.id === turnId);
    if (i < 0) {
      i = 0;
      turnSince = now;
    } else if (list.some((c) => c.el.matches(":hover"))) {
      i = Math.max(0, list.findIndex((c) => c.el.matches(":hover")));
      turnSince = now;
    } else if (now - turnSince >= TURN_MS) {
      i = (i + 1) % list.length;
      turnSince = now;
    }
    turnId = list[i].id;
    return list[i];
  }

  function pick(key) {
    const steps = PAGES[key] || [];
    const age = Date.now() - pageSince;
    const make = (sel, label, id, opt) => {
      const el = usable(sel);
      return el ? { el, id, label, opt: opt || {} } : null;
    };

    // Logged out before seeing onboarding: point to Sign up. Otherwise, log in.
    if (key === "login") {
      const wantsOnboarding = new URLSearchParams(location.search).has("login") && !memo.seen["ob-ready"];
      return (wantsOnboarding && make(".auth-switch-btn", "Sign up to see onboarding", "login:signup", { below: true }))
        || make(".auth-submit", "Log in", "login:go", { side: true });
    }

    // 1. Something new on this page.
    const choices = [];
    for (let i = 0; i < steps.length; i++) {
      const [sel, label, opt = {}] = steps[i];
      const id = key + ":" + i;
      if (memo.done[id] && !opt.keep) continue;
      if (opt.after && age < opt.after) continue;
      const found = make(sel, label, id, opt);
      if (!found) continue;
      if (!opt.loop) return found;
      choices.push(found);
    }
    if (choices.length) return takeTurns(choices);

    // 2. A popup or side panel with nothing new in it: the way out of it.
    if (topModal || has(".sidepanel")) {
      const out = make('dialog[open] [data-action*="close"], dialog[open] [data-action*="cancel"], .sidepanel [data-action*="close"]', "Close this to keep exploring", "close");
      if (out) return out;
      if (topModal) return null;
    }

    // Onboarding, calls and sign in have one way forward; wait for it.
    if (/^(login|signup|verify|talk|ob-)/.test(key)) {
      return null;
    }

    // 3. The next section not seen yet.
    for (const [seenKey, sel, label] of ROUTE) {
      if (memo.seen[seenKey] || seenKey === key) continue;
      const found = make(sel, label, "route:" + seenKey);
      if (found) return found;
    }

    // 4. Then the learner's side, then onboarding.
    if (!memo.seen.learner) {
      const found = make('[data-action="portal-pick"][data-id="learner"]', "Choose Learner View", "portal:pick")
        || make(".portal-switch-btn", "Next: see it as a learner", "portal:open");
      if (found) return found;
    }
    if (!memo.seen["ob-ready"]) {
      const found = make('[data-action="user-logout"]', "Log out, then choose Sign up", "logout:do")
        || make(".rail-user", "Last stop: log out to see onboarding", "logout:open");
      if (found) return found;
    }

    // 5. Nothing left to recommend: offer the way back, if there is one.
    return make('main [data-action$="-back"]', "Go back", "back");
  }

  /* ---------- drawing ---------- */

  const layer = document.createElement("div");
  layer.className = "tg-layer";
  layer.setAttribute("popover", "manual");
  layer.innerHTML = `
    <div class="tg-box" aria-hidden="true"></div>
    <button type="button" class="tg-tag" data-tg="go"></button>
    <div class="tg-bar" role="group" aria-label="Prototype guide">
      <span class="tg-dot" aria-hidden="true"></span><span>Prototype guide</span>
      <button type="button" data-tg="hint"></button>
      <button type="button" data-tg="restart">Restart</button>
      <button type="button" data-tg="close" aria-label="Close the guide">Close</button>
    </div>
    <div class="tg-bar tg-reopen" hidden>
      <span class="tg-dot" aria-hidden="true"></span><button type="button" data-tg="open">Show prototype guide</button>
    </div>
    <div class="tg-card tg-finish" hidden>
      <p><b>You’ve seen the whole prototype.</b> Keep clicking around, or start again.</p>
      <div><button type="button" data-tg="restart">Restart</button><button type="button" data-tg="finish-close">Close</button></div>
    </div>
    <div class="tg-card tg-phone" hidden>
      <p>This prototype is best viewed on a desktop screen.</p>
      <div><button type="button" data-tg="phone-close">OK</button></div>
    </div>
    <span class="tg-live" aria-live="polite"></span>`;
  document.body.appendChild(layer);

  const box = layer.querySelector(".tg-box");
  const tag = layer.querySelector(".tg-tag");
  const bar = layer.querySelector(".tg-bar:not(.tg-reopen)");
  const reopen = layer.querySelector(".tg-reopen");
  const hintBtn = layer.querySelector('[data-tg="hint"]');
  const finish = layer.querySelector(".tg-finish");
  const phone = layer.querySelector(".tg-phone");
  const live = layer.querySelector(".tg-live");

  // The layer is a popover so it can sit above the app's own dialogs.
  function raise() {
    if (!layer.showPopover) return;
    try {
      if (layer.matches(":popover-open")) layer.hidePopover();
      layer.showPopover();
    } catch (err) { /* older browser: plain fixed layer */ }
  }

  // The bar lives at the bottom. If that would cover a live call's controls,
  // it steps up to the top instead. Measured against the bottom spot, so it
  // never flips back and forth.
  function dock(el) {
    if (el.hidden) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const left = (innerWidth - w) / 2;
    const top = innerHeight - 16 - h;
    const covers = [...document.querySelectorAll('.talk-controls button, [data-action="end-demo"]')].some((b) => {
      const r = b.getBoundingClientRect();
      return r.width && r.right > left - 8 && r.left < left + w + 8 && r.bottom > top - 8 && r.top < top + h + 8;
    });
    el.classList.toggle("tg-top", covers);
  }

  function draw() {
    const small = PHONE.matches;
    bar.hidden = small || memo.closed;
    reopen.hidden = small || !memo.closed;
    dock(bar);
    dock(reopen);
    phone.hidden = !(small && !memo.phoneNote);
    const hintLabel = memo.noText ? "Show hint" : "Hide hint";
    if (hintBtn.textContent !== hintLabel) hintBtn.textContent = hintLabel;
    const show = !small && !memo.closed && current && current.el.isConnected;
    box.hidden = tag.hidden = !show;
    if (!show) return;
    const r = current.el.getBoundingClientRect();
    const pad = 4;
    const seen = onScreen(r);
    const arrow = seen ? "" : r.top >= innerHeight ? "↓" : "↑";
    // With hint text off, only the border shows. Off screen there is no border
    // to see, so a bare arrow stays to say which way to scroll.
    const text = memo.noText ? arrow : (arrow ? arrow + " " : "") + current.label;
    box.hidden = !seen;
    tag.hidden = !text;
    if (!text) { placeBox(r, pad); return; }
    if (tag.textContent !== text) tag.textContent = text;
    tag.setAttribute("aria-label", current.label);
    placeBox(r, pad);
    placeTag(r, pad);
  }

  function placeBox(r, pad) {
    const radius = parseFloat(getComputedStyle(current.el).borderTopLeftRadius) || 6;
    Object.assign(box.style, {
      left: r.left - pad + "px", top: r.top - pad + "px",
      width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px",
      borderRadius: Math.min(radius + pad, (r.height + pad * 2) / 2) + "px"
    });
  }

  function placeTag(r, pad) {
    const w = tag.offsetWidth;
    const h = tag.offsetHeight;
    let left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8));
    let top = r.top - pad - h - 8;
    const floor = innerHeight - 56;                   // keep clear of the guide bar
    if (top < 8) top = r.bottom + pad + 8;
    if (top + h > floor) top = r.top + 8;             // very tall target: sit inside it
    if (r.top >= innerHeight) top = floor - h;
    if (r.bottom <= 0) top = 8;
    if (current.opt.below) top = r.bottom + pad + 8;
    if (current.opt.side && r.left - pad - w - 10 >= 8) {
      left = r.left - pad - w - 10;
      top = r.top + r.height / 2 - h / 2;
    }
    tag.style.left = left + "px";
    tag.style.top = Math.max(8, Math.min(top, floor - h)) + "px";
  }

  function think() {
    if (leaving) return;
    // A finished onboarding is the signed-in app, so a refresh should stay there.
    if (!state.authStart && state.ob.page === "done" && location.search.includes("onboarding")) {
      history.replaceState(null, "", location.pathname + "?app=1");
    }
    const modals = document.querySelectorAll("dialog:modal");
    const modal = modals.length ? modals[modals.length - 1] : null;
    if (modal !== topModal) { topModal = modal; raise(); }

    const key = page();
    if (key !== pageKey) {
      pageKey = key;
      pageSince = Date.now();
      turnId = "";
    }
    if (key && !memo.seen[key]) { memo.seen[key] = true; save(); }

    const next = pick(key);
    const changed = !current || !next || current.id !== next.id;
    // Turns within a loop fade in, and are not re-announced to screen readers.
    const turned = changed && current && next && current.opt && current.opt.loop && next.opt.loop;
    current = next;
    if (changed && !turned) live.textContent = next && !memo.closed ? "Suggested next: " + next.label : "";

    const everything = ROUTE.every(([k]) => memo.seen[k]) && memo.seen.learner && memo.seen["ob-ready"] && memo.seen.agents;
    finish.hidden = !(everything && !next && !finishClosed && !memo.closed && !PHONE.matches);
    draw();
    if (turned && box.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [box, tag].forEach((n) => n.animate([{ opacity: 0 }, { opacity: 1 }], 280));
    }
  }

  /* ---------- input ---------- */

  // Any click on a recommended place counts as explored, whether or not it was lit.
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t.closest) return;
    if (layer.contains(t)) return;
    // Outside links lead off the prototype (and to made-up profiles), so they stay put.
    const out = t.closest('a[href^="http"]');
    if (out) e.preventDefault();
    const steps = PAGES[pageKey] || [];
    let changed = false;
    steps.forEach(([sel], i) => {
      if (t.closest(sel)) { memo.done[pageKey + ":" + i] = true; changed = true; }
    });
    if (changed) save();
    setTimeout(think, 60);
  }, true);

  layer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tg]");
    if (!btn) return;
    e.stopPropagation();
    const what = btn.dataset.tg;
    if (what === "hint") memo.noText = !memo.noText;
    if (what === "close") memo.closed = true;
    if (what === "open") memo.closed = false;
    if (what === "go" && current) current.el.scrollIntoView({ block: "center", behavior: "smooth" });
    if (what === "finish-close") finishClosed = true;
    if (what === "phone-close") memo.phoneNote = true;
    if (what === "restart") {
      leaving = true;
      memo = { done: {}, seen: {}, noText: true, closed: false, phoneNote: memo.phoneNote };
      save();
      try { localStorage.removeItem("tt-v5-personas"); } catch (err) { /* private mode */ }
      location.href = location.pathname + "?onboarding";
      return;
    }
    save();
    think();
  });

  raise();
  think();
  setInterval(think, 250);
  (function follow() { draw(); requestAnimationFrame(follow); })();
})();
