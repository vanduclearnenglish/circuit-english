import {
  DATA,
  store,
  wordsByTopic,
  dueWords,
  ipaText,
  pronunciationAudio,
  updateWordMastery,
  topicTitle,
} from "../state.js";
import { layout } from "../layout.js";
import { escapeHtml, shuffle, vietnameseMeaning } from "../utils.js";
import { icons, speakButton } from "../icons.js";
import { speak } from "../audio.js";

export const PRACTICE_MODES = [
  {
    id: "mixed",
    title: "Smart Mix",
    badge: "Recommended",
    level: "Mixed",
    levelTone: "clay",
    icon: "spark",
    blurb: "Blends easy warm-ups and active recall: True/False, Meaning, Letter Builder, Listening, Cloze & Spelling.",
  },
  {
    id: "match",
    title: "Pair Match",
    badge: "Warm-up",
    level: "Easy",
    levelTone: "ok",
    icon: "layers",
    blurb: "Tap an English word (auto-plays audio) then match its meaning. Fast, fun, and effortless to memorize.",
  },
  {
    id: "truefalse",
    title: "Quick True / False",
    badge: "Speed",
    level: "Easy",
    levelTone: "ok",
    icon: "check",
    blurb: "See one word and one meaning, then decide True or False in a split second.",
  },
  {
    id: "meaning",
    title: "Meaning Match",
    badge: "EN → VI",
    level: "Easy",
    levelTone: "ok",
    icon: "book",
    blurb: "See and hear the English word with IPA, then pick the right meaning. Includes a 50/50 hint.",
  },
  {
    id: "scramble",
    title: "Letter Builder",
    badge: "Tiles",
    level: "Medium",
    levelTone: "sea",
    icon: "quiz",
    blurb: "Tap shuffled letter tiles to build the English word from its meaning — easier than blank typing.",
  },
  {
    id: "reverse",
    title: "Word Recall",
    badge: "VI → EN",
    level: "Medium",
    levelTone: "sea",
    icon: "refresh",
    blurb: "Read the meaning and pick the matching English term. Includes a 50/50 hint.",
  },
  {
    id: "listen",
    title: "Listening",
    badge: "Audio",
    level: "Medium",
    levelTone: "sea",
    icon: "headphones",
    blurb: "Audio plays automatically with a 0.7x Slow button so you can catch every syllable.",
  },
  {
    id: "cloze",
    title: "Fill in the Blank",
    badge: "Context",
    level: "Medium",
    levelTone: "sea",
    icon: "chat",
    blurb: "Complete the sentence in context (or use first-letter hints) by picking the right English word.",
  },
  {
    id: "spell",
    title: "Guided Spelling",
    badge: "Typing",
    level: "Challenge",
    levelTone: "gold",
    icon: "keyboard",
    blurb: "Type the exact English word from memory, with step-by-step letter hints and slow audio whenever you need.",
  },
];

export function practicePoolFor(scope) {
  if (scope === "all") return DATA.words;
  if (scope === "due") {
    const due = dueWords();
    return due.length ? due : DATA.words;
  }
  return wordsByTopic(scope);
}

function practiceChoices(word, pool) {
  const source = pool.length >= 4 ? pool : DATA.words;
  const others = shuffle(source.filter((item) => item.id !== word.id)).slice(0, 3);
  return shuffle([word, ...others]);
}

export function practiceReady(mode, pool) {
  if (!pool.length) return false;
  if (mode === "spell" || mode === "scramble") return true;
  return pool.length >= 2;
}

function makeScrambleTiles(en) {
  const clean = String(en || "").trim();
  const letters = [];
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (/[a-zA-Z0-9]/.test(ch)) {
      letters.push({ id: i, char: ch.toLowerCase(), used: false });
    }
  }
  let shuffled = shuffle(letters);
  if (letters.length > 2 && shuffled.map((t) => t.char).join("") === letters.map((t) => t.char).join("")) {
    shuffled = [...shuffled.slice(1), shuffled[0]];
  }
  return {
    targetChars: letters.map((t) => t.char),
    tiles: shuffled,
    pickedIds: [],
  };
}

