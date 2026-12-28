import { escapeHtml } from "./utils.js";
import { icons } from "./icons.js";

let toastTimer = 0;

export function showToast(message, type = "info") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.innerHTML = `
    <span class="toast-icon">${type === "ok" ? icons.check() : type === "bad" ? icons.close() : icons.spark()}</span>
    <span class="toast-msg">${escapeHtml(message)}</span>
  `;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-visible"));

  clearTimeout(toastTimer);
  setTimeout(() => {
    el.classList.remove("is-visible");
    setTimeout(() => el.remove(), 240);
  }, 3200);
}

let activeModalCleanup = null;

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (root) root.innerHTML = "";
  if (activeModalCleanup) {
    activeModalCleanup();
    activeModalCleanup = null;
  }
}

export function openModal({ title, subtitle = "", bodyHtml, onMount }) {
  closeModal();
  const root = document.getElementById("modal-root");
  if (!root) return;

  root.innerHTML = `
    <div class="modal-backdrop" data-modal-backdrop="1">
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <header class="modal-head">
          <div>
            <h3>${escapeHtml(title)}</h3>
            ${subtitle ? `<p class="muted">${escapeHtml(subtitle)}</p>` : ""}
          </div>
          <button class="icon-btn icon-btn--ghost" type="button" data-modal-close="1" aria-label="Close">
            ${icons.close()}
          </button>
        </header>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    </div>
  `;

  const onKey = (e) => {
    if (e.key === "Escape") closeModal();
  };
  document.addEventListener("keydown", onKey);
  activeModalCleanup = () => document.removeEventListener("keydown", onKey);

  root.querySelector("[data-modal-backdrop]")?.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-modal-backdrop")) closeModal();
  });
  root.querySelectorAll("[data-modal-close]").forEach((btn) =>
    btn.addEventListener("click", closeModal)
  );

  onMount?.(root.querySelector(".modal-dialog"));
}

export function confirmDialog({ title, message, confirmLabel = "Confirm", danger = false }) {
  return new Promise((resolve) => {
    openModal({
      title,
      bodyHtml: `
        <p class="modal-message">${escapeHtml(message)}</p>
        <div class="modal-actions">
          <button class="ghost" type="button" data-confirm-cancel="1">Cancel</button>
          <button class="${danger ? "danger" : "primary"}" type="button" data-confirm-ok="1">${escapeHtml(confirmLabel)}</button>
        </div>
      `,
      onMount(dialog) {
        dialog.querySelector("[data-confirm-cancel]")?.addEventListener("click", () => {
          closeModal();
          resolve(false);
        });
        dialog.querySelector("[data-confirm-ok]")?.addEventListener("click", () => {
          closeModal();
          resolve(true);
        });
      },
    });
  });
}
