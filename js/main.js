import {
  DATA,
  store,
  registerHooks,
  loadCloud,
  saveCloudNow,
  flushPendingSave,
  fillMissingMeanings,
  loadAllPronunciations,
  syncVocabulary,
  toggleTheme,
  updateWordMastery,
  addXp,
  queueSave,
  moveWordToOld,
  moveWordBack,
  deleteWord,
  deleteTopicById,
  restoreHiddenTopics,
  clearAllImportedWords,
  resetProgressOnly,
  importSpreadsheetFile,
  importPdfFile,
  grammarTalkList,
  pronunciationAudio,
  getSyncUrl,
  getLearnerId,
  notify,
} from "./state.js";
import { downloadExcelTemplate } from "./api.js";
import { speak, speakLines, stopSpeaking, listenAndCompare } from "./audio.js";
import { showToast, confirmDialog } from "./ui.js";
import { normalizeTerm } from "./utils.js";

import { renderHome } from "./views/home.js";
import {
  renderVocab,
  renderTopic,
  renderFlash,
  startFlash,
  openAddWordModal,
  openEditWordModal,
} from "./views/vocab.js";
import {
  renderQuizHub,
  renderPractice,
  startPractice,
  markPractice,
  autoPlayIfListen,
  applyFiftyFiftyHint,
  applySpellHint,
  pickScrambleTile,
  removeScrambleSlot,
  hintScrambleNextLetter,
  handleMatchPick,
} from "./views/quiz.js";
import {
  renderGrammar,
  renderLesson,
  renderChoiceQuiz,
  startGrammarQuiz,
  startTalkQuiz,
  renderGrammarTalkHub,
  renderGrammarTalkLesson,
  renderGrammarTalk,
  renderOfficeTalkList,
  renderOfficeTalk,
  renderVerbs,
  renderVerbQuiz,
  startVerbQuiz,
} from "./views/grammar.js";
import { renderProgress, openSyncModal } from "./views/progress.js";

