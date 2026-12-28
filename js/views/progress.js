import {
  DATA,
  store,
  learnedCount,
  learningCount,
  lessonDoneCount,
  grammarTalkDoneCount,
  grammarTalkTotal,
  officeTalkDoneCount,
  getLearnerId,
  getSyncUrl,
  switchLearnerAccount,
  saveCloudNow,
  notify,
} from "../state.js";
import { layout } from "../layout.js";
import { escapeHtml } from "../utils.js";
import { icons } from "../icons.js";
import { openModal, closeModal } from "../ui.js";

export function renderProgress() {
  const totalWords = DATA.words.length;
  const mastered = learnedCount();
  const learning = learningCount();
  const untouched = Math.max(0, totalWords - mastered - learning);

  const pctMastered = totalWords ? Math.round((mastered / totalWords) * 100) : 0;
  const pctLearning = totalWords ? Math.round((learning / totalWords) * 100) : 0;

  return layout(
    "progress",
    `
    <header class="page-head">
      <div>
        <div class="kicker">Progress & Sync</div>
        <h2 class="page-title">Where you are now</h2>
        <p class="lead">Track your consistency, mastery breakdown, and sync your data across phone and desktop.</p>
      </div>
    </header>

    <div class="stat-grid">
      <article class="stat-card">
        <span class="stat-ico stat-ico--flame">${icons.flame()}</span>
        <strong>${store.progress.streak}</strong>
        <span class="muted">Day streak</span>
      </article>
      <article class="stat-card">
        <span class="stat-ico stat-ico--spark">${icons.spark()}</span>
        <strong>${store.progress.xp}</strong>
        <span class="muted">Total XP</span>
      </article>
      <article class="stat-card">
        <span class="stat-ico stat-ico--sea">${icons.book()}</span>
        <strong>${mastered}/${totalWords}</strong>
        <span class="muted">Words mastered</span>
      </article>
      <article class="stat-card">
        <span class="stat-ico stat-ico--gold">${icons.grammar()}</span>
        <strong>${lessonDoneCount()}/${DATA.lessons.length}</strong>
        <span class="muted">Grammar lessons</span>
      </article>
      <article class="stat-card">
        <span class="stat-ico stat-ico--sea">${icons.chat()}</span>
        <strong>${grammarTalkDoneCount()}/${grammarTalkTotal()}</strong>
        <span class="muted">Grammar talks</span>
      </article>
      <article class="stat-card">
        <span class="stat-ico stat-ico--clay">${icons.mic()}</span>
        <strong>${officeTalkDoneCount()}/${DATA.talks.length}</strong>
        <span class="muted">Office talks</span>
      </article>
    </div>

    <section class="card progress-panel" style="margin-top:20px">
      <h3>Vocabulary mastery breakdown</h3>
      <div class="stacked-bar">
        <i class="seg-mastered" style="width:${pctMastered}%"></i>
        <i class="seg-learning" style="width:${pctLearning}%"></i>
      </div>
      <div class="legend">
        <span><b class="dot dot--mastered"></b> Mastered: ${mastered}</span>
        <span><b class="dot dot--learning"></b> Learning: ${learning}</span>
        <span><b class="dot dot--new"></b> New: ${untouched}</span>
      </div>
    </section>

    <section class="card progress-panel" style="margin-top:20px">
      <div class="panel-head">
        <div>
          <h3>MongoDB database sync</h3>
          <p class="muted">Every uploaded Excel/PDF, added word, and quiz score is saved automatically in MongoDB under your workspace ID.</p>
        </div>
        <span class="pill ${store.cloud.ready ? "pill--ok" : ""}">
          ${store.cloud.ready ? `MongoDB connected · ${store.importedWords.length} words` : "Local fallback"}
        </span>
      </div>
      <div class="sync-box">
        <code>Workspace: ${escapeHtml(getLearnerId())}</code>
        <div class="row">
          <button class="primary" data-sync-now="1" type="button">${icons.refresh()} Sync now</button>
          <button class="ghost" data-copy-sync-url="1" type="button">${icons.copy()} Copy sync link</button>
          <button class="ghost" data-open-sync="1" type="button">Switch ID</button>
        </div>
      </div>
      ${
        store.uploads.length
          ? `
        <div class="upload-history">
          <div class="kicker" style="margin-top:16px">Recent uploads saved in MongoDB</div>
          <ul class="upload-list">
            ${store.uploads
              .slice(0, 8)
              .map(
                (u) => `
              <li>
                <span class="tag ${u.kind === "pdf" ? "tag--clay" : "tag--sea"}">${u.kind.toUpperCase()}</span>
                <b>${escapeHtml(u.filename)}</b>
                <span class="muted">+${u.added} words → ${escapeHtml(u.folderTitle || "Imported")}</span>
                <span class="muted upload-date">${new Date(u.createdAt).toLocaleDateString()}</span>
              </li>`
              )
              .join("")}
          </ul>
        </div>
      `
          : ""
      }
    </section>

    <section class="card progress-panel" style="margin-top:20px">
      <h3>Data & backup</h3>
      <p class="muted">Export your vocabulary and progress as JSON, or reset your XP and review history.</p>
      <div class="row" style="margin-top:12px">
        <button class="ghost" data-export-backup="1" type="button">${icons.download()} Export JSON backup</button>
        <button class="ghost ghost--danger" data-reset-progress="1" type="button">${icons.trash()} Reset learning progress</button>
      </div>
    </section>
  `
  );
}