function makeClozeSentence(word) {
  const ex = String(word.example || "").trim();
  const en = String(word.en || "").trim();
  if (ex && en) {
    const escaped = en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "i");
    if (re.test(ex)) {
      return ex.replace(re, "______");
    }
  }
  return "";
}

function letterMask(word, revealCount = 1) {
  const en = String(word.en || "").trim();
  let shown = 0;
  return [...en]
    .map((ch) => {
      if (!/[a-zA-Z0-9]/.test(ch)) return ch;
      if (shown < revealCount) {
        shown += 1;
        return ch;
      }
      return "_";
    })
    .join(" ");
}

function buildQuestion(word, type, pool) {
  const choicePool = pool.length >= 4 ? pool : DATA.words;

  if (type === "truefalse") {
    const others = choicePool.filter((w) => w.id !== word.id);
    const isTrue = !others.length || Math.random() < 0.5;
    const shownWord = isTrue ? word : shuffle(others)[0];
    return {
      word,
      type,
      isTrue,
      shownMeaning: vietnameseMeaning(shownWord),
      picked: null,
      checked: false,
      correct: false,
    };
  }

  if (type === "scramble") {
    return {
      word,
      type,
      scramble: makeScrambleTiles(word.en),
      checked: false,
      correct: false,
      hintsUsed: 0,
    };
  }

  if (type === "spell") {
    return {
      word,
      type,
      typed: "",
      checked: false,
      correct: false,
      revealLetters: 0,
    };
  }

  if (type === "cloze") {
    return {
      word,
      type,
      clozeText: makeClozeSentence(word),
      choices: practiceChoices(word, choicePool),
      eliminated: [],
      picked: null,
      checked: false,
      correct: false,
    };
  }

  return {
    word,
    type,
    choices: practiceChoices(word, choicePool),
    eliminated: [],
    picked: null,
    checked: false,
    correct: false,
  };
}

function buildMatchBoard(words) {
  const left = shuffle(words).map((w) => ({ id: w.id, text: w.en, word: w }));
  const right = shuffle(words).map((w) => ({ id: w.id, text: vietnameseMeaning(w), word: w }));
  return {
    left,
    right,
    selectedLeft: null,
    selectedRight: null,
    matchedIds: [],
    wrongPair: null,
    mistakes: 0,
  };
}

export function startPractice(mode, scope, onlyIds = null) {
  const base = practicePoolFor(scope);
  const pool = onlyIds?.length ? base.filter((w) => onlyIds.includes(w.id)) : base;
  const count = onlyIds?.length
    ? pool.length
    : store.ui.quizCount === 0
    ? pool.length
    : Math.min(store.ui.quizCount, pool.length);

  if (mode === "match") {
    const pickedWords = shuffle(pool).slice(0, count);
    const rounds = [];
    for (let i = 0; i < pickedWords.length; i += 5) {
      rounds.push(buildMatchBoard(pickedWords.slice(i, i + 5)));
    }
    store.ui.practice = {
      mode: "match",
      scope,
      rounds,
      roundIndex: 0,
      questions: pickedWords.map((w) => ({ word: w })),
      index: 0,
      score: 0,
      streak: 0,
      xpEarned: 0,
      missed: [],
      totalPairs: pickedWords.length,
    };
    return;
  }

  const mixOrder =
    pool.length >= 2
      ? ["truefalse", "meaning", "scramble", "listen", "reverse", "cloze", "spell"]
      : ["scramble", "spell"];

  const questions = shuffle(pool)
    .slice(0, count)
    .map((word, index) => {
      const type = mode === "mixed" ? mixOrder[index % mixOrder.length] : mode;
      return buildQuestion(word, type, pool);
    });

  store.ui.practice = {
    mode,
    scope,
    questions,
    index: 0,
    score: 0,
    streak: 0,
    xpEarned: 0,
    missed: [],
  };

  autoPlayIfListen();
}

export function autoPlayIfListen() {
  const quiz = store.ui.practice;
  if (!quiz || quiz.mode === "match" || quiz.index >= quiz.questions.length) return;
  const current = quiz.questions[quiz.index];
  if (current.type === "listen" && current.picked === null) {
    setTimeout(() => {
      speak(current.word.en, pronunciationAudio(current.word));
    }, 180);
  }
}

