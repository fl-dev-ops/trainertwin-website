/* Web embed (v3): put a twin on the trainer's own website as a chat that visitors
   can switch to voice. Loaded after app.js, so it can use app.js's globals
   (state, actions, render, toast, icon, esc, twinBots, presenceSrc ...).

   Pages: a list of widgets, then one editor used twice:
   - view "setup":  four steps (Twin, Look, Messages, Install) ending in Publish
   - view "detail": the same four as tabs, plus an Overview
   State lives in state.embed, created on first use. Nothing here is saved
   anywhere; it is a prototype. */
(function () {
  "use strict";

  /* ---------- small helpers ---------- */

  const P = {
    mic: '<path d="M9 2m0 3a3 3 0 0 1 3 -3h0a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3z"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M8 21l8 0"/><path d="M12 17l0 4"/>',
    micOff: '<path d="M3 3l18 18"/><path d="M9 5a3 3 0 0 1 6 0v5c0 .3 0 .6 -.1 .9"/><path d="M5 10a7 7 0 0 0 11.5 5.3"/><path d="M8 21l8 0"/><path d="M12 17l0 4"/>',
    wave: '<path d="M4 10v4"/><path d="M8 6v12"/><path d="M12 3v18"/><path d="M16 8v8"/><path d="M20 11v2"/>',
    x: '<path d="M18 6l-12 12"/><path d="M6 6l12 12"/>',
    check: '<path d="M5 12l5 5l10 -10"/>',
    up: '<path d="M12 19l0 -14"/><path d="M18 11l-6 -6"/><path d="M6 11l6 -6"/>',
    copy: '<path d="M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>',
    chat: '<path d="M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1"/>',
    chevron: '<path d="M9 6l6 6l-6 6"/>',
    plus: '<path d="M12 5l0 14"/><path d="M5 12l14 0"/>',
    play: '<path d="M7 4v16l13 -8z"/>',
    pause: '<path d="M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z"/><path d="M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z"/>',
    desktop: '<path d="M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z"/><path d="M7 20l10 0"/><path d="M9 16l0 4"/><path d="M15 16l0 4"/>',
    phone: '<path d="M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14"/><path d="M11 4h2"/><path d="M12 17v.01"/>',
    mail: '<path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10"/><path d="M3 7l9 6l9 -6"/>',
    sparkle: '<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6"/>',
    upload: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 9l5 -5l5 5"/><path d="M12 4l0 12"/>'
  };
  const ico = (name, cls) => `<svg class="emb-ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;

  const SWATCHES = ["#1C1B1B", "#2A63C4", "#1A6739", "#7C6CF2", "#D9487A", "#E0763A"];
  const PLATFORMS = [
    ["html", "HTML"], ["wordpress", "WordPress"], ["wix", "Wix"], ["squarespace", "Squarespace"], ["gtm", "Tag Manager"], ["react", "React / Next.js"]
  ];
  const STEPS = [["1", "Twin"], ["2", "Messages"], ["3", "Look"], ["4", "Install"]];
  const PV_MODES = [["closed", "Closed"], ["chat", "Chat"], ["voice", "Voice"]];

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const wordCount = (v) => String(v || "").trim().split(/\s+/).filter(Boolean).length;
  const rid = () => Math.random().toString(36).slice(2, 8);

  function getPath(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }
  function setPath(obj, path, value) {
    const keys = path.split(".");
    const last = keys.pop();
    const host = keys.reduce((o, k) => o[k], obj);
    host[last] = value;
  }

  /* ---------- data ---------- */

  function twinOptions() {
    const all = { id: "maren-twin", title: "Maren’s twin", blurb: "Answers from everything you’ve taught, across all use cases.", quote: "What do you teach?" };
    return [all].concat(twinBots().map((b) => ({ id: b.id, title: b.title, blurb: b.blurb, quote: b.quote })));
  }
  function twinById(id) {
    return twinOptions().find((t) => t.id === id) || twinOptions()[0];
  }
  function starterFor(id) {
    const t = twinById(id);
    if (id === "maren-twin") return ["What do you teach?", "Where should I start?", "Can you help with my situation?"];
    return [t.quote, "Can you give me an example?", "What should I do first?"];
  }
  function widgetTwinName(w) {
    return w.twin.mode === "new" ? (w.name.trim() || "New twin") : twinById(w.twin.id).title;
  }

  function blankWidget() {
    const t = twinById("maren-twin");
    return {
      id: "w-" + rid(), name: "Website assistant", site: "", status: "draft", enabled: true, code: "tw_" + rid(),
      twin: { mode: "existing", id: t.id, focus: "", files: [], links: [], linkDraft: "", trainPct: 0, trained: false },
      look: { color: "#2A63C4", mode: "light", launcher: "icon", launcherLabel: "Ask my twin", title: t.title, avatar: "twin", position: "right", offsetX: 24, offsetY: 24, size: "compact", radius: "soft" },
      msgs: {
        heading: "Hi, I’m Maren’s twin", intro: "Ask me anything you’d ask Maren about selling off-plan property. I answer the way she would.",
        starters: starterFor(t.id), placeholder: "Ask a question…",
        thanks: "Thanks for chatting. If you’d like more, Maren’s free guide is on this page.",
        fallback: "I’m not sure about that one. Leave your email and Maren will get back to you.",
        askEmail: false, autoOpen: "off"
      },
      voice: { on: true, look: "face", maxMin: 5 },
      domains: [], chats: 0, voiceChats: 0, visitors: 0, unanswered: 0, lastSeen: ""
    };
  }

  function seedWidgets() {
    const a = blankWidget();
    Object.assign(a, { id: "w-main", name: "Main website", site: "www.example.com", status: "live", code: "tw_8f3k2a", chats: 128, voiceChats: 34, visitors: 96, unanswered: 7, lastSeen: "2 min ago", domains: ["example.com", "www.example.com"] });
    const b = blankWidget();
    Object.assign(b, { id: "w-course", name: "Course landing page", site: "learn.example.com", status: "notinstalled", code: "tw_c91xq7", domains: ["learn.example.com"] });
    const pick = (twinBots().find((x) => x.id === "cold-calling") || twinBots()[0] || { id: "maren-twin" }).id;
    b.twin.id = pick;
    b.look.color = "#7C6CF2";
    b.look.launcher = "avatar";
    b.look.title = twinById(pick).title;
    b.msgs.heading = "Nervous about cold calls?";
    b.msgs.intro = "Tell me who you’re calling and I’ll help you open the conversation.";
    b.msgs.starters = starterFor(pick);
    return [a, b];
  }

  function E() {
    if (!state.embed) {
      state.embed = {
        view: "list", widgets: seedWidgets(), draft: null, editing: false, step: 1,
        platform: "html", verifyUrl: "", verifyState: "idle", publishedNow: false, mailOpen: false, mailTo: "",
        copied: "", delArm: "", domainDraft: "",
        pv: { mode: "closed", device: "desktop", thread: [], input: "", leadDone: false, typing: false }
      };
    }
    return state.embed;
  }
  const D = () => E().draft;

  /* ---------- colour ---------- */

  function hex6(v) {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v || "").trim());
    if (!m) return "";
    let h = m[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return "#" + h.toUpperCase();
  }
  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function ratio(a, b) {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  const onColor = (hex) => (ratio(hex, "#FFFFFF") >= ratio(hex, "#1C1B1B") ? "#FFFFFF" : "#1C1B1B");
  function contrastHtml(hex) {
    const on = onColor(hex);
    const r = ratio(hex, on);
    const ok = r >= 4.5;
    return `<span class="badge ${ok ? "badge--success" : "badge--caution"}">${ok ? "Readable" : "Low contrast"}</span><span class="emb-help-inline">${on === "#FFFFFF" ? "White" : "Dark"} text on this colour is ${r.toFixed(1)}:1${ok ? "" : ". Pick a darker or lighter colour."}</span>`;
  }

  /* ---------- form pieces ---------- */

  const field = (label, control, help, id) => `<div class="emb-field"><label class="label"${id ? ` for="${id}"` : ""}>${label}</label>${control}${help ? `<p class="emb-help">${help}</p>` : ""}</div>`;
  const text = (id, path, val, ph, extra) => `<input class="input" id="${id}" type="text" data-emb="${path}" value="${esc(val)}"${ph ? ` placeholder="${esc(ph)}"` : ""} autocomplete="off"${extra || ""}>`;
  const area = (id, path, val, rows, max, counter) => {
    const ta = `<textarea class="input emb-area" id="${id}" rows="${rows || 3}" data-emb="${path}"${max ? ` maxlength="${max}" data-count="${max}"` : ""}>${esc(val)}</textarea>`;
    return counter ? `<div class="emb-areawrap">${ta}<span class="emb-wc emb-count" data-for="${id}">${String(val || "").length}/${max}</span></div>` : ta;
  };
  const seg = (path, val, opts, label) => `<div class="seg emb-seg" role="group" aria-label="${esc(label)}">${opts.map(([v, l]) => `<button type="button" data-action="emb-set" data-path="${path}" data-val="${v}" aria-pressed="${val === v}">${l}</button>`).join("")}</div>`;
  const sw = (path, on, label) => `<button class="rps-switch" type="button" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-action="emb-toggle" data-path="${path}"><span></span></button>`;
  const switchRow = (path, on, title, sub) => `<div class="emb-switch"><div><p class="emb-switch-t">${title}</p>${sub ? `<p class="emb-help">${sub}</p>` : ""}</div>${sw(path, on, title)}</div>`;
  const radioCard = (name, val, cur, title, sub, render, ico2) => `<label class="emb-radio${cur === val ? " is-selected" : ""}"><input type="radio" name="${name}" value="${esc(val)}" data-emb="${name}" data-emb-render="1"${cur === val ? " checked" : ""}>${ico2 || ""}<span class="emb-radio-copy"><b>${title}</b>${sub ? `<span>${sub}</span>` : ""}</span></label>`;
  const section = (title, sub, body) => `<section class="emb-sec"><div class="emb-sec-head"><h3 class="emb-sec-t">${title}</h3>${sub ? `<p class="emb-help">${sub}</p>` : ""}</div>${body}</section>`;

  /* ---------- step 1: twin ---------- */

  function stepTwin(w) {
    const t = w.twin;
    const opts = twinOptions();
    const existing = `
      <div class="emb-radios" role="radiogroup" aria-label="Twin for this widget">
        ${opts.map((o) => `<label class="emb-radio emb-radio--twin${t.id === o.id ? " is-selected" : ""}"><input type="radio" name="twin.id" value="${esc(o.id)}" data-emb="twin.id" data-emb-render="1"${t.id === o.id ? " checked" : ""}><span class="emb-radio-copy"><b>${esc(o.title)}</b></span></label>`).join("")}
      </div>`;
    const trained = t.trained;
    const busy = t.trainPct > 0 && !trained;
    const sources = t.files.map((f, i) => `<li><span class="emb-src-name">${esc(f)}</span><button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="emb-src-del" data-kind="files" data-i="${i}" aria-label="Remove ${esc(f)}">${ico("x")}</button></li>`)
      .concat(t.links.map((f, i) => `<li><span class="emb-src-name">${esc(f)}</span><button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="emb-src-del" data-kind="links" data-i="${i}" aria-label="Remove ${esc(f)}">${ico("x")}</button></li>`)).join("");
    const created = `
      <div class="emb-new">
        ${field("What should it help visitors with?", `<div class="emb-areawrap"><textarea class="input emb-area" id="emb-f-tfocus" rows="3" data-emb="twin.focus" data-words="100">${esc(t.focus)}</textarea><span class="emb-wc" data-wc="emb-f-tfocus">${wordCount(t.focus)}/100 words</span></div>`, "", "emb-f-tfocus")}
        <div class="emb-field">
          <span class="label">Teach it from</span>
          <label class="bot-drop" for="emb-upload">
            <span class="bot-drop-line">${ico("upload")}<span class="bot-drop-title">Drop documents here, or <u>browse</u></span></span>
            <span class="bot-drop-sub">PDF, slides, documents, recordings</span>
            <input id="emb-upload" type="file" multiple hidden>
          </label>
          <div class="emb-addrow">
            <input class="input" id="emb-link" type="text" data-emb="twin.linkDraft" value="${esc(t.linkDraft)}" placeholder="Or paste a web page or video link" autocomplete="off" aria-label="Add a link">
            <button class="btn btn--secondary" type="button" data-action="emb-link-add">Add link</button>
          </div>
          ${sources ? `<ul class="emb-sources">${sources}</ul>` : ""}
        </div>
        <div class="emb-train">
          ${trained
            ? `<span class="badge badge--success">${ico("check")} Trained</span><span class="emb-help-inline">It learnt from ${t.files.length + t.links.length} source${t.files.length + t.links.length === 1 ? "" : "s"}.</span><button class="btn btn--secondary btn--sm" type="button" data-action="emb-train">Retrain</button>`
            : busy
            ? `<div class="emb-bar" role="progressbar" aria-valuenow="${Math.round(t.trainPct)}" aria-valuemin="0" aria-valuemax="100" aria-label="Training"><span style="width:${t.trainPct}%"></span></div><span class="emb-help-inline emb-train-pct">${Math.round(t.trainPct)}%</span>`
            : `<button class="btn btn--secondary" type="button" data-action="emb-train"${t.files.length + t.links.length ? "" : " disabled"}>Train this twin</button><span class="emb-help-inline">${t.files.length + t.links.length ? "Takes about a minute." : "Add a document or a link first."}</span>`}
        </div>
        <p class="emb-help">This twin also appears in Twin agents, tagged “Web widget”, so you can calibrate it like any other.</p>
      </div>`;
    return `
      ${field("Widget name", text("emb-f-name", "name", w.name, "Main website"), "", "emb-f-name")}
      ${section("Which twin answers?", "Pick one you already made, or make one just for this site.",
        `${seg("twin.mode", t.mode, [["existing", "Use an existing twin"], ["new", "Create one for this widget"]], "Twin source")}${t.mode === "existing" ? existing : created}`)}
    `;
  }

  /* ---------- step 2: look ---------- */

  function stepLook(w) {
    const l = w.look;
    const hex = hex6(l.color) || "#2A63C4";
    return `
      ${section("Colour", "Used for the launcher, header and your visitors’ messages.", `
        <div class="emb-swatches" role="radiogroup" aria-label="Brand colour">
          ${SWATCHES.map((c) => `<button type="button" class="emb-swatch${hex === c ? " is-on" : ""}" style="--c:${c}" data-action="emb-set" data-path="look.color" data-val="${c}" role="radio" aria-checked="${hex === c}" aria-label="${c}"></button>`).join("")}
        </div>
        <div class="emb-hexrow">
          <input class="emb-colorpick" id="emb-color-pick" type="color" value="${hex.toLowerCase()}" data-emb="look.color" aria-label="Pick a colour">
          <input class="input emb-hex" id="emb-f-hex" type="text" data-emb="look.color" data-emb-hex="1" value="${esc(l.color)}" maxlength="7" aria-label="Hex colour" autocomplete="off" spellcheck="false">
          <span id="emb-contrast" class="emb-contrast">${contrastHtml(hex)}</span>
        </div>`)}
      ${section("Theme", "", seg("look.mode", l.mode, [["light", "Light"], ["dark", "Dark"], ["auto", "Match the site"]], "Theme"))}
      ${section("Launcher", "The button visitors click to open the chat.", `
        ${seg("look.launcher", l.launcher, [["icon", "Icon only"], ["avatar", "Face and label"]], "Launcher style")}
        ${l.launcher === "avatar" ? field("Label", text("emb-f-label", "look.launcherLabel", l.launcherLabel, "Ask my twin"), "", "emb-f-label") : ""}`)}
      ${section("Header", "", `
        ${field("Title", text("emb-f-title", "look.title", l.title, "Maren’s twin"), "", "emb-f-title")}
        <div class="emb-field"><span class="label">Picture</span>${seg("look.avatar", l.avatar, [["twin", "Twin’s face"], ["logo", "Your logo"]], "Header picture")}</div>`)}
      ${section("Size and position", "", `
        <div class="emb-grid2">
          <div class="emb-field"><span class="label">Size</span>${seg("look.size", l.size, [["compact", "Compact"], ["full", "Full"]], "Size")}</div>
          <div class="emb-field"><span class="label">Corners</span>${seg("look.radius", l.radius, [["sharp", "Sharp"], ["soft", "Soft"], ["round", "Round"]], "Corners")}</div>
        </div>
        <div class="emb-radios emb-radios--row" role="radiogroup" aria-label="Position">
          ${radioCard("look.position", "left", l.position, "Bottom left", "", "", `<span class="emb-pos emb-pos--left" aria-hidden="true"><i></i></span>`)}
          ${radioCard("look.position", "right", l.position, "Bottom right", "", "", `<span class="emb-pos emb-pos--right" aria-hidden="true"><i></i></span>`)}
        </div>
        <div class="emb-grid2">
          ${field("From the side (px)", `<input class="input" id="emb-f-ox" type="number" min="0" max="120" data-emb="look.offsetX" data-num="1" value="${l.offsetX}">`, "", "emb-f-ox")}
          ${field("From the bottom (px)", `<input class="input" id="emb-f-oy" type="number" min="0" max="120" data-emb="look.offsetY" data-num="1" value="${l.offsetY}">`, "", "emb-f-oy")}
        </div>`)}
    `;
  }

  /* ---------- step 3: messages ---------- */

  function stepMessages(w) {
    const m = w.msgs, v = w.voice;
    return `
      ${section("First impression", "What a visitor sees when the chat opens.", `
        ${field("Heading", text("emb-f-head", "msgs.heading", m.heading, "Hi, I’m Maren’s twin"), "", "emb-f-head")}
        ${field("Intro message", area("emb-f-intro", "msgs.intro", m.intro, 3, 240, true), "", "emb-f-intro")}
        <div class="emb-field"><span class="label">Starter questions</span>
          <div class="emb-starters">
            ${m.starters.map((s, i) => `<div class="emb-starter"><input class="input" id="emb-f-st${i}" type="text" data-emb="msgs.starters.${i}" value="${esc(s)}" aria-label="Starter question ${i + 1}" autocomplete="off"><button class="btn btn--ghost btn--icon btn--sm" type="button" data-action="emb-starter-del" data-i="${i}" aria-label="Remove question ${i + 1}">${ico("x")}</button></div>`).join("")}
          </div>
          ${m.starters.length < 4 ? `<button class="btn btn--secondary btn--sm emb-add" type="button" data-action="emb-starter-add">${ico("plus")} Add a question</button>` : ""}
          <p class="emb-help">Visitors tap these to get going. Up to four.</p>
        </div>
        ${field("Message box hint", text("emb-f-ph", "msgs.placeholder", m.placeholder, "Ask a question…"), "", "emb-f-ph")}`)}
      ${section("While they chat", "", `
        ${switchRow("msgs.askEmail", m.askEmail, "Ask for name and email first", "Good for leads. Visitors fill it in before the first message.")}
        ${field("Open the chat by itself", `<select class="input" id="emb-f-auto" data-emb="msgs.autoOpen">${[["off", "Never"], ["5", "After 5 seconds"], ["15", "After 15 seconds"], ["30", "After 30 seconds"]].map(([val, l]) => `<option value="${val}"${m.autoOpen === val ? " selected" : ""}>${l}</option>`).join("")}</select>`, "", "emb-f-auto")}
        ${field("When the twin can’t answer", area("emb-f-fb", "msgs.fallback", m.fallback, 2, 200), `<button class="emb-link" type="button" data-action="emb-pv-fallback">Show it in the preview</button>`, "emb-f-fb")}`)}
      ${section("When they’re done", "", `
        ${field("Thank-you message", area("emb-f-thanks", "msgs.thanks", m.thanks, 2, 200), "", "emb-f-thanks")}`)}
      ${section("Voice", "Visitors can switch from chat to a spoken conversation, like ChatGPT’s voice mode.", `
        ${switchRow("voice.on", v.on, "Let visitors talk to your twin", "")}
        ${v.on ? `
        <div class="emb-voicebox">
          <div class="emb-field"><span class="label">Voice mode shows</span>${seg("voice.look", v.look, [["face", "Twin’s face"], ["wave", "Waveform"]], "Voice mode look")}</div>
          <div class="emb-field"><span class="label">Longest voice chat</span>${seg("voice.maxMin", String(v.maxMin), [["3", "3 min"], ["5", "5 min"], ["10", "10 min"]], "Longest voice chat")}</div>
        </div>` : ""}`)}
    `;
  }

  /* ---------- step 4: install ---------- */

  function snippet(w) {
    return `<script\n  src="https://cdn.trainertwin.com/widget.js"\n  data-widget="${w.code}"\n  async></script>`;
  }
  function aiPrompt(w) {
    return `Add this script tag to my website, just before the closing </body> tag on every page (or in the shared layout):\n\n${snippet(w)}\n\nKeep the async attribute and change nothing else. If the site has a Content-Security-Policy, allow https://cdn.trainertwin.com for scripts and frames, and allow the microphone for the chat frame.`;
  }
  function platformSteps(w, p) {
    const code = w.code;
    const map = {
      html: ["Open the file that every page shares, such as your layout or footer template.", "Paste the code just before the closing <code>&lt;/body&gt;</code> tag.", "Save, then publish your site."],
      wordpress: ["Install the free <b>WPCode</b> plugin and open <b>Code Snippets → Add snippet</b>.", "Choose <b>HTML snippet</b>, paste the code, and set the location to <b>Site wide footer</b>.", "Switch the snippet to <b>Active</b> and save."],
      wix: ["Go to <b>Settings → Custom code</b> and click <b>Add custom code</b>.", "Paste the code, name it “TrainerTwin”, and add it to <b>All pages</b>.", "Under <b>Place code in</b>, choose <b>Body – end</b>, then apply."],
      squarespace: ["Go to <b>Settings → Developer tools → Code injection</b>.", "Paste the code into the <b>Footer</b> box.", "Save. It can take a minute to appear."],
      gtm: ["In Tag Manager, create a <b>new tag</b> of type <b>Custom HTML</b>.", "Paste the code and set the trigger to <b>All pages</b>.", "Save, then <b>Submit</b> the container to publish it."],
      react: [`In your root layout, import <code>Script</code> from <code>next/script</code>.`, `Add <code>&lt;Script src="https://cdn.trainertwin.com/widget.js" data-widget="${code}" strategy="afterInteractive" /&gt;</code> inside the body.`, "Deploy. For plain React, add the script tag to <code>index.html</code>."]
    };
    return (map[p] || map.html).map((s, i) => `<li><span class="emb-n">${i + 1}</span><span>${s}</span></li>`).join("");
  }

  function stepInstall(w) {
    const e = E();
    const live = w.status === "live";
    const published = w.status !== "draft";
    const status = live
      ? `<div class="emb-status is-live"><span class="emb-dot"></span><div><b>Live on ${esc(w.site || "your site")}</b><span>Last seen ${esc(w.lastSeen || "just now")}</span></div></div>`
      : published
      ? `<div class="emb-status is-wait"><span class="emb-dot"></span><div><b>Published, not installed yet</b><span>Add the code below, then check it.</span></div></div>`
      : `<div class="emb-status"><span class="emb-dot"></span><div><b>Not published yet</b><span>You can copy the code now. The chat goes live once you publish and install it.</span></div></div>`;
    return `
      ${status}
      ${section("1. Copy the code", "One line for every page. It never changes, so you can update the look here later without touching your site.", `
        <div class="emb-code"><pre><code>${esc(snippet(w))}</code></pre><button class="btn btn--secondary btn--sm emb-copy" type="button" data-action="emb-copy" data-what="code">${ico(e.copied === "code" ? "check" : "copy")} ${e.copied === "code" ? "Copied" : "Copy code"}</button></div>
        <div class="emb-actions">
          <button class="btn btn--secondary btn--sm" type="button" data-action="emb-mail-toggle" aria-expanded="${e.mailOpen}">${ico("mail")} Email to my developer</button>
          <button class="btn btn--secondary btn--sm" type="button" data-action="emb-copy" data-what="prompt">${ico(e.copied === "prompt" ? "check" : "sparkle")} ${e.copied === "prompt" ? "Copied" : "Copy as AI prompt"}</button>
        </div>
        ${e.mailOpen ? `<div class="emb-addrow"><input class="input" id="emb-mail" type="email" data-emb-top="mailTo" value="${esc(e.mailTo)}" placeholder="developer@yourcompany.com" aria-label="Developer’s email" autocomplete="off"><button class="btn btn--secondary" type="button" data-action="emb-mail-send">Send</button></div>` : ""}`)}
      ${section("2. Add it to your site", "", `
        <div class="seg emb-seg emb-seg--wrap" role="group" aria-label="Where is your site built?">${PLATFORMS.map(([id, l]) => `<button type="button" data-action="emb-platform" data-id="${id}" aria-pressed="${e.platform === id}">${l}</button>`).join("")}</div>
        <ol class="emb-steps">${platformSteps(w, e.platform)}</ol>
        <div class="emb-note">${ico("mic")}<span>Voice needs your site on <b>HTTPS</b>. Browsers block the microphone on plain http pages.</span></div>`)}
      ${section("3. Check it works", "", `
        <div class="emb-addrow">
          <input class="input" id="emb-verify" type="text" data-emb-top="verifyUrl" value="${esc(e.verifyUrl || (w.site ? "https://" + w.site : ""))}" placeholder="https://www.yoursite.com" aria-label="Page to check" autocomplete="off"${published ? "" : " disabled"}>
          <button class="btn btn--secondary" type="button" data-action="emb-verify"${published && e.verifyState !== "checking" ? "" : " disabled"}>${e.verifyState === "checking" ? "Checking…" : "Check installation"}</button>
        </div>
        <p class="emb-help">${published ? "Paste the address of a page where you added the code." : "Publish the widget first, then check it here."}</p>
        ${e.verifyState === "ok" ? `<div class="emb-alert is-ok" role="status">${ico("check")}<span>Found the widget on this page. Visitors can chat now.</span></div>` : ""}
        ${e.verifyState === "fail" ? `<div class="emb-alert is-bad" role="alert">${ico("x")}<span>We couldn’t find the widget on that page. Check the code sits before <code>&lt;/body&gt;</code> and the page address is right.</span></div>` : ""}`)}
      ${section("Where it may appear", "Only these sites can load the widget. Leave it empty to allow any site.", `
        ${w.domains.length ? `<div class="emb-chips">${w.domains.map((d, i) => `<span class="emb-chip">${esc(d)}<button type="button" data-action="emb-domain-del" data-i="${i}" aria-label="Remove ${esc(d)}">${ico("x")}</button></span>`).join("")}</div>` : ""}
        <div class="emb-addrow"><input class="input" id="emb-domain" type="text" data-emb-top="domainDraft" value="${esc(e.domainDraft)}" placeholder="shop.example.com" aria-label="Add a domain" autocomplete="off"><button class="btn btn--secondary" type="button" data-action="emb-domain-add">Add</button></div>`)}
    `;
  }

  /* ---------- preview ---------- */

  const CANNED = "Good question. I’d start by asking what’s behind it, then agree one clear next step. Want me to walk through an example?";
  function avatarSrc(w) {
    return w.look.avatar === "logo" ? "" : (typeof presenceSrc === "function" ? presenceSrc() : "");
  }
  function avatarHtml(w, cls) {
    const src = avatarSrc(w);
    return src ? `<img class="${cls}" src="${esc(src)}" alt="">` : `<span class="${cls} ${cls}--mono" aria-hidden="true">${esc((w.look.title || "T").charAt(0).toUpperCase())}</span>`;
  }

  function widgetHtml(w) {
    const e = E(), pv = e.pv, l = w.look;
    const hex = hex6(l.color) || "#2A63C4";
    const theme = l.mode === "auto" ? (state.theme === "dark" ? "dark" : "light") : l.mode;
    const mode = (!w.voice.on && pv.mode === "voice") ? "chat" : pv.mode;
    const style = `--w-color:${hex};--w-on:${onColor(hex)};--ox:${Math.max(0, +l.offsetX || 0)}px;--oy:${Math.max(0, +l.offsetY || 0)}px`;
    const cls = `emb-widget emb-widget--${l.position} emb-size--${l.size} emb-r--${l.radius} emb-theme--${theme} emb-mode--${mode}`;

    let launcher = "";
    if (mode === "closed") {
      launcher = l.launcher === "avatar"
        ? `<button class="emb-launch emb-launch--pill" type="button" data-action="emb-pv-mode" data-mode="chat" aria-label="Open chat">${avatarHtml(w, "emb-launch-av")}<span>${esc(l.launcherLabel || "Ask my twin")}</span></button>`
        : `<button class="emb-launch emb-launch--round" type="button" data-action="emb-pv-mode" data-mode="chat" aria-label="Open chat">${ico("chat")}</button>`;
    }

    const head = `
      <div class="emb-ph">
        ${avatarHtml(w, "emb-ph-av")}
        <div class="emb-ph-t"><b>${esc(l.title || "Your twin")}</b><span>AI twin · replies instantly</span></div>
        <button class="emb-ph-x" type="button" data-action="emb-pv-mode" data-mode="closed" aria-label="Close chat">${ico("x")}</button>
      </div>`;

    let body = "";
    if (mode === "chat" || mode === "dictate") {
      const showLead = w.msgs.askEmail && !pv.leadDone;
      const thread = pv.thread.map((t) => `<div class="emb-msg emb-msg--${t.who}"><span>${esc(t.text)}</span></div>`).join("") + (pv.typing ? `<div class="emb-msg emb-msg--twin"><span class="emb-typing"><i></i><i></i><i></i></span></div>` : "");
      body = `
        <div class="emb-msgs" id="emb-msgs">
          <div class="emb-hello">${avatarHtml(w, "emb-hello-av")}<h4>${esc(w.msgs.heading || "Hi there")}</h4><p>${esc(w.msgs.intro)}</p></div>
          ${showLead ? `<div class="emb-lead"><b>Before we start</b><span class="emb-fake">Your name</span><span class="emb-fake">Email address</span><button type="button" data-action="emb-pv-lead">Start chat</button></div>` : `
          ${pv.thread.length ? "" : `<div class="emb-chips-pv">${w.msgs.starters.filter((s) => s.trim()).map((s, i) => `<button type="button" data-action="emb-pv-ask" data-i="${i}">${esc(s)}</button>`).join("")}</div>`}
          ${thread}`}
        </div>
        ${mode === "dictate" ? `
        <div class="emb-composer emb-composer--dict">
          <span class="emb-dict-bars" aria-hidden="true">${"<i></i>".repeat(26)}</span>
          <button class="emb-cbtn" type="button" data-action="emb-pv-mode" data-mode="chat" aria-label="Cancel dictation">${ico("x")}</button>
          <button class="emb-cbtn emb-cbtn--ok" type="button" data-action="emb-pv-dictated" aria-label="Use what I said">${ico("check")}</button>
        </div>` : `
        <div class="emb-composer${pv.input ? " has-text" : ""}">
          <input id="emb-pv-input" type="text" value="${esc(pv.input)}" placeholder="${esc(w.msgs.placeholder)}" aria-label="Message" autocomplete="off"${showLead ? " disabled" : ""}>
          <button class="emb-cbtn" type="button" data-action="emb-pv-mode" data-mode="dictate" aria-label="Dictate a message">${ico("mic")}</button>
          ${w.voice.on ? `<button class="emb-cbtn emb-cbtn--voice" type="button" data-action="emb-pv-mode" data-mode="voice" aria-label="Talk to the twin">${ico("wave")}</button>` : ""}
          <button class="emb-cbtn emb-cbtn--send" type="button" data-action="emb-pv-send" aria-label="Send">${ico("up")}</button>
        </div>`}`;
    } else if (mode === "voice") {
      const face = w.voice.look === "face"
        ? `<span class="emb-face"><video src="media/twin-listening.mp4" poster="${esc(avatarSrc(w))}" autoplay muted loop playsinline preload="auto"></video></span>`
        : `<span class="emb-orb" aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
      body = `
        <div class="emb-voice">
          ${face}
          <p class="emb-vstate" aria-live="polite"><span class="a">Listening…</span><span class="b">Speaking…</span></p>
          <p class="emb-vcap">“${esc(CANNED)}”</p>
          <div class="emb-vctl">
            <button class="emb-vbtn${pv.muted ? " is-off" : ""}" type="button" data-action="emb-pv-mute" aria-pressed="${!!pv.muted}" aria-label="${pv.muted ? "Unmute" : "Mute"}">${ico(pv.muted ? "micOff" : "mic")}</button>
            <button class="emb-vbtn emb-vbtn--end" type="button" data-action="emb-pv-mode" data-mode="chat" aria-label="End the voice chat and go back to chat">${ico("x")}</button>
          </div>
          <p class="emb-vnote">Voice chats end after ${w.voice.maxMin} min</p>
        </div>`;
    }

    const panel = mode === "closed" ? "" : `<div class="emb-panel" role="dialog" aria-label="${esc(l.title || "Chat")}">${head}${body}</div>`;
    return `<div class="${cls}" style="${style}">${launcher}${panel}</div>`;
  }

  function previewInner(w) {
    const pv = E().pv;
    const site = `
      <div class="emb-site" aria-hidden="true">
        <div class="emb-site-bar"><i></i><i></i><i></i><span>${esc(w.site || "www.example.com")}</span></div>
        <div class="emb-site-nav"><b></b><span></span><span></span><span></span></div>
        <div class="emb-site-hero"><b></b><b></b><span></span><span></span></div>
        <div class="emb-site-cards"><i></i><i></i><i></i></div>
      </div>`;
    return `<div class="emb-stage emb-stage--${pv.device}">${site}${widgetHtml(w)}</div>`;
  }

  function previewControls(w) {
    const pv = E().pv;
    const modes = PV_MODES.map(([id, l]) => {
      const off = !w.voice.on && id === "voice";
      return `<button type="button" data-action="emb-pv-mode" data-mode="${id}" aria-pressed="${pv.mode === id || (pv.mode === "dictate" && id === "chat")}"${off ? " disabled" : ""}>${l}</button>`;
    }).join("");
    return `
      <div class="seg emb-seg emb-seg--wrap" role="group" aria-label="Preview state">${modes}</div>
      <div class="seg emb-seg emb-seg--icons" role="group" aria-label="Preview device">
        <button type="button" data-action="emb-pv-device" data-id="desktop" aria-pressed="${pv.device === "desktop"}" aria-label="Desktop">${ico("desktop")}</button>
        <button type="button" data-action="emb-pv-device" data-id="mobile" aria-pressed="${pv.device === "mobile"}" aria-label="Mobile">${ico("phone")}</button>
      </div>`;
  }

  function asideHtml(w) {
    return `
      <div class="emb-aside-top">${previewControls(w)}</div>
      <div class="emb-preview" id="emb-preview" aria-label="Widget preview">${previewInner(w)}</div>
      <p class="emb-help emb-aside-note">This is a live sample. Click the launcher, type a question or tap the mic.</p>`;
  }

  // Test run: only the widget, fixed in its corner of this very page, as on a real site.
  function liveWidget(w) {
    return `<div class="emb-live" id="emb-preview">${widgetHtml(w)}</div>`;
  }

  function refreshPreview() {
    const w = D();
    const host = document.getElementById("emb-preview");
    if (!w || !host) return;
    host.innerHTML = host.classList.contains("emb-live") ? widgetHtml(w) : previewInner(w);
    const m = document.getElementById("emb-msgs");
    if (m) m.scrollTop = m.scrollHeight;
  }

  /* ---------- pages ---------- */

  const statusBadge = (s) => ({ live: `<span class="badge badge--success">Live</span>`, notinstalled: `<span class="badge badge--caution">Not installed</span>`, draft: `<span class="badge">Draft</span>` }[s] || "");

  function pageList() {
    const e = E();
    const rows = e.widgets.map((w) => `
      <div class="an-row an-row--embed us-link" role="row" tabindex="0" data-action="emb-open" data-id="${esc(w.id)}">
        <span class="emb-name" role="cell"><b>${esc(w.name)}</b><span class="an-muted">${esc(w.site || "Not on a site yet")}</span></span>
        <span role="cell">${esc(widgetTwinName(w))}</span>
        <span role="cell">${statusBadge(w.enabled === false && w.status === "live" ? "notinstalled" : w.status)}${w.enabled === false ? ` <span class="an-muted">Off</span>` : ""}</span>
        <span class="tabular" role="cell">${w.status === "live" ? w.chats : "–"}</span>
        <span class="tabular" role="cell">${w.status === "live" ? w.voiceChats : "–"}</span>
        <span class="an-end" role="cell">${ico("chevron")}</span>
      </div>`).join("");
    return `
      <div class="page page--library page--twin-profile emb-list">
        <div class="lib-head">
          <h1 class="lib-title"><span class="lib-mark">${icon("embed")}</span>Web embed</h1>
          <div class="lib-tools"><button class="btn btn--strong" type="button" data-action="emb-new">${ico("plus")} Create widget</button></div>
        </div>
        <div class="twin-bots-head twin-bots-head--stack">
          <h2 class="page-title">Your widgets</h2>
          <p class="home-meta">Put your twin on your own website as a chat. Visitors can switch to voice.</p>
        </div>
        ${e.widgets.length ? `
        <div class="an-table emb-table" role="table" aria-label="Web widgets">
          <div class="an-row an-row--embed an-row--head" role="row"><span role="columnheader">Widget</span><span role="columnheader">Twin</span><span role="columnheader">Status</span><span role="columnheader">Chats, 30 days</span><span role="columnheader">Voice chats</span><span role="columnheader"></span></div>
          ${rows}
        </div>` : `
        <div class="card emb-empty"><h3>No widgets yet</h3><p>Create one to put a twin on your site in a few minutes.</p><button class="btn btn--strong" type="button" data-action="emb-new">${ico("plus")} Create widget</button></div>`}
      </div>`;
  }

  function canNext(w, step) {
    if (step === 1) {
      if (!w.name.trim()) return "Give the widget a name.";
      if (w.twin.mode === "new") {
        if (!w.twin.trained) return "Train the twin before you continue.";
      }
    }
    return "";
  }

  function bodyFor(w, key) {
    if (key === "twin" || key === 1) return stepTwin(w);
    if (key === "messages" || key === 2) return stepMessages(w);
    if (key === "look" || key === 3) return stepLook(w);
    if (key === "install" || key === 4) return stepInstall(w);
    return overview(w);
  }

  function overview(w) {
    const e = E();
    const live = w.status === "live";
    const tiles = [["Chats", w.chats], ["Voice chats", w.voiceChats], ["Visitors", w.visitors], ["Couldn’t answer", w.unanswered]];
    const sample = [["Visitor from Dubai", "How do I start a cold call?", "Voice", "Today, 2:14 pm"], ["Visitor", "Is the rental yield really 9%?", "Chat", "Today, 11:02 am"], ["Visitor from London", "Can you do it for one percent?", "Chat", "Yesterday, 4:40 pm"], ["Visitor", "What should I do after the deposit?", "Voice", "Yesterday, 9:18 am"]];
    return `
      ${live ? `
      <div class="emb-status is-live"><span class="emb-dot"></span><div><b>${w.enabled ? "Live on " + esc(w.site) : "Switched off"}</b><span>${w.enabled ? "Last seen " + esc(w.lastSeen) : "Visitors don’t see the chat until you switch it back on."}</span></div>${sw("enabled", w.enabled, "Widget is on")}</div>
      <div class="emb-tiles">${tiles.map(([l, v]) => `<div class="emb-tile"><span>${l}</span><b class="tabular">${v}</b></div>`).join("")}</div>
      ${section("Recent chats", w.chats ? "From the last 7 days." : "", w.chats ? `
        <div class="emb-recent">${sample.map(([who, q, how, when]) => `<div class="emb-recent-row"><span class="emb-recent-q"><b>${esc(q)}</b><span class="an-muted">${esc(who)}</span></span><span class="badge">${how}</span><span class="an-muted emb-recent-when">${when}</span></div>`).join("")}</div>
        <button class="emb-link" type="button" data-action="emb-to-sessions">See every conversation in Twin sessions</button>` : `<p class="emb-help">No chats yet. They show up here, and in Twin sessions, as visitors use the widget.</p>`)}`
      : `
      <div class="emb-status is-wait"><span class="emb-dot"></span><div><b>Not installed yet</b><span>Add one line of code to your site and the chat goes live.</span></div><button class="btn btn--secondary btn--sm" type="button" data-action="emb-configure" data-step="4">See install steps</button></div>`}
      ${section("Details", "", `<dl class="emb-dl"><div><dt>Twin</dt><dd>${esc(widgetTwinName(w))}</dd></div><div><dt>Website</dt><dd>${esc(w.site || "Not installed yet")}</dd></div><div><dt>Voice</dt><dd>${w.voice.on ? "On, up to " + w.voice.maxMin + " min" : "Off"}</dd></div><div><dt>Widget ID</dt><dd class="tabular">${esc(w.code)}</dd></div></dl>`)}
      <div class="emb-danger"><button class="btn btn--danger" type="button" data-action="emb-delete">${e.delArm === w.id ? "Click again to delete" : "Delete widget"}</button></div>`;
  }

  function pageOverview() {
    const e = E(), w = D();
    return `
      <div class="page page--create emb-page">
        <header class="create-bar">
          <button class="create-bar-back" type="button" data-action="emb-exit">${icon("back")} Web embed</button>
          <div class="emb-bar-end">
            <button class="btn btn--secondary" type="button" data-action="emb-test">${ico(e.test ? "x" : "play")} ${e.test ? "Stop test" : "Test run"}</button>
            <button class="btn btn--strong" type="button" data-action="emb-configure">Configure</button>
          </div>
        </header>
        <div class="create-scroll">
          <div class="emb-layout emb-layout--solo">
            <div class="emb-form">
              <div class="emb-head-row"><h1 class="page-title emb-title">${esc(w.name || "Web widget")}</h1>${statusBadge(w.status)}</div>
              <div class="emb-body">${overview(w)}</div>
            </div>
          </div>
        </div>
        ${e.test ? liveWidget(w) : ""}
      </div>`;
  }

  // The create page, also used to configure a widget that already exists.
  function pageEditor() {
    const e = E(), w = D();
    const step = e.step;
    const err = canNext(w, step);
    const title = e.publishedNow ? "Widget published" : e.editing ? "Edit web widget" : "New web widget";
    const head = `
      <h1 class="page-title emb-title">${title}</h1>
      <ol class="setup-steps emb-steps-bar" aria-label="Steps">${STEPS.map(([n, label]) => {
        const i = +n;
        return `<li class="${step === i ? "is-current" : step > i ? "is-done" : ""}"><button class="step-hit" type="button" data-action="emb-step" data-step="${i}"${step === i ? ' aria-current="step"' : ""}><span class="n">${step > i ? ico("check") : n}</span> ${label}</button></li>`;
      }).join("")}</ol>`;
    const last = step === 4;
    const finish = e.publishedNow ? `<button class="btn btn--strong" type="button" data-action="emb-done">Done</button>`
      : e.editing ? `<button class="btn btn--primary" type="button" data-action="emb-save">Save changes</button>`
      : `<button class="btn btn--primary" type="button" data-action="emb-publish">Publish widget</button>`;
    const foot = `
      <div class="emb-foot">
        <span></span>
        <div class="emb-foot-btns">
          ${step > 1 && !e.publishedNow ? `<button class="btn btn--secondary" type="button" data-action="emb-step" data-step="${step - 1}">Back</button>` : ""}
          ${!last ? `<button class="btn btn--strong" type="button" data-action="emb-next"${err ? " disabled" : ""}>Next</button>` : finish}
        </div>
      </div>`;
    return `
      <div class="page page--create emb-page">
        <header class="create-bar">
          <button class="create-bar-back" type="button" data-action="emb-exit">${icon("back")} ${e.editing ? esc(w.name || "Web widget") : "Web embed"}</button>
        </header>
        <div class="create-scroll">
          <div class="emb-layout">
            <div class="emb-form">
              ${head}
              <div class="emb-body">${bodyFor(w, step)}</div>
              ${foot}
            </div>
            <aside class="emb-aside" aria-label="Preview">${asideHtml(w)}</aside>
          </div>
        </div>
      </div>`;
  }

  window.pageEmbed = function pageEmbed() {
    const e = E();
    return e.view === "list" || !e.draft ? pageList() : e.view === "detail" ? pageOverview() : pageEditor();
  };

  /* ---------- actions ---------- */

  function resetFlow() {
    const e = E();
    e.test = false; e.verifyState = "idle"; e.mailOpen = false; e.copied = ""; e.delArm = ""; e.domainDraft = "";
    e.pv = { mode: "closed", device: e.pv.device, thread: [], input: "", leadDone: false, typing: false, muted: false };
  }
  function openDraft(w, view, editing) {
    const e = E();
    e.draft = clone(w);
    e.view = view;
    e.editing = !!editing;
    e.step = 1;
    e.publishedNow = false;
    e.verifyUrl = "";
    resetFlow();
    e.pv.mode = view === "setup" ? "chat" : "closed";
  }
  function stopTrain() { clearInterval(E()._tt); E()._tt = 0; }
  function copyText(t) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(() => {}); } catch (err) { /* blocked: fine in a prototype */ }
  }
  function saveDraftInto(list) {
    const w = clone(E().draft);
    const i = list.findIndex((x) => x.id === w.id);
    if (i >= 0) list[i] = w; else list.unshift(w);
  }
  function syncNewTwin(w) {
    // A twin made for the widget also shows in Twin agents, tagged as a web widget.
    if (w.twin.mode !== "new" || !w.twin.trained) return;
    const id = "web-" + w.id;
    state.customBots = state.customBots.filter((b) => b.id !== id);
    state.customBots.unshift({ id, label: "Web widget", title: w.name.trim() || "Website assistant", blurb: w.twin.focus.trim() || "Answers visitors on your website.", minutes: 0, who: "Visitors", quote: (w.msgs.starters[0] || "How can you help?"), sessions: 0, created: "Web widget · just now" });
  }

  const A = {
    "emb-new"() { openDraft(blankWidget(), "setup"); render(); },
    "emb-test"() {
      const e = E();
      e.test = !e.test;
      if (e.test) { e.pv.mode = "chat"; e.pv.thread = []; e.pv.input = ""; e.pv.leadDone = false; }
      render();
    },
    "emb-open"(el) {
      const w = E().widgets.find((x) => x.id === el.dataset.id);
      if (w) { openDraft(w, "detail"); render(); }
    },
    "emb-configure"(el) {
      const e = E(), w = e.widgets.find((x) => x.id === D().id);
      if (!w) return;
      const step = +el.dataset.step || 1;
      openDraft(w, "setup", true);
      e.step = step; e.pv.mode = "chat"; render();
    },
    // Back from the edit page returns to the widget; from anywhere else, to the list.
    "emb-exit"() {
      stopTrain();
      const e = E();
      const w = e.editing && e.draft && e.widgets.find((x) => x.id === e.draft.id);
      if (w) openDraft(w, "detail"); else { e.view = "list"; e.draft = null; e.editing = false; }
      render();
    },
    "emb-step"(el) {
      const e = E(), n = +el.dataset.step;
      // You can go back freely, but not past a step that isn't finished.
      if (n > e.step) for (let s = e.step; s < n; s++) if (canNext(e.draft, s)) return;
      e.step = n; if (n === 4 && e.pv.mode === "closed") e.pv.mode = "chat"; render();
    },
    "emb-next"() { const e = E(); if (canNext(e.draft, e.step)) return; e.step = Math.min(4, e.step + 1); render(); },
    "emb-set"(el) {
      const w = D(); if (!w) return;
      let v = el.dataset.val;
      if (el.dataset.path === "voice.maxMin") v = +v;
      setPath(w, el.dataset.path, v);
      afterSet(el.dataset.path, w);
      render();
    },
    "emb-toggle"(el) {
      const w = D(); if (!w) return;
      const p = el.dataset.path;
      setPath(w, p, !getPath(w, p));
      if (p === "msgs.askEmail") E().pv.leadDone = false;
      if (E().view === "detail") { const live = E().widgets.find((x) => x.id === w.id); if (live) live.enabled = w.enabled; }
      render();
    },
    "emb-starter-add"() { const w = D(); if (w.msgs.starters.length < 4) w.msgs.starters.push(""); render(); },
    "emb-starter-del"(el) { D().msgs.starters.splice(+el.dataset.i, 1); render(); },
    "emb-src-del"(el) {
      const t = D().twin; t[el.dataset.kind].splice(+el.dataset.i, 1);
      t.trained = false; t.trainPct = 0; render();
    },
    "emb-link-add"() {
      const t = D().twin, v = (t.linkDraft || "").trim();
      if (!v) { toast("Paste a link first."); return; }
      t.links.push(v); t.linkDraft = ""; t.trained = false; t.trainPct = 0;
      state.afterFocus = "emb-link"; render();
    },
    "emb-train"() {
      const e = E(), t = D().twin;
      if (!t.files.length && !t.links.length) return;
      stopTrain();
      t.trained = false; t.trainPct = 4;
      render();
      e._tt = setInterval(() => {
        const cur = D();
        if (!cur) { stopTrain(); return; }
        cur.twin.trainPct = Math.min(100, cur.twin.trainPct + 5 + Math.random() * 7);
        if (cur.twin.trainPct >= 100) {
          stopTrain(); cur.twin.trained = true; cur.twin.trainPct = 100;
          cur.msgs.starters = starterFor("maren-twin"); cur.look.title = cur.name.trim() || cur.look.title;
          cur.msgs.heading = "Hi, I’m " + (cur.name.trim() || "your twin"); cur.msgs.intro = cur.twin.focus.trim() || "Ask me anything. I answer from the material the trainer gave me.";
          render(); toast("Twin trained. It’s ready for the widget.");
          return;
        }
        const bar = document.querySelector(".emb-bar > span"), pct = document.querySelector(".emb-train-pct");
        if (bar) bar.style.width = cur.twin.trainPct + "%";
        if (pct) pct.textContent = Math.round(cur.twin.trainPct) + "%";
      }, 260);
    },
    "emb-platform"(el) { E().platform = el.dataset.id; render(); },
    "emb-copy"(el) {
      const w = D(), what = el.dataset.what;
      copyText(what === "prompt" ? aiPrompt(w) : snippet(w));
      E().copied = what; render();
      toast(what === "prompt" ? "Prompt copied. Paste it into your AI coding tool." : "Code copied.");
      setTimeout(() => { if (E().copied === what) { E().copied = ""; if (document.querySelector(".emb-copy, .emb-actions")) render(); } }, 2200);
    },
    "emb-mail-toggle"() { const e = E(); e.mailOpen = !e.mailOpen; state.afterFocus = e.mailOpen ? "emb-mail" : null; render(); },
    "emb-mail-send"() {
      const e = E(), v = (e.mailTo || "").trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { toast("Enter your developer’s email."); return; }
      e.mailOpen = false; e.mailTo = ""; render(); toast("Instructions sent to " + v + ".");
    },
    "emb-verify"() {
      const e = E(), w = D();
      const url = (e.verifyUrl || (w.site ? "https://" + w.site : "")).trim();
      if (!url) { toast("Enter the address of a page that has the code."); return; }
      e.verifyState = "checking"; render();
      setTimeout(() => {
        const ok = /\.[a-z]{2,}/i.test(url) && !/localhost|\s/i.test(url);
        e.verifyState = ok ? "ok" : "fail";
        if (ok && D()) {
          const host = url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
          D().status = "live"; D().lastSeen = "just now";
          if (!D().site) D().site = host;
          if (!D().domains.length) D().domains = [host];
          const live = e.widgets.find((x) => x.id === D().id);
          if (live) { live.status = "live"; live.lastSeen = "just now"; live.site = D().site; live.domains = D().domains.slice(); }
          
        }
        if (document.getElementById("emb-preview")) render();
      }, 1300);
    },
    "emb-domain-add"() {
      const e = E(), v = (e.domainDraft || "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      if (!/\.[a-z]{2,}$/i.test(v)) { toast("Enter a site address like shop.example.com."); return; }
      if (!D().domains.includes(v)) D().domains.push(v);
      e.domainDraft = ""; state.afterFocus = "emb-domain"; render();
    },
    "emb-domain-del"(el) { D().domains.splice(+el.dataset.i, 1); render(); },
    "emb-publish"() {
      const e = E(), w = D();
      if (canNext(w, 1)) { e.step = 1; render(); return; }
      w.status = "notinstalled";
      syncNewTwin(w);
      saveDraftInto(e.widgets);
      e.publishedNow = true; e.verifyState = "idle";
      render(); toast("Widget published. Now add the code to your site.");
    },
    "emb-done"() {
      const e = E(); const w = e.widgets.find((x) => x.id === D().id);
      openDraft(w || D(), "detail"); render();
    },
    "emb-save"() {
      const e = E(), w = D();
      if (canNext(w, 1)) { e.step = 1; render(); return; }
      saveDraftInto(e.widgets); syncNewTwin(w);
      openDraft(w, "detail"); render(); toast("Changes saved.");
    },
    "emb-delete"() {
      const e = E(), w = D();
      if (e.delArm !== w.id) { e.delArm = w.id; render(); setTimeout(() => { if (E().delArm === w.id) { E().delArm = ""; if (document.getElementById("emb-preview")) render(); } }, 3500); return; }
      e.widgets = e.widgets.filter((x) => x.id !== w.id);
      e.view = "list"; e.draft = null; e.delArm = ""; render(); toast("Widget removed.");
    },
    "emb-to-sessions"() { actions.nav({ dataset: { id: "calibrations" } }); },

    /* preview */
    "emb-pv-mode"(el) {
      const pv = E().pv, m = el.dataset.mode;
      pv.mode = m;
      if (m === "chat" && !pv.thread.length) pv.input = "";
      render();
    },
    "emb-pv-device"(el) { E().pv.device = el.dataset.id; render(); },
    "emb-pv-ask"(el) { sendPv(D().msgs.starters.filter((s) => s.trim())[+el.dataset.i]); },
    "emb-pv-send"() { const pv = E().pv; const t = (pv.input || "").trim(); if (t) sendPv(t); },
    "emb-pv-lead"() { E().pv.leadDone = true; refreshPreview(); },
    "emb-pv-dictated"() { const pv = E().pv; pv.input = "How do I price my first course?"; pv.mode = "chat"; render(); state.afterFocus = "emb-pv-input"; },
    "emb-pv-mute"() { const pv = E().pv; pv.muted = !pv.muted; refreshPreview(); },
    "emb-pv-fallback"() {
      const pv = E().pv; pv.mode = "chat";
      pv.thread.push({ who: "me", text: "Can you help me with my taxes?" }, { who: "twin", text: D().msgs.fallback });
      render();
    }
  };

  function sendPv(text) {
    const pv = E().pv, w = D();
    if (!text || !w) return;
    pv.mode = "chat"; pv.input = ""; pv.thread.push({ who: "me", text }); pv.typing = true;
    refreshPreview();
    const input = document.getElementById("emb-pv-input"); if (input) input.focus();
    setTimeout(() => {
      pv.typing = false; pv.thread.push({ who: "twin", text: CANNED });
      if (D() === w) { refreshPreview(); const i2 = document.getElementById("emb-pv-input"); if (i2 && document.activeElement === document.body) i2.focus(); }
    }, 900);
  }

  // Changing some settings changes others with them.
  function afterSet(path, w) {
    if (path === "twin.mode" && w.twin.mode === "existing") { w.look.title = twinById(w.twin.id).title; }
    if (path === "voice.on" && !w.voice.on && E().pv.mode === "voice") E().pv.mode = "chat";
  }

  Object.assign(actions, A);

  // Visiting Web embed from the menu always starts at the list.
  const baseNav = actions.nav;
  actions.nav = function (el) {
    if (el && el.dataset && el.dataset.id === "embed") { stopTrain(); const e = E(); e.view = "list"; e.draft = null; }
    return baseNav.apply(this, arguments);
  };

  /* ---------- typing and form fields ---------- */

  document.addEventListener("input", (ev) => {
    const t = ev.target;
    if (!t || !t.closest || !t.closest(".emb-page, .emb-list")) return;
    if (t.id === "emb-pv-input") {
      const pv = E().pv; pv.input = t.value;
      const c = t.closest(".emb-composer"); if (c) c.classList.toggle("has-text", !!t.value);
      return;
    }
    if (t.dataset.embTop) { E()[t.dataset.embTop] = t.value; return; }
    const path = t.dataset.emb, w = D();
    if (!path || !w || t.type === "radio") return;
    let v = t.value;
    if (t.dataset.words) {
      const max = +t.dataset.words, words = v.trim().split(/\s+/).filter(Boolean);
      if (words.length > max) { v = words.slice(0, max).join(" "); t.value = v; }
      const wc = document.querySelector(`.emb-wc[data-wc="${t.id}"]`); if (wc) wc.textContent = Math.min(words.length, max) + "/" + max + " words";
    }
    if (t.dataset.num) v = Math.max(0, Math.min(120, parseInt(v, 10) || 0));
    if (path === "look.color") {
      const h = hex6(v);
      if (!h) return;
      v = h;
      document.querySelectorAll('[data-emb="look.color"]').forEach((n) => { if (n !== t) n.value = n.type === "color" ? h.toLowerCase() : h; });
      document.querySelectorAll(".emb-swatch").forEach((s) => { const on = s.dataset.val === h; s.classList.toggle("is-on", on); s.setAttribute("aria-checked", String(on)); });
      const c = document.getElementById("emb-contrast"); if (c) c.innerHTML = contrastHtml(h);
    }
    setPath(w, path, v);
    if (t.dataset.count) {
      const n = document.querySelector(`.emb-count[data-for="${t.id}"]`); if (n) n.textContent = t.value.length + "/" + t.dataset.count;
    }
    if (path === "twin.linkDraft") return;
    refreshPreview();
  });

  document.addEventListener("change", (ev) => {
    const t = ev.target;
    if (!t || !t.closest || !t.closest(".emb-page, .emb-list")) return;
    if (t.id === "emb-upload" && t.files && t.files.length) {
      const w = D(); if (!w) return;
      Array.from(t.files).forEach((f) => { if (!w.twin.files.includes(f.name)) w.twin.files.push(f.name); });
      w.twin.trained = false; w.twin.trainPct = 0; render(); return;
    }
    if (t.tagName === "SELECT" && t.dataset.emb) {
      const w = D(); if (!w) return;
      setPath(w, t.dataset.emb, t.value); refreshPreview(); return;
    }
    if (t.type === "radio" && t.dataset.emb) {
      const w = D(); if (!w) return;
      setPath(w, t.dataset.emb, t.value);
      if (t.dataset.emb === "twin.id") {
        w.msgs.starters = starterFor(t.value); w.look.title = twinById(t.value).title;
        w.msgs.heading = t.value === "maren-twin" ? "Hi, I’m Maren’s twin" : "Ask me about " + twinById(t.value).title.toLowerCase();
        E().pv.thread = [];
      }
      render();
    }
  });

  // Escape stops the test run wherever the focus is.
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && state.embed && state.embed.test) { state.embed.test = false; render(); }
  });

  document.addEventListener("keydown", (ev) => {
    const t = ev.target;
    if (!t || !t.closest || !t.closest(".emb-page, .emb-list")) return;
    if (ev.key === "Enter" && t.id === "emb-pv-input") { ev.preventDefault(); const v = (t.value || "").trim(); if (v) sendPv(v); }
    if (ev.key === "Enter" && t.id === "emb-link") { ev.preventDefault(); actions["emb-link-add"](); }
    if (ev.key === "Enter" && t.id === "emb-domain") { ev.preventDefault(); actions["emb-domain-add"](); }
    if ((ev.key === "Enter" || ev.key === " ") && t.classList && t.classList.contains("us-link") && t.closest(".emb-list")) { ev.preventDefault(); actions["emb-open"](t); }
  });
})();
