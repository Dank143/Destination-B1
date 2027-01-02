/* ==========================================================================
   Destination B1 — Studio · UI Proposal (prototype)
   Runs on the real book data (../data/units-data.js) and page scans.
   Feature parity with the current app, re-organised around a hash router,
   a single sidebar, a command palette and a settings sheet.
   ========================================================================== */
(() => {
  "use strict";

  /* ---------------------------------------------------------------------- */
  /* Book registry & active book state                                      */
  /* ---------------------------------------------------------------------- */
  const REGISTRY = window.DESTINATION_BOOKS || { defaultBook: "b1", books: [] };
  const BOOKS = REGISTRY.books || [];
  const getBookById = (id) => BOOKS.find((b) => b.id === id) || BOOKS.find((b) => b.id === REGISTRY.defaultBook) || BOOKS[0];
  let activeBook = getBookById(REGISTRY.defaultBook);

  const KEYS = {
    progress: (activeBook && activeBook.storageKey) || "destination_b1_progress_v1",
    legacy: (activeBook && activeBook.legacyStorageKey) || "",
    prefs: "destination_b1_studio_prefs_v1",
  };

  let DATA = { units: [] };
  let UNITS = [];
  let BY_ID = {};
  let MODULES = [];
  let MODULE_OF = {};
  let VISUAL_AIDS = {};
  let CROSSWORDS = {};

  function applyBookData(book) {
    activeBook = book;
    KEYS.progress = book.storageKey || `destination_${book.id}_progress_v1`;
    KEYS.legacy = book.legacyStorageKey || "";
    DATA = (book.dataGlobal && window[book.dataGlobal]) || { units: [] };
    UNITS = DATA.units || [];
    BY_ID = Object.fromEntries(UNITS.map((u) => [u.id, u]));
    MODULES = (book.modules || []).map((m) => ({ ...m, ids: [...(m.ids || [])] }));
    const known = new Set(MODULES.flatMap((m) => m.ids));
    const rest = UNITS.filter((u) => !known.has(u.id)).map((u) => u.id);
    if (rest.length) MODULES.push({ num: "+", title: "More", sub: "Additional units", ids: rest });
    MODULE_OF = {};
    MODULES.forEach((m) => m.ids.forEach((id) => (MODULE_OF[id] = m)));
    VISUAL_AIDS = book.visualAids || {};
    CROSSWORDS = book.crosswords || {};
  }
  if (activeBook) applyBookData(activeBook);

  const _loadedScripts = new Set();
  function loadScriptOnce(src) {
    if (!src || _loadedScripts.has(src)) return Promise.resolve();
    if (document.querySelector(`script[src="${src}"]`)) {
      _loadedScripts.add(src);
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => (_loadedScripts.add(src), resolve());
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.body.appendChild(s);
    });
  }

  const FONT_STACKS = {
    "crimson-pro": '"Crimson Pro", Georgia, serif',
    "dm-sans": '"DM Sans", -apple-system, "Segoe UI", sans-serif',
    "eb-garamond": '"EB Garamond", Georgia, serif',
    inter: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    literata: '"Literata", Georgia, serif',
    lora: '"Lora", Georgia, serif',
    merriweather: '"Merriweather", Georgia, serif',
    nunito: '"Nunito", -apple-system, "Segoe UI", sans-serif',
    jakarta: '"Plus Jakarta Sans", -apple-system, "Segoe UI", sans-serif',
    "roboto-slab": '"Roboto Slab", Georgia, serif',
    "source-serif": '"Source Serif 4", Georgia, serif',
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
  };

  const IRREGULAR_VERBS = [
    ["arise", "arose", "arisen"], ["awake", "awoke", "awoken"], ["be", "was / were", "been"], ["bear", "bore", "borne / born"],
    ["beat", "beat", "beaten"], ["become", "became", "become"], ["begin", "began", "begun"], ["bend", "bent", "bent"],
    ["bet", "bet", "bet"], ["bid", "bid / bade", "bid / bidden"], ["bind", "bound", "bound"], ["bite", "bit", "bitten"],
    ["bleed", "bled", "bled"], ["blow", "blew", "blown"], ["break", "broke", "broken"], ["breed", "bred", "bred"],
    ["bring", "brought", "brought"], ["broadcast", "broadcast", "broadcast"], ["build", "built", "built"], ["burn", "burnt / burned", "burnt / burned"],
    ["burst", "burst", "burst"], ["buy", "bought", "bought"], ["cast", "cast", "cast"], ["catch", "caught", "caught"],
    ["choose", "chose", "chosen"], ["cling", "clung", "clung"], ["clothe", "clad", "clad"], ["come", "came", "come"],
    ["cost", "cost", "cost"], ["creep", "crept", "crept"], ["cut", "cut", "cut"], ["deal", "dealt", "dealt"],
    ["dig", "dug", "dug"], ["dive", "dove / dived", "dived"], ["do", "did", "done"], ["draw", "drew", "drawn"],
    ["dream", "dreamt / dreamed", "dreamt / dreamed"], ["drink", "drank", "drunk"], ["drive", "drove", "driven"], ["dwell", "dwelt", "dwelt"],
    ["eat", "ate", "eaten"], ["fall", "fell", "fallen"], ["feed", "fed", "fed"], ["feel", "felt", "felt"],
    ["fight", "fought", "fought"], ["find", "found", "found"], ["flee", "fled", "fled"], ["fling", "flung", "flung"],
    ["fly", "flew", "flown"], ["forbid", "forbade", "forbidden"], ["forecast", "forecast", "forecast"], ["foresee", "foresaw", "foreseen"],
    ["foretell", "foretold", "foretold"], ["forget", "forgot", "forgotten"], ["forgive", "forgave", "forgiven"], ["freeze", "froze", "frozen"],
    ["get", "got", "got"], ["give", "gave", "given"], ["go", "went", "gone / been"], ["grind", "ground", "ground"],
    ["grow", "grew", "grown"], ["hang", "hung", "hung"], ["have", "had", "had"], ["hear", "heard", "heard"],
    ["hide", "hid", "hidden"], ["hit", "hit", "hit"], ["hold", "held", "held"], ["hurt", "hurt", "hurt"],
    ["keep", "kept", "kept"], ["kneel", "knelt", "knelt"], ["knit", "knit", "knit"], ["know", "knew", "known"],
    ["lay", "laid", "laid"], ["lead", "led", "led"], ["lean", "leant / leaned", "leant / leaned"], ["leap", "leapt / leaped", "leapt / leaped"],
    ["learn", "learnt / learned", "learnt / learned"], ["leave", "left", "left"], ["lend", "lent", "lent"], ["let", "let", "let"],
    ["lie", "lay", "lain"], ["light", "lit", "lit"], ["lose", "lost", "lost"], ["make", "made", "made"],
    ["mean", "meant", "meant"], ["meet", "met", "met"], ["mow", "mowed", "mown"], ["offset", "offset", "offset"],
    ["outbid", "outbid", "outbid"], ["outdo", "outdid", "outdone"], ["outgrow", "outgrew", "outgrown"], ["outrun", "outran", "outrun"],
    ["outsell", "outsold", "outsold"], ["outshine", "outshone", "outshone"], ["overcome", "overcame", "overcome"], ["overdo", "overdid", "overdone"],
    ["overdraw", "overdrew", "overdrawn"], ["overeat", "overate", "overeaten"], ["overhang", "overhung", "overhung"], ["overhear", "overheard", "overheard"],
    ["overlay", "overlaid", "overlaid"], ["overpay", "overpaid", "overpaid"], ["override", "overrode", "overridden"], ["overrun", "overran", "overrun"],
    ["oversee", "oversaw", "overseen"], ["oversell", "oversold", "oversold"], ["overshoot", "overshot", "overshot"], ["oversleep", "overslept", "overslept"],
    ["overtake", "overtook", "overtaken"], ["overthrow", "overthrew", "overthrown"], ["partake", "partook", "partaken"], ["pay", "paid", "paid"],
    ["plead", "pled / pleaded", "pled / pleaded"], ["preset", "preset", "preset"], ["prove", "proved", "proven / proved"], ["put", "put", "put"],
    ["quit", "quit", "quit"], ["read", "read", "read"], ["rebuild", "rebuilt", "rebuilt"], ["redo", "redid", "redone"],
    ["relay", "relaid", "relaid"], ["remake", "remade", "remade"], ["repay", "repaid", "repaid"], ["reset", "reset", "reset"],
    ["rewind", "rewound", "rewound"], ["rewrite", "rewrote", "rewritten"], ["rid", "rid", "rid"], ["ride", "rode", "ridden"],
    ["ring", "rang", "rung"], ["rise", "rose", "risen"], ["run", "ran", "run"], ["saw", "sawed", "sawn"],
    ["say", "said", "said"], ["see", "saw", "seen"], ["seek", "sought", "sought"], ["sell", "sold", "sold"],
    ["send", "sent", "sent"], ["set", "set", "set"], ["sew", "sewed", "sewn"], ["shake", "shook", "shaken"],
    ["shed", "shed", "shed"], ["shine", "shone", "shone"], ["shoot", "shot", "shot"], ["show", "showed", "shown"],
    ["shrink", "shrank", "shrunk"], ["shut", "shut", "shut"], ["sing", "sang", "sung"], ["sink", "sank", "sunk"],
    ["sit", "sat", "sat"], ["sleep", "slept", "slept"], ["slide", "slid", "slid"], ["slit", "slit", "slit"],
    ["smell", "smelt / smelled", "smelt / smelled"], ["sow", "sowed", "sown"], ["speak", "spoke", "spoken"], ["speed", "sped", "sped"],
    ["spell", "spelt / spelled", "spelt / spelled"], ["spend", "spent", "spent"], ["spill", "spilt / spilled", "spilt / spilled"], ["spin", "spun", "spun"],
    ["spit", "spat", "spat"], ["split", "split", "split"], ["spoil", "spoilt / spoiled", "spoilt / spoiled"], ["spread", "spread", "spread"],
    ["spring", "sprang", "sprung"], ["stand", "stood", "stood"], ["steal", "stole", "stolen"], ["stick", "stuck", "stuck"],
    ["sting", "stung", "stung"], ["stink", "stank", "stunk"], ["stride", "strode", "stridden"], ["strike", "struck", "struck / stricken"],
    ["string", "strung", "strung"], ["strive", "strove", "striven"], ["swear", "swore", "sworn"], ["sweat", "sweat / sweated", "sweat / sweated"],
    ["sweep", "swept", "swept"], ["swell", "swelled", "swollen"], ["swim", "swam", "swum"], ["swing", "swung", "swung"],
    ["take", "took", "taken"], ["teach", "taught", "taught"], ["tear", "tore", "torn"], ["tell", "told", "told"],
    ["think", "thought", "thought"], ["thrive", "throve / thrived", "thriven / thrived"], ["throw", "threw", "thrown"], ["thrust", "thrust", "thrust"],
    ["tread", "trod", "trodden"], ["understand", "understood", "understood"], ["undertake", "undertook", "undertaken"], ["undo", "undid", "undone"],
    ["upset", "upset", "upset"], ["wake", "woke", "woken"], ["wear", "wore", "worn"], ["weave", "wove", "woven"],
    ["wed", "wed", "wed"], ["weep", "wept", "wept"], ["win", "won", "won"], ["write", "wrote", "written"],
  ];

  const DRILLS = [
    { id: "all", label: "Mixed practice", desc: "Everything in the selected units" },
    { id: "grammar-tenses", label: "Grammar & tenses", desc: "Grammar-unit exercises only" },
    { id: "phrasal", label: "Phrasal verbs", desc: "Verb + particle meanings" },
    { id: "word-formation", label: "Word formation", desc: "Words in CAPITALS → correct form" },
    { id: "patterns-preps", label: "Prepositions & patterns", desc: "Prepositional phrases, word patterns" },
    { id: "transformations", label: "Key word transformations", desc: "Rewrite with a given keyword" },
  ];

  /* ---------------------------------------------------------------------- */
  /* Icons (Lucide-style, 1.75 stroke)                                      */
  /* ---------------------------------------------------------------------- */
  const PATHS = {
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    speaker: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    columns: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/>',
    square: '<rect x="3" y="3" width="18" height="18" rx="2"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2.3h6c0-1.1.4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    grammar: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    cards: '<rect x="2" y="6" width="14" height="14" rx="2"/><path d="M8 2h12a2 2 0 0 1 2 2v12"/>',
    pages: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    clipboardCheck: '<rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  const ic = (name, size = 18, sw = 1.75) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ""}</svg>`;

  /* ---------------------------------------------------------------------- */
  /* Helpers                                                                */
  /* ---------------------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) =>
    v == null ? "" : String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
  const blanks = (html) => html.replace(/_{3,}/g, '<span class="blank-mark">_____</span>');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const VI = () => (activeBook && activeBook.i18nGlobal && window[activeBook.i18nGlobal]) || {};
  const vi = (bucket, key, cls = "") => {
    const t = VI()[bucket] && VI()[bucket][key];
    return t ? `<span class="vi${cls ? ` ${cls}` : ""}" data-vi="${esc(bucket)}">${md(t)}</span>` : "";
  };

  function syncSegThumbs(root = document) {
    $$(".segmented", root).forEach((seg) => {
      const active = $("button.active", seg);
      if (!active) {
        seg.classList.remove("has-thumb");
        return;
      }
      let thumb = $(".seg-thumb", seg);
      if (!thumb) {
        thumb = document.createElement("span");
        thumb.className = "seg-thumb";
        thumb.setAttribute("aria-hidden", "true");
        seg.prepend(thumb);
      }
      const x = active.offsetLeft;
      const w = active.offsetWidth;
      if (w > 0) {
        const first = !seg.classList.contains("has-thumb");
        if (first) thumb.style.transition = "none";
        thumb.style.width = `${w}px`;
        thumb.style.transform = `translateX(${x}px)`;
        seg.classList.add("has-thumb");
        if (first) {
          void thumb.offsetWidth;
          thumb.style.transition = "";
        }
      }
    });
  }
  window.addEventListener("resize", () => syncSegThumbs());
  window.addEventListener("load", () => syncSegThumbs());
  if (document.fonts) {
    document.fonts.ready.then(() => syncSegThumbs());
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", () => syncSegThumbs());
    }
  }
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  const unitCode = (u) => (u.isProgressTest ? `PT${u.number}` : u.isRevisionTest ? `RT${u.number}` : u.type === "review" ? `R${u.number}` : `U${u.number}`);
  const unitLabel = (u) =>
    u.isProgressTest ? `Progress Test ${u.number}` : u.isRevisionTest ? `Revision Test ${u.number}` : u.type === "review" ? `Review ${u.number}` : `Unit ${u.number}`;
  const typeName = (u) => (u.type === "review" ? (u.isProgressTest || u.isRevisionTest ? "Test" : "Review") : u.type === "grammar" ? "Grammar" : "Vocabulary");
  const modLabel = (m) => (typeof m.num === "number" ? `Module ${m.num}` : m.num === "+" ? "More" : m.title);

  /* ---------------------------------------------------------------------- */
  /* Persistence                                                            */
  /* ---------------------------------------------------------------------- */
  const normProgress = (p) => {
    const b = p && typeof p === "object" ? p : {};
    return { exercises: b.exercises || {}, masteredCards: b.masteredCards || {}, mistakes: b.mistakes || {} };
  };
  function loadProgress() {
    try {
      const raw = localStorage.getItem(KEYS.progress) || (KEYS.legacy && localStorage.getItem(KEYS.legacy));
      if (raw) return normProgress(JSON.parse(raw));
    } catch (_) {}
    return normProgress(null);
  }
  function loadPrefs() {
    const legacyTheme = localStorage.getItem("destination_b1_theme");
    const legacyFont = localStorage.getItem("destination_b1_font");
    const legacyTouch = localStorage.getItem("destination_b1_touch_mode");
    const d = {
      theme: legacyTheme || "system",
      lightScheme: "L4",
      darkScheme: "D7",
      font: legacyFont && FONT_STACKS[legacyFont] ? legacyFont : "source-serif",
      size: "md",
      touch: legacyTouch === "1",
      collapsed: localStorage.getItem("destination_b1_sidebar_collapsed") === "1",
      shortcuts: false,
      assistMode: false,
      assistLevel: 1,
      lastUnit: null,
    };
    try {
      return { ...d, ...(JSON.parse(localStorage.getItem(KEYS.prefs)) || {}) };
    } catch (_) {
      return d;
    }
  }
  const savePrefs = () => {
    try {
      localStorage.setItem(KEYS.prefs, JSON.stringify(state.prefs));
    } catch (_) {}
  };

  const state = {
    progress: loadProgress(),
    prefs: loadPrefs(),
    route: { view: "home" },
    homeFilter: "all",
    split: "none", // none | reference | pdf
    hints: {},
    activeInput: null,
    lesson: { unitId: null, index: 0, all: false },
    fc: { key: null, category: "all", mode: "flip", cards: [], index: 0, flipped: false, feedback: null, units: [], host: null },
    quiz: { active: false, finished: false, questions: [], index: 0, answers: {}, selected: [], drill: "all", count: 15, graded: null },
    mistakesUi: { mode: "unit", index: 0, unitFilter: "all", openUnits: new Set() },
    modalPage: 1,
    fileHandle: null,
    openModules: new Set(),
  };

  let fileTimer = null;
  function save() {
    try {
      localStorage.setItem(KEYS.progress, JSON.stringify(state.progress));
    } catch (_) {}
    if (state.fileHandle) {
      clearTimeout(fileTimer);
      fileTimer = setTimeout(writeLinkedFile, 250);
    }
    if (window.DB1_CLOUD) window.DB1_CLOUD.pushProgress(state.progress);
    updateGlobalProgress();
  }
  async function writeLinkedFile() {
    if (!state.fileHandle) return;
    try {
      const w = await state.fileHandle.createWritable();
      await w.write(JSON.stringify(state.progress, null, 2) + "\n");
      await w.close();
    } catch (_) {
      state.fileHandle = null;
      updateLinkButton();
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Stats                                                                  */
  /* ---------------------------------------------------------------------- */
  const exKey = (unitId, letter) => `${unitId}::${letter}`;
  const isFullAssist = () => !!state.prefs.assistMode && Number(state.prefs.assistLevel || 1) === 3;
  const autoExampleIdx = (ex) => {
    if (!isFullAssist() || ex.openEnded) return -1;
    if (ex.type === "passage-fill") return (ex.blanks || []).length > 1 ? 0 : -1;
    if (ex.type === "match") return (ex.left || []).length > 1 ? 0 : -1;
    const items = ex.items || [];
    if (items.length <= 1 || items.some((i) => i.example)) return -1;
    return 0;
  };
  const isItemExample = (ex, item, idx) => Boolean(item && item.example) || autoExampleIdx(ex) === idx;
  const exItemCount = (ex) => {
    const auto = autoExampleIdx(ex) >= 0 ? 1 : 0;
    if (ex.type === "passage-fill") return Math.max(0, (ex.blanks || []).length - auto);
    if (ex.type === "match") return Math.max(0, (ex.left || []).length - auto);
    return Math.max(0, (ex.items || []).filter((i) => !i.example).length - auto);
  };

  function unitStats(u) {
    const r = { totalEx: 0, doneEx: 0, items: 0, checkedItems: 0, correct: 0 };
    (u.exercises || []).forEach((ex) => {
      const n = exItemCount(ex);
      r.totalEx++;
      r.items += n;
      const s = state.progress.exercises[exKey(u.id, ex.letter)];
      if (s && s.checked) {
        r.doneEx++;
        r.checkedItems += n;
        r.correct += Math.min(s.score || 0, n);
      }
    });
    return r;
  }
  function globalStats() {
    const g = { totalEx: 0, doneEx: 0, items: 0, checkedItems: 0, correct: 0, vocab: 0 };
    UNITS.forEach((u) => {
      const s = unitStats(u);
      Object.keys(s).forEach((k) => (g[k] += s[k]));
      const v = u.vocabulary;
      if (v) g.vocab += (v.topicVocabulary || []).length + (v.phrasalVerbs || []).length + (v.prepositionalPhrases || []).length + (v.idioms || []).length;
    });
    return g;
  }
  const mistakeCount = () => Object.keys(state.progress.mistakes || {}).length;
  const masteredCount = () => Object.keys(state.progress.masteredCards || {}).length;

  /* ---------------------------------------------------------------------- */
  /* Answer checking (identical rules to the current app)                   */
  /* ---------------------------------------------------------------------- */
  const UK_US = {
    organize: "organise", organized: "organised", organizing: "organising", apologize: "apologise", apologized: "apologised",
    recognize: "recognise", recognized: "recognised", memorize: "memorise", favor: "favour", harbor: "harbour",
    neighborhood: "neighbourhood", canceled: "cancelled", traveler: "traveller", travelers: "travellers",
    practice: "practise", practiced: "practised", practicing: "practising",
  };
  function normalize(str) {
    return String(str || "")
      .trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u2018\u2019\u2032]/g, "'").replace(/[\u201C\u201D]/g, '"')
      .replace(/[,;:]+/g, " ").replace(/[.!?]+$/g, "").replace(/\s+/g, " ").trim()
      .split(" ").map((t) => UK_US[t] || t).join(" ");
  }
  function expand(s) {
    return s
      .replace(/\bcan't\b/g, "cannot").replace(/\bwon't\b/g, "will not").replace(/\bshan't\b/g, "shall not")
      .replace(/\bi'm\b/g, "i am").replace(/\b(you|we|they)'re\b/g, "$1 are").replace(/\b(i|you|we|they)'ve\b/g, "$1 have")
      .replace(/\b(i|you|he|she|it|we|they)'ll\b/g, "$1 will").replace(/\b(i|you|he|she|it|we|they)'d\b/g, "$1 had")
      .replace(/\b(he|she|it|there|that|what|who)'s\b/g, "$1 is")
      .replace(/\b(is|are|was|were|do|does|did|have|has|had|would|should|could|must)n't\b/g, "$1 not")
      .replace(/\s+/g, " ").trim();
  }
  const TICK_WORDS = new Set(["✓", "✔", "tick", "correct", "ok", "yes", "right"]);
  function matches(user, accepted, meta) {
    const nu = normalize(user);
    if (!nu) return false;
    const eu = expand(nu);
    const cands = [...(accepted || [])];
    if (cands.some((a) => normalize(a) === "✓" || normalize(a) === "✔") && TICK_WORDS.has(nu)) return true;
    if (meta && (meta.prefix || meta.suffix)) {
      (accepted || []).forEach((a) => {
        cands.push(`${meta.prefix || ""} ${a} ${meta.suffix || ""}`.trim(), `${meta.prefix || ""} ${a}`.trim(), `${a} ${meta.suffix || ""}`.trim());
      });
    }
    const hasFix = (s) => s.replace(/\bis (been|already|just|dropped|opened|written|taken)\b/g, "has $1");
    return cands.some((a) => {
      const na = normalize(a);
      if (na === nu) return true;
      const ea = expand(na);
      return ea === eu || hasFix(ea) === hasFix(eu);
    });
  }
  function hintPattern(answer, extra = 0) {
    const clean = String(answer || "").trim();
    if (!clean) return "";
    const mask = (w) => {
      const show = Math.min(1 + extra, Math.max(1, w.length - 1));
      return `${w.slice(0, show)}${"_".repeat(Math.max(1, w.length - show))}`;
    };
    const words = clean.split(/\s+/);
    if (words.length === 1) {
      const w = words[0];
      return `${mask(w)} (${w.length} ${w.length === 1 ? "letter" : "letters"})`;
    }
    return words.map(mask).join(" ") + ` (${words.length} words)`;
  }
  function recordMistake(id, payload) {
    state.progress.mistakes[id] = { ...payload, id, updatedAt: Date.now() };
  }
  function clearMistake(id) {
    delete state.progress.mistakes[id];
  }

  /* ---------------------------------------------------------------------- */
  /* UI services: toast, speech, theme                                      */
  /* ---------------------------------------------------------------------- */
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 2600);
  }
  const speakBtn = (text, label) =>
    `<button type="button" class="speak" data-speak="${esc(text)}" title="${esc(label || "Listen (UK English)")}" aria-label="Pronounce ${esc(text)}">${ic("speaker", 15)}</button>`;
  function speak(text, btn) {
    if (!("speechSynthesis" in window)) return toast("Speech is not supported in this browser.");
    const clean = String(text || "").replace(/\([^)]*\)/g, "").replace(/\//g, " or ").trim();
    if (!clean) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    const voices = speechSynthesis.getVoices();
    const v =
      voices.find((x) => x.lang === "en-GB" && /natural|google|libby|sonia|ryan|daniel/i.test(x.name)) ||
      voices.find((x) => x.lang === "en-GB") ||
      voices.find((x) => x.lang.startsWith("en"));
    if (v) u.voice = v;
    u.lang = "en-GB";
    u.rate = 0.95;
    if (btn) {
      btn.classList.add("speaking");
      u.onend = u.onerror = () => btn.classList.remove("speaking");
    }
    speechSynthesis.speak(u);
  }

  const COLOR_SCHEMES = {
    L1: { bg: "#f6f7fb", surface: "#ffffff", surface2: "#eef0f7", surface3: "#e4e8f3", border: "#dde1ee", borderStrong: "#c5cce0", text: "#141824", text2: "#4b556b", text3: "#7c879f", accent: "#3b4cca", accentHover: "#2a38a3", accentInk: "#ffffff", accentSoft: "#e9ecfb", accentLine: "rgba(59,76,202,.28)", grammar: "#3b4cca", vocab: "#0d9488", review: "#7c3aed", ok: "#15803d", bad: "#dc2626", sbTrack: "#eef1f7", sbThumb: "#c5cde0" },
    L2: { bg: "#f7f3eb", surface: "#fffdf8", surface2: "#efe8da", surface3: "#e5dccb", border: "#e2d8c5", borderStrong: "#ccbfa8", text: "#26211c", text2: "#5c5349", text3: "#82776b", accent: "#9a4a2e", accentHover: "#7d3a22", accentInk: "#ffffff", accentSoft: "#f6e5de", accentLine: "rgba(154,74,46,.28)", grammar: "#9a4a2e", vocab: "#2f6f5e", review: "#6b4f8c", ok: "#2a7b4c", bad: "#b83227", sbTrack: "#f0eadd", sbThumb: "#cdc0aa" },
    L3: { bg: "#f4f7f5", surface: "#ffffff", surface2: "#e7efea", surface3: "#dbe6df", border: "#d4dfd8", borderStrong: "#b9cabf", text: "#16211b", text2: "#475a50", text3: "#6e8277", accent: "#1f6f5b", accentHover: "#175747", accentInk: "#ffffff", accentSoft: "#e0f1ec", accentLine: "rgba(31,111,91,.28)", grammar: "#1f6f5b", vocab: "#2563eb", review: "#7c3aed", ok: "#15803d", bad: "#c2410c", sbTrack: "#e8efe9", sbThumb: "#b8cbbd" },
    L4: { bg: "#f3f5f8", surface: "#ffffff", surface2: "#e6ebf1", surface3: "#dbe2eb", border: "#d5dde7", borderStrong: "#bcc7d6", text: "#1b2430", text2: "#4c5b6e", text3: "#708094", accent: "#2c5f8a", accentHover: "#214a6d", accentInk: "#ffffff", accentSoft: "#e2edf6", accentLine: "rgba(44,95,138,.28)", grammar: "#2c5f8a", vocab: "#0e7490", review: "#5b5ea6", ok: "#1e7a52", bad: "#c0392b", sbTrack: "#ebf0f5", sbThumb: "#bcc6d4" },
    L5: { bg: "#f5f6f9", surface: "#fefefe", surface2: "#e9ecf2", surface3: "#dee3ec", border: "#d7dce6", borderStrong: "#bfc7d6", text: "#121b2e", text2: "#45526c", text3: "#6e7b94", accent: "#1e3a8a", accentHover: "#172e6e", accentInk: "#ffffff", accentSoft: "#e4e9f7", accentLine: "rgba(30,58,138,.28)", grammar: "#1e3a8a", vocab: "#0f766e", review: "#9f1239", ok: "#166534", bad: "#b91c1c", sbTrack: "#edf0f5", sbThumb: "#bcc4d4" },
    L6: { bg: "#f7f5fb", surface: "#ffffff", surface2: "#eee9f6", surface3: "#e4dcf1", border: "#ded6ec", borderStrong: "#c7bcde", text: "#1d1829", text2: "#554c68", text3: "#7d7392", accent: "#6d28d9", accentHover: "#561fb0", accentInk: "#ffffff", accentSoft: "#efe7fd", accentLine: "rgba(109,40,217,.28)", grammar: "#6d28d9", vocab: "#0d9488", review: "#c026d3", ok: "#15803d", bad: "#dc2626", sbTrack: "#efeaf7", sbThumb: "#c7bce0" },
    L7: { bg: "#f5f6ee", surface: "#fcfdf9", surface2: "#e9ecdd", surface3: "#dfe3d0", border: "#d7dcc7", borderStrong: "#bfc6aa", text: "#202418", text2: "#515945", text3: "#757e68", accent: "#4d7c0f", accentHover: "#3b610b", accentInk: "#ffffff", accentSoft: "#e8f0d8", accentLine: "rgba(77,124,15,.28)", grammar: "#4d7c0f", vocab: "#0f766e", review: "#a16207", ok: "#15803d", bad: "#b91c1c", sbTrack: "#ebeee0", sbThumb: "#c0c8ab" },
    L8: { bg: "#f8f4f0", surface: "#ffffff", surface2: "#efe7df", surface3: "#e6dbd0", border: "#e3d6ca", borderStrong: "#cebcac", text: "#241d19", text2: "#61534a", text3: "#88796f", accent: "#c2410c", accentHover: "#9a3409", accentInk: "#ffffff", accentSoft: "#fce8de", accentLine: "rgba(194,65,12,.28)", grammar: "#c2410c", vocab: "#0f766e", review: "#7e22ce", ok: "#15803d", bad: "#be123c", sbTrack: "#f1e9e1", sbThumb: "#d0bfae" },
    L9: { bg: "#f2f8fa", surface: "#ffffff", surface2: "#e2eff4", surface3: "#d5e7ee", border: "#cde2ea", borderStrong: "#b0ced9", text: "#10232b", text2: "#3f5f6c", text3: "#688591", accent: "#0369a1", accentHover: "#02527e", accentInk: "#ffffff", accentSoft: "#ddf0f9", accentLine: "rgba(3,105,161,.28)", grammar: "#0369a1", vocab: "#0d9488", review: "#4f46e5", ok: "#047857", bad: "#dc2626", sbTrack: "#e5f0f5", sbThumb: "#b3ceda" },
    L10: { bg: "#faf5f6", surface: "#ffffff", surface2: "#f3e8eb", surface3: "#ebdce0", border: "#e6d4d9", borderStrong: "#d2b8c0", text: "#26181c", text2: "#614950", text3: "#8b7279", accent: "#be123c", accentHover: "#970e30", accentInk: "#ffffff", accentSoft: "#fde4ea", accentLine: "rgba(190,18,60,.28)", grammar: "#be123c", vocab: "#0f766e", review: "#7c3aed", ok: "#15803d", bad: "#dc2626", sbTrack: "#f4eaed", sbThumb: "#d4bac2" },
    D1: { bg: "#0f131f", surface: "#161b2a", surface2: "#1e2538", surface3: "#262f46", border: "#283149", borderStrong: "#384463", text: "#e8ecf6", text2: "#9aa6c2", text3: "#6e7a99", accent: "#7485ff", accentHover: "#8c9bff", accentInk: "#0f131f", accentSoft: "rgba(116,133,255,.16)", accentLine: "rgba(116,133,255,.36)", grammar: "#7485ff", vocab: "#2dd4bf", review: "#a78bfa", ok: "#4ade80", bad: "#f87171", sbTrack: "#121726", sbThumb: "#2b3552" },
    D2: { bg: "#171412", surface: "#211d1a", surface2: "#2c2622", surface3: "#362f2a", border: "#3c342e", borderStrong: "#50453d", text: "#f2ebe3", text2: "#b5a698", text3: "#85776a", accent: "#e09f67", accentHover: "#e9b383", accentInk: "#171412", accentSoft: "rgba(224,159,103,.16)", accentLine: "rgba(224,159,103,.36)", grammar: "#e09f67", vocab: "#6fc2a5", review: "#c09ce8", ok: "#6ee7a0", bad: "#f27a72", sbTrack: "#1b1714", sbThumb: "#423932" },
    D3: { bg: "#1a1b26", surface: "#24283b", surface2: "#2f354d", surface3: "#39405c", border: "#3b4261", borderStrong: "#4e577e", text: "#d5dcf5", text2: "#8f9bbf", text3: "#697395", accent: "#7aa2f7", accentHover: "#95b5f9", accentInk: "#1a1b26", accentSoft: "rgba(122,162,247,.16)", accentLine: "rgba(122,162,247,.36)", grammar: "#7aa2f7", vocab: "#73daca", review: "#bb9af7", ok: "#9ece6a", bad: "#f7768e", sbTrack: "#1e202e", sbThumb: "#3c4363" },
    D4: { bg: "#20252e", surface: "#29303c", surface2: "#333c4b", surface3: "#3d4859", border: "#3f4a5c", borderStrong: "#526075", text: "#e5e9f0", text2: "#a0aec0", text3: "#768499", accent: "#88c0d0", accentHover: "#9fcdd9", accentInk: "#1d222a", accentSoft: "rgba(136,192,208,.16)", accentLine: "rgba(136,192,208,.36)", grammar: "#88c0d0", vocab: "#8fbcbb", review: "#b48ead", ok: "#a3be8c", bad: "#bf616a", sbTrack: "#232933", sbThumb: "#445063" },
    D5: { bg: "#0f1714", surface: "#16221d", surface2: "#1f3029", surface3: "#273c33", border: "#2c4239", borderStrong: "#3b584c", text: "#e3efe9", text2: "#92aea2", text3: "#668276", accent: "#34d399", accentHover: "#56dda9", accentInk: "#0f1714", accentSoft: "rgba(52,211,153,.15)", accentLine: "rgba(52,211,153,.35)", grammar: "#34d399", vocab: "#38bdf8", review: "#c084fc", ok: "#4ade80", bad: "#fb7185", sbTrack: "#121c18", sbThumb: "#2d453b" },
    D6: { bg: "#1e1e2e", surface: "#252538", surface2: "#313244", surface3: "#3b3c52", border: "#45475a", borderStrong: "#585b70", text: "#cdd6f4", text2: "#9da5c4", text3: "#757c9c", accent: "#cba6f7", accentHover: "#d8bbf9", accentInk: "#1e1e2e", accentSoft: "rgba(203,166,247,.16)", accentLine: "rgba(203,166,247,.36)", grammar: "#cba6f7", vocab: "#94e2d5", review: "#f5c2e7", ok: "#a6e3a1", bad: "#f38ba8", sbTrack: "#212132", sbThumb: "#484a5e" },
    D7: { bg: "#0a0a0c", surface: "#141418", surface2: "#1f1f26", surface3: "#282832", border: "#2d2d37", borderStrong: "#3d3d4a", text: "#f1f1f5", text2: "#9898a8", text3: "#6c6c7c", accent: "#60a5fa", accentHover: "#82b9fc", accentInk: "#0a0a0c", accentSoft: "rgba(96,165,250,.16)", accentLine: "rgba(96,165,250,.36)", grammar: "#60a5fa", vocab: "#2dd4bf", review: "#a78bfa", ok: "#4ade80", bad: "#f87171", sbTrack: "#0e0e12", sbThumb: "#2b2b36" },
    D8: { bg: "#0d171d", surface: "#13222b", surface2: "#1b303c", surface3: "#233d4b", border: "#274150", borderStrong: "#36586b", text: "#e2f0f5", text2: "#8baab7", text3: "#607d89", accent: "#22d3ee", accentHover: "#4cddf2", accentInk: "#0d171d", accentSoft: "rgba(34,211,238,.15)", accentLine: "rgba(34,211,238,.35)", grammar: "#22d3ee", vocab: "#4ade80", review: "#a78bfa", ok: "#34d399", bad: "#fb7185", sbTrack: "#101c23", sbThumb: "#284454" },
    D9: { bg: "#1c1814", surface: "#26201a", surface2: "#322a22", surface3: "#3e342a", border: "#443a2f", borderStrong: "#5a4d3f", text: "#efe6d8", text2: "#b2a28c", text3: "#857662", accent: "#eab308", accentHover: "#f2c433", accentInk: "#1c1814", accentSoft: "rgba(234,179,8,.16)", accentLine: "rgba(234,179,8,.36)", grammar: "#eab308", vocab: "#5eead4", review: "#d8b4fe", ok: "#86efac", bad: "#fca5a5", sbTrack: "#201b16", sbThumb: "#483d31" },
    D10: { bg: "#18121b", surface: "#221a27", surface2: "#2e2335", surface3: "#392c42", border: "#41324a", borderStrong: "#564362", text: "#f2e9f6", text2: "#af9cb8", text3: "#826f8b", accent: "#f472b6", accentHover: "#f78fc5", accentInk: "#18121b", accentSoft: "rgba(244,114,182,.16)", accentLine: "rgba(244,114,182,.36)", grammar: "#f472b6", vocab: "#2dd4bf", review: "#c084fc", ok: "#4ade80", bad: "#fb7185", sbTrack: "#1c1520", sbThumb: "#463650" },
  };

  function applyColorScheme(theme) {
    const p = state.prefs;
    const id = theme === "dark" ? (p.darkScheme || "D7") : (p.lightScheme || "L4");
    const s = COLOR_SCHEMES[id] || COLOR_SCHEMES[theme === "dark" ? "D7" : "L4"];
    const root = document.documentElement.style;
    root.setProperty("--bg", s.bg);
    root.setProperty("--surface", s.surface);
    root.setProperty("--surface-2", s.surface2);
    root.setProperty("--surface-3", s.surface3);
    root.setProperty("--border", s.border);
    root.setProperty("--border-strong", s.borderStrong);
    root.setProperty("--text", s.text);
    root.setProperty("--text-2", s.text2);
    root.setProperty("--text-3", s.text3);
    root.setProperty("--accent", s.accent);
    root.setProperty("--accent-hover", s.accentHover);
    root.setProperty("--accent-ink", s.accentInk);
    root.setProperty("--accent-soft", s.accentSoft);
    root.setProperty("--accent-line", s.accentLine);
    root.setProperty("--grammar", s.grammar);
    root.setProperty("--vocab", s.vocab);
    root.setProperty("--review", s.review);
    root.setProperty("--ok", s.ok);
    root.setProperty("--bad", s.bad);
    root.setProperty("--scrollbar-track", s.sbTrack);
    root.setProperty("--scrollbar-thumb", s.sbThumb);
    root.setProperty("--scrollbar-thumb-hover", s.borderStrong);
    $('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? s.bg : s.accent);
  }

  const darkMQ = window.matchMedia("(prefers-color-scheme: dark)");
  function applyAppearance() {
    const p = state.prefs;
    const theme = p.theme === "system" ? (darkMQ.matches ? "dark" : "light") : p.theme;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.size = p.size;
    applyColorScheme(theme);
    const fontStack = FONT_STACKS[p.font] || FONT_STACKS.inter;
    document.documentElement.style.setProperty("--font-ui", fontStack);
    document.documentElement.style.setProperty("--font-read", fontStack);
    document.body.classList.toggle("touch", !!p.touch);
    document.body.classList.toggle("show-shortcuts", !!p.shortcuts);
    document.body.classList.toggle("assist-mode", !!p.assistMode);
    const al = String(p.assistLevel || 1);
    document.body.dataset.assistLevel = al;
    document.body.classList.toggle("sb-collapsed", !!p.collapsed);
    $$("#themeSeg [data-theme-opt]").forEach((b) => b.classList.toggle("active", b.dataset.themeOpt === p.theme));
    $$("#sizeSeg [data-size-opt]").forEach((b) => b.classList.toggle("active", b.dataset.sizeOpt === p.size));
    $("#fontSel").value = p.font;
    const ls = $("#lightSchemeSel");
    if (ls) ls.value = p.lightScheme || "L4";
    const ds = $("#darkSchemeSel");
    if (ds) ds.value = p.darkScheme || "D7";
    $("#touchSwitch").checked = !!p.touch;
    const sc = $("#shortcutsSwitch");
    if (sc) sc.checked = !!p.shortcuts;
    const assistSw = $("#assistSwitch");
    if (assistSw) assistSw.checked = !!p.assistMode;
    const alRow = $("#assistLevelRow");
    if (alRow) alRow.hidden = !p.assistMode;
    $$("#assistLevelSeg [data-assist-opt]").forEach((b) => b.classList.toggle("active", b.dataset.assistOpt === al));
    const alDesc = $("#assistLevelDesc");
    if (alDesc) {
      const descs = {
        "1": "Titles, instructions, grammar rules, tables & warnings",
        "2": "+ All vocabulary, phrasal verbs, patterns & flashcards",
        "3": "Full dual language (all examples, UI & 1st item worked)",
      };
      alDesc.textContent = descs[al] || descs["1"];
    }
    syncSegThumbs($("#settings"));
  }

  /* ---------------------------------------------------------------------- */
  /* Router                                                                 */
  /* ---------------------------------------------------------------------- */
  function parseHash() {
    const [v, a, b] = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    if (v === "unit" && BY_ID[a]) return { view: "unit", unitId: a, tab: b };
    if (["quiz", "vocab", "mistakes"].includes(v)) return { view: v };
    return { view: "home" };
  }
  function go(path) {
    if (location.hash === `#${path}`) render();
    else location.hash = path;
  }
  function unitTabs(u) {
    const n = (u.exercises || []).length;
    const tabs = [];
    if (u.type === "grammar") tabs.push({ id: "lesson", label: "Guide", icon: "grammar" });
    if (u.type === "vocabulary") tabs.push({ id: "lesson", label: "Reference", icon: "book" }, { id: "flashcards", label: "Flashcards", icon: "cards" });
    tabs.push({ id: "exercises", label: "Exercises", icon: "pen", n });
    if (u.type === "grammar") tabs.push({ id: "split", label: "Guide + exercises", icon: "columns" });
    if (u.type === "vocabulary") tabs.push({ id: "split", label: "Words + exercises", icon: "columns" });
    return tabs;
  }

  function render() {
    const prevView = state.route.view;
    const prevUnit = state.route.unitId;
    state.route = parseHash();
    const r = state.route;
    closeDrawer();
    const main = $("#main");
    main.classList.remove("wide", "is-split");

    if (r.view === "unit") {
      const u = BY_ID[r.unitId];
      const tabs = unitTabs(u);
      if (!tabs.some((t) => t.id === r.tab)) r.tab = u.type === "review" ? "exercises" : "lesson";
      if (prevUnit !== r.unitId) state.split = "none";
      state.prefs.lastUnit = u.id;
      if (activeBook) {
        state.prefs.lastUnits = state.prefs.lastUnits || {};
        state.prefs.lastUnits[activeBook.id] = u.id;
      }
      savePrefs();
      state.openModules.add(MODULE_OF[u.id]);
      renderUnit(u, r.tab);
    } else if (r.view === "quiz") renderQuiz();
    else if (r.view === "vocab") renderVocabBank();
    else if (r.view === "mistakes") renderMistakes();
    else renderHome();

    renderSidebar();
    renderCrumbs();
    $$("[data-nav]").forEach((el) => el.classList.toggle("active", el.dataset.nav === (r.view === "unit" ? "home" : r.view)));
    if (prevView !== r.view || prevUnit !== r.unitId || r.view === "unit") window.scrollTo({ top: 0 });
  }

  function renderCrumbs() {
    const r = state.route;
    const parts = [`<a href="#/">Dashboard</a>`];
    if (r.view === "unit") {
      const u = BY_ID[r.unitId];
      const m = MODULE_OF[u.id];
      if (m) parts.push(`<span class="sep">/</span><span>${esc(modLabel(m))}</span>`);
      const uTitle = u.title && u.title !== unitLabel(u) ? `${unitLabel(u)} · ${u.title}` : unitLabel(u);
      parts.push(`<span class="sep">/</span><span class="cur">${esc(uTitle)}</span>`);
    } else if (r.view === "quiz") parts.push(`<span class="sep">/</span><span class="cur">Quiz Lab</span>`);
    else if (r.view === "vocab") parts.push(`<span class="sep">/</span><span class="cur">Vocabulary</span>`);
    else if (r.view === "mistakes") parts.push(`<span class="sep">/</span><span class="cur">Mistakes</span>`);
    else parts[0] = `<span class="cur">Dashboard</span>`;
    $("#crumbs").innerHTML = parts.join("");
  }

  /* ---------------------------------------------------------------------- */
  /* Sidebar                                                                */
  /* ---------------------------------------------------------------------- */
  function renderSidebar() {
    const curId = state.route.view === "unit" ? state.route.unitId : null;
    $("#sbUnits").innerHTML = MODULES.map((m, mi) => {
      const units = m.ids.map((id) => BY_ID[id]).filter(Boolean);
      if (!units.length) return "";
      const open = state.openModules.has(m);
      const agg = units.reduce((a, u) => {
        const s = unitStats(u);
        a.t += s.totalEx;
        a.d += s.doneEx;
        return a;
      }, { t: 0, d: 0 });
      const p = pct(agg.d, agg.t);
      if (typeof m.num !== "number" && units.length === 1) {
        const u = units[0];
        return `<div class="sb-mod">
          <a href="#/unit/${u.id}" class="sb-mod-btn sb-mod-link ${u.id === curId ? "active" : ""}" title="${esc(u.title)}">
            <span class="sb-mod-flag">${ic("clipboardCheck", 14)}</span>
            <span class="sb-mod-title">${esc(modLabel(m))}</span>
            <span class="ring sm ${p === 100 ? "done" : ""}" style="--p:${p}" title="${p}% complete"></span>
          </a>
        </div>`;
      }
      return `<div class="sb-mod ${open ? "open" : ""}">
        <button type="button" class="sb-mod-btn" data-mod="${mi}" aria-expanded="${open}">
          <span class="chev">${ic("chevR", 14)}</span>
          <span class="sb-mod-title">${esc(modLabel(m))}${typeof m.num === "number" ? ` <span class="muted">· ${esc(m.title)}</span>` : ""}</span>
          <span class="ring sm ${p === 100 ? "done" : ""}" style="--p:${p}" title="${p}% complete"></span>
        </button>
        <div class="sb-mod-list">
          ${units.map((u) => {
            const s = unitStats(u);
            const up = pct(s.doneEx, s.totalEx);
            return `<a href="#/unit/${u.id}" class="sb-unit ${u.id === curId ? "active" : ""}" title="${esc(u.title)}">
              <span class="code code-${u.type}">${unitCode(u)}</span>
              <span class="sb-unit-title">${esc(u.title)}</span>
              <span class="ring sm ${up === 100 ? "done" : ""}" style="--p:${up}"></span>
            </a>`;
          }).join("")}
        </div>
      </div>`;
    }).join("");
    updateGlobalProgress();
  }

  function updateGlobalProgress() {
    const g = globalStats();
    const p = pct(g.doneEx, g.totalEx);
    $("#sbPct").textContent = `${p}%`;
    $("#sbBar").style.width = `${p}%`;
    $("#sbSub").textContent = `${g.doneEx} / ${g.totalEx} exercises checked`;
    const mc = mistakeCount();
    ["#sbMistakes", "#bnMistakes"].forEach((s) => {
      const b = $(s);
      b.textContent = mc > 99 ? "99+" : String(mc);
      b.hidden = mc === 0;
    });
  }

  const isDrawerMode = () => window.innerWidth <= 960 || state.prefs.touch || window.matchMedia("(pointer: coarse)").matches;
  function closeDrawer() {
    document.body.classList.remove("drawer-open");
  }

  /* ---------------------------------------------------------------------- */
  /* Home                                                                   */
  /* ---------------------------------------------------------------------- */
  const STREAK_KEY = "destination_streak_v1";
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  function loadStreak() {
    try {
      const s = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
      if (s && typeof s === "object") return { count: s.count || 0, last: s.last || "", today: s.today || 0 };
    } catch (_) {}
    return { count: 0, last: "", today: 0 };
  }
  function bumpStreak() {
    const t = todayISO();
    const s = loadStreak();
    if (s.last === t) {
      s.today = (s.today || 0) + 1;
    } else {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yIso = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
      s.count = s.last === yIso ? (s.count || 0) + 1 : 1;
      s.last = t;
      s.today = 1;
    }
    try { localStorage.setItem(STREAK_KEY, JSON.stringify(s)); } catch (_) {}
    return s;
  }
  function bookSavedCount(book) {
    try {
      const raw = localStorage.getItem(book.storageKey) || (book.legacyStorageKey && localStorage.getItem(book.legacyStorageKey));
      if (!raw) return 0;
      const p = JSON.parse(raw);
      return Object.values((p && p.exercises) || {}).filter((e) => e && e.checked).length;
    } catch (_) {
      return 0;
    }
  }

  const GREETINGS = {
    morning: [
      "Good morning",
      "Rise and shine",
      "Fresh start this morning",
      "Happy morning",
      "Morning",
    ],
    afternoon: [
      "Good afternoon",
      "Hope your afternoon's going well",
      "Welcome back this afternoon",
      "Great time to practice",
      "Afternoon",
    ],
    evening: [
      "Good evening",
      "Winding down",
      "Evening session",
      "Nice to see you tonight",
      "Evening",
    ],
    night: [
      "Burning the midnight oil",
      "Late-night study",
      "Quiet night for practice",
      "Welcome back",
      "Good night",
    ],
  };
  const GUEST_NAMES = ["friend", "scholar", "learner", "champ", "mate"];
  const _greetPick = { phraseIdx: Math.floor(Math.random() * 5), guestIdx: Math.floor(Math.random() * GUEST_NAMES.length) };
  const USER_NAME_CACHE_KEY = "destination_user_name_v1";
  function getGreeting() {
    const h = new Date().getHours();
    const bucket = h < 5 ? "night" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
    const phrase = GREETINGS[bucket][_greetPick.phraseIdx % GREETINGS[bucket].length];
    const user = window.DB1_CLOUD && window.DB1_CLOUD.getUser && window.DB1_CLOUD.getUser();
    const rawName = user && (user.displayName || "").trim();
    let cached = "";
    try { cached = localStorage.getItem(USER_NAME_CACHE_KEY) || ""; } catch {}
    const name = rawName ? rawName.split(/\s+/)[0] : (cached || GUEST_NAMES[_greetPick.guestIdx]);
    return `${phrase}, ${name}!`;
  }

  function renderHome() {
    const g = globalStats();
    const overall = pct(g.doneEx, g.totalEx);
    const acc = pct(g.correct, g.checkedItems);
    const greet = getGreeting();

    const curBookId = (activeBook && activeBook.id) || "b1";
    const lastUnitId = (state.prefs.lastUnits && state.prefs.lastUnits[curBookId]) || (curBookId === "b1" ? state.prefs.lastUnit : null);
    const cont =
      BY_ID[lastUnitId] ||
      UNITS.find((u) => {
        const s = unitStats(u);
        return s.totalEx && s.doneEx < s.totalEx;
      }) ||
      UNITS[0];
    const cs = cont ? unitStats(cont) : null;
    const started = !!BY_ID[lastUnitId];

    const f = state.homeFilter;
    const counts = {
      all: UNITS.length,
      grammar: UNITS.filter((u) => u.type === "grammar").length,
      vocabulary: UNITS.filter((u) => u.type === "vocabulary").length,
      review: UNITS.filter((u) => u.type === "review").length,
    };
    const filters = [["all", "All"], ["grammar", "Grammar"], ["vocabulary", "Vocabulary"], ["review", "Reviews & tests"]];

    const modulesHtml = MODULES.map((m) => {
      const units = m.ids.map((id) => BY_ID[id]).filter((u) => u && (f === "all" || u.type === f));
      if (!units.length) return "";
      const all = m.ids.map((id) => BY_ID[id]).filter(Boolean);
      const agg = all.reduce((a, u) => {
        const s = unitStats(u);
        a.t += s.totalEx;
        a.d += s.doneEx;
        return a;
      }, { t: 0, d: 0 });
      const mp = pct(agg.d, agg.t);
      return `<section class="card module">
        <header class="module-head">
          <span class="module-num">${typeof m.num === "number" ? String(m.num).padStart(2, "0") : esc(m.num)}</span>
          <div><h3>${esc(m.title)}${vi("modules", m.title)}</h3><p>${esc(m.sub)}</p></div>
          <div class="module-prog"><div class="bar thin"><i style="width:${mp}%"></i></div><span>${mp}%</span></div>
        </header>
        ${units.map((u) => {
          const s = unitStats(u);
          const up = pct(s.doneEx, s.totalEx);
          return `<a class="unit-row" href="#/unit/${u.id}">
            <span class="code code-${u.type}">${unitCode(u)}</span>
            <span class="unit-row-main">
              <span class="unit-row-title">${esc(u.title)}${vi("titles", u.title)}</span>
              <span class="unit-row-meta">${typeName(u)} · p. ${esc(u.bookPages || "—")} · ${s.totalEx} exercises</span>
            </span>
            <span class="unit-row-stat">${s.doneEx}/${s.totalEx}</span>
            <span class="ring ${up === 100 ? "done" : ""}" style="--p:${up}"></span>
            <span class="chev">${ic("chevR", 16)}</span>
          </a>`;
        }).join("")}
      </section>`;
    }).join("");

    const main = $("#main");
    const existingSeg = $("#homeFilterSeg", main);
    const existingMods = $(".modules", main);
    if (existingSeg && existingMods && main.dataset.bookId === curBookId) {
      $$("[data-filter]", existingSeg).forEach((b) => b.classList.toggle("active", b.dataset.filter === f));
      syncSegThumbs(existingSeg.parentElement);
      existingMods.innerHTML = modulesHtml;
      return;
    }
    main.dataset.bookId = curBookId;
    main.dataset.unitId = "";

    const streak = loadStreak();
    const streakActive = streak.last === todayISO() || (() => {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      return streak.last === `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
    })();
    const streakDays = streakActive ? streak.count : 0;
    const todayDone = streak.last === todayISO() ? streak.today : 0;

    const booksStripHtml = BOOKS.length > 1 ? `<section class="book-strip" aria-label="Books">${BOOKS.map((b) => {
      const isCur = b.id === curBookId;
      const done = isCur ? g.doneEx : bookSavedCount(b);
      const total = isCur ? g.totalEx : (b.modules || []).reduce((n, m) => n + (m.ids || []).length, 0);
      const label = isCur ? `${done} / ${total} exercises` : (done ? `${done} exercises checked` : (total ? `${total} units & tests` : "Ready"));
      const barPct = isCur ? pct(done, total) : 0;
      const mobLevel = (b.level || "").replace("Upper-Intermediate", "Upper-Int.").replace("Advanced & Proficiency", "Adv. / Prof.");
      const mobMeta = isCur ? `${done}/${total} · ${barPct}%` : (done ? `${done} done` : (total ? `${total} units` : "Ready"));
      return `<button type="button" class="card book-card ${isCur ? "active" : ""}" data-switch-book="${esc(b.id)}" ${b.available ? "" : "disabled"}>
        <div class="book-card-top">
          <span class="book-code">${esc(b.code)}</span>
          <span class="book-level">${esc(b.level || "")}</span>
        </div>
        <strong class="bk-full">${esc(b.title)}</strong>
        <strong class="bk-short">${esc(mobLevel || b.title)}</strong>
        ${isCur ? `<div class="bar thin"><i style="width:${barPct}%"></i></div>` : ""}
        <span class="book-meta bk-full">${esc(label)}${isCur ? ` · ${barPct} %` : ""}</span>
        <span class="book-meta bk-short">${esc(mobMeta)}</span>
      </button>`;
    }).join("")}</section>` : "";

    main.innerHTML = `
      <section class="page-head page-head-row">
        <div>
          <h1 id="homeGreeting">${esc(greet)}</h1>
          <p class="lead">${UNITS.length} units, reviews and tests — every exercise checkable, with flashcards and progress tracking.</p>
        </div>
        <div class="streak-pill ${streakDays ? "on" : ""}" title="Check an exercise or finish a quiz daily to build your streak">
          <span class="streak-dot">${streakDays ? "●" : "○"}</span>
          <span><strong>${streakDays}</strong>-day streak${todayDone ? ` · ${todayDone} today` : ""}</span>
        </div>
      </section>

      ${booksStripHtml}

      <section class="home-top">
        ${cont ? (() => {
          const bookInfo = activeBook ? `${activeBook.title}${activeBook.level ? ` · ${activeBook.level}` : ""}` : "";
          const cPct = pct(cs.doneEx, cs.totalEx);
          const progNote = `${cs.doneEx}/${cs.totalEx} exercises (${cPct} %)`;
          return `<article class="card continue-card">
          <div class="eyebrow">${started ? "Continue where you left off" : "Start here"}${vi("ui", started ? "Continue where you left off" : "Start here", "vi-inline")}</div>
          <div class="continue-meta"><span class="tag tag-${cont.type}">${esc(unitLabel(cont))} · ${typeName(cont)}</span><span>p. ${esc(cont.bookPages || "—")}</span>${bookInfo ? `<span class="tag">${esc(bookInfo)}</span>` : ""}</div>
          <h2>${esc(cont.title)}${vi("titles", cont.title)}</h2>
          <div class="continue-prog"><div class="bar"><i style="width:${cPct}%"></i></div><span>${progNote}</span></div>
          <div class="continue-actions">
            <a class="btn btn-primary" href="#/unit/${cont.id}">${started ? "Resume" : "Start unit"} ${ic("arrowR", 16)}</a>
            <a class="btn btn-secondary" href="#/quiz">${ic("zap", 16)} Quiz Lab</a>
            <a class="btn btn-ghost" href="#/vocab">${ic("cards", 16)} Flashcards</a>
          </div>
        </article>`;
        })() : ""}
        <div class="stat-grid">
          <div class="card stat"><span class="stat-label">${ic("trophy", 14)} Progress${vi("ui", "Progress", "vi-inline")}</span><span class="stat-value">${overall}<small> %</small></span><div class="bar thin"><i style="width:${overall}%"></i></div><span class="stat-foot">${g.doneEx} / ${g.totalEx} exercises checked</span></div>
          <div class="card stat"><span class="stat-label">${ic("check", 14)} Accuracy${vi("ui", "Accuracy", "vi-inline")}</span><span class="stat-value">${g.checkedItems ? acc : "—"}${g.checkedItems ? "<small> %</small>" : ""}</span><div class="bar thin"><i style="width:${g.checkedItems ? acc : 0}%"></i></div><span class="stat-foot">${g.correct} / ${g.checkedItems} answers correct</span></div>
          <a class="card stat" href="#/mistakes"><span class="stat-label">${ic("target", 14)} To review${vi("ui", "To review", "vi-inline")}</span><span class="stat-value">${mistakeCount()}</span><div class="bar thin"><i style="width:${g.checkedItems ? pct(mistakeCount(), g.checkedItems) : 0}%;background:var(--bad)"></i></div><span class="stat-foot">missed questions saved</span></a>
          <a class="card stat" href="#/vocab"><span class="stat-label">${ic("star", 14)} Words mastered${vi("ui", "Words mastered", "vi-inline")}</span><span class="stat-value">${masteredCount()}<small> / ${g.vocab}</small></span><div class="bar thin"><i style="width:${pct(masteredCount(), g.vocab)}%"></i></div><span class="stat-foot">flashcards marked</span></a>
        </div>
      </section>

      <div class="section-head">
        <div><h2>Course${vi("ui", "Course", "vi-inline")}</h2><p>${g.items.toLocaleString()} interactive questions across ${MODULES.length} modules</p></div>
        <div class="segmented" id="homeFilterSeg" role="tablist">
          ${filters.map(([id, l]) => `<button data-filter="${id}" class="${f === id ? "active" : ""}">${l} <span class="n">${counts[id]}</span></button>`).join("")}
        </div>
      </div>
      <div class="modules">${modulesHtml}</div>`;

    syncSegThumbs(main);
    $$("[data-filter]", main).forEach((b) =>
      b.addEventListener("click", () => {
        state.homeFilter = b.dataset.filter;
        renderHome();
      })
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Unit view                                                              */
  /* ---------------------------------------------------------------------- */
  function renderUnit(u, tab) {
    const main = $("#main");
    const s = unitStats(u);
    const tabs = unitTabs(u);
    const idx = UNITS.indexOf(u);
    const prev = UNITS[idx - 1];
    const next = UNITS[idx + 1];
    const canRef = u.type === "grammar" || u.type === "vocabulary";
    const isSplit = tab === "split" && canRef;
    state.split = isSplit ? "reference" : "none";
    main.classList.add("wide");
    main.classList.toggle("is-split", isSplit);

    const existingBody = $("#unitBody", main);
    const sameUnit = existingBody && main.dataset.unitId === u.id && $("#unitTabSeg", main);

    const renderUnitBody = (body) => {
      if (isSplit) {
        body.innerHTML = `<div class="split"><div class="pane" id="paneL"></div><div class="pane-main" id="paneR"></div></div>`;
        if (u.type === "grammar") renderLesson($("#paneL"), u, true);
        else renderVocabRef($("#paneL"), u, true);
        renderExercises($("#paneR"), u, false);
      } else if (tab === "lesson") {
        if (u.type === "grammar") renderLesson(body, u, false);
        else renderVocabRef(body, u, false);
      } else if (tab === "flashcards") {
        const key = u.id;
        if (state.fc.key !== key) resetFlashcards(key, [u]);
        renderFlashcards(body);
      } else {
        renderExercises(body, u);
      }
    };

    if (sameUnit) {
      $$("[data-tab]", main).forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
      syncSegThumbs(main);
      renderUnitBody(existingBody);
      return;
    }

    main.dataset.unitId = u.id;
    main.innerHTML = `
      <header class="unit-head">
        <div class="unit-head-top">
          <div class="unit-head-tags"><span class="tag tag-${u.type}">${esc(unitLabel(u))} · ${typeName(u)}</span>${u.subtitle && u.type === "review" ? `<span>${esc(u.subtitle)}</span>` : ""}</div>
          <div class="unit-nav">
            ${prev ? `<a class="btn btn-secondary btn-sm unit-nav-btn" href="#/unit/${prev.id}" title="Previous: ${esc(prev.title)}">${ic("chevL", 15)}<span>${esc(unitLabel(prev))}</span></a>` : ""}
            ${next ? `<a class="btn btn-secondary btn-sm unit-nav-btn" href="#/unit/${next.id}" title="Next: ${esc(next.title)}"><span>${esc(unitLabel(next))}</span>${ic("chevR", 15)}</a>` : ""}
          </div>
        </div>
        <h1>${esc(u.title)}${vi("titles", u.title)}</h1>
        <div class="unit-head-bottom">
          <div class="unit-head-meta">
            <span>Book p. ${esc(u.bookPages || "—")}</span><span class="meta-sep">·</span>
            <div class="bar thin"><i id="unitBar" style="width:${pct(s.doneEx, s.totalEx)}%"></i></div>
            <span id="unitProg">${s.doneEx}/${s.totalEx} exercises checked</span>
            ${u.totalMarks ? `<span class="meta-sep">·</span><span>${u.totalMarks} marks</span>` : ""}
          </div>
          <div class="segmented" id="unitTabSeg" role="tablist">
            ${tabs.map((t) => `<button data-tab="${t.id}" class="${tab === t.id ? "active" : ""}">${ic(t.icon, 15)}${t.label}</button>`).join("")}
          </div>
        </div>
      </header>
      <div id="unitBody"></div>`;

    $$("[data-tab]", main).forEach((b) =>
      b.addEventListener("click", () => {
        go(`/unit/${u.id}/${b.dataset.tab}`);
      })
    );

    syncSegThumbs(main);
    const uh = $(".unit-head", main);
    if (uh) main.style.setProperty("--unit-head-h", `${uh.offsetHeight}px`);
    renderUnitBody($("#unitBody", main));
  }

  /* ----- Grammar guide ----- */
  function hintBlock(h) {
    if (typeof h === "string") return `<p>${md(h)}${vi("helpfulHints", h)}</p>`;
    const intro = h.intro ? `<div class="hint-intro">${md(h.intro)}${vi("helpfulHints", h.intro)}</div>` : "";
    if (h.type === "chips")
      return `<div class="hint-block">${intro}<div class="hint-groups">${(h.groups || []).map((g) => `<div class="hint-group">${g.label ? `<span class="hint-group-label">${esc(g.label)}${vi("labels", g.label)}</span>` : `<span class="hint-group-label"></span>`}<div class="hint-pills">${(g.items || []).map((i) => `<span class="hint-pill">${esc(i)}${vi("hintChips", i, "vi-inline")}</span>`).join("")}</div></div>`).join("")}</div></div>`;
    if (h.type === "note")
      return `<div class="hint-block"><div>${md(h.text || "")}${vi("helpfulHints", h.text || "")}</div>${h.examples && h.examples.length ? `<ul>${h.examples.map((e) => `<li>${md(e)}${vi("hintExamples", e)}</li>`).join("")}</ul>` : ""}</div>`;
    if (h.type === "pairs")
      return `<div class="hint-block">${intro}<div class="hint-pairs">${(h.rows || []).map(([k, e]) => `<div class="hint-pair"><span class="hint-pill">${esc(k)}${vi("hintPairKeys", k, "vi-inline")}</span><span class="hint-pair-text">${md(e)}${vi("hintPairs", e)}</span></div>`).join("")}</div></div>`;
    if (h.type === "steps") return `<div class="hint-block">${intro}<ol>${(h.items || []).map((s) => `<li>${md(s)}${vi("helpfulHints", s)}</li>`).join("")}</ol></div>`;
    return "";
  }
  function lessonCard(l) {
    const forms = l.forms && l.forms.length
      ? `<div class="forms">${l.forms.map((f) => `<div class="form"><div class="form-label">${esc(f.label)}${vi("labels", f.label, "vi-inline")}</div>${String(f.text || "").split(/\s*\|\s*/).map((x) => `<div class="form-line">${md(x)}</div>`).join("")}</div>`).join("")}</div>`
      : "";
    const uses = l.uses && l.uses.length
      ? `<div class="table-wrap"><table class="table"><thead><tr><th style="width:36%">Use${vi("labels", "Use", "vi-inline")}</th><th>Example${vi("labels", "Example", "vi-inline")}</th></tr></thead><tbody>${l.uses.map((x) => `<tr><td>${esc(x.use)}${vi("uses", x.use)}</td><td>${md(x.example)}${vi("examples", x.example)}</td></tr>`).join("")}</tbody></table></div>`
      : "";
    const extra = l.extraTable && l.extraTable.rows && l.extraTable.rows.length
      ? `<div class="table-wrap"><table class="table"><thead><tr>${l.extraTable.headers.map((h) => `<th>${esc(h)}${vi("extraHeaders", h, "vi-inline")}</th>`).join("")}</tr></thead><tbody>${l.extraTable.rows.map((r) => `<tr>${r.map((c) => `<td>${md(c)}${vi("extraCells", c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
      : "";
    const words = l.wordList && l.wordList.length
      ? `<div><div class="form-label">Common verbs / words${vi("labels", "Common verbs / words", "vi-inline")}</div><div class="word-chips">${l.wordList.map((w) => `<span class="word-chip wp-chip">${esc(w)}${vi("wordList", w, "vi-inline")}</span>`).join("")}</div></div>`
      : "";
    const hints = l.helpfulHints && l.helpfulHints.length
      ? `<div class="callout callout-hint"><div class="callout-title">${ic("bulb", 15)} Helpful hints${vi("labels", "Helpful hints", "vi-inline")}</div>${l.helpfulHints.map(hintBlock).join("")}</div>`
      : "";
    const watch = l.watchOut && l.watchOut.length
      ? `<div class="callout callout-watch"><div class="callout-title">${ic("target", 15)} Watch out${vi("labels", "Watch out", "vi-inline")}</div><ul>${l.watchOut.map((w) => `<li>${md(w).replace(/See page 182\.?/gi, '<a href="#" class="open-verbs-link" data-open-verbs>Open irregular verbs (p.182) →</a>')}${vi("watchOut", w)}</li>`).join("")}</ul></div>`
      : "";
    return `<section class="card lesson"><h2>${esc(l.heading)}${vi("headings", l.heading)}</h2>${forms}${uses}${extra}${words}${hints}${watch}</section>`;
  }
  function renderLesson(el, u, inSplit) {
    const lessons = u.lessons || [];
    if (!lessons.length) {
      el.innerHTML = `<div class="card empty"><p>No grammar notes for this unit.</p></div>`;
      return;
    }
    if (state.lesson.unitId !== u.id) state.lesson = { unitId: u.id, index: 0, all: false };
    const L = state.lesson;
    const multi = lessons.length > 1;

    if (inSplit) {
      el.innerHTML = `
        ${multi ? `<div class="topic-bar topic-bar-sticky">
          ${lessons.map((l, i) => `<button class="topic-chip ${L.index === i ? "active" : ""}" data-topic="${i}"><span class="num">${i + 1}</span>${esc(l.heading)}</button>`).join("")}
        </div>` : ""}
        <div class="lessons">${lessons.map((l, i) => `<div id="split-topic-${i}" data-topic-sec="${i}">${lessonCard(l)}</div>`).join("")}</div>`;

      const setActive = (idx) => {
        L.index = idx;
        $$("[data-topic]", el).forEach((b) => b.classList.toggle("active", +b.dataset.topic === idx));
      };
      $$("[data-topic]", el).forEach((b) =>
        b.addEventListener("click", () => {
          const idx = +b.dataset.topic;
          setActive(idx);
          const target = $(`#split-topic-${idx}`, el);
          if (target) {
            const bar = $(".topic-bar-sticky", el);
            const offset = bar ? bar.offsetHeight + 12 : 0;
            el.scrollTo({ top: Math.max(0, target.offsetTop - offset), behavior: "smooth" });
          }
        })
      );
      if (multi) {
        let ticking = false;
        el.onscroll = () => {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(() => {
            const bar = $(".topic-bar-sticky", el);
            const threshold = el.scrollTop + (bar ? bar.offsetHeight : 0) + 40;
            let active = 0;
            $$("[data-topic-sec]", el).forEach((sec) => {
              if (sec.offsetTop <= threshold) active = +sec.dataset.topicSec;
            });
            if (active !== L.index) setActive(active);
            ticking = false;
          });
        };
      } else {
        el.onscroll = null;
      }
      return;
    }

    const single = multi && !L.all;
    const visible = single ? [lessons[L.index]] : lessons;
    const prevL = single && L.index > 0 ? lessons[L.index - 1] : null;
    const nextL = single && L.index < lessons.length - 1 ? lessons[L.index + 1] : null;

    el.innerHTML = `
      ${multi ? `<div class="topic-bar">
        ${lessons.map((l, i) => `<button class="topic-chip ${single && L.index === i ? "active" : ""}" data-topic="${i}"><span class="num">${i + 1}</span>${esc(l.heading)}</button>`).join("")}
        <span class="spacer"></span>
        <button class="btn btn-ghost btn-sm" data-topic-all>${L.all ? "One topic at a time" : "Show all topics"}</button>
      </div>` : ""}
      <div class="lessons">${visible.map(lessonCard).join("")}</div>
      <div class="lesson-foot">
        <div>${prevL ? `<button class="btn btn-secondary" data-topic="${L.index - 1}">${ic("arrowL", 16)} ${esc(prevL.heading)}</button>` : `<button class="btn btn-ghost" data-split-ref>${ic("columns", 16)} Study side by side</button>`}</div>
        ${single ? `<span class="counter">Topic ${L.index + 1} of ${lessons.length}</span>` : ""}
        <div>${nextL ? `<button class="btn btn-primary" data-topic="${L.index + 1}">Next: ${esc(nextL.heading)} ${ic("arrowR", 16)}</button>` : `<a class="btn btn-primary" href="#/unit/${u.id}/exercises">Practise exercises ${ic("arrowR", 16)}</a>`}</div>
      </div>`;

    $$("[data-topic]", el).forEach((b) =>
      b.addEventListener("click", () => {
        L.index = +b.dataset.topic;
        L.all = false;
        renderLesson(el, u, false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );
    const all = $("[data-topic-all]", el);
    if (all) all.addEventListener("click", () => ((L.all = !L.all), renderLesson(el, u, false)));
    const sp = $("[data-split-ref]", el);
    if (sp) sp.addEventListener("click", () => go(`/unit/${u.id}/split`));
  }

  /* ----- Vocabulary reference ----- */
  function renderVocabRef(el, u, inSplit) {
    const v = u.vocabulary || {};
    const table = (title, head, rows) =>
      `<section class="card vocab-section"><div class="vocab-section-head"><h2>${title}${vi("labels", title, "vi-inline")}</h2><span class="muted">${rows.length}</span></div><div class="table-wrap"><table class="table"><thead><tr>${head.map((h, i) => `<th${i === 0 ? ' style="width:38%"' : ""}>${h}${vi("labels", h, "vi-inline")}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div></section>`;
    let html = "";
    const posAbbr = (pos) => {
      if (!pos) return "";
      const map = {
        verb: "v",
        noun: "n",
        adjective: "adj",
        adverb: "adv",
        "noun phrase": "n phr",
        "verb phrase": "v phr",
        "adjective phrase": "adj phr",
        preposition: "prep",
        conjunction: "conj",
        pronoun: "pron",
      };
      return pos
        .split(",")
        .map((p) => {
          const k = p.trim().toLowerCase();
          return map[k] || p.trim();
        })
        .join(", ");
    };
    if (v.topicVocabulary && v.topicVocabulary.length) {
      html += `<section class="card vocab-section">
        <div class="vocab-section-head"><h2>Topic vocabulary${vi("labels", "Topic vocabulary", "vi-inline")}</h2><span class="muted">${v.topicVocabulary.length} words · tap to reveal meaning</span><button class="btn btn-ghost btn-sm" data-expand-all>Expand all</button></div>
        <div class="vocab-grid">${v.topicVocabulary.map((w) => {
          const shortPos = posAbbr(w.pos);
          return `
          <div class="word" tabindex="0" role="button" aria-expanded="false">
            <div class="word-top">
              <span class="word-term">${esc(w.word)}${shortPos ? ` <span class="word-pos-inline">(${esc(shortPos)})</span>` : ""}</span>
              ${speakBtn(w.word)}
            </div>
            <div class="word-detail">
              ${w.pos ? `<div class="word-pos-full">${esc(w.pos)}</div>` : ""}
              ${w.ipa ? `<div class="word-ipa">${esc(w.ipa)}</div>` : ""}
              ${esc(w.definition || "")}
              ${vi("vocab", w.word)}
            </div>
          </div>`;
        }).join("")}</div>
      </section>`;
    }
    const cols = [];
    if (v.phrasalVerbs && v.phrasalVerbs.length)
      cols.push(table("Phrasal verbs", ["Phrasal verb", "Meaning"], v.phrasalVerbs.map((p) => `<tr><td><span class="inline-term">${esc(p.verb)}${speakBtn(p.verb)}</span></td><td>${esc(p.meaning)}${vi("phrasals", p.verb)}</td></tr>`)));
    if (v.prepositionalPhrases && v.prepositionalPhrases.length) {
      const ppTitle = activeBook && activeBook.id === "b1" ? "Prepositional phrases" : "Phrases and collocations";
      const ppCol2 = activeBook && activeBook.id === "b1" ? "Example" : "Collocations";
      cols.push(table(ppTitle, ["Phrase", ppCol2], v.prepositionalPhrases.map((p) => `<tr><td><span class="inline-term">${esc(p.phrase)}${speakBtn(p.phrase)}</span>${vi("preps", p.phrase)}</td><td>${esc(p.example || "")}${vi("prepExamples", p.example || "")}</td></tr>`)));
    }
    if (v.idioms && v.idioms.length)
      cols.push(table("Idioms", ["Idiom", "Meaning"], v.idioms.map((p) => `<tr><td><span class="inline-term">${esc(p.idiom)}${speakBtn(p.idiom)}</span></td><td>${esc(p.meaning || "")}${vi("idioms", p.idiom)}</td></tr>`)));
    if (v.wordFormation && v.wordFormation.length)
      cols.push(table("Word formation", ["Root", "Derived forms"], v.wordFormation.map((w) => `<tr><td>${esc(w.root)}${vi("wfRoots", w.root)}</td><td><div class="word-chips">${(w.forms || []).map((f) => `<span class="word-chip wp-chip">${esc(f)}${vi("wfForms", f, "vi-inline")}</span>`).join("")}</div></td></tr>`)));
    if (v.wordPatterns && v.wordPatterns.length) {
      const grouped = {};
      v.wordPatterns.forEach((p) => (grouped[p.category || "other"] ||= []).push(p.pattern));
      cols.push(`<section class="card vocab-section"><div class="vocab-section-head"><h2>Word patterns${vi("labels", "Word patterns", "vi-inline")}</h2><span class="muted">${v.wordPatterns.length}</span></div><div class="wp-forms">${Object.entries(grouped).map(([c, ps]) => `<div class="form"><div class="form-label">${esc(c)}${vi("labels", c, "vi-inline")}</div><div class="word-chips wp-chips">${ps.map((p) => `<span class="word-chip wp-chip">${esc(p)}${vi("wordPatterns", p, "vi-inline")}</span>`).join("")}</div></div>`).join("")}</div></section>`);
    }
    if (cols.length) html += inSplit ? cols.join("") : `<div class="vocab-cols">${cols.join("")}</div>`;
    if (!inSplit)
      html += `<div class="lesson-foot"><a class="btn btn-ghost" href="#/unit/${u.id}/flashcards">${ic("cards", 16)} Study flashcards</a><a class="btn btn-primary" href="#/unit/${u.id}/exercises">Practise exercises ${ic("arrowR", 16)}</a></div>`;
    el.innerHTML = html || `<div class="card empty"><p>No vocabulary for this unit.</p></div>`;

    const words = $$(".word", el);
    words.forEach((w) => {
      const t = () => w.setAttribute("aria-expanded", w.classList.toggle("open"));
      w.addEventListener("click", (e) => !e.target.closest("[data-speak]") && t());
      w.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), t()));
    });
    const ea = $("[data-expand-all]", el);
    if (ea)
      ea.addEventListener("click", () => {
        const any = words.some((w) => !w.classList.contains("open"));
        words.forEach((w) => w.classList.toggle("open", any));
        ea.textContent = any ? "Collapse all" : "Expand all";
      });
  }

  /* ----- Flashcards ----- */
  function buildCards(units, cat) {
    const cards = [];
    units.forEach((u) => {
      const v = u.vocabulary;
      if (!v) return;
      const ut = `Unit ${u.number}`;
      if (cat === "all" || cat === "topic")
        (v.topicVocabulary || []).forEach((i) => cards.push({ id: `${u.id}:topic:${i.word}`, unit: ut, cat: "Topic vocabulary", front: i.word, ipa: i.ipa || "", sub: i.pos || "", back: i.definition || "", viBucket: "vocab", viKey: i.word }));
      if (cat === "all" || cat === "phrasal")
        (v.phrasalVerbs || []).forEach((i) => cards.push({ id: `${u.id}:phrasal:${i.verb}`, unit: ut, cat: "Phrasal verb", front: i.verb, sub: "phrasal verb", back: i.meaning || "", viBucket: "phrasals", viKey: i.verb }));
      if (cat === "all" || cat === "prepositional")
        (v.prepositionalPhrases || []).forEach((i) => cards.push({ id: `${u.id}:prep:${i.phrase}`, unit: ut, cat: activeBook && activeBook.id === "b1" ? "Prepositional phrase" : "Phrase / collocation", front: i.phrase, sub: activeBook && activeBook.id === "b1" ? "prepositional phrase" : "collocation", back: i.example || "Use it in a sentence", viBucket: "preps", viKey: i.phrase }));
      if (cat === "all" || cat === "idiom")
        (v.idioms || []).forEach((i) => cards.push({ id: `${u.id}:idiom:${i.idiom}`, unit: ut, cat: "Idiom", front: i.idiom, sub: "idiom", back: i.meaning || "", viBucket: "idioms", viKey: i.idiom }));
      if (cat === "all" || cat === "formation")
        (v.wordFormation || []).forEach((i) => cards.push({ id: `${u.id}:form:${i.root}`, unit: ut, cat: "Word formation", front: i.root.toUpperCase(), sub: "root word", back: (i.forms || []).join(", "), viBucket: "wfRoots", viKey: i.root }));
    });
    return cards;
  }
  function resetFlashcards(key, units) {
    Object.assign(state.fc, { key, units, category: "all", cards: buildCards(units, "all"), index: 0, flipped: false, feedback: null, extraHint: false, showAnswer: false });
  }
  function renderFlashcards(host) {
    const fc = state.fc;
    fc.host = host;
    const card = fc.cards[fc.index];
    const mastered = fc.cards.filter((c) => state.progress.masteredCards[c.id]).length;
    const isM = card && state.progress.masteredCards[card.id];
    const hasIdioms = (fc.units || []).some((u) => u.vocabulary && u.vocabulary.idioms && u.vocabulary.idioms.length);
    const cats = [["all", "All"], ["topic", "Topic"], ["phrasal", "Phrasal verbs"], ["prepositional", activeBook && activeBook.id === "b1" ? "Prepositional" : "Collocations"], ...(hasIdioms ? [["idiom", "Idioms"]] : []), ["formation", "Word formation"]];

    let stage = `<div class="card empty" style="width:100%;max-width:720px"><p>No cards in this category.</p></div>`;
    if (card && fc.mode === "flip") {
      stage = `<div class="flashcard ${fc.flipped ? "flipped" : ""}" id="fcCard" role="button" tabindex="0" aria-label="Flip card">
        <div class="flashcard-inner">
          <div class="fc-face">
            <div class="fc-meta"><span>${esc(card.cat)}</span><span>${esc(card.unit)}</span></div>
            <div style="display:flex;align-items:center;gap:8px"><div class="fc-term">${esc(card.front)}</div>${speakBtn(card.front, "Listen (S)")}</div>
            ${card.ipa ? `<div class="fc-ipa">${esc(card.ipa)}</div>` : ""}
            ${card.sub ? `<div class="fc-sub">${esc(card.sub)}</div>` : ""}
            <div class="fc-hint">Tap or press Space to flip</div>
          </div>
          <div class="fc-face fc-back">
            <div class="fc-meta"><span>${esc(card.cat)}</span><span>${isM ? "Mastered ✓" : esc(card.unit)}</span></div>
            <div class="fc-meaning">${esc(card.back)}${card.viBucket ? vi(card.viBucket, card.viKey) : ""}</div>
            <div class="fc-hint">${esc(card.front)}</div>
          </div>
        </div>
      </div>`;
    } else if (card && fc.mode === "type") {
      const fb = fc.feedback;
      const solved = fb && fb.kind === "ok";
      const val = solved ? card.front : (fb && fb.typed) || "";
      const clean = card.front.replace(/\([^)]*\)/g, "").trim();
      const pat = hintPattern(clean, fc.extraHint ? 1 : 0);
      stage = `<div class="card fc-type">
        <div class="eyebrow">${esc(card.cat)} · ${esc(card.unit)}</div>
        <div class="fc-meaning">${esc(card.back)}${card.viBucket ? vi(card.viBucket, card.viKey) : ""}</div>
        <div class="fc-sub">${card.sub ? `${esc(card.sub)} · ` : ""}<span style="font-family:var(--font-mono);font-style:normal">${esc(pat)}</span></div>
        <div class="fc-type-row">
          <input id="fcInput" class="field ${solved ? "ok" : fb && fb.kind === "err" ? "bad" : ""}" style="margin:0" value="${esc(val)}" ${solved ? "readonly" : ""} placeholder="Type the English word or phrase…" autocomplete="off" />
          <button class="btn ${solved ? "btn-soft" : "btn-primary"}" id="fcCheck">${solved ? "Next" : "Check"}</button>
        </div>
        ${!solved ? `<div class="mistake-sub-actions" style="justify-content:center">
          <button type="button" class="btn-link ${fc.extraHint ? "active" : ""}" id="fcHint" ${fc.extraHint ? "disabled" : ""}>${ic("bulb", 14)} ${fc.extraHint ? "Hint shown" : "Hint"}</button>
          <button type="button" class="btn-link ${fc.showAnswer ? "active" : ""}" id="fcReveal">${ic("eye", 14)} ${fc.showAnswer ? "Hide answer" : "Answer"}</button>
        </div>` : ""}
        <div class="feedback ${fb ? fb.kind : fc.showAnswer ? "ok" : ""}">${fb ? esc(fb.text) : ""}${!solved && fc.showAnswer ? `${fb ? " · " : ""}Answer: “${esc(card.front)}”` : ""}</div>
      </div>`;
    }

    host.innerHTML = `<div class="fc">
      <div class="fc-toolbar">
        <div class="segmented">
          <button data-fc-mode="flip" class="${fc.mode === "flip" ? "active" : ""}">${ic("cards", 15)} Flip</button>
          <button data-fc-mode="type" class="${fc.mode === "type" ? "active" : ""}">${ic("keyboard", 15)} Type to recall</button>
        </div>
        <div class="fc-cats">${cats.map(([id, l]) => `<button class="chip ${fc.category === id ? "active" : ""}" data-fc-cat="${id}">${l}</button>`).join("")}</div>
      </div>
      <div class="fc-count">
        <span>Card <strong>${fc.cards.length ? fc.index + 1 : 0}</strong> / ${fc.cards.length}</span>
        <div class="bar thin"><i style="width:${pct(mastered, fc.cards.length)}%"></i></div>
        <span>${mastered} mastered</span>
      </div>
      ${stage}
      ${card ? `<div class="fc-controls">
        <button class="btn btn-secondary" id="fcPrev" aria-label="Previous">${ic("arrowL", 16)}</button>
        <button class="btn ${isM ? "btn-soft" : "btn-secondary"}" id="fcMaster">${ic(isM ? "check" : "star", 16)} ${isM ? "Mastered" : "Mark mastered"}</button>
        <button class="btn btn-secondary" id="fcShuffle">${ic("shuffle", 16)} Shuffle</button>
        <button class="btn btn-primary" id="fcNext">Next ${ic("arrowR", 16)}</button>
      </div>
      ${fc.mode === "flip" ? `<div class="kbd-hints"><span><kbd>Space</kbd> flip</span><span><kbd>←</kbd><kbd>→</kbd> navigate</span><span><kbd>S</kbd> speak</span><span><kbd>M</kbd> mastered</span></div>` : ""}` : ""}
    </div>`;

    const rerender = () => renderFlashcards(host);
    const step = (d) => {
      fc.index = (fc.index + d + fc.cards.length) % fc.cards.length;
      fc.flipped = false;
      fc.feedback = null;
      fc.extraHint = false;
      fc.showAnswer = false;
      rerender();
    };
    $$("[data-fc-mode]", host).forEach((b) => b.addEventListener("click", () => ((fc.mode = b.dataset.fcMode), (fc.feedback = null), (fc.flipped = false), (fc.extraHint = false), (fc.showAnswer = false), rerender())));
    $$("[data-fc-cat]", host).forEach((b) =>
      b.addEventListener("click", () => {
        fc.category = b.dataset.fcCat;
        fc.cards = buildCards(fc.units, fc.category);
        fc.index = 0;
        fc.flipped = false;
        fc.feedback = null;
        fc.extraHint = false;
        fc.showAnswer = false;
        rerender();
      })
    );
    if (!card) return;
    const el = $("#fcCard", host);
    if (el) {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-speak]")) return;
        fc.flipped = !fc.flipped;
        el.classList.toggle("flipped", fc.flipped);
      });
      let sx = 0, sy = 0;
      el.addEventListener("touchstart", (e) => ((sx = e.touches[0].clientX), (sy = e.touches[0].clientY)), { passive: true });
      el.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    const inp = $("#fcInput", host);
    if (inp) {
      const solved = fc.feedback && fc.feedback.kind === "ok";
      inp.focus();
      const check = () => {
        if (solved) return step(1);
        const clean = card.front.replace(/\([^)]*\)/g, "").trim();
        if (matches(inp.value, [card.front, clean])) {
          fc.feedback = { kind: "ok", text: `Correct — “${card.front}”. Press Enter for the next card.` };
          fc.showAnswer = false;
          speak(card.front);
          state.progress.masteredCards[card.id] = true;
          save();
        } else {
          fc.extraHint = true;
          fc.feedback = { kind: "err", typed: inp.value, text: "Not quite — try again." };
        }
        rerender();
      };
      $("#fcCheck", host).addEventListener("click", check);
      inp.addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), check()));
      const hBtn = $("#fcHint", host);
      if (hBtn) hBtn.addEventListener("click", () => {
        if (fc.extraHint) return;
        fc.extraHint = true;
        if (fc.feedback) fc.feedback.typed = inp.value;
        else fc.feedback = { kind: "", typed: inp.value, text: "" };
        rerender();
      });
      const rBtn = $("#fcReveal", host);
      if (rBtn) rBtn.addEventListener("click", () => {
        fc.showAnswer = !fc.showAnswer;
        if (fc.feedback) fc.feedback.typed = inp.value;
        else fc.feedback = { kind: "", typed: inp.value, text: "" };
        rerender();
      });
    }
    $("#fcPrev", host).addEventListener("click", () => step(-1));
    $("#fcNext", host).addEventListener("click", () => step(1));
    $("#fcShuffle", host).addEventListener("click", () => {
      shuffle(fc.cards);
      fc.index = 0;
      fc.flipped = false;
      fc.feedback = null;
      fc.extraHint = false;
      fc.showAnswer = false;
      toast("Cards shuffled");
      rerender();
    });
    $("#fcMaster", host).addEventListener("click", () => {
      if (state.progress.masteredCards[card.id]) delete state.progress.masteredCards[card.id];
      else state.progress.masteredCards[card.id] = true;
      save();
      rerender();
    });
  }

  /* ----- Exercises ----- */
  function exPage(u, ex, i) {
    if (ex && ex.imageRef) {
      const n = parseInt(String(ex.imageRef).replace(/\D/g, ""), 10);
      if (n) return n;
    }
    const pages = u.pdfPages || [];
    if (!pages.length) return null;
    const exPages = u.type === "review" || pages.length <= 1 ? pages : pages.slice(1);
    const total = Math.max(1, (u.exercises || []).length);
    return exPages[Math.min(exPages.length - 1, Math.floor((i / total) * exPages.length))];
  }
  const jumpClass = (u, ex) => {
    const s = state.progress.exercises[exKey(u.id, ex.letter)];
    if (!s || !s.checked) return "";
    return s.score === exItemCount(ex) ? "perfect" : "checked";
  };

  function renderExercises(el, u) {
    const exs = u.exercises || [];
    if (!exs.length) {
      el.innerHTML = `<div class="card empty"><p>No exercises in this unit.</p></div>`;
      return;
    }
    el.innerHTML = `
      <div class="ex-layout no-scan">
        <div class="ex-list" id="exList">
          <div class="ex-jump">
            <span class="lbl">Jump to</span>
            ${exs.map((ex) => `<button class="jump ${jumpClass(u, ex)}" data-jump="${esc(ex.letter)}" title="${esc(ex.instruction)}">${esc(ex.letter)}</button>`).join("")}
          </div>
          ${exs.map((ex, i) => exerciseCard(u, ex, exPage(u, ex, i))).join("")}
        </div>
      </div>`;

    const list = $("#exList", el);
    bindExercises(list, u);

    $$("[data-jump]", el).forEach((b) =>
      b.addEventListener("click", () => {
        const card = list.querySelector(`.ex-card[data-letter="${CSS.escape(b.dataset.jump)}"]`);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      })
    );
  }

  function cwStrip(s) {
    return String(s || "").replace(/[^a-zA-Z]/g, "").toLowerCase();
  }
  function cwFormat(raw, breaks) {
    if (!breaks || !breaks.length) return raw;
    let out = "";
    for (let i = 0; i < raw.length; i++) {
      if (breaks.includes(i) && out.length) out += " ";
      out += raw[i];
    }
    return out;
  }
  function renderCrossword(key, saved, page, ex) {
    const words = CROSSWORDS[key];
    if (!words) return "";
    const autoEx = ex ? autoExampleIdx(ex) === 0 : false;
    let maxR = 0, maxC = 0;
    const map = {};
    words.forEach((wd, wi) => {
      const isExWord = autoEx && wi === 0;
      const val = isExWord ? wd.w : cwStrip((saved.values && saved.values[wd.field]) || "");
      for (let i = 0; i < wd.w.length; i++) {
        const r = wd.r + (wd.dir === "D" ? i : 0);
        const c = wd.c + (wd.dir === "A" ? i : 0);
        maxR = Math.max(maxR, r);
        maxC = Math.max(maxC, c);
        const k = `${r},${c}`;
        if (!map[k]) map[k] = { r, c, num: null, exp: wd.w[i], ch: "", words: [], ex: false };
        if (i === 0 && map[k].num == null) map[k].num = wd.num;
        map[k].words.push(wi);
        if (isExWord) {
          map[k].ex = true;
          map[k].ch = wd.w[i];
        } else if (!map[k].ch && val[i]) {
          map[k].ch = val[i];
        }
      }
    });
    const rows = maxR + 1, cols = maxC + 1;
    let cells = "";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = map[`${r},${c}`];
        if (!cell) {
          cells += `<div class="cw-void" aria-hidden="true"></div>`;
          continue;
        }
        let st = cell.ex ? "cw-ex" : "";
        if (!cell.ex && saved.checked) st = cell.ch && cell.ch === cell.exp ? "cw-ok" : "cw-bad";
        cells += `<div class="cw-cell ${st}" data-r="${r}" data-c="${c}" data-words="${cell.words.join(",")}">
          ${cell.num != null ? `<span class="cw-num">${cell.num}</span>` : ""}
          <input type="text" class="cw-in" maxlength="1" value="${esc(cell.ch.toUpperCase())}" ${cell.ex ? "readonly" : ""} autocomplete="off" spellcheck="false" aria-label="Row ${r + 1}, Column ${c + 1}" />
        </div>`;
      }
    }
    return `<div class="cw-wrap" data-vis data-cw="${esc(key)}">
      <div class="ex-visual-head">
        <span class="ex-visual-lbl">${ic("grid", 14)}<span>Interactive crossword<span class="ex-visual-lbl-sub"> · type in the grid or clues below</span></span></span>
        <div class="ex-visual-tools">
          <button type="button" class="btn btn-ghost btn-sm" data-vis-toggle>Hide</button>
        </div>
      </div>
      <div class="cw-body ex-visual-body">
        <div class="cw-scroll">
          <div class="cw-grid" style="--cw-cols:${cols}">${cells}</div>
        </div>
      </div>
    </div>`;
  }

  function fbItemKey(ex, item, idx) {
    return (ex.items || []).findIndex((x) => x.num === item.num) === idx ? String(item.num) : `${item.num}d`;
  }

  function exerciseCard(u, ex, page) {
    const key = exKey(u.id, ex.letter);
    const saved = state.progress.exercises[key] || { values: {}, checked: false, score: 0 };
    const total = exItemCount(ex);
    const perfect = saved.checked && saved.score === total;
    const bank = ex.wordBank && ex.wordBank.length
      ? `<div class="bank"><span class="bank-label">Word bank${vi("ui", "Word bank", "vi-inline")}</span>${ex.wordBank.map((w) => `<button type="button" class="chip bank-chip" data-bank="${esc(w)}">${esc(w)}</button>`).join("")}</div>`
      : "";
    const crossword = CROSSWORDS[key] ? renderCrossword(key, saved, page, ex) : "";
    const visualSrc = !crossword && VISUAL_AIDS[key];
    const visual = crossword || (visualSrc
      ? `<div class="ex-visual" data-vis>
          <div class="ex-visual-head">
            <span class="ex-visual-lbl">${ic("image", 14)} Illustration / visual reference</span>
            <div class="ex-visual-tools">
              <button type="button" class="btn btn-ghost btn-sm" data-vis-toggle>Hide</button>
            </div>
          </div>
          <div class="ex-visual-body"><img src="${visualSrc}" alt="Visual reference for ${esc(unitLabel(u))} Exercise ${esc(ex.letter)}" loading="lazy" data-vis-zoom="${visualSrc}" /></div>
        </div>`
      : "");
    const body = BODIES[ex.type] ? BODIES[ex.type](ex, saved, key) : `<p class="muted">Unsupported exercise type “${esc(ex.type)}”.</p>`;
    const canHint = ["fill-blank", "rewrite", "passage-fill", "passage-error"].includes(ex.type) && !ex.openEnded;
    return `<section class="card ex-card ${perfect ? "is-perfect" : ""}" data-key="${esc(key)}" data-letter="${esc(ex.letter)}" data-page="${page || ""}">
      <header class="ex-head">
        <span class="ex-letter">${esc(ex.letter)}</span>
        <div class="ex-title">${ex.section ? `<div class="eyebrow">${esc(ex.section)}${vi("labels", ex.section, "vi-inline")}</div>` : ""}<h3>${esc(ex.instruction)}${vi("instructions", ex.instruction)}</h3></div>
        <span class="pill ${perfect ? "pill-ok" : saved.checked ? "pill-warn" : ""}">${saved.checked ? `${saved.score} / ${total}` : `${total} items`}</span>
      </header>
      ${visual}
      ${bank}
      <div class="ex-body">${body}</div>
      <footer class="ex-actions">
        <button type="button" class="btn btn-primary btn-sm" data-act="check">${ic("check", 15)} Check${vi("ui", "Check", "vi-inline")}</button>
        ${canHint ? `<button type="button" class="btn btn-ghost btn-sm" data-act="hint">${ic("bulb", 15)} Hint${vi("ui", "Hint", "vi-inline")}</button>` : ""}
        <button type="button" class="btn btn-ghost btn-sm" data-act="reveal">${ic("eye", 15)} Answers${vi("ui", "Answers", "vi-inline")}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="reset">${ic("rotate", 15)} Reset${vi("ui", "Reset", "vi-inline")}</button>
      </footer>
    </section>`;
  }

  const rowCls = (saved, ok) => (saved.checked ? (ok ? "is-ok" : "is-bad") : "");
  const inCls = (saved, ok) => (saved.checked ? (ok ? "ok" : "bad") : "");
  const isTickEx = (ex) => /(tick|✓|✔)/i.test(ex.instruction || "");
  const isTickVal = (v) => TICK_WORDS.has(normalize(v));
  const tickBtn = (f, v) => `<button type="button" class="tick-btn ${isTickVal(v) ? "active" : ""}" data-tick="${f}" title="Mark as correct (✓)" aria-label="Mark as correct">✓</button>`;
  const exampleRow = (num, inner) => `<div class="q is-example"><span class="q-num">${num}</span><div class="q-body"><span class="example-badge">Example</span>${inner}</div></div>`;
  const formatPassage = (text) =>
    esc(text || "")
      .trim()
      .split(/\n+/)
      .filter((p) => p.trim())
      .map((p) => `<p class="passage-p">${p.trim()}</p>`)
      .join("");

  const BODIES = {
    "fill-blank"(ex, saved, key) {
      const showTick = isTickEx(ex);
      return `<div class="qs">${(ex.items || []).map((item, idx) => {
        const ans = item.answers || [];
        const parts = esc(item.prompt).split("___");
        const hint = item.hint ? `<span class="tag-hint">${esc(item.hint)}</span>` : "";
        if (isItemExample(ex, item, idx)) {
          let out = parts[0];
          for (let i = 1; i < parts.length; i++) out += `<span class="example-answer">${esc((ans[i - 1] && ans[i - 1][0]) || "")}</span>${parts[i]}`;
          return exampleRow(item.num, out + hint);
        }
        const ik = fbItemKey(ex, item, idx);
        let out = parts[0];
        const clues = [];
        for (let i = 1; i < parts.length; i++) {
          const f = `${ik}_${i - 1}`;
          const v = (saved.values && saved.values[f]) || "";
          if (state.hints[`${key}::${f}`] && ans[i - 1] && ans[i - 1][0]) clues.push(hintPattern(ans[i - 1][0]));
          out += `<input type="text" class="blank ${inCls(saved, matches(v, ans[i - 1] || []))}" data-field="${f}" value="${esc(v)}" placeholder="…" autocomplete="off" spellcheck="false" />${showTick && parts.length === 2 ? tickBtn(f, v) : ""}${parts[i]}`;
        }
        const ok = ans.length > 0 && ans.every((b, i) => matches((saved.values || {})[`${ik}_${i}`] || "", b));
        return `<div class="q ${rowCls(saved, ok)}" data-q-field="${ik}_0"><span class="q-num">${item.num}</span><div class="q-body">${out}${hint}${!saved.revealed && clues.length ? `<span class="clue">${esc(clues.join(" / "))}</span>` : ""}${saved.revealed && !ok ? `<span class="reveal">→ ${esc(ans.map((b) => b[0]).join(" / "))}</span>` : ""}</div></div>`;
      }).join("")}</div>`;
    },
    choice(ex, saved) {
      const passage = ex.passage ? `<div class="passage">${ex.title ? `<h4>${esc(ex.title)}</h4>` : ""}${formatPassage(ex.passage)}</div>` : "";
      return passage + `<div class="qs">${(ex.items || []).map((item, idx) => {
        const kw = item.keyword ? `<span class="kw">${esc(item.keyword)}</span>` : "";
        if (isItemExample(ex, item, idx)) {
          const s = (item.answers && item.answers[0]) || item.answer || "";
          return exampleRow(item.num, `${blanks(md(item.prompt))}${kw}<div class="example-line">${esc(item.prefix ? `${item.prefix} ${s} ${item.suffix || ""}`.trim() : s)}</div>`);
        }
        const f = `${item.num}`;
        const chosen = (saved.values && saved.values[f]) || "";
        const ok = normalize(chosen) === normalize(item.answer);
        const opts = (item.options || []).map((o) => {
          let c = "opt";
          if (chosen === o) c += " selected";
          if (saved.checked) {
            if (chosen === o) c += normalize(o) === normalize(item.answer) ? " ok" : " bad";
            else if (saved.revealed && normalize(o) === normalize(item.answer)) c += " ok";
          }
          return `<button type="button" class="${c}" data-choice="${f}" data-val="${esc(o)}">${esc(o)}</button>`;
        }).join("");
        return `<div class="q ${rowCls(saved, ok)}"><span class="q-num">${item.num}</span><div class="q-body"><div>${blanks(md(item.prompt))}</div><div class="opts">${opts}</div></div></div>`;
      }).join("")}</div>`;
    },
    rewrite(ex, saved, key) {
      const showTick = isTickEx(ex);
      const passage = ex.passage ? `<div class="passage">${ex.title ? `<h4>${esc(ex.title)}</h4>` : ""}${formatPassage(ex.passage)}</div>` : "";
      return passage + `<div class="qs">${(ex.items || []).map((item, idx) => {
        const kw = item.keyword ? `<span class="kw">${esc(item.keyword)}</span>` : "";
        if (isItemExample(ex, item, idx)) {
          const s = (item.answers && item.answers[0]) || "";
          return exampleRow(item.num, `${md(item.prompt)}${kw}<div class="example-line">${esc(item.prefix ? `${item.prefix} ${s} ${item.suffix || ""}`.trim() : s)}</div>`);
        }
        const f = `${item.num}`;
        const v = (saved.values && saved.values[f]) || "";
        const ok = ex.openEnded ? v.trim().length > 0 : matches(v, item.answers || [], item);
        const clue = !saved.revealed && state.hints[`${key}::${f}`] && item.answers && item.answers[0]
          ? `<span class="clue" style="display:block;margin:4px 0 0">Hint: ${esc(hintPattern(item.answers[0]))}</span>` : "";
        const tBtn = showTick ? tickBtn(f, v) : "";
        const input = item.prefix || item.suffix
          ? `<div>${esc(item.prefix || "")}<input type="text" class="blank ${inCls(saved, ok)}" style="min-width:200px" data-field="${f}" value="${esc(v)}" placeholder="your answer" autocomplete="off" />${tBtn}${esc(item.suffix || "")}</div>`
          : `<div class="field-row"><input type="text" class="field ${inCls(saved, ok)}" data-field="${f}" value="${esc(v)}" placeholder="Write your answer…" autocomplete="off" />${tBtn}</div>`;
        const rev = saved.revealed && (!ok || ex.openEnded) ? `<span class="reveal block">${ex.openEnded ? "Sample answer: " : "Answer: "}${esc((item.answers || [])[0] || "")}</span>` : "";
        return `<div class="q ${rowCls(saved, ok)}"><span class="q-num">${item.num}</span><div class="q-body"><div>${md(item.prompt)}${kw}</div>${input}${clue}${rev}</div></div>`;
      }).join("")}</div>`;
    },
    "passage-fill"(ex, saved, key) {
      const blanksList = ex.blanks || [];
      const exBlankNum = autoExampleIdx(ex) === 0 && blanksList[0] ? String(blanksList[0].num) : null;
      const byNum = Object.fromEntries(blanksList.map((b) => [String(b.num), b]));
      const html = formatPassage(ex.passage).replace(/\((\d+)\)\s*___/g, (_, n) => {
        const b = byNum[n];
        if (n === exBlankNum && b) {
          return `<strong>(${n})</strong> <span class="example-answer">${esc((b.answers || [])[0] || "")}</span> <span class="example-badge">Example</span>`;
        }
        const v = (saved.values && saved.values[n]) || "";
        const ok = b && matches(v, b.answers || []);
        const hint = b && b.hint ? `<span class="tag-hint">${esc(b.hint)}</span>` : "";
        const clue = !saved.revealed && state.hints[`${key}::${n}`] && b && b.answers && b.answers[0] ? `<span class="clue">${esc(hintPattern(b.answers[0]))}</span>` : "";
        const rev = saved.revealed && !ok && b ? `<span class="reveal">(${esc((b.answers || [])[0] || "")})</span>` : "";
        return `<strong>(${n})</strong><input type="text" class="blank ${inCls(saved, ok)}" data-field="${n}" value="${esc(v)}" autocomplete="off" />${hint}${clue}${rev}`;
      });
      return `<div class="passage">${ex.title ? `<h4>${esc(ex.title)}</h4>` : ""}<div>${html}</div></div>`;
    },
    match(ex, saved) {
      const right = ex.right || [];
      const autoEx = autoExampleIdx(ex);
      const left = (ex.left || []).map((item, idx) => {
        const f = String(item.num);
        const exp = (ex.answers && ex.answers[f]) || "";
        if (idx === autoEx) {
          return `<div class="match-row is-example"><span><strong>${item.num}.</strong> ${esc(item.text)}</span><span style="display:flex;align-items:center;gap:6px"><span class="example-badge" style="margin:0">Example</span><span class="example-answer">${esc(exp)}</span></span></div>`;
        }
        const v = (saved.values && saved.values[f]) || "";
        const ok = v === exp;
        return `<div class="match-row ${rowCls(saved, ok)}"><span><strong>${item.num}.</strong> ${esc(item.text)}</span><span style="display:flex;align-items:center;gap:6px">
          <select class="select" data-match="${f}"><option value="">—</option>${right.map((r) => `<option value="${esc(r.key)}" ${v === r.key ? "selected" : ""}>${esc(r.key)}</option>`).join("")}</select>
          ${saved.revealed && !ok ? `<span class="reveal">${esc(exp)}</span>` : ""}</span></div>`;
      }).join("");
      return `<div class="match"><div>${left}</div><div class="match-right">${right.map((r) => `<div><span class="match-key">${esc(r.key)}</span>${esc(r.text)}</div>`).join("")}</div></div>`;
    },
    "passage-error"(ex, saved, key) {
      const showTick = isTickEx(ex);
      return `<div class="passage">${formatPassage(ex.passage)}</div><div class="qs">${(ex.items || []).map((item, idx) => {
        if (isItemExample(ex, item, idx))
          return exampleRow(item.num, `<span class="muted">${esc(item.wrong)}</span> → <span class="example-answer">${esc((item.answers && item.answers[0]) || "")}</span>`);
        const f = `${item.num}`;
        const v = (saved.values && saved.values[f]) || "";
        const ok = matches(v, item.answers || []);
        const clue = !saved.revealed && state.hints[`${key}::${f}`] && item.answers && item.answers[0] ? `<span class="clue">${esc(hintPattern(item.answers[0]))}</span>` : "";
        const rev = saved.revealed && !ok ? `<span class="reveal">→ ${esc((item.answers || [])[0] || "")}</span>` : "";
        return `<div class="q ${rowCls(saved, ok)}"><span class="q-num">${item.num}</span><div class="q-body"><span class="wrong-word">${esc(item.wrong)}</span>→<input type="text" class="blank ${inCls(saved, ok)}" data-field="${f}" value="${esc(v)}" placeholder="correct form" autocomplete="off" />${showTick ? tickBtn(f, v) : ""}${clue}${rev}</div></div>`;
      }).join("")}</div>`;
    },
  };

  function updateBank(card) {
    const chips = $$(".bank-chip", card);
    if (!chips.length) return;
    const entered = $$("input[data-field]", card).map((i) => normalize(i.value)).filter(Boolean);
    chips.forEach((c) => {
      const w = normalize(c.dataset.bank);
      const stem = w.length >= 4 ? w.slice(0, Math.max(3, w.length - 1)) : w;
      c.classList.toggle("used", entered.some((v) => {
        const t = v.split(/\s+/);
        return v === w || t.includes(w) || (stem.length >= 3 && t.some((x) => x.startsWith(stem)));
      }));
    });
  }

  function bindExercises(root, u) {
    const exBy = Object.fromEntries((u.exercises || []).map((e) => [e.letter, e]));
    const ensure = (k) => (state.progress.exercises[k] ||= { values: {}, checked: false, score: 0 });
    $$(".ex-card", root).forEach(updateBank);

    const rerenderCard = (card) => {
      const ex = exBy[card.dataset.letter];
      const tmp = document.createElement("div");
      tmp.innerHTML = exerciseCard(u, ex, card.dataset.page);
      const fresh = tmp.firstElementChild;
      card.replaceWith(fresh);
      updateBank(fresh);
      if (root._io) root._io.observe(fresh);
      return fresh;
    };
    const afterProgress = () => {
      const s = unitStats(u);
      const bar = $("#unitBar"), lab = $("#unitProg");
      if (bar) bar.style.width = `${pct(s.doneEx, s.totalEx)}%`;
      if (lab) lab.textContent = `${s.doneEx}/${s.totalEx} exercises checked`;
      $$("[data-jump]").forEach((j) => {
        const ex = exBy[j.dataset.jump];
        if (ex) j.className = `jump ${jumpClass(u, ex)}`;
      });
      renderSidebar();
    };

    const cwHighlight = (card, wordIdx) => {
      const words = CROSSWORDS[card.dataset.key];
      if (!words) return;
      $$(".cw-cell.cw-hl", card).forEach((el) => el.classList.remove("cw-hl"));
      $$(".q.cw-q-active", card).forEach((el) => el.classList.remove("cw-q-active"));
      if (wordIdx == null || !words[wordIdx]) return;
      const wd = words[wordIdx];
      card._cwWord = wordIdx;
      card._cwDir = wd.dir;
      for (let i = 0; i < wd.w.length; i++) {
        const r = wd.r + (wd.dir === "D" ? i : 0);
        const c = wd.c + (wd.dir === "A" ? i : 0);
        const cell = card.querySelector(`.cw-cell[data-r="${r}"][data-c="${c}"]`);
        if (cell) cell.classList.add("cw-hl");
      }
      const qRow = card.querySelector(`.q[data-q-field="${CSS.escape(wd.field)}"]`);
      if (qRow) qRow.classList.add("cw-q-active");
      const clueInp = card.querySelector(`input[data-field="${CSS.escape(wd.field)}"]`);
      if (clueInp) state.activeInput = clueInp;
    };
    const cwCellInput = (card, r, c) => card.querySelector(`.cw-cell[data-r="${r}"][data-c="${c}"] .cw-in`);
    const cwSyncFromGrid = (card, wordIndices) => {
      const key = card.dataset.key;
      const words = CROSSWORDS[key];
      if (!words) return;
      const s = ensure(key);
      wordIndices.forEach((wi) => {
        const wd = words[wi];
        let letters = "";
        let any = false;
        let all = true;
        for (let i = 0; i < wd.w.length; i++) {
          const r = wd.r + (wd.dir === "D" ? i : 0);
          const c = wd.c + (wd.dir === "A" ? i : 0);
          const ci = cwCellInput(card, r, c);
          const ch = ci ? cwStrip(ci.value).slice(0, 1) : "";
          if (ch) any = true;
          else all = false;
          letters += ch || " ";
        }
        const trimmed = letters.trimEnd();
        const isActive = wi === card._cwWord;
        const inp = card.querySelector(`input[data-field="${CSS.escape(wd.field)}"]`);
        if (isActive || all || (inp && inp.value.trim().length > 0) || !any) {
          const formatted = all || !trimmed.includes(" ") ? cwFormat(trimmed.replace(/\s+/g, ""), wd.breaks) : trimmed;
          s.values[wd.field] = formatted;
          if (inp) {
            inp.value = formatted;
            inp.classList.remove("ok", "bad");
          }
        }
      });
      s.checked = false;
      s.revealed = false;
      save();
    };
    const cwSyncFromClue = (card, field, value) => {
      const words = CROSSWORDS[card.dataset.key];
      if (!words) return;
      const wd = words.find((w) => w.field === field);
      if (!wd) return;
      const letters = cwStrip(value);
      for (let i = 0; i < wd.w.length; i++) {
        const r = wd.r + (wd.dir === "D" ? i : 0);
        const c = wd.c + (wd.dir === "A" ? i : 0);
        const cell = card.querySelector(`.cw-cell[data-r="${r}"][data-c="${c}"]`);
        if (!cell) continue;
        const ci = cell.querySelector(".cw-in");
        if (ci && !ci.readOnly) ci.value = (letters[i] || "").toUpperCase();
        cell.classList.remove("cw-ok", "cw-bad");
      }
    };

    root.addEventListener("focusin", (e) => {
      const card = e.target.closest(".ex-card");
      if (card && root._onCard) root._onCard(card);
      const inp = e.target.closest("input[data-field]");
      if (inp) {
        state.activeInput = inp;
        if (card && CROSSWORDS[card.dataset.key]) {
          const wi = CROSSWORDS[card.dataset.key].findIndex((w) => w.field === inp.dataset.field);
          if (wi >= 0) cwHighlight(card, wi);
        }
        return;
      }
      const cwIn = e.target.closest(".cw-in");
      if (cwIn && card) {
        const cell = cwIn.closest(".cw-cell");
        const wids = cell.dataset.words.split(",").map(Number);
        const words = CROSSWORDS[card.dataset.key] || [];
        let pick = wids[0];
        if (card._cwDir) {
          const match = wids.find((i) => words[i] && words[i].dir === card._cwDir);
          if (match != null) pick = match;
        }
        cwHighlight(card, pick);
        cwIn.select();
      }
    });
    root.addEventListener("mousedown", (e) => {
      const cwIn = e.target.closest(".cw-in");
      if (!cwIn || document.activeElement !== cwIn) return;
      const cell = cwIn.closest(".cw-cell");
      const card = cwIn.closest(".ex-card");
      const wids = cell.dataset.words.split(",").map(Number);
      if (wids.length > 1 && card) {
        const next = wids.find((i) => i !== card._cwWord);
        if (next != null) cwHighlight(card, next);
      }
    });
    root.addEventListener("input", (e) => {
      const cwIn = e.target.closest(".cw-in");
      if (cwIn) {
        const card = cwIn.closest(".ex-card");
        const cell = cwIn.closest(".cw-cell");
        const ch = cwStrip(cwIn.value).slice(-1);
        cwIn.value = ch.toUpperCase();
        cell.classList.remove("cw-ok", "cw-bad");
        const wids = cell.dataset.words.split(",").map(Number);
        cwSyncFromGrid(card, wids);
        if (ch && card._cwWord != null) {
          const wd = (CROSSWORDS[card.dataset.key] || [])[card._cwWord];
          if (wd) {
            const dr = wd.dir === "D" ? 1 : 0, dc = wd.dir === "A" ? 1 : 0;
            let nr = +cell.dataset.r + dr, nc = +cell.dataset.c + dc;
            let next = cwCellInput(card, nr, nc);
            while (next && next.readOnly) {
              nr += dr;
              nc += dc;
              next = cwCellInput(card, nr, nc);
            }
            if (next) {
              next.focus();
              next.select();
            }
          }
        }
        return;
      }
      const inp = e.target.closest("input[data-field]");
      if (!inp) return;
      const card = inp.closest(".ex-card");
      const s = ensure(card.dataset.key);
      s.values[inp.dataset.field] = inp.value;
      s.checked = false;
      s.revealed = false;
      inp.classList.remove("ok", "bad");
      if (CROSSWORDS[card.dataset.key]) cwSyncFromClue(card, inp.dataset.field, inp.value);
      save();
      updateBank(card);
    });
    root.addEventListener("change", (e) => {
      const sel = e.target.closest("select[data-match]");
      if (!sel) return;
      const s = ensure(sel.closest(".ex-card").dataset.key);
      s.values[sel.dataset.match] = sel.value;
      s.checked = false;
      save();
    });
    root.addEventListener("keydown", (e) => {
      const cwIn = e.target.closest(".cw-in");
      if (cwIn) {
        const card = cwIn.closest(".ex-card");
        const cell = cwIn.closest(".cw-cell");
        const r = +cell.dataset.r, c = +cell.dataset.c;
        const words = CROSSWORDS[card.dataset.key] || [];
        const wd = card._cwWord != null ? words[card._cwWord] : null;
        if (e.key === "Backspace") {
          e.preventDefault();
          const wids = cell.dataset.words.split(",").map(Number);
          if (cwIn.value && !cwIn.readOnly) {
            cwIn.value = "";
            cell.classList.remove("cw-ok", "cw-bad");
            cwSyncFromGrid(card, wids);
          } else if (wd) {
            const dr = wd.dir === "D" ? 1 : 0, dc = wd.dir === "A" ? 1 : 0;
            let pr = r - dr, pc = c - dc;
            let prev = cwCellInput(card, pr, pc);
            while (prev && prev.readOnly) {
              pr -= dr;
              pc -= dc;
              prev = cwCellInput(card, pr, pc);
            }
            if (prev) {
              prev.value = "";
              prev.closest(".cw-cell").classList.remove("cw-ok", "cw-bad");
              prev.focus();
              cwSyncFromGrid(card, prev.closest(".cw-cell").dataset.words.split(",").map(Number));
            }
          }
          return;
        }
        const arrows = { ArrowRight: [0, 1, "A"], ArrowLeft: [0, -1, "A"], ArrowDown: [1, 0, "D"], ArrowUp: [-1, 0, "D"] };
        if (arrows[e.key]) {
          e.preventDefault();
          const [dr, dc, dir] = arrows[e.key];
          card._cwDir = dir;
          const next = cwCellInput(card, r + dr, c + dc);
          if (next) next.focus();
          return;
        }
        if (e.key === "Enter" && words.length) {
          e.preventDefault();
          const nextWi = ((card._cwWord ?? -1) + 1) % words.length;
          const nw = words[nextWi];
          card._cwDir = nw.dir;
          const first = cwCellInput(card, nw.r, nw.c);
          if (first) first.focus();
          return;
        }
        return;
      }
      const inp = e.target.closest("input[data-field]");
      if (!inp || e.key !== "Enter") return;
      e.preventDefault();
      const card = inp.closest(".ex-card");
      const inputs = $$("input[data-field]", card);
      const i = inputs.indexOf(inp);
      if (i < inputs.length - 1) inputs[i + 1].focus();
      else card.querySelector('[data-act="check"]').click();
    });
    root.addEventListener("click", (e) => {
      const card = e.target.closest(".ex-card");
      if (!card) return;
      if (root._onCard) root._onCard(card);
      const key = card.dataset.key;
      const ex = exBy[card.dataset.letter];

      const tb = e.target.closest("[data-tick]");
      if (tb) {
        const inp = card.querySelector(`input[data-field="${CSS.escape(tb.dataset.tick)}"]`);
        if (inp) {
          const next = isTickVal(inp.value) ? "" : "✓";
          inp.value = next;
          tb.classList.toggle("active", Boolean(next));
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        }
        return;
      }
      const chip = e.target.closest("[data-bank]");
      if (chip) {
        let t = state.activeInput && card.contains(state.activeInput) ? state.activeInput : null;
        if (!t) t = $$("input[data-field]", card).find((i) => !i.value.trim()) || card.querySelector("input[data-field]");
        if (t) {
          t.value = chip.dataset.bank;
          t.dispatchEvent(new Event("input", { bubbles: true }));
          t.focus();
        }
        return;
      }
      const opt = e.target.closest("[data-choice]");
      if (opt) {
        const s = ensure(key);
        s.values[opt.dataset.choice] = opt.dataset.val;
        s.checked = false;
        s.revealed = false;
        save();
        $$(`[data-choice="${opt.dataset.choice}"]`, card).forEach((b) => {
          b.classList.remove("selected", "ok", "bad");
          b.classList.toggle("selected", b === opt);
        });
        return;
      }
      const visToggle = e.target.closest("[data-vis-toggle]");
      if (visToggle) {
        const box = visToggle.closest("[data-vis]");
        if (box) {
          const collapsed = box.classList.toggle("collapsed");
          visToggle.textContent = collapsed ? "Show" : "Hide";
        }
        return;
      }
      const visZoom = e.target.closest("[data-vis-zoom]");
      if (visZoom) {
        return openVisual(visZoom.dataset.visZoom, `${unitLabel(u)} · Exercise ${card.dataset.letter}`);
      }

      const act = e.target.closest("[data-act]");
      if (!act || !ex) return;
      const s = ensure(key);
      const a = act.dataset.act;
      if (a === "reset") {
        delete state.progress.exercises[key];
        Object.keys(state.hints).forEach((h) => h.startsWith(`${key}::`) && delete state.hints[h]);
        Object.keys(state.progress.mistakes || {}).forEach((mk) => {
          if (mk.startsWith(`${key}::`)) delete state.progress.mistakes[mk];
        });
        save();
        rerenderCard(card);
        afterProgress();
        toast(`Exercise ${ex.letter} reset`);
      } else if (a === "hint") {
        const inputs = $$("input[data-field]", card);
        const focused = state.activeInput && card.contains(state.activeInput) && !state.hints[`${key}::${state.activeInput.dataset.field}`]
          ? state.activeInput
          : null;
        const target = focused || inputs.find((i) => !i.value.trim() && !state.hints[`${key}::${i.dataset.field}`]) || inputs.find((i) => !state.hints[`${key}::${i.dataset.field}`]);
        if (target) {
          state.hints[`${key}::${target.dataset.field}`] = true;
          s.revealed = false;
          const fresh = rerenderCard(card);
          const f = fresh.querySelector(`input[data-field="${CSS.escape(target.dataset.field)}"]`);
          if (f) f.focus();
          toast("Letter-pattern hint revealed");
        } else toast("All hints for this exercise are shown");
      } else if (a === "reveal") {
        fillAnswers(ex, s);
        s.checked = true;
        s.revealed = true;
        s.score = exItemCount(ex);
        save();
        rerenderCard(card);
        afterProgress();
        toast(`Showing answers for exercise ${ex.letter}`);
      } else if (a === "check") {
        const score = grade(ex, s.values || {}, u);
        const total = exItemCount(ex);
        s.checked = true;
        s.revealed = false;
        s.score = score;
        bumpStreak();
        save();
        rerenderCard(card);
        afterProgress();
        const missed = total - score;
        toast(missed ? `Exercise ${ex.letter}: ${score}/${total} · ${missed} saved to Mistakes` : `Exercise ${ex.letter}: perfect ${score}/${total}!`);
      }
    });
  }

  function grade(ex, values, u) {
    let score = 0;
    const label = u.type === "review" ? unitLabel(u) : `Unit ${u.number}: ${u.title}`;
    const base = (item) => ({ unitId: u.id, unitLabel: `${label} · Ex ${ex.letter}`, instruction: ex.instruction });
    const mid = (item) => `${u.id}::${ex.letter}::${item.num}`;
    if (ex.type === "fill-blank") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        const ik = fbItemKey(ex, item, idx);
        const ans = item.answers || [];
        const ok = ans.length > 0 && ans.every((b, i) => matches(values[`${ik}_${i}`] || "", b));
        const itemMid = `${u.id}::${ex.letter}::${ik}`;
        if (ok) (score++, clearMistake(itemMid));
        else if (ans.length === 1)
          recordMistake(itemMid, { ...base(item), kind: "input", prompt: item.prompt, hint: item.hint || (ex.wordBank ? `Box: ${ex.wordBank.join(", ")}` : ""), answers: ans[0], lastWrong: values[`${ik}_0`] || "" });
      });
    } else if (ex.type === "choice") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        const ok = normalize(values[`${item.num}`] || "") === normalize(item.answer);
        if (ok) (score++, clearMistake(mid(item)));
        else recordMistake(mid(item), { ...base(item), kind: "choice", prompt: item.prompt, options: item.options, answer: item.answer, lastWrong: values[`${item.num}`] || "" });
      });
    } else if (ex.type === "rewrite") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        const v = values[`${item.num}`] || "";
        const ok = ex.openEnded ? v.trim().length > 0 : matches(v, item.answers || [], item);
        if (ok) (score++, clearMistake(mid(item)));
        else if (!ex.openEnded) {
          const prompt = item.prefix || item.suffix ? `${item.prompt} → ${item.prefix || ""} ___ ${item.suffix || ""}`.trim() : item.prompt;
          recordMistake(mid(item), { ...base(item), kind: "input", prompt, hint: item.keyword ? `Keyword: ${item.keyword}` : "", answers: item.answers || [], lastWrong: v });
        }
      });
    } else if (ex.type === "passage-fill") {
      const autoEx = autoExampleIdx(ex);
      (ex.blanks || []).forEach((b, idx) => idx !== autoEx && matches(values[String(b.num)] || "", b.answers || []) && score++);
    } else if (ex.type === "match") {
      const autoEx = autoExampleIdx(ex);
      (ex.left || []).forEach((item, idx) => idx !== autoEx && (values[String(item.num)] || "") === ((ex.answers && ex.answers[String(item.num)]) || "") && score++);
    } else if (ex.type === "passage-error") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        const ok = matches(values[`${item.num}`] || "", item.answers || []);
        if (ok) (score++, clearMistake(mid(item)));
        else recordMistake(mid(item), { ...base(item), kind: "input", prompt: `Fix: "${item.wrong}"`, hint: "", answers: item.answers || [], lastWrong: values[`${item.num}`] || "" });
      });
    }
    return score;
  }
  function countCorrect(ex, values) {
    let score = 0;
    if (ex.type === "fill-blank") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        const ik = fbItemKey(ex, item, idx);
        const ans = item.answers || [];
        if (ans.length > 0 && ans.every((b, i) => matches(values[`${ik}_${i}`] || "", b))) score++;
      });
    } else if (ex.type === "choice") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        if (normalize(values[`${item.num}`] || "") === normalize(item.answer)) score++;
      });
    } else if (ex.type === "rewrite") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        const v = values[`${item.num}`] || "";
        if (ex.openEnded ? v.trim().length > 0 : matches(v, item.answers || [], item)) score++;
      });
    } else if (ex.type === "passage-fill") {
      const autoEx = autoExampleIdx(ex);
      (ex.blanks || []).forEach((b, idx) => idx !== autoEx && matches(values[String(b.num)] || "", b.answers || []) && score++);
    } else if (ex.type === "match") {
      const autoEx = autoExampleIdx(ex);
      (ex.left || []).forEach((item, idx) => idx !== autoEx && (values[String(item.num)] || "") === ((ex.answers && ex.answers[String(item.num)]) || "") && score++);
    } else if (ex.type === "passage-error") {
      (ex.items || []).forEach((item, idx) => {
        if (isItemExample(ex, item, idx)) return;
        if (matches(values[`${item.num}`] || "", item.answers || [])) score++;
      });
    }
    return score;
  }

  function applyFixToModule(mistakeId, answerVal) {
    const parts = String(mistakeId || "").split("::");
    if (parts.length !== 3) return;
    const [unitId, letter, itemKey] = parts;
    const u = BY_ID[unitId];
    const ex = u && (u.exercises || []).find((e) => e.letter === letter);
    if (!ex) return;
    const key = exKey(unitId, letter);
    const s = state.progress.exercises[key];
    if (!s) return;
    s.values ||= {};
    if (ex.type === "fill-blank") s.values[`${itemKey}_0`] = answerVal;
    else s.values[itemKey] = answerVal;
    if (s.checked) s.score = countCorrect(ex, s.values);
  }

  function fillAnswers(ex, s) {
    s.values = {};
    if (ex.type === "fill-blank") (ex.items || []).forEach((it, idx) => { const ik = fbItemKey(ex, it, idx); (it.answers || []).forEach((b, i) => (s.values[`${ik}_${i}`] = b[0] || "")); });
    else if (ex.type === "choice") (ex.items || []).forEach((it) => (s.values[`${it.num}`] = it.answer || ""));
    else if (ex.type === "rewrite" || ex.type === "passage-error") (ex.items || []).forEach((it) => (s.values[`${it.num}`] = (it.answers || [])[0] || ""));
    else if (ex.type === "passage-fill") (ex.blanks || []).forEach((b) => (s.values[String(b.num)] = (b.answers || [])[0] || ""));
    else if (ex.type === "match") Object.entries(ex.answers || {}).forEach(([k, v]) => (s.values[k] = v));
  }

  /* ---------------------------------------------------------------------- */
  /* Vocabulary bank                                                        */
  /* ---------------------------------------------------------------------- */
  function renderVocabBank() {
    const vu = UNITS.filter((u) => u.type === "vocabulary");
    if (state.fc.key !== "ALL") resetFlashcards("ALL", vu);
    $("#main").innerHTML = `
      <section class="page-head page-head-row">
        <div>
          <div class="eyebrow">Vocabulary${vi("ui", "Vocabulary", "vi-inline")}</div>
          <h1>All words &amp; flashcards${vi("ui", "All words & flashcards")}</h1>
          <p class="lead">Review every topic word, phrasal verb, prepositional phrase and word-formation root from ${vu.length} vocabulary units.</p>
        </div>
        <a class="btn btn-secondary" href="#/">${ic("arrowL", 16)} Back</a>
      </section>
      <div id="vbFc"></div>
      <div class="section-head"><div><h2>By unit</h2><p>Open a unit's full reference list</p></div></div>
      <div class="vb-grid">${vu.map((u) => {
        const v = u.vocabulary || {};
        return `<a class="card vb-card" href="#/unit/${u.id}/lesson">
          <span class="code code-vocabulary" style="align-self:flex-start">${unitCode(u)}</span>
          <h3>${esc(u.title)}</h3>
          <span class="muted">${(v.topicVocabulary || []).length} words · ${(v.phrasalVerbs || []).length} phrasal verbs · ${(v.prepositionalPhrases || []).length} phrases</span>
        </a>`;
      }).join("")}</div>`;
    renderFlashcards($("#vbFc"));
  }

  /* ---------------------------------------------------------------------- */
  /* Mistakes                                                               */
  /* ---------------------------------------------------------------------- */
  function renderMistakes() {
    const main = $("#main");
    const ui = state.mistakesUi;
    const allList = Object.values(state.progress.mistakes || {}).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (!allList.length) {
      ui.unitFilter = "all";
      ui.index = 0;
      main.innerHTML = `
        <section class="page-head page-head-row">
          <div><div class="eyebrow">Mistakes</div><h1>Nothing to review</h1></div>
          <a class="btn btn-secondary" href="#/">${ic("arrowL", 16)} Back</a>
        </section>
        <div class="card empty">
          <div class="empty-icon">${ic("check", 26)}</div>
          <h3>Your review queue is clear</h3>
          <p>Questions you miss in any exercise or Quiz Lab session are saved here automatically, so you can come back and fix them.</p>
          <div class="row"><a class="btn btn-primary" href="#/">Browse units</a><a class="btn btn-secondary" href="#/quiz">Open Quiz Lab</a></div>
        </div>`;
      return;
    }

    const unitOrder = new Map(UNITS.map((u, i) => [u.id, i]));
    const groupMap = new Map();
    allList.forEach((m) => {
      const gid = m.unitId || "other";
      if (!groupMap.has(gid)) {
        const u = BY_ID[gid];
        groupMap.set(gid, {
          id: gid,
          label: u ? unitLabel(u) : (m.unitLabel || "Other").split("·")[0].trim(),
          title: u ? u.title : "",
          order: unitOrder.has(gid) ? unitOrder.get(gid) : 9999,
          items: [],
        });
      }
      groupMap.get(gid).items.push(m);
    });
    const groups = Array.from(groupMap.values()).sort((a, b) => a.order - b.order);

    if (ui.unitFilter !== "all" && !groupMap.has(ui.unitFilter)) {
      ui.unitFilter = "all";
      ui.index = 0;
    }
    const list = ui.unitFilter === "all" ? allList : groupMap.get(ui.unitFilter).items;
    if (ui.index >= list.length) ui.index = Math.max(0, list.length - 1);
    if (ui.index < 0) ui.index = 0;

    const mistakeCardHtml = (m, focus = false) => {
      const exp = m.kind === "choice" ? m.answer : (m.answers && m.answers[0]) || "";
      const controls = m.kind === "choice"
        ? `<div class="opts" style="margin-top:12px">${(m.options || []).map((o) => `<button class="opt" data-mopt="${esc(o)}">${esc(o)}</button>`).join("")}</div>`
        : `<div class="mistake-row">
            <input class="field" data-minput placeholder="Try again…" autocomplete="off" />
            <button class="btn btn-primary btn-sm" data-mcheck>Check</button>
          </div>
          <div class="mistake-sub-actions">
            <button type="button" class="btn-link" data-mhint="${esc(hintPattern(exp))}">${ic("bulb", 14)} Hint</button>
            <button type="button" class="btn-link" data-mreveal="${esc(exp)}">${ic("eye", 14)} Answer</button>
          </div>`;
      if (focus) {
        return `<article class="card mistake mistake-focus" data-mid="${esc(m.id)}">
          <div class="mistake-meta">
            <span><strong>${esc(m.unitLabel || "")}</strong>${m.instruction ? ` · ${esc(m.instruction)}` : ""}</span>
            <span class="mistake-actions">
              ${m.unitId ? `<a class="btn btn-secondary btn-sm" href="#/unit/${esc(m.unitId)}/exercises">${ic("arrowR", 14)} Go to unit</a>` : ""}
              <button class="icon-btn sm" data-dismiss title="Dismiss mistake" aria-label="Dismiss mistake">${ic("x", 16)}</button>
            </span>
          </div>
          <div class="mistake-prompt">${blanks(md(m.prompt))}${m.hint ? `<span class="tag-hint">${esc(m.hint)}</span>` : ""}</div>
          ${m.lastWrong ? `<div class="mistake-last">Last answer: ${esc(m.lastWrong)}</div>` : ""}
          ${controls}
          <div class="feedback" data-mfb></div>
        </article>`;
      }
      return `<article class="mistake mistake-item" data-mid="${esc(m.id)}">
        <div class="mistake-prompt-row">
          <div class="mistake-prompt">${blanks(md(m.prompt))}${m.hint ? `<span class="tag-hint">${esc(m.hint)}</span>` : ""}</div>
          <button class="icon-btn sm mistake-dismiss" data-dismiss title="Dismiss mistake" aria-label="Dismiss mistake">${ic("x", 16)}</button>
        </div>
        ${m.lastWrong ? `<div class="mistake-last">Last answer: ${esc(m.lastWrong)}</div>` : ""}
        ${controls}
        <div class="feedback" data-mfb></div>
      </article>`;
    };

    const drillLabel = ui.unitFilter === "all" ? "Practise all" : `Practise ${list.length}`;
    let bodyHtml = "";
    if (ui.mode === "focus") {
      const m = list[ui.index];
      const progressPct = Math.round(((ui.index + 1) / list.length) * 100);
      bodyHtml = `
        <div class="m-focus-wrap">
          <div class="m-focus-head">
            <span><strong>${ui.index + 1}</strong> of ${list.length}</span>
            <span class="muted">${esc(m.unitLabel || "")}</span>
          </div>
          <div class="bar"><i style="width:${progressPct}%"></i></div>
          ${mistakeCardHtml(m, true)}
          <div class="m-focus-nav">
            <button class="btn btn-secondary" id="mPrev" ${ui.index === 0 ? "disabled" : ""}>${ic("arrowL", 16)} Previous</button>
            <button class="btn btn-secondary" id="mNext" ${ui.index >= list.length - 1 ? "disabled" : ""}>Skip ${ic("arrowR", 16)}</button>
          </div>
        </div>`;
    } else {
      const visibleGroups = ui.unitFilter === "all" ? groups : groups.filter((g) => g.id === ui.unitFilter);
      const singleGroup = visibleGroups.length === 1;
      bodyHtml = `<div class="m-groups">${visibleGroups.map((g) => {
        const open = singleGroup || ui.openUnits.has(g.id);
        let groupBody = "";
        if (open) {
          const exGroups = new Map();
          g.items.forEach((m) => {
            const exPart = (m.unitLabel || "").split("·").slice(1).join("·").trim() || "Exercise";
            const exKey = `${exPart}||${m.instruction || ""}`;
            if (!exGroups.has(exKey)) exGroups.set(exKey, { label: exPart, instruction: m.instruction || "", items: [] });
            exGroups.get(exKey).items.push(m);
          });
          groupBody = `<div class="m-group-body">${Array.from(exGroups.values()).map((eg) => `
            <div class="m-ex-head"><strong>${esc(eg.label)}</strong>${eg.instruction ? ` · ${esc(eg.instruction)}${vi("instructions", eg.instruction)}` : ""}</div>
            ${eg.items.map((m) => mistakeCardHtml(m, false)).join("")}
          `).join("")}</div>`;
        }
        return `<section class="card m-group ${open ? "open" : ""}" data-mg="${esc(g.id)}">
          <div class="m-group-head">
            <button class="m-group-toggle" data-mtoggle="${esc(g.id)}" aria-expanded="${open}">
              <span class="m-group-chev">${ic("chevR", 15)}</span>
              <span class="m-group-name"><strong>${esc(g.label)}</strong>${g.title && g.title !== g.label ? `<span class="m-group-sub"> · ${esc(g.title)}</span>` : ""}</span>
              <span class="m-group-count">${g.items.length}</span>
            </button>
            <div class="m-group-actions">
              ${g.id !== "other" ? `<a class="btn btn-secondary btn-sm" href="#/unit/${esc(g.id)}/exercises">${ic("arrowR", 14)} Go to unit</a>` : ""}
            </div>
          </div>
          ${groupBody}
        </section>`;
      }).join("")}</div>`;
    }

    let mBody = $("#mBody", main);
    const hasShell = mBody && $("#mSeg", main) && $("#mUnitFilter", main);

    const bindMistakeBody = () => {
      if (ui.mode === "focus") {
        const prevBtn = $("#mPrev", mBody);
        const nextBtn = $("#mNext", mBody);
        if (prevBtn) prevBtn.addEventListener("click", () => { if (ui.index > 0) { ui.index--; renderMistakes(); } });
        if (nextBtn) nextBtn.addEventListener("click", () => { if (ui.index < list.length - 1) { ui.index++; renderMistakes(); } });
      } else {
        $$("[data-mtoggle]", mBody).forEach((b) =>
          b.addEventListener("click", () => {
            const gid = b.dataset.mtoggle;
            if (ui.openUnits.has(gid)) ui.openUnits.delete(gid);
            else ui.openUnits.add(gid);
            renderMistakes();
          })
        );
        $$("[data-mdrill-unit]", mBody).forEach((b) =>
          b.addEventListener("click", () => {
            const g = groupMap.get(b.dataset.mdrillUnit);
            if (g && g.items.length) startDrill(g.items);
          })
        );
      }
      $$(".mistake", mBody).forEach((card) => {
        const id = card.dataset.mid;
        const m = state.progress.mistakes[id];
        if (!m) return;
        const fb = $("[data-mfb]", card);
        const fixed = (val) => {
          applyFixToModule(id, val);
          clearMistake(id);
          save();
          renderSidebar();
          toast("Fixed — updated in unit & removed from Mistakes ✓");
          renderMistakes();
        };
        $("[data-dismiss]", card).addEventListener("click", () => {
          clearMistake(id);
          save();
          renderMistakes();
        });
        $$("[data-mopt]", card).forEach((b) =>
          b.addEventListener("click", () => {
            if (normalize(b.dataset.mopt) === normalize(m.answer)) return fixed(b.dataset.mopt);
            b.classList.add("bad");
            fb.className = "feedback err";
            fb.textContent = "Not quite — try another option.";
          })
        );
        const inp = $("[data-minput]", card);
        if (inp) {
          const hBtn = $("[data-mhint]", card);
          const rBtn = $("[data-mreveal]", card);
          const check = () => {
            if (matches(inp.value, m.answers || [])) return fixed(inp.value.trim());
            inp.classList.add("bad");
            hBtn.classList.remove("active");
            rBtn.classList.remove("active");
            fb.className = "feedback err";
            fb.textContent = "Not quite — try again or use a hint.";
          };
          $("[data-mcheck]", card).addEventListener("click", check);
          inp.addEventListener("keydown", (e) => e.key === "Enter" && check());
          inp.addEventListener("input", () => inp.classList.remove("bad"));
          hBtn.addEventListener("click", () => {
            const on = hBtn.classList.contains("active");
            hBtn.classList.toggle("active", !on);
            rBtn.classList.remove("active");
            if (on) {
              fb.className = "feedback";
              fb.textContent = "";
            } else {
              fb.className = "feedback hint";
              fb.textContent = `Hint: ${hBtn.dataset.mhint}`;
            }
          });
          rBtn.addEventListener("click", () => {
            const on = rBtn.classList.contains("active");
            rBtn.classList.toggle("active", !on);
            hBtn.classList.remove("active");
            if (on) {
              fb.className = "feedback";
              fb.textContent = "";
            } else {
              fb.className = "feedback ok";
              fb.textContent = `Answer: ${rBtn.dataset.mreveal}`;
            }
          });
        }
      });
    };

    const startDrill = (items) => {
      Object.assign(state.quiz, { questions: items.map((m) => ({ ...m })), index: 0, answers: {}, finished: false, active: true, graded: null });
      go("/quiz");
    };

    if (hasShell) {
      const seg = $("#mSeg", main);
      if (seg.dataset.mode !== ui.mode) {
        seg.dataset.mode = ui.mode;
        $$("[data-mmode]", seg).forEach((b) => b.classList.toggle("active", b.dataset.mmode === ui.mode));
        syncSegThumbs(seg.parentElement);
        mBody.classList.remove("m-body-anim");
        void mBody.offsetWidth;
        mBody.classList.add("m-body-anim");
      }
      const h1 = $("section.page-head h1", main);
      if (h1) h1.textContent = `${allList.length} to review`;
      const drillBtn = $("#mDrill", main);
      if (drillBtn) drillBtn.innerHTML = `${ic("zap", 16)} ${esc(drillLabel)}`;
      const sel = $("#mUnitFilter", main);
      if (sel) {
        sel.innerHTML = `<option value="all"${ui.unitFilter === "all" ? " selected" : ""}>All units (${allList.length})</option>
          ${groups.map((g) => `<option value="${esc(g.id)}"${ui.unitFilter === g.id ? " selected" : ""}>${esc(g.label)} (${g.items.length})</option>`).join("")}`;
      }
      mBody.innerHTML = bodyHtml;
      bindMistakeBody();
      return;
    }

    main.innerHTML = `
      <section class="page-head page-head-row">
        <div>
          <div class="eyebrow">Mistakes</div>
          <h1>${allList.length} to review</h1>
          <p class="lead">Fix one at a time, browse by unit, or drill them as a quiz.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button class="btn btn-primary" id="mDrill">${ic("zap", 16)} ${esc(drillLabel)}</button>
          <button class="btn btn-ghost" id="mClear">${ic("trash", 16)} Clear all</button>
          <a class="btn btn-secondary" href="#/">${ic("arrowL", 16)} Back</a>
        </div>
      </section>
      <div class="m-toolbar">
        <div class="segmented" id="mSeg" data-mode="${ui.mode}" role="tablist" aria-label="Mistakes view mode">
          <button class="${ui.mode === "unit" ? "active" : ""}" data-mmode="unit">${ic("layers", 14)} By unit</button>
          <button class="${ui.mode === "focus" ? "active" : ""}" data-mmode="focus">${ic("square", 14)} Focus</button>
        </div>
        <div class="m-filter-wrap">
          <select class="select" id="mUnitFilter" aria-label="Filter by unit">
            <option value="all"${ui.unitFilter === "all" ? " selected" : ""}>All units (${allList.length})</option>
            ${groups.map((g) => `<option value="${esc(g.id)}"${ui.unitFilter === g.id ? " selected" : ""}>${esc(g.label)} (${g.items.length})</option>`).join("")}
          </select>
        </div>
      </div>
      <div id="mBody">${bodyHtml}</div>`;

    mBody = $("#mBody", main);
    $("#mDrill").addEventListener("click", () => {
      const curList = ui.unitFilter === "all" ? Object.values(state.progress.mistakes || {}).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)) : (Object.values(state.progress.mistakes || {}).filter((m) => (m.unitId || "other") === ui.unitFilter));
      startDrill(curList);
    });
    $("#mClear").addEventListener("click", () => {
      if (!confirm("Clear every item from your Mistakes list?")) return;
      state.progress.mistakes = {};
      ui.openUnits.clear();
      ui.index = 0;
      ui.unitFilter = "all";
      save();
      renderMistakes();
      toast("Mistakes cleared");
    });

    $$("[data-mmode]", main).forEach((b) =>
      b.addEventListener("click", () => {
        if (ui.mode === b.dataset.mmode) return;
        ui.mode = b.dataset.mmode;
        renderMistakes();
      })
    );
    $("#mUnitFilter").addEventListener("change", (e) => {
      ui.unitFilter = e.target.value;
      ui.index = 0;
      renderMistakes();
    });

    syncSegThumbs(main);
    bindMistakeBody();
  }

  /* ---------------------------------------------------------------------- */
  /* Quiz Lab                                                               */
  /* ---------------------------------------------------------------------- */
  function drillMatch(u, ex, d) {
    if (d === "all") return true;
    const sec = (ex.section || "").toLowerCase();
    const ins = (ex.instruction || "").toLowerCase();
    if (d === "phrasal") return sec.includes("phrasal") || ins.includes("phrasal");
    if (d === "word-formation") return sec.includes("word formation") || ins.includes("capitals");
    const isPrepUnit = (u.title || "").toLowerCase().includes("preposition");
    if (d === "patterns-preps") return sec.includes("pattern") || sec.includes("prepositional") || isPrepUnit;
    if (d === "transformations") return ex.type === "rewrite" && (ins.includes("similar meaning") || ins.includes("between two and five"));
    if (d === "grammar-tenses") return u.type === "grammar" && !isPrepUnit;
    return true;
  }
  function quizPool(ids, d) {
    const pool = [];
    UNITS.filter((u) => ids.includes(u.id)).forEach((u) => {
      (u.exercises || []).forEach((ex) => {
        if (ex.imageRef || ex.openEnded || !drillMatch(u, ex, d)) return;
        const base = { unitId: u.id, unitLabel: `${unitLabel(u)} · Ex ${ex.letter}`, instruction: ex.instruction };
        if (ex.type === "choice")
          (ex.items || []).forEach((it) => !it.example && pool.push({ ...base, id: `${u.id}::${ex.letter}::${it.num}`, kind: "choice", prompt: it.prompt, options: it.options, answer: it.answer }));
        else if (ex.type === "fill-blank")
          (ex.items || []).forEach((it) => !it.example && (it.answers || []).length === 1 && pool.push({ ...base, id: `${u.id}::${ex.letter}::${it.num}`, kind: "input", prompt: it.prompt, hint: it.hint || (ex.wordBank ? `Box: ${ex.wordBank.join(", ")}` : ""), answers: it.answers[0] }));
        else if (ex.type === "rewrite" && (ex.instruction || "").toLowerCase().includes("similar meaning"))
          (ex.items || []).forEach((it) => !it.example && pool.push({ ...base, id: `${u.id}::${ex.letter}::${it.num}`, kind: "input", prompt: it.prefix || it.suffix ? `${it.prompt}\n→ ${it.prefix || ""} ___ ${it.suffix || ""}`.trim() : it.prompt, hint: it.keyword ? `Keyword: ${it.keyword}` : "", answers: it.answers || [] }));
      });
    });
    return pool;
  }

  function renderQuiz() {
    const main = $("#main");
    const q = state.quiz;

    if (!q.active) {
      const available = quizPool(q.selected, q.drill).length;
      main.innerHTML = `
        <section class="page-head page-head-row">
          <div>
            <div class="eyebrow">Quiz Lab${vi("ui", "Quiz Lab", "vi-inline")}</div><h1>Build a practice session${vi("ui", "Build a practice session")}</h1>
            <p class="lead">Target one exam skill or mix everything. Missed questions go straight to your Mistakes list.</p>
          </div>
          <a class="btn btn-secondary" href="#/">${ic("arrowL", 16)} Back</a>
        </section>
        <div class="card quiz-setup">
          <div><div class="step-head"><span class="step-num">1</span><h3>Focus${vi("ui", "Focus", "vi-inline")}</h3></div>
            <div class="drills">${DRILLS.map((d) => `<button class="drill ${q.drill === d.id ? "active" : ""}" data-drill="${d.id}"><strong>${esc(d.label)}${vi("ui", d.label, "vi-inline")}</strong><span>${esc(d.desc)}${vi("ui", d.desc)}</span></button>`).join("")}</div></div>
          <div><div class="step-head"><span class="step-num">2</span><h3>Units${vi("ui", "Units", "vi-inline")} <span class="muted" style="font-weight:500">· ${q.selected.length} selected</span></h3>
              <button class="btn btn-ghost btn-sm" id="qAll">Select all</button><button class="btn btn-ghost btn-sm" id="qNone">Clear</button></div>
            <div class="quiz-mods">${MODULES.map((m) => {
              const us = m.ids.map((id) => BY_ID[id]).filter(Boolean);
              if (!us.length) return "";
              return `<div class="quiz-mod"><span class="quiz-mod-label">${esc(typeof m.num === "number" ? `Module ${m.num}` : m.num)}</span><div class="chips">${us.map((u) => `<button class="chip ${q.selected.includes(u.id) ? "active" : ""}" data-qu="${u.id}" title="${esc(u.title)}">${unitCode(u)} <span class="n">${esc(u.title.length > 26 ? u.title.slice(0, 24) + "…" : u.title)}</span></button>`).join("")}</div></div>`;
            }).join("")}</div></div>
          <div class="quiz-start">
            <div class="step-head" style="margin:0"><span class="step-num">3</span><h3>Number of Questions${vi("ui", "Number of Questions", "vi-inline")}</h3></div>
            <div class="segmented" id="qCountSeg">
              ${[10, 15, 20, 30, 50, 100].map((n) => `<button data-qc="${n}" class="${q.count === n ? "active" : ""}">${n}</button>`).join("")}
            </div>
            <span class="spacer"></span>
            <span class="muted">${available} matching questions</span>
            <button class="btn btn-primary btn-lg" id="qStart" ${available ? "" : "disabled"}>Start ${Math.min(q.count, available)} questions ${ic("arrowR", 16)}</button>
          </div>
        </div>`;
      syncSegThumbs(main);
      $$("[data-drill]", main).forEach((b) => b.addEventListener("click", () => ((q.drill = b.dataset.drill), renderQuiz())));
      $$("[data-qu]", main).forEach((b) =>
        b.addEventListener("click", () => {
          const id = b.dataset.qu;
          q.selected = q.selected.includes(id) ? q.selected.filter((x) => x !== id) : [...q.selected, id];
          renderQuiz();
        })
      );
      $$("[data-qc]", main).forEach((b) =>
        b.addEventListener("click", () => {
          q.count = +b.dataset.qc;
          const seg = $("#qCountSeg", main);
          $$("[data-qc]", seg).forEach((x) => x.classList.toggle("active", x === b));
          syncSegThumbs(seg.parentElement);
          const btn = $("#qStart", main);
          if (btn) btn.innerHTML = `Start ${Math.min(q.count, available)} questions ${ic("arrowR", 16)}`;
        })
      );
      $("#qAll").addEventListener("click", () => ((q.selected = UNITS.map((u) => u.id)), renderQuiz()));
      $("#qNone").addEventListener("click", () => ((q.selected = []), renderQuiz()));
      $("#qStart").addEventListener("click", () => {
        const pool = shuffle(quizPool(q.selected, q.drill));
        if (!pool.length) return toast("No questions match — try selecting more units.");
        Object.assign(q, { questions: pool.slice(0, q.count), index: 0, answers: {}, finished: false, active: true, graded: null });
        renderQuiz();
      });
      return;
    }

    if (q.finished) {
      if (!q.graded) {
        let score = 0, saved = 0;
        const rows = q.questions.map((it, i) => {
          const ua = q.answers[i] || "";
          const ok = it.kind === "choice" ? normalize(ua) === normalize(it.answer) : matches(ua, it.answers);
          if (ok) (score++, it.id && (applyFixToModule(it.id, ua.trim()), clearMistake(it.id)));
          else if (it.id) (saved++, recordMistake(it.id, { ...it, lastWrong: ua }));
          return { it, ua, ok };
        });
        save();
        q.graded = { score, saved, rows };
      }
      const { score, saved, rows } = q.graded;
      const p = pct(score, q.questions.length);
      main.innerHTML = `
        <div class="quiz-live">
          <section class="card result-hero">
            <div class="result-ring" style="--p:${p}"><div>${p}%</div></div>
            <div style="flex:1;min-width:220px">
              <div class="eyebrow">Session complete</div>
              <h1>${score} of ${q.questions.length} correct</h1>
              <p>${saved ? `${saved} missed question${saved > 1 ? "s" : ""} added to Mistakes.` : "Clean sweep — no mistakes!"}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn btn-primary" id="qNew">${ic("rotate", 16)} New quiz</button>
                ${saved ? `<a class="btn btn-secondary" href="#/mistakes">${ic("target", 16)} Review mistakes</a>` : ""}
                <a class="btn btn-ghost" href="#/">Back to dashboard</a>
              </div>
            </div>
          </section>
          <div class="card result-list qs">${rows.map(({ it, ua, ok }, i) => `
            <div class="q ${ok ? "is-ok" : "is-bad"}"><span class="q-num">${i + 1}</span><div class="q-body">
              <div class="small-muted">${esc(it.unitLabel)}</div>
              <div style="white-space:pre-line">${blanks(md(it.prompt))}</div>
              <div class="small-muted" style="margin-top:4px">Your answer: <strong style="color:var(--text)">${esc(ua || "(blank)")}</strong>${ok ? "" : `<span class="reveal">→ ${esc(it.kind === "choice" ? it.answer : it.answers[0])}</span>`}</div>
            </div></div>`).join("")}</div>
        </div>`;
      $("#qNew").addEventListener("click", () => ((q.active = false), renderQuiz()));
      return;
    }

    const it = q.questions[q.index];
    const cur = q.answers[q.index] || "";
    const last = q.index === q.questions.length - 1;
    main.innerHTML = `
      <div class="quiz-live">
        <div class="quiz-live-head">
          <span><strong>Question ${q.index + 1}</strong> <span class="muted">of ${q.questions.length} · ${esc(it.unitLabel)}</span></span>
          <button class="btn btn-ghost btn-sm" id="qQuit">${ic("x", 15)} Exit</button>
        </div>
        <div class="bar"><i style="width:${pct(q.index + 1, q.questions.length)}%"></i></div>
        <div class="card quiz-card">
          <div class="quiz-instr">${esc(it.instruction)}</div>
          <div class="quiz-prompt">${blanks(md(it.prompt))}</div>
          ${it.hint ? `<div style="margin:-6px 0 16px"><span class="tag-hint" style="margin:0">${esc(it.hint)}</span></div>` : ""}
          ${it.kind === "choice"
            ? `<div class="quiz-opts">${(it.options || []).map((o, i) => `<button class="opt ${cur === o ? "selected" : ""}" data-qopt="${esc(o)}"><span class="k">${i + 1}</span>${esc(o)}</button>`).join("")}</div>`
            : `<input id="qInput" class="field" value="${esc(cur)}" placeholder="Type your answer and press Enter…" autocomplete="off" />`}
          <div class="quiz-nav">
            <button class="btn btn-secondary" id="qPrev" ${q.index === 0 ? "disabled" : ""}>${ic("arrowL", 16)} Previous</button>
            <button class="btn btn-primary" id="qNext">${last ? "Finish & grade" : "Next"} ${ic(last ? "check" : "arrowR", 16)}</button>
          </div>
          ${it.kind === "choice" ? `<div class="kbd-hints" style="margin-top:16px"><span><kbd>1</kbd>–<kbd>4</kbd> choose</span><span><kbd>Enter</kbd> next</span></div>` : ""}
        </div>
      </div>`;
    $("#qQuit").addEventListener("click", () => ((q.active = false), renderQuiz()));
    $("#qPrev").addEventListener("click", () => q.index > 0 && (q.index--, renderQuiz()));
    $("#qNext").addEventListener("click", () => {
      if (last) q.finished = true;
      else q.index++;
      renderQuiz();
    });
    $$("[data-qopt]", main).forEach((b) =>
      b.addEventListener("click", () => {
        q.answers[q.index] = b.dataset.qopt;
        $$("[data-qopt]", main).forEach((x) => x.classList.toggle("selected", x === b));
      })
    );
    const inp = $("#qInput");
    if (inp) {
      inp.focus();
      inp.addEventListener("input", () => (q.answers[q.index] = inp.value));
      inp.addEventListener("keydown", (e) => e.key === "Enter" && $("#qNext").click());
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Command palette (global search)                                        */
  /* ---------------------------------------------------------------------- */
  let paletteItems = [];
  let paletteSel = 0;
  function openPalette(prefill = "") {
    $("#palette").hidden = false;
    const inp = $("#paletteInput");
    inp.value = prefill;
    runPalette(prefill);
    setTimeout(() => inp.focus(), 20);
  }
  const closePalette = () => ($("#palette").hidden = true);
  const hl = (text, q) => {
    const s = esc(text);
    if (!q) return s;
    const i = s.toLowerCase().indexOf(esc(q).toLowerCase());
    return i < 0 ? s : `${s.slice(0, i)}<mark>${s.slice(i, i + esc(q).length)}</mark>${s.slice(i + esc(q).length)}`;
  };
  function runPalette(query) {
    const q = query.trim().toLowerCase();
    const items = [];
    if (!q) {
      const last = BY_ID[state.prefs.lastUnit];
      if (last) items.push({ group: "Jump back in", icon: "clock", title: `${unitLabel(last)} · ${last.title}`, detail: "Last opened", run: () => go(`/unit/${last.id}`) });
      items.push(
        { group: "Go to", icon: "layers", title: "Dashboard", detail: "All modules and units", run: () => go("/") },
        { group: "Go to", icon: "zap", title: "Quiz Lab", detail: "Build a practice session", run: () => go("/quiz") },
        { group: "Go to", icon: "book", title: "Vocabulary & flashcards", detail: "All vocabulary units", run: () => go("/vocab") },
        { group: "Go to", icon: "target", title: "Mistakes", detail: `${mistakeCount()} to review`, run: () => go("/mistakes") },
        { group: "Go to", icon: "table", title: "Irregular verbs", detail: "Reference table, p.182", run: () => openVerbs() },
        { group: "Actions", icon: "moon", title: "Toggle dark mode", detail: "Switch light / dark", run: () => toggleTheme() },
        { group: "Actions", icon: "settings", title: "Settings & progress", detail: "Font, text size, export / import", run: () => openSettings() }
      );
    } else {
      UNITS.forEach((u) => {
        if (u.title.toLowerCase().includes(q) || unitLabel(u).toLowerCase().includes(q))
          items.push({ group: "Units", icon: u.type === "grammar" ? "grammar" : u.type === "vocabulary" ? "book" : "pen", title: u.title, detail: `${unitLabel(u)} · p. ${u.bookPages}`, run: () => go(`/unit/${u.id}`) });
        (u.lessons || []).forEach((l) => {
          if (l.heading.toLowerCase().includes(q) || (l.wordList || []).some((w) => w.toLowerCase().includes(q)))
            items.push({ group: "Grammar", icon: "grammar", title: l.heading, detail: `Unit ${u.number} · ${u.title}`, run: () => go(`/unit/${u.id}/lesson`) });
        });
        const v = u.vocabulary;
        if (!v) return;
        (v.topicVocabulary || []).forEach((w) => {
          if (w.word.toLowerCase().includes(q) || (w.definition || "").toLowerCase().includes(q))
            items.push({ group: "Vocabulary", icon: "book", title: `${w.word}${w.pos ? ` (${w.pos})` : ""}`, detail: `${w.definition || ""} — Unit ${u.number}`, run: () => go(`/unit/${u.id}/lesson`) });
        });
        (v.phrasalVerbs || []).forEach((p) => {
          if (p.verb.toLowerCase().includes(q) || (p.meaning || "").toLowerCase().includes(q))
            items.push({ group: "Phrasal verbs", icon: "book", title: p.verb, detail: `${p.meaning} — Unit ${u.number}`, run: () => go(`/unit/${u.id}/lesson`) });
        });
        (v.prepositionalPhrases || []).forEach((p) => {
          if (p.phrase.toLowerCase().includes(q))
            items.push({ group: "Phrases & patterns", icon: "book", title: p.phrase, detail: `Prepositional phrase — Unit ${u.number}`, run: () => go(`/unit/${u.id}/lesson`) });
        });
        (v.wordFormation || []).forEach((w) => {
          if (w.root.toLowerCase().includes(q) || (w.forms || []).some((f) => f.toLowerCase().includes(q)))
            items.push({ group: "Phrases & patterns", icon: "book", title: `${w.root} → ${(w.forms || []).join(", ")}`, detail: `Word formation — Unit ${u.number}`, run: () => go(`/unit/${u.id}/lesson`) });
        });
        (v.wordPatterns || []).forEach((w) => {
          if (w.pattern.toLowerCase().includes(q))
            items.push({ group: "Phrases & patterns", icon: "book", title: w.pattern, detail: `Word pattern (${w.category}) — Unit ${u.number}`, run: () => go(`/unit/${u.id}/lesson`) });
        });
      });
      IRREGULAR_VERBS.filter((r) => r.some((c) => c.toLowerCase().includes(q))).slice(0, 6).forEach(([a, b, c]) =>
        items.push({ group: "Irregular verbs", icon: "table", title: `${a} — ${b} — ${c}`, detail: "Irregular verbs table", run: () => openVerbs(a) })
      );
    }
    paletteItems = items.slice(0, 60);
    paletteSel = 0;
    const host = $("#paletteResults");
    if (!paletteItems.length) {
      host.innerHTML = `<div class="palette-empty">No results for “${esc(query)}”.</div>`;
      return;
    }
    let lastGroup = "";
    host.innerHTML = paletteItems.map((it, i) => {
      const g = it.group !== lastGroup ? `<div class="palette-group">${esc(it.group)}</div>` : "";
      lastGroup = it.group;
      return `${g}<button class="p-item ${i === 0 ? "sel" : ""}" data-pi="${i}"><span class="p-ic">${ic(it.icon, 16)}</span><span class="p-main"><span class="p-title">${hl(it.title, q)}</span><span class="p-detail">${hl(it.detail, q)}</span></span></button>`;
    }).join("");
  }
  function movePalette(d) {
    if (!paletteItems.length) return;
    paletteSel = (paletteSel + d + paletteItems.length) % paletteItems.length;
    $$(".p-item").forEach((b) => b.classList.toggle("sel", +b.dataset.pi === paletteSel));
    const el = $(`.p-item[data-pi="${paletteSel}"]`);
    if (el) el.scrollIntoView({ block: "nearest" });
  }
  function runPaletteItem(i) {
    const it = paletteItems[i];
    if (!it) return;
    closePalette();
    it.run();
  }

  /* ---------------------------------------------------------------------- */
  /* Modals: visual zoom, verbs, settings                                   */
  /* ---------------------------------------------------------------------- */
  function openVisual(src, title) {
    if (!src) return;
    $("#pageTitle").textContent = title || "Visual reference";
    $("#pageSub").textContent = "";
    $("#pageImg").src = src;
    $("#pageModal").hidden = false;
  }

  function openVerbs(q = "") {
    $("#verbsModal").hidden = false;
    const inp = $("#verbsInput");
    inp.value = q;
    renderVerbs(q);
    setTimeout(() => inp.focus(), 20);
  }
  function renderVerbs(query) {
    const q = (query || "").trim().toLowerCase();
    const rows = q ? IRREGULAR_VERBS.filter((r) => r.some((c) => c.toLowerCase().includes(q))) : IRREGULAR_VERBS;
    const host = $("#verbsHost");
    const jump = $("#verbsJump");
    $("#verbsCount").textContent = `${rows.length} / ${IRREGULAR_VERBS.length}`;
    if (!rows.length) {
      if (jump) { jump.innerHTML = ""; jump.hidden = true; }
      host.innerHTML = `<div class="palette-empty">No irregular verbs match “${esc(query)}”.</div>`;
      return;
    }
    const groups = new Map();
    for (const row of rows) {
      const letter = (row[0][0] || "").toUpperCase();
      if (!groups.has(letter)) groups.set(letter, []);
      groups.get(letter).push(row);
    }
    const letters = [...groups.keys()];
    const head = `<div class="verbs-cols" aria-hidden="true"><span></span><span>Base form</span><span>Past simple</span><span>Past participle</span><span></span></div>`;
    const body = letters.map((letter) => {
      const items = groups.get(letter).map(([a, b, c]) => {
        const say = `${a}, ${b.split("/")[0].trim()}, ${c.split("/")[0].trim()}`;
        return `<div class="verb-row" role="button" tabindex="0" data-verb-say="${esc(say)}" title="Click to hear UK pronunciation"><span class="verb-cell-base"><span class="verb-base">${hl(a, q)}</span>${vi("irregularVerbs", a)}</span><span>${hl(b, q)}</span><span>${hl(c, q)}</span><span class="verb-spk-cell">${speakBtn(say, `Pronounce ${a} – ${b} – ${c}`)}</span></div>`;
      }).join("");
      return `<section class="verb-group" id="verb-sec-${esc(letter)}" data-letter="${esc(letter)}"><div class="vg-letter" aria-hidden="true">${esc(letter)}</div><div class="vg-list">${items}</div></section>`;
    }).join("");
    if (jump) {
      jump.hidden = letters.length <= 1;
      jump.innerHTML = letters.map((l, i) => `<button type="button" class="vj-btn${i === 0 ? " active" : ""}" data-jump-letter="${esc(l)}">${esc(l)}</button>`).join("");
    }
    host.innerHTML = `${head}<div class="verbs-groups">${body}</div>`;
    host.scrollTop = 0;
  }
  function updateActiveVerbLetter() {
    const host = $("#verbsHost");
    const jump = $("#verbsJump");
    if (!host || !jump || jump.hidden) return;
    const cols = host.querySelector(".verbs-cols");
    const offset = (cols ? cols.offsetHeight : 0) + 18;
    const sections = host.querySelectorAll(".verb-group");
    let current = sections[0]?.dataset.letter || "";
    const hostTop = host.getBoundingClientRect().top + offset;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= hostTop) current = sec.dataset.letter;
      else break;
    }
    jump.querySelectorAll(".vj-btn").forEach((b) => b.classList.toggle("active", b.dataset.jumpLetter === current));
  }

  function hideOverlay(el) {
    if (!el || el.hidden || el.dataset.locked) return;
    if (el.id === "settings") {
      if (el.classList.contains("closing")) return;
      el.classList.add("closing");
      clearTimeout(el._closeTimer);
      el._closeTimer = setTimeout(() => {
        el.classList.remove("closing");
        el.hidden = true;
      }, 180);
      return;
    }
    el.hidden = true;
  }
  function openSettings() {
    applyAppearance();
    updateLinkButton();
    const s = $("#settings");
    clearTimeout(s._closeTimer);
    s.classList.remove("closing");
    s.hidden = false;
    syncSegThumbs(s);
  }
  function toggleTheme() {
    const cur = document.documentElement.dataset.theme;
    state.prefs.theme = cur === "dark" ? "light" : "dark";
    savePrefs();
    applyAppearance();
  }
  function updateLinkButton() {
    const b = $("#btnLink");
    b.classList.toggle("linked", !!state.fileHandle);
    $("#btnLinkLabel").textContent = state.fileHandle ? "Linked ✓" : "Link file";
    b.title = state.fileHandle ? `Auto-saving to ${state.fileHandle.name}` : "Link progress.json for direct auto-save";
  }
  async function linkFile() {
    if (!("showOpenFilePicker" in window)) return toast("File linking needs Chrome or Edge — use Export / Import instead.");
    try {
      const [h] = await window.showOpenFilePicker({ types: [{ description: "Progress JSON", accept: { "application/json": [".json"] } }] });
      const text = await (await h.getFile()).text();
      if (text.trim()) state.progress = normProgress(JSON.parse(text));
      state.fileHandle = h;
      save();
      updateLinkButton();
      render();
      toast(`Linked ${h.name} — progress auto-saves to disk`);
    } catch (err) {
      if (err && err.name !== "AbortError") toast("Could not link that file.");
    }
  }

  const anyOverlayOpen = () => $$(".overlay").some((o) => !o.hidden);
  function closeTopOverlay() {
    const open = $$(".overlay").filter((o) => !o.hidden);
    const top = open[open.length - 1];
    if (top) hideOverlay(top);
  }
  const ACK_KEY = "destination_ack_v1";
  const ACK_SEEN_KEY = "destination_ack_seen_v1";
  let _ackTimer = null;
  function openAck(locked = false) {
    const m = $("#ackModal");
    if (!m) return;
    const closeBtn = $("#ackCloseBtn");
    const acceptBtn = $("#ackAcceptBtn");
    const dontShow = $("#ackDontShow");
    if (dontShow) {
      let saved = false;
      try { saved = localStorage.getItem(ACK_KEY) === "1"; } catch {}
      dontShow.checked = saved;
    }
    if (locked) {
      m.dataset.locked = "1";
      if (closeBtn) closeBtn.hidden = true;
    } else {
      delete m.dataset.locked;
      if (closeBtn) closeBtn.hidden = false;
    }
    clearInterval(_ackTimer);
    let firstTime = false;
    try { firstTime = localStorage.getItem(ACK_SEEN_KEY) !== "1"; } catch {}
    if (locked && firstTime && acceptBtn) {
      let left = 5;
      acceptBtn.disabled = true;
      acceptBtn.textContent = `I understand & continue (${left}s)`;
      _ackTimer = setInterval(() => {
        left -= 1;
        if (left <= 0) {
          clearInterval(_ackTimer);
          acceptBtn.disabled = false;
          acceptBtn.textContent = "I understand & continue";
          try { localStorage.setItem(ACK_SEEN_KEY, "1"); } catch {}
        } else {
          acceptBtn.textContent = `I understand & continue (${left}s)`;
        }
      }, 1000);
    } else if (acceptBtn) {
      acceptBtn.disabled = false;
      acceptBtn.textContent = "I understand & continue";
    }
    m.hidden = false;
  }

  /* ---------------------------------------------------------------------- */
  /* Boot                                                                   */
  /* ---------------------------------------------------------------------- */
  function init() {
    // Static icons in markup
    $$("[data-icon]").forEach((el) => (el.outerHTML = ic(el.dataset.icon)));

    // Wire Firebase Google Sign-In & Cloud Sync (graceful no-op if offline)
    const updateCloudUI = (status, user, msg) => {
      const out = $("#cloudOut");
      const inn = $("#cloudIn");
      const outSt = $("#cloudOutStatus");
      const st = $("#cloudStatus");
      if (!out || !inn) return;
      const sbAcc = $("#sbAccountBtn");
      const sbAv = $("#sbCloudAv"), sbInit = $("#sbCloudInit"), sbName = $("#sbCloudName"), sbSub = $("#sbCloudSub"), sbDot = $("#sbCloudDot");
      if (sbAcc) sbAcc.classList.toggle("signed-in", !!user);
      if (user) {
        out.hidden = true;
        inn.hidden = false;
        const av = $("#cloudAvatar");
        if (av) av.src = user.photoURL || "";
        const nm = $("#cloudName");
        if (nm) nm.textContent = user.displayName || "Google account";
        const em = $("#cloudEmail");
        if (em) em.textContent = user.email || "";
        if (st) {
          st.className = `cloud-status ${status === "syncing" ? "syncing" : status === "error" ? "error" : ""}`;
          st.textContent = msg || "Synced to cloud";
        }
        const label = user.displayName || (user.email ? user.email.split("@")[0] : "Account");
        const initials = label.replace(/[^a-zA-Z0-9\s]/g, "").trim().split(/\s+/).slice(0, 2).map((p) => p[0] || "").join("").toUpperCase() || "G";
        if (sbAv) { sbAv.src = user.photoURL || ""; sbAv.hidden = !user.photoURL; }
        if (sbInit) { sbInit.classList.remove("sb-av-google"); sbInit.textContent = initials; sbInit.hidden = !!user.photoURL; }
        if (sbName) sbName.textContent = label;
        if (sbDot) sbDot.className = `cloud-dot ${status === "syncing" ? "syncing" : status === "error" ? "error" : "synced"}`;
        if (sbSub) sbSub.textContent = status === "syncing" ? "Saving…" : status === "error" ? "Offline" : "Synced";
      } else {
        out.hidden = false;
        inn.hidden = true;
        if (sbAv) { sbAv.src = ""; sbAv.hidden = true; }
        if (sbInit) {
          sbInit.classList.add("sb-av-google");
          sbInit.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;
          sbInit.hidden = false;
        }
        if (sbName) sbName.textContent = "Sign in with Google";
        if (sbDot) sbDot.className = `cloud-dot ${status === "error" ? "error" : ""}`;
        if (sbSub) sbSub.textContent = "Sync across devices";
        if (outSt) {
          outSt.className = `cloud-status ${status === "signing-in" ? "syncing" : status === "error" ? "error" : ""}`;
          outSt.textContent = msg || "";
        }
      }
      const hg = $("#homeGreeting");
      if (hg) hg.textContent = getGreeting();
    };
    const updateBookBrand = () => {
      if (!activeBook) return;
      document.title = `${activeBook.title} — ${activeBook.subtitle}`;
      const bt = $("#brandTitle"), bs = $("#brandSub");
      if (bt) bt.textContent = "Destination";
      if (bs) bs.textContent = activeBook.subtitle;
      const sw = $("#bookSwitcher");
      if (sw) sw.value = activeBook.id;
    };
    async function switchBook(bookId) {
      const book = BOOKS.find((b) => b.id === bookId);
      if (!book || !book.available || book.id === activeBook.id) {
        updateBookBrand();
        return;
      }
      try {
        if (book.dataScript && !window[book.dataGlobal]) await loadScriptOnce(book.dataScript);
        if (book.i18nScript && !window[book.i18nGlobal]) await loadScriptOnce(book.i18nScript).catch(() => {});
      } catch (err) {
        toast(`Could not load ${book.title}`);
        updateBookBrand();
        return;
      }
      applyBookData(book);
      state.prefs.bookId = book.id;
      savePrefs();
      state.progress = loadProgress();
      state.hints = {};
      state.openModules = new Set(MODULES.length ? [MODULES[0]] : []);
      state.fc.key = null;
      state.quiz.active = false;
      state.quiz.selected = [];
      state.mistakesUi.unitFilter = "all";
      state.mistakesUi.index = 0;
      const mainEl = $("#main");
      if (mainEl) { mainEl.dataset.bookId = ""; mainEl.dataset.unitId = ""; }
      if (window.DB1_CLOUD && window.DB1_CLOUD.setBook) window.DB1_CLOUD.setBook(book.id);
      updateBookBrand();
      renderSidebar();
      updateGlobalProgress();
      go("/");
      toast(`Switched to ${book.title}`);
    }
    const bookSw = $("#bookSwitcher");
    if (bookSw && BOOKS.length) {
      bookSw.innerHTML = BOOKS.map((b) => `<option value="${esc(b.id)}" ${b.available ? "" : "disabled"}>${esc(b.code)}${b.available ? "" : " · Soon"}</option>`).join("");
      bookSw.addEventListener("change", (e) => switchBook(e.target.value));
    }
    updateBookBrand();
    const urlBook = new URLSearchParams(location.search).get("book");
    const initBookId = urlBook || state.prefs.bookId;
    if (initBookId && activeBook && initBookId !== activeBook.id) {
      const target = BOOKS.find((b) => b.id === initBookId && b.available);
      if (target) switchBook(target.id);
    }

    const bindCloud = () => {
      if (!window.DB1_CLOUD) return;
      window.DB1_CLOUD.configure({
        bookId: (activeBook && activeBook.id) || "b1",
        onStatus: updateCloudUI,
        getLocal: () => state.progress,
        onPull: (merged) => {
          state.progress = normProgress(merged);
          try { localStorage.setItem(KEYS.progress, JSON.stringify(state.progress)); } catch (_) {}
          renderSidebar();
          updateGlobalProgress();
          render();
        },
      });
    };
    const gIn = $("#btnGoogleSignIn");
    if (gIn) gIn.addEventListener("click", () => {
      if (window.DB1_CLOUD) window.DB1_CLOUD.signIn();
      else toast("Cloud sync is unavailable offline.");
    });
    const gOut = $("#btnGoogleSignOut");
    if (gOut) gOut.addEventListener("click", () => window.DB1_CLOUD && window.DB1_CLOUD.signOut());
    const sbAcc = $("#sbAccountBtn");
    if (sbAcc) sbAcc.addEventListener("click", () => {
      const user = window.DB1_CLOUD && window.DB1_CLOUD.getUser && window.DB1_CLOUD.getUser();
      if (user) { closeDrawer(); openSettings(); }
      else if (window.DB1_CLOUD) window.DB1_CLOUD.signIn();
      else toast("Cloud sync is unavailable offline.");
    });
    if (window.DB1_CLOUD) bindCloud();
    else window.addEventListener("db1-cloud-ready", bindCloud, { once: true });

    applyAppearance();
    darkMQ.addEventListener && darkMQ.addEventListener("change", () => state.prefs.theme === "system" && applyAppearance());

    // Navigation chrome
    $("#menuBtn").addEventListener("click", () => {
      if (isDrawerMode()) document.body.classList.toggle("drawer-open");
      else {
        state.prefs.collapsed = !state.prefs.collapsed;
        savePrefs();
        applyAppearance();
      }
    });
    $("#scrim").addEventListener("click", closeDrawer);
    $("#sbUnits").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mod]");
      if (!b) return;
      const m = MODULES[+b.dataset.mod];
      state.openModules.has(m) ? state.openModules.delete(m) : state.openModules.add(m);
      b.parentElement.classList.toggle("open");
      b.setAttribute("aria-expanded", b.parentElement.classList.contains("open"));
    });
    window.addEventListener("scroll", () => document.body.classList.toggle("scrolled", window.scrollY > 4), { passive: true });

    // Global delegated actions
    document.addEventListener("click", (e) => {
      const sp = e.target.closest("[data-speak]");
      if (sp) {
        e.stopPropagation();
        return speak(sp.dataset.speak, sp);
      }
      const vb = e.target.closest("[data-open-verbs]");
      if (vb) {
        e.preventDefault();
        closeDrawer();
        return openVerbs();
      }
      const ab = e.target.closest("[data-open-about]");
      if (ab) {
        e.preventDefault();
        closeDrawer();
        const m = $("#aboutModal");
        if (m) m.hidden = false;
        return;
      }
      const sb = e.target.closest("[data-switch-book]");
      if (sb && !sb.disabled) {
        e.preventDefault();
        return switchBook(sb.dataset.switchBook);
      }
      const ak = e.target.closest("[data-open-ack]");
      if (ak) {
        e.preventDefault();
        closeDrawer();
        return openAck(false);
      }
      const os = e.target.closest("[data-open-settings]");
      if (os) {
        e.preventDefault();
        closeDrawer();
        return openSettings();
      }
      if (e.target.closest("[data-close]")) {
        hideOverlay(e.target.closest(".overlay"));
        return;
      }
      if (e.target.classList.contains("overlay")) hideOverlay(e.target);
    });

    // Search
    $("#sbSearch").addEventListener("click", () => (closeDrawer(), openPalette()));
    $("#paletteInput").addEventListener("input", (e) => runPalette(e.target.value));
    $("#paletteInput").addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") (e.preventDefault(), movePalette(1));
      else if (e.key === "ArrowUp") (e.preventDefault(), movePalette(-1));
      else if (e.key === "Enter") (e.preventDefault(), runPaletteItem(paletteSel));
    });
    $("#paletteResults").addEventListener("click", (e) => {
      const b = e.target.closest("[data-pi]");
      if (b) runPaletteItem(+b.dataset.pi);
    });
    $("#paletteResults").addEventListener("mousemove", (e) => {
      const b = e.target.closest("[data-pi]");
      if (b && +b.dataset.pi !== paletteSel) {
        paletteSel = +b.dataset.pi;
        $$(".p-item").forEach((x) => x.classList.toggle("sel", x === b));
      }
    });

    // Verbs search & A–Z quick-jump
    $("#verbsInput").addEventListener("input", (e) => renderVerbs(e.target.value));
    $("#verbsJump")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-letter]");
      if (!btn) return;
      const host = $("#verbsHost");
      const target = host.querySelector(`.verb-group[data-letter="${btn.dataset.jumpLetter}"]`);
      if (!target) return;
      const cols = host.querySelector(".verbs-cols");
      const top = Math.max(0, target.offsetTop - (cols ? cols.offsetHeight : 0));
      host.scrollTo({ top, behavior: "smooth" });
      $$("#verbsJump .vj-btn").forEach((b) => b.classList.toggle("active", b === btn));
    });
    $("#verbsHost")?.addEventListener("scroll", updateActiveVerbLetter, { passive: true });
    $("#verbsHost")?.addEventListener("click", (e) => {
      if (e.target.closest("[data-speak]")) return;
      const row = e.target.closest(".verb-row[data-verb-say]");
      if (row) speak(row.dataset.verbSay);
    });
    $("#verbsHost")?.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("[data-speak]")) return;
      const row = e.target.closest(".verb-row[data-verb-say]");
      if (!row) return;
      e.preventDefault();
      speak(row.dataset.verbSay);
    });

    // Settings
    $("#topSettings").addEventListener("click", () => (closeDrawer(), openSettings()));
    $("#themeBtn").addEventListener("click", toggleTheme);
    $$("[data-theme-opt]").forEach((b) => b.addEventListener("click", () => ((state.prefs.theme = b.dataset.themeOpt), savePrefs(), applyAppearance())));
    $$("[data-size-opt]").forEach((b) => b.addEventListener("click", () => ((state.prefs.size = b.dataset.sizeOpt), savePrefs(), applyAppearance())));
    $("#fontSel").addEventListener("change", (e) => ((state.prefs.font = e.target.value), savePrefs(), applyAppearance()));
    const lsEl = $("#lightSchemeSel");
    if (lsEl) lsEl.addEventListener("change", (e) => ((state.prefs.lightScheme = e.target.value), savePrefs(), applyAppearance()));
    const dsEl = $("#darkSchemeSel");
    if (dsEl) dsEl.addEventListener("change", (e) => ((state.prefs.darkScheme = e.target.value), savePrefs(), applyAppearance()));
    $("#touchSwitch").addEventListener("change", (e) => {
      state.prefs.touch = e.target.checked;
      if (state.prefs.touch) state.split = "none";
      savePrefs();
      applyAppearance();
      toast(state.prefs.touch ? "Touch mode on" : "Touch mode off");
    });
    $("#shortcutsSwitch").addEventListener("change", (e) => {
      state.prefs.shortcuts = e.target.checked;
      savePrefs();
      applyAppearance();
      toast(state.prefs.shortcuts ? "Keyboard shortcuts shown" : "Keyboard shortcuts hidden");
    });
    const assistSw = $("#assistSwitch");
    if (assistSw) assistSw.addEventListener("change", (e) => {
      state.prefs.assistMode = e.target.checked;
      savePrefs();
      applyAppearance();
      if (state.route.view === "unit") render();
      const uh = $(".unit-head");
      if (uh) $("#main").style.setProperty("--unit-head-h", `${uh.offsetHeight}px`);
      toast(state.prefs.assistMode ? "Assist mode on" : "Assist mode off");
    });
    $$("#assistLevelSeg [data-assist-opt]").forEach((b) =>
      b.addEventListener("click", () => {
        state.prefs.assistLevel = +b.dataset.assistOpt;
        savePrefs();
        applyAppearance();
        if (state.route.view === "unit") render();
        const uh = $(".unit-head");
        if (uh) $("#main").style.setProperty("--unit-head-h", `${uh.offsetHeight}px`);
      })
    );
    $("#btnLink").addEventListener("click", linkFile);
    $("#btnExport").addEventListener("click", () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(state.progress, null, 2) + "\n"], { type: "application/json" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: "progress.json" });
      a.click();
      URL.revokeObjectURL(url);
      toast("progress.json downloaded");
    });
    $("#btnImport").addEventListener("click", () => $("#importFile").click());
    $("#importFile").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(String(r.result || ""));
          if (!parsed || typeof parsed !== "object") throw new Error();
          state.progress = normProgress(parsed);
          save();
          render();
          toast("Progress imported");
        } catch (_) {
          toast("That isn't a valid progress.json file.");
        }
        e.target.value = "";
      };
      r.readAsText(file);
    });
    $("#btnReset").addEventListener("click", () => {
      if (!confirm("Reset all saved answers, mistakes and flashcard progress?")) return;
      state.progress = normProgress(null);
      state.hints = {};
      save();
      render();
      toast("Progress reset");
    });

    // Keyboard
    document.addEventListener("keydown", (e) => {
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes((document.activeElement || {}).tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        return $("#palette").hidden ? openPalette() : closePalette();
      }
      if (e.key === "Escape") {
        if (anyOverlayOpen()) return closeTopOverlay();
        if (document.body.classList.contains("drawer-open")) return closeDrawer();
      }
      if (anyOverlayOpen() || typing) return;
      if (e.key === "/") {
        e.preventDefault();
        return openPalette();
      }
      const r = state.route;
      const inFc = state.fc.mode === "flip" && state.fc.cards.length && (r.view === "vocab" || (r.view === "unit" && r.tab === "flashcards" && state.split === "none"));
      if (inFc) {
        if (e.code === "Space") (e.preventDefault(), $("#fcCard") && $("#fcCard").click());
        else if (e.key === "ArrowRight") $("#fcNext") && $("#fcNext").click();
        else if (e.key === "ArrowLeft") $("#fcPrev") && $("#fcPrev").click();
        else if (e.key.toLowerCase() === "m") $("#fcMaster") && $("#fcMaster").click();
        else if (e.key.toLowerCase() === "s") {
          const c = state.fc.cards[state.fc.index];
          if (c) speak(c.front);
        }
        return;
      }
      const q = state.quiz;
      if (r.view === "quiz" && q.active && !q.finished) {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9) {
          const b = $$("[data-qopt]")[n - 1];
          if (b) b.click();
        } else if (e.key === "Enter") $("#qNext") && $("#qNext").click();
      }
    });

    $("#ackAcceptBtn")?.addEventListener("click", () => {
      const btn = $("#ackAcceptBtn");
      if (btn && btn.disabled) return;
      clearInterval(_ackTimer);
      const dontShow = $("#ackDontShow");
      try {
        localStorage.setItem(ACK_SEEN_KEY, "1");
        if (dontShow && dontShow.checked) localStorage.setItem(ACK_KEY, "1");
        else localStorage.removeItem(ACK_KEY);
      } catch {}
      const m = $("#ackModal");
      if (m) {
        delete m.dataset.locked;
        m.hidden = true;
      }
    });
    window.addEventListener("hashchange", render);
    render();
    let acked = false;
    try { acked = localStorage.getItem(ACK_KEY) === "1"; } catch {}
    if (!acked) openAck(true);
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
