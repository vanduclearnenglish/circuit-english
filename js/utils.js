export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeTerm(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function slugTopic(value) {
  return (
    String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "imported"
  );
}

export function hasVietnameseText(value) {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(
    String(value || "")
  );
}

export function vietnameseMeaning(word) {
  if (!word) return "";
  return String(word.vi || word.meaning || "").trim();
}

export function wordKey(word) {
  return String(typeof word === "string" ? word : word?.en || "")
    .trim()
    .toLowerCase();
}

export function greetingForNow() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function masteryLevel(item) {
  const m = item?.mastery || 0;
  if (m >= 3) return "mastered";
  if (m >= 1 || (item?.seen || 0) > 0) return "learning";
  return "new";
}

export function nextIntervalLabel(mastery, remembered) {
  if (!remembered) return "Review today";
  const next = Math.min(5, (mastery || 0) + 1);
  const days = [0, 1, 2, 4, 7, 14][next];
  if (days <= 0) return "Review today";
  if (days === 1) return "1 day";
  return `${days} days`;
}
