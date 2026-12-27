/* ==========================================================================
   Destination B1 — Interactive Grammar & Vocabulary Studio (app.js)
   Zero-dependency SPA running on window.DESTINATION_B1_DATA
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "destination_b1_progress_v1";
  const THEME_KEY = "destination_b1_theme";
  const SIDEBAR_KEY = "destination_b1_sidebar_collapsed";
  const FONT_KEY = "destination_b1_font";
  const TOUCH_KEY = "destination_b1_touch_mode";

  const FONT_STACKS = {
    "source-serif": '"Source Serif 4", Georgia, "Times New Roman", serif',
    lora: '"Lora", Georgia, "Times New Roman", serif',
    merriweather: '"Merriweather", Georgia, "Times New Roman", serif',
    literata: '"Literata", Georgia, "Times New Roman", serif',
    "google-sans": '"Google Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    inter: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    jakarta: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    system: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  };

  // Destination B1 Essential Irregular Verbs (Companion to Book p.182)
  const IRREGULAR_VERBS = [
    ["be", "was / were", "been"],
    ["beat", "beat", "beaten"],
    ["become", "became", "become"],
    ["begin", "began", "begun"],
    ["bite", "bit", "bitten"],
    ["blow", "blew", "blown"],
    ["break", "broke", "broken"],
    ["bring", "brought", "brought"],
    ["build", "built", "built"],
    ["burn", "burnt / burned", "burnt / burned"],
    ["buy", "bought", "bought"],
    ["catch", "caught", "caught"],
    ["choose", "chose", "chosen"],
    ["come", "came", "come"],
    ["cost", "cost", "cost"],
    ["cut", "cut", "cut"],
    ["deal", "dealt", "dealt"],
    ["dig", "dug", "dug"],
    ["do", "did", "done"],
    ["draw", "drew", "drawn"],
    ["dream", "dreamt / dreamed", "dreamt / dreamed"],
    ["drink", "drank", "drunk"],
    ["drive", "drove", "driven"],
    ["eat", "ate", "eaten"],
    ["fall", "fell", "fallen"],
    ["feed", "fed", "fed"],
    ["feel", "felt", "felt"],
    ["fight", "fought", "fought"],
    ["find", "found", "found"],
    ["fly", "flew", "flown"],
    ["forget", "forgot", "forgotten"],
    ["forgive", "forgave", "forgiven"],
    ["freeze", "froze", "frozen"],
    ["get", "got", "got"],
    ["give", "gave", "given"],
    ["go", "went", "gone / been"],
    ["grow", "grew", "grown"],
    ["hang", "hung", "hung"],
    ["have", "had", "had"],
    ["hear", "heard", "heard"],
    ["hide", "hid", "hidden"],
    ["hit", "hit", "hit"],
    ["hold", "held", "held"],
    ["hurt", "hurt", "hurt"],
    ["keep", "kept", "kept"],
    ["know", "knew", "known"],
    ["lead", "led", "led"],
    ["learn", "learnt / learned", "learnt / learned"],
    ["leave", "left", "left"],
    ["lend", "lent", "lent"],
    ["let", "let", "let"],
    ["lie", "lay", "lain"],
    ["light", "lit", "lit"],
    ["lose", "lost", "lost"],
    ["make", "made", "made"],
    ["mean", "meant", "meant"],
    ["meet", "met", "met"],
    ["pay", "paid", "paid"],
    ["put", "put", "put"],
    ["read", "read", "read"],
    ["ride", "rode", "ridden"],
    ["ring", "rang", "rung"],
    ["rise", "rose", "risen"],
    ["run", "ran", "run"],
    ["say", "said", "said"],
    ["see", "saw", "seen"],
    ["sell", "sold", "sold"],
    ["send", "sent", "sent"],
    ["set", "set", "set"],
    ["shake", "shook", "shaken"],
    ["shine", "shone", "shone"],
    ["shoot", "shot", "shot"],
    ["show", "showed", "shown"],
    ["shut", "shut", "shut"],
    ["sing", "sang", "sung"],
    ["sink", "sank", "sunk"],
    ["sit", "sat", "sat"],
    ["sleep", "slept", "slept"],
    ["speak", "spoke", "spoken"],
    ["spend", "spent", "spent"],
    ["split", "split", "split"],
    ["stand", "stood", "stood"],
    ["steal", "stole", "stolen"],
    ["stick", "stuck", "stuck"],
    ["sweep", "swept", "swept"],
    ["swim", "swam", "swum"],
    ["take", "took", "taken"],
    ["teach", "taught", "taught"],
    ["tear", "tore", "torn"],
    ["tell", "told", "told"],
    ["think", "thought", "thought"],
    ["throw", "threw", "thrown"],
    ["understand", "understood", "understood"],
    ["wake", "woke", "woken"],
    ["wear", "wore", "worn"],
    ["win", "won", "won"],
    ["write", "wrote", "written"],
  ];

  const SPEAKER_SVG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

  const appState = {
    units: [],
    currentView: "home", // home | unit | quiz | vocab-bank | mistakes | search
    currentUnitId: null,
    currentUnitTab: null,
    splitMode: "none", // none | reference | pdf
    searchQuery: "",
    progress: loadProgress(),
    modalPage: 1,
    activeInputEl: null,
    hintsShown: {}, // key: `${exKey}::${fieldId}` -> true
    lessonFocus: { unitId: null, index: 0, showAll: false },
    flashcard: {
      unitId: null,
      category: "all",
      mode: "flip", // flip | type
      typeFeedback: null,
      cards: [],
      index: 0,
      flipped: false,
      sourceUnits: [],
      hostEl: null,
    },
    quiz: {
      active: false,
      questions: [],
      index: 0,
      answers: {},
      finished: false,
      selectedUnits: [],
      drill: "all", // all | phrasal | word-formation | patterns-preps | transformations | grammar-tenses
      count: 15,
    },
  };

  /* ---- Serverless Progress Storage (localStorage + optional direct progress.json file link) ---- */
  let progressFileHandle = null;
  let fileSaveTimer = null;

  function normalizeSession(parsed) {
    const base = parsed && typeof parsed === "object" ? parsed : {};
    return {
      exercises: base.exercises || {},
      masteredCards: base.masteredCards || {},
      mistakes: base.mistakes || {},
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeSession(JSON.parse(raw));
    } catch (_) {}
    return normalizeSession(null);
  }

  async function writeProgressToLinkedFile() {
    if (!progressFileHandle) return;
    try {
      const writable = await progressFileHandle.createWritable();
      await writable.write(JSON.stringify(appState.progress, null, 2) + "\n");
      await writable.close();
    } catch (_) {
      // If file was deleted or permission revoked, unlink cleanly
      progressFileHandle = null;
      updateLinkFileButton();
    }
  }

  function updateLinkFileButton() {
    const btn = document.getElementById("btnLinkProgressFile");
    if (!btn) return;
    if (progressFileHandle) {
      btn.textContent = "Linked ✓";
      btn.style.color = "var(--success)";
      btn.style.borderColor = "var(--success)";
      btn.title = `Auto-saving progress to ${progressFileHandle.name}`;
    } else {
      btn.textContent = "Link File";
      btn.style.color = "";
      btn.style.borderColor = "";
      btn.title = "Link progress.json at the app root for direct auto-save (no server)";
    }
  }

  async function linkProgressJsonFile() {
    if (!("showOpenFilePicker" in window)) {
      showToast("Direct file linking requires Chrome or Edge. Use Export / Import instead.");
      return;
    }
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{ description: "Progress JSON", accept: { "application/json": [".json"] } }],
        multiple: false,
      });
      const file = await handle.getFile();
      const text = await file.text();
      if (text.trim()) {
        const parsed = JSON.parse(text);
        appState.progress = normalizeSession(parsed);
      }
      progressFileHandle = handle;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.progress));
      } catch (_) {}
      updateLinkFileButton();
      updateSidebarProgress();
      updateMistakesBadge();
      renderSidebar();
      if (appState.currentView === "home") renderHome();
      else if (appState.currentView === "unit" && appState.currentUnitId) {
        const u = appState.units.find((x) => x.id === appState.currentUnitId);
        if (u) renderUnitView(u);
      }
      showToast(`Linked ${handle.name} — progress will auto-save directly to disk!`);
    } catch (err) {
      if (err && err.name !== "AbortError") {
        showToast("Could not link progress.json.");
      }
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.progress));
    } catch (_) {}
    if (progressFileHandle) {
      clearTimeout(fileSaveTimer);
      fileSaveTimer = setTimeout(writeProgressToLinkedFile, 250);
    }
    updateSidebarProgress();
    updateMistakesBadge();
  }

  function getPref(_key, storageKey, defaultVal) {
    return localStorage.getItem(storageKey) || defaultVal;
  }

  function setPref(_key, storageKey, val) {
    localStorage.setItem(storageKey, val);
  }

  function renderSpeakBtn(text, label) {
    return `<button type="button" class="speak-btn" data-speak="${escapeHtml(text)}" title="${escapeHtml(label || "Listen (UK English)")}" aria-label="Pronounce ${escapeHtml(text)}">${SPEAKER_SVG}</button>`;
  }

  function speakText(text, btnEl) {
    if (!("speechSynthesis" in window)) {
      showToast("Speech synthesis not supported in this browser.");
      return;
    }
    const cleaned = String(text || "").replace(/\([^)]*\)/g, "").replace(/\//g, " or ").trim();
    if (!cleaned) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleaned);
    const voices = window.speechSynthesis.getVoices();
    const ukVoice =
      voices.find((v) => v.lang === "en-GB" && /natural|google|libby|sonia|ryan|daniel/i.test(v.name)) ||
      voices.find((v) => v.lang === "en-GB") ||
      voices.find((v) => v.lang.startsWith("en"));
    if (ukVoice) utter.voice = ukVoice;
    utter.lang = "en-GB";
    utter.rate = 0.95;
    if (btnEl) {
      btnEl.classList.add("speaking");
      utter.onend = () => btnEl.classList.remove("speaking");
      utter.onerror = () => btnEl.classList.remove("speaking");
    }
    window.speechSynthesis.speak(utter);
  }

  function makeHintPattern(answer) {
    const clean = String(answer || "").trim();
    if (!clean) return "";
    const words = clean.split(/\s+/);
    if (words.length === 1) {
      const w = words[0];
      if (w.length <= 2) return `${w[0]}_ (${w.length})`;
      return `${w[0]}${"_".repeat(w.length - 1)} (${w.length} letters)`;
    }
    return words.map((w) => `${w[0]}${"_".repeat(Math.max(1, w.length - 1))}`).join(" ") + ` (${words.length} words)`;
  }

  function updateMistakesBadge() {
    const count = Object.keys(appState.progress.mistakes || {}).length;
    ["mistakesBadge", "bottomMistakesBadge"].forEach((id) => {
      const badge = document.getElementById(id);
      if (!badge) return;
      badge.textContent = String(count);
      badge.hidden = count === 0;
    });
  }

  function recordMistake(id, payload) {
    if (!appState.progress.mistakes) appState.progress.mistakes = {};
    appState.progress.mistakes[id] = {
      ...payload,
      id,
      updatedAt: Date.now(),
    };
  }

  function clearMistake(id) {
    if (appState.progress.mistakes && appState.progress.mistakes[id]) {
      delete appState.progress.mistakes[id];
    }
  }

  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatInlineMarkdown(text) {
    // Convert **bold** and *italic* safely after escaping
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }

  function normalizeAnswer(str) {
    let s = String(str || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Café -> cafe
      .replace(/[\u2018\u2019\u2032]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[,;:]+/g, " ") // ignore optional commas like "Every day, Helen..."
      .replace(/[.!?]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();

    // Normalize common UK/US spelling variants so neither is penalized
    const ukUsMap = {
      organize: "organise",
      organized: "organised",
      organizing: "organising",
      apologize: "apologise",
      apologized: "apologised",
      recognize: "recognise",
      recognized: "recognised",
      memorize: "memorise",
      favor: "favour",
      harbor: "harbour",
      neighborhood: "neighbourhood",
      canceled: "cancelled",
      traveler: "traveller",
      travelers: "travellers",
      practice: "practise",
      practiced: "practised",
      practicing: "practising",
    };
    s = s
      .split(" ")
      .map((tok) => ukUsMap[tok] || tok)
      .join(" ");

    return s;
  }

  function expandContractions(normStr) {
    return normStr
      .replace(/\bcan't\b/g, "cannot")
      .replace(/\bwon't\b/g, "will not")
      .replace(/\bshan't\b/g, "shall not")
      .replace(/\bi'm\b/g, "i am")
      .replace(/\b(you|we|they)'re\b/g, "$1 are")
      .replace(/\b(i|you|we|they)'ve\b/g, "$1 have")
      .replace(/\b(i|you|he|she|it|we|they)'ll\b/g, "$1 will")
      .replace(/\b(i|you|he|she|it|we|they)'d\b/g, "$1 had")
      .replace(/\b(he|she|it|there|that|what|who)'s\b/g, "$1 is")
      .replace(/\b(is|are|was|were|do|does|did|have|has|had|would|should|could|must)n't\b/g, "$1 not")
      .replace(/\s+/g, " ")
      .trim();
  }

  function checkMatches(userVal, acceptedList, itemMeta) {
    const normUser = normalizeAnswer(userVal);
    if (!normUser) return false;
    const expUser = expandContractions(normUser);

    const candidates = [...(acceptedList || [])];
    // If a rewrite item has prefix/suffix, also accept typing the complete sentence
    if (itemMeta && (itemMeta.prefix || itemMeta.suffix)) {
      const pre = itemMeta.prefix || "";
      const suf = itemMeta.suffix || "";
      (acceptedList || []).forEach((ans) => {
        candidates.push(`${pre} ${ans} ${suf}`.trim());
        candidates.push(`${pre} ${ans}`.trim());
        candidates.push(`${ans} ${suf}`.trim());
      });
    }

    return candidates.some((ans) => {
      const normAns = normalizeAnswer(ans);
      if (normAns === normUser) return true;
      const expAns = expandContractions(normAns);
      if (expAns === expUser) return true;
      // Handle "'s" ambiguity (is vs has) e.g. "he's been" vs "he has been"
      if (expAns.replace(/\bis (been|already|just|dropped|opened|written|taken)\b/g, "has $1") ===
          expUser.replace(/\bis (been|already|just|dropped|opened|written|taken)\b/g, "has $1")) {
        return true;
      }
      return false;
    });
  }

  function getTotalPdfPages() {
    return (window.DESTINATION_B1_DATA && window.DESTINATION_B1_DATA.totalPdfPages) || 256;
  }

  function pageImagePath(pageNum) {
    const num = parseInt(String(pageNum).replace(/\D/g, ""), 10);
    const maxP = getTotalPdfPages();
    if (!num || num < 1 || num > maxP) return "";
    return `assets/pages/page-${String(num).padStart(3, "0")}.jpg`;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function getExerciseKey(unitId, letter) {
    return `${unitId}::${letter}`;
  }

  function getExerciseItemCount(ex) {
    if (ex.type === "passage-fill") return (ex.blanks || []).length;
    if (ex.type === "match") return (ex.left || []).length;
    return (ex.items || []).filter((it) => !it.example).length;
  }

  function getUnitStats(unit) {
    const exercises = unit.exercises || [];
    let totalExercises = exercises.length;
    let completedExercises = 0;
    let totalItems = 0;
    let correctItems = 0;

    exercises.forEach((ex) => {
      const count = getExerciseItemCount(ex);
      totalItems += count;
      const saved = appState.progress.exercises[getExerciseKey(unit.id, ex.letter)];
      if (saved && saved.checked) {
        completedExercises++;
        correctItems += saved.score || 0;
      }
    });

    return { totalExercises, completedExercises, totalItems, correctItems };
  }

  function getGlobalStats() {
    let totalExercises = 0;
    let completedExercises = 0;
    let totalItems = 0;
    let correctItems = 0;
    let vocabCount = 0;

    appState.units.forEach((u) => {
      const s = getUnitStats(u);
      totalExercises += s.totalExercises;
      completedExercises += s.completedExercises;
      totalItems += s.totalItems;
      correctItems += s.correctItems;
      if (u.vocabulary) {
        vocabCount +=
          (u.vocabulary.topicVocabulary || []).length +
          (u.vocabulary.phrasalVerbs || []).length +
          (u.vocabulary.prepositionalPhrases || []).length;
      }
    });

    return { totalExercises, completedExercises, totalItems, correctItems, vocabCount };
  }

  /* ---- Theme & Font ---- */
  function initTheme() {
    const saved = getPref("theme", THEME_KEY, "light");
    document.documentElement.setAttribute("data-theme", saved);
    document.getElementById("themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      setPref("theme", THEME_KEY, next);
    });

    const fontSel = document.getElementById("fontSelector");
    const applyFont = (key) => {
      const stack = FONT_STACKS[key] || FONT_STACKS["source-serif"];
      document.documentElement.style.setProperty("--font-sans", stack);
      if (fontSel) fontSel.value = FONT_STACKS[key] ? key : "source-serif";
    };
    applyFont(getPref("font", FONT_KEY, "source-serif"));
    if (fontSel) {
      fontSel.addEventListener("change", () => {
        const chosen = fontSel.value;
        setPref("font", FONT_KEY, chosen);
        applyFont(chosen);
      });
    }
  }

  /* ---- Modal Lightbox ---- */
  function openPageModal(pageNum, title) {
    const num = parseInt(String(pageNum).replace(/\D/g, ""), 10) || 1;
    appState.modalPage = Math.max(1, Math.min(getTotalPdfPages(), num));
    updateModalContent(title);
    document.getElementById("pageModal").hidden = false;
  }

  function updateModalContent(customTitle) {
    const p = appState.modalPage;
    document.getElementById("modalTitle").textContent = customTitle || `Destination B1 — PDF Page ${p}`;
    document.getElementById("modalSubtitle").textContent = `Page ${p} of ${getTotalPdfPages()} (Scanned original)`;
    document.getElementById("modalImage").src = pageImagePath(p);
  }

  function closePageModal() {
    document.getElementById("pageModal").hidden = true;
  }

  /* ---- Irregular Verbs Modal ---- */
  function openVerbsModal() {
    const modal = document.getElementById("verbsModal");
    modal.hidden = false;
    const inp = document.getElementById("verbsSearchInput");
    inp.value = "";
    renderVerbsTable("");
    setTimeout(() => inp.focus(), 30);
  }

  function closeVerbsModal() {
    document.getElementById("verbsModal").hidden = true;
  }

  function renderVerbsTable(query) {
    const q = (query || "").trim().toLowerCase();
    const rows = q
      ? IRREGULAR_VERBS.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)))
      : IRREGULAR_VERBS;
    document.getElementById("verbsCountLabel").textContent = `${rows.length} of ${IRREGULAR_VERBS.length} verbs`;
    document.getElementById("verbsTableHost").innerHTML = rows.length
      ? `<table class="data-table">
          <thead>
            <tr>
              <th>Base form (Infinitive)</th>
              <th>Past simple</th>
              <th>Past participle</th>
              <th class="verbs-audio-col" aria-label="Pronunciation"></th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                ([v1, v2, v3]) => `
              <tr>
                <td><strong>${escapeHtml(v1)}</strong></td>
                <td>${escapeHtml(v2)}</td>
                <td>${escapeHtml(v3)}</td>
                <td class="verbs-audio-col">${renderSpeakBtn(`${v1}, ${v2.split("/")[0].trim()}, ${v3.split("/")[0].trim()}`, `Pronounce ${v1} - ${v2} - ${v3}`)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      : `<div style="padding:20px; color:var(--text-muted); text-align:center;">No irregular verbs match "${escapeHtml(query)}".</div>`;
  }

  function initModal() {
    document.getElementById("modalClose").addEventListener("click", closePageModal);
    document.getElementById("modalPrevPage").addEventListener("click", () => {
      if (appState.modalPage > 1) {
        appState.modalPage--;
        updateModalContent();
      }
    });
    document.getElementById("modalNextPage").addEventListener("click", () => {
      if (appState.modalPage < getTotalPdfPages()) {
        appState.modalPage++;
        updateModalContent();
      }
    });
    document.getElementById("pageModal").addEventListener("click", (e) => {
      if (e.target.id === "pageModal") closePageModal();
    });

    document.getElementById("verbsModalClose").addEventListener("click", closeVerbsModal);
    document.getElementById("verbsModal").addEventListener("click", (e) => {
      if (e.target.id === "verbsModal") closeVerbsModal();
    });
    document.getElementById("verbsSearchInput").addEventListener("input", (e) => {
      renderVerbsTable(e.target.value);
    });

    // Global delegated click handler for pronunciation speaker buttons
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-speak]");
      if (!btn) return;
      e.stopPropagation();
      speakText(btn.dataset.speak, btn);
    });

    document.addEventListener("keydown", (e) => {
      const verbsModal = document.getElementById("verbsModal");
      if (verbsModal && !verbsModal.hidden) {
        if (e.key === "Escape") closeVerbsModal();
        return;
      }

      const modal = document.getElementById("pageModal");
      if (!modal.hidden) {
        if (e.key === "Escape") closePageModal();
        if (e.key === "ArrowLeft" && appState.modalPage > 1) {
          appState.modalPage--;
          updateModalContent();
        }
        if (e.key === "ArrowRight" && appState.modalPage < getTotalPdfPages()) {
          appState.modalPage++;
          updateModalContent();
        }
        return;
      }

      const typingInField =
        document.activeElement &&
        (document.activeElement.tagName === "INPUT" ||
          document.activeElement.tagName === "TEXTAREA" ||
          document.activeElement.tagName === "SELECT");

      if (e.key === "/" && !typingInField) {
        e.preventDefault();
        document.getElementById("globalSearch").focus();
        return;
      }

      // Flashcard keyboard shortcuts (when in flashcards mode and not typing)
      const inFlashcards =
        !typingInField &&
        appState.flashcard.mode === "flip" &&
        (appState.currentView === "vocab-bank" ||
          (appState.currentView === "unit" && appState.currentUnitTab === "flashcards"));
      if (inFlashcards && appState.flashcard.cards.length) {
        if (e.code === "Space") {
          e.preventDefault();
          const el = document.getElementById("flashcardEl");
          if (el) el.click();
        } else if (e.key === "ArrowRight") {
          const btn = document.getElementById("fcNext");
          if (btn) btn.click();
        } else if (e.key === "ArrowLeft") {
          const btn = document.getElementById("fcPrev");
          if (btn) btn.click();
        } else if (e.key.toLowerCase() === "m") {
          const btn = document.getElementById("fcMaster");
          if (btn) btn.click();
        } else if (e.key.toLowerCase() === "s") {
          const card = appState.flashcard.cards[appState.flashcard.index];
          if (card) speakText(card.front);
        }
        return;
      }

      // Quiz Lab keyboard shortcuts (1-4 for choice options, Enter for Next)
      if (!typingInField && appState.currentView === "quiz" && appState.quiz.active && !appState.quiz.finished) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 4) {
          const btns = document.querySelectorAll("[data-q-opt]");
          if (btns[num - 1]) btns[num - 1].click();
        } else if (e.key === "Enter") {
          const nextBtn = document.getElementById("quizNextQ");
          if (nextBtn) nextBtn.click();
        }
      }
    });
  }

  const BOOK_MODULES = [
    { num: 1, title: "Module 1 — Present, Past & Fun and Games", sub: "Units 1–3 + Review 1", ids: ["unit-1", "unit-2", "unit-3", "review-1"] },
    { num: 2, title: "Module 2 — Perfect Tenses & Learning", sub: "Units 4–6 + Review 2", ids: ["unit-4", "unit-5", "unit-6", "review-2"] },
    { num: 3, title: "Module 3 — Future, Prepositions & Travel", sub: "Units 7–9 + Review 3", ids: ["unit-7", "unit-8", "unit-9", "review-3"] },
    { num: 4, title: "Module 4 — The Passive & Friends", sub: "Units 10–12 + Review 4", ids: ["unit-10", "unit-11", "unit-12", "review-4"] },
    { num: 5, title: "Module 5 — Nouns, Articles & Buying", sub: "Units 13–15 + Review 5", ids: ["unit-13", "unit-14", "unit-15", "review-5"] },
    { num: 6, title: "Module 6 — Pronouns, Clauses & Inventions", sub: "Units 16–18 + Review 6", ids: ["unit-16", "unit-17", "unit-18", "review-6"] },
    { num: 7, title: "Module 7 — Modals 1–2 & Sending", sub: "Units 19–21 + Review 7", ids: ["unit-19", "unit-20", "unit-21", "review-7"] },
    { num: "PT1", title: "Progress Test 1 — Mid-Book Assessment", sub: "Units 1–21 · 100 Marks", ids: ["progress-test-1"] },
    { num: 8, title: "Module 8 — Modal Perfect, Questions & Daily Life", sub: "Units 22–24 + Review 8", ids: ["unit-22", "unit-23", "unit-24", "review-8"] },
    { num: 9, title: "Module 9 — So/Such, Comparatives & Working", sub: "Units 25–27 + Review 9", ids: ["unit-25", "unit-26", "unit-27", "review-9"] },
    { num: 10, title: "Module 10 — Conditionals & Body/Lifestyle", sub: "Units 28–30 + Review 10", ids: ["unit-28", "unit-29", "unit-30", "review-10"] },
    { num: 11, title: "Module 11 — Reported Speech & Creating", sub: "Units 31–33 + Review 11", ids: ["unit-31", "unit-32", "unit-33", "review-11"] },
    { num: 12, title: "Module 12 — Objects, Wish & Nature", sub: "Units 34–36 + Review 12", ids: ["unit-34", "unit-35", "unit-36", "review-12"] },
    { num: 13, title: "Module 13 — -ing/Infinitive, Both/Neither & Emotions", sub: "Units 37–39 + Review 13", ids: ["unit-37", "unit-38", "unit-39", "review-13"] },
    { num: 14, title: "Module 14 — Connectives, Causative & Problems", sub: "Units 40–42 + Review 14", ids: ["unit-40", "unit-41", "unit-42", "review-14"] },
    { num: "PT2", title: "Progress Test 2 — Final Assessment", sub: "Units 22–42 · 100 Marks", ids: ["progress-test-2"] },
  ];

  /* ---- Sidebar ---- */
  function renderSidebar() {
    const nav = document.getElementById("sidebarNav");
    const groups = BOOK_MODULES.map((m) => ({
      label: typeof m.num === "number" ? `Module ${m.num} · ${m.sub.split(" + ")[0]}` : m.title.split(" — ")[0],
      ids: m.ids,
    }));

    const byId = Object.fromEntries(appState.units.map((u) => [u.id, u]));
    let html = "";

    groups.forEach((g) => {
      const items = g.ids.map((id) => byId[id]).filter(Boolean);
      if (!items.length) return;
      html += `<div class="nav-group-label">${escapeHtml(g.label)}</div>`;
      items.forEach((u) => {
        const stats = getUnitStats(u);
        const isActive = appState.currentView === "unit" && appState.currentUnitId === u.id;
        const badgeText = u.isProgressTest ? `PT${u.number}` : u.type === "review" ? `R${u.number}` : `U${u.number}`;
        const doneAll = stats.totalExercises > 0 && stats.completedExercises === stats.totalExercises;
        html += `
          <button class="sidebar-item ${isActive ? "active" : ""}" data-unit-id="${u.id}">
            <span class="unit-pill ${u.type}">${badgeText}</span>
            <span class="sidebar-item-text">
              <span class="sidebar-item-title">${escapeHtml(u.title)}</span>
              <span class="sidebar-item-meta">${u.type === "review" ? (u.subtitle || "Review") : u.type} · p.${escapeHtml(u.bookPages || "")}</span>
            </span>
            <span class="sidebar-item-status ${doneAll ? "done" : ""}">${stats.completedExercises}/${stats.totalExercises}</span>
          </button>`;
      });
    });

    nav.innerHTML = html;
    nav.querySelectorAll(".sidebar-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeMobileSidebar();
        navigateToUnit(btn.dataset.unitId);
      });
    });

    updateSidebarProgress();
  }

  function updateSidebarProgress() {
    const g = getGlobalStats();
    const pct = g.totalExercises ? Math.round((g.completedExercises / g.totalExercises) * 100) : 0;
    const pctEl = document.getElementById("sidebarMasteryPct");
    const barEl = document.getElementById("sidebarMasteryBar");
    const subEl = document.getElementById("sidebarMasterySub");
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (subEl) subEl.textContent = `${g.completedExercises} / ${g.totalExercises} exercises checked`;
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  }

  function updateTopNavActive() {
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === appState.currentView);
    });
    document.querySelectorAll(".bottom-nav-item").forEach((btn) => {
      const match =
        btn.dataset.bnav === appState.currentView ||
        (btn.dataset.bnav === "home" && appState.currentView === "unit");
      btn.classList.toggle("active", match);
    });
  }

  /* ---- Navigation ---- */
  function navigateToHome() {
    appState.currentView = "home";
    appState.currentUnitId = null;
    updateTopNavActive();
    renderSidebar();
    renderHome();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateToUnit(unitId, preferredTab) {
    const unit = appState.units.find((u) => u.id === unitId);
    if (!unit) return navigateToHome();
    appState.currentView = "unit";
    appState.currentUnitId = unitId;
    appState.currentUnitTab =
      preferredTab || (unit.type === "review" ? "exercises" : "lesson");
    updateTopNavActive();
    renderSidebar();
    renderUnitView(unit);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateToQuiz() {
    appState.currentView = "quiz";
    appState.currentUnitId = null;
    if (!appState.quiz.selectedUnits.length) {
      appState.quiz.selectedUnits = appState.units.map((u) => u.id);
    }
    updateTopNavActive();
    renderSidebar();
    renderQuizView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateToVocabBank() {
    appState.currentView = "vocab-bank";
    appState.currentUnitId = null;
    updateTopNavActive();
    renderSidebar();
    renderVocabBank();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateToMistakes() {
    appState.currentView = "mistakes";
    appState.currentUnitId = null;
    updateTopNavActive();
    renderSidebar();
    renderMistakesView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---- Home / Dashboard ---- */
  function renderHome() {
    const main = document.getElementById("mainContent");
    const g = getGlobalStats();
    const accuracy = g.totalItems > 0 && g.completedExercises > 0
      ? Math.round((g.correctItems / Math.max(1, g.totalItems)) * 100)
      : 0;

    const modules = BOOK_MODULES;
    const byId = Object.fromEntries(appState.units.map((u) => [u.id, u]));

    let modulesHtml = "";
    modules.forEach((m) => {
      const units = m.ids.map((id) => byId[id]).filter(Boolean);
      if (!units.length) return;
      modulesHtml += `
        <section class="module-section">
          <div class="module-header">
            <h2>${escapeHtml(m.title)}</h2>
            <span>${escapeHtml(m.sub)}</span>
          </div>
          <div class="unit-grid">
            ${units.map((u) => {
              const st = getUnitStats(u);
              const pct = st.totalExercises ? Math.round((st.completedExercises / st.totalExercises) * 100) : 0;
              const label = u.isProgressTest ? `Progress Test ${u.number}` : u.type === "review" ? `Review ${u.number}` : `Unit ${u.number} · ${u.type}`;
              return `
                <article class="unit-card" data-open-unit="${u.id}">
                  <div class="unit-card-top">
                    <span class="type-badge ${u.type}">${escapeHtml(label)}</span>
                    <span class="unit-card-pages">p. ${escapeHtml(u.bookPages || "")}</span>
                  </div>
                  <h3>${escapeHtml(u.title)}</h3>
                  <div class="progress-bar-track" style="height:5px;">
                    <div class="progress-bar-fill" style="width:${pct}%"></div>
                  </div>
                  <div class="unit-card-footer">
                    <span>${st.totalExercises} exercises · ${st.totalItems} items</span>
                    <strong>${st.completedExercises}/${st.totalExercises} done</strong>
                  </div>
                </article>`;
            }).join("")}
          </div>
        </section>`;
    });

    main.innerHTML = `
      <section class="hero-banner">
        <div>
          <span class="hero-kicker">Interactive Study Companion · Extracted from PDF</span>
          <h1>Destination B1: Grammar &amp; Vocabulary</h1>
          <p>Study structured grammar tables, flip interactive vocabulary flashcards, practice every exercise with instant answer checking, and test yourself in the Quiz Lab.</p>
          <div class="hero-actions">
            <button class="btn btn-accent" id="heroStartU1">Start Unit 1 &rarr;</button>
            <button class="btn btn-secondary" id="heroOpenQuiz">Launch Quiz Lab</button>
            <button class="btn btn-secondary" id="heroOpenVocab">Vocabulary Flashcards</button>
          </div>
        </div>
        <img class="hero-cover" src="assets/pages/page-001.jpg" alt="Destination B1 Book Cover" id="heroCoverImg" title="Click to inspect scanned book cover" />
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">${appState.units.length}</div>
          <div class="stat-label">Units &amp; Reviews (Units 1–${Math.max(...appState.units.filter((u) => u.type !== "review").map((u) => u.number), 12)})</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${g.totalItems}</div>
          <div class="stat-label">Interactive Questions</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${g.vocabCount}</div>
          <div class="stat-label">Vocabulary &amp; Phrases</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${g.completedExercises}/${g.totalExercises}</div>
          <div class="stat-label">Exercises Checked (${accuracy}% mastery)</div>
        </div>
      </section>

      ${modulesHtml}
    `;

    document.getElementById("heroStartU1").addEventListener("click", () => navigateToUnit("unit-1"));
    document.getElementById("heroOpenQuiz").addEventListener("click", navigateToQuiz);
    document.getElementById("heroOpenVocab").addEventListener("click", navigateToVocabBank);
    document.getElementById("heroCoverImg").addEventListener("click", () => openPageModal(1, "Destination B1 Cover"));

    main.querySelectorAll("[data-open-unit]").forEach((card) => {
      card.addEventListener("click", () => navigateToUnit(card.dataset.openUnit));
    });
  }

  /* ---- Unit View ---- */
  function renderUnitView(unit) {
    const main = document.getElementById("mainContent");
    const stats = getUnitStats(unit);
    const tabs = [];
    if (unit.type === "grammar") {
      tabs.push({ id: "lesson", label: "Grammar Guide" });
      tabs.push({ id: "exercises", label: `Exercises (${(unit.exercises || []).length})` });
    } else if (unit.type === "vocabulary") {
      tabs.push({ id: "lesson", label: "Vocabulary Reference" });
      tabs.push({ id: "flashcards", label: "Flashcards" });
      tabs.push({ id: "exercises", label: `Exercises (${(unit.exercises || []).length})` });
    } else {
      tabs.push({ id: "exercises", label: `Review Exercises (${(unit.exercises || []).length})` });
    }
    tabs.push({ id: "pages", label: `Original PDF Pages (${(unit.pdfPages || []).length})` });

    const label = unit.isProgressTest
      ? `Progress Test ${unit.number} · ${unit.subtitle || ""}`
      : unit.type === "review"
        ? `Review ${unit.number} · ${unit.subtitle || ""}`
        : `Unit ${unit.number} · ${unit.type}`;
    const idx = appState.units.findIndex((u) => u.id === unit.id);
    const prevUnit = idx > 0 ? appState.units[idx - 1] : null;
    const nextUnit = idx < appState.units.length - 1 ? appState.units[idx + 1] : null;
    const canSplitRef = unit.type === "grammar" || unit.type === "vocabulary";
    if (!canSplitRef && appState.splitMode === "reference") {
      appState.splitMode = "none";
    }

    main.innerHTML = `
      <div class="unit-hero">
        <div class="unit-hero-top">
          <div>
            <span class="type-badge ${unit.type}">${escapeHtml(label)}</span>
            <h1>${escapeHtml(unit.title)}</h1>
            <div class="unit-hero-meta">
              Book pages ${escapeHtml(unit.bookPages || "—")} · ${stats.completedExercises}/${stats.totalExercises} exercises checked
              ${unit.totalMarks ? ` · Total marks: ${unit.totalMarks}` : ""}
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${prevUnit ? `<button class="btn btn-secondary btn-sm" id="btnPrevUnit">&larr; Prev</button>` : ""}
            ${nextUnit ? `<button class="btn btn-secondary btn-sm" id="btnNextUnit">Next &rarr;</button>` : ""}
            ${(unit.pdfPages && unit.pdfPages.length) ? `<button class="btn btn-secondary btn-sm" id="btnViewUnitPdf">View PDF Scan</button>` : ""}
          </div>
        </div>
        <div class="unit-tabs">
          <div class="unit-tabs-left">
            ${tabs.map((t) => `<button class="tab-btn ${appState.splitMode === "none" && appState.currentUnitTab === t.id ? "active" : ""}" data-tab="${t.id}">${escapeHtml(t.label)}</button>`).join("")}
          </div>
          <div class="split-toggle-group" title="Side-by-side layout for wide screens">
            ${canSplitRef ? `<button class="split-btn ${appState.splitMode === "reference" ? "active" : ""}" data-split="reference">Split: Guide + Exercises</button>` : ""}
            <button class="split-btn ${appState.splitMode === "pdf" ? "active" : ""}" data-split="pdf">Split: PDF + Exercises</button>
          </div>
        </div>
      </div>
      <div id="unitTabContent"></div>
    `;

    if (prevUnit) document.getElementById("btnPrevUnit").addEventListener("click", () => navigateToUnit(prevUnit.id));
    if (nextUnit) document.getElementById("btnNextUnit").addEventListener("click", () => navigateToUnit(nextUnit.id));
    if (unit.pdfPages && unit.pdfPages.length) {
      document.getElementById("btnViewUnitPdf").addEventListener("click", () =>
        openPageModal(unit.pdfPages[0], `${unit.title} — Book p.${unit.bookPages}`)
      );
    }

    main.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        appState.splitMode = "none";
        appState.currentUnitTab = btn.dataset.tab;
        renderUnitView(unit);
      });
    });

    main.querySelectorAll("[data-split]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.split;
        appState.splitMode = appState.splitMode === mode ? "none" : mode;
        if (appState.splitMode === "none") appState.currentUnitTab = "exercises";
        renderUnitView(unit);
      });
    });

    const container = document.getElementById("unitTabContent");
    if (appState.splitMode === "reference" && canSplitRef) {
      container.innerHTML = `<div class="split-workspace"><div class="split-pane-left" id="splitLeft"></div><div class="split-pane-right" id="splitRight"></div></div>`;
      if (unit.type === "grammar") renderGrammarLesson(document.getElementById("splitLeft"), unit, true);
      else renderVocabLesson(document.getElementById("splitLeft"), unit, true);
      renderExercisesList(document.getElementById("splitRight"), unit, false);
    } else if (appState.splitMode === "pdf") {
      container.innerHTML = `<div class="split-workspace"><div class="split-pane-left" id="splitLeft"></div><div class="split-pane-right" id="splitRight"></div></div>`;
      renderOriginalPages(document.getElementById("splitLeft"), unit);
      renderExercisesList(document.getElementById("splitRight"), unit, false);
    } else if (appState.currentUnitTab === "lesson") {
      if (unit.type === "grammar") renderGrammarLesson(container, unit, false);
      else if (unit.type === "vocabulary") renderVocabLesson(container, unit, false);
    } else if (appState.currentUnitTab === "flashcards") {
      renderUnitFlashcards(container, unit);
    } else if (appState.currentUnitTab === "exercises") {
      renderExercisesList(container, unit, true);
    } else if (appState.currentUnitTab === "pages") {
      renderOriginalPages(container, unit);
    }
  }

  /* ---- Grammar Lesson Renderer ---- */
  function renderGrammarLesson(container, unit, inSplit) {
    const lessons = unit.lessons || [];
    if (!lessons.length) {
      container.innerHTML = `<div class="lesson-card"><div class="lesson-card-body">No grammar notes found.</div></div>`;
      return;
    }

    if (appState.lessonFocus.unitId !== unit.id) {
      appState.lessonFocus = { unitId: unit.id, index: 0, showAll: false };
    }
    const lf = appState.lessonFocus;
    if (lf.index >= lessons.length) lf.index = 0;

    const renderSingleLessonCard = (lesson) => {
      const formsHtml =
        lesson.forms && lesson.forms.length
          ? `<div class="forms-grid">
              ${lesson.forms
                .map((f) => {
                  const lines = String(f.text || "")
                    .split(/\s*\|\s*/)
                    .map((seg) => `<div class="form-line">${formatInlineMarkdown(seg)}</div>`)
                    .join("");
                  return `
                    <div class="form-box">
                      <div class="form-label">${escapeHtml(f.label)}</div>
                      <div class="form-text">${lines}</div>
                    </div>`;
                })
                .join("")}
            </div>`
          : "";

          const usesHtml =
            lesson.uses && lesson.uses.length
              ? `<table class="data-table">
                  <thead><tr><th style="width:36%">Use</th><th>Example</th></tr></thead>
                  <tbody>
                    ${lesson.uses
                      .map(
                        (u) => `
                      <tr>
                        <td><strong>${escapeHtml(u.use)}</strong></td>
                        <td>${formatInlineMarkdown(u.example)}</td>
                      </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>`
              : "";

          const extraTableHtml =
            lesson.extraTable && lesson.extraTable.rows && lesson.extraTable.rows.length
              ? `<table class="data-table">
                  <thead><tr>${lesson.extraTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
                  <tbody>
                    ${lesson.extraTable.rows
                      .map(
                        (row) => `<tr>${row.map((cell) => `<td>${formatInlineMarkdown(cell)}</td>`).join("")}</tr>`
                      )
                      .join("")}
                  </tbody>
                </table>`
              : "";

          const wordListHtml =
            lesson.wordList && lesson.wordList.length
              ? `<div>
                  <div class="form-label" style="margin-bottom:8px;">Common verbs / words</div>
                  <div class="word-chips">${lesson.wordList.map((w) => `<span class="word-chip">${escapeHtml(w)}</span>`).join("")}</div>
                </div>`
              : "";

          const renderHintBlock = (h) => {
            if (typeof h === "string") {
              return `<p class="hint-line">${formatInlineMarkdown(h)}</p>`;
            }
            if (h.type === "chips") {
              return `
                <div class="hint-block">
                  ${h.intro ? `<div class="hint-intro">${formatInlineMarkdown(h.intro)}</div>` : ""}
                  ${(h.groups || [])
                    .map(
                      (g) => `
                    <div class="hint-chip-group">
                      ${g.label ? `<span class="hint-group-label">${escapeHtml(g.label)}</span>` : ""}
                      <div class="hint-chips">
                        ${(g.items || []).map((item) => `<span class="hint-pill">${escapeHtml(item)}</span>`).join("")}
                      </div>
                    </div>`
                    )
                    .join("")}
                </div>`;
            }
            if (h.type === "note") {
              return `
                <div class="hint-note">
                  <div>${formatInlineMarkdown(h.text || "")}</div>
                  ${
                    h.examples && h.examples.length
                      ? `<ul class="hint-examples">${h.examples.map((ex) => `<li>${formatInlineMarkdown(ex)}</li>`).join("")}</ul>`
                      : ""
                  }
                </div>`;
            }
            if (h.type === "pairs") {
              return `
                <div class="hint-block">
                  ${h.intro ? `<div class="hint-intro">${formatInlineMarkdown(h.intro)}</div>` : ""}
                  <div class="hint-pairs">
                    ${(h.rows || [])
                      .map(
                        ([kw, ex]) => `
                      <div class="hint-pair-row">
                        <span class="hint-pill">${escapeHtml(kw)}</span>
                        <span class="hint-pair-ex">${formatInlineMarkdown(ex)}</span>
                      </div>`
                      )
                      .join("")}
                  </div>
                </div>`;
            }
            if (h.type === "steps") {
              return `
                <div class="hint-block">
                  ${h.intro ? `<div class="hint-intro">${formatInlineMarkdown(h.intro)}</div>` : ""}
                  <ol class="hint-steps">${(h.items || []).map((s) => `<li>${formatInlineMarkdown(s)}</li>`).join("")}</ol>
                </div>`;
            }
            return "";
          };

          const hintsHtml =
            lesson.helpfulHints && lesson.helpfulHints.length
              ? `<div class="callout hints">
                  <div class="callout-title">Helpful Hints</div>
                  <div class="hints-body">${lesson.helpfulHints.map(renderHintBlock).join("")}</div>
                </div>`
              : "";

          const watchOutHtml =
            lesson.watchOut && lesson.watchOut.length
              ? `<div class="callout watchout">
                  <div class="callout-title">Watch Out!</div>
                  <ul>${lesson.watchOut
                    .map((w) => {
                      const htmlW = formatInlineMarkdown(w).replace(
                        /See page 182\.?/gi,
                        '<a href="#" class="open-verbs-link"><strong>Open Irregular Verbs (p.182) &rarr;</strong></a>'
                      );
                      return `<li>${htmlW}</li>`;
                    })
                    .join("")}</ul>
                </div>`
              : "";

      return `
        <section class="lesson-card">
          <div class="lesson-card-header">
            <h2>${escapeHtml(lesson.heading)}</h2>
          </div>
          <div class="lesson-card-body">
            ${formsHtml}
            ${usesHtml}
            ${extraTableHtml}
            ${wordListHtml}
            ${hintsHtml}
            ${watchOutHtml}
          </div>
        </section>`;
    };

    if (inSplit) {
      container.innerHTML = `<div class="lessons-grid">${lessons.map(renderSingleLessonCard).join("")}</div>`;
    } else {
      const hasMultiple = lessons.length > 1;
      const showSingle = hasMultiple && !lf.showAll;
      const stepperHtml = hasMultiple
        ? `<div class="lesson-stepper-bar">
            <div class="lesson-step-pills">
              ${lessons
                .map(
                  (l, idx) =>
                    `<button type="button" class="lesson-step-pill ${!lf.showAll && lf.index === idx ? "active" : ""}" data-lesson-idx="${idx}">
                      <span class="step-num">${idx + 1}</span>
                      <span>${escapeHtml(l.heading)}</span>
                    </button>`
                )
                .join("")}
            </div>
            <button type="button" class="btn-ghost-sm" id="btnToggleShowAllLessons">${lf.showAll ? "Focus 1 at a time" : "Show all"}</button>
          </div>`
        : "";

      const visibleLessons = showSingle ? [lessons[lf.index]] : lessons;
      const nextLesson = showSingle && lf.index < lessons.length - 1 ? lessons[lf.index + 1] : null;
      const prevLesson = showSingle && lf.index > 0 ? lessons[lf.index - 1] : null;

      const footerNavHtml = showSingle
        ? `<div class="lesson-footer-nav">
            <div>
              ${prevLesson ? `<button class="btn btn-secondary" id="btnPrevLesson">&larr; ${escapeHtml(prevLesson.heading)}</button>` : `<button class="btn btn-secondary" id="btnSplitStudy">Split View: Guide + Exercises</button>`}
            </div>
            <span class="lesson-step-counter">Topic ${lf.index + 1} of ${lessons.length}</span>
            <div>
              ${
                nextLesson
                  ? `<button class="btn btn-primary" id="btnNextLesson">Next: ${escapeHtml(nextLesson.heading)} &rarr;</button>`
                  : `<button class="btn btn-primary" id="btnGoToExercises">Practice Unit ${unit.number} Exercises &rarr;</button>`
              }
            </div>
          </div>`
        : `<div class="lesson-footer-nav" style="justify-content:flex-end; gap:10px;">
            <button class="btn btn-secondary" id="btnSplitStudy">Split View: Guide + Exercises</button>
            <button class="btn btn-primary" id="btnGoToExercises">Practice Unit ${unit.number} Exercises &rarr;</button>
          </div>`;

      container.innerHTML = `
        <div class="lesson-focus-wrap">
          ${stepperHtml}
          <div class="lessons-grid">${visibleLessons.map(renderSingleLessonCard).join("")}</div>
          ${footerNavHtml}
        </div>`;

      container.querySelectorAll("[data-lesson-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          lf.index = parseInt(btn.dataset.lessonIdx, 10);
          lf.showAll = false;
          renderGrammarLesson(container, unit, false);
        });
      });

      const toggleAllBtn = document.getElementById("btnToggleShowAllLessons");
      if (toggleAllBtn) {
        toggleAllBtn.addEventListener("click", () => {
          lf.showAll = !lf.showAll;
          renderGrammarLesson(container, unit, false);
        });
      }
      const prevBtn = document.getElementById("btnPrevLesson");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          lf.index = Math.max(0, lf.index - 1);
          renderGrammarLesson(container, unit, false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
      const nextBtn = document.getElementById("btnNextLesson");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          lf.index = Math.min(lessons.length - 1, lf.index + 1);
          renderGrammarLesson(container, unit, false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
    }

    container.querySelectorAll(".open-verbs-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        openVerbsModal();
      });
    });

    const btn = document.getElementById("btnGoToExercises");
    if (btn) {
      btn.addEventListener("click", () => {
        appState.currentUnitTab = "exercises";
        renderUnitView(unit);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    const splitBtn = document.getElementById("btnSplitStudy");
    if (splitBtn) {
      splitBtn.addEventListener("click", () => {
        appState.splitMode = "reference";
        renderUnitView(unit);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ---- Vocabulary Reference Renderer ---- */
  function renderVocabLesson(container, unit, inSplit) {
    const v = unit.vocabulary || {};
    let html = "";
    let secondaryHtml = "";

    if (v.topicVocabulary && v.topicVocabulary.length) {
      html += `
        <section class="vocab-section-card">
          <h2>
            Topic Vocabulary
            <span style="display:inline-flex; align-items:center; gap:10px; font-size:12.5px; color:var(--text-muted); font-weight:500;">
              <span>${v.topicVocabulary.length} words · click a word to expand</span>
              <button type="button" class="btn-ghost-sm" id="btnToggleAllVocab">Expand all</button>
            </span>
          </h2>
          <div class="vocab-grid">
            ${v.topicVocabulary
              .map(
                (item) => `
              <div class="vocab-item-card" tabindex="0" role="button" aria-expanded="false">
                <div class="vocab-word-row">
                  <span style="display:inline-flex; align-items:center; gap:4px; min-width:0;">
                    <span class="vocab-word">${escapeHtml(item.word)}</span>
                    ${renderSpeakBtn(item.word)}
                  </span>
                  <span class="vocab-pos">${escapeHtml(item.pos || "")}</span>
                </div>
                <div class="vocab-details">
                  ${item.ipa ? `<div class="vocab-ipa">${escapeHtml(item.ipa)}</div>` : ""}
                  <div class="vocab-def">${escapeHtml(item.definition || "")}</div>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </section>`;
    }

    if (v.phrasalVerbs && v.phrasalVerbs.length) {
      secondaryHtml += `
        <section class="vocab-section-card">
          <h2>Phrasal Verbs</h2>
          <table class="data-table">
            <thead><tr><th style="width:36%">Phrasal Verb</th><th>Meaning</th></tr></thead>
            <tbody>
              ${v.phrasalVerbs
                .map((p) => `<tr><td><span style="display:inline-flex; align-items:center; gap:5px;"><strong>${escapeHtml(p.verb)}</strong>${renderSpeakBtn(p.verb)}</span></td><td>${escapeHtml(p.meaning)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </section>`;
    }

    if (v.prepositionalPhrases && v.prepositionalPhrases.length) {
      secondaryHtml += `
        <section class="vocab-section-card">
          <h2>Prepositional Phrases</h2>
          <table class="data-table">
            <thead><tr><th style="width:36%">Phrase</th><th>Example</th></tr></thead>
            <tbody>
              ${v.prepositionalPhrases
                .map((p) => `<tr><td><span style="display:inline-flex; align-items:center; gap:5px;"><strong>${escapeHtml(p.phrase)}</strong>${renderSpeakBtn(p.phrase)}</span></td><td>${escapeHtml(p.example || "")}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </section>`;
    }

    if (v.wordFormation && v.wordFormation.length) {
      secondaryHtml += `
        <section class="vocab-section-card">
          <h2>Word Formation</h2>
          <table class="data-table">
            <thead><tr><th style="width:26%">Root Word</th><th>Derived Forms</th></tr></thead>
            <tbody>
              ${v.wordFormation
                .map(
                  (w) => `<tr><td><strong>${escapeHtml(w.root)}</strong></td><td><div class="word-chips">${(w.forms || [])
                    .map((f) => `<span class="word-chip">${escapeHtml(f)}</span>`)
                    .join("")}</div></td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </section>`;
    }

    if (v.wordPatterns && v.wordPatterns.length) {
      const grouped = {};
      v.wordPatterns.forEach((wp) => {
        const cat = wp.category || "other";
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(wp.pattern);
      });
      secondaryHtml += `
        <section class="vocab-section-card">
          <h2>Word Patterns</h2>
          <div class="forms-grid">
            ${Object.entries(grouped)
              .map(
                ([cat, pats]) => `
              <div class="form-box">
                <div class="form-label">${escapeHtml(cat)}</div>
                <div class="word-chips" style="margin-top:6px;">${pats.map((p) => `<span class="word-chip">${escapeHtml(p)}</span>`).join("")}</div>
              </div>`
              )
              .join("")}
          </div>
        </section>`;
    }

    if (secondaryHtml) {
      html += `<div class="vocab-secondary-grid">${secondaryHtml}</div>`;
    }

    if (!inSplit) {
      html += `
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
          <button class="btn btn-secondary" id="btnGoToFlashcards">Study Flashcards</button>
          <button class="btn btn-secondary" id="btnVocabSplit">Split View: Vocab + Exercises</button>
          <button class="btn btn-primary" id="btnGoToVocabEx">Practice Exercises &rarr;</button>
        </div>`;
    }

    container.innerHTML = html;
    // Click-to-expand vocab cards (ignore speaker button clicks)
    const vocabCards = Array.from(container.querySelectorAll(".vocab-item-card"));
    vocabCards.forEach((card) => {
      const toggle = () => {
        const exp = card.classList.toggle("expanded");
        card.setAttribute("aria-expanded", exp ? "true" : "false");
      };
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-speak]")) return;
        toggle();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
    const toggleAllBtn = document.getElementById("btnToggleAllVocab");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        const anyCollapsed = vocabCards.some((c) => !c.classList.contains("expanded"));
        vocabCards.forEach((c) => {
          c.classList.toggle("expanded", anyCollapsed);
          c.setAttribute("aria-expanded", anyCollapsed ? "true" : "false");
        });
        toggleAllBtn.textContent = anyCollapsed ? "Collapse all" : "Expand all";
      });
    }
    const fcBtn = document.getElementById("btnGoToFlashcards");
    if (fcBtn) {
      fcBtn.addEventListener("click", () => {
        appState.currentUnitTab = "flashcards";
        renderUnitView(unit);
      });
    }
    const splitBtn = document.getElementById("btnVocabSplit");
    if (splitBtn) {
      splitBtn.addEventListener("click", () => {
        appState.splitMode = "reference";
        renderUnitView(unit);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    const exBtn = document.getElementById("btnGoToVocabEx");
    if (exBtn) {
      exBtn.addEventListener("click", () => {
        appState.currentUnitTab = "exercises";
        renderUnitView(unit);
      });
    }
  }

  /* ---- Flashcards Builder & Renderer ---- */
  function buildFlashcardsForUnits(units, category = "all") {
    const cards = [];
    units.forEach((u) => {
      const v = u.vocabulary;
      if (!v) return;
      if (category === "all" || category === "topic") {
        (v.topicVocabulary || []).forEach((item) => {
          cards.push({
            id: `${u.id}:topic:${item.word}`,
            unitTitle: `Unit ${u.number}: ${u.title}`,
            category: "Topic Vocabulary",
            front: item.word,
            ipa: item.ipa || "",
            sub: item.pos || "",
            back: item.definition || "",
          });
        });
      }
      if (category === "all" || category === "phrasal") {
        (v.phrasalVerbs || []).forEach((item) => {
          cards.push({
            id: `${u.id}:phrasal:${item.verb}`,
            unitTitle: `Unit ${u.number}: ${u.title}`,
            category: "Phrasal Verb",
            front: item.verb,
            sub: "phrasal verb",
            back: item.meaning || "",
          });
        });
      }
      if (category === "all" || category === "prepositional") {
        (v.prepositionalPhrases || []).forEach((item) => {
          cards.push({
            id: `${u.id}:prep:${item.phrase}`,
            unitTitle: `Unit ${u.number}: ${u.title}`,
            category: "Prepositional Phrase",
            front: item.phrase,
            sub: "prepositional phrase",
            back: item.example || "Use in a sentence",
          });
        });
      }
      if (category === "all" || category === "formation") {
        (v.wordFormation || []).forEach((item) => {
          cards.push({
            id: `${u.id}:form:${item.root}`,
            unitTitle: `Unit ${u.number}: ${u.title}`,
            category: "Word Formation",
            front: item.root.toUpperCase(),
            sub: "root word",
            back: (item.forms || []).join(", "),
          });
        });
      }
    });
    return cards;
  }

  function renderUnitFlashcards(container, unit) {
    if (appState.flashcard.unitId !== unit.id) {
      appState.flashcard.unitId = unit.id;
      appState.flashcard.category = "all";
      appState.flashcard.cards = buildFlashcardsForUnits([unit], "all");
      appState.flashcard.index = 0;
      appState.flashcard.flipped = false;
    }
    renderFlashcardWidget(container, [unit]);
  }

  function renderFlashcardWidget(container, sourceUnits) {
    const fc = appState.flashcard;
    fc.sourceUnits = sourceUnits;
    fc.hostEl = container;
    const card = fc.cards[fc.index];
    const masteredCount = fc.cards.filter((c) => appState.progress.masteredCards[c.id]).length;
    const isMastered = card && appState.progress.masteredCards[card.id];

    const cats = [
      { id: "all", label: "All Cards" },
      { id: "topic", label: "Topic Vocab" },
      { id: "phrasal", label: "Phrasal Verbs" },
      { id: "prepositional", label: "Prepositional Phrases" },
      { id: "formation", label: "Word Formation" },
    ];

    let cardStageHtml = `<div class="vocab-section-card">No flashcards in this category.</div>`;
    if (card && fc.mode === "flip") {
      cardStageHtml = `
        <div class="flashcard ${fc.flipped ? "flipped" : ""}" id="flashcardEl">
          <div class="flashcard-inner">
            <div class="flashcard-face flashcard-front">
              <span class="flashcard-cat">${escapeHtml(card.category)} · ${escapeHtml(card.unitTitle)}</span>
              <div style="display:flex; align-items:center; gap:8px;">
                <div class="flashcard-term">${escapeHtml(card.front)}</div>
                ${renderSpeakBtn(card.front, "Listen (Shortcut: S)")}
              </div>
              ${card.ipa ? `<div class="flashcard-ipa">${escapeHtml(card.ipa)}</div>` : ""}
              ${card.sub ? `<div class="vocab-pos">${escapeHtml(card.sub)}</div>` : ""}
              <div class="flashcard-hint">Click card or press Space to flip</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <span class="flashcard-cat">${escapeHtml(card.category)}</span>
              <div class="flashcard-meaning">${escapeHtml(card.back)}</div>
              <div class="flashcard-hint">${isMastered ? "Marked as mastered ✓" : "Click to flip back"}</div>
            </div>
          </div>
        </div>`;
    } else if (card && fc.mode === "type") {
      const fb = fc.typeFeedback;
      const isSolved = fb && fb.kind === "ok";
      const inputVal = isSolved ? card.front : (fb && fb.typed) || "";
      const inputCls = isSolved ? "rewrite-input correct" : fb && fb.kind === "err" ? "rewrite-input wrong" : "rewrite-input";
      cardStageHtml = `
        <div class="fc-type-box">
          <span class="flashcard-cat">${escapeHtml(card.category)} · ${escapeHtml(card.unitTitle)}</span>
          <div class="flashcard-meaning" style="text-align:center;">${escapeHtml(card.back)}</div>
          ${card.sub ? `<div class="vocab-pos">Hint: ${escapeHtml(card.sub)} · ${escapeHtml(makeHintPattern(card.front.replace(/\([^)]*\)/g, "").trim()))}</div>` : ""}
          <div style="display:flex; gap:8px; width:100%; max-width:420px;">
            <input type="text" id="fcTypeInput" class="${inputCls}" style="margin-top:0;" value="${escapeHtml(inputVal)}" ${isSolved ? "readonly" : ""} placeholder="Type the English word or phrase..." autocomplete="off" />
            <button type="button" class="btn ${isSolved ? "btn-accent" : "btn-primary"} btn-sm" style="height:38px; white-space:nowrap;" id="fcTypeCheck">${isSolved ? "Next &rarr;" : "Check"}</button>
          </div>
          <div class="fc-type-feedback ${fb ? fb.kind : ""}" id="fcTypeFeedback">${fb ? escapeHtml(fb.text) : ""}</div>
        </div>`;
    }

    container.innerHTML = `
      <div class="flashcard-stage">
        <div class="fc-mode-bar">
          <button class="split-btn ${fc.mode === "flip" ? "active" : ""}" data-fc-mode="flip">Flip Cards</button>
          <button class="split-btn ${fc.mode === "type" ? "active" : ""}" data-fc-mode="type">Type to Recall (Spelling)</button>
        </div>
        <div class="flashcard-filters">
          ${cats.map((c) => `<button class="filter-chip ${fc.category === c.id ? "active" : ""}" data-fc-cat="${c.id}">${c.label}</button>`).join("")}
        </div>
        <div style="font-size:13px; color:var(--text-muted); margin-bottom:10px;">
          Card <strong>${fc.cards.length ? fc.index + 1 : 0}</strong> of <strong>${fc.cards.length}</strong> · Mastered: <strong>${masteredCount}/${fc.cards.length}</strong>
        </div>
        ${cardStageHtml}
        ${
          card
            ? `<div class="flashcard-controls">
                <button class="btn btn-secondary btn-sm" id="fcPrev">&larr; Previous</button>
                <button class="btn ${isMastered ? "btn-accent" : "btn-secondary"} btn-sm" id="fcMaster">${isMastered ? "Mastered ✓" : "Mark Mastered"}</button>
                <button class="btn btn-secondary btn-sm" id="fcShuffle">Shuffle</button>
                <button class="btn btn-primary btn-sm" id="fcNext">Next &rarr;</button>
              </div>
              ${
                fc.mode === "flip"
                  ? `<div class="kbd-hint-bar">
                      <span><kbd>Space</kbd> Flip</span>
                      <span><kbd>&larr;</kbd> <kbd>&rarr;</kbd> Navigate</span>
                      <span><kbd>S</kbd> Pronounce</span>
                      <span><kbd>M</kbd> Mastered</span>
                    </div>`
                  : ""
              }`
            : ""
        }
      </div>
    `;

    container.querySelectorAll("[data-fc-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fc.mode = btn.dataset.fcMode;
        fc.typeFeedback = null;
        fc.flipped = false;
        renderFlashcardWidget(container, sourceUnits);
      });
    });

    container.querySelectorAll("[data-fc-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fc.category = btn.dataset.fcCat;
        fc.cards = buildFlashcardsForUnits(sourceUnits, fc.category);
        fc.index = 0;
        fc.flipped = false;
        fc.typeFeedback = null;
        renderFlashcardWidget(container, sourceUnits);
      });
    });

    if (card) {
      const cardEl = document.getElementById("flashcardEl");
      if (cardEl) {
        cardEl.addEventListener("click", (e) => {
          if (e.target.closest("[data-speak]")) return;
          fc.flipped = !fc.flipped;
          cardEl.classList.toggle("flipped", fc.flipped);
        });
        // Touch swipe left/right to navigate flashcards on phone/tablet
        let touchStartX = 0;
        let touchStartY = 0;
        cardEl.addEventListener(
          "touchstart",
          (e) => {
            if (e.touches.length !== 1) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
          },
          { passive: true }
        );
        cardEl.addEventListener(
          "touchend",
          (e) => {
            if (!e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
              if (dx < 0) document.getElementById("fcNext")?.click();
              else document.getElementById("fcPrev")?.click();
            }
          },
          { passive: true }
        );
      }

      const typeInput = document.getElementById("fcTypeInput");
      if (typeInput) {
        const isSolved = fc.typeFeedback && fc.typeFeedback.kind === "ok";
        typeInput.focus();
        if (!isSolved && typeInput.value) typeInput.select();
        const goNextCard = () => {
          fc.index = (fc.index + 1) % fc.cards.length;
          fc.flipped = false;
          fc.typeFeedback = null;
          renderFlashcardWidget(container, sourceUnits);
        };
        const checkTyped = () => {
          if (isSolved) {
            goNextCard();
            return;
          }
          const expectedClean = card.front.replace(/\([^)]*\)/g, "").trim();
          const ok = checkMatches(typeInput.value, [card.front, expectedClean]);
          if (ok) {
            fc.typeFeedback = { kind: "ok", text: `Correct! "${card.front}" ✓ · Press Enter for next card` };
            speakText(card.front);
            appState.progress.masteredCards[card.id] = true;
            saveProgress();
          } else {
            fc.typeFeedback = { kind: "err", typed: typeInput.value, text: `Not quite — Answer: "${card.front}"` };
          }
          renderFlashcardWidget(container, sourceUnits);
        };
        document.getElementById("fcTypeCheck").addEventListener("click", checkTyped);
        typeInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            checkTyped();
          }
        });
      }

      document.getElementById("fcPrev").addEventListener("click", () => {
        fc.index = (fc.index - 1 + fc.cards.length) % fc.cards.length;
        fc.flipped = false;
        fc.typeFeedback = null;
        renderFlashcardWidget(container, sourceUnits);
      });
      document.getElementById("fcNext").addEventListener("click", () => {
        fc.index = (fc.index + 1) % fc.cards.length;
        fc.flipped = false;
        fc.typeFeedback = null;
        renderFlashcardWidget(container, sourceUnits);
      });
      document.getElementById("fcShuffle").addEventListener("click", () => {
        for (let i = fc.cards.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [fc.cards[i], fc.cards[j]] = [fc.cards[j], fc.cards[i]];
        }
        fc.index = 0;
        fc.flipped = false;
        fc.typeFeedback = null;
        showToast("Flashcards shuffled!");
        renderFlashcardWidget(container, sourceUnits);
      });
      document.getElementById("fcMaster").addEventListener("click", () => {
        if (appState.progress.masteredCards[card.id]) {
          delete appState.progress.masteredCards[card.id];
        } else {
          appState.progress.masteredCards[card.id] = true;
        }
        saveProgress();
        renderFlashcardWidget(container, sourceUnits);
      });
    }
  }

  /* ---- Interactive Exercises Renderer ---- */
  function getExercisePdfPage(unit, ex, exIndex) {
    if (ex && ex.imageRef) {
      const n = parseInt(String(ex.imageRef).replace(/\D/g, ""), 10);
      if (n) return n;
    }
    const pages = unit.pdfPages || [];
    if (!pages.length) return 1;
    // For grammar & vocabulary units, page[0] is the reference page and remaining pages are exercises
    const exPages = unit.type === "review" || pages.length <= 1 ? pages : pages.slice(1);
    const totalEx = Math.max(1, (unit.exercises || []).length);
    const idx = Math.min(exPages.length - 1, Math.floor((exIndex / totalEx) * exPages.length));
    return exPages[idx];
  }

  function renderExercisesList(container, unit, showCompanionPage = true) {
    const exercises = unit.exercises || [];
    if (!exercises.length) {
      container.innerHTML = `<div class="exercise-card">No exercises found for this unit.</div>`;
      return;
    }

    const cardsHtml = exercises
      .map((ex, idx) => renderSingleExerciseCard(unit, ex, getExercisePdfPage(unit, ex, idx)))
      .join("");

    const hasPages = showCompanionPage && unit.pdfPages && unit.pdfPages.length > 0;
    if (!hasPages) {
      container.innerHTML = `<div class="exercises-grid">${cardsHtml}</div>`;
      bindExerciseInteractions(container, unit);
      return;
    }

    const initialPage = getExercisePdfPage(unit, exercises[0], 0);
    const unitPages = unit.pdfPages;

    container.innerHTML = `
      <div class="exercises-with-page">
        <div class="exercises-grid" id="exercisesColumn">${cardsHtml}</div>
        <aside class="exercise-page-aside" id="exercisePageAside">
          <div class="exercise-page-aside-header">
            <div>
              <div class="exercise-page-aside-title" id="asidePageTitle">Exercise ${escapeHtml(exercises[0].letter)} · Book Scan</div>
              <div class="exercise-page-aside-sub" id="asidePageSub">PDF Page ${initialPage}</div>
            </div>
            <div style="display:flex; gap:5px;">
              <button type="button" class="btn-ghost-sm" id="asidePrevPage" title="Previous page">&larr;</button>
              <button type="button" class="btn-ghost-sm" id="asideNextPage" title="Next page">&rarr;</button>
              <button type="button" class="btn-ghost-sm" id="asideZoomPage" title="Open full size">Zoom</button>
            </div>
          </div>
          <div class="exercise-page-aside-body">
            <img id="asidePageImg" src="${pageImagePath(initialPage)}" alt="Corresponding Destination B1 book page" />
          </div>
        </aside>
      </div>`;

    bindExerciseInteractions(document.getElementById("exercisesColumn"), unit);

    let currentAsidePage = initialPage;
    const setAsidePage = (pageNum, exLetter) => {
      if (!pageNum) return;
      currentAsidePage = pageNum;
      const img = document.getElementById("asidePageImg");
      const titleEl = document.getElementById("asidePageTitle");
      const subEl = document.getElementById("asidePageSub");
      if (img && img.getAttribute("src") !== pageImagePath(pageNum)) {
        img.src = pageImagePath(pageNum);
      }
      if (titleEl) {
        titleEl.textContent = exLetter ? `Exercise ${exLetter} · Book Scan` : `${unit.title} · Book Scan`;
      }
      if (subEl) subEl.textContent = `PDF Page ${pageNum}`;
    };

    const imgEl = document.getElementById("asidePageImg");
    if (imgEl) imgEl.addEventListener("click", () => openPageModal(currentAsidePage, `${unit.title} — PDF Page ${currentAsidePage}`));
    document.getElementById("asideZoomPage").addEventListener("click", () =>
      openPageModal(currentAsidePage, `${unit.title} — PDF Page ${currentAsidePage}`)
    );
    document.getElementById("asidePrevPage").addEventListener("click", () => {
      const idx = unitPages.indexOf(currentAsidePage);
      const next = idx > 0 ? unitPages[idx - 1] : Math.max(1, currentAsidePage - 1);
      setAsidePage(next, null);
    });
    document.getElementById("asideNextPage").addEventListener("click", () => {
      const idx = unitPages.indexOf(currentAsidePage);
      const next = idx >= 0 && idx < unitPages.length - 1 ? unitPages[idx + 1] : Math.min(getTotalPdfPages(), currentAsidePage + 1);
      setAsidePage(next, null);
    });

    // Auto-sync right-side scanned page as user scrolls or focuses an exercise
    const exCol = document.getElementById("exercisesColumn");
    exCol.addEventListener("focusin", (e) => {
      const card = e.target.closest(".exercise-card");
      if (card && card.dataset.exPage) {
        setAsidePage(parseInt(card.dataset.exPage, 10), card.dataset.exLetter);
      }
    });
    exCol.addEventListener("click", (e) => {
      const card = e.target.closest(".exercise-card");
      if (card && card.dataset.exPage) {
        setAsidePage(parseInt(card.dataset.exPage, 10), card.dataset.exLetter);
      }
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((en) => en.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (visible && visible.target.dataset.exPage) {
            setAsidePage(parseInt(visible.target.dataset.exPage, 10), visible.target.dataset.exLetter);
          }
        },
        { rootMargin: "-15% 0px -45% 0px", threshold: [0.15, 0.4, 0.7] }
      );
      exCol.querySelectorAll(".exercise-card").forEach((c) => observer.observe(c));
    }
  }

  function renderSingleExerciseCard(unit, ex, mappedPage) {
    const key = getExerciseKey(unit.id, ex.letter);
    const saved = appState.progress.exercises[key] || { values: {}, checked: false, score: 0 };
    const total = getExerciseItemCount(ex);
    const scoreText = saved.checked ? `Score: ${saved.score} / ${total}` : `${total} items`;
    const isPerfect = saved.checked && saved.score === total;

    const wordBankHtml =
      ex.wordBank && ex.wordBank.length
        ? `<div class="word-bank">
            <span class="word-bank-label">Word Bank:</span>
            ${ex.wordBank.map((w) => `<button type="button" class="bank-chip" data-bank-word="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join("")}
          </div>`
        : "";

    let bodyHtml = "";
    if (ex.type === "fill-blank") bodyHtml = renderFillBlankBody(ex, saved, key);
    else if (ex.type === "choice") bodyHtml = renderChoiceBody(ex, saved);
    else if (ex.type === "rewrite") bodyHtml = renderRewriteBody(ex, saved, key);
    else if (ex.type === "passage-fill") bodyHtml = renderPassageFillBody(ex, saved, key);
    else if (ex.type === "match") bodyHtml = renderMatchBody(ex, saved);
    else if (ex.type === "passage-error") bodyHtml = renderPassageErrorBody(ex, saved, key);

    const firstPage = mappedPage || ex.imageRef || (unit.pdfPages && unit.pdfPages[0]);
    const supportsHint = ["fill-blank", "rewrite", "passage-fill", "passage-error"].includes(ex.type) && !ex.openEnded;

    return `
      <section class="exercise-card" data-ex-key="${escapeHtml(key)}" data-ex-letter="${escapeHtml(ex.letter)}" data-ex-page="${escapeHtml(firstPage || "")}">
        <div class="exercise-header">
          <div class="exercise-title-group">
            <span class="exercise-letter">${escapeHtml(ex.letter)}</span>
            <div>
              ${ex.section ? `<div class="exercise-section-tag">${escapeHtml(ex.section)}</div>` : ""}
              <h3 class="exercise-instruction">${escapeHtml(ex.instruction)}</h3>
            </div>
          </div>
          <span class="exercise-score-pill ${isPerfect ? "perfect" : ""}" data-score-pill>${escapeHtml(scoreText)}</span>
        </div>
        ${wordBankHtml}
        ${bodyHtml}
        <div class="exercise-actions">
          <div class="exercise-actions-left">
            <button type="button" class="btn btn-primary btn-sm" data-action="check">Check Answers</button>
            ${supportsHint ? `<button type="button" class="btn btn-secondary btn-sm" data-action="hint" title="Reveal a letter-pattern clue for the next unanswered blank">Hint</button>` : ""}
            <button type="button" class="btn btn-secondary btn-sm" data-action="reveal">Show Answers</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="reset">Reset</button>
          </div>
          ${firstPage ? `<button type="button" class="btn btn-secondary btn-sm" data-zoom-page="${escapeHtml(firstPage)}">View Book Page</button>` : ""}
        </div>
      </section>
    `;
  }

  function renderFillBlankBody(ex, saved, exKey) {
    return `<div class="question-list">
      ${(ex.items || [])
        .map((item) => {
          const blanks = item.answers || [];
          if (item.example) {
            let blankIdx = 0;
            const parts = escapeHtml(item.prompt).split("___");
            let rendered = parts[0];
            for (let i = 1; i < parts.length; i++) {
              const sample = (blanks[blankIdx] && blanks[blankIdx][0]) || "";
              rendered += `<span class="example-answer-inline">${escapeHtml(sample)}</span>`;
              blankIdx++;
              rendered += parts[i];
            }
            const hintHtml = item.hint ? `<span class="hint-tag">${escapeHtml(item.hint)}</span>` : "";
            return `
              <div class="question-row is-example">
                <span class="q-num">${item.num}.</span>
                <div class="q-body"><span class="example-badge">Example</span>${rendered}${hintHtml}</div>
              </div>`;
          }
          let blankIdx = 0;
          const parts = escapeHtml(item.prompt).split("___");
          let rendered = parts[0];
          const itemHintClues = [];
          for (let i = 1; i < parts.length; i++) {
            const fieldId = `${item.num}_${blankIdx}`;
            const val = (saved.values && saved.values[fieldId]) || "";
            const cls = saved.checked
              ? checkMatches(val, blanks[blankIdx] || [])
                ? "correct"
                : "wrong"
              : "";
            if (appState.hintsShown[`${exKey}::${fieldId}`] && blanks[blankIdx] && blanks[blankIdx][0]) {
              itemHintClues.push(makeHintPattern(blanks[blankIdx][0]));
            }
            rendered += `<input type="text" class="inline-input ${cls}" data-field="${fieldId}" value="${escapeHtml(val)}" placeholder="..." autocomplete="off" />`;
            blankIdx++;
            rendered += parts[i];
          }
          const hintHtml = item.hint ? `<span class="hint-tag">${escapeHtml(item.hint)}</span>` : "";
          const clueHtml = !saved.checked && itemHintClues.length ? `<span class="hint-reveal">${escapeHtml(itemHintClues.join(" / "))}</span>` : "";
          const rowCorrect =
            saved.checked &&
            blanks.length > 0 &&
            blanks.every((b, idx) => checkMatches((saved.values && saved.values[`${item.num}_${idx}`]) || "", b));
          const rowCls = saved.checked ? (rowCorrect ? "is-correct" : "is-wrong") : "";
          const revealHtml =
            saved.checked && !rowCorrect
              ? `<span class="answer-reveal">&rarr; ${escapeHtml(blanks.map((b) => b[0]).join(" / "))}</span>`
              : "";

          return `
            <div class="question-row ${rowCls}">
              <span class="q-num">${item.num}.</span>
              <div class="q-body">${rendered}${hintHtml}${clueHtml}${revealHtml}</div>
            </div>`;
        })
        .join("")}
    </div>`;
  }

  function renderChoiceBody(ex, saved) {
    return `<div class="question-list">
      ${(ex.items || [])
        .map((item) => {
          if (item.example) {
            const sample = (item.answers && item.answers[0]) || "";
            const kwHtml = item.keyword ? `<span class="keyword-badge">${escapeHtml(item.keyword)}</span>` : "";
            return `
              <div class="question-row is-example">
                <span class="q-num">${item.num}.</span>
                <div class="q-body">
                  <div><span class="example-badge">Example</span>${formatInlineMarkdown(item.prompt)}${kwHtml}</div>
                  <div class="example-answer-line">${escapeHtml(item.prefix ? `${item.prefix} ${sample} ${item.suffix || ""}`.trim() : sample)}</div>
                </div>
              </div>`;
          }
          const fieldId = `${item.num}`;
          const chosen = (saved.values && saved.values[fieldId]) || "";
          const isCorrect = saved.checked && normalizeAnswer(chosen) === normalizeAnswer(item.answer);
          const rowCls = saved.checked ? (isCorrect ? "is-correct" : "is-wrong") : "";
          const promptHtml = formatInlineMarkdown(item.prompt).replace(/___/g, '<strong style="color:var(--primary)">_____</strong>');

          const optionsHtml = (item.options || [])
            .map((opt) => {
              let cls = "choice-btn";
              if (chosen === opt) cls += " selected";
              if (saved.checked) {
                if (normalizeAnswer(opt) === normalizeAnswer(item.answer)) cls += " correct";
                else if (chosen === opt) cls += " wrong";
              }
              return `<button type="button" class="${cls}" data-choice-field="${fieldId}" data-choice-val="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
            })
            .join("");

          return `
            <div class="question-row ${rowCls}">
              <span class="q-num">${item.num}.</span>
              <div class="q-body">
                <div>${promptHtml}</div>
                <div class="choice-options">${optionsHtml}</div>
              </div>
            </div>`;
        })
        .join("")}
    </div>`;
  }

  function renderRewriteBody(ex, saved, exKey) {
    const passageHtml = ex.passage
      ? `<div class="passage-box" style="margin-bottom:14px;">
          ${ex.title ? `<h4 class="passage-title">${escapeHtml(ex.title)}</h4>` : ""}
          ${escapeHtml(ex.passage).replace(/\n/g, "<br><br>")}
        </div>`
      : "";

    return (
      passageHtml +
      `<div class="question-list">
      ${(ex.items || [])
        .map((item) => {
          if (item.example) {
            const sample = (item.answers && item.answers[0]) || "";
            const kwHtml = item.keyword ? `<span class="keyword-badge">${escapeHtml(item.keyword)}</span>` : "";
            return `
              <div class="question-row is-example">
                <span class="q-num">${item.num}.</span>
                <div class="q-body">
                  <div><span class="example-badge">Example</span>${formatInlineMarkdown(item.prompt)}${kwHtml}</div>
                  <div class="example-answer-line">${escapeHtml(item.prefix ? `${item.prefix} ${sample} ${item.suffix || ""}`.trim() : sample)}</div>
                </div>
              </div>`;
          }
          const fieldId = `${item.num}`;
          const val = (saved.values && saved.values[fieldId]) || "";
          const isCorrect = saved.checked && (ex.openEnded ? val.trim().length > 0 : checkMatches(val, item.answers || [], item));
          const rowCls = saved.checked ? (isCorrect ? "is-correct" : "is-wrong") : "";
          const inputCls = saved.checked ? (isCorrect ? "correct" : "wrong") : "";
          const kwHtml = item.keyword ? `<span class="keyword-badge">${escapeHtml(item.keyword)}</span>` : "";
          const clueHtml =
            !saved.checked && appState.hintsShown[`${exKey}::${fieldId}`] && item.answers && item.answers[0]
              ? `<div class="hint-reveal" style="margin-left:0; margin-top:4px;">Hint: ${escapeHtml(makeHintPattern(item.answers[0]))}</div>`
              : "";

          const hasPrefixSuffix = item.prefix || item.suffix;
          const inputBlock = hasPrefixSuffix
            ? `<div style="margin-top:6px;">
                <span>${escapeHtml(item.prefix || "")}</span>
                <input type="text" class="inline-input ${inputCls}" style="min-width:200px;" data-field="${fieldId}" value="${escapeHtml(val)}" placeholder="Type your answer..." autocomplete="off" />
                <span>${escapeHtml(item.suffix || "")}</span>
              </div>`
            : `<input type="text" class="rewrite-input ${inputCls}" data-field="${fieldId}" value="${escapeHtml(val)}" placeholder="Write your answer here..." autocomplete="off" />`;

          const revealHtml =
            saved.checked && (!isCorrect || ex.openEnded)
              ? `<div class="answer-reveal" style="margin-left:0; margin-top:4px;">${ex.openEnded ? "Sample answer: " : "Answer: "}${escapeHtml((item.answers || [])[0] || "")}</div>`
              : "";

          return `
            <div class="question-row ${rowCls}">
              <span class="q-num">${item.num}.</span>
              <div class="q-body">
                <div>${formatInlineMarkdown(item.prompt)}${kwHtml}</div>
                ${inputBlock}
                ${clueHtml}
                ${revealHtml}
              </div>
            </div>`;
        })
        .join("")}
    </div>`
    );
  }

  function renderPassageFillBody(ex, saved, exKey) {
    const blanksByNum = Object.fromEntries((ex.blanks || []).map((b) => [String(b.num), b]));
    let htmlPassage = escapeHtml(ex.passage || "").replace(/\n/g, "<br><br>");

    htmlPassage = htmlPassage.replace(/\((\d+)\)\s*___/g, (_, numStr) => {
      const b = blanksByNum[numStr];
      const fieldId = numStr;
      const val = (saved.values && saved.values[fieldId]) || "";
      const ok = saved.checked && b && checkMatches(val, b.answers || []);
      const cls = saved.checked ? (ok ? "correct" : "wrong") : "";
      const hint = b && b.hint ? `<span class="hint-tag">${escapeHtml(b.hint)}</span>` : "";
      const clue = !saved.checked && appState.hintsShown[`${exKey}::${fieldId}`] && b && b.answers && b.answers[0]
        ? `<span class="hint-reveal">${escapeHtml(makeHintPattern(b.answers[0]))}</span>`
        : "";
      const rev = saved.checked && !ok && b ? `<span class="answer-reveal">(${escapeHtml((b.answers || [])[0] || "")})</span>` : "";
      return `<strong>(${numStr})</strong> <input type="text" class="inline-input ${cls}" style="min-width:110px;" data-field="${fieldId}" value="${escapeHtml(val)}" autocomplete="off" />${hint}${clue}${rev}`;
    });

    return `
      <div class="passage-box">
        ${ex.title ? `<h4 class="passage-title">${escapeHtml(ex.title)}</h4>` : ""}
        <div>${htmlPassage}</div>
      </div>`;
  }

  function renderMatchBody(ex, saved) {
    const rightOpts = ex.right || [];
    const leftHtml = (ex.left || [])
      .map((item) => {
        const fieldId = String(item.num);
        const val = (saved.values && saved.values[fieldId]) || "";
        const expected = (ex.answers && ex.answers[fieldId]) || "";
        const ok = saved.checked && val === expected;
        const rowCls = saved.checked ? (ok ? "is-correct" : "is-wrong") : "";
        return `
          <div class="match-row ${rowCls}">
            <span><strong>${item.num}.</strong> ${escapeHtml(item.text)}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <select class="match-select" data-match-field="${fieldId}">
                <option value="">—</option>
                ${rightOpts.map((r) => `<option value="${escapeHtml(r.key)}" ${val === r.key ? "selected" : ""}>${escapeHtml(r.key)}</option>`).join("")}
              </select>
              ${saved.checked && !ok ? `<span class="answer-reveal">${escapeHtml(expected)}</span>` : ""}
            </div>
          </div>`;
      })
      .join("");

    const rightHtml = `
      <div class="match-right-card">
        ${rightOpts.map((r) => `<div class="match-right-item"><span class="match-key">${escapeHtml(r.key)}</span>${escapeHtml(r.text)}</div>`).join("")}
      </div>`;

    return `<div class="match-grid"><div>${leftHtml}</div>${rightHtml}</div>`;
  }

  function renderPassageErrorBody(ex, saved, exKey) {
    return `
      <div class="passage-box" style="margin-bottom:14px;">
        ${escapeHtml(ex.passage || "")}
      </div>
      <div class="question-list">
        ${(ex.items || [])
          .map((item) => {
            if (item.example) {
              const sample = (item.answers && item.answers[0]) || "";
              return `
                <div class="question-row is-example">
                  <span class="q-num">${item.num}.</span>
                  <div class="q-body">
                    <span class="example-badge">Example</span>
                    <span style="color:var(--text-muted); margin-right:8px;">${escapeHtml(item.wrong)}</span>
                    &rarr;
                    <span class="example-answer-inline">${escapeHtml(sample)}</span>
                  </div>
                </div>`;
            }
            const fieldId = `${item.num}`;
            const val = (saved.values && saved.values[fieldId]) || "";
            const ok = saved.checked && checkMatches(val, item.answers || []);
            const rowCls = saved.checked ? (ok ? "is-correct" : "is-wrong") : "";
            const inputCls = saved.checked ? (ok ? "correct" : "wrong") : "";
            const clue = !saved.checked && appState.hintsShown[`${exKey}::${fieldId}`] && item.answers && item.answers[0]
              ? `<span class="hint-reveal">${escapeHtml(makeHintPattern(item.answers[0]))}</span>`
              : "";
            const rev = saved.checked && !ok ? `<span class="answer-reveal">&rarr; ${escapeHtml((item.answers || [])[0] || "")}</span>` : "";
            return `
              <div class="question-row ${rowCls}">
                <span class="q-num">${item.num}.</span>
                <div class="q-body">
                  <span style="color:var(--danger); text-decoration:line-through; margin-right:8px;">${escapeHtml(item.wrong)}</span>
                  &rarr;
                  <input type="text" class="inline-input ${inputCls}" data-field="${fieldId}" value="${escapeHtml(val)}" placeholder="correct form" autocomplete="off" />
                  ${clue}${rev}
                </div>
              </div>`;
          })
          .join("")}
      </div>`;
  }

  function updateWordBankUsedState(card) {
    const chips = card.querySelectorAll(".bank-chip");
    if (!chips.length) return;
    const entered = Array.from(card.querySelectorAll("input[data-field]"))
      .map((i) => normalizeAnswer(i.value))
      .filter(Boolean);
    chips.forEach((chip) => {
      const w = normalizeAnswer(chip.dataset.bankWord);
      const stem = w.length >= 4 ? w.slice(0, Math.max(3, w.length - 1)) : w;
      const isUsed = entered.some((val) => {
        const tokens = val.split(/\s+/);
        return val === w || tokens.includes(w) || (stem.length >= 3 && tokens.some((t) => t.startsWith(stem)));
      });
      chip.classList.toggle("used", isUsed);
    });
  }

  function bindExerciseInteractions(container, unit) {
    const exByLetter = Object.fromEntries((unit.exercises || []).map((e) => [e.letter, e]));

    // Initial word bank used state per card
    container.querySelectorAll(".exercise-card").forEach(updateWordBankUsedState);

    // Track active text input + Enter-to-advance + smart word bank updates
    container.querySelectorAll("input[data-field]").forEach((inp) => {
      inp.addEventListener("focus", () => {
        appState.activeInputEl = inp;
      });
      inp.addEventListener("input", () => {
        const card = inp.closest(".exercise-card");
        const key = card.dataset.exKey;
        if (!appState.progress.exercises[key]) appState.progress.exercises[key] = { values: {}, checked: false, score: 0 };
        appState.progress.exercises[key].values[inp.dataset.field] = inp.value;
        appState.progress.exercises[key].checked = false;
        saveProgress();
        updateWordBankUsedState(card);
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        const card = inp.closest(".exercise-card");
        const inputs = Array.from(card.querySelectorAll("input[data-field]"));
        const idx = inputs.indexOf(inp);
        if (idx >= 0 && idx < inputs.length - 1) {
          inputs[idx + 1].focus();
        } else {
          const checkBtn = card.querySelector('[data-action="check"]');
          if (checkBtn) checkBtn.click();
        }
      });
    });

    // Word bank chips
    container.querySelectorAll(".bank-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const card = chip.closest(".exercise-card");
        let target = appState.activeInputEl && card.contains(appState.activeInputEl) ? appState.activeInputEl : null;
        if (!target) {
          target = Array.from(card.querySelectorAll("input[data-field]")).find((i) => !i.value.trim()) || card.querySelector("input[data-field]");
        }
        if (target) {
          target.value = chip.dataset.bankWord;
          target.dispatchEvent(new Event("input", { bubbles: true }));
          target.focus();
        }
      });
    });

    // Choice buttons
    container.querySelectorAll("[data-choice-field]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".exercise-card");
        const key = card.dataset.exKey;
        const field = btn.dataset.choiceField;
        const val = btn.dataset.choiceVal;
        if (!appState.progress.exercises[key]) appState.progress.exercises[key] = { values: {}, checked: false, score: 0 };
        appState.progress.exercises[key].values[field] = val;
        appState.progress.exercises[key].checked = false;
        saveProgress();
        card.querySelectorAll(`[data-choice-field="${field}"]`).forEach((b) => {
          b.classList.remove("selected", "correct", "wrong");
          if (b === btn) b.classList.add("selected");
        });
      });
    });

    // Match selects
    container.querySelectorAll("[data-match-field]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const card = sel.closest(".exercise-card");
        const key = card.dataset.exKey;
        if (!appState.progress.exercises[key]) appState.progress.exercises[key] = { values: {}, checked: false, score: 0 };
        appState.progress.exercises[key].values[sel.dataset.matchField] = sel.value;
        appState.progress.exercises[key].checked = false;
        saveProgress();
      });
    });

    // Zoom page buttons
    container.querySelectorAll("[data-zoom-page]").forEach((el) => {
      el.addEventListener("click", () => openPageModal(el.dataset.zoomPage, `${unit.title} — Original Page`));
    });

    // Check / Hint / Reveal / Reset buttons
    container.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".exercise-card");
        const letter = card.dataset.exLetter;
        const key = card.dataset.exKey;
        const ex = exByLetter[letter];
        if (!ex) return;

        const action = btn.dataset.action;
        if (!appState.progress.exercises[key]) appState.progress.exercises[key] = { values: {}, checked: false, score: 0 };
        const state = appState.progress.exercises[key];

        if (action === "reset") {
          delete appState.progress.exercises[key];
          Object.keys(appState.hintsShown).forEach((hk) => {
            if (hk.startsWith(`${key}::`)) delete appState.hintsShown[hk];
          });
          saveProgress();
          rerenderSingleCard(card, unit, ex);
          showToast(`Exercise ${letter} reset`);
          return;
        }

        if (action === "hint") {
          const inputs = Array.from(card.querySelectorAll("input[data-field]"));
          const nextUnanswered =
            inputs.find((inp) => !inp.value.trim() && !appState.hintsShown[`${key}::${inp.dataset.field}`]) ||
            inputs.find((inp) => !appState.hintsShown[`${key}::${inp.dataset.field}`]);
          if (nextUnanswered) {
            appState.hintsShown[`${key}::${nextUnanswered.dataset.field}`] = true;
            state.checked = false;
            rerenderSingleCard(card, unit, ex);
            showToast("Revealed a letter-pattern hint!");
          } else {
            showToast("All hints for this exercise are already shown.");
          }
          return;
        }

        if (action === "reveal") {
          fillCorrectAnswers(ex, state);
          state.checked = true;
          state.score = getExerciseItemCount(ex);
          saveProgress();
          rerenderSingleCard(card, unit, ex);
          showToast(`Showing answers for Exercise ${letter}`);
          return;
        }

        if (action === "check") {
          const score = gradeExercise(ex, state.values || {}, unit);
          const total = getExerciseItemCount(ex);
          state.checked = true;
          state.score = score;
          saveProgress();
          rerenderSingleCard(card, unit, ex);
          renderSidebar();
          const missed = total - score;
          showToast(
            missed > 0
              ? `Exercise ${letter}: ${score}/${total} correct · ${missed} saved to Mistakes`
              : `Exercise ${letter}: Perfect ${score}/${total}!`
          );
        }
      });
    });
  }

  function rerenderSingleCard(cardEl, unit, ex) {
    const wrapper = document.createElement("div");
    const mappedPage = cardEl.dataset.exPage ? parseInt(cardEl.dataset.exPage, 10) : null;
    wrapper.innerHTML = renderSingleExerciseCard(unit, ex, mappedPage);
    const newCard = wrapper.firstElementChild;
    cardEl.replaceWith(newCard);
    bindExerciseInteractions(newCard.parentElement, unit);
  }

  function gradeExercise(ex, values, unit) {
    let score = 0;
    const unitLabel = unit ? (unit.type === "review" ? `Review ${unit.number}` : `Unit ${unit.number}: ${unit.title}`) : "";
    const unitId = unit ? unit.id : "";

    if (ex.type === "fill-blank") {
      (ex.items || []).forEach((item) => {
        if (item.example) return;
        const blanks = item.answers || [];
        const ok = blanks.length > 0 && blanks.every((b, idx) => checkMatches(values[`${item.num}_${idx}`] || "", b));
        const mid = `${unitId}::${ex.letter}::${item.num}`;
        if (ok) {
          score++;
          clearMistake(mid);
        } else if (blanks.length === 1 && unitId) {
          recordMistake(mid, {
            kind: "input",
            unitId,
            unitLabel: `${unitLabel} · Ex ${ex.letter}`,
            instruction: ex.instruction,
            prompt: item.prompt,
            hint: item.hint || (ex.wordBank ? `Box: ${ex.wordBank.join(", ")}` : ""),
            answers: blanks[0],
            lastWrong: values[`${item.num}_0`] || "",
          });
        }
      });
    } else if (ex.type === "choice") {
      (ex.items || []).forEach((item) => {
        const ok = normalizeAnswer(values[`${item.num}`] || "") === normalizeAnswer(item.answer);
        const mid = `${unitId}::${ex.letter}::${item.num}`;
        if (ok) {
          score++;
          clearMistake(mid);
        } else if (unitId) {
          recordMistake(mid, {
            kind: "choice",
            unitId,
            unitLabel: `${unitLabel} · Ex ${ex.letter}`,
            instruction: ex.instruction,
            prompt: item.prompt,
            options: item.options,
            answer: item.answer,
            lastWrong: values[`${item.num}`] || "",
          });
        }
      });
    } else if (ex.type === "rewrite") {
      (ex.items || []).forEach((item) => {
        if (item.example) return;
        const val = values[`${item.num}`] || "";
        const ok = ex.openEnded ? val.trim().length > 0 : checkMatches(val, item.answers || [], item);
        const mid = `${unitId}::${ex.letter}::${item.num}`;
        if (ok) {
          score++;
          clearMistake(mid);
        } else if (!ex.openEnded && unitId) {
          const fullPrompt = item.prefix || item.suffix
            ? `${item.prompt} → ${item.prefix || ""} ___ ${item.suffix || ""}`.trim()
            : item.prompt;
          recordMistake(mid, {
            kind: "input",
            unitId,
            unitLabel: `${unitLabel} · Ex ${ex.letter}`,
            instruction: ex.instruction,
            prompt: fullPrompt,
            hint: item.keyword ? `Keyword: ${item.keyword}` : "",
            answers: item.answers || [],
            lastWrong: val,
          });
        }
      });
    } else if (ex.type === "passage-fill") {
      (ex.blanks || []).forEach((b) => {
        if (checkMatches(values[String(b.num)] || "", b.answers || [])) score++;
      });
    } else if (ex.type === "match") {
      (ex.left || []).forEach((item) => {
        const key = String(item.num);
        if ((values[key] || "") === ((ex.answers && ex.answers[key]) || "")) score++;
      });
    } else if (ex.type === "passage-error") {
      (ex.items || []).forEach((item) => {
        if (item.example) return;
        const ok = checkMatches(values[`${item.num}`] || "", item.answers || []);
        const mid = `${unitId}::${ex.letter}::${item.num}`;
        if (ok) {
          score++;
          clearMistake(mid);
        } else if (unitId) {
          recordMistake(mid, {
            kind: "input",
            unitId,
            unitLabel: `${unitLabel} · Ex ${ex.letter}`,
            instruction: ex.instruction,
            prompt: `Fix: "${item.wrong}"`,
            hint: "",
            answers: item.answers || [],
            lastWrong: values[`${item.num}`] || "",
          });
        }
      });
    }
    return score;
  }

  function fillCorrectAnswers(ex, state) {
    state.values = {};
    if (ex.type === "fill-blank") {
      (ex.items || []).forEach((item) => {
        (item.answers || []).forEach((b, idx) => {
          state.values[`${item.num}_${idx}`] = b[0] || "";
        });
      });
    } else if (ex.type === "choice") {
      (ex.items || []).forEach((item) => {
        state.values[`${item.num}`] = item.answer || "";
      });
    } else if (ex.type === "rewrite" || ex.type === "passage-error") {
      (ex.items || []).forEach((item) => {
        state.values[`${item.num}`] = (item.answers || [])[0] || "";
      });
    } else if (ex.type === "passage-fill") {
      (ex.blanks || []).forEach((b) => {
        state.values[String(b.num)] = (b.answers || [])[0] || "";
      });
    } else if (ex.type === "match") {
      Object.entries(ex.answers || {}).forEach(([k, v]) => {
        state.values[k] = v;
      });
    }
  }

  /* ---- Original Pages Gallery ---- */
  function renderOriginalPages(container, unit) {
    const pages = unit.pdfPages || [];
    container.innerHTML = `
      <div class="pages-grid">
        ${pages
          .map(
            (p) => `
          <div class="page-thumb-card" data-open-page="${p}">
            <img src="${pageImagePath(p)}" alt="PDF Page ${p}" loading="lazy" />
            <div class="page-thumb-cap">PDF Page ${p} · Click to enlarge</div>
          </div>`
          )
          .join("")}
      </div>`;
    container.querySelectorAll("[data-open-page]").forEach((el) => {
      el.addEventListener("click", () => openPageModal(el.dataset.openPage, `${unit.title} — PDF Page ${el.dataset.openPage}`));
    });
  }

  /* ---- Vocab Bank View (All Units) ---- */
  function renderVocabBank() {
    const main = document.getElementById("mainContent");
    const vocabUnits = appState.units.filter((u) => u.type === "vocabulary");

    if (appState.flashcard.unitId !== "ALL") {
      appState.flashcard.unitId = "ALL";
      appState.flashcard.category = "all";
      appState.flashcard.cards = buildFlashcardsForUnits(vocabUnits, "all");
      appState.flashcard.index = 0;
      appState.flashcard.flipped = false;
    }

    main.innerHTML = `
      <div class="unit-hero">
        <span class="type-badge vocabulary">Vocabulary Bank</span>
        <h1>All Vocabulary &amp; Flashcards (${vocabUnits.length} Units)</h1>
        <div class="unit-hero-meta">Flip cards across all extracted vocabulary units, or jump to any unit's reference table.</div>
      </div>
      <div id="globalFlashcardHost"></div>
      <div class="unit-grid" style="margin-top:20px;">
        ${vocabUnits
          .map(
            (u) => `
          <article class="unit-card" data-jump-unit="${u.id}">
            <span class="type-badge vocabulary">Unit ${u.number}</span>
            <h3>${escapeHtml(u.title)}</h3>
            <div class="unit-card-footer">
              <span>${(u.vocabulary.topicVocabulary || []).length} topic words · ${(u.vocabulary.phrasalVerbs || []).length} phrasal verbs</span>
              <strong>Open &rarr;</strong>
            </div>
          </article>`
          )
          .join("")}
      </div>
    `;

    renderFlashcardWidget(document.getElementById("globalFlashcardHost"), vocabUnits);
    main.querySelectorAll("[data-jump-unit]").forEach((el) => {
      el.addEventListener("click", () => navigateToUnit(el.dataset.jumpUnit, "lesson"));
    });
  }

  /* ---- Mistakes Notebook View ---- */
  function renderMistakesView() {
    const main = document.getElementById("mainContent");
    const mistakes = Object.values(appState.progress.mistakes || {}).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    if (!mistakes.length) {
      main.innerHTML = `
        <div class="unit-hero">
          <span class="type-badge vocabulary">Mistake Notebook</span>
          <h1>Your Weak Spots Queue is Clear!</h1>
          <div class="unit-hero-meta">Whenever you miss a question in any exercise or Quiz Lab, it will automatically appear here for easy review.</div>
        </div>
        <div class="quiz-setup-card" style="text-align:center; padding:40px 24px;">
          <h3 style="margin-top:0;">No mistakes to review right now</h3>
          <p style="color:var(--text-muted); max-width:460px; margin:0 auto 18px;">Practice any unit exercise or run a custom quiz in Quiz Lab — missed items are saved here automatically so you can master them faster.</p>
          <div style="display:flex; justify-content:center; gap:10px;">
            <button class="btn btn-primary" id="mistakesGoUnits">Browse Units</button>
            <button class="btn btn-secondary" id="mistakesGoQuiz">Open Quiz Lab</button>
          </div>
        </div>`;
      document.getElementById("mistakesGoUnits").addEventListener("click", navigateToHome);
      document.getElementById("mistakesGoQuiz").addEventListener("click", navigateToQuiz);
      return;
    }

    main.innerHTML = `
      <div class="unit-hero" style="padding-bottom:18px;">
        <div class="unit-hero-top">
          <div>
            <span class="type-badge review">Mistake Notebook</span>
            <h1>Weak Spots to Review (${mistakes.length})</h1>
            <div class="unit-hero-meta">Answer any item correctly below to clear it from your list, or drill them all in Quiz Mode.</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btnDrillMistakes">Practice All in Quiz Mode &rarr;</button>
            <button class="btn btn-secondary btn-sm" id="btnClearAllMistakes">Clear All</button>
          </div>
        </div>
      </div>
      <div id="mistakesListHost">
        ${mistakes
          .map((m) => {
            const expected = m.kind === "choice" ? m.answer : (m.answers && m.answers[0]) || "";
            return `
              <div class="mistake-card" data-mistake-id="${escapeHtml(m.id)}">
                <div class="mistake-meta">
                  <span><strong>${escapeHtml(m.unitLabel || "")}</strong> · ${escapeHtml(m.instruction || "")}</span>
                  <div style="display:flex; gap:8px;">
                    ${m.unitId ? `<button type="button" class="btn-ghost-sm" data-open-mistake-unit="${escapeHtml(m.unitId)}">Go to Unit</button>` : ""}
                    <button type="button" class="btn-ghost-sm" data-dismiss-mistake="${escapeHtml(m.id)}">Dismiss</button>
                  </div>
                </div>
                <div style="font-size:15px; font-weight:600;">
                  ${formatInlineMarkdown(m.prompt).replace(/___/g, '<strong style="color:var(--primary)">_____</strong>')}
                  ${m.hint ? `<span class="hint-tag">${escapeHtml(m.hint)}</span>` : ""}
                </div>
                ${
                  m.kind === "choice"
                    ? `<div class="choice-options">
                        ${(m.options || [])
                          .map((opt) => `<button type="button" class="choice-btn" data-m-choice="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`)
                          .join("")}
                      </div>`
                    : `<div class="mistake-practice-row">
                        <input type="text" class="rewrite-input" data-m-input placeholder="Try again..." autocomplete="off" />
                        <button type="button" class="btn btn-primary btn-sm" data-m-check>Check</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-m-hint="${escapeHtml(makeHintPattern(expected))}">Hint</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-m-reveal="${escapeHtml(expected)}">Show Answer</button>
                      </div>`
                }
                <div class="fc-type-feedback" data-m-fb style="min-height:0; font-size:13px;"></div>
              </div>`;
          })
          .join("")}
      </div>
    `;

    document.getElementById("btnDrillMistakes").addEventListener("click", () => {
      const q = appState.quiz;
      q.questions = mistakes.map((m) => ({ ...m }));
      q.index = 0;
      q.answers = {};
      q.finished = false;
      q.active = true;
      appState.currentView = "quiz";
      updateTopNavActive();
      renderQuizView();
    });

    document.getElementById("btnClearAllMistakes").addEventListener("click", () => {
      if (confirm("Clear all items from your Mistake Notebook?")) {
        appState.progress.mistakes = {};
        saveProgress();
        renderMistakesView();
        showToast("Mistake Notebook cleared.");
      }
    });

    main.querySelectorAll("[data-open-mistake-unit]").forEach((btn) => {
      btn.addEventListener("click", () => navigateToUnit(btn.dataset.openMistakeUnit, "exercises"));
    });

    main.querySelectorAll("[data-dismiss-mistake]").forEach((btn) => {
      btn.addEventListener("click", () => {
        clearMistake(btn.dataset.dismissMistake);
        saveProgress();
        renderMistakesView();
      });
    });

    main.querySelectorAll(".mistake-card").forEach((card) => {
      const id = card.dataset.mistakeId;
      const m = appState.progress.mistakes[id];
      if (!m) return;
      const fb = card.querySelector("[data-m-fb]");

      card.querySelectorAll("[data-m-choice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (normalizeAnswer(btn.dataset.mChoice) === normalizeAnswer(m.answer)) {
            clearMistake(id);
            saveProgress();
            showToast("Fixed! Removed from Mistakes ✓");
            renderMistakesView();
          } else {
            btn.classList.add("wrong");
            fb.className = "fc-type-feedback err";
            fb.textContent = "Not quite — try another option!";
          }
        });
      });

      const inp = card.querySelector("[data-m-input]");
      const checkBtn = card.querySelector("[data-m-check]");
      if (inp && checkBtn) {
        const doCheck = () => {
          if (checkMatches(inp.value, m.answers || [])) {
            clearMistake(id);
            saveProgress();
            showToast("Fixed! Removed from Mistakes ✓");
            renderMistakesView();
          } else {
            inp.classList.add("wrong");
            fb.className = "fc-type-feedback err";
            fb.textContent = "Not quite — try again or click Hint!";
          }
        };
        checkBtn.addEventListener("click", doCheck);
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") doCheck();
        });
      }

      const hintBtn = card.querySelector("[data-m-hint]");
      if (hintBtn) {
        hintBtn.addEventListener("click", () => {
          fb.className = "fc-type-feedback";
          fb.style.color = "var(--warning)";
          fb.textContent = `Hint: ${hintBtn.dataset.mHint}`;
        });
      }

      const revBtn = card.querySelector("[data-m-reveal]");
      if (revBtn) {
        revBtn.addEventListener("click", () => {
          fb.className = "fc-type-feedback ok";
          fb.style.color = "";
          fb.textContent = `Answer: ${revBtn.dataset.mReveal}`;
        });
      }
    });
  }

  /* ---- Quiz Lab ---- */
  function matchesDrillFilter(unit, ex, drill) {
    if (drill === "all") return true;
    const sec = (ex.section || "").toLowerCase();
    const inst = (ex.instruction || "").toLowerCase();
    if (drill === "phrasal") return sec.includes("phrasal") || inst.includes("phrasal");
    if (drill === "word-formation") return sec.includes("word formation") || inst.includes("capitals");
    if (drill === "patterns-preps") return sec.includes("pattern") || sec.includes("prepositional") || unit.id === "unit-8";
    if (drill === "transformations") return ex.type === "rewrite" && (inst.includes("similar meaning") || inst.includes("between two and five"));
    if (drill === "grammar-tenses") return unit.type === "grammar" && unit.id !== "unit-8";
    return true;
  }

  function buildQuizPool(unitIds, drill = "all") {
    const pool = [];
    appState.units
      .filter((u) => unitIds.includes(u.id))
      .forEach((u) => {
        (u.exercises || []).forEach((ex) => {
          if (ex.imageRef || ex.openEnded) return;
          if (!matchesDrillFilter(u, ex, drill)) return;
          const unitLabel = u.type === "review" ? `Review ${u.number}` : `Unit ${u.number}`;
          if (ex.type === "choice") {
            (ex.items || []).forEach((item) => {
              pool.push({
                id: `${u.id}::${ex.letter}::${item.num}`,
                unitId: u.id,
                kind: "choice",
                unitLabel: `${unitLabel} · Ex ${ex.letter}`,
                instruction: ex.instruction,
                prompt: item.prompt,
                options: item.options,
                answer: item.answer,
              });
            });
          } else if (ex.type === "fill-blank") {
            (ex.items || []).forEach((item) => {
              if ((item.answers || []).length === 1) {
                pool.push({
                  id: `${u.id}::${ex.letter}::${item.num}`,
                  unitId: u.id,
                  kind: "input",
                  unitLabel: `${unitLabel} · Ex ${ex.letter}`,
                  instruction: ex.instruction,
                  prompt: item.prompt,
                  hint: item.hint || (ex.wordBank ? `Box: ${ex.wordBank.join(", ")}` : ""),
                  answers: item.answers[0],
                });
              }
            });
          } else if (ex.type === "rewrite" && (ex.instruction || "").toLowerCase().includes("similar meaning")) {
            (ex.items || []).forEach((item) => {
              const prompt = item.prefix || item.suffix
                ? `${item.prompt}\n→ ${item.prefix || ""} ___ ${item.suffix || ""}`.trim()
                : item.prompt;
              pool.push({
                id: `${u.id}::${ex.letter}::${item.num}`,
                unitId: u.id,
                kind: "input",
                unitLabel: `${unitLabel} · Ex ${ex.letter}`,
                instruction: ex.instruction,
                prompt,
                hint: item.keyword ? `Keyword: ${item.keyword}` : "",
                answers: item.answers || [],
              });
            });
          }
        });
      });
    return pool;
  }

  function renderQuizView() {
    const main = document.getElementById("mainContent");
    const q = appState.quiz;

    if (!q.active) {
      const drills = [
        { id: "all", label: "All Mixed" },
        { id: "grammar-tenses", label: "Grammar & Tenses" },
        { id: "phrasal", label: "Phrasal Verbs" },
        { id: "word-formation", label: "Word Formation" },
        { id: "patterns-preps", label: "Prepositions & Patterns" },
        { id: "transformations", label: "Key Word Transformations" },
      ];
      const availableCount = buildQuizPool(q.selectedUnits, q.drill).length;

      main.innerHTML = `
        <div class="unit-hero" style="padding-bottom:18px;">
          <span class="type-badge review">Quiz Lab</span>
          <h1>Custom Mixed Practice &amp; Targeted Drills</h1>
          <div class="unit-hero-meta">Focus on a specific B1 exam skill or mix everything across Units 1–12. Missed questions are saved to your Mistake Notebook automatically.</div>
        </div>
        <div class="quiz-setup-card">
          <h3 style="margin:0 0 6px;">1. Choose Focus Drill</h3>
          <div class="drill-presets">
            ${drills.map((d) => `<button type="button" class="drill-chip ${q.drill === d.id ? "active" : ""}" data-drill="${d.id}">${escapeHtml(d.label)}</button>`).join("")}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <h3 style="margin:0;">2. Select Units to Include</h3>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-secondary btn-sm" id="quizSelectAll">Select All</button>
              <button class="btn btn-secondary btn-sm" id="quizSelectNone">Clear</button>
            </div>
          </div>
          <div class="quiz-unit-checks">
            ${appState.units
              .map(
                (u) => `
              <label class="unit-check-label">
                <input type="checkbox" value="${u.id}" ${q.selectedUnits.includes(u.id) ? "checked" : ""} />
                <span><strong>${u.type === "review" ? `R${u.number}` : `U${u.number}`}</strong> ${escapeHtml(u.title)}</span>
              </label>`
              )
              .join("")}
          </div>
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            <label style="font-weight:600; font-size:14px;">3. Questions:
              <select id="quizCountSel" class="match-select" style="margin-left:8px;">
                ${[10, 15, 20, 30].map((n) => `<option value="${n}" ${q.count === n ? "selected" : ""}>${n} questions</option>`).join("")}
              </select>
            </label>
            <button class="btn btn-primary" id="btnStartQuiz">Start Quiz (${Math.min(q.count, availableCount)} of ${availableCount} matching) &rarr;</button>
          </div>
        </div>
      `;

      main.querySelectorAll("[data-drill]").forEach((btn) => {
        btn.addEventListener("click", () => {
          q.drill = btn.dataset.drill;
          renderQuizView();
        });
      });
      main.querySelectorAll(".quiz-unit-checks input").forEach((cb) => {
        cb.addEventListener("change", () => {
          q.selectedUnits = Array.from(main.querySelectorAll(".quiz-unit-checks input:checked")).map((i) => i.value);
          renderQuizView();
        });
      });
      document.getElementById("quizSelectAll").addEventListener("click", () => {
        q.selectedUnits = appState.units.map((u) => u.id);
        renderQuizView();
      });
      document.getElementById("quizSelectNone").addEventListener("click", () => {
        q.selectedUnits = [];
        renderQuizView();
      });
      document.getElementById("quizCountSel").addEventListener("change", (e) => {
        q.count = parseInt(e.target.value, 10);
        renderQuizView();
      });
      document.getElementById("btnStartQuiz").addEventListener("click", () => {
        const pool = buildQuizPool(q.selectedUnits, q.drill);
        if (!pool.length) {
          showToast("No questions match that drill + unit selection. Try selecting more units!");
          return;
        }
        // Shuffle pool
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        q.questions = pool.slice(0, Math.min(q.count, pool.length));
        q.index = 0;
        q.answers = {};
        q.finished = false;
        q.active = true;
        renderQuizView();
      });
      return;
    }

    if (q.finished) {
      let score = 0;
      let newlySavedMistakes = 0;
      const rows = q.questions.map((item, idx) => {
        const userAns = q.answers[idx] || "";
        const ok =
          item.kind === "choice"
            ? normalizeAnswer(userAns) === normalizeAnswer(item.answer)
            : checkMatches(userAns, item.answers);
        if (ok) {
          score++;
          if (item.id) clearMistake(item.id);
        } else if (item.id) {
          newlySavedMistakes++;
          recordMistake(item.id, { ...item, lastWrong: userAns });
        }
        const expected = item.kind === "choice" ? item.answer : item.answers[0];
        return `
          <div class="question-row ${ok ? "is-correct" : "is-wrong"}">
            <span class="q-num">${idx + 1}.</span>
            <div class="q-body">
              <div style="font-size:12px; color:var(--text-muted);">${escapeHtml(item.unitLabel)}</div>
              <div>${formatInlineMarkdown(item.prompt)}</div>
              <div style="font-size:13px; margin-top:4px;">
                Your answer: <strong>${escapeHtml(userAns || "(blank)")}</strong>
                ${!ok ? `<span class="answer-reveal">&rarr; ${escapeHtml(expected)}</span>` : ""}
              </div>
            </div>
          </div>`;
      });
      saveProgress();

      const pct = Math.round((score / Math.max(1, q.questions.length)) * 100);
      main.innerHTML = `
        <div class="quiz-card">
          <span class="type-badge ${pct >= 70 ? "vocabulary" : "review"}">Quiz Complete</span>
          <h1 style="margin:10px 0 4px;">You scored ${score} / ${q.questions.length} (${pct}%)</h1>
          <p style="color:var(--text-muted); margin-top:0;">${newlySavedMistakes ? `${newlySavedMistakes} missed question(s) added to your Mistake Notebook.` : "Clean sweep — zero mistakes!"}</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:20px;">
            <button class="btn btn-primary" id="quizNewBtn">New Quiz</button>
            ${newlySavedMistakes ? `<button class="btn btn-accent" id="quizReviewMistakesBtn">Review Mistakes</button>` : ""}
            <button class="btn btn-secondary" id="quizHomeBtn">Back to Units</button>
          </div>
          <div class="question-list">${rows.join("")}</div>
        </div>`;

      document.getElementById("quizNewBtn").addEventListener("click", () => {
        q.active = false;
        renderQuizView();
      });
      const revMisBtn = document.getElementById("quizReviewMistakesBtn");
      if (revMisBtn) {
        revMisBtn.addEventListener("click", () => {
          q.active = false;
          navigateToMistakes();
        });
      }
      document.getElementById("quizHomeBtn").addEventListener("click", navigateToHome);
      return;
    }

    // Active question screen
    const item = q.questions[q.index];
    const currentAns = q.answers[q.index] || "";
    const pct = Math.round(((q.index + 1) / q.questions.length) * 100);

    main.innerHTML = `
      <div class="quiz-live-header">
        <div><strong>Question ${q.index + 1} of ${q.questions.length}</strong> · <span style="color:var(--text-muted);">${escapeHtml(item.unitLabel)}</span></div>
        <button class="btn btn-secondary btn-sm" id="quizQuitBtn">Exit Quiz</button>
      </div>
      <div class="progress-bar-track" style="margin-bottom:18px;">
        <div class="progress-bar-fill" style="width:${pct}%"></div>
      </div>
      <div class="quiz-card">
        <div style="font-size:13px; color:var(--text-muted); margin-bottom:8px;">${escapeHtml(item.instruction)}</div>
        <div style="font-size:19px; font-weight:600; margin-bottom:14px; line-height:1.5; white-space:pre-line;">
          ${formatInlineMarkdown(item.prompt).replace(/___/g, '<strong style="color:var(--primary)">_____</strong>')}
        </div>
        ${item.hint ? `<div style="margin-bottom:14px;"><span class="hint-tag">${escapeHtml(item.hint)}</span></div>` : ""}
        ${
          item.kind === "choice"
            ? `<div class="choice-options" style="gap:10px;">
                ${item.options
                  .map(
                    (opt, idx) =>
                      `<button type="button" class="choice-btn ${currentAns === opt ? "selected" : ""}" data-q-opt="${escapeHtml(opt)}"><span style="opacity:0.55; margin-right:5px;">${idx + 1}.</span>${escapeHtml(opt)}</button>`
                  )
                  .join("")}
              </div>`
            : `<input type="text" id="quizTextInput" class="rewrite-input" value="${escapeHtml(currentAns)}" placeholder="Type your answer and press Enter..." autocomplete="off" />`
        }
        <div style="display:flex; justify-content:space-between; margin-top:22px;">
          <button class="btn btn-secondary" id="quizPrevQ" ${q.index === 0 ? "disabled" : ""}>&larr; Previous</button>
          <button class="btn btn-primary" id="quizNextQ">${q.index === q.questions.length - 1 ? "Finish &amp; Grade" : "Next &rarr;"}</button>
        </div>
        ${
          item.kind === "choice"
            ? `<div class="kbd-hint-bar"><span><kbd>1</kbd>–<kbd>4</kbd> Select option</span><span><kbd>Enter</kbd> Next</span></div>`
            : ""
        }
      </div>
    `;

    document.getElementById("quizQuitBtn").addEventListener("click", () => {
      q.active = false;
      renderQuizView();
    });
    document.getElementById("quizPrevQ").addEventListener("click", () => {
      if (q.index > 0) {
        q.index--;
        renderQuizView();
      }
    });
    document.getElementById("quizNextQ").addEventListener("click", () => {
      if (q.index < q.questions.length - 1) {
        q.index++;
        renderQuizView();
      } else {
        q.finished = true;
        renderQuizView();
      }
    });

    if (item.kind === "choice") {
      main.querySelectorAll("[data-q-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          q.answers[q.index] = btn.dataset.qOpt;
          main.querySelectorAll("[data-q-opt]").forEach((b) => b.classList.toggle("selected", b === btn));
        });
      });
    } else {
      const inp = document.getElementById("quizTextInput");
      inp.focus();
      inp.addEventListener("input", () => {
        q.answers[q.index] = inp.value;
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") document.getElementById("quizNextQ").click();
      });
    }
  }

  /* ---- Global Search ---- */
  function renderSearchResults(query) {
    const main = document.getElementById("mainContent");
    const q = query.trim().toLowerCase();
    if (!q) return navigateToHome();

    appState.currentView = "search";
    updateTopNavActive();
    const hits = [];

    appState.units.forEach((u) => {
      if (u.title.toLowerCase().includes(q)) {
        hits.push({ unitId: u.id, tab: u.type === "review" ? "exercises" : "lesson", badge: u.type, title: `Unit ${u.number}: ${u.title}`, detail: `Book pages ${u.bookPages}` });
      }
      (u.lessons || []).forEach((l) => {
        if (l.heading.toLowerCase().includes(q) || (l.wordList || []).some((w) => w.toLowerCase().includes(q))) {
          hits.push({ unitId: u.id, tab: "lesson", badge: "grammar", title: l.heading, detail: `Unit ${u.number} · ${u.title}` });
        }
      });
      if (u.vocabulary) {
        (u.vocabulary.topicVocabulary || []).forEach((v) => {
          if (v.word.toLowerCase().includes(q) || (v.definition || "").toLowerCase().includes(q)) {
            hits.push({ unitId: u.id, tab: "lesson", badge: "vocabulary", title: `${v.word} (${v.pos})`, detail: `${v.definition} — Unit ${u.number}` });
          }
        });
        (u.vocabulary.phrasalVerbs || []).forEach((p) => {
          if (p.verb.toLowerCase().includes(q) || p.meaning.toLowerCase().includes(q)) {
            hits.push({ unitId: u.id, tab: "lesson", badge: "vocabulary", title: p.verb, detail: `Phrasal verb: ${p.meaning} — Unit ${u.number}` });
          }
        });
        (u.vocabulary.prepositionalPhrases || []).forEach((p) => {
          if (p.phrase.toLowerCase().includes(q)) {
            hits.push({ unitId: u.id, tab: "lesson", badge: "vocabulary", title: p.phrase, detail: `Prepositional phrase — Unit ${u.number}` });
          }
        });
        (u.vocabulary.wordFormation || []).forEach((w) => {
          if (w.root.toLowerCase().includes(q) || (w.forms || []).some((f) => f.toLowerCase().includes(q))) {
            hits.push({ unitId: u.id, tab: "lesson", badge: "vocabulary", title: `${w.root} → ${(w.forms || []).join(", ")}`, detail: `Word formation — Unit ${u.number}` });
          }
        });
        (u.vocabulary.wordPatterns || []).forEach((w) => {
          if (w.pattern.toLowerCase().includes(q)) {
            hits.push({ unitId: u.id, tab: "lesson", badge: "vocabulary", title: w.pattern, detail: `Word pattern (${w.category}) — Unit ${u.number}` });
          }
        });
      }
    });

    main.innerHTML = `
      <div class="unit-hero">
        <span class="type-badge grammar">Search Results</span>
        <h1>"${escapeHtml(query)}" (${hits.length} matches)</h1>
      </div>
      ${
        hits.length
          ? hits
              .slice(0, 50)
              .map(
                (h) => `
            <div class="search-result-card" data-hit-unit="${h.unitId}" data-hit-tab="${h.tab}">
              <div>
                <div style="font-weight:700; font-size:15px;">${escapeHtml(h.title)}</div>
                <div style="font-size:13px; color:var(--text-muted);">${escapeHtml(h.detail)}</div>
              </div>
              <span class="type-badge ${h.badge}">${escapeHtml(h.badge)}</span>
            </div>`
              )
              .join("")
          : `<div class="exercise-card">No matching grammar rules or vocabulary entries found for "${escapeHtml(query)}".</div>`
      }
    `;

    main.querySelectorAll("[data-hit-unit]").forEach((el) => {
      el.addEventListener("click", () => {
        document.getElementById("globalSearch").value = "";
        navigateToUnit(el.dataset.hitUnit, el.dataset.hitTab);
      });
    });
  }

  /* ---- Bootstrap ---- */
  function init() {
    appState.units = (window.DESTINATION_B1_DATA && window.DESTINATION_B1_DATA.units) || [];
    initTheme();
    initModal();

    document.getElementById("brandHomeLink").addEventListener("click", (e) => {
      e.preventDefault();
      navigateToHome();
    });
    document.getElementById("btnNavHome").addEventListener("click", navigateToHome);
    document.getElementById("btnNavQuiz").addEventListener("click", navigateToQuiz);
    document.getElementById("btnNavVocab").addEventListener("click", navigateToVocabBank);
    document.getElementById("btnNavMistakes").addEventListener("click", navigateToMistakes);
    document.getElementById("btnOpenVerbs").addEventListener("click", openVerbsModal);

    // Collapsible Sidebar (Desktop Focus Mode + Mobile/Touch Drawer)
    if (getPref("sidebarCollapsed", SIDEBAR_KEY, "0") === "1" && window.innerWidth > 960) {
      document.body.classList.add("sidebar-collapsed");
    }
    document.getElementById("sidebarToggle").addEventListener("click", () => {
      if (window.innerWidth <= 960 || document.body.classList.contains("touch-mode")) {
        document.getElementById("sidebar").classList.toggle("open");
        document.getElementById("sidebarBackdrop").classList.toggle("open");
      } else {
        const collapsed = document.body.classList.toggle("sidebar-collapsed");
        setPref("sidebarCollapsed", SIDEBAR_KEY, collapsed ? "1" : "0");
      }
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

    // Phone / Tablet Touch Mode Toggle
    const touchBtn = document.getElementById("touchModeToggle");
    const applyTouchMode = (on) => {
      document.body.classList.toggle("touch-mode", on);
      if (touchBtn) touchBtn.classList.toggle("active", on);
      if (on) {
        closeMobileSidebar();
        appState.splitMode = "none";
      }
    };
    applyTouchMode(localStorage.getItem(TOUCH_KEY) === "1");
    if (touchBtn) {
      touchBtn.addEventListener("click", () => {
        const next = !document.body.classList.contains("touch-mode");
        localStorage.setItem(TOUCH_KEY, next ? "1" : "0");
        applyTouchMode(next);
        showToast(next ? "Phone / Tablet Touch Mode ON" : "Desktop Mode ON");
      });
    }

    // Bottom Navigation Bar
    document.querySelectorAll("[data-bnav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeMobileSidebar();
        const target = btn.dataset.bnav;
        if (target === "home") navigateToHome();
        else if (target === "quiz") navigateToQuiz();
        else if (target === "vocab-bank") navigateToVocabBank();
        else if (target === "mistakes") navigateToMistakes();
        else if (target === "verbs") openVerbsModal();
      });
    });

    // Direct progress.json file linking (File System Access API — 100% serverless)
    const linkBtn = document.getElementById("btnLinkProgressFile");
    if (linkBtn) linkBtn.addEventListener("click", linkProgressJsonFile);
    updateLinkFileButton();

    // Export / Import Progress JSON
    document.getElementById("btnExportProgress").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(appState.progress, null, 2) + "\n"], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "progress.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("progress.json downloaded!");
    });

    const importFileInput = document.getElementById("importProgressFile");
    document.getElementById("btnImportProgress").addEventListener("click", () => importFileInput.click());
    importFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || typeof parsed !== "object") throw new Error("Invalid file");
          appState.progress = normalizeSession(parsed);
          saveProgress();
          renderSidebar();
          navigateToHome();
          showToast("progress.json loaded!");
        } catch (_) {
          showToast("Invalid progress.json file.");
        }
        importFileInput.value = "";
      };
      reader.readAsText(file);
    });

    document.getElementById("btnResetAllProgress").addEventListener("click", () => {
      if (confirm("Reset all saved exercise answers, mistakes, and flashcard progress?")) {
        appState.progress = normalizeSession(null);
        appState.hintsShown = {};
        localStorage.removeItem(STORAGE_KEY);
        if (progressFileHandle) writeProgressToLinkedFile();
        updateSidebarProgress();
        updateMistakesBadge();
        renderSidebar();
        navigateToHome();
        showToast("Progress reset.");
      }
    });

    const searchInput = document.getElementById("globalSearch");
    const mobileSearchBtn = document.getElementById("mobileSearchToggle");
    const searchWrap = document.getElementById("topbarSearchWrap");
    if (mobileSearchBtn && searchWrap) {
      mobileSearchBtn.addEventListener("click", () => {
        const opened = searchWrap.classList.toggle("mobile-open");
        if (opened) setTimeout(() => searchInput.focus(), 30);
      });
    }
    searchInput.addEventListener("input", (e) => {
      const val = e.target.value;
      if (val.trim().length >= 2) renderSearchResults(val);
      else if (val.trim().length === 0 && appState.currentView === "search") navigateToHome();
    });

    updateMistakesBadge();
    renderSidebar();
    navigateToHome();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

