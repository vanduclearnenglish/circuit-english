import {
  DATA,
  store,
  wordsByTopic,
  dueWords,
  topicTitle,
  ipaText,
  pronunciationItem,
  pronunciationAudio,
  addSingleWord,
  editWord,
  notify,
} from "../state.js";
import { layout } from "../layout.js";
import {
  escapeHtml,
  vietnameseMeaning,
  masteryLevel,
  nextIntervalLabel,
  todayKey,
} from "../utils.js";
import { icons, speakButton } from "../icons.js";
import { openModal, closeModal } from "../ui.js";

function ipaHtml(word) {
  const ipa = ipaText(word);
  if (ipa) {
    const src = pronunciationItem(word)?.source?.startsWith("oxford") ? "Oxford" : "IPA";
    return `<div class="ipa-row"><span class="ipa">${escapeHtml(ipa)}</span><span class="ipa-badge">${src}</span></div>`;
  }
  if (store.pronunciation.loading) {
    return `<div class="ipa-row"><span class="ipa ipa--muted">Loading IPA…</span></div>`;
  }
  return "";
}

function masteryDots(word) {
  const m = store.progress.words[word.id]?.mastery || 0;
  const dots = Array.from({ length: 5 }, (_, i) => `<i class="${i < m ? "on" : ""}"></i>`).join("");
  const label = m >= 3 ? "Mastered" : m >= 1 ? "Learning" : "New";
  return `<span class="mastery-dots" title="Mastery ${m}/5 (${label})">${dots}</span>`;
}

function wordCardHtml(word, { showTopic = false } = {}) {
  const meaningVisible = store.ui.showAllMeanings || Boolean(store.ui.seenMeanings[word.id]);
  const audio = pronunciationAudio(word);
  const isOld = word.topic === "old";

  return `
    <article class="card word-card">
      <div class="word-card-head">
        <strong class="word-card-term" title="${escapeHtml(word.en)}">${escapeHtml(word.en)}</strong>
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, `Pronounce ${escapeHtml(word.en)}`, "sm")}
      </div>
      <div class="word-card-meta">
        <div class="word-card-sub">
          ${masteryDots(word)}
          ${showTopic ? `<span class="pill pill--subtle">${escapeHtml(topicTitle(word.topic))}</span>` : ""}
        </div>
        <div class="word-card-tools">
          <button class="icon-btn icon-btn--ghost icon-btn--sm" data-eye="${escapeHtml(word.id)}" type="button" title="${meaningVisible ? "Hide" : "Show"} meaning" aria-label="${meaningVisible ? "Hide" : "Show"} meaning">
            ${meaningVisible ? icons.eyeOff() : icons.eye()}
          </button>
          <button class="icon-btn icon-btn--ghost icon-btn--sm" data-edit-word="${escapeHtml(word.id)}" type="button" title="Edit word" aria-label="Edit ${escapeHtml(word.en)}">
            ${icons.edit()}
          </button>
          ${
            isOld
              ? `<button class="icon-btn icon-btn--ghost icon-btn--sm" data-move-back="${escapeHtml(word.id)}" type="button" title="Restore to original folder" aria-label="Restore ${escapeHtml(word.en)}">${icons.arrowLeft()}</button>`
              : `<button class="icon-btn icon-btn--ghost icon-btn--sm" data-move-old="${escapeHtml(word.id)}" type="button" title="Archive to Old" aria-label="Move ${escapeHtml(word.en)} to Old">${icons.archive()}</button>`
          }
        </div>
      </div>
      ${ipaHtml(word)}
      ${
        meaningVisible
          ? `<p class="vi-meaning">${escapeHtml(vietnameseMeaning(word))}</p>`
          : `<p class="meaning-hidden" data-eye="${escapeHtml(word.id)}">Tap eye icon to reveal Vietnamese meaning</p>`
      }
      ${
        word.example
          ? `<div class="example-row">
              <p class="example">${escapeHtml(word.example)}</p>
              <button class="icon-btn icon-btn--tiny" data-speak="${escapeHtml(word.example)}" type="button" title="Hear example" aria-label="Hear example">${icons.speaker()}</button>
            </div>`
          : ""
      }
    </article>
  `;
}

