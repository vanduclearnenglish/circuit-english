import {
  fetchCloudState,
  saveCloudState,
  recordUploadToDb,
  lookupPronunciations,
  lookupMeanings,
  uploadSpreadsheet,
  extractPdfText,
  runPdfOcr,
  scanPdfVocabulary,
} from "./api.js";
import {
  todayKey,
  yesterdayKey,
  slugTopic,
  wordKey,
  hasVietnameseText,
} from "./utils.js";

export const DATA = window.APP_DATA;
export const OLD_TOPIC = {
  id: "old",
  title: "Old",
  blurb: "Archived words moved out of active folders",
};

export const DEFAULT_LEARNER_ID = "vanduc-main";
const PROFILE_KEY = "vanduc-english-profile-v2";
const THEME_KEY = "vanduc-theme";
const LEGACY_KEYS = [
  "circuit-english-progress-v2",
  "circuit-english-imported-v1",
  "circuit-english-hidden-topics-v1",
  "circuit-english-old-words-v1",
  "vanduc-english-backup-v3",
];

let renderHook = () => {};
let toastHook = () => {};

export function registerHooks({ onRender, onToast }) {
  if (onRender) renderHook = onRender;
  if (onToast) toastHook = onToast;
}

export function notify(message, type = "info") {
  toastHook(message, type);
}

export function requestRender() {
  renderHook();
}

export function defaultProgress() {
  return {
    xp: 0,
    streak: 0,
    lastStudy: "",
    words: {},
    lessons: {},
    talks: {},
    grammarTalks: {},
    daily: { date: todayKey(), vocab: 0, talk: 0, grammar: 0 },
  };
}

function normalizeDaily(prog) {
  if (!prog.daily || prog.daily.date !== todayKey()) {
    prog.daily = { date: todayKey(), vocab: 0, talk: 0, grammar: 0 };
  }
  return prog;
}

export function getLearnerId() {
  const fromUrl = new URLSearchParams(location.search).get("learner") || "";
  if (/^[a-zA-Z0-9_-]{3,80}$/.test(fromUrl)) {
    localStorage.setItem(PROFILE_KEY, fromUrl);
    return fromUrl;
  }
  let id = localStorage.getItem(PROFILE_KEY);
  if (!id || !/^[a-zA-Z0-9_-]{3,80}$/.test(id)) {
    id = DEFAULT_LEARNER_ID;
    localStorage.setItem(PROFILE_KEY, id);
  }
  return id;
}

export function setLearnerId(nextId) {
  const clean = String(nextId || "").trim();
  if (!/^[a-zA-Z0-9_-]{3,80}$/.test(clean)) {
    throw new Error("Sync ID must be 3–80 letters, numbers, underscores, or hyphens.");
  }
  localStorage.setItem(PROFILE_KEY, clean);
  return clean;
}

export function getSyncUrl() {
  const url = new URL(location.href);
  url.searchParams.set("learner", getLearnerId());
  url.hash = "#/home";
  return url.toString();
}

export const store = {
  progress: defaultProgress(),
  importedWords: [],
  uploads: [],
  oldWordIds: new Set(),
  hiddenTopics: [],
  cloud: {
    status: "idle", // idle | loading | synced | syncing | offline | error
    ready: false,
    lastSavedAt: "",
    error: "",
  },
  pronunciation: {
    oxfordReady: false,
    dictReady: false,
    loading: true,
    oxfordItems: {},
    dictItems: {},
  },
  ui: {
    // Vocab
    vocabSearch: "",
    topicSearch: "",
    topicFilter: "all", // all | due | learning | mastered
    showAllMeanings: false,
    importPanelOpen: false,
    importTab: "excel", // excel | pdf
    importBusy: false,
    importStatus: "",
    uploadProgress: null, // { state: "working"|"done"|"error", step, detail, pct, folderId, folderTitle, savedToDb }
    seenMeanings: {},
    // Flashcards
    flashDeckId: "",
    flashDeck: [],
    flashIndex: 0,
    flashRevealed: false,
    // Quiz
    quizScope: "all",
    quizCount: 10,
    practice: null,
    // Grammar & Talk
    grammarTab: "lessons", // lessons | talk | office | verbs
    grammarSearch: "",
    verbQuery: "",
    verbQuiz: null,
    choiceQuiz: null,
    grammarTalkId: "",
    grammarTalkPick: null,
    speakingLineIndex: -1,
    speechFeedback: null,
  },
};