function parseRoute() {
  const hash = location.hash.replace(/^#/, "") || "/home";
  const parts = hash.split("/").filter(Boolean);
  return {
    name: parts[0] || "home",
    id: parts[1] || "",
    extra: parts[2] || "",
    scope: parts[3] || "",
  };
}

function go(path) {
  stopSpeaking();
  location.hash = path;
}

function render() {
  const activeEl = document.activeElement;
  const focusId =
    activeEl && activeEl.tagName === "INPUT" && activeEl.id ? activeEl.id : null;
  const selStart = focusId ? activeEl.selectionStart : null;
  const selEnd = focusId ? activeEl.selectionEnd : null;

  const route = parseRoute();
  let html = "";

  if (route.name === "home") {
    html = renderHome();
  } else if (route.name === "vocab") {
    html = renderVocab();
  } else if (route.name === "topic") {
    html = renderTopic(route.id);
  } else if (route.name === "flash") {
    html = renderFlash(route.id || "due");
  } else if (route.name === "quiz" && route.id === "play") {
    html = renderPractice(route.extra || "mixed", route.scope || "all");
  } else if (route.name === "quiz" && route.id) {
    html = renderPractice("meaning", route.id);
  } else if (route.name === "quiz") {
    html = renderQuizHub();
  } else if (route.name === "listen") {
    html = renderPractice("listen", route.id || "all");
  } else if (route.name === "spell") {
    html = renderPractice("spell", route.id || "all");
  } else if (route.name === "grammar") {
    html = renderGrammar();
  } else if (route.name === "lesson") {
    html = renderLesson(route.id);
  } else if (route.name === "grammar-quiz") {
    html = renderChoiceQuiz("grammar", route.id);
  } else if (route.name === "grammar-talk" && route.extra) {
    html = renderGrammarTalk(route.id, route.extra);
  } else if (route.name === "grammar-talk" && route.id) {
    html = renderGrammarTalkLesson(route.id);
  } else if (route.name === "grammar-talk") {
    html = renderGrammarTalkHub();
  } else if (route.name === "talk" && route.id) {
    html = renderOfficeTalk(route.id);
  } else if (route.name === "talk") {
    html = renderOfficeTalkList();
  } else if (route.name === "talk-quiz") {
    html = renderChoiceQuiz("talk", route.id);
  } else if (route.name === "verbs") {
    html = renderVerbs();
  } else if (route.name === "verb-quiz") {
    html = renderVerbQuiz();
  } else if (route.name === "progress") {
    html = renderProgress();
  } else {
    html = renderHome();
  }

  const root = document.getElementById("app");
  root.innerHTML = html;

  // Restore focus cleanly for live search inputs or active spell input
  if (focusId) {
    const nextInput = document.getElementById(focusId);
    if (nextInput && !nextInput.disabled) {
      nextInput.focus();
      if (selStart !== null && selEnd !== null) {
        try {
          nextInput.setSelectionRange(selStart, selEnd);
        } catch {}
      }
    }
  } else {
    const spellInput = document.getElementById("practice-spell");
    if (spellInput && !spellInput.disabled) {
      spellInput.focus();
    }
  }
}

function advanceFlash(remembered) {
  const deck = store.ui.flashDeck;
  if (!deck.length || store.ui.flashIndex >= deck.length) return;
  const word = deck[store.ui.flashIndex];
  updateWordMastery(word.id, remembered);
  store.ui.flashIndex += 1;
  store.ui.flashRevealed = false;
  render();
}

function advancePracticeNext() {
  const quiz = store.ui.practice;
  if (!quiz) return;
  quiz.index += 1;
  render();
  autoPlayIfListen();
}

function handleAppClick(event) {
  const target = event.target;

  // Theme & Sync
  if (target.closest("[data-toggle-theme]")) {
    toggleTheme();
    return;
  }
  if (target.closest("[data-open-sync]")) {
    openSyncModal();
    return;
  }
  if (target.closest("[data-sync-now]")) {
    saveCloudNow()
      .then((res) => {
        notify(`Saved ${res.wordsCount} words to MongoDB!`, "ok");
        render();
      })
      .catch((err) => notify(err.message || "MongoDB sync failed.", "bad"));
    return;
  }
  if (target.closest("[data-copy-sync-url]")) {
    const url = getSyncUrl();
    navigator.clipboard
      ?.writeText(url)
      .then(() => notify("Sync link copied to clipboard!", "ok"))
      .catch(() => openSyncModal());
    return;
  }

  // Stop audio
  if (target.closest("[data-stop-audio]")) {
    stopSpeaking();
    store.ui.speakingLineIndex = -1;
    render();
    return;
  }

  // Speak single text/audio
  const speakBtn = target.closest("[data-speak]");
  if (speakBtn) {
    event.stopPropagation();
    speak(speakBtn.dataset.speak, speakBtn.dataset.audio || "");
    return;
  }

  // Slow speech (0.7x)
  const slowSpeakBtn = target.closest("[data-speak-slow]");
  if (slowSpeakBtn) {
    event.stopPropagation();
    speak(slowSpeakBtn.dataset.speakSlow, "", { rate: 0.68 });
    return;
  }

  // Play full dialogue sequentially
  const playDialogueBtn = target.closest("[data-play-dialogue]");
  if (playDialogueBtn) {
    const spec = playDialogueBtn.dataset.playDialogue;
    let lines = [];
    if (spec === "grammar-talk") {
      const route = parseRoute();
      const talk = grammarTalkList(route.id).find((t) => t.id === route.extra);
      lines = talk ? talk.lines.map((l) => l.en) : [];
    } else if (spec.startsWith("office-talk:")) {
      const id = spec.slice("office-talk:".length);
      const talk = DATA.talks.find((t) => t.id === id);
      lines = talk ? talk.lines.map((l) => l.en) : [];
    }
    if (lines.length) {
      speakLines(lines, (idx) => {
        store.ui.speakingLineIndex = idx;
        render();
      });
    }
    return;
  }

  // Speech recognition repeat
  const listenBtn = target.closest("[data-listen]");
  if (listenBtn) {
    const targetPhrase = listenBtn.dataset.listen;
    listenAndCompare(targetPhrase, (result) => {
      store.ui.speechFeedback = result;
      if (result.ok) addXp(6);
      render();
    });
    return;
  }

  // Eye reveal meaning
  const eyeBtn = target.closest("[data-eye]");
  if (eyeBtn) {
    event.stopPropagation();
    const id = eyeBtn.dataset.eye;
    store.ui.seenMeanings[id] = !store.ui.seenMeanings[id];
    render();
    return;
  }

  // Add / Edit / Move / Delete word
  const addWordBtn = target.closest("[data-open-add-word]");
  if (addWordBtn) {
    const defTopic = addWordBtn.dataset.openAddWord;
    openAddWordModal(defTopic === "1" ? "" : defTopic);
    return;
  }

  const editWordBtn = target.closest("[data-edit-word]");
  if (editWordBtn) {
    event.stopPropagation();
    const id = editWordBtn.dataset.editWord;
    openEditWordModal(id, async (word) => {
      const ok = await confirmDialog({
        title: `Delete "${word.en}"?`,
        message: "This word will be permanently removed from your vocabulary.",
        confirmLabel: "Delete word",
        danger: true,
      });
      if (ok) {
        deleteWord(word.id);
        notify(`Deleted "${word.en}".`, "info");
      }
    });
    return;
  }

  const moveOldBtn = target.closest("[data-move-old]");
  if (moveOldBtn) {
    event.stopPropagation();
    moveWordToOld(moveOldBtn.dataset.moveOld);
    const route = parseRoute();
    if (route.name === "topic" && !DATA.topics.some((t) => t.id === route.id)) {
      go("/vocab");
    } else {
      render();
    }
    return;
  }

  const moveBackBtn = target.closest("[data-move-back]");
  if (moveBackBtn) {
    event.stopPropagation();
    moveWordBack(moveBackBtn.dataset.moveBack);
    const route = parseRoute();
    if (route.name === "topic" && !DATA.topics.some((t) => t.id === route.id)) {
      go("/vocab");
    } else {
      render();
    }
    return;
  }

  // Folder / Import controls
  if (target.closest("[data-toggle-import]")) {
    store.ui.importPanelOpen = !store.ui.importPanelOpen;
    render();
    return;
  }

  if (target.closest("[data-dismiss-upload]")) {
    store.ui.uploadProgress = null;
    render();
    return;
  }

  const importTabBtn = target.closest("[data-import-tab]");
  if (importTabBtn) {
    store.ui.importTab = importTabBtn.dataset.importTab;
    render();
    return;
  }

  if (target.closest("[data-template]")) {
    downloadExcelTemplate().catch((err) => notify(err.message, "bad"));
    return;
  }

  const delTopicBtn = target.closest("[data-delete-topic]");
  if (delTopicBtn) {
    event.stopPropagation();
    const topicId = delTopicBtn.dataset.deleteTopic;
    const topic = DATA.topics.find((t) => t.id === topicId);
    confirmDialog({
      title: `Delete "${topic?.title || topicId}"?`,
      message:
        topicId === "old"
          ? "This hides the Old folder until you restore hidden folders."
          : "All words inside this folder will be permanently deleted.",
      confirmLabel: "Delete folder",
      danger: true,
    }).then((ok) => {
      if (!ok) return;
      deleteTopicById(topicId);
      if (parseRoute().name === "topic") go("/vocab");
      else render();
    });
    return;
  }

  if (target.closest("[data-restore-topics]")) {
    restoreHiddenTopics();
    return;
  }

  if (target.closest("[data-clear-import]")) {
    confirmDialog({
      title: "Clear all vocabulary folders?",
      message: "All custom and imported words will be removed from your account.",
      confirmLabel: "Clear all",
      danger: true,
    }).then((ok) => {
      if (ok) clearAllImportedWords();
    });
    return;
  }

  // Topic filters & search clear
  const topicFilterBtn = target.closest("[data-topic-filter]");
  if (topicFilterBtn) {
    store.ui.topicFilter = topicFilterBtn.dataset.topicFilter;
    render();
    return;
  }
  if (target.closest("[data-toggle-all-meanings]")) {
    store.ui.showAllMeanings = !store.ui.showAllMeanings;
    render();
    return;
  }
  if (target.closest("[data-clear-vocab-search]")) {
    store.ui.vocabSearch = "";
    render();
    return;
  }
  if (target.closest("[data-clear-topic-search]")) {
    store.ui.topicSearch = "";
    render();
    return;
  }
  if (target.closest("[data-clear-grammar-search]")) {
    store.ui.grammarSearch = "";
    render();
    return;
  }
  if (target.closest("[data-clear-verb-search]")) {
    store.ui.verbQuery = "";
    render();
    return;
  }

  // Flashcards
  const reviewBtn = target.closest("[data-review]");
  if (reviewBtn) {
    advanceFlash(reviewBtn.dataset.review === "1");
    return;
  }
  if (target.closest("[data-flash-prev]")) {
    if (store.ui.flashIndex > 0) {
      store.ui.flashIndex -= 1;
      store.ui.flashRevealed = false;
      render();
    }
    return;
  }
  if (target.closest("[data-flash-next]")) {
    store.ui.flashIndex += 1;
    store.ui.flashRevealed = false;
    render();
    return;
  }
  const restartFlashBtn = target.closest("[data-restart-flash]");
  if (restartFlashBtn) {
    startFlash(restartFlashBtn.dataset.restartFlash);
    render();
    return;
  }
  if (target.closest("[data-flash-toggle]")) {
    if (!target.closest("button")) {
      store.ui.flashRevealed = !store.ui.flashRevealed;
      render();
    }
    return;
  }

  // Quiz Hub & Practice Arena
  const quizScopeBtn = target.closest("[data-quiz-scope]");
  if (quizScopeBtn) {
    store.ui.quizScope = quizScopeBtn.dataset.quizScope;
    render();
    return;
  }
  const quizCountBtn = target.closest("[data-quiz-count]");
  if (quizCountBtn) {
    store.ui.quizCount = Number(quizCountBtn.dataset.quizCount);
    render();
    return;
  }
  const practiceStartBtn = target.closest("[data-practice-start]");
  if (practiceStartBtn) {
    const mode = practiceStartBtn.dataset.practiceStart;
    startPractice(mode, store.ui.quizScope);
    go(`/quiz/play/${mode}/${store.ui.quizScope}`);
    return;
  }
  const practicePickBtn = target.closest("[data-practice-pick]");
  if (practicePickBtn) {
    const quiz = store.ui.practice;
    const current = quiz?.questions[quiz.index];
    if (!current || current.picked !== null) return;
    current.picked = Number(practicePickBtn.dataset.practicePick);
    markPractice(current.choices[current.picked].id === current.word.id);
    render();
    return;
  }
  const tfPickBtn = target.closest("[data-tf-pick]");
  if (tfPickBtn) {
    const quiz = store.ui.practice;
    const current = quiz?.questions[quiz.index];
    if (!current || current.type !== "truefalse" || current.picked !== null) return;
    const picked = tfPickBtn.dataset.tfPick === "true";
    current.picked = picked;
    markPractice(picked === current.isTrue);
    render();
    return;
  }
  if (target.closest("[data-fifty-fifty]")) {
    applyFiftyFiftyHint();
    render();
    return;
  }
  if (target.closest("[data-spell-hint]")) {
    applySpellHint();
    render();
    return;
  }
  const scrambleTileBtn = target.closest("[data-scramble-tile]");
  if (scrambleTileBtn) {
    pickScrambleTile(Number(scrambleTileBtn.dataset.scrambleTile));
    render();
    return;
  }
  const scrambleRemoveBtn = target.closest("[data-scramble-remove]");
  if (scrambleRemoveBtn) {
    removeScrambleSlot(Number(scrambleRemoveBtn.dataset.scrambleRemove));
    render();
    return;
  }
  if (target.closest("[data-scramble-hint]")) {
    hintScrambleNextLetter();
    render();
    return;
  }
  const matchLeftBtn = target.closest("[data-match-left]");
  if (matchLeftBtn) {
    const res = handleMatchPick("left", matchLeftBtn.dataset.matchLeft);
    if (res.changed) {
      render();
      if (res.boardComplete) {
        setTimeout(() => {
          if (store.ui.practice?.mode === "match") {
            store.ui.practice.roundIndex += 1;
            render();
          }
        }, 420);
      }
    }
    return;
  }
  const matchRightBtn = target.closest("[data-match-right]");
  if (matchRightBtn) {
    const res = handleMatchPick("right", matchRightBtn.dataset.matchRight);
    if (res.changed) {
      render();
      if (res.boardComplete) {
        setTimeout(() => {
          if (store.ui.practice?.mode === "match") {
            store.ui.practice.roundIndex += 1;
            render();
          }
        }, 420);
      }
    }
    return;
  }
  if (target.closest("[data-next-practice]")) {
    advancePracticeNext();
    return;
  }
  if (target.closest("[data-restart-practice]")) {
    startPractice(store.ui.practice.mode, store.ui.practice.scope);
    render();
    return;
  }
  if (target.closest("[data-retry-missed]")) {
    startPractice(
      store.ui.practice.mode,
      store.ui.practice.scope,
      store.ui.practice.missed.map((w) => w.id)
    );
    render();
    return;
  }

  // Grammar & Office Talk Choice Quiz
  const choicePickBtn = target.closest("[data-choice-pick]");
  if (choicePickBtn) {
    const quiz = store.ui.choiceQuiz;
    const current = quiz?.questions[quiz.index];
    if (!current || current.picked !== null) return;
    current.picked = Number(choicePickBtn.dataset.choicePick);
    if (current.picked === current.answer) {
      quiz.score += 1;
      addXp(6);
    }
    render();
    return;
  }
  if (target.closest("[data-next-choice-quiz]")) {
    store.ui.choiceQuiz.index += 1;
    render();
    return;
  }
  if (target.closest("[data-restart-choice-quiz]")) {
    const quiz = store.ui.choiceQuiz;
    if (quiz.kind === "grammar") startGrammarQuiz(quiz.scope);
    else startTalkQuiz(quiz.scope);
    render();
    return;
  }

  // Grammar Talk Reply
  const grammarReplyBtn = target.closest("[data-grammar-reply]");
  if (grammarReplyBtn) {
    if (store.ui.grammarTalkPick !== null) return;
    const route = parseRoute();
    const talk = grammarTalkList(route.id).find((t) => t.id === route.extra);
    if (!talk) return;
    store.ui.grammarTalkPick = Number(grammarReplyBtn.dataset.grammarReply);
    if (store.ui.grammarTalkPick === talk.answer) {
      store.progress.grammarTalks = store.progress.grammarTalks || {};
      if (!store.progress.grammarTalks[talk.id]?.done) {
        store.progress.grammarTalks[talk.id] = { done: true };
        store.progress.daily.talk = 1;
        addXp(8);
      }
      queueSave();
    }
    render();
    return;
  }

  // Irregular Verb Quiz
  const verbPickBtn = target.closest("[data-verb-pick]");
  if (verbPickBtn) {
    const quiz = store.ui.verbQuiz;
    const current = quiz?.questions[quiz.index];
    if (!current || current.picked !== null) return;
    current.picked = Number(verbPickBtn.dataset.verbPick);
    if (current.choices[current.picked] === current.answerText) {
      quiz.score += 1;
      addXp(5);
    }
    render();
    return;
  }
  if (target.closest("[data-next-verb]")) {
    store.ui.verbQuiz.index += 1;
    render();
    return;
  }
  if (target.closest("[data-restart-verbs]")) {
    startVerbQuiz();
    render();
    return;
  }

  // Progress export & reset
  if (target.closest("[data-export-backup]")) {
    const payload = {
      exportedAt: new Date().toISOString(),
      learnerId: getLearnerId(),
      progress: store.progress,
      words: store.importedWords,
      oldWordIds: [...store.oldWordIds],
      hiddenTopics: store.hiddenTopics,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `vanduc-english-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
    notify("Exported JSON backup.", "ok");
    return;
  }

  if (target.closest("[data-reset-progress]")) {
    confirmDialog({
      title: "Reset all learning progress?",
      message: "Your XP, streak, and review history will be cleared. Your vocabulary folders stay intact.",
      confirmLabel: "Reset progress",
      danger: true,
    }).then((ok) => {
      if (ok) resetProgressOnly();
    });
    return;
  }

  // Navigation (last so inner action buttons take priority)
  const goBtn = target.closest("[data-go]");
  if (goBtn) {
    go(goBtn.dataset.go);
  }
}

function handleAppInput(event) {
  const id = event.target?.id;
  if (id === "vocab-search") {
    store.ui.vocabSearch = event.target.value;
    render();
  } else if (id === "topic-search") {
    store.ui.topicSearch = event.target.value;
    render();
  } else if (id === "grammar-search") {
    store.ui.grammarSearch = event.target.value;
    render();
  } else if (id === "verb-search") {
    store.ui.verbQuery = event.target.value;
    render();
  }
}

function handleAppChange(event) {
  const id = event.target?.id;
  if (id === "vocab-file") {
    const file = event.target.files?.[0];
    if (file) importSpreadsheetFile(file);
  } else if (id === "pdf-file") {
    const file = event.target.files?.[0];
    if (file) importPdfFile(file);
  }
}

function handleAppSubmit(event) {
  if (event.target.matches("[data-practice-spell]")) {
    event.preventDefault();
    const quiz = store.ui.practice;
    const current = quiz?.questions[quiz.index];
    if (!current || current.checked) return;
    const input = document.getElementById("practice-spell");
    current.typed = input ? input.value : "";
    current.checked = true;
    markPractice(normalizeTerm(current.typed) === normalizeTerm(current.word.en));
    render();
  }
}

function handleGlobalKeydown(event) {
  if (document.getElementById("modal-root")?.children.length) return;
  const tag = document.activeElement?.tagName;
  const isTyping = tag === "INPUT" || tag === "TEXTAREA";
  const route = parseRoute();

  // Flashcards shortcuts
  if (route.name === "flash" && !isTyping) {
    const deck = store.ui.flashDeck;
    if (!deck.length || store.ui.flashIndex >= deck.length) return;
    const word = deck[store.ui.flashIndex];

    if (event.code === "Space") {
      event.preventDefault();
      store.ui.flashRevealed = !store.ui.flashRevealed;
      render();
    } else if (event.key === "s" || event.key === "S") {
      speak(word.en, pronunciationAudio(word));
    } else if (event.key === "1") {
      advanceFlash(false);
    } else if (event.key === "2") {
      advanceFlash(true);
    } else if (event.key === "ArrowLeft" && store.ui.flashIndex > 0) {
      store.ui.flashIndex -= 1;
      store.ui.flashRevealed = false;
      render();
    } else if (event.key === "ArrowRight") {
      store.ui.flashIndex += 1;
      store.ui.flashRevealed = false;
      render();
    }
    return;
  }

  // Practice Arena shortcuts
  if (
    (route.name === "quiz" && route.id) ||
    route.name === "listen" ||
    route.name === "spell"
  ) {
    const quiz = store.ui.practice;
    if (!quiz || quiz.mode === "match" || quiz.index >= quiz.questions.length) return;
    const current = quiz.questions[quiz.index];
    const answered = current.checked || current.picked !== null;

    if (event.key === "Enter" && answered) {
      event.preventDefault();
      advancePracticeNext();
      return;
    }

    if (!isTyping) {
      if (event.key === "r" || event.key === "R") {
        speak(current.word.en, pronunciationAudio(current.word));
        return;
      }
      if (!answered && current.type === "truefalse" && (event.key === "1" || event.key === "2")) {
        const picked = event.key === "1";
        current.picked = picked;
        markPractice(picked === current.isTrue);
        render();
        return;
      }
      if (!answered && Array.isArray(current.choices) && ["1", "2", "3", "4"].includes(event.key)) {
        const idx = Number(event.key) - 1;
        if (idx < current.choices.length && !current.eliminated?.includes(idx)) {
          current.picked = idx;
          markPractice(current.choices[idx].id === current.word.id);
          render();
        }
      }
    }
    return;
  }

  // Choice quiz (Grammar / Talk) shortcuts
  if ((route.name === "grammar-quiz" || route.name === "talk-quiz") && !isTyping) {
    const quiz = store.ui.choiceQuiz;
    if (!quiz || quiz.index >= quiz.questions.length) return;
    const current = quiz.questions[quiz.index];

    if (event.key === "Enter" && current.picked !== null) {
      event.preventDefault();
      quiz.index += 1;
      render();
    } else if (current.picked === null && ["1", "2", "3", "4"].includes(event.key)) {
      const idx = Number(event.key) - 1;
      if (idx < current.choices.length) {
        current.picked = idx;
        if (idx === current.answer) {
          quiz.score += 1;
          addXp(6);
        }
        render();
      }
    }
  }
}

// Mount & Bootstrap
registerHooks({
  onRender: render,
  onToast: showToast,
});

const appRoot = document.getElementById("app");
appRoot.addEventListener("click", handleAppClick);
appRoot.addEventListener("input", handleAppInput);
appRoot.addEventListener("change", handleAppChange);
appRoot.addEventListener("submit", handleAppSubmit);
document.addEventListener("keydown", handleGlobalKeydown);

window.addEventListener("hashchange", () => {
  stopSpeaking();
  const route = parseRoute();
  store.ui.speakingLineIndex = -1;
  store.ui.speechFeedback = null;
  if (route.name !== "flash") {
    store.ui.flashDeck = [];
    store.ui.flashDeckId = "";
  }
  if (route.name !== "topic") {
    store.ui.topicSearch = "";
    store.ui.topicFilter = "all";
  }
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
});

window.addEventListener("pagehide", flushPendingSave);
window.addEventListener("beforeunload", flushPendingSave);

if (!location.hash) location.hash = "#/home";
syncVocabulary();
render();

loadCloud()
  .then(() => fillMissingMeanings())
  .then(() => loadAllPronunciations());