export function markPractice(correct) {
  const quiz = store.ui.practice;
  const current = quiz.questions[quiz.index];
  current.correct = correct;
  current.checked = true;
  if (correct) {
    quiz.score += 1;
    quiz.streak += 1;
    quiz.xpEarned += 6;
    updateWordMastery(current.word.id, true, 6);
  } else {
    quiz.streak = 0;
    updateWordMastery(current.word.id, false, 1);
    if (!quiz.missed.some((w) => w.id === current.word.id)) {
      quiz.missed.push(current.word);
    }
  }
}

export function applyFiftyFiftyHint() {
  const quiz = store.ui.practice;
  const current = quiz?.questions[quiz.index];
  if (!current || !current.choices || current.picked !== null || current.eliminated?.length) return;
  const wrongIndices = current.choices
    .map((c, idx) => (c.id === current.word.id ? -1 : idx))
    .filter((idx) => idx !== -1);
  current.eliminated = shuffle(wrongIndices).slice(0, Math.min(2, wrongIndices.length - 1));
}

export function applySpellHint() {
  const quiz = store.ui.practice;
  const current = quiz?.questions[quiz.index];
  if (!current || current.type !== "spell" || current.checked) return;
  const totalLetters = [...String(current.word.en || "")].filter((c) => /[a-zA-Z0-9]/.test(c)).length;
  current.revealLetters = Math.min(totalLetters, (current.revealLetters || 0) + 1);
}

export function pickScrambleTile(tileId) {
  const quiz = store.ui.practice;
  const current = quiz?.questions[quiz.index];
  if (!current || current.type !== "scramble" || current.checked) return;
  const tile = current.scramble.tiles.find((t) => t.id === tileId);
  if (!tile || tile.used) return;
  tile.used = true;
  current.scramble.pickedIds.push(tile.id);

  if (current.scramble.pickedIds.length === current.scramble.targetChars.length) {
    const built = current.scramble.pickedIds
      .map((id) => current.scramble.tiles.find((t) => t.id === id)?.char || "")
      .join("");
    const target = current.scramble.targetChars.join("");
    markPractice(built === target);
  }
}

export function removeScrambleSlot(slotIndex) {
  const quiz = store.ui.practice;
  const current = quiz?.questions[quiz.index];
  if (!current || current.type !== "scramble" || current.checked) return;
  if (slotIndex < 0 || slotIndex >= current.scramble.pickedIds.length) return;
  const [removedId] = current.scramble.pickedIds.splice(slotIndex, 1);
  const tile = current.scramble.tiles.find((t) => t.id === removedId);
  if (tile) tile.used = false;
}

export function hintScrambleNextLetter() {
  const quiz = store.ui.practice;
  const current = quiz?.questions[quiz.index];
  if (!current || current.type !== "scramble" || current.checked) return;
  const sc = current.scramble;
  let correctPrefixLen = 0;
  for (let i = 0; i < sc.pickedIds.length; i += 1) {
    const tile = sc.tiles.find((t) => t.id === sc.pickedIds[i]);
    if (tile && tile.char === sc.targetChars[i]) correctPrefixLen += 1;
    else break;
  }
  while (sc.pickedIds.length > correctPrefixLen) {
    const id = sc.pickedIds.pop();
    const t = sc.tiles.find((item) => item.id === id);
    if (t) t.used = false;
  }
  const neededChar = sc.targetChars[sc.pickedIds.length];
  if (!neededChar) return;
  const nextTile = sc.tiles.find((t) => !t.used && t.char === neededChar);
  if (nextTile) {
    sc.hintsUsed = (sc.hintsUsed || 0) + 1;
    pickScrambleTile(nextTile.id);
  }
}