// Clear any legacy local vocabulary caches so MongoDB is the single source of truth
LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));

function applyHydratedState(data) {
  if (data.progress && typeof data.progress === "object") {
    store.progress = normalizeDaily({ ...defaultProgress(), ...data.progress });
  }
  if (Array.isArray(data.words)) store.importedWords = data.words;
  if (Array.isArray(data.uploads)) store.uploads = data.uploads;
  if (Array.isArray(data.oldWordIds)) store.oldWordIds = new Set(data.oldWordIds.filter(Boolean));
  if (Array.isArray(data.hiddenTopics)) store.hiddenTopics = data.hiddenTopics.filter(Boolean);
  syncVocabulary();
}

let cloudTimer = 0;
let pendingSave = false;
let initialLoadPromise = null;
let localMutationCount = 0;

function buildCloudPayload() {
  return {
    progress: store.progress,
    words: store.importedWords,
    oldWordIds: [...store.oldWordIds],
    hiddenTopics: store.hiddenTopics,
  };
}

export async function waitForCloudLoad() {
  if (initialLoadPromise) {
    try {
      await initialLoadPromise;
    } catch {}
  }
}

export async function saveCloudNow() {
  localMutationCount += 1;
  clearTimeout(cloudTimer);
  pendingSave = false;
  store.cloud.status = "syncing";
  store.cloud.error = "";
  updateSyncIndicators();
  try {
    const result = await saveCloudState(getLearnerId(), buildCloudPayload());
    store.cloud.ready = true;
    store.cloud.status = "synced";
    store.cloud.lastSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    updateSyncIndicators();
    return result;
  } catch (err) {
    store.cloud.status = "error";
    store.cloud.error = err.message || "MongoDB save failed";
    updateSyncIndicators();
    throw err;
  }
}

export function queueSave() {
  pendingSave = true;
  store.cloud.status = "syncing";
  updateSyncIndicators();
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(() => {
    saveCloudNow().catch(() => {});
  }, 450);
}

export function flushPendingSave() {
  if (!pendingSave) return;
  clearTimeout(cloudTimer);
  pendingSave = false;
  saveCloudState(getLearnerId(), buildCloudPayload(), { keepalive: true }).catch(() => {});
}

function updateSyncIndicators() {
  document.querySelectorAll("[data-sync-badge]").forEach((el) => {
    const status = store.cloud.status;
    el.dataset.syncState = status;
    const labelEl = el.querySelector("[data-sync-label]");
    if (labelEl) {
      labelEl.textContent =
        status === "synced"
          ? "MongoDB synced"
          : status === "syncing"
          ? "Saving to DB..."
          : status === "loading"
          ? "Connecting DB..."
          : status === "offline"
          ? "Local fallback"
          : "DB sync error";
    }
  });
}

export async function loadCloud() {
  const startMutation = localMutationCount;
  store.cloud.status = "loading";
  store.cloud.error = "";
  updateSyncIndicators();
  const task = (async () => {
    try {
      const data = await fetchCloudState(getLearnerId());
      store.cloud.ready = true;
      if (localMutationCount !== startMutation) {
        // User mutated while initial load was in-flight; keep newer state and save it.
        await saveCloudNow().catch(() => {});
        return;
      }
      if (data.found) {
        applyHydratedState(data);
        store.cloud.status = "synced";
        store.cloud.lastSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      } else {
        if (Array.isArray(data.uploads)) store.uploads = data.uploads;
        await saveCloudNow().catch(() => {});
      }
    } catch (err) {
      store.cloud.ready = false;
      store.cloud.status = "offline";
      store.cloud.error = err.message || "Could not reach MongoDB";
    }
    syncVocabulary();
    requestRender();
  })();
  initialLoadPromise = task;
  await task;
}

export async function switchLearnerAccount(newId) {
  const clean = setLearnerId(newId);
  store.progress = defaultProgress();
  store.importedWords = [];
  store.oldWordIds = new Set();
  store.hiddenTopics = [];
  syncVocabulary();
  await loadCloud();
  await fillMissingMeanings();
  await loadAllPronunciations();
  notify(`Switched sync profile to ${clean.slice(0, 8)}…`, "ok");
}

// Theme
export function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function toggleTheme() {
  const next = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {}
  requestRender();
}

