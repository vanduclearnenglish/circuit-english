const DATA = window.APP_DATA;
const STORE_KEY = "circuit-english-progress-v2";
const IMPORT_KEY = "circuit-english-imported-v1";
const HIDDEN_TOPICS_KEY = "circuit-english-hidden-topics-v1";
const OLD_WORDS_KEY = "circuit-english-old-words-v1";
const LEARNER_KEY = "circuit-english-learner-v1";
const OLD_TOPIC = { id: "old", title: "Old", blurb: "Words moved out of the active folders" };
const BUILTIN_TOPICS = DATA.topics.map((topic) => ({ ...topic }));
const BUILTIN_WORDS = DATA.words.map((word) => ({ ...word }));

const ui = {
  flashIndex: 0,
  flashRevealed: false,
  flashDeck: [],
  quiz: null,
  verbQuery: "",
  verbQuiz: null,
  spell: null,
  listen: null,
  importStatus: "",
  importBusy: false,
  seenMeanings: {},
};

const oxford = {
  ready: false,
  loading: true,
  message: "Checking pronunciations...",
  items: {},
};

const dictionary = {
  ready: false,
  items: {},
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function defaultProgress() {
  return {
    xp: 0,
    streak: 0,
    lastStudy: "",
    words: {},
    lessons: {},
    talks: {},
    daily: { date: todayKey(), vocab: 0, talk: 0, grammar: 0 },
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const data = raw ? { ...defaultProgress(), ...JSON.parse(raw) } : defaultProgress();
    if (data.daily?.date !== todayKey()) {
      data.daily = { date: todayKey(), vocab: 0, talk: 0, grammar: 0 };
    }
    return data;
  } catch {
    return defaultProgress();
  }
}

let progress = loadProgress();

function learnerId() {
  let id = localStorage.getItem(LEARNER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(LEARNER_KEY, id);
  }
  return id;
}

let cloudReady = false;
let cloudTimer = 0;

function cloudState() {
  return {
    progress,
    words: importedWords,
    oldWordIds: [...oldWordIds],
    hiddenTopics,
  };
}

function queueCloudSave() {
  if (!cloudReady) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(() => {
    fetch("/api/state", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Learner-Id": learnerId(),
      },
      body: JSON.stringify(cloudState()),
    }).catch(() => {});
  }, 400);
}

function saveProgress() {
  localStorage.setItem(STORE_KEY, JSON.stringify(progress));
  queueCloudSave();
}

function touchStudy() {
  const today = todayKey();
  if (progress.lastStudy === today) return;
  progress.streak = progress.lastStudy === yesterdayKey() ? progress.streak + 1 : 1;
  progress.lastStudy = today;
}

function addXp(amount) {
  touchStudy();
  progress.xp += amount;
  saveProgress();
}

function speak(text, audioUrl) {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.play().catch(() => speak(text));
    return;
  }
  if (!window.speechSynthesis) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = 0.92;
  window.speechSynthesis.speak(utter);
}

function wordKey(word) {
  return String(word.en || word || "").toLowerCase();
}

function pronunciationItem(word) {
  const key = wordKey(word);
  if (oxford.ready && oxford.items[key]?.found) return oxford.items[key];
  if (dictionary.items[key]?.found) return dictionary.items[key];
  return null;
}

function pronunciationAudio(word) {
  const item = pronunciationItem(word);
  return item?.audioUs || item?.audioUk || "";
}

function oxfordSearchUrl(word) {
  return `https://www.oxfordlearnersdictionaries.com/search/english/?q=${encodeURIComponent(word.en)}`;
}

function pronunciationHtml(word) {
  const item = pronunciationItem(word);
  if (item?.found) {
    const bits = [];
    if (item.uk) bits.push(item.uk);
    if (item.us && item.us !== item.uk) bits.push(item.us);
    if (!bits.length && item.ipa) bits.push(item.ipa);
    const source = item.source?.startsWith("oxford")
      ? "Oxford Learner's Dictionaries"
      : "Generated pronunciation";
    return `<div class="ipa">${bits.join(" · ")}</div>
      <div class="ipa-source">${source}</div>`;
  }
  if (oxford.loading) {
    return `<div class="ipa">Loading pronunciation...</div>
      <div class="ipa-source">Generating pronunciation</div>`;
  }
  if (word.ipa) {
    return `<div class="ipa">${word.ipa}</div>
      <div class="ipa-source">Generated pronunciation</div>`;
  }
  return `<div class="ipa">Pronunciation unavailable</div>
    <div class="ipa-source">Generated pronunciation</div>`;
}

function pronunciationBanner() {
  if (oxford.loading) return `<p class="oxford-note">Generating pronunciations.</p>`;
  if (oxford.ready) return `<p class="oxford-note">IPA and word audio come from the Oxford Learner's Dictionaries API.</p>`;
  if (dictionary.ready) return `<p class="oxford-note">Pronunciation is generated automatically for each word.</p>`;
  return `<p class="oxford-note">Pronunciation is generated automatically when the dictionary lookup finishes.</p>`;
}

async function lookupPronunciations(words) {
  const unique = [...new Set(words.filter(Boolean))];
  const items = {};
  let endpoint = "/api/dict/pronunciations";
  try {
    const status = await fetch("/api/oxford/status").then((res) => res.json());
    if (status.ready) {
      endpoint = "/api/oxford/pronunciations";
      oxford.ready = true;
    }
  } catch {
    oxford.ready = false;
  }
  for (let index = 0; index < unique.length; index += 40) {
    const batch = unique.slice(index, index + 40);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ words: batch }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || "Pronunciation lookup failed");
    Object.entries(payload.items || {}).forEach(([key, value]) => {
      items[String(key).toLowerCase()] = value;
    });
  }
  return items;
}

function applyGeneratedIpa(words, items) {
  let generated = 0;
  words.forEach((word) => {
    const item = items[wordKey(word)];
    if (!item?.found) return;
    word.ipa = item.us && item.uk && item.us !== item.uk ? `${item.uk} · ${item.us}` : (item.ipa || item.uk || item.us);
    generated += 1;
  });
  return generated;
}

async function loadPronunciations() {
  const words = [...new Set(DATA.words.map((word) => word.en))];
  try {
    const items = await lookupPronunciations(words);
    if (oxford.ready) oxford.items = items;
    else {
      dictionary.items = items;
      dictionary.ready = Object.values(items).some((item) => item.found);
    }
    applyGeneratedIpa(DATA.words.filter((word) => word.imported), items);
    saveImportedWords();
  } catch {
    dictionary.ready = false;
  }
  oxford.loading = false;
  render();
}

function loadImportedStore() {
  try {
    const raw = localStorage.getItem(IMPORT_KEY);
    const data = raw ? JSON.parse(raw) : { words: [] };
    return Array.isArray(data.words) ? data.words : [];
  } catch {
    return [];
  }
}

let importedWords = loadImportedStore();

function saveImportedWords() {
  localStorage.setItem(IMPORT_KEY, JSON.stringify({ words: importedWords }));
  queueCloudSave();
}

function slugTopic(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "imported";
}

function resolveTopic(value) {
  const text = String(value || "").trim();
  if (!text) return { id: "imported", title: "Imported", blurb: "Words added from a spreadsheet" };
  const existing = [...BUILTIN_TOPICS, ...importedTopics()].find((topic) =>
    topic.id === text.toLowerCase() || topic.title.toLowerCase() === text.toLowerCase(),
  );
  if (existing) return existing;
  return { id: `import-${slugTopic(text)}`, title: text, blurb: "Words added from a spreadsheet" };
}

