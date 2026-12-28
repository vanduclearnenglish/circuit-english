import {
  DATA,
  store,
  lessonDoneCount,
  grammarTalkList,
  grammarTalkDoneCount,
  grammarTalkTotal,
  officeTalkDoneCount,
  addXp,
  queueSave,
} from "../state.js";
import { layout } from "../layout.js";
import { escapeHtml, shuffle } from "../utils.js";
import { icons, speakButton } from "../icons.js";

function grammarTopTabs(active) {
  return `
    <div class="seg-tabs seg-tabs--wide" role="tablist">
      <button class="seg-tab ${active === "lessons" ? "active" : ""}" data-go="/grammar" type="button">${icons.grammar()} Lessons (${lessonDoneCount()}/${DATA.lessons.length})</button>
      <button class="seg-tab ${active === "talk" ? "active" : ""}" data-go="/grammar-talk" type="button">${icons.chat()} Communication (${grammarTalkDoneCount()}/${grammarTalkTotal()})</button>
      <button class="seg-tab ${active === "office" ? "active" : ""}" data-go="/talk" type="button">${icons.mic()} Office Talk (${officeTalkDoneCount()}/${DATA.talks.length})</button>
      <button class="seg-tab ${active === "verbs" ? "active" : ""}" data-go="/verbs" type="button">${icons.book()} Irregular Verbs</button>
    </div>
  `;
}