// Progress & XP
export function touchStudy() {
  const today = todayKey();
  normalizeDaily(store.progress);
  if (store.progress.lastStudy === today) return;
  store.progress.streak =
    store.progress.lastStudy === yesterdayKey() ? store.progress.streak + 1 : 1;
  store.progress.lastStudy = today;
}

export function addXp(amount) {
  touchStudy();
  store.progress.xp += amount;
  queueSave();
}

export function updateWordMastery(wordId, remembered, xpGain = null) {
  const current = store.progress.words[wordId] || { mastery: 0, due: todayKey(), seen: 0 };
  current.seen += 1;
  if (remembered) {
    current.mastery = Math.min(5, current.mastery + 1);
    const waitDays = [0, 1, 2, 4, 7, 14][current.mastery];
    const due = new Date();
    due.setDate(due.getDate() + waitDays);
    current.due = due.toISOString().slice(0, 10);
    addXp(xpGain ?? 8);
  } else {
    current.mastery = Math.max(0, current.mastery - 1);
    current.due = todayKey();
    addXp(xpGain ?? 2);
  }
  store.progress.words[wordId] = current;
  normalizeDaily(store.progress);
  store.progress.daily.vocab += 1;
  queueSave();
}

// Vocabulary organization
export function placedWord(word) {
  if (!store.oldWordIds.has(word.id)) return word;
  return { ...word, topic: "old", topicTitle: "Old" };
}

export function importedTopics() {
  const topics = [];
  store.importedWords.forEach((word) => {
    if (store.oldWordIds.has(word.id)) return;
    if (!topics.some((t) => t.id === word.topic)) {
      topics.push({
        id: word.topic,
        title: word.topicTitle || (word.topic === "imported" ? "Imported" : word.topic),
        blurb:
          word.topicBlurb ||
          (String(word.topic).startsWith("pdf-")
            ? "Words collected from a PDF"
            : String(word.topic).startsWith("custom-")
            ? "Custom vocabulary folder"
            : "Words added from a spreadsheet"),
      });
    }
  });
  return topics;
}

export function syncVocabulary() {
  const hidden = new Set(store.hiddenTopics);
  const words = store.importedWords.map(placedWord);
  const topics = [...importedTopics()];
  if (words.some((w) => w.topic === "old")) topics.push(OLD_TOPIC);
  DATA.topics = topics.filter((t) => !hidden.has(t.id));
  DATA.words = words.filter((w) => !hidden.has(w.topic));

  if (store.ui.flashDeck.length) {
    store.ui.flashDeck = store.ui.flashDeck.map(
      (w) => DATA.words.find((item) => item.id === w.id) || w
    );
  }
}

export function wordsByTopic(topicId) {
  return DATA.words.filter((w) => w.topic === topicId);
}

export function topicTitle(topicId) {
  if (topicId === "all") return "All folders";
  if (topicId === "due") return "Due for review";
  return DATA.topics.find((t) => t.id === topicId)?.title || topicId;
}

export function dueWords() {
  const today = todayKey();
  return DATA.words.filter((w) => {
    const item = store.progress.words[w.id];
    return !item || item.due <= today;
  });
}

export function learnedCount() {
  const ids = new Set(DATA.words.map((w) => w.id));
  return Object.entries(store.progress.words).filter(
    ([id, item]) => ids.has(id) && item.mastery >= 3
  ).length;
}

export function learningCount() {
  const ids = new Set(DATA.words.map((w) => w.id));
  return Object.entries(store.progress.words).filter(
    ([id, item]) => ids.has(id) && item.mastery < 3 && (item.mastery >= 1 || item.seen > 0)
  ).length;
}

export function lessonDoneCount() {
  return Object.values(store.progress.lessons || {}).filter((i) => i?.done).length;
}

export function grammarTalkList(lessonId) {
  return DATA.grammarTalks?.[lessonId] || [];
}

export function grammarTalkDoneCount() {
  return Object.values(store.progress.grammarTalks || {}).filter((i) => i?.done).length;
}

export function grammarTalkTotal() {
  return Object.values(DATA.grammarTalks || {}).reduce((sum, items) => sum + items.length, 0);
}

export function officeTalkDoneCount() {
  return Object.values(store.progress.talks || {}).filter((i) => i?.done).length;
}