function pdfFolder(filename) {
  const baseTitle = String(filename || "PDF").replace(/\.pdf$/i, "").trim() || "PDF";
  const usedIds = new Set([...BUILTIN_TOPICS, ...importedTopics(), OLD_TOPIC].map((topic) => topic.id));
  const usedTitles = new Set([...BUILTIN_TOPICS, ...importedTopics(), OLD_TOPIC].map((topic) => topic.title.toLowerCase()));
  let title = baseTitle;
  let suffix = 2;
  while (usedTitles.has(title.toLowerCase())) {
    title = `${baseTitle} ${suffix}`;
    suffix += 1;
  }
  let id = `pdf-${slugTopic(title)}`;
  suffix = 2;
  while (usedIds.has(id)) {
    id = `pdf-${slugTopic(title)}-${suffix}`;
    suffix += 1;
  }
  return { id, title, blurb: "Words collected from a PDF" };
}

function loadOldWords() {
  try {
    const raw = localStorage.getItem(OLD_WORDS_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(data) ? data.filter(Boolean) : []);
  } catch {
    return new Set();
  }
}

let oldWordIds = loadOldWords();

function saveOldWords() {
  localStorage.setItem(OLD_WORDS_KEY, JSON.stringify([...oldWordIds]));
  queueCloudSave();
}

function placedWord(word) {
  if (!oldWordIds.has(word.id)) return word;
  return { ...word, topic: "old", topicTitle: "Old" };
}

function importedTopics() {
  const topics = [];
  importedWords.forEach((word) => {
    if (oldWordIds.has(word.id)) return;
    if (BUILTIN_TOPICS.some((topic) => topic.id === word.topic)) return;
    if (!topics.some((topic) => topic.id === word.topic)) {
      topics.push({
        id: word.topic,
        title: word.topicTitle || (word.topic === "imported" ? "Imported" : word.topic),
        blurb: word.topicBlurb || (String(word.topic).startsWith("pdf-") ? "Words collected from a PDF" : "Words added from a spreadsheet"),
      });
    }
  });
  return topics;
}

function loadHiddenTopics() {
  try {
    const raw = localStorage.getItem(HIDDEN_TOPICS_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data.filter(Boolean) : [];
  } catch {
    return [];
  }
}

let hiddenTopics = loadHiddenTopics();

function saveHiddenTopics() {
  localStorage.setItem(HIDDEN_TOPICS_KEY, JSON.stringify(hiddenTopics));
  queueCloudSave();
}

async function loadCloudState() {
  try {
    const res = await fetch("/api/state", { headers: { "X-Learner-Id": learnerId() } });
    if (!res.ok) return;
    const data = await res.json();
    cloudReady = true;
    if (!data.found) {
      queueCloudSave();
      return;
    }
    if (data.progress && typeof data.progress === "object") {
      progress = { ...defaultProgress(), ...data.progress };
      localStorage.setItem(STORE_KEY, JSON.stringify(progress));
    }
    if (Array.isArray(data.words)) {
      importedWords = data.words;
      localStorage.setItem(IMPORT_KEY, JSON.stringify({ words: importedWords }));
    }
    if (Array.isArray(data.oldWordIds)) {
      oldWordIds = new Set(data.oldWordIds.filter(Boolean));
      localStorage.setItem(OLD_WORDS_KEY, JSON.stringify([...oldWordIds]));
    }
    if (Array.isArray(data.hiddenTopics)) {
      hiddenTopics = data.hiddenTopics.filter(Boolean);
      localStorage.setItem(HIDDEN_TOPICS_KEY, JSON.stringify(hiddenTopics));
    }
    syncVocabulary();
    render();
  } catch {
    cloudReady = false;
  }
}

function syncVocabulary() {
  const hidden = new Set(hiddenTopics);
  const words = [...BUILTIN_WORDS, ...importedWords].map(placedWord);
  const topics = [...BUILTIN_TOPICS, ...importedTopics()];
  if (words.some((word) => word.topic === "old")) topics.push(OLD_TOPIC);
  DATA.topics = topics.filter((topic) => !hidden.has(topic.id));
  DATA.words = words.filter((word) => !hidden.has(word.topic));
}

function refreshFlashDeck() {
  if (!ui.flashDeck.length) return;
  ui.flashDeck = ui.flashDeck.map((word) => DATA.words.find((item) => item.id === word.id) || word);
}

function afterWordMove() {
  syncVocabulary();
  refreshFlashDeck();
  const route = parseRoute();
  if (route.name === "topic" && !DATA.topics.some((topic) => topic.id === route.id)) go("/vocab");
  else render();
}

function moveWordToOld(wordId) {
  const word = [...BUILTIN_WORDS, ...importedWords].find((item) => item.id === wordId);
  if (!word || oldWordIds.has(wordId)) return;
  oldWordIds.add(wordId);
  saveOldWords();
  if (hiddenTopics.includes("old")) {
    hiddenTopics = hiddenTopics.filter((id) => id !== "old");
    saveHiddenTopics();
  }
  afterWordMove();
}

function moveWordBack(wordId) {
  if (!oldWordIds.has(wordId)) return;
  oldWordIds.delete(wordId);
  saveOldWords();
  const source = [...BUILTIN_WORDS, ...importedWords].find((item) => item.id === wordId);
  if (source && hiddenTopics.includes(source.topic)) {
    hiddenTopics = hiddenTopics.filter((id) => id !== source.topic);
    saveHiddenTopics();
  }
  afterWordMove();
}

function deleteTopic(topicId) {
  const topic = [...BUILTIN_TOPICS, ...importedTopics(), OLD_TOPIC].find((item) => item.id === topicId);
  if (!topic) return;
  if (!confirm(`Delete the ${topic.title} folder?`)) return;
  const builtIn = BUILTIN_TOPICS.some((item) => item.id === topicId) || topicId === "old";
  if (builtIn) {
    hiddenTopics = [...new Set([...hiddenTopics, topicId])];
    saveHiddenTopics();
  } else {
    importedWords = importedWords.filter((word) => placedWord(word).topic !== topicId);
    saveImportedWords();
  }
  syncVocabulary();
  ui.importStatus = `${topic.title} was deleted.`;
  if (parseRoute().name === "topic") go("/vocab");
  else render();
}

function restoreTopics() {
  hiddenTopics = [];
  saveHiddenTopics();
  syncVocabulary();
  ui.importStatus = "Deleted vocabulary folders were restored.";
  render();
}

async function downloadTemplate() {
  const res = await fetch("/api/vocab/template");
  if (!res.ok) {
    ui.importStatus = "The Excel template could not be downloaded.";
    render();
    return;
  }
  const blob = await res.blob();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "vocabulary-template.xlsx";
  link.click();
  URL.revokeObjectURL(link.href);
}

async function extractPdfText(file) {
  const pdfjs = await import("/vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    let line = "";
    content.items.forEach((item) => {
      line += item.str || "";
      line += item.hasEOL ? "\n" : " ";
    });
    pages.push(line.trim());
  }
  return pages.join("\n").trim();
}

async function commitImportedRows(rows, notesFor, folder) {
  const existing = new Set(DATA.words.map((word) => word.en.toLowerCase()));
  const added = [];
  let skipped = 0;
  let duplicates = 0;
  rows.forEach((row, index) => {
    const en = String(row.en || "").trim();
    const meaning = String(row.meaning || "").trim();
    if (!en || !meaning) {
      skipped += 1;
      return;
    }
    if (existing.has(en.toLowerCase())) {
      duplicates += 1;
      return;
    }
    const topic = folder || resolveTopic(row.topic);
    added.push({
      id: `imp-${Date.now()}-${index}`,
      topic: topic.id,
      topicTitle: topic.title,
      topicBlurb: topic.blurb || "",
      en,
      ipa: String(row.ipa || "").trim(),
      meaning,
      vi: meaning,
      example: String(row.example || "").trim() || (folder ? "" : `Use ${en} in a clear workplace sentence.`),
      imported: true,
    });
    existing.add(en.toLowerCase());
  });

  if (!added.length) {
    ui.importStatus = notesFor({ added: 0, skipped, duplicates, generated: 0 });
    return;
  }

  importedWords = [...importedWords, ...added];
  saveImportedWords();
  syncVocabulary();
  ui.importStatus = `Generating pronunciations for ${added.length} words...`;
  render();
  const missingIpa = added.filter((word) => !word.ipa);
  let generated = added.length - missingIpa.length;
  if (missingIpa.length) {
    try {
      const items = await lookupPronunciations(missingIpa.map((word) => word.en));
      if (oxford.ready) Object.assign(oxford.items, items);
      else Object.assign(dictionary.items, items);
      generated += applyGeneratedIpa(missingIpa, items);
      saveImportedWords();
    } catch {
      generated = added.filter((word) => word.ipa).length;
    }
  }
  ui.importStatus = notesFor({ added: added.length, skipped, duplicates, generated });
}

async function importPdf(file) {
  if (!file || ui.importBusy) return;
  ui.importBusy = true;
  ui.importStatus = "Reading the PDF...";
  render();
  try {
    let text = await extractPdfText(file);
    if (!text) {
      ui.importStatus = "This PDF is a scan. Reading the pages...";
      render();
      const ocrRes = await fetch("/api/vocab/pdf-ocr", {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: await file.arrayBuffer(),
      });
      const ocrPayload = await ocrRes.json();
      if (!ocrRes.ok) throw new Error(ocrPayload.message || "The scanned PDF could not be read.");
      text = String(ocrPayload.text || "").trim();
    }
    if (!text) throw new Error("No readable text was found in this PDF.");
    ui.importStatus = "Collecting new vocabulary from the PDF...";
    render();
    const res = await fetch("/api/vocab/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        known: [...BUILTIN_WORDS, ...importedWords].map((word) => word.en),
      }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || "The PDF could not be scanned.");
    const folder = pdfFolder(file.name);
    await commitImportedRows(payload.words || [], ({ added, skipped, duplicates, generated }) => {
      if (!added) {
        return duplicates
          ? "Those PDF words are already in the list."
          : "No new vocabulary was found in this PDF.";
      }
      const notes = [];
      if (skipped) notes.push(`${skipped} scanned items were left out.`);
      if (duplicates) notes.push(`${duplicates} words already in the list were left out.`);
      return `Imported ${added} new words into the ${folder.title} folder. Pronunciation ready for ${generated}. ${notes.join(" ")}`.trim();
    }, folder);
  } catch (error) {
    ui.importStatus = error.message || "The PDF could not be scanned.";
  } finally {
    ui.importBusy = false;
    render();
  }
}