export function renderVocab() {
  const due = dueWords().length;
  const q = store.ui.vocabSearch.trim().toLowerCase();
  const matchingWords = q
    ? DATA.words.filter(
        (w) =>
          w.en.toLowerCase().includes(q) ||
          vietnameseMeaning(w).toLowerCase().includes(q) ||
          (w.example || "").toLowerCase().includes(q)
      )
    : [];

  const importOpen = store.ui.importPanelOpen || DATA.words.length === 0;
  const tab = store.ui.importTab;
  const up = store.ui.uploadProgress;
  const dbDisconnected = store.cloud.status === "offline" || store.cloud.status === "error";

  const uploadBannerHtml = up
    ? `
      <div class="upload-banner upload-banner--${up.state}">
        <div class="upload-banner-head">
          <div class="upload-banner-title">
            ${
              up.state === "working"
                ? `<span class="spinner" aria-hidden="true"></span>`
                : up.state === "done"
                ? `<span class="upload-ico upload-ico--ok">${icons.check()}</span>`
                : `<span class="upload-ico upload-ico--bad">${icons.close()}</span>`
            }
            <strong>${escapeHtml(up.step)}</strong>
          </div>
          <div class="row">
            ${
              up.state === "done" && up.folderId
                ? `<button class="primary btn--sm" data-go="/topic/${escapeHtml(up.folderId)}" type="button">Open folder ${icons.arrowRight()}</button>`
                : ""
            }
            ${
              up.state === "error"
                ? `<button class="primary btn--sm" data-sync-now="1" type="button">${icons.refresh()} Retry MongoDB</button>`
                : ""
            }
            ${
              up.state !== "working"
                ? `<button class="icon-btn icon-btn--ghost icon-btn--sm" data-dismiss-upload="1" type="button" aria-label="Dismiss">${icons.close()}</button>`
                : ""
            }
          </div>
        </div>
        ${up.detail ? `<p class="upload-banner-detail">${escapeHtml(up.detail)}</p>` : ""}
        ${
          up.state === "working"
            ? `<div class="bar bar--sm" style="margin-top:10px"><i class="bar--clay" style="width:${up.pct || 20}%"></i></div>`
            : ""
        }
      </div>
    `
    : "";

  const dbAlertHtml = dbDisconnected
    ? `
      <div class="upload-banner upload-banner--error" style="margin-bottom:18px">
        <div class="upload-banner-head">
          <div class="upload-banner-title">
            <span class="upload-ico upload-ico--bad">${icons.cloudOff()}</span>
            <strong>Chưa kết nối được MongoDB</strong>
          </div>
          <button class="primary btn--sm" data-sync-now="1" type="button">${icons.refresh()} Thử kết nối lại</button>
        </div>
        <p class="upload-banner-detail">${escapeHtml(store.cloud.error || "Không kết nối được cơ sở dữ liệu MongoDB.")}</p>
      </div>
    `
    : "";

  return layout(
    "vocab",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Vocabulary</div>
        <h2 class="page-title">Your word folders</h2>
        <p class="lead">${DATA.words.length} total word${DATA.words.length === 1 ? "" : "s"} · ${due} due for review</p>
      </div>
      <div class="row">
        <button class="primary" data-open-add-word="1" type="button">${icons.plus()} Add word</button>
        <button class="ghost" data-toggle-import="1" type="button">${icons.upload()} Import Excel / PDF</button>
        ${DATA.words.length ? `<button class="ghost" data-go="/flash/due" type="button">${icons.layers()} Review due (${due})</button>` : ""}
      </div>
    </header>

    ${dbAlertHtml}

    ${
      importOpen
        ? `
      <section class="card import-panel">
        <div class="import-panel-head">
          <div class="seg-tabs" role="tablist">
            <button class="seg-tab ${tab === "excel" ? "active" : ""}" data-import-tab="excel" type="button">${icons.upload()} Excel / CSV</button>
            <button class="seg-tab ${tab === "pdf" ? "active" : ""}" data-import-tab="pdf" type="button">${icons.file()} Scan PDF</button>
          </div>
          ${
            DATA.words.length
              ? `<button class="icon-btn icon-btn--ghost" data-toggle-import="1" type="button" aria-label="Close import panel">${icons.close()}</button>`
              : ""
          }
        </div>

        ${
          tab === "excel"
            ? `
          <div class="import-body">
            <p class="muted">Upload an <b>.xlsx</b> or <b>.csv</b> file with 2 columns: English vocabulary and Vietnamese meaning. Pronunciation (IPA & audio) is added automatically.</p>
            <div class="row">
              <label class="file-btn ${store.ui.importBusy ? "is-busy" : ""}">
                ${icons.upload()}
                <span>${store.ui.importBusy ? "Uploading..." : "Choose spreadsheet"}</span>
                <input id="vocab-file" type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" ${store.ui.importBusy ? "disabled" : ""} />
              </label>
              <button class="ghost" data-template="1" type="button">${icons.download()} Download template</button>
            </div>
          </div>
        `
            : `
          <div class="import-body">
            <p class="muted">Upload any PDF (even scanned pages) to automatically extract uncommon vocabulary, create a dedicated folder, translate Vietnamese meanings, and generate IPA.</p>
            <div class="row">
              <label class="file-btn ${store.ui.importBusy ? "is-busy" : ""}">
                ${icons.file()}
                <span>${store.ui.importBusy ? "Scanning PDF..." : "Choose PDF file"}</span>
                <input id="pdf-file" type="file" accept=".pdf,application/pdf" ${store.ui.importBusy ? "disabled" : ""} />
              </label>
            </div>
          </div>
        `
        }

        ${uploadBannerHtml}
      </section>
    `
        : uploadBannerHtml
    }

    ${
      DATA.words.length
        ? `
      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon">${icons.search()}</span>
          <input id="vocab-search" type="text" placeholder="Search all ${DATA.words.length} words or Vietnamese meanings..." value="${escapeHtml(store.ui.vocabSearch)}" />
          ${store.ui.vocabSearch ? `<button class="search-clear" data-clear-vocab-search="1" type="button" aria-label="Clear search">${icons.close()}</button>` : ""}
        </div>
        <div class="row">
          ${store.hiddenTopics.length ? `<button class="ghost" data-restore-topics="1" type="button">${icons.refresh()} Restore hidden</button>` : ""}
          ${store.importedWords.length ? `<button class="ghost ghost--danger" data-clear-import="1" type="button">${icons.trash()} Clear all</button>` : ""}
        </div>
      </div>
    `
        : ""
    }

    ${
      q
        ? `
      <div class="section-head">
        <h3>Search results (${matchingWords.length})</h3>
      </div>
      ${
        matchingWords.length
          ? `<div class="lesson-grid">${matchingWords.slice(0, 60).map((w) => wordCardHtml(w, { showTopic: true })).join("")}</div>`
          : `<div class="empty"><p class="lead">No words matched "${escapeHtml(store.ui.vocabSearch)}".</p></div>`
      }
    `
        : DATA.topics.length
        ? `
      <div class="topic-grid">
        ${DATA.topics
          .map((topic) => {
            const words = wordsByTopic(topic.id);
            const mastered = words.filter((w) => (store.progress.words[w.id]?.mastery || 0) >= 3).length;
            const pct = words.length ? Math.round((mastered / words.length) * 100) : 0;
            return `
            <article class="topic">
              <button class="topic-open" data-go="/topic/${escapeHtml(topic.id)}" type="button">
                <div class="topic-top">
                  <span class="tag ${topic.id === "old" ? "tag--muted" : "tag--sea"}">${icons.folder()} ${words.length} words</span>
                  <span class="topic-pct">${pct}%</span>
                </div>
                <h3>${escapeHtml(topic.title)}</h3>
                <p>${escapeHtml(topic.blurb)}</p>
                <div class="bar bar--sm"><i class="bar--sea" style="width:${pct}%"></i></div>
              </button>
              <button class="topic-delete" data-delete-topic="${escapeHtml(topic.id)}" type="button" aria-label="Delete ${escapeHtml(topic.title)} folder" title="Delete folder">
                ${icons.trash()}
              </button>
            </article>
          `;
          })
          .join("")}
      </div>
    `
        : `
      <div class="empty empty--hero">
        <div class="empty-icon">${icons.book()}</div>
        <h3>No vocabulary folders yet</h3>
        <p class="lead">Add your first word manually or upload an Excel/PDF file above to save directly to MongoDB.</p>
        <div class="row" style="justify-content:center; margin-top:16px">
          <button class="primary" data-open-add-word="1" type="button">${icons.plus()} Add a word</button>
        </div>
      </div>
    `
    }
  `
  );
}

export function renderTopic(topicId) {
  const topic = DATA.topics.find((t) => t.id === topicId);
  if (!topic) return renderVocab();

  const allWords = wordsByTopic(topicId);
  const q = store.ui.topicSearch.trim().toLowerCase();
  const filter = store.ui.topicFilter;
  const today = todayKey();

  const filtered = allWords.filter((w) => {
    if (q && !w.en.toLowerCase().includes(q) && !vietnameseMeaning(w).toLowerCase().includes(q)) {
      return false;
    }
    const item = store.progress.words[w.id];
    const lvl = masteryLevel(item);
    if (filter === "due") return !item || item.due <= today;
    if (filter === "learning") return lvl === "learning" || lvl === "new";
    if (filter === "mastered") return lvl === "mastered";
    return true;
  });

  const masteredCount = allWords.filter((w) => (store.progress.words[w.id]?.mastery || 0) >= 3).length;

  return layout(
    "vocab",
    `
    <div class="topic-head">
      <button class="ghost" data-go="/vocab" type="button">${icons.arrowLeft()} All folders</button>
      <div class="row">
        ${topic.id !== "old" ? `<button class="primary" data-open-add-word="${escapeHtml(topic.title)}" type="button">${icons.plus()} Add word</button>` : ""}
        <button class="icon-btn icon-btn--danger" data-delete-topic="${escapeHtml(topic.id)}" type="button" aria-label="Delete folder" title="Delete folder">
          ${icons.trash()}
        </button>
      </div>
    </div>

    <div class="kicker">${masteredCount}/${allWords.length} mastered</div>
    <h2 class="page-title">${escapeHtml(topic.title)}</h2>
    <p class="lead">${escapeHtml(topic.blurb)}</p>

    <div class="row study-cta-row">
      <button class="primary" data-go="/flash/${escapeHtml(topicId)}" type="button">${icons.layers()} Flashcards</button>
      <button class="ghost" data-go="/quiz/play/meaning/${escapeHtml(topicId)}" type="button">${icons.quiz()} Meaning quiz</button>
      <button class="ghost" data-go="/quiz/play/listen/${escapeHtml(topicId)}" type="button">${icons.headphones()} Listening</button>
      <button class="ghost" data-go="/quiz/play/spell/${escapeHtml(topicId)}" type="button">${icons.keyboard()} Spelling</button>
    </div>

    <div class="toolbar">
      <div class="search-box">
        <span class="search-icon">${icons.search()}</span>
        <input id="topic-search" type="text" placeholder="Filter words in ${escapeHtml(topic.title)}..." value="${escapeHtml(store.ui.topicSearch)}" />
        ${store.ui.topicSearch ? `<button class="search-clear" data-clear-topic-search="1" type="button" aria-label="Clear search">${icons.close()}</button>` : ""}
      </div>
      <div class="row">
        <div class="filter-pills">
          ${[
            ["all", `All (${allWords.length})`],
            ["due", "Due"],
            ["learning", "Learning"],
            ["mastered", "Mastered"],
          ]
            .map(
              ([id, label]) =>
                `<button class="filter-pill ${filter === id ? "active" : ""}" data-topic-filter="${id}" type="button">${label}</button>`
            )
            .join("")}
        </div>
        <button class="ghost" data-toggle-all-meanings="1" type="button">
          ${store.ui.showAllMeanings ? `${icons.eyeOff()} Hide meanings` : `${icons.eye()} Show meanings`}
        </button>
      </div>
    </div>

    ${
      filtered.length
        ? `<div class="lesson-grid">${filtered.map((w) => wordCardHtml(w)).join("")}</div>`
        : `<div class="empty"><p class="lead">No words match the current filter.</p></div>`
    }
  `
  );
}

export function startFlash(deckId) {
  const source = deckId === "due" ? dueWords() : wordsByTopic(deckId);
  store.ui.flashDeckId = deckId;
  store.ui.flashDeck = source.length ? [...source] : [...DATA.words];
  store.ui.flashIndex = 0;
  store.ui.flashRevealed = false;
}

export function renderFlash(deckId) {
  if (!store.ui.flashDeck.length || store.ui.flashDeckId !== deckId) {
    startFlash(deckId);
  }
  const deck = store.ui.flashDeck;

  if (!deck.length) {
    return layout(
      "vocab",
      `
      <div class="done-card">
        <h2 class="page-title">No flashcards yet</h2>
        <p class="lead">Add or import vocabulary first, then come back to review with flashcards.</p>
        <div class="row" style="margin-top:16px">
          <button class="primary" data-go="/vocab" type="button">Go to vocabulary</button>
        </div>
      </div>
    `
    );
  }

  if (store.ui.flashIndex >= deck.length) {
    return layout(
      "vocab",
      `
      <div class="done-card done-card--center">
        <div class="done-badge">${icons.check()}</div>
        <div class="kicker">Session complete</div>
        <h2 class="page-title">Reviewed ${deck.length} card${deck.length === 1 ? "" : "s"}!</h2>
        <p class="lead">Great work staying consistent. Reinforce what you just studied with a quick quiz.</p>
        <div class="row" style="justify-content:center; margin-top:20px">
          <button class="primary" data-go="/quiz/play/mixed/${escapeHtml(deckId === "due" ? "all" : deckId)}" type="button">${icons.quiz()} Take mixed quiz</button>
          <button class="ghost" data-restart-flash="${escapeHtml(deckId)}" type="button">${icons.refresh()} Study again</button>
          <button class="ghost" data-go="/vocab" type="button">Back to folders</button>
        </div>
      </div>
    `
    );
  }

  const word = deck[store.ui.flashIndex];
  const progressItem = store.progress.words[word.id] || { mastery: 0 };
  const pct = Math.round((store.ui.flashIndex / deck.length) * 100);
  const revealed = store.ui.flashRevealed || Boolean(store.ui.seenMeanings[word.id]);
  const audio = pronunciationAudio(word);

  return layout(
    "vocab",
    `
    <div class="flash-wrap">
      <div class="flash-topbar">
        <button class="ghost" data-go="${deckId === "due" ? "/vocab" : `/topic/${escapeHtml(deckId)}`}" type="button">${icons.arrowLeft()} Exit</button>
        <span class="pill">${store.ui.flashIndex + 1} / ${deck.length} · ${escapeHtml(topicTitle(word.topic))}</span>
        <div class="row">
          <button class="icon-btn icon-btn--ghost" data-flash-prev="1" type="button" title="Previous (←)" aria-label="Previous card" ${store.ui.flashIndex === 0 ? "disabled" : ""}>${icons.arrowLeft()}</button>
          <button class="icon-btn icon-btn--ghost" data-flash-next="1" type="button" title="Skip next (→)" aria-label="Next card">${icons.arrowRight()}</button>
        </div>
      </div>

      <div class="bar quiz-bar"><i class="bar--clay" style="width:${pct}%"></i></div>

      <article class="flash ${revealed ? "is-revealed" : ""}" data-flash-toggle="1">
        <div class="flash-head">
          <div class="kicker">${revealed ? "Meaning & example" : "Listen, recall the meaning, then tap card"}</div>
          <div class="row">
            ${masteryDots(word)}
            ${
              word.topic === "old"
                ? `<button class="icon-btn icon-btn--ghost" data-move-back="${escapeHtml(word.id)}" type="button" title="Restore from Old">${icons.arrowLeft()}</button>`
                : `<button class="icon-btn icon-btn--ghost" data-move-old="${escapeHtml(word.id)}" type="button" title="Archive to Old">${icons.archive()}</button>`
            }
          </div>
        </div>

        <div class="flash-center">
          <div class="row flash-word-row">
            <div class="word">${escapeHtml(word.en)}</div>
            ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Play pronunciation (S)")}
          </div>
          ${ipaHtml(word)}
        </div>

        ${
          revealed
            ? `
          <div class="reveal">
            <p class="vi-meaning vi-meaning--lg">${escapeHtml(vietnameseMeaning(word))}</p>
            ${
              word.meaning && word.vi && word.meaning !== word.vi
                ? `<p class="muted">${escapeHtml(word.meaning)}</p>`
                : ""
            }
            ${
              word.example
                ? `<div class="example-row" style="margin-top:12px">
                    <p class="example">${escapeHtml(word.example)}</p>
                    <button class="ghost" data-speak="${escapeHtml(word.example)}" type="button">${icons.speaker()} Hear example</button>
                  </div>`
                : ""
            }
          </div>
        `
            : `
          <div class="flash-tap-hint">
            <span>Tap card or press <kbd>Space</kbd> to reveal meaning</span>
          </div>
        `
        }
      </article>

      <div class="actions flash-actions">
        <button class="bad action-btn" data-review="0" type="button">
          <strong>Still learning</strong>
          <span>${nextIntervalLabel(progressItem.mastery, false)} · Key <kbd>1</kbd></span>
        </button>
        <button class="ok action-btn" data-review="1" type="button">
          <strong>I know this</strong>
          <span>Next in ${nextIntervalLabel(progressItem.mastery, true)} · Key <kbd>2</kbd></span>
        </button>
      </div>

      <p class="shortcut-hint">Shortcuts: <kbd>Space</kbd> Reveal · <kbd>S</kbd> Speak · <kbd>1</kbd> Still learning · <kbd>2</kbd> I know this · <kbd>←</kbd> <kbd>→</kbd> Navigate</p>
    </div>
  `
  );
}

export function openAddWordModal(defaultTopic = "") {
  const existingFolders = DATA.topics.filter((t) => t.id !== "old").map((t) => t.title);
  openModal({
    title: "Add new word",
    subtitle: "IPA pronunciation and audio will be generated automatically.",
    bodyHtml: `
      <form class="modal-form" id="add-word-form">
        <label class="field">
          <span>English word or phrase *</span>
          <input name="en" type="text" required placeholder="e.g. resilient, take off, datasheet" autocomplete="off" />
        </label>
        <label class="field">
          <span>Vietnamese meaning *</span>
          <input name="meaning" type="text" required placeholder="e.g. kiên cường, bền bỉ" autocomplete="off" />
        </label>
        <label class="field">
          <span>Folder</span>
          <input name="topicName" type="text" list="folder-suggestions" value="${escapeHtml(defaultTopic || existingFolders[0] || "My Vocabulary")}" placeholder="My Vocabulary" />
          <datalist id="folder-suggestions">
            ${existingFolders.map((f) => `<option value="${escapeHtml(f)}"></option>`).join("")}
          </datalist>
        </label>
        <label class="field">
          <span>Example sentence (optional)</span>
          <input name="example" type="text" placeholder="e.g. She is remarkably resilient under pressure." />
        </label>
        <div class="modal-actions">
          <button class="ghost" type="button" data-modal-close="1">Cancel</button>
          <button class="primary" type="submit">${icons.plus()} Save word</button>
        </div>
      </form>
    `,
    onMount(dialog) {
      const form = dialog.querySelector("#add-word-form");
      form.querySelector('input[name="en"]')?.focus();
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await addSingleWord({
            en: fd.get("en"),
            meaning: fd.get("meaning"),
            topicName: fd.get("topicName"),
            example: fd.get("example"),
          });
          closeModal();
          notify(`Added "${String(fd.get("en")).trim()}"!`, "ok");
        } catch (err) {
          notify(err.message || "Could not add word.", "bad");
        }
      });
    },
  });
}

export function openEditWordModal(wordId, onDeleteRequest) {
  const word = store.importedWords.find((w) => w.id === wordId);
  if (!word) return;
  openModal({
    title: `Edit "${word.en}"`,
    bodyHtml: `
      <form class="modal-form" id="edit-word-form">
        <label class="field">
          <span>English word *</span>
          <input name="en" type="text" required value="${escapeHtml(word.en)}" />
        </label>
        <label class="field">
          <span>Vietnamese meaning *</span>
          <input name="meaning" type="text" required value="${escapeHtml(vietnameseMeaning(word))}" />
        </label>
        <label class="field">
          <span>IPA pronunciation</span>
          <input name="ipa" type="text" value="${escapeHtml(word.ipa || "")}" placeholder="/.../" />
        </label>
        <label class="field">
          <span>Example sentence</span>
          <input name="example" type="text" value="${escapeHtml(word.example || "")}" />
        </label>
        <div class="modal-actions modal-actions--split">
          <button class="danger-ghost" type="button" data-delete-this-word="1">${icons.trash()} Delete</button>
          <div class="row">
            <button class="ghost" type="button" data-modal-close="1">Cancel</button>
            <button class="primary" type="submit">Save changes</button>
          </div>
        </div>
      </form>
    `,
    onMount(dialog) {
      const form = dialog.querySelector("#edit-word-form");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          editWord(wordId, {
            en: fd.get("en"),
            meaning: fd.get("meaning"),
            ipa: fd.get("ipa"),
            example: fd.get("example"),
          });
          closeModal();
          notify("Word updated.", "ok");
        } catch (err) {
          notify(err.message || "Could not update word.", "bad");
        }
      });
      dialog.querySelector("[data-delete-this-word]")?.addEventListener("click", () => {
        closeModal();
        onDeleteRequest?.(word);
      });
    },
  });
}
