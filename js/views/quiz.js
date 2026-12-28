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
    title: "Ôn tổng hợp (Smart Mix)",
    badge: "Khuyên dùng",
    level: "Đa dạng",
    levelTone: "clay",
    icon: "spark",
    blurb: "Trộn nhiều dạng bài từ dễ đến khó: Đúng/Sai, Chọn nghĩa, Nghe, Ghép chữ cái & Gõ từ.",
  },
  {
    id: "match",
    title: "Ghép cặp từ – nghĩa",
    badge: "Dễ học",
    level: "Dễ",
    levelTone: "ok",
    icon: "layers",
    blurb: "Chạm từ tiếng Anh (tự phát âm) rồi chạm nghĩa tiếng Việt tương ứng. Nhớ cực nhanh!",
  },
  {
    id: "truefalse",
    title: "Đúng hay Sai nhanh",
    badge: "Khởi động",
    level: "Dễ",
    levelTone: "ok",
    icon: "check",
    blurb: "Xem 1 từ + 1 nghĩa và quyết định Đúng hoặc Sai trong tích tắc. Dễ vào nhịp học.",
  },
  {
    id: "meaning",
    title: "Chọn nghĩa tiếng Việt",
    badge: "EN → VI",
    level: "Dễ",
    levelTone: "ok",
    icon: "book",
    blurb: "Nhìn và nghe từ tiếng Anh + IPA rồi chọn nghĩa đúng. Có nút gợi ý 50/50.",
  },
  {
    id: "scramble",
    title: "Ghép chữ cái tạo từ",
    badge: "Xếp chữ",
    level: "Vừa",
    levelTone: "sea",
    icon: "quiz",
    blurb: "Nhìn nghĩa và chạm các ô chữ cái xáo trộn để xếp thành từ đúng. Dễ hơn gõ chính tả!",
  },
  {
    id: "reverse",
    title: "Nhìn nghĩa chọn từ Anh",
    badge: "VI → EN",
    level: "Vừa",
    levelTone: "sea",
    icon: "refresh",
    blurb: "Đọc nghĩa tiếng Việt và nhận diện đúng từ tiếng Anh tương ứng.",
  },
  {
    id: "listen",
    title: "Luyện nghe chọn nghĩa",
    badge: "Nghe",
    level: "Vừa",
    levelTone: "sea",
    icon: "headphones",
    blurb: "Tự động phát âm + có nút nghe chậm 0.7x để dễ nghe từng âm tiết rồi chọn nghĩa.",
  },
  {
    id: "cloze",
    title: "Điền từ theo ngữ cảnh",
    badge: "Ngữ cảnh",
    level: "Vừa",
    levelTone: "sea",
    icon: "chat",
    blurb: "Điền đúng từ tiếng Anh vào câu ví dụ (hoặc gợi ý chữ cái đầu + nghĩa).",
  },
  {
    id: "spell",
    title: "Gõ chính tả (có gợi ý)",
    badge: "Gõ từ",
    level: "Thử thách",
    levelTone: "gold",
    icon: "keyboard",
    blurb: "Gõ từ tiếng Anh từ trí nhớ, có nút gợi ý từng chữ cái để không bao giờ bị bí.",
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
  // Clear any wrong prefix first so the hint always guides to the right spelling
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
    { id: "all", title: `Tất cả thư mục (${DATA.words.length})` },
    ...(dueCount > 0 ? [{ id: "due", title: `Cần ôn hôm nay (${dueCount})` }] : []),
    ...DATA.topics.map((t) => ({ id: t.id, title: `${t.title} (${wordsByTopic(t.id).length})` })),
  ];

  return layout(
    "quiz",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Quiz Arena · 9 dạng bài</div>
        <h2 class="page-title">Luyện tập từ vựng đa dạng</h2>
        <p class="lead">Chọn thư mục và dạng bài phù hợp từ dễ đến nâng cao. Mọi câu trả lời tự động cập nhật tiến độ lên MongoDB.</p>
      </div>
    </header>

    ${
      DATA.words.length
        ? `
      <section class="card quiz-setup">
        <div class="setup-row">
          <div>
            <div class="kicker">1. Chọn bộ từ</div>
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
            <div class="kicker">2. Số câu mỗi vòng</div>
            <div class="quiz-folders">
              ${[
                [5, "5 từ"],
                [10, "10 từ"],
                [20, "20 từ"],
                [0, "Tất cả"],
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
          ? `<p class="import-status">Cần ít nhất 2 từ trong thư mục để chơi các dạng chọn đáp án. Dạng Ghép chữ cái và Gõ chính tả chơi được ngay từ 1 từ.</p>`
          : ""
      }
    `
        : `
      <div class="empty empty--hero">
        <div class="empty-icon">${icons.quiz()}</div>
        <h3>Chưa có từ vựng để làm quiz</h3>
        <p class="lead">Hãy thêm từ hoặc upload file Excel/PDF trước để bắt đầu luyện tập.</p>
        <div class="row" style="justify-content:center; margin-top:16px">
          <button class="primary" data-go="/vocab" type="button">Đi tới Vocabulary</button>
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
        <button class="ghost" data-go="/quiz" type="button">${icons.arrowLeft()} Thoát</button>
        <div class="row">
          <span class="pill">Bảng ${quiz.roundIndex + 1}/${totalRounds}</span>
          <span class="pill pill--ok">Đã ghép ${doneNow}/${quiz.totalPairs}</span>
          ${quiz.streak >= 2 ? `<span class="pill pill--flame">${icons.flame()} ${quiz.streak}</span>` : ""}
        </div>
      </div>

      <div class="bar quiz-bar"><i class="bar--ok" style="width:${pct}%"></i></div>

      <div class="quiz">
        <div class="kicker">Ghép cặp · Chạm 1 từ tiếng Anh rồi chạm nghĩa tiếng Việt</div>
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
            <div class="match-col-head">Nghĩa tiếng Việt</div>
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
      <div class="kicker">Đúng hay Sai?</div>
      <div class="tf-card">
        <div class="row" style="justify-content:center">
          <h2 class="quiz-prompt-title">${escapeHtml(word.en)}</h2>
          ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Nghe phát âm (R)", "sm")}
        </div>
        ${ipa ? `<div class="ipa-row" style="justify-content:center"><span class="ipa">${escapeHtml(ipa)}</span></div>` : ""}
        <div class="tf-equals">=</div>
        <div class="tf-meaning">${escapeHtml(question.shownMeaning)}</div>
      </div>
    `;
  }

  if (question.type === "scramble") {
    return `
      <div class="kicker">Ghép các chữ cái thành từ tiếng Anh</div>
      <h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
      <div class="row" style="margin-top:10px">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Nghe gợi ý (R)", "sm")}
        ${
          !question.checked
            ? `<button class="ghost btn--sm" data-scramble-hint="1" type="button">${icons.spark()} Gợi ý 1 chữ cái</button>`
            : ""
        }
      </div>
    `;
  }

  if (question.type === "cloze") {
    return `
      <div class="kicker">Điền từ đúng vào chỗ trống</div>
      ${
        question.clozeText
          ? `<h2 class="quiz-prompt-title cloze-sentence">${escapeHtml(question.clozeText)}</h2>
             <p class="muted" style="margin-top:6px">Nghĩa: <b>${escapeHtml(vietnameseMeaning(word))}</b></p>`
          : `<h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
             <p class="cloze-hint">Gợi ý: <code>${escapeHtml(letterMask(word, 1))}</code></p>`
      }
    `;
  }

  if (question.type === "reverse") {
    return `
      <div class="kicker">Chọn từ tiếng Anh tương ứng</div>
      <h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
    `;
  }

  if (question.type === "spell") {
    return `
      <div class="kicker">Gõ chính tả từ tiếng Anh</div>
      <h2 class="quiz-prompt-title">${escapeHtml(vietnameseMeaning(word))}</h2>
      ${
        question.revealLetters > 0
          ? `<p class="cloze-hint">Gợi ý: <code>${escapeHtml(letterMask(word, question.revealLetters))}</code></p>`
          : ""
      }
      <div class="row" style="margin-top:10px">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Nghe phát âm (R)", "sm")}
        <button class="ghost btn--sm" data-speak-slow="${escapeHtml(word.en)}" type="button">Nghe chậm 0.7x</button>
        ${
          !question.checked
            ? `<button class="ghost btn--sm" data-spell-hint="1" type="button">${icons.spark()} Gợi ý chữ cái</button>`
            : ""
        }
      </div>
    `;
  }

  if (question.type === "listen") {
    return `
      <div class="kicker">Nghe phát âm rồi chọn nghĩa đúng</div>
      <div class="listen-stage">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Nghe lại (R)")}
        <button class="ghost btn--sm" data-speak-slow="${escapeHtml(word.en)}" type="button">${icons.headphones()} Nghe chậm 0.7x</button>
        <span class="muted">Phím <kbd>R</kbd> để nghe lại</span>
      </div>
    `;
  }

  return `
    <div class="kicker">Chọn nghĩa tiếng Việt đúng</div>
    <div class="row" style="margin-top:6px">
      <h2 class="quiz-prompt-title">${escapeHtml(word.en)}</h2>
      ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Nghe phát âm (R)", "sm")}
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
        <strong>${question.correct ? `${icons.check()} Chính xác!` : `${icons.close()} Chưa đúng rồi`}</strong>
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Nghe phát âm", "sm")}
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
      <div class="kicker">Hoàn thành vòng luyện · ${escapeHtml(topicTitle(quiz.scope))}</div>
      <div class="result-stats">
        <div class="result-big">${Math.min(quiz.score, total)}/${total}</div>
        <div class="result-pills">
          <span class="pill ${accuracy >= 80 ? "pill--ok" : ""}">${accuracy}% chính xác</span>
          <span class="pill">+${quiz.xpEarned} XP</span>
        </div>
      </div>
      <p class="lead">${
        missed.length
          ? `Xem lại ${missed.length} từ làm sai bên dưới rồi luyện lại ngay cho thuộc hẳn nhé.`
          : "Xuất sắc! Bạn trả lời đúng sạch không trượt từ nào."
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
                ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(pronunciationAudio(word))}"`, "Nghe phát âm", "sm")}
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
        ${missed.length ? `<button class="primary" data-retry-missed="1" type="button">${icons.refresh()} Ôn lại ${missed.length} từ sai</button>` : ""}
        <button class="${missed.length ? "ghost" : "primary"}" data-restart-practice="1" type="button">Chơi vòng mới</button>
        <button class="ghost" data-go="/quiz" type="button">Đổi dạng bài khác</button>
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
        <h2 class="page-title">Chưa có từ cho bài này</h2>
        <p class="lead">Hãy thêm từ vựng vào thư mục trước hoặc chọn thư mục khác.</p>
        <button class="primary" data-go="/quiz" type="button" style="margin-top:16px">Quay lại Quiz Arena</button>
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
          ${icons.check()} <span>Đúng</span> <kbd>1</kbd>
        </button>
        <button class="${pickFalseCls}" data-tf-pick="false" type="button" ${answered ? "disabled" : ""}>
          ${icons.close()} <span>Sai</span> <kbd>2</kbd>
        </button>
      </div>
    `;
  } else if (current.type === "scramble") {
    interactionHtml = renderScrambleBody(current);
  } else if (current.type === "spell") {
    interactionHtml = `
      <form class="spell-form" data-practice-spell="1">
        <input id="practice-spell" type="text" autocomplete="off" spellcheck="false" value="${escapeHtml(current.typed)}" ${current.checked ? "disabled" : ""} placeholder="Gõ từ tiếng Anh rồi nhấn Enter..." />
        ${current.checked ? "" : `<button class="primary" type="submit">Kiểm tra</button>`}
      </form>
    `;
  } else {
    interactionHtml = `
      ${
        canFiftyFifty
          ? `<div class="hint-bar"><button class="ghost btn--sm" data-fifty-fifty="1" type="button">${icons.spark()} Gợi ý 50/50 (bỏ 2 đáp án sai)</button></div>`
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
        <button class="ghost" data-go="/quiz" type="button">${icons.arrowLeft()} Thoát</button>
        <div class="row">
          <span class="pill">Câu ${quiz.index + 1}/${quiz.questions.length}</span>
          <span class="pill pill--ok">Điểm ${quiz.score}</span>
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
            ${quiz.index + 1 === quiz.questions.length ? "Xem kết quả" : "Câu tiếp theo"} ${icons.arrowRight()}
          </button>
        `
            : ""
        }
      </div>

      <p class="shortcut-hint">Phím tắt: ${
        current.type === "truefalse"
          ? "<kbd>1</kbd> Đúng · <kbd>2</kbd> Sai · <kbd>Enter</kbd> Tiếp · <kbd>R</kbd> Nghe lại"
          : current.type === "spell"
          ? "<kbd>Enter</kbd> Kiểm tra / Tiếp · <kbd>R</kbd> Nghe lại"
          : current.type === "scramble"
          ? "Chạm ô chữ cái để ghép · <kbd>Enter</kbd> Tiếp · <kbd>R</kbd> Nghe lại"
          : "<kbd>1</kbd>–<kbd>4</kbd> Chọn · <kbd>Enter</kbd> Tiếp · <kbd>R</kbd> Nghe lại"
      }</p>
    </div>
  `
  );
}
