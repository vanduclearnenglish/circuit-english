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
    title: "Mixed review",
    badge: "Recommended",
    icon: "spark",
    blurb: "Combines meaning, word recall, listening, and spelling in one focused round.",
  },
  {
    id: "meaning",
    title: "Meaning match",
    badge: "EN → VI",
    icon: "book",
    blurb: "See and hear the English word, then pick the right Vietnamese meaning.",
  },
  {
    id: "reverse",
    title: "Word recall",
    badge: "VI → EN",
    icon: "refresh",
    blurb: "Read the Vietnamese meaning and recognize the matching English term.",
  },
  {
    id: "listen",
    title: "Listening",
    badge: "Audio",
    icon: "headphones",
    blurb: "Audio plays automatically — recognize the word by ear and choose its meaning.",
  },
  {
    id: "spell",
    title: "Spelling",
    badge: "Typing",
    icon: "keyboard",
    blurb: "See the meaning and type the exact English spelling from memory.",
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
  if (mode === "spell") return true;
  return pool.length >= 2;
}

export function startPractice(mode, scope, onlyIds = null) {
  const base = practicePoolFor(scope);
  const pool = onlyIds?.length ? base.filter((w) => onlyIds.includes(w.id)) : base;
  const count = onlyIds?.length
    ? pool.length
    : store.ui.quizCount === 0
    ? pool.length
    : Math.min(store.ui.quizCount, pool.length);

  const types = pool.length >= 2 ? ["meaning", "reverse", "listen", "spell"] : ["spell"];
  const questions = shuffle(pool)
    .slice(0, count)
    .map((word, index) => {
      const type = mode === "mixed" ? types[index % types.length] : mode;
      return {
        word,
        type,
        choices: type === "spell" ? [] : practiceChoices(word, pool.length >= 4 ? pool : DATA.words),
        picked: null,
        typed: "",
        checked: false,
        correct: false,
      };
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
  if (!quiz || quiz.index >= quiz.questions.length) return;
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
        <div class="kicker">Quiz Arena</div>
        <h2 class="page-title">Practice vocabulary</h2>
        <p class="lead">Choose a folder and round length. Every answer updates your mastery progress automatically.</p>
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
            <div class="kicker">2. Questions per round</div>
            <div class="quiz-folders">
              ${[
                [5, "5"],
                [10, "10"],
                [20, "20"],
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
                <span class="tag ${mode.id === "mixed" ? "tag--clay" : "tag--sea"}">${icons[mode.icon]()} ${mode.badge}</span>
                <span class="path-arrow">${icons.arrowRight()}</span>
              </div>
              <h3>${mode.title}</h3>
              <p>${mode.blurb}</p>
            </button>
          `;
        }).join("")}
      </div>

      ${
        pool.length && pool.length < 2
          ? `<p class="import-status">Add at least 2 words in this folder to unlock multiple-choice modes. Spelling works with 1 word.</p>`
          : ""
      }
    `
        : `
      <div class="empty empty--hero">
        <div class="empty-icon">${icons.quiz()}</div>
        <h3>No vocabulary to quiz yet</h3>
        <p class="lead">Add words or upload an Excel/PDF file first to start practicing.</p>
        <div class="row" style="justify-content:center; margin-top:16px">
          <button class="primary" data-go="/vocab" type="button">Go to vocabulary</button>
        </div>
      </div>
    `
    }
  `
  );
}

function practicePrompt(question) {
  const word = question.word;
  const audio = pronunciationAudio(word);
  const ipa = ipaText(word);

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
      <div class="row" style="margin-top:8px">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Hint: listen to pronunciation (R)", "sm")}
        <span class="muted">Need a hint? Press <kbd>R</kbd> to listen.</span>
      </div>
    `;
  }
  if (question.type === "listen") {
    return `
      <div class="kicker">Listen carefully, then choose the meaning</div>
      <div class="listen-stage">
        ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Replay pronunciation (R)")}
        <span class="muted">Click or press <kbd>R</kbd> to replay</span>
      </div>
    `;
  }
  return `
    <div class="kicker">Choose the Vietnamese meaning</div>
    <div class="row" style="margin-top:6px">
      <h2 class="quiz-prompt-title">${escapeHtml(word.en)}</h2>
      ${speakButton(`data-speak="${escapeHtml(word.en)}" data-audio="${escapeHtml(audio)}"`, "Play pronunciation (R)", "sm")}
    </div>
    ${ipa ? `<div class="ipa-row"><span class="ipa">${escapeHtml(ipa)}</span></div>` : ""}
  `;
}

function practiceChoiceLabel(question, choice) {
  return question.type === "reverse" ? choice.en : vietnameseMeaning(choice);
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
        <p class="lead">Add vocabulary to this folder first, or switch to another folder.</p>
        <button class="primary" data-go="/quiz" type="button" style="margin-top:16px">Back to quiz hub</button>
      </div>
    `
    );
  }

  if (quiz.index >= quiz.questions.length) {
    const accuracy = Math.round((quiz.score / quiz.questions.length) * 100);
    const missed = quiz.missed;
    return layout(
      "quiz",
      `
      <div class="done-card quiz-result">
        <div class="kicker">Round complete · ${escapeHtml(topicTitle(scope))}</div>
        <div class="result-stats">
          <div class="result-big">${quiz.score}/${quiz.questions.length}</div>
          <div class="result-pills">
            <span class="pill ${accuracy >= 80 ? "pill--ok" : ""}">${accuracy}% accuracy</span>
            <span class="pill">+${quiz.xpEarned} XP</span>
          </div>
        </div>
        <p class="lead">${
          missed.length
            ? `Review the ${missed.length} word${missed.length === 1 ? "" : "s"} you missed, then retry them right away.`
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
                  <strong>${escapeHtml(word.en)}</strong>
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

  const current = quiz.questions[quiz.index];
  const answered = current.type === "spell" ? current.checked : current.picked !== null;
  const pct = Math.round((quiz.index / quiz.questions.length) * 100);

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

        ${
          current.type === "spell"
            ? `
          <form class="spell-form" data-practice-spell="1">
            <input id="practice-spell" type="text" autocomplete="off" spellcheck="false" value="${escapeHtml(current.typed)}" ${current.checked ? "disabled" : ""} placeholder="Type the English word and press Enter..." />
            ${current.checked ? "" : `<button class="primary" type="submit">Check spelling</button>`}
          </form>
        `
            : `
          <div class="choices">
            ${current.choices
              .map((choice, index) => {
                let cls = "choice";
                if (current.picked !== null) {
                  if (choice.id === current.word.id) cls += " correct";
                  else if (index === current.picked) cls += " wrong";
                }
                return `
                <button class="${cls}" data-practice-pick="${index}" type="button" ${current.picked !== null ? "disabled" : ""}>
                  <span class="choice-key">${index + 1}</span>
                  <span class="choice-text">${escapeHtml(practiceChoiceLabel(current, choice))}</span>
                </button>`;
              })
              .join("")}
          </div>
        `
        }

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

      <p class="shortcut-hint">Shortcuts: ${current.type === "spell" ? "<kbd>Enter</kbd> Check / Next · <kbd>R</kbd> Replay audio" : "<kbd>1</kbd>–<kbd>4</kbd> Choose · <kbd>Enter</kbd> Next · <kbd>R</kbd> Replay audio"}</p>
    </div>
  `
  );
}