export function handleMatchPick(side, wordId) {
  const quiz = store.ui.practice;
  if (!quiz || quiz.mode !== "match") return { changed: false };
  const board = quiz.rounds[quiz.roundIndex];
  if (!board || board.matchedIds.includes(wordId)) return { changed: false };

  board.wrongPair = null;
  if (side === "left") {
    board.selectedLeft = board.selectedLeft === wordId ? null : wordId;
    const item = board.left.find((i) => i.id === wordId);
    if (item && board.selectedLeft) {
      speak(item.word.en, pronunciationAudio(item.word));
    }
  } else {
    board.selectedRight = board.selectedRight === wordId ? null : wordId;
  }

  if (board.selectedLeft && board.selectedRight) {
    const leftId = board.selectedLeft;
    const rightId = board.selectedRight;
    if (leftId === rightId) {
      board.matchedIds.push(leftId);
      board.selectedLeft = null;
      board.selectedRight = null;
      quiz.score += 1;
      quiz.streak += 1;
      quiz.xpEarned += 5;
      updateWordMastery(leftId, true, 5);

      if (board.matchedIds.length === board.left.length) {
        return { changed: true, boardComplete: true };
      }
      return { changed: true, matched: true };
    } else {
      board.wrongPair = { left: leftId, right: rightId };
      board.mistakes += 1;
      quiz.streak = 0;
      const wordObj = board.left.find((i) => i.id === leftId)?.word;
      if (wordObj) {
        updateWordMastery(wordObj.id, false, 1);
        if (!quiz.missed.some((w) => w.id === wordObj.id)) {
          quiz.missed.push(wordObj);
        }
      }
      board.selectedLeft = null;
      board.selectedRight = null;
      return { changed: true, wrong: true };
    }
  }

  return { changed: true };
}

