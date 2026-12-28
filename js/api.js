export async function fetchCloudState(learnerId) {
  const res = await fetch(`/api/state?_t=${Date.now()}`, {
    headers: { "X-Learner-Id": learnerId },
    cache: "no-store",
  });
  if (!res.ok) {
    let msg = `Cloud state fetch failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) msg = body.message;
    } catch {}
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function saveCloudState(learnerId, payload, { keepalive = false } = {}) {
  const res = await fetch("/api/state", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Learner-Id": learnerId,
    },
    body: JSON.stringify(payload),
    keepalive,
  });
  if (!res.ok) {
    let msg = `Cloud save failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) msg = body.message;
    } catch {}
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function recordUploadToDb(learnerId, meta) {
  const res = await fetch("/api/uploads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Learner-Id": learnerId,
    },
    body: JSON.stringify(meta),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchDbStatus(learnerId) {
  const res = await fetch("/api/db/status", {
    headers: { "X-Learner-Id": learnerId },
  });
  return res.json();
}

export async function lookupPronunciations(words) {
  const unique = [...new Set(words.map((w) => String(w || "").trim()).filter(Boolean))];
  if (!unique.length) return { oxfordReady: false, items: {} };

  let endpoint = "/api/dict/pronunciations";
  let oxfordReady = false;
  try {
    const statusRes = await fetch("/api/oxford/status");
    if (statusRes.ok) {
      const status = await statusRes.json();
      if (status.ready) {
        endpoint = "/api/oxford/pronunciations";
        oxfordReady = true;
      }
    }
  } catch {
    oxfordReady = false;
  }

  const items = {};
  for (let i = 0; i < unique.length; i += 40) {
    const batch = unique.slice(i, i + 40);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ words: batch }),
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || "Pronunciation lookup failed");
    Object.entries(payload.items || {}).forEach(([k, v]) => {
      items[String(k).toLowerCase()] = v;
    });
  }
  return { oxfordReady, items };
}

export async function lookupMeanings(words) {
  const items = {};
  for (let i = 0; i < words.length; i += 40) {
    const batch = words.slice(i, i + 40);
    const res = await fetch("/api/vocab/meanings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ words: batch }),
    });
    if (!res.ok) break;
    const payload = await res.json();
    Object.assign(items, payload.items || {});
  }
  return items;
}

export async function downloadExcelTemplate() {
  const res = await fetch("/api/vocab/template");
  if (!res.ok) throw new Error("Could not download template.");
  const blob = await res.blob();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "vocabulary-template.xlsx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

export async function uploadSpreadsheet(file) {
  const res = await fetch("/api/vocab/import", {
    method: "POST",
    headers: { "X-Filename": encodeURIComponent(file.name) },
    body: await file.arrayBuffer(),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.message || "Spreadsheet import failed.");
  return payload;
}

export async function extractPdfText(file) {
  const pdfjs = await import("/vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    let line = "";
    content.items.forEach((item) => {
      line += item.str || "";
      line += item.hasEOL ? "\n" : " ";
    });
    pages.push(line.trim());
  }
  return pages.join("\n").trim();
}

export async function runPdfOcr(file) {
  const res = await fetch("/api/vocab/pdf-ocr", {
    method: "POST",
    headers: { "Content-Type": "application/pdf" },
    body: await file.arrayBuffer(),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.message || "Could not OCR this scanned PDF.");
  return String(payload.text || "").trim();
}

export async function scanPdfVocabulary(text, knownWords) {
  const res = await fetch("/api/vocab/pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, known: knownWords }),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.message || "Could not scan vocabulary from PDF.");
  return payload;
}