async function importSpreadsheet(file) {
  if (!file || ui.importBusy) return;
  ui.importBusy = true;
  ui.importStatus = "Reading the spreadsheet...";
  render();
  try {
    const res = await fetch("/api/vocab/import", {
      method: "POST",
      headers: { "X-Filename": encodeURIComponent(file.name) },
      body: await file.arrayBuffer(),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || "Import failed");
    const skippedRows = Number(payload.skipped || 0);
    await commitImportedRows(payload.words || [], ({ added, skipped, duplicates, generated }) => {
      const leftOut = skippedRows + skipped;
      if (!added) {
        return leftOut
          ? `${leftOut} words that did not match the template were left out.`
          : duplicates
            ? "Those words are already in the list."
            : "No new words were found.";
      }
      const notes = [];
      if (leftOut) notes.push(`${leftOut} words that did not match the template were left out.`);
      if (duplicates) notes.push(`${duplicates} duplicate words were left out.`);
      return `Imported ${added} words. Pronunciation ready for ${generated}. ${notes.join(" ")}`.trim();
    });
  } catch (error) {
    ui.importStatus = error.message || "The spreadsheet could not be imported.";
  } finally {
    ui.importBusy = false;
    render();
  }
}

syncVocabulary();

function parseRoute() {
  const hash = location.hash.replace(/^#/, "") || "/home";
  const parts = hash.split("/").filter(Boolean);
  return { name: parts[0] || "home", id: parts[1] || "", extra: parts[2] || "" };
}

function go(path) {
  location.hash = path;
}

function wordsByTopic(topicId) {
  return DATA.words.filter((word) => word.topic === topicId);
}

function dueWords() {
  const today = todayKey();
  return DATA.words.filter((word) => {
    const item = progress.words[word.id];
    return !item || item.due <= today;
  });
}

function learnedCount() {
  return Object.values(progress.words).filter((item) => item.mastery >= 3).length;
}

function lessonDoneCount() {
  return Object.values(progress.lessons).filter((item) => item.done).length;
}

function trashIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;
}

function eyeIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></svg>`;
}

function arrowIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`;
}

