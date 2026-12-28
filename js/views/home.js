import {
  DATA,
  store,
  dueWords,
  learnedCount,
  lessonDoneCount,
  grammarTalkDoneCount,
  grammarTalkTotal,
} from "../state.js";
import { layout, goalBar } from "../layout.js";
import { escapeHtml, greetingForNow } from "../utils.js";
import { icons } from "../icons.js";

export function renderHome() {
  const due = dueWords().length;
  const totalWords = DATA.words.length;
  const mastered = learnedCount();
  const nextLesson =
    DATA.lessons.find((lesson) => !store.progress.lessons[lesson.id]?.done) || DATA.lessons[0];
  const daily = store.progress.daily;
  const goalsDone =
    (daily.vocab >= 10 ? 1 : 0) + (daily.grammar >= 1 ? 1 : 0) + (daily.talk >= 1 ? 1 : 0);

  return layout(
    "home",
    `
    <section class="hero">
      <div class="hero-copy">
        <div class="kicker">${greetingForNow()} · A little practice every day</div>
        <h2 class="hero-title">${
          due > 0
            ? `You have <span class="accent">${due}</span> word${due === 1 ? "" : "s"} ready to review`
            : totalWords > 0
            ? "All caught up for today"
            : "Build your personal English deck"
        }</h2>
        <p class="lead">${
          totalWords > 0
            ? "Stay consistent with short flashcard sessions, active quizzes, and real grammar conversations."
            : "Add your own vocabulary or upload an Excel/PDF file — everything saves straight to MongoDB."
        }</p>
        <div class="row hero-actions">
          ${
            totalWords > 0
              ? `
            <button class="primary" data-go="/quiz" type="button">${icons.quiz()} Start a quiz</button>
            <button class="ghost" data-go="/flash/due" type="button">${icons.layers()} Review ${due} due</button>
          `
              : `
            <button class="primary" data-go="/vocab" type="button">${icons.plus()} Add or import words</button>
          `
          }
          <button class="ghost" data-go="/lesson/${escapeHtml(nextLesson.id)}" type="button">${icons.grammar()} Continue grammar</button>
        </div>
      </div>

      <div class="hero-panel">
        <div class="panel-head">
          <span class="kicker">Today's goals</span>
          <span class="pill ${goalsDone === 3 ? "pill--ok" : ""}">${goalsDone}/3 done</span>
        </div>
        <div class="goals">
          ${goalBar("Vocabulary reviews", daily.vocab, 10, "clay")}
          ${goalBar("Grammar lesson", daily.grammar, 1, "sea")}
          ${goalBar("Communication talk", daily.talk, 1, "gold")}
        </div>
      </div>
    </section>

    <div class="section-head">
      <h3>Your learning paths</h3>
    </div>

    <div class="path-grid">
      <button class="path-card" data-go="/vocab" type="button">
        <div class="path-card-top">
          <span class="tag tag--clay">${icons.book()} Vocabulary</span>
          <span class="path-arrow">${icons.arrowRight()}</span>
        </div>
        <h3>${mastered} / ${totalWords} mastered</h3>
        <p>${
          DATA.topics.length
            ? `${DATA.topics.length} folder${DATA.topics.length === 1 ? "" : "s"} · Flashcards, IPA audio & SRS review.`
            : "Import Excel/PDF or add words manually with auto-IPA."
        }</p>
      </button>

      <button class="path-card" data-go="/quiz" type="button">
        <div class="path-card-top">
          <span class="tag tag--sea">${icons.quiz()} Quiz Arena</span>
          <span class="path-arrow">${icons.arrowRight()}</span>
        </div>
        <h3>5 interactive practice modes</h3>
        <p>Meaning, Word Recall, Listening, Spelling, and Mixed review rounds.</p>
      </button>

      <button class="path-card" data-go="/lesson/${escapeHtml(nextLesson.id)}" type="button">
        <div class="path-card-top">
          <span class="tag tag--gold">${icons.grammar()} Grammar · ${lessonDoneCount()}/${DATA.lessons.length}</span>
          <span class="path-arrow">${icons.arrowRight()}</span>
        </div>
        <h3>Next: ${escapeHtml(nextLesson.title)}</h3>
        <p>${escapeHtml(nextLesson.vi)} — ${escapeHtml(nextLesson.summary)}</p>
      </button>

      <button class="path-card" data-go="/grammar-talk" type="button">
        <div class="path-card-top">
          <span class="tag tag--sea">${icons.chat()} Communication</span>
          <span class="path-arrow">${icons.arrowRight()}</span>
        </div>
        <h3>${grammarTalkDoneCount()} / ${grammarTalkTotal()} dialogues</h3>
        <p>Listen, speak with mic feedback, and pick natural replies for each grammar rule.</p>
      </button>
    </div>
  `
  );
}