export function openSyncModal() {
  const syncUrl = getSyncUrl();
  const id = getLearnerId();
  openModal({
    title: "MongoDB Cloud Sync",
    subtitle: store.cloud.ready
      ? `Connected to MongoDB · ${store.importedWords.length} words saved${store.cloud.lastSavedAt ? ` (${store.cloud.lastSavedAt})` : ""}`
      : store.cloud.error || "Currently running in local offline fallback mode.",
    bodyHtml: `
      <div class="modal-form">
        <div class="row">
          <button class="primary" type="button" data-modal-sync-now="1">${icons.refresh()} Save & Sync to MongoDB now</button>
        </div>

        <div class="field">
          <span>Your Sync Link (open on phone or another browser)</span>
          <div class="copy-row">
            <input type="text" readonly value="${escapeHtml(syncUrl)}" id="sync-url-input" />
            <button class="ghost" type="button" data-copy-sync-url="1">${icons.copy()} Copy</button>
          </div>
        </div>

        <form id="switch-learner-form" class="field" style="margin-top:4px">
          <span>Workspace / Learner ID (default: vanduc-main)</span>
          <div class="copy-row">
            <input name="learnerId" type="text" value="${escapeHtml(id)}" placeholder="vanduc-main" />
            <button class="ghost" type="submit">Load ID</button>
          </div>
        </form>
      </div>
    `,
    onMount(dialog) {
      dialog.querySelector("[data-modal-sync-now]")?.addEventListener("click", async () => {
        try {
          const res = await saveCloudNow();
          notify(`Synced ${res.wordsCount} words to MongoDB!`, "ok");
          closeModal();
        } catch (err) {
          notify(err.message || "Could not connect to MongoDB.", "bad");
        }
      });

      dialog.querySelector("[data-copy-sync-url]")?.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(syncUrl);
          notify("Sync link copied to clipboard!", "ok");
        } catch {
          dialog.querySelector("#sync-url-input")?.select();
          notify("Select and copy the link above.", "info");
        }
      });

      dialog.querySelector("#switch-learner-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const val = new FormData(e.currentTarget).get("learnerId");
        try {
          closeModal();
          await switchLearnerAccount(val);
        } catch (err) {
          notify(err.message || "Invalid Sync ID.", "bad");
        }
      });
    },
  });
}