export function renderQuizHub() {
  const scope = store.ui.quizScope;
  const pool = practicePoolFor(scope);
  const dueCount = dueWords().length;
  const folders = [
    { id: "all", title: `All folders (${DATA.words.length})` },
    ...(dueCount > 0 ? [{ id: "due", title: `Due today (${dueCount})` }] : []),
    ...DATA.topics.map((t) => ({ id: t.id, title: `${t.title} (${wordsByTopic(t.id).length})` })),
  ];

  return layout(
    "quiz",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Quiz Arena · 9 modes</div>
        <h2 class="page-title">Practice vocabulary your way</h2>
        <p class="lead">Pick a folder and choose a mode from easy warm-ups to active recall. Every answer syncs to MongoDB.</p>
      </div>
    </header>

    ${
      DATA.words.length
        ? `
      <section class="card quiz-setup">
        <div class="setup-row">
          <div>
            <div class="kicker">1. Choose word set</div>
            <div class="quiz-folders">
              ${folders
                .map(
                  (f) => `
                <button class="filter-pill ${scope === f.id ? "active" : ""}" data-quiz-scope="${escapeHtml(f.id)}" type="button">${escapeHtml(f.title)}</button>
              `
                )
                .join("")}
            </div>
          </div>
          <div>
            <div class="kicker">2. Round length</div>
            <div class="quiz-folders">
              ${[
                [5, "5 words"],
                [10, "10 words"],
                [20, "20 words"],
                [0, "All"],
              ]
                .map(
                  ([n, label]) => `
                <button class="filter-pill ${store.ui.quizCount === n ? "active" : ""}" data-quiz-count="${n}" type="button">${label}</button>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>

      <div class="quiz-mode-grid">
        ${PRACTICE_MODES.map((mode) => {
          const ready = practiceReady(mode.id, pool);
          return `
            <button class="quiz-mode ${mode.id === "mixed" ? "quiz-mode--featured" : ""}" data-practice-start="${mode.id}" type="button" ${ready ? "" : "disabled"}>
              <div class="quiz-mode-top">
                <span class="tag tag--${mode.levelTone}">${icons[mode.icon]()} ${mode.badge}</span>
                <span class="pill pill--subtle">${mode.level}</span>
              </div>
              <h3>${mode.title}</h3>
              <p>${mode.blurb}</p>
            </button>
          `;
        }).join("")}
      </div>

      ${
        pool.length && pool.length < 2
          ? `<p class="import-status">Add at least 2 words in this folder to unlock choice and matching modes. Letter Builder and Spelling work with 1 word.</p>`
          : ""
      }
    `
        : `
      <div class="empty empty--hero">
        <div class="empty-icon">${icons.quiz()}</div>
        <h3>No vocabulary to quiz yet</h3>
        <p class="lead">Add words or upload an Excel/PDF file first to start practicing.</p>
        <div class="row" style="justify-content:center; margin-top:16px">
          <button class="primary" data-go="/vocab" type="button">Go to Vocabulary</button>
        </div>
      </div>
    `
    }
  `
  );
}

function renderMatchArena(quiz) {
  const totalRounds = quiz.rounds.length;
  if (quiz.roundIndex >= totalRounds) {
    return renderQuizComplete(quiz, quiz.totalPairs);
  }

  const board = quiz.rounds[quiz.roundIndex];
  const matchedBefore = quiz.rounds
    .slice(0, quiz.roundIndex)
    .reduce((sum, r) => sum + r.left.length, 0);
  const doneNow = matchedBefore + board.matchedIds.length;
  const pct = Math.round((doneNow / Math.max(1, quiz.totalPairs)) * 100);

  return layout(
    "quiz",
    `
    <div class="quiz-wrap quiz-wrap--wide">
      <div class="flash-topbar">
        <button class="ghost" data-go="/quiz" type="button">${icons.arrowLeft()} Exit</button>
        <div class="row">
          <span class="pill">Board ${quiz.roundIndex + 1}/${totalRounds}</span>
          <span class="pill pill--ok">Matched ${doneNow}/${quiz.totalPairs}</span>
          ${quiz.streak >= 2 ? `<span class="pill pill--flame">${icons.flame()} ${quiz.streak}</span>` : ""}
        </div>
      </div>

      <div class="bar quiz-bar"><i class="bar--ok" style="width:${pct}%"></i></div>

      <div class="quiz">
        <div class="kicker">Pair Match · Tap an English word, then tap its matching meaning</div>
        <div class="match-grid">
          <div class="match-col">
            <div class="match-col-head">English</div>
            ${board.left
              .map((item) => {
                const matched = board.matchedIds.includes(item.id);
                const selected = board.selectedLeft === item.id;
                const wrong = board.wrongPair?.left === item.id;
                const cls = `match-tile ${matched ? "is-matched" : ""} ${selected ? "is-selected" : ""} ${wrong ? "is-wrong" : ""}`;
                return `
                <button class="${cls}" data-match-left="${escapeHtml(item.id)}" type="button" ${matched ? "disabled" : ""}>
                  <span class="match-word">${escapeHtml(item.text)}</span>
                  ${ipaText(item.word) ? `<span class="match-ipa">${escapeHtml(ipaText(item.word))}</span>` : ""}
                </button>`;
              })
              .join("")}
          </div>

          <div class="match-col">
            <div class="match-col-head">Meaning</div>
            ${board.right
              .map((item) => {
                const matched = board.matchedIds.includes(item.id);
                const selected = board.selectedRight === item.id;
                const wrong = board.wrongPair?.right === item.id;
                const cls = `match-tile match-tile--vi ${matched ? "is-matched" : ""} ${selected ? "is-selected" : ""} ${wrong ? "is-wrong" : ""}`;
                return `
                <button class="${cls}" data-match-right="${escapeHtml(item.id)}" type="button" ${matched ? "disabled" : ""}>
                  <span>${escapeHtml(item.text)}</span>
                </button>`;
              })
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `
  );
}

function practicePrompt(question) {
  const word = question.word;
  const audio = pronunciationAudio(word);
  const ipa = ipaText(word);

  if (question.type === "truefalse") {
    return `
      <div class="kicker">True or False?</div>
      <div class="tf-card">
        <div class="row" style="justify-content:center">
          <h2 class="quiz-prompt-title">${escapeHtml(word.en)}</h2>
          ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Play pronunciation (R)", "sm")}
        </div>
        ${ipa ? `<div class="ipa-row" style="justify-content:center"><span class="ipa">${escapeHtml(ipa)}</span></div>` : ""}
        <div class="tf-equals">=</div>
        <div class="tf-meaning">${escapeHtml(question.shownMeaning)}</div>
      </div>
    `;
  }

  if (question.type === "scramble") {
    return `
      <div class="kicker">Build the English word from letter tiles</div>
      <h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
      <div class="row" style="margin-top:10px">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Audio hint (R)", "sm")}
        ${
          !question.checked
            ? `<button class="ghost btn--sm" data-scramble-hint="1" type="button">${icons.spark()} Hint next letter</button>`
            : ""
        }
      </div>
    `;
  }

  if (question.type === "cloze") {
    return `
      <div class="kicker">Fill in the blank</div>
      ${
        question.clozeText
          ? `<h2 class="quiz-prompt-title cloze-sentence">${escapeHtml(question.clozeText)}</h2>
             <p class="muted" style="margin-top:6px">Meaning: <b>${escapeHtml(vietnameseMeaning(word))}</b></p>`
          : `<h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
             <p class="cloze-hint">Hint: <code>${escapeHtml(letterMask(word, 1))}</code></p>`
      }
    `;
  }

  if (question.type === "reverse") {
    return `
      <div class="kicker">Choose the matching English word</div>
      <h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
    `;
  }

  if (question.type === "spell") {
    return `
      <div class="kicker">Type the English word</div>
      <h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
      ${
        question.revealLetters > 0
          ? `<p class="cloze-hint">Hint: <code>${escapeHtml(letterMask(word, question.revealLetters))}</code></p>`
          : ""
      }
      <div class="row" style="margin-top:10px">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Play pronunciation (R)", "sm")}
        <button class="ghost btn--sm" data-speak-slow="${escapeHtml(word.en)}" type="button">Slow 0.7x</button>
        ${
          !question.checked
            ? `<button class="ghost btn--sm" data-spell-hint="1" type="button">${icons.spark()} Reveal a letter</button>`
            : ""
        }
      </div>
    `;
  }

  if (question.type === "listen") {
    return `
      <div class="kicker">Listen carefully, then choose the meaning</div>
      <div class="listen-stage">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Replay pronunciation (R)")}
        <button class="ghost btn--sm" data-speak-slow="${escapeHtml(word.en)}" type="button">${icons.headphones()} Slow 0.7x</button>
        <span class="muted">Press <kbd>R</kbd> to replay</span>
      </div>
    `;
  }

  return `
    <div class="kicker">Choose the correct meaning</div>
    <div class="row" style="margin-top:6px">
      <h2 class="quiz-prompt-title">${escapeHtml(word.en)}</h2>
      ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Play pronunciation (R)", "sm")}
    </div>
    ${ipa ? `<div class="ipa-row"><span class="ipa">${escapeHtml(ipa)}</span></div>` : ""}
  `;
}

function practiceChoiceLabel(question, choice) {
  return question.type === "reverse" || question.type === "cloze"
    ? choice.en
    : vietnameseMeaning(choice);
}

function practiceFeedback(question) {
  const word = question.word;
  const audio = pronunciationAudio(word);
  const ipa = ipaText(word);

  return `
    <div class="quiz-feedback ${question.correct ? "ok-feedback" : "bad-feedback"}">
      <div class="quiz-feedback-head">
        <strong>${question.correct ? `${icons.check()} Correct!` : `${icons.close()} Not quite`}</strong>
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Play pronunciation", "sm")}
      </div>
      <div class="quiz-feedback-word">
        <b>${escapeHtml(word.en)}</b>
        ${ipa ? `<span class="ipa">${escapeHtml(ipa)}</span>` : ""}
      </div>
      <p class="vi-meaning">${escapeHtml(vietnameseMeaning(word))}</p>
      ${word.example ? `<p class="example">${escapeHtml(word.example)}</p>` : ""}
    </div>
  `;
}

function renderQuizComplete(quiz, total) {
  const accuracy = Math.round((Math.min(quiz.score, total) / Math.max(1, total)) * 100);
  const missed = quiz.missed;
  return layout(
    "quiz",
    `
    <div class="done-card quiz-result">
      <div class="kicker">Round complete · ${escapeHtml(topicTitle(quiz.scope))}</div>
      <div class="result-stats">
        <div class="result-big">${Math.min(quiz.score, total)}/${total}</div>
        <div class="result-pills">
          <span class="pill ${accuracy >= 80 ? "pill--ok" : ""}">${accuracy}% accuracy</span>
          <span class="pill">+${quiz.xpEarned} XP</span>
        </div>
      </div>
      <p class="lead">${
        missed.length
          ? `Review the ${missed.length} missed word${missed.length === 1 ? "" : "s"} below, then retry them right away.`
          : "Flawless round! Every single word answered correctly."
      }</p>

      ${
        missed.length
          ? `
        <div class="missed-list">
          ${missed
            .map(
              (word) => `
            <article class="card word-card">
              <div class="word-card-head">
                <strong class="word-card-term">${escapeHtml(word.en)}</strong>
                ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(pronunciationAudio(word))}"`, "Play pronunciation", "sm")}
              </div>
              ${ipaText(word) ? `<div class="ipa-row"><span class="ipa">${escapeHtml(ipaText(word))}</span></div>` : ""}
              <p class="vi-meaning">${escapeHtml(vietnameseMeaning(word))}</p>
            </article>
          `
            )
            .join("")}
        </div>
      `
          : ""
      }

      <div class="row" style="margin-top:20px">
        ${missed.length ? `<button class="primary" data-retry-missed="1" type="button">${icons.refresh()} Retry ${missed.length} missed</button>` : ""}
        <button class="${missed.length ? "ghost" : "primary"}" data-restart-practice="1" type="button">New round</button>
        <button class="ghost" data-go="/quiz" type="button">Change mode</button>
      </div>
    </div>
  `
  );
}

function renderScrambleBody(current) {
  const sc = current.scramble;
  const slots = sc.targetChars.map((_, idx) => {
    const pickedId = sc.pickedIds[idx];
    const tile = pickedId !== undefined ? sc.tiles.find((t) => t.id === pickedId) : null;
    return `
      <button class="letter-slot ${tile ? "is-filled" : ""} ${current.checked ? (current.correct ? "is-ok" : "is-bad") : ""}"
        ${tile && !current.checked ? `data-scramble-remove="${idx}"` : "disabled"} type="button">
        ${tile ? escapeHtml(tile.char) : ""}
      </button>
    `;
  });

  return `
    <div class="scramble-area">
      <div class="letter-slots">${slots.join("")}</div>
      <div class="letter-bank">
        ${sc.tiles
          .map(
            (tile) => `
          <button class="letter-tile ${tile.used ? "is-used" : ""}" data-scramble-tile="${tile.id}" type="button" ${tile.used || current.checked ? "disabled" : ""}>
            ${escapeHtml(tile.char)}
          </button>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

export function renderPractice(mode, scope) {
  if (!store.ui.practice || store.ui.practice.mode !== mode || store.ui.practice.scope !== scope) {
    startPractice(mode, scope);
  }
  const quiz = store.ui.practice;

  if (!quiz.questions.length) {
    return layout(
      "quiz",
      `
      <div class="done-card">
        <h2 class="page-title">No words available</h2>
        <p class="lead">Add vocabulary to this folder first, or choose another folder.</p>
        <button class="primary" data-go="/quiz" type="button" style="margin-top:16px">Back to Quiz Arena</button>
      </div>
    `
    );
  }

  if (quiz.mode === "match") {
    return renderMatchArena(quiz);
  }

  if (quiz.index >= quiz.questions.length) {
    return renderQuizComplete(quiz, quiz.questions.length);
  }

  const current = quiz.questions[quiz.index];
  const answered = current.checked || current.picked !== null;
  const pct = Math.round((quiz.index / quiz.questions.length) * 100);
  const canFiftyFifty =
    !answered &&
    Array.isArray(current.choices) &&
    current.choices.length >= 4 &&
    (!current.eliminated || current.eliminated.length === 0);

  let interactionHtml = "";
  if (current.type === "truefalse") {
    const pickTrueCls =
      current.picked === null
        ? "tf-btn tf-btn--true"
        : current.isTrue
        ? "tf-btn tf-btn--true correct"
        : current.picked === true
        ? "tf-btn tf-btn--true wrong"
        : "tf-btn tf-btn--true";
    const pickFalseCls =
      current.picked === null
        ? "tf-btn tf-btn--false"
        : !current.isTrue
        ? "tf-btn tf-btn--false correct"
        : current.picked === false
        ? "tf-btn tf-btn--false wrong"
        : "tf-btn tf-btn--false";
    interactionHtml = `
      <div class="tf-actions">
        <button class="${pickTrueCls}" data-tf-pick="true" type="button" ${answered ? "disabled" : ""}>
          ${icons.check()} <span>True</span> <kbd>1</kbd>
        </button>
        <button class="${pickFalseCls}" data-tf-pick="false" type="button" ${answered ? "disabled" : ""}>
          ${icons.close()} <span>False</span> <kbd>2</kbd>
        </button>
      </div>
    `;
  } else if (current.type === "scramble") {
    interactionHtml = renderScrambleBody(current);
  } else if (current.type === "spell") {
    interactionHtml = `
      <form class="spell-form" data-practice-spell="1">
        <input id="practice-spell" type="text" autocomplete="off" spellcheck="false" value="${escapeHtml(current.typed)}" ${current.checked ? "disabled" : ""} placeholder="Type the English word and press Enter..." />
        ${current.checked ? "" : `<button class="primary" type="submit">Check spelling</button>`}
      </form>
    `;
  } else {
    interactionHtml = `
      ${
        canFiftyFifty
          ? `<div class="hint-bar"><button class="ghost btn--sm" data-fifty-fifty="1" type="button">${icons.spark()} 50/50 hint (remove 2 wrong choices)</button></div>`
          : ""
      }
      <div class="choices">
        ${current.choices
          .map((choice, index) => {
            const isElim = current.eliminated?.includes(index);
            let cls = "choice";
            if (isElim) cls += " is-eliminated";
            if (current.picked !== null) {
              if (choice.id === current.word.id) cls += " correct";
              else if (index === current.picked) cls += " wrong";
            }
            return `
            <button class="${cls}" data-practice-pick="${index}" type="button" ${current.picked !== null || isElim ? "disabled" : ""}>
              <span class="choice-key">${index + 1}</span>
              <span class="choice-text">${escapeHtml(practiceChoiceLabel(current, choice))}</span>
            </button>`;
          })
          .join("")}
      </div>
    `;
  }

  return layout(
    "quiz",
    `
    <div class="quiz-wrap">
      <div class="flash-topbar">
        <button class="ghost" data-go="/quiz" type="button">${icons.arrowLeft()} Exit</button>
        <div class="row">
          <span class="pill">Q ${quiz.index + 1}/${quiz.questions.length}</span>
          <span class="pill pill--ok">Score ${quiz.score}</span>
          ${quiz.streak >= 2 ? `<span class="pill pill--flame">${icons.flame()} ${quiz.streak}</span>` : ""}
        </div>
      </div>

      <div class="bar quiz-bar"><i class="bar--sea" style="width:${pct}%"></i></div>

      <div class="quiz practice-quiz">
        ${practicePrompt(current)}
        ${interactionHtml}

        ${
          answered
            ? `
          ${practiceFeedback(current)}
          <button class="primary quiz-next-btn" data-next-practice="1" type="button">
            ${quiz.index + 1 === quiz.questions.length ? "See results" : "Next question"} ${icons.arrowRight()}
          </button>
        `
            : ""
        }
      </div>

      <p class="shortcut-hint">Shortcuts: ${
        current.type === "truefalse"
          ? "<kbd>1</kbd> True · <kbd>2</kbd> False · <kbd>Enter</kbd> Next · <kbd>R</kbd> Replay audio"
          : current.type === "spell"
          ? "<kbd>Enter</kbd> Check / Next · <kbd>R</kbd> Replay audio"
          : current.type === "scramble"
          ? "Tap letter tiles to build the word · <kbd>Enter</kbd> Next · <kbd>R</kbd> Replay audio"
          : "<kbd>1</kbd>–<kbd>4</kbd> Choose · <kbd>Enter</kbd> Next · <kbd>R</kbd> Replay audio"
      }</p>
    </div>
  `
  );
}