// Pronunciations
export function pronunciationItem(word) {
  const key = wordKey(word);
  if (store.pronunciation.oxfordReady && store.pronunciation.oxfordItems[key]?.found) {
    return store.pronunciation.oxfordItems[key];
  }
  if (store.pronunciation.dictItems[key]?.found) {
    return store.pronunciation.dictItems[key];
  }
  return null;
}

export function pronunciationAudio(word) {
  const item = pronunciationItem(word);
  return item?.audioUs || item?.audioUk || "";
}

export function ipaText(word) {
  const item = pronunciationItem(word);
  if (item?.found) {
    const bits = [];
    if (item.uk) bits.push(item.uk);
    if (item.us && item.us !== item.uk) bits.push(item.us);
    if (!bits.length && item.ipa) bits.push(item.ipa);
    if (bits.length) return bits.join(" · ");
  }
  return String(word?.ipa || "").trim();
}

function applyGeneratedIpa(words, items) {
  let count = 0;
  words.forEach((word) => {
    const item = items[wordKey(word)];
    if (!item?.found) return;
    word.ipa =
      item.us && item.uk && item.us !== item.uk
        ? `${item.uk} · ${item.us}`
        : item.ipa || item.uk || item.us;
    count += 1;
  });
  return count;
}

export async function loadAllPronunciations() {
  const words = [...new Set(DATA.words.map((w) => w.en))];
  if (!words.length) {
    store.pronunciation.loading = false;
    return;
  }
  store.pronunciation.loading = true;
  try {
    const { oxfordReady, items } = await lookupPronunciations(words);
    store.pronunciation.oxfordReady = oxfordReady;
    if (oxfordReady) {
      store.pronunciation.oxfordItems = items;
    } else {
      store.pronunciation.dictItems = items;
      store.pronunciation.dictReady = Object.values(items).some((i) => i.found);
    }
    applyGeneratedIpa(store.importedWords, items);
    queueSave();
  } catch {
    store.pronunciation.dictReady = false;
  }
  store.pronunciation.loading = false;
  requestRender();
}

export async function fillMissingMeanings() {
  const missing = store.importedWords.filter((w) => !hasVietnameseText(w.vi || w.meaning));
  if (!missing.length) return;
  try {
    const map = await lookupMeanings(missing.map((w) => w.en));
    let updated = 0;
    missing.forEach((word) => {
      const meaning = String(map[word.en.toLowerCase()] || "").trim();
      if (!hasVietnameseText(meaning)) return;
      word.meaning = meaning;
      word.vi = meaning;
      updated += 1;
    });
    if (updated) {
      queueSave();
      syncVocabulary();
      requestRender();
    }
  } catch {}
}

// Vocabulary mutations
function resolveTopic(value) {
  const text = String(value || "").trim();
  if (!text) return { id: "imported", title: "My Vocabulary", blurb: "Custom & imported words" };
  const existing = importedTopics().find(
    (t) => t.id === text.toLowerCase() || t.title.toLowerCase() === text.toLowerCase()
  );
  if (existing) return existing;
  return { id: `custom-${slugTopic(text)}`, title: text, blurb: "Custom vocabulary folder" };
}