function backArrowIcon() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>`;
}

function moveArrowHtml(word) {
  if (word.topic === "old") {
    return `<button class="icon-btn arrow-btn" data-move-back="${word.id}" type="button" aria-label="Return ${word.en} to its folder" title="Return to previous folder">${backArrowIcon()}</button>`;
  }
  return `<button class="icon-btn arrow-btn" data-move-old="${word.id}" type="button" aria-label="Move ${word.en} to Old" title="Move to Old">${arrowIcon()}</button>`;
}

function flashNavHtml() {
  return `
    <button class="icon-btn arrow-btn" data-flash-prev="1" type="button" aria-label="Previous word" title="Previous word" ${ui.flashIndex === 0 ? "disabled" : ""}>${backArrowIcon()}</button>
    <button class="icon-btn arrow-btn" data-flash-next="1" type="button" aria-label="Next word" title="Next word">${arrowIcon()}</button>
  `;
}

function vietnameseMeaning(word) {
  return word.vi || word.meaning || "";
}

function meaningRevealHtml(word) {
  const open = Boolean(ui.seenMeanings[word.id]);
  return `<button class="icon-btn eye-btn" data-eye="${word.id}" type="button" aria-label="${open ? "Hide" : "Show"} Vietnamese meaning" title="Vietnamese meaning">${eyeIcon()}</button>`;
}

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function topicTitle(topicId) {
  return DATA.topics.find((topic) => topic.id === topicId)?.title || topicId;
}

function navButton(path, label, current) {
  const active = current === path ? "active" : "";
  return `<button class="${active}" data-go="/${path}">${label}</button>`;
}

function layout(current, content) {
  return `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">CE</div>
          <div>
            <h1>Circuit English</h1>
            <p>Vocab · Grammar</p>
          </div>
        </div>
        <nav class="nav">
          ${navButton("home", "Today", current)}
          ${navButton("vocab", "Vocabulary", current)}
          ${navButton("grammar", "Grammar", current)}
          ${navButton("progress", "Progress", current)}
        </nav>
        <div class="side-stats">
          <span class="muted">Day streak</span>
          <strong>${progress.streak}</strong>
          <span class="muted">${progress.xp} XP</span>
        </div>
      </aside>
      <main class="main">
        <div class="topbar">
          <div class="brand">
            <div class="brand-mark">CE</div>
            <div>
              <h1>Circuit English</h1>
              <p>${progress.streak} day streak · ${progress.xp} XP</p>
            </div>
          </div>
        </div>
        ${content}
      </main>
      <nav class="bottom-nav">
        ${navButton("home", "Today", current)}
        ${navButton("vocab", "Vocab", current)}
        ${navButton("grammar", "Grammar", current)}
        ${navButton("progress", "Progress", current)}
      </nav>
    </div>
  `;
}

function goalBar(label, value, max) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return `<div class="goal"><span><b>${label}</b><span>${value}/${max}</span></span><div class="bar"><i style="width:${pct}%"></i></div></div>`;
}

function renderHome() {
  const due = dueWords().length;
  const nextLesson = DATA.lessons.find((lesson) => !progress.lessons[lesson.id]?.done) || DATA.lessons[0];
  return layout("home", `
    <section class="hero">
      <div>
        <div class="kicker">A little practice every day</div>
        <h2>Learn the English used on a hardware team.</h2>
        <p class="lead">Study PCB and schematic vocabulary, then lock in grammar.</p>
        <div class="row" style="margin-top:18px">
          <button class="primary" data-go="/flash/due">Review ${due} due words</button>
          <button class="ghost" data-go="/lesson/${nextLesson.id}">Continue grammar</button>
        </div>
      </div>
      <div class="goals">
        ${goalBar("Vocabulary", progress.daily.vocab, 10)}
        ${goalBar("Grammar", progress.daily.grammar, 1)}
      </div>
    </section>
    <div class="path-grid">
      <button class="path-card" data-go="/vocab">
        <span class="tag">Vocabulary</span>
        <h3>${learnedCount()} / ${DATA.words.length} words mastered</h3>
        <p>Flashcards, pronunciation, and topic quizzes.</p>
      </button>
      <button class="path-card" data-go="/lesson/${nextLesson.id}">
        <span class="tag">Grammar</span>
        <h3>${nextLesson.title}</h3>
        <p>${nextLesson.vi}</p>
      </button>
    </div>
  `);
}

function renderVocab() {
  return layout("vocab", `
    <div class="kicker">Vocabulary</div>
    <div class="row" style="margin: 12px 0 20px">
      <button class="primary" data-go="/flash/due">Review due words</button>
      <button class="ghost" data-go="/quiz/all">Mixed quiz</button>
      <button class="ghost" data-go="/listen/all">Listening</button>
      <button class="ghost" data-go="/spell/all">Type the term</button>
    </div>
    <section class="import-box">
      <h3>Import from Excel</h3>
      <p class="muted">Upload an .xlsx or .csv file with two columns: vocabulary and Vietnamese meaning. A header row is optional. Rows that do not match are left out. Pronunciation is added automatically.</p>
      <div class="row">
        <label class="file-btn">
          ${ui.importBusy ? "Importing..." : "Choose spreadsheet"}
          <input id="vocab-file" type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" ${ui.importBusy ? "disabled" : ""} />
        </label>
        <button class="ghost" data-template="1" type="button">Download template</button>
        ${importedWords.length ? `<button class="ghost" data-clear-import="1" type="button">Clear imported words</button>` : ""}
        ${hiddenTopics.length ? `<button class="ghost" data-restore-topics="1" type="button">Restore deleted folders</button>` : ""}
      </div>
      ${ui.importStatus ? `<p class="import-status">${ui.importStatus}</p>` : ""}
    </section>
    <section class="import-box">
      <h3>Scan a PDF</h3>
      <p class="muted">Upload a PDF to collect uncommon vocabulary that is not already in your folders. Each PDF creates its own folder. Scanned pages are read automatically. Glossary lines with Vietnamese meanings are kept. Other new words get a meaning and pronunciation automatically.</p>
      <div class="row">
        <label class="file-btn">
          ${ui.importBusy ? "Scanning..." : "Choose PDF"}
          <input id="pdf-file" type="file" accept=".pdf,application/pdf" ${ui.importBusy ? "disabled" : ""} />
        </label>
      </div>
    </section>
    <div class="topic-grid">
      ${DATA.topics.map((topic) => {
        const words = wordsByTopic(topic.id);
        const known = words.filter((word) => (progress.words[word.id]?.mastery || 0) >= 3).length;
        return `<article class="topic">
          <button class="topic-open" data-go="/topic/${topic.id}">
            <span class="tag">${known}/${words.length} mastered</span>
            <h3>${topic.title}</h3>
            <p>${topic.blurb}</p>
          </button>
          <button class="topic-delete" data-delete-topic="${topic.id}" type="button" aria-label="Delete ${topic.title} folder" title="Delete folder">${trashIcon()}</button>
        </article>`;
      }).join("")}
    </div>
  `);
}

function renderTopic(topicId) {
  const topic = DATA.topics.find((item) => item.id === topicId);
  if (!topic) return renderVocab();
  const words = wordsByTopic(topicId);
  return layout("vocab", `
    <div class="topic-head">
      <button class="ghost" data-go="/vocab">← Topics</button>
      <button class="topic-delete" data-delete-topic="${topic.id}" type="button" aria-label="Delete ${topic.title} folder" title="Delete folder">${trashIcon()}</button>
    </div>
    <h2 class="page-title">${topic.title}</h2>
    <p class="lead">${topic.blurb}</p>
    <div class="row" style="margin: 12px 0 20px">
      <button class="primary" data-go="/flash/${topicId}">Study flashcards</button>
      <button class="ghost" data-go="/quiz/${topicId}">Take quiz</button>
      <button class="ghost" data-go="/listen/${topicId}">Listening</button>
      <button class="ghost" data-go="/spell/${topicId}">Type the term</button>
    </div>
    <div class="lesson-grid">
      ${words.map((word) => `
        <article class="card">
          <div class="row">
            <strong>${word.en}</strong>
            <button class="icon-btn" data-speak="${word.en}" data-audio="${pronunciationAudio(word)}">♪</button>
            ${meaningRevealHtml(word)}
            ${moveArrowHtml(word)}
          </div>
          ${pronunciationHtml(word)}
          ${ui.seenMeanings[word.id] ? `<p class="vi-meaning">${vietnameseMeaning(word)}</p>` : ""}
          ${word.example ? `<p class="example">${word.example}</p>` : ""}
        </article>
      `).join("")}
    </div>
  `);
}

function startFlash(deckId) {
  const source = deckId === "due" ? dueWords() : wordsByTopic(deckId);
  ui.flashDeck = source.length ? source : DATA.words;
  ui.flashIndex = 0;
  ui.flashRevealed = false;
}

function renderFlash(deckId) {
  if (!ui.flashDeck.length) startFlash(deckId);
  if (ui.flashIndex >= ui.flashDeck.length) {
    return layout("vocab", `
      <div class="done-card">
        <h2 class="page-title">Deck complete</h2>
        <p class="lead">You reviewed every card in this set. Go back to the topic or take a quiz.</p>
        <div class="row">
          <button class="primary" data-go="/vocab">Back to vocabulary</button>
          <button class="ghost" data-restart-flash="${deckId}">Study again</button>
        </div>
      </div>
    `);
  }
  const word = ui.flashDeck[ui.flashIndex];
  return layout("vocab", `
    <div class="flash-wrap">
      <div class="progress-line"><span>Card ${ui.flashIndex + 1}/${ui.flashDeck.length}</span><span>${topicTitle(word.topic)}</span></div>
      <article class="flash">
        <div>
          <div class="kicker">Listen, then recall the meaning</div>
          <div class="row">
            <div class="word">${word.en}</div>
            <button class="icon-btn" data-speak="${word.en}" data-audio="${pronunciationAudio(word)}">♪</button>
            ${meaningRevealHtml(word)}
            ${flashNavHtml()}
          </div>
          ${pronunciationHtml(word)}
          ${ui.seenMeanings[word.id] ? `<p class="vi-meaning">${vietnameseMeaning(word)}</p>` : ""}
          <p class="example">${word.example}</p>
          <button class="ghost" data-speak="${word.example}">Hear example</button>
        </div>
      </article>
      <div class="actions">
        <button class="bad" data-review="0">Still learning</button>
        <button class="ok" data-review="1">I know this</button>
      </div>
    </div>
  `);
}

function reviewWord(remembered) {
  const word = ui.flashDeck[ui.flashIndex];
  const current = progress.words[word.id] || { mastery: 0, due: todayKey(), seen: 0 };
  current.seen += 1;
  if (remembered) {
    current.mastery = Math.min(5, current.mastery + 1);
    const wait = [0, 1, 2, 4, 7, 14][current.mastery];
    const due = new Date();
    due.setDate(due.getDate() + wait);
    current.due = due.toISOString().slice(0, 10);
    addXp(8);
  } else {
    current.mastery = Math.max(0, current.mastery - 1);
    current.due = todayKey();
    addXp(2);
  }
  progress.words[word.id] = current;
  progress.daily.vocab += 1;
  saveProgress();
  ui.flashIndex += 1;
  ui.flashRevealed = false;
}

function startQuiz(scope) {
  const pool = scope === "all" ? DATA.words : wordsByTopic(scope);
  const questions = shuffle(pool).slice(0, Math.min(8, pool.length)).map((word) => {
    const choices = shuffle([word, ...shuffle(DATA.words.filter((item) => item.id !== word.id)).slice(0, 3)]);
    return { word, choices, picked: null };
  });
  ui.quiz = { scope, questions, index: 0, score: 0, locked: false, kind: "vocab" };
}

function renderQuiz(scope) {
  if (!ui.quiz || ui.quiz.kind !== "vocab" || ui.quiz.scope !== scope) startQuiz(scope);
  const quiz = ui.quiz;
  if (quiz.index >= quiz.questions.length) {
    return layout("vocab", `
      <div class="done-card">
        <h2 class="page-title">Score ${quiz.score}/${quiz.questions.length}</h2>
        <p class="lead">The quiz checks meaning, not just card flipping.</p>
        <div class="row">
          <button class="primary" data-restart-quiz="${scope}">Try again</button>
          <button class="ghost" data-go="/vocab">Back to vocabulary</button>
        </div>
      </div>
    `);
  }
  const current = quiz.questions[quiz.index];
  return layout("vocab", `
    <div class="quiz">
      <div class="progress-line"><span>Question ${quiz.index + 1}/${quiz.questions.length}</span><span>Score ${quiz.score}</span></div>
      <div class="kicker">Choose the correct meaning</div>
      <div class="row">
        <h2 class="page-title">${current.word.en}</h2>
        <button class="icon-btn" data-speak="${current.word.en}" data-audio="${pronunciationAudio(current.word)}">♪</button>
      </div>
      <div class="choices">
        ${current.choices.map((choice, index) => {
          let cls = "choice";
          if (current.picked !== null) {
            if (choice.id === current.word.id) cls += " correct";
            else if (index === current.picked) cls += " wrong";
          }
          return `<button class="${cls}" data-pick="${index}">${choice.meaning}</button>`;
        }).join("")}
      </div>
      ${current.picked !== null ? `<button class="primary" data-next-quiz="1" style="margin-top:16px">Next question</button>` : ""}
    </div>
  `);
}

function practicePool(scope) {
  return scope === "all" || scope === "due" ? DATA.words : wordsByTopic(scope);
}

function startListen(scope) {
  const pool = practicePool(scope);
  const questions = shuffle(pool).slice(0, Math.min(8, pool.length)).map((word) => {
    const choices = shuffle([word, ...shuffle(DATA.words.filter((item) => item.id !== word.id)).slice(0, 3)]);
    return { word, choices, picked: null };
  });
  ui.listen = { scope, questions, index: 0, score: 0 };
}

function renderListen(scope) {
  if (!ui.listen || ui.listen.scope !== scope) startListen(scope);
  const quiz = ui.listen;
  if (quiz.index >= quiz.questions.length) {
    return layout("vocab", `
      <div class="done-card">
        <h2 class="page-title">Listening score ${quiz.score}/${quiz.questions.length}</h2>
        <p class="lead">You matched the sound of each term to its meaning.</p>
        <div class="row">
          <button class="primary" data-restart-listen="${scope}">Try again</button>
          <button class="ghost" data-go="/vocab">Back to vocabulary</button>
        </div>
      </div>
    `);
  }
  const current = quiz.questions[quiz.index];
  return layout("vocab", `
    <div class="quiz">
      <div class="progress-line"><span>Question ${quiz.index + 1}/${quiz.questions.length}</span><span>Score ${quiz.score}</span></div>
      <div class="kicker">Listen, then choose the meaning</div>
      <div class="row" style="margin: 12px 0 18px">
        <button class="primary" data-speak="${current.word.en}" data-audio="${pronunciationAudio(current.word)}">Play term</button>
      </div>
      <div class="choices">
        ${current.choices.map((choice, index) => {
          let cls = "choice";
          if (current.picked !== null) {
            if (choice.id === current.word.id) cls += " correct";
            else if (index === current.picked) cls += " wrong";
          }
          return `<button class="${cls}" data-listen-pick="${index}">${choice.meaning}</button>`;
        }).join("")}
      </div>
      ${current.picked !== null ? `<p class="feedback">${current.word.en} ${pronunciationItem(current.word)?.ipa || current.word.ipa}</p><button class="primary" data-next-listen="1" style="margin-top:16px">Next question</button>` : ""}
    </div>
  `);
}

function startSpell(scope) {
  const pool = practicePool(scope);
  ui.spell = {
    scope,
    questions: shuffle(pool).slice(0, Math.min(8, pool.length)).map((word) => ({ word, typed: "", checked: false, correct: false })),
    index: 0,
    score: 0,
  };
}

function normalizeTerm(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function renderSpell(scope) {
  if (!ui.spell || ui.spell.scope !== scope) startSpell(scope);
  const quiz = ui.spell;
  if (quiz.index >= quiz.questions.length) {
    return layout("vocab", `
      <div class="done-card">
        <h2 class="page-title">Typing score ${quiz.score}/${quiz.questions.length}</h2>
        <p class="lead">Spelling the term from its meaning is the check that sticks.</p>
        <div class="row">
          <button class="primary" data-restart-spell="${scope}">Try again</button>
          <button class="ghost" data-go="/vocab">Back to vocabulary</button>
        </div>
      </div>
    `);
  }
  const current = quiz.questions[quiz.index];
  return layout("vocab", `
    <div class="quiz">
      <div class="progress-line"><span>Question ${quiz.index + 1}/${quiz.questions.length}</span><span>Score ${quiz.score}</span></div>
      <div class="kicker">Type the electronics term</div>
      <h2 class="page-title">${current.word.meaning}</h2>
      <p class="example">${current.word.example}</p>
      <form class="spell-form" data-spell-form="1">
        <input id="spell-input" type="text" autocomplete="off" value="${current.typed.replace(/"/g, "&quot;")}" ${current.checked ? "disabled" : ""} placeholder="Type the English term" />
        ${current.checked ? "" : `<button class="primary" type="submit">Check</button>`}
      </form>
      ${current.checked ? `<div class="feedback">${current.correct ? "Correct." : `Answer: ${current.word.en}`}</div><button class="primary" data-next-spell="1" style="margin-top:16px">Next question</button>` : ""}
    </div>
  `);
}

function renderTalkList() {
  return layout("talk", `
    <div class="kicker">Office talk</div>
    <h2 class="page-title">Practice real workplace conversations</h2>
    <p class="lead">Listen to the dialogue, repeat your lines, then choose the best reply.</p>
    <div class="scene-grid">
      ${DATA.talks.map((talk) => `
        <button class="scene" data-go="/talk/${talk.id}">
          <span class="tag">${progress.talks[talk.id]?.done ? "Practiced" : talk.place}</span>
          <h3>${talk.title}</h3>
          <p>${talk.goal}</p>
        </button>
      `).join("")}
    </div>
  `);
}

function renderTalk(talkId) {
  const talk = DATA.talks.find((item) => item.id === talkId);
  if (!talk) return renderTalkList();
  return layout("talk", `
    <button class="ghost" data-go="/talk">← Scenarios</button>
    <div class="kicker">${talk.place}</div>
    <h2 class="page-title">${talk.title}</h2>
    <p class="lead">${talk.goal}</p>
    <div class="row" style="margin: 12px 0">
      <button class="primary" data-speak-all="${talk.id}">Play dialogue</button>
      <button class="ghost" data-go="/talk-quiz/${talk.id}">Practice replies</button>
    </div>
    <div class="chat">
      ${talk.lines.map((line) => `
        <div class="bubble ${line.me ? "me" : ""}">
          <strong>${line.who}</strong>
          <div class="row">
            <span>${line.en}</span>
            <button class="icon-btn" data-speak="${line.en}">♪</button>
          </div>
        </div>
      `).join("")}
    </div>
    <h3>Key phrases</h3>
    <div class="phrases">
      ${talk.phrases.map((phrase) => `<button class="phrase" data-speak="${phrase}">${phrase}</button>`).join("")}
    </div>
    <div class="speak-box">
      <strong>Repeat your lines</strong>
      <p class="muted">Listen, then say the line. If your browser supports the microphone, the app will check what you said.</p>
      ${talk.lines.filter((line) => line.me).map((line, index) => `
        <div class="row" style="margin-top:10px">
          <button class="ghost" data-speak="${line.en}">Hear: ${line.en}</button>
          <button class="primary" data-listen="${line.en}">Say line ${index + 1}</button>
        </div>
      `).join("")}
      <p id="speech-result" class="muted"></p>
    </div>
  `);
}

function startTalkQuiz(talkId) {
  const talk = DATA.talks.find((item) => item.id === talkId);
  ui.quiz = {
    kind: "talk",
    scope: talkId,
    questions: talk.quiz.map((item) => ({ ...item, picked: null })),
    index: 0,
    score: 0,
  };
}

function renderChoiceQuiz(kind, backPath, title) {
  const quiz = ui.quiz;
  if (quiz.index >= quiz.questions.length) {
    if (!quiz.finished) {
      quiz.finished = true;
      if (kind === "talk") {
        progress.talks[quiz.scope] = { done: true, score: quiz.score };
        progress.daily.talk = 1;
        addXp(20);
      }
      if (kind === "grammar") {
        const prev = progress.lessons[quiz.scope] || {};
        progress.lessons[quiz.scope] = { ...prev, done: true, score: quiz.score, read: true };
        progress.daily.grammar = 1;
        addXp(20);
      }
      saveProgress();
    }
    return layout(kind === "talk" ? "talk" : "grammar", `
      <div class="done-card">
        <h2 class="page-title">${title}: ${quiz.score}/${quiz.questions.length}</h2>
        <p class="lead">Review any missed explanations, then continue with another scenario or lesson.</p>
        <button class="primary" data-go="${backPath}">Continue</button>
      </div>
    `);
  }
  const current = quiz.questions[quiz.index];
  return layout(kind === "talk" ? "talk" : "grammar", `
    <div class="quiz">
      <div class="progress-line"><span>Question ${quiz.index + 1}/${quiz.questions.length}</span><span>Score ${quiz.score}</span></div>
      <h2 class="page-title">${current.q}</h2>
      <div class="choices">
        ${current.choices.map((choice, index) => {
          let cls = "choice";
          if (current.picked !== null) {
            if (index === current.answer) cls += " correct";
            else if (index === current.picked) cls += " wrong";
          }
          return `<button class="${cls}" data-pick="${index}">${choice}</button>`;
        }).join("")}
      </div>
      ${current.picked !== null ? `<div class="feedback">${current.explain}</div><button class="primary" data-next-quiz="1" style="margin-top:16px">Next question</button>` : ""}
    </div>
  `);
}

function renderGrammar() {
  return layout("grammar", `
    <div class="kicker">Grammar</div>
    <h2 class="page-title">A path based on STUDY_4</h2>
    <p class="source-note">Lessons follow your grammar notes: 12 tenses, parts of speech, articles, prepositions, modal verbs, passive voice, conditionals, questions, and reported speech.</p>
    <div class="row" style="margin-bottom:18px">
      <button class="primary" data-go="/verbs">Irregular verb table</button>
    </div>
    ${DATA.grammarGroups.map((group) => `
      <section class="group-block">
        <h3>${group.title}</h3>
        <p class="muted">${group.blurb}</p>
        <div class="lesson-grid">
          ${DATA.lessons.filter((lesson) => lesson.group === group.id).map((lesson) => `
            <button class="lesson" data-go="/lesson/${lesson.id}">
              <span class="tag">${progress.lessons[lesson.id]?.done ? "Practiced" : lesson.vi}</span>
              <h3>${lesson.title}</h3>
              <p>${lesson.summary}</p>
            </button>
          `).join("")}
        </div>
      </section>
    `).join("")}
  `);
}

function renderLesson(lessonId) {
  const lesson = DATA.lessons.find((item) => item.id === lessonId);
  if (!lesson) return renderGrammar();
  progress.lessons[lesson.id] = { ...(progress.lessons[lesson.id] || {}), read: true };
  saveProgress();
  return layout("grammar", `
    <button class="ghost" data-go="/grammar">← Grammar</button>
    <div class="kicker">${lesson.vi}</div>
    <h2 class="page-title">${lesson.title}</h2>
    <article class="card lesson-body">
      <p>${lesson.summary}</p>
      <h4>Uses</h4>
      <ul class="rule-list">${lesson.uses.map((item) => `<li>${item}</li>`).join("")}</ul>
      <h4>Forms</h4>
      <table class="form-table">
        <thead><tr><th>Sentence type</th><th>Pattern</th><th>Example</th></tr></thead>
        <tbody>
          ${lesson.forms.map((form) => `<tr><td>${form.label}</td><td>${form.pattern}</td><td>${form.example} <button class="icon-btn" data-speak="${form.example}">♪</button></td></tr>`).join("")}
        </tbody>
      </table>
      <h4>Notes</h4>
      <ul class="rule-list">${lesson.notes.map((item) => `<li>${item}</li>`).join("")}</ul>
      <h4>Signal words</h4>
      <div class="phrases">${lesson.signs.map((item) => `<span class="phrase">${item}</span>`).join("")}</div>
      <h4>Examples</h4>
      <ul class="example-list">${lesson.examples.map((item) => `<li><b>${item.en}</b></li>`).join("")}</ul>
    </article>
    <div class="row" style="margin-top:16px">
      <button class="primary" data-go="/grammar-quiz/${lesson.id}">Practice</button>
    </div>
  `);
}

function startGrammarQuiz(lessonId) {
  const lesson = DATA.lessons.find((item) => item.id === lessonId);
  ui.quiz = {
    kind: "grammar",
    scope: lessonId,
    questions: lesson.quiz.map((item) => ({ ...item, picked: null })),
    index: 0,
    score: 0,
  };
}

function renderVerbs() {
  const q = ui.verbQuery.trim().toLowerCase();
  const rows = DATA.verbs.filter((row) => row.join(" ").toLowerCase().includes(q));
  return layout("grammar", `
    <button class="ghost" data-go="/grammar">← Grammar</button>
    <h2 class="page-title">Irregular verbs</h2>
    <p class="lead">V1 / V2 / V3 forms from the Past simple section of STUDY_4.</p>
    <input class="search" id="verb-search" type="text" placeholder="Search go, went, gone..." value="${ui.verbQuery}" />
    <div class="row" style="margin-bottom:12px">
      <button class="primary" data-go="/verb-quiz">V2 / V3 quiz</button>
    </div>
    <table class="verb-table">
      <thead><tr><th>V1</th><th>V2</th><th>V3</th></tr></thead>
      <tbody>
        ${rows.map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join("")}
      </tbody>
    </table>
  `);
}

function startVerbQuiz() {
  const questions = shuffle(DATA.verbs).slice(0, 8).map((row) => {
    const askV3 = Math.random() > 0.5;
    const answer = askV3 ? row[2] : row[1];
    const distractors = shuffle(DATA.verbs.filter((item) => item[0] !== row[0])).slice(0, 3).map((item) => askV3 ? item[2] : item[1]);
    return {
      q: askV3 ? `What is the V3 of "${row[0]}"?` : `What is the V2 of "${row[0]}"?`,
      choices: shuffle([answer, ...distractors]),
      answerText: answer,
      picked: null,
      explain: `${row[0]} → ${row[1]} → ${row[2]}`,
    };
  });
  ui.verbQuiz = { questions, index: 0, score: 0 };
}

function renderVerbQuiz() {
  if (!ui.verbQuiz) startVerbQuiz();
  const quiz = ui.verbQuiz;
  if (quiz.index >= quiz.questions.length) {
    if (!quiz.finished) {
      quiz.finished = true;
      addXp(12);
    }
    return layout("grammar", `
      <div class="done-card">
        <h2 class="page-title">Score ${quiz.score}/${quiz.questions.length}</h2>
        <div class="row">
          <button class="primary" data-restart-verbs="1">Try again</button>
          <button class="ghost" data-go="/verbs">Back to verb table</button>
        </div>
      </div>
    `);
  }
  const current = quiz.questions[quiz.index];
  return layout("grammar", `
    <div class="quiz">
      <div class="progress-line"><span>Question ${quiz.index + 1}/${quiz.questions.length}</span><span>Score ${quiz.score}</span></div>
      <h2 class="page-title">${current.q}</h2>
      <div class="choices">
        ${current.choices.map((choice, index) => {
          let cls = "choice";
          if (current.picked !== null) {
            if (choice === current.answerText) cls += " correct";
            else if (index === current.picked) cls += " wrong";
          }
          return `<button class="${cls}" data-verb-pick="${index}">${choice}</button>`;
        }).join("")}
      </div>
      ${current.picked !== null ? `<div class="feedback">${current.explain}</div><button class="primary" data-next-verb="1" style="margin-top:16px">Next question</button>` : ""}
    </div>
  `);
}

function renderProgress() {
  return layout("progress", `
    <div class="kicker">Progress</div>
    <h2 class="page-title">Where you are now</h2>
    <div class="stat-grid">
      <article><span class="muted">Day streak</span><strong>${progress.streak}</strong></article>
      <article><span class="muted">XP</span><strong>${progress.xp}</strong></article>
      <article><span class="muted">Words mastered</span><strong>${learnedCount()}</strong></article>
      <article><span class="muted">Grammar lessons</span><strong>${lessonDoneCount()}/${DATA.lessons.length}</strong></article>
    </div>
    <div class="row" style="margin-top:20px">
      <button class="ghost" data-reset="1">Clear progress on this device</button>
    </div>
  `);
}

function render() {
  const route = parseRoute();
  let html = "";
  if (route.name === "home") html = renderHome();
  else if (route.name === "vocab") html = renderVocab();
  else if (route.name === "topic") html = renderTopic(route.id);
  else if (route.name === "flash") {
    if (!ui.flashDeck.length || ui.flashDeckId !== route.id) {
      ui.flashDeckId = route.id;
      startFlash(route.id);
    }
    html = renderFlash(route.id);
  } else if (route.name === "quiz") html = renderQuiz(route.id || "all");
  else if (route.name === "listen") html = renderListen(route.id || "all");
  else if (route.name === "spell") html = renderSpell(route.id || "all");
  else if (route.name === "grammar") html = renderGrammar();
  else if (route.name === "lesson") html = renderLesson(route.id);
  else if (route.name === "grammar-quiz") {
    if (!ui.quiz || ui.quiz.kind !== "grammar" || ui.quiz.scope !== route.id) startGrammarQuiz(route.id);
    html = renderChoiceQuiz("grammar", `/lesson/${route.id}`, "Grammar");
  } else if (route.name === "verbs") html = renderVerbs();
  else if (route.name === "verb-quiz") html = renderVerbQuiz();
  else if (route.name === "progress") html = renderProgress();
  else html = renderHome();

  document.getElementById("app").innerHTML = html;
  bind();
}

function bind() {
  document.querySelectorAll("[data-go]").forEach((el) => {
    el.addEventListener("click", () => go(el.dataset.go));
  });
  document.querySelectorAll("[data-speak]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      speak(el.dataset.speak, el.dataset.audio);
    });
  });
  document.querySelectorAll("[data-speak-all]").forEach((el) => {
    el.addEventListener("click", () => {
      const talk = DATA.talks.find((item) => item.id === el.dataset.speakAll);
      speak(talk.lines.map((line) => line.en).join(" "));
    });
  });
  document.querySelectorAll("[data-review]").forEach((el) => {
    el.addEventListener("click", () => {
      reviewWord(el.dataset.review === "1");
      render();
    });
  });
  const flashPrev = document.querySelector("[data-flash-prev]");
  if (flashPrev) flashPrev.addEventListener("click", () => {
    if (ui.flashIndex > 0) ui.flashIndex -= 1;
    render();
  });
  const flashNext = document.querySelector("[data-flash-next]");
  if (flashNext) flashNext.addEventListener("click", () => {
    ui.flashIndex += 1;
    render();
  });
  const restartFlash = document.querySelector("[data-restart-flash]");
  if (restartFlash) restartFlash.addEventListener("click", () => {
    startFlash(restartFlash.dataset.restartFlash);
    render();
  });
  document.querySelectorAll("[data-pick]").forEach((el) => {
    el.addEventListener("click", () => {
      const quiz = ui.quiz;
      const current = quiz.questions[quiz.index];
      if (current.picked !== null) return;
      current.picked = Number(el.dataset.pick);
      const correct = quiz.kind === "vocab"
        ? current.choices[current.picked].id === current.word.id
        : current.picked === current.answer;
      if (correct) {
        quiz.score += 1;
        addXp(6);
      }
      render();
    });
  });
  const nextQuiz = document.querySelector("[data-next-quiz]");
  if (nextQuiz) nextQuiz.addEventListener("click", () => {
    ui.quiz.index += 1;
    render();
  });
  const restartQuiz = document.querySelector("[data-restart-quiz]");
  if (restartQuiz) restartQuiz.addEventListener("click", () => {
    startQuiz(restartQuiz.dataset.restartQuiz);
    render();
  });
  document.querySelectorAll("[data-listen-pick]").forEach((el) => {
    el.addEventListener("click", () => {
      const quiz = ui.listen;
      const current = quiz.questions[quiz.index];
      if (current.picked !== null) return;
      current.picked = Number(el.dataset.listenPick);
      if (current.choices[current.picked].id === current.word.id) {
        quiz.score += 1;
        addXp(6);
        progress.daily.vocab += 1;
        saveProgress();
      }
      render();
    });
  });
  const nextListen = document.querySelector("[data-next-listen]");
  if (nextListen) nextListen.addEventListener("click", () => {
    ui.listen.index += 1;
    render();
  });
  const restartListen = document.querySelector("[data-restart-listen]");
  if (restartListen) restartListen.addEventListener("click", () => {
    startListen(restartListen.dataset.restartListen);
    render();
  });
  const spellForm = document.querySelector("[data-spell-form]");
  if (spellForm) spellForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const quiz = ui.spell;
    const current = quiz.questions[quiz.index];
    if (current.checked) return;
    const input = document.getElementById("spell-input");
    current.typed = input ? input.value : "";
    current.checked = true;
    current.correct = normalizeTerm(current.typed) === normalizeTerm(current.word.en);
    if (current.correct) {
      quiz.score += 1;
      addXp(6);
      progress.daily.vocab += 1;
      saveProgress();
    }
    render();
  });
  const nextSpell = document.querySelector("[data-next-spell]");
  if (nextSpell) nextSpell.addEventListener("click", () => {
    ui.spell.index += 1;
    render();
    document.getElementById("spell-input")?.focus();
  });
  const restartSpell = document.querySelector("[data-restart-spell]");
  if (restartSpell) restartSpell.addEventListener("click", () => {
    startSpell(restartSpell.dataset.restartSpell);
    render();
  });
  if (document.getElementById("spell-input") && !ui.spell?.questions[ui.spell.index]?.checked) {
    document.getElementById("spell-input").focus();
  }
  document.querySelectorAll("[data-listen]").forEach((el) => {
    el.addEventListener("click", () => listenAndCompare(el.dataset.listen));
  });
  const search = document.getElementById("verb-search");
  if (search) {
    search.addEventListener("input", () => {
      ui.verbQuery = search.value;
      render();
      const again = document.getElementById("verb-search");
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    });
  }
  document.querySelectorAll("[data-verb-pick]").forEach((el) => {
    el.addEventListener("click", () => {
      const current = ui.verbQuiz.questions[ui.verbQuiz.index];
      if (current.picked !== null) return;
      current.picked = Number(el.dataset.verbPick);
      if (current.choices[current.picked] === current.answerText) {
        ui.verbQuiz.score += 1;
        addXp(5);
      }
      render();
    });
  });
  const nextVerb = document.querySelector("[data-next-verb]");
  if (nextVerb) nextVerb.addEventListener("click", () => {
    ui.verbQuiz.index += 1;
    render();
  });
  const restartVerbs = document.querySelector("[data-restart-verbs]");
  if (restartVerbs) restartVerbs.addEventListener("click", () => {
    startVerbQuiz();
    render();
  });
  document.querySelectorAll("[data-eye]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = el.dataset.eye;
      ui.seenMeanings[id] = !ui.seenMeanings[id];
      render();
    });
  });
  document.querySelectorAll("[data-move-old]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      moveWordToOld(el.dataset.moveOld);
    });
  });
  document.querySelectorAll("[data-move-back]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      moveWordBack(el.dataset.moveBack);
    });
  });
  const vocabFile = document.getElementById("vocab-file");
  if (vocabFile) vocabFile.addEventListener("change", () => {
    const file = vocabFile.files && vocabFile.files[0];
    importSpreadsheet(file);
  });
  const pdfFile = document.getElementById("pdf-file");
  if (pdfFile) pdfFile.addEventListener("change", () => {
    const file = pdfFile.files && pdfFile.files[0];
    importPdf(file);
  });
  const template = document.querySelector("[data-template]");
  if (template) template.addEventListener("click", downloadTemplate);
  document.querySelectorAll("[data-delete-topic]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      deleteTopic(el.dataset.deleteTopic);
    });
  });
  const restoreTopicsButton = document.querySelector("[data-restore-topics]");
  if (restoreTopicsButton) restoreTopicsButton.addEventListener("click", restoreTopics);
  const clearImport = document.querySelector("[data-clear-import]");
  if (clearImport) clearImport.addEventListener("click", () => {
    if (!confirm("Remove words imported from spreadsheets?")) return;
    importedWords = [];
    oldWordIds = new Set([...oldWordIds].filter((id) => BUILTIN_WORDS.some((word) => word.id === id)));
    saveImportedWords();
    saveOldWords();
    syncVocabulary();
    ui.importStatus = "Imported words were removed.";
    render();
  });
  const reset = document.querySelector("[data-reset]");
  if (reset) reset.addEventListener("click", () => {
    if (confirm("Clear all learning progress on this device?")) {
      progress = defaultProgress();
      saveProgress();
      render();
    }
  });
}

function listenAndCompare(target) {
  const Result = window.SpeechRecognition || window.webkitSpeechRecognition;
  const box = document.getElementById("speech-result");
  if (!Result) {
    if (box) box.textContent = "This browser does not support speech recognition. You can still listen and repeat.";
    return;
  }
  const rec = new Result();
  rec.lang = "en-US";
  rec.onresult = (event) => {
    const said = event.results[0][0].transcript;
    const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
    const ok = normalize(said) === normalize(target) || normalize(said).includes(normalize(target).split(" ")[0]);
    if (box) box.textContent = ok ? `Nice: "${said}"` : `You said: "${said}". Target: "${target}"`;
    if (ok) addXp(6);
  };
  rec.onerror = () => {
    if (box) box.textContent = "The microphone could not be heard. Try again, or just practice listening.";
  };
  if (box) box.textContent = "Listening...";
  rec.start();
}

window.addEventListener("hashchange", () => {
  const route = parseRoute();
  if (route.name !== "flash") {
    ui.flashDeck = [];
    ui.flashDeckId = "";
  }
  render();
});

if (!location.hash) location.hash = "#/home";
render();
loadPronunciations();
loadCloudState();