export function renderGrammar() {
  const q = store.ui.grammarSearch.trim().toLowerCase();
  const done = lessonDoneCount();
  const total = DATA.lessons.length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return layout(
    "grammar",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Grammar & Communication</div>
        <h2 class="page-title">Structured grammar path</h2>
        <p class="lead">12 tenses, parts of speech, articles, prepositions, modals, passive voice, conditionals, questions, and reported speech.</p>
      </div>
    </header>

    ${grammarTopTabs("lessons")}

    <div class="toolbar">
      <div class="search-box">
        <span class="search-icon">${icons.search()}</span>
        <input id="grammar-search" type="text" placeholder="Search grammar topics (e.g. passive, tense, conditional)..." value="${escapeHtml(store.ui.grammarSearch)}" />
        ${store.ui.grammarSearch ? `<button class="search-clear" data-clear-grammar-search="1" type="button" aria-label="Clear search">${icons.close()}</button>` : ""}
      </div>
      <div class="progress-inline">
        <span>${done}/${total} practiced (${pct}%)</span>
        <div class="bar bar--sm" style="width:120px"><i class="bar--sea" style="width:${pct}%"></i></div>
      </div>
    </div>

    ${DATA.grammarGroups
      .map((group) => {
        const lessons = DATA.lessons.filter((lesson) => {
          if (lesson.group !== group.id) return false;
          if (!q) return true;
          return (
            lesson.title.toLowerCase().includes(q) ||
            lesson.vi.toLowerCase().includes(q) ||
            lesson.summary.toLowerCase().includes(q)
          );
        });
        if (!lessons.length) return "";
        const groupDone = lessons.filter((l) => store.progress.lessons[l.id]?.done).length;
        return `
          <section class="group-block">
            <div class="group-head">
              <div>
                <h3>${escapeHtml(group.title)}</h3>
                <p class="muted">${escapeHtml(group.blurb)}</p>
              </div>
              <span class="pill">${groupDone}/${lessons.length}</span>
            </div>
            <div class="lesson-grid">
              ${lessons
                .map((lesson) => {
                  const isDone = Boolean(store.progress.lessons[lesson.id]?.done);
                  return `
                  <button class="lesson ${isDone ? "lesson--done" : ""}" data-go="/lesson/${escapeHtml(lesson.id)}" type="button">
                    <div class="lesson-top">
                      <span class="tag ${isDone ? "tag--ok" : "tag--sea"}">${isDone ? `${icons.check()} Practiced` : escapeHtml(lesson.vi)}</span>
                      <span class="path-arrow">${icons.arrowRight()}</span>
                    </div>
                    <h3>${escapeHtml(lesson.title)}</h3>
                    <p>${escapeHtml(lesson.summary)}</p>
                  </button>
                `;
                })
                .join("")}
            </div>
          </section>
        `;
      })
      .join("")}
  `
  );
}

export function renderLesson(lessonId) {
  const index = DATA.lessons.findIndex((item) => item.id === lessonId);
  if (index === -1) return renderGrammar();
  const lesson = DATA.lessons[index];
  const prev = index > 0 ? DATA.lessons[index - 1] : null;
  const next = index < DATA.lessons.length - 1 ? DATA.lessons[index + 1] : null;

  if (!store.progress.lessons[lesson.id]?.read) {
    store.progress.lessons[lesson.id] = { ...(store.progress.lessons[lesson.id] || {}), read: true };
    queueSave();
  }

  const talksCount = grammarTalkList(lesson.id).length;

  return layout(
    "grammar",
    `
    <div class="topic-head">
      <button class="ghost" data-go="/grammar" type="button">${icons.arrowLeft()} All lessons</button>
      <div class="row">
        <button class="primary" data-go="/grammar-quiz/${escapeHtml(lesson.id)}" type="button">${icons.quiz()} Practice quiz</button>
        ${talksCount ? `<button class="ghost" data-go="/grammar-talk/${escapeHtml(lesson.id)}" type="button">${icons.chat()} Dialogue (${talksCount})</button>` : ""}
      </div>
    </div>

    <div class="kicker">${escapeHtml(lesson.vi)}</div>
    <h2 class="page-title">${escapeHtml(lesson.title)}</h2>

    <article class="card lesson-body">
      <p class="lead">${escapeHtml(lesson.summary)}</p>

      <h4>When to use it</h4>
      <ul class="rule-list">${lesson.uses.map((u) => `<li>${escapeHtml(u)}</li>`).join("")}</ul>

      <h4>Sentence formulas</h4>
      <div class="table-scroll">
        <table class="form-table">
          <thead>
            <tr><th>Type</th><th>Pattern</th><th>Example</th></tr>
          </thead>
          <tbody>
            ${lesson.forms
              .map(
                (form) => `
              <tr>
                <td><b>${escapeHtml(form.label)}</b></td>
                <td><code>${escapeHtml(form.pattern)}</code></td>
                <td>
                  <div class="table-example">
                    <span>${escapeHtml(form.example)}</span>
                    ${speakButton(`data-speak="${escapeHtml(form.example)}"`, "Listen to example", "sm")}
                  </div>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>

      ${
        lesson.notes?.length
          ? `<h4>Important notes</h4><ul class="rule-list">${lesson.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>`
          : ""
      }

      ${
        lesson.signs?.length
          ? `<h4>Signal words</h4><div class="phrases">${lesson.signs.map((s) => `<span class="phrase phrase--static">${escapeHtml(s)}</span>`).join("")}</div>`
          : ""
      }

      ${
        lesson.examples?.length
          ? `<h4>More examples</h4>
          <ul class="example-list">
            ${lesson.examples
              .map(
                (ex) => `
              <li class="example-item">
                <b>${escapeHtml(ex.en)}</b>
                ${speakButton(`data-speak="${escapeHtml(ex.en)}"`, "Listen", "sm")}
              </li>`
              )
              .join("")}
          </ul>`
          : ""
      }
    </article>

    <div class="lesson-footer-nav">
      <div>
        ${prev ? `<button class="ghost" data-go="/lesson/${escapeHtml(prev.id)}" type="button">${icons.arrowLeft()} ${escapeHtml(prev.title)}</button>` : ""}
      </div>
      <div class="row">
        <button class="primary" data-go="/grammar-quiz/${escapeHtml(lesson.id)}" type="button">${icons.quiz()} Practice quiz</button>
        ${next ? `<button class="ghost" data-go="/lesson/${escapeHtml(next.id)}" type="button">${escapeHtml(next.title)} ${icons.arrowRight()}</button>` : ""}
      </div>
    </div>
  `
  );
}

export function startGrammarQuiz(lessonId) {
  const lesson = DATA.lessons.find((item) => item.id === lessonId);
  if (!lesson) return;
  store.ui.choiceQuiz = {
    kind: "grammar",
    scope: lessonId,
    title: lesson.title,
    backPath: `/lesson/${lessonId}`,
    questions: lesson.quiz.map((q) => ({ ...q, picked: null })),
    index: 0,
    score: 0,
    finished: false,
  };
}

export function startTalkQuiz(talkId) {
  const talk = DATA.talks.find((item) => item.id === talkId);
  if (!talk) return;
  store.ui.choiceQuiz = {
    kind: "talk",
    scope: talkId,
    title: talk.title,
    backPath: `/talk/${talkId}`,
    questions: talk.quiz.map((q) => ({ ...q, picked: null })),
    index: 0,
    score: 0,
    finished: false,
  };
}

export function renderChoiceQuiz(kind, scope) {
  if (!store.ui.choiceQuiz || store.ui.choiceQuiz.kind !== kind || store.ui.choiceQuiz.scope !== scope) {
    if (kind === "grammar") startGrammarQuiz(scope);
    else startTalkQuiz(scope);
  }
  const quiz = store.ui.choiceQuiz;
  if (!quiz) return renderGrammar();

  if (quiz.index >= quiz.questions.length) {
    if (!quiz.finished) {
      quiz.finished = true;
      if (kind === "talk") {
        store.progress.talks[quiz.scope] = { done: true, score: quiz.score };
        store.progress.daily.talk = 1;
        addXp(20);
      } else {
        const prev = store.progress.lessons[quiz.scope] || {};
        store.progress.lessons[quiz.scope] = { ...prev, done: true, score: quiz.score, read: true };
        store.progress.daily.grammar = 1;
        addXp(20);
      }
      queueSave();
    }

    const pct = Math.round((quiz.score / quiz.questions.length) * 100);
    return layout(
      "grammar",
      `
      <div class="done-card done-card--center">
        <div class="done-badge">${icons.check()}</div>
        <div class="kicker">${escapeHtml(quiz.title)}</div>
        <h2 class="page-title">${quiz.score} / ${quiz.questions.length} (${pct}%)</h2>
        <p class="lead">+20 XP earned. Keep going with the next lesson or conversation!</p>
        <div class="row" style="justify-content:center; margin-top:20px">
          <button class="primary" data-go="${escapeHtml(quiz.backPath)}" type="button">Back to ${kind === "talk" ? "dialogue" : "lesson"}</button>
          <button class="ghost" data-restart-choice-quiz="1" type="button">${icons.refresh()} Try again</button>
          <button class="ghost" data-go="${kind === "talk" ? "/talk" : "/grammar"}" type="button">All topics</button>
        </div>
      </div>
    `
    );
  }

  const current = quiz.questions[quiz.index];
  const pct = Math.round((quiz.index / quiz.questions.length) * 100);

  return layout(
    "grammar",
    `
    <div class="quiz-wrap">
      <div class="flash-topbar">
        <button class="ghost" data-go="${escapeHtml(quiz.backPath)}" type="button">${icons.arrowLeft()} Exit</button>
        <div class="row">
          <span class="pill">Q ${quiz.index + 1}/${quiz.questions.length}</span>
          <span class="pill pill--ok">Score ${quiz.score}</span>
        </div>
      </div>
      <div class="bar quiz-bar"><i class="bar--sea" style="width:${pct}%"></i></div>
      <div class="quiz">
        <div class="kicker">${escapeHtml(quiz.title)}</div>
        <h2 class="quiz-prompt-title">${escapeHtml(current.q)}</h2>
        <div class="choices">
          ${current.choices
            .map((choice, index) => {
              let cls = "choice";
              if (current.picked !== null) {
                if (index === current.answer) cls += " correct";
                else if (index === current.picked) cls += " wrong";
              }
              return `
              <button class="${cls}" data-choice-pick="${index}" type="button" ${current.picked !== null ? "disabled" : ""}>
                <span class="choice-key">${index + 1}</span>
                <span class="choice-text">${escapeHtml(choice)}</span>
              </button>`;
            })
            .join("")}
        </div>
        ${
          current.picked !== null
            ? `
          <div class="quiz-feedback ${current.picked === current.answer ? "ok-feedback" : "bad-feedback"}">
            <strong>${current.picked === current.answer ? `${icons.check()} Correct` : `${icons.close()} Explanation`}</strong>
            <p style="margin:6px 0 0">${escapeHtml(current.explain)}</p>
          </div>
          <button class="primary quiz-next-btn" data-next-choice-quiz="1" type="button">
            ${quiz.index + 1 === quiz.questions.length ? "Finish" : "Next question"} ${icons.arrowRight()}
          </button>
        `
            : ""
        }
      </div>
    </div>
  `
  );
}

// Grammar Talks (Communication practice)
export function renderGrammarTalkHub() {
  return layout(
    "grammar",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Communication Practice</div>
        <h2 class="page-title">Speak with every grammar point</h2>
        <p class="lead">Short real-life dialogues tied to each grammar rule. Listen, repeat with microphone feedback, and pick the natural reply.</p>
      </div>
    </header>

    ${grammarTopTabs("talk")}

    <div class="lesson-grid">
      ${DATA.lessons
        .map((lesson) => {
          const talks = grammarTalkList(lesson.id);
          if (!talks.length) return "";
          const done = talks.filter((t) => store.progress.grammarTalks?.[t.id]?.done).length;
          return `
          <button class="lesson ${done === talks.length ? "lesson--done" : ""}" data-go="/grammar-talk/${escapeHtml(lesson.id)}" type="button">
            <div class="lesson-top">
              <span class="tag ${done === talks.length ? "tag--ok" : "tag--sea"}">${done}/${talks.length} practiced</span>
              <span class="path-arrow">${icons.arrowRight()}</span>
            </div>
            <h3>${escapeHtml(lesson.title)}</h3>
            <p>${escapeHtml(lesson.vi)}</p>
          </button>
        `;
        })
        .join("")}
    </div>
  `
  );
}

export function renderGrammarTalkLesson(lessonId) {
  const lesson = DATA.lessons.find((l) => l.id === lessonId);
  const talks = grammarTalkList(lessonId);
  if (!lesson || !talks.length) return renderGrammarTalkHub();

  return layout(
    "grammar",
    `
    <div class="topic-head">
      <button class="ghost" data-go="/grammar-talk" type="button">${icons.arrowLeft()} All dialogues</button>
      <button class="ghost" data-go="/lesson/${escapeHtml(lesson.id)}" type="button">${icons.grammar()} Read grammar rules</button>
    </div>
    <div class="kicker">${escapeHtml(lesson.title)}</div>
    <h2 class="page-title">Conversation scenarios</h2>
    <p class="lead">Practice ${escapeHtml(lesson.title.toLowerCase())} in realistic everyday dialogues.</p>
    <div class="lesson-grid" style="margin-top:18px">
      ${talks
        .map((item) => {
          const done = Boolean(store.progress.grammarTalks?.[item.id]?.done);
          return `
          <button class="lesson ${done ? "lesson--done" : ""}" data-go="/grammar-talk/${escapeHtml(lesson.id)}/${escapeHtml(item.id)}" type="button">
            <div class="lesson-top">
              <span class="tag ${done ? "tag--ok" : "tag--clay"}">${done ? `${icons.check()} Practiced` : "New"}</span>
              <span class="path-arrow">${icons.arrowRight()}</span>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.situation)}</p>
          </button>
        `;
        })
        .join("")}
    </div>
  `
  );
}

export function renderGrammarTalk(lessonId, talkId) {
  const lesson = DATA.lessons.find((l) => l.id === lessonId);
  const talk = grammarTalkList(lessonId).find((t) => t.id === talkId);
  if (!lesson || !talk) return renderGrammarTalkLesson(lessonId);

  if (store.ui.grammarTalkId !== talk.id) {
    store.ui.grammarTalkId = talk.id;
    store.ui.grammarTalkPick = null;
    store.ui.speakingLineIndex = -1;
    store.ui.speechFeedback = null;
  }

  const picked = store.ui.grammarTalkPick;
  const activeLine = store.ui.speakingLineIndex;
  const feedback = store.ui.speechFeedback;

  return layout(
    "grammar",
    `
    <div class="topic-head">
      <button class="ghost" data-go="/grammar-talk/${escapeHtml(lesson.id)}" type="button">${icons.arrowLeft()} ${escapeHtml(lesson.title)}</button>
    </div>

    <div class="kicker">${escapeHtml(lesson.title)}</div>
    <h2 class="page-title">${escapeHtml(talk.title)}</h2>
    <p class="lead">${escapeHtml(talk.situation)}</p>

    <div class="row" style="margin:14px 0 18px">
      <button class="primary" data-play-dialogue="grammar-talk" type="button">${icons.speaker()} Play full dialogue</button>
      <button class="ghost" data-stop-audio="1" type="button">Stop audio</button>
    </div>

    <div class="chat">
      ${talk.lines
        .map(
          (line, idx) => `
        <div class="bubble ${line.me ? "me" : ""} ${activeLine === idx ? "is-speaking" : ""}">
          <strong>${escapeHtml(line.who)}</strong>
          <div class="bubble-row">
            <span>${escapeHtml(line.en)}</span>
            ${speakButton(`data-speak="${escapeHtml(line.en)}"`, "Listen to line", "sm")}
          </div>
        </div>
      `
        )
        .join("")}
    </div>

    <section class="card speak-box">
      <div class="kicker">Speaking practice</div>
      <h3>Repeat your lines</h3>
      <p class="muted">Listen first, then click the mic button and read the sentence aloud.</p>
      <div class="repeat-list">
        ${talk.lines
          .filter((l) => l.me)
          .map(
            (line, idx) => `
          <div class="repeat-row">
            <span class="repeat-text">${escapeHtml(line.en)}</span>
            <div class="row">
              ${speakButton(`data-speak="${escapeHtml(line.en)}"`, "Listen", "sm")}
              <button class="primary btn--sm" data-listen="${escapeHtml(line.en)}" type="button">${icons.mic()} Say line ${idx + 1}</button>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
      ${
        feedback
          ? `<div class="speech-result speech-result--${escapeHtml(feedback.status)}">${escapeHtml(feedback.message)}</div>`
          : `<div id="speech-result" class="speech-result muted">Ready when you are.</div>`
      }
    </section>

    <section class="quiz" style="margin-top:20px">
      <div class="kicker">Quick check · Choose the best reply</div>
      <h3 style="margin:8px 0 0">${escapeHtml(talk.prompt)}</h3>
      <div class="choices">
        ${talk.choices
          .map((choice, index) => {
            let cls = "choice";
            if (picked !== null) {
              if (index === talk.answer) cls += " correct";
              else if (index === picked) cls += " wrong";
            }
            return `
            <button class="${cls}" data-grammar-reply="${index}" type="button" ${picked !== null ? "disabled" : ""}>
              <span class="choice-key">${index + 1}</span>
              <span class="choice-text">${escapeHtml(choice)}</span>
            </button>`;
          })
          .join("")}
      </div>
      ${
        picked !== null
          ? `<div class="quiz-feedback ${picked === talk.answer ? "ok-feedback" : "bad-feedback"}">
              <strong>${picked === talk.answer ? `${icons.check()} Natural reply! (+8 XP)` : `${icons.close()} Better choice`}</strong>
              <p style="margin:6px 0 0">${escapeHtml(talk.explain)}</p>
            </div>`
          : ""
      }
    </section>
  `
  );
}

// Office Talk (Workplace scenarios from data.js)
export function renderOfficeTalkList() {
  return layout(
    "grammar",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Office & Engineering Talk</div>
        <h2 class="page-title">Real workplace conversations</h2>
        <p class="lead">Standups, design reviews, clarifications, and technical discussions.</p>
      </div>
    </header>

    ${grammarTopTabs("office")}

    <div class="scene-grid">
      ${DATA.talks
        .map((talk) => {
          const done = Boolean(store.progress.talks?.[talk.id]?.done);
          return `
          <button class="scene ${done ? "lesson--done" : ""}" data-go="/talk/${escapeHtml(talk.id)}" type="button">
            <div class="lesson-top">
              <span class="tag ${done ? "tag--ok" : "tag--sea"}">${done ? `${icons.check()} Practiced` : escapeHtml(talk.place)}</span>
              <span class="path-arrow">${icons.arrowRight()}</span>
            </div>
            <h3>${escapeHtml(talk.title)}</h3>
            <p>${escapeHtml(talk.goal)}</p>
          </button>
        `;
        })
        .join("")}
    </div>
  `
  );
}

export function renderOfficeTalk(talkId) {
  const talk = DATA.talks.find((item) => item.id === talkId);
  if (!talk) return renderOfficeTalkList();
  const activeLine = store.ui.speakingLineIndex;
  const feedback = store.ui.speechFeedback;

  return layout(
    "grammar",
    `
    <div class="topic-head">
      <button class="ghost" data-go="/talk" type="button">${icons.arrowLeft()} All scenarios</button>
      <button class="primary" data-go="/talk-quiz/${escapeHtml(talk.id)}" type="button">${icons.quiz()} Practice replies</button>
    </div>

    <div class="kicker">${escapeHtml(talk.place)}</div>
    <h2 class="page-title">${escapeHtml(talk.title)}</h2>
    <p class="lead">${escapeHtml(talk.goal)}</p>

    <div class="row" style="margin:14px 0 18px">
      <button class="primary" data-play-dialogue="office-talk:${escapeHtml(talk.id)}" type="button">${icons.speaker()} Play full dialogue</button>
      <button class="ghost" data-stop-audio="1" type="button">Stop audio</button>
    </div>

    <div class="chat">
      ${talk.lines
        .map(
          (line, idx) => `
        <div class="bubble ${line.me ? "me" : ""} ${activeLine === idx ? "is-speaking" : ""}">
          <strong>${escapeHtml(line.who)}</strong>
          <div class="bubble-row">
            <span>${escapeHtml(line.en)}</span>
            ${speakButton(`data-speak="${escapeHtml(line.en)}"`, "Listen", "sm")}
          </div>
        </div>
      `
        )
        .join("")}
    </div>

    <div class="section-head"><h3>Key phrases</h3></div>
    <div class="phrases" style="margin-bottom:20px">
      ${talk.phrases.map((phrase) => `<button class="phrase" data-speak="${escapeHtml(phrase)}" type="button">${escapeHtml(phrase)}</button>`).join("")}
    </div>

    <section class="card speak-box">
      <div class="kicker">Speaking practice</div>
      <h3>Repeat your lines</h3>
      <div class="repeat-list">
        ${talk.lines
          .filter((l) => l.me)
          .map(
            (line, idx) => `
          <div class="repeat-row">
            <span class="repeat-text">${escapeHtml(line.en)}</span>
            <div class="row">
              ${speakButton(`data-speak="${escapeHtml(line.en)}"`, "Listen", "sm")}
              <button class="primary btn--sm" data-listen="${escapeHtml(line.en)}" type="button">${icons.mic()} Say line ${idx + 1}</button>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
      ${
        feedback
          ? `<div class="speech-result speech-result--${escapeHtml(feedback.status)}">${escapeHtml(feedback.message)}</div>`
          : `<div id="speech-result" class="speech-result muted">Ready when you are.</div>`
      }
    </section>
  `
  );
}

// Irregular Verbs
export function renderVerbs() {
  const q = store.ui.verbQuery.trim().toLowerCase();
  const rows = DATA.verbs.filter((row) => row.join(" ").toLowerCase().includes(q));

  return layout(
    "grammar",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Reference & Drill</div>
        <h2 class="page-title">Irregular verbs</h2>
        <p class="lead">${DATA.verbs.length} essential V1 / V2 / V3 verb forms. Click any row to hear all three forms.</p>
      </div>
      <button class="primary" data-go="/verb-quiz" type="button">${icons.quiz()} Start V2/V3 quiz</button>
    </header>

    ${grammarTopTabs("verbs")}

    <div class="toolbar">
      <div class="search-box">
        <span class="search-icon">${icons.search()}</span>
        <input id="verb-search" type="text" placeholder="Search go, went, gone..." value="${escapeHtml(store.ui.verbQuery)}" />
        ${store.ui.verbQuery ? `<button class="search-clear" data-clear-verb-search="1" type="button" aria-label="Clear search">${icons.close()}</button>` : ""}
      </div>
      <span class="muted">${rows.length} verb${rows.length === 1 ? "" : "s"}</span>
    </div>

    <div class="card table-card">
      <div class="table-scroll">
        <table class="verb-table">
          <thead>
            <tr><th>Base (V1)</th><th>Past (V2)</th><th>Past Participle (V3)</th><th style="width:60px"></th></tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (row) => `
              <tr class="verb-row" data-speak="${escapeHtml(row.join(", "))}">
                <td><b>${escapeHtml(row[0])}</b></td>
                <td>${escapeHtml(row[1])}</td>
                <td>${escapeHtml(row[2])}</td>
                <td>${speakButton(`data-speak="${escapeHtml(row.join(", "))}"`, `Pronounce ${escapeHtml(row[0])}`, "sm")}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `
  );
}

export function startVerbQuiz() {
  const questions = shuffle(DATA.verbs)
    .slice(0, 10)
    .map((row) => {
      const askV3 = Math.random() > 0.5;
      const answer = askV3 ? row[2] : row[1];
      const distractors = shuffle(DATA.verbs.filter((item) => item[0] !== row[0]))
        .slice(0, 3)
        .map((item) => (askV3 ? item[2] : item[1]));
      return {
        q: askV3 ? `What is the V3 (past participle) of "${row[0]}"?` : `What is the V2 (past simple) of "${row[0]}"?`,
        choices: shuffle([answer, ...distractors]),
        answerText: answer,
        picked: null,
        explain: `${row[0]} → ${row[1]} → ${row[2]}`,
        speakText: row.join(", "),
      };
    });
  store.ui.verbQuiz = { questions, index: 0, score: 0, finished: false };
}

export function renderVerbQuiz() {
  if (!store.ui.verbQuiz) startVerbQuiz();
  const quiz = store.ui.verbQuiz;

  if (quiz.index >= quiz.questions.length) {
    if (!quiz.finished) {
      quiz.finished = true;
      addXp(12);
    }
    return layout(
      "grammar",
      `
      <div class="done-card done-card--center">
        <div class="done-badge">${icons.check()}</div>
        <div class="kicker">Irregular verb drill</div>
        <h2 class="page-title">${quiz.score} / ${quiz.questions.length}</h2>
        <p class="lead">+12 XP earned. Keep drilling until V2 and V3 are automatic.</p>
        <div class="row" style="justify-content:center; margin-top:20px">
          <button class="primary" data-restart-verbs="1" type="button">${icons.refresh()} Try again</button>
          <button class="ghost" data-go="/verbs" type="button">Back to verb table</button>
        </div>
      </div>
    `
    );
  }

  const current = quiz.questions[quiz.index];
  const pct = Math.round((quiz.index / quiz.questions.length) * 100);

  return layout(
    "grammar",
    `
    <div class="quiz-wrap">
      <div class="flash-topbar">
        <button class="ghost" data-go="/verbs" type="button">${icons.arrowLeft()} Exit</button>
        <div class="row">
          <span class="pill">Q ${quiz.index + 1}/${quiz.questions.length}</span>
          <span class="pill pill--ok">Score ${quiz.score}</span>
        </div>
      </div>
      <div class="bar quiz-bar"><i class="bar--sea" style="width:${pct}%"></i></div>
      <div class="quiz">
        <div class="kicker">Irregular verbs</div>
        <h2 class="quiz-prompt-title">${escapeHtml(current.q)}</h2>
        <div class="choices">
          ${current.choices
            .map((choice, index) => {
              let cls = "choice";
              if (current.picked !== null) {
                if (choice === current.answerText) cls += " correct";
                else if (index === current.picked) cls += " wrong";
              }
              return `
              <button class="${cls}" data-verb-pick="${index}" type="button" ${current.picked !== null ? "disabled" : ""}>
                <span class="choice-key">${index + 1}</span>
                <span class="choice-text">${escapeHtml(choice)}</span>
              </button>`;
            })
            .join("")}
        </div>
        ${
          current.picked !== null
            ? `
          <div class="quiz-feedback ${current.choices[current.picked] === current.answerText ? "ok-feedback" : "bad-feedback"}">
            <div class="quiz-feedback-head">
              <strong>${escapeHtml(current.explain)}</strong>
              ${speakButton(`data-speak="${escapeHtml(current.speakText)}"`, "Listen", "sm")}
            </div>
          </div>
          <button class="primary quiz-next-btn" data-next-verb="1" type="button">
            ${quiz.index + 1 === quiz.questions.length ? "Finish" : "Next question"} ${icons.arrowRight()}
          </button>
        `
            : ""
        }
      </div>
    </div>
  `
  );
}