function pdfFolder(filename) {
  const baseTitle = String(filename || "PDF").replace(/\.pdf$/i, "").trim() || "PDF";
  const usedIds = new Set([...importedTopics(), OLD_TOPIC].map((t) => t.id));
  const usedTitles = new Set([...importedTopics(), OLD_TOPIC].map((t) => t.title.toLowerCase()));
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

export async function refreshCloudBeforeImport() {
  await waitForCloudLoad();
  try {
    const data = await fetchCloudState(getLearnerId());
    store.cloud.ready = true;
    if (data.found) {
      applyHydratedState(data);
      store.cloud.status = "synced";
      store.cloud.lastSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
  } catch {
    // Keep current in-memory list if DB check temporarily fails
  }
}

function normalizedWordKey(value) {
  return String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
}

export async function addSingleWord({ en, meaning, topicName, example, ipa }) {
  await refreshCloudBeforeImport();
  const cleanEn = String(en || "").trim().replace(/\s+/g, " ");
  const cleanMeaning = String(meaning || "").trim();
  if (!cleanEn || !cleanMeaning) throw new Error("Please enter both the English word and its meaning.");

  const targetKey = normalizedWordKey(cleanEn);
  const dup = store.importedWords.find((w) => normalizedWordKey(w.en) === targetKey);
  if (dup) {
    const inOld = store.oldWordIds.has(dup.id);
    const folderLabel = inOld ? "Old" : dup.topicTitle || dup.topic;
    throw new Error(`"${cleanEn}" already exists in MongoDB (folder: ${folderLabel}).`);
  }

  const topic = resolveTopic(topicName || "My Vocabulary");
  const newWord = {
    id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    topic: topic.id,
    topicTitle: topic.title,
    topicBlurb: topic.blurb,
    en: cleanEn,
    ipa: String(ipa || "").trim(),
    meaning: cleanMeaning,
    vi: cleanMeaning,
    example: String(example || "").trim(),
    imported: true,
  };

  store.importedWords = [newWord, ...store.importedWords];
  store.hiddenTopics = store.hiddenTopics.filter((id) => id !== topic.id);
  syncVocabulary();
  requestRender();

  try {
    await saveCloudNow();
  } catch {
    notify("Word saved locally, but MongoDB sync failed.", "bad");
  }

  if (!newWord.ipa) {
    try {
      const { oxfordReady, items } = await lookupPronunciations([newWord.en]);
      if (oxfordReady) Object.assign(store.pronunciation.oxfordItems, items);
      else Object.assign(store.pronunciation.dictItems, items);
      applyGeneratedIpa([newWord], items);
      await saveCloudNow().catch(() => {});
      requestRender();
    } catch {}
  }

  return newWord;
}

export function editWord(wordId, { en, meaning, example, ipa }) {
  const target = store.importedWords.find((w) => w.id === wordId);
  if (!target) return;
  const cleanEn = String(en || "").trim();
  const cleanMeaning = String(meaning || "").trim();
  if (!cleanEn || !cleanMeaning) throw new Error("Word and meaning cannot be empty.");
  target.en = cleanEn;
  target.meaning = cleanMeaning;
  target.vi = cleanMeaning;
  target.example = String(example || "").trim();
  if (ipa !== undefined) target.ipa = String(ipa).trim();
  syncVocabulary();
  saveCloudNow().catch(() => notify("Saved locally, MongoDB sync failed.", "bad"));
  requestRender();
}

export function deleteWord(wordId) {
  store.importedWords = store.importedWords.filter((w) => w.id !== wordId);
  store.oldWordIds.delete(wordId);
  syncVocabulary();
  saveCloudNow().catch(() => notify("Could not sync deletion to MongoDB.", "bad"));
  requestRender();
}

export function moveWordToOld(wordId) {
  if (store.oldWordIds.has(wordId)) return;
  store.oldWordIds.add(wordId);
  store.hiddenTopics = store.hiddenTopics.filter((id) => id !== "old");
  syncVocabulary();
  saveCloudNow().catch(() => {});
  notify("Moved word to Old folder.", "info");
}

export function moveWordBack(wordId) {
  if (!store.oldWordIds.has(wordId)) return;
  store.oldWordIds.delete(wordId);
  const src = store.importedWords.find((w) => w.id === wordId);
  if (src) store.hiddenTopics = store.hiddenTopics.filter((id) => id !== src.topic);
  syncVocabulary();
  saveCloudNow().catch(() => {});
  notify("Restored word to its folder.", "ok");
}

export function deleteTopicById(topicId) {
  const topic = [...importedTopics(), OLD_TOPIC].find((t) => t.id === topicId);
  if (!topic) return null;
  if (topicId === "old") {
    store.hiddenTopics = [...new Set([...store.hiddenTopics, "old"])];
  } else {
    store.importedWords = store.importedWords.filter((w) => placedWord(w).topic !== topicId);
  }
  syncVocabulary();
  saveCloudNow().catch(() => notify("Deleted locally, MongoDB sync failed.", "bad"));
  notify(`Deleted "${topic.title}" folder.`, "info");
  return topic;
}

export function restoreHiddenTopics() {
  store.hiddenTopics = [];
  syncVocabulary();
  saveCloudNow().catch(() => {});
  notify("Restored hidden folders.", "ok");
  requestRender();
}

export function clearAllImportedWords() {
  store.importedWords = [];
  store.oldWordIds = new Set();
  syncVocabulary();
  saveCloudNow().catch(() => notify("Cleared locally, MongoDB sync failed.", "bad"));
  notify("Cleared all vocabulary folders.", "info");
  requestRender();
}

export function resetProgressOnly() {
  store.progress = defaultProgress();
  saveCloudNow().catch(() => {});
  notify("Learning progress has been reset.", "info");
  requestRender();
}

async function commitImportedRows(rows, notesFor, folder, uploadMeta = null) {
  // Check duplicates against ALL words in MongoDB (active + archived/Old + hidden)
  const existing = new Set(store.importedWords.map((w) => normalizedWordKey(w.en)).filter(Boolean));
  const added = [];
  let skipped = 0;
  let duplicates = 0;

  rows.forEach((row, index) => {
    const en = String(row.en || "").trim().replace(/\s+/g, " ");
    const meaning = String(row.meaning || "").trim();
    const key = normalizedWordKey(en);
    if (!key || !meaning) {
      skipped += 1;
      return;
    }
    if (existing.has(key)) {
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
      example: String(row.example || "").trim(),
      imported: true,
    });
    existing.add(key);
  });

  if (!added.length) {
    const msg = notesFor({ added: 0, skipped, duplicates, generated: 0, savedToDb: false });
    store.ui.importStatus = msg;
    store.ui.uploadProgress = {
      state: "done",
      step: "Nothing new to add",
      detail: msg,
      pct: 100,
      savedToDb: true,
    };
    return;
  }

  const targetFolderId = folder?.id || added[0]?.topic || "imported";
  const targetFolderTitle = folder?.title || added[0]?.topicTitle || "Imported";

  store.importedWords = [...store.importedWords, ...added];
  syncVocabulary();
  store.ui.importStatus = `Saving ${added.length} words to MongoDB...`;
  store.ui.uploadProgress = {
    state: "working",
    step: `Step 2/3 · Saving ${added.length} words to MongoDB...`,
    detail: `Folder: ${targetFolderTitle}`,
    pct: 55,
  };
  requestRender();

  let savedToDb = false;
  let dbError = "";
  try {
    await saveCloudNow();
    savedToDb = true;
    if (uploadMeta) {
      const rec = await recordUploadToDb(getLearnerId(), {
        filename: uploadMeta.filename,
        kind: uploadMeta.kind,
        folderTitle: targetFolderTitle,
        added: added.length,
        skipped: (uploadMeta.skippedRows || 0) + skipped,
        duplicates,
        totalWords: store.importedWords.length,
      }).catch(() => null);
      if (rec?.upload) {
        store.uploads = [rec.upload, ...store.uploads].slice(0, 20);
      }
    }
  } catch (err) {
    savedToDb = false;
    dbError = err?.message || "MongoDB connection failed";
  }

  store.ui.importStatus = `Generating pronunciations for ${added.length} words...`;
  store.ui.uploadProgress = {
    state: "working",
    step: `Step 3/3 · Generating IPA pronunciation for ${added.length} words...`,
    detail: savedToDb ? "Already saved to MongoDB — adding IPA now." : "Generating IPA...",
    pct: 82,
  };
  requestRender();

  const missingIpa = added.filter((w) => !w.ipa);
  let generated = added.length - missingIpa.length;
  if (missingIpa.length) {
    try {
      const { oxfordReady, items } = await lookupPronunciations(missingIpa.map((w) => w.en));
      if (oxfordReady) Object.assign(store.pronunciation.oxfordItems, items);
      else Object.assign(store.pronunciation.dictItems, items);
      generated += applyGeneratedIpa(missingIpa, items);
      await saveCloudNow()
        .then(() => {
          savedToDb = true;
          dbError = "";
        })
        .catch((err) => {
          if (!dbError) dbError = err?.message || "MongoDB save failed";
        });
    } catch {
      generated = added.filter((w) => w.ipa).length;
    }
  }
  const baseNote = notesFor({ added: added.length, skipped, duplicates, generated, savedToDb });
  store.ui.importStatus = savedToDb
    ? `${baseNote} Saved to MongoDB.`
    : `${baseNote} Could not save to MongoDB: ${dbError}`;
  store.ui.uploadProgress = savedToDb
    ? {
        state: "done",
        step: `Upload complete! Saved ${added.length} words to MongoDB`,
        detail: `${baseNote} Safe to reload anytime.`,
        pct: 100,
        folderId: targetFolderId,
        folderTitle: targetFolderTitle,
        savedToDb: true,
      }
    : {
        state: "error",
        step: `Imported ${added.length} words, but MongoDB save failed`,
        detail: dbError || "Could not connect to MongoDB.",
        pct: 100,
        folderId: targetFolderId,
        folderTitle: targetFolderTitle,
        savedToDb: false,
      };
  notify(
    savedToDb
      ? `Upload complete! Saved ${added.length} words to MongoDB.`
      : `MongoDB save failed: ${dbError}`,
    savedToDb ? "ok" : "bad"
  );
}

export async function importSpreadsheetFile(file) {
  if (!file || store.ui.importBusy) return;
  store.ui.importBusy = true;
  store.ui.importPanelOpen = true;
  store.ui.importStatus = "Connecting to MongoDB & reading spreadsheet...";
  store.ui.uploadProgress = {
    state: "working",
    step: `Step 1/3 · Reading ${file.name}...`,
    detail: "Parsing spreadsheet rows...",
    pct: 25,
  };
  requestRender();
  try {
    await refreshCloudBeforeImport();
    const payload = await uploadSpreadsheet(file);
    const skippedRows = Number(payload.skipped || 0);
    await commitImportedRows(
      payload.words || [],
      ({ added, skipped, duplicates, generated }) => {
        const leftOut = skippedRows + skipped;
        if (!added) {
          return leftOut
            ? `${leftOut} rows did not match the 2-column format.`
            : duplicates
            ? "All words in this file are already in your vocabulary."
            : "No new words were found.";
        }
        const notes = [];
        if (leftOut) notes.push(`${leftOut} invalid rows skipped.`);
        if (duplicates) notes.push(`${duplicates} duplicates skipped.`);
        return `Imported ${added} words (${generated} with IPA). ${notes.join(" ")}`.trim();
      },
      null,
      { filename: file.name, kind: "excel", skippedRows }
    );
  } catch (err) {
    store.ui.importStatus = err.message || "Could not import spreadsheet.";
    store.ui.uploadProgress = {
      state: "error",
      step: "Spreadsheet upload failed",
      detail: store.ui.importStatus,
      pct: 100,
    };
    notify(store.ui.importStatus, "bad");
  } finally {
    store.ui.importBusy = false;
    requestRender();
  }
}

export async function importPdfFile(file) {
  if (!file || store.ui.importBusy) return;
  store.ui.importBusy = true;
  store.ui.importPanelOpen = true;
  store.ui.importStatus = "Connecting to MongoDB & reading PDF text...";
  store.ui.uploadProgress = {
    state: "working",
    step: `Step 1/3 · Reading ${file.name}...`,
    detail: "Extracting text from PDF pages...",
    pct: 18,
  };
  requestRender();
  try {
    await refreshCloudBeforeImport();
    let text = await extractPdfText(file);
    if (!text) {
      store.ui.importStatus = "Scanned PDF detected — running OCR...";
      store.ui.uploadProgress = {
        state: "working",
        step: "Step 1/3 · Running OCR on scanned PDF...",
        detail: "This may take a few seconds...",
        pct: 30,
      };
      requestRender();
      text = await runPdfOcr(file);
    }
    if (!text) throw new Error("No readable text was found in this PDF.");
    store.ui.importStatus = "Extracting vocabulary & translating meanings...";
    store.ui.uploadProgress = {
      state: "working",
      step: "Step 1/3 · Extracting vocabulary & translating to Vietnamese...",
      detail: `Scanning ${file.name}`,
      pct: 40,
    };
    requestRender();
    const payload = await scanPdfVocabulary(
      text,
      store.importedWords.map((w) => w.en)
    );
    const folder = pdfFolder(file.name);
    await commitImportedRows(
      payload.words || [],
      ({ added, skipped, duplicates, generated }) => {
        if (!added) {
          return duplicates
            ? "Those PDF words are already in your folders."
            : "No new uncommon vocabulary was found in this PDF.";
        }
        const notes = [];
        if (skipped) notes.push(`${skipped} items skipped.`);
        if (duplicates) notes.push(`${duplicates} duplicates skipped.`);
        return `Imported ${added} new words into "${folder.title}" (${generated} with IPA). ${notes.join(" ")}`.trim();
      },
      folder,
      { filename: file.name, kind: "pdf", skippedRows: 0 }
    );
  } catch (err) {
    store.ui.importStatus = err.message || "Could not scan PDF.";
    store.ui.uploadProgress = {
      state: "error",
      step: "PDF scan failed",
      detail: store.ui.importStatus,
      pct: 100,
    };
    notify(store.ui.importStatus, "bad");
  } finally {
    store.ui.importBusy = false;
    requestRender();
  }
}
