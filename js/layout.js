import { store, getTheme } from "./state.js";
import { icons } from "./icons.js";

const NAV_ITEMS = [
  { id: "home", label: "Today", short: "Today", icon: "home" },
  { id: "vocab", label: "Vocabulary", short: "Vocab", icon: "book" },
  { id: "quiz", label: "Quiz", short: "Quiz", icon: "quiz" },
  { id: "grammar", label: "Grammar", short: "Grammar", icon: "grammar" },
  { id: "progress", label: "Progress", short: "Progress", icon: "progress" },
];

function syncLabel(status) {
  if (status === "synced") return "MongoDB synced";
  if (status === "syncing") return "Saving to DB...";
  if (status === "loading") return "Connecting DB...";
  if (status === "offline") return "Local fallback";
  return "DB sync error";
}

export function layout(current, content) {
  const isDark = getTheme() === "dark";
  const syncStatus = store.cloud.status;

  return `
    <div class="shell">
      <aside class="sidebar">
        <button class="brand brand-btn" data-go="/home" type="button">
          <div class="brand-mark">VD</div>
          <div>
            <h1>Learn English</h1>
            <p>with Vanduc</p>
          </div>
        </button>

        <nav class="nav" aria-label="Main navigation">
          ${NAV_ITEMS.map(
            (item) => `
            <button class="nav-item ${current === item.id ? "active" : ""}" data-go="/${item.id}" type="button">
              <span class="nav-icon">${icons[item.icon]()}</span>
              <span>${item.label}</span>
            </button>`
          ).join("")}
        </nav>

        <div class="side-footer">
          <div class="side-stats">
            <div class="side-stat">
              <span class="stat-ico stat-ico--flame">${icons.flame()}</span>
              <div>
                <strong>${store.progress.streak}</strong>
                <span class="muted">Day streak</span>
              </div>
            </div>
            <div class="side-divider"></div>
            <div class="side-stat">
              <span class="stat-ico stat-ico--spark">${icons.spark()}</span>
              <div>
                <strong>${store.progress.xp}</strong>
                <span class="muted">Total XP</span>
              </div>
            </div>
          </div>

          <div class="side-tools">
            <button class="sync-pill" data-open-sync="1" data-sync-badge="1" data-sync-state="${syncStatus}" type="button" title="Cloud sync & cross-device link">
              <span class="sync-dot"></span>
              <span data-sync-label="1">${syncLabel(syncStatus)}</span>
            </button>
            <button class="icon-btn icon-btn--ghost" data-toggle-theme="1" type="button" aria-label="Toggle theme" title="Switch to ${isDark ? "light" : "dark"} mode">
              ${isDark ? icons.sun() : icons.moon()}
            </button>
          </div>
        </div>
      </aside>

      <main class="main">
        <header class="topbar">
          <button class="brand brand-btn" data-go="/home" type="button">
            <div class="brand-mark">VD</div>
            <div>
              <h1>Learn English</h1>
              <p>${store.progress.streak}d streak · ${store.progress.xp} XP</p>
            </div>
          </button>
          <div class="row">
            <button class="sync-pill sync-pill--compact" data-open-sync="1" data-sync-badge="1" data-sync-state="${syncStatus}" type="button" aria-label="Cloud sync">
              <span class="sync-dot"></span>
              <span data-sync-label="1">${syncLabel(syncStatus)}</span>
            </button>
            <button class="icon-btn icon-btn--ghost" data-toggle-theme="1" type="button" aria-label="Toggle theme">
              ${isDark ? icons.sun() : icons.moon()}
            </button>
          </div>
        </header>
        <div class="page-container">
          ${content}
        </div>
      </main>

      <nav class="bottom-nav" aria-label="Mobile navigation">
        ${NAV_ITEMS.map(
          (item) => `
          <button class="bottom-nav-item ${current === item.id ? "active" : ""}" data-go="/${item.id}" type="button">
            <span class="nav-icon">${icons[item.icon]()}</span>
            <span>${item.short}</span>
          </button>`
        ).join("")}
      </nav>
    </div>
  `;
}

export function goalBar(label, value, max, tone = "sea") {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  const done = value >= max;
  return `
    <div class="goal ${done ? "goal--done" : ""}">
      <div class="goal-head">
        <b>${label}</b>
        <span class="goal-val">${done ? `${icons.check()} ` : ""}${value}/${max}</span>
      </div>
      <div class="bar"><i class="bar--${tone}" style="width:${pct}%"></i></div>
    </div>
  `;
}

export function pronunciationBlock(word, { compact = false } = {}) {
  const ipa = word._ipaOverride ?? "";
  const item = word._pronItem ?? null;
  if (ipa) {
    const source = item?.source?.startsWith("oxford")
      ? "Oxford"
      : "IPA";
    return `<div class="ipa-row ${compact ? "ipa-row--compact" : ""}">
      <span class="ipa">${ipa}</span>
      ${compact ? "" : `<span class="ipa-badge">${source}</span>`}
    </div>`;
  }
  if (store.pronunciation.loading) {
    return `<div class="ipa-row"><span class="ipa ipa--muted">Loading IPA…</span></div>`;
  }
  return "";
}
