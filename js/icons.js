const svg = (paths, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const icons = {
  home: () => svg(`<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/>`),
  book: () => svg(`<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>`),
  quiz: () => svg(`<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>`),
  grammar: () => svg(`<path d="M4 6h16"/><path d="M4 12h10"/><path d="M4 18h14"/><path d="m17 10 3 3-3 3"/>`),
  progress: () => svg(`<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>`),
  flame: () => svg(`<path d="M12 2c.5 4-3 6-3 10a5 5 0 0 0 10 0c0-3.5-2-5.5-3-7 0 2-1.5 3-2.5 3 .5-2-.5-4.5-1.5-6z"/>`),
  spark: () => svg(`<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>`),
  sun: () => svg(`<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>`),
  moon: () => svg(`<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>`),
  cloud: () => svg(`<path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 18.2 8.5 4 4 0 0 1 17.5 19z"/>`),
  cloudOff: () => svg(`<path d="M2 2l20 20"/><path d="M17.5 19H7a4.5 4.5 0 0 1-.4-8.98A6 6 0 0 1 12 4.5"/><path d="M18.2 8.5A4 4 0 0 1 21 15.5"/>`),
  speaker: () =>
    `<svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2v5.6h3.4L12 19V5L7.4 9.2H4z"/><path class="wave wave-1" d="M15.1 9.1a3.8 3.8 0 0 1 0 5.8"/><path class="wave wave-2" d="M17.7 6.8a6.6 6.6 0 0 1 0 10.4"/></svg>`,
  eye: () => svg(`<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>`),
  eyeOff: () => svg(`<path d="M17.94 17.94A10.1 10.1 0 0 1 12 18c-6.5 0-10-6-10-6a18.5 18.5 0 0 1 5.06-4.94"/><path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 6 10 6a18.5 18.5 0 0 1-2.16 2.86"/><path d="m1 1 22 22"/>`),
  arrowRight: () => svg(`<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>`),
  arrowLeft: () => svg(`<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>`),
  trash: () => svg(`<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M7 7l1 13h8l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/>`),
  plus: () => svg(`<path d="M12 5v14"/><path d="M5 12h14"/>`),
  edit: () => svg(`<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>`),
  search: () => svg(`<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>`),
  upload: () => svg(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>`),
  download: () => svg(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>`),
  file: () => svg(`<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>`),
  folder: () => svg(`<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>`),
  mic: () => svg(`<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/><path d="M8 22h8"/>`),
  copy: () => svg(`<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`),
  check: () => svg(`<path d="m5 12 5 5L20 7"/>`),
  close: () => svg(`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`),
  refresh: () => svg(`<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>`),
  chat: () => svg(`<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>`),
  archive: () => svg(`<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>`),
  keyboard: () => svg(`<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>`),
  headphones: () => svg(`<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>`),
  layers: () => svg(`<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>`),
};

export function speakButton(attrs, label = "Play pronunciation", size = "") {
  const cls = size === "sm" ? "icon-btn speak-btn speak-btn--sm" : "icon-btn speak-btn";
  return `<button class="${cls}" ${attrs} type="button" aria-label="${label}" title="${label}">${icons.speaker()}</button>`;
}
