import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";

const root = path.dirname(fileURLToPath(import.meta.url));
loadEnvFile();
const port = Number(process.env.PORT) || 5173;
const oxfordBase = "https://www.oxfordlearnersdictionaries.com/api/v1";
const dictBase = "https://api.dictionaryapi.dev/api/v2/entries/en";
const openDictBase = "https://api.opendictionary.dev/api/v2/entries/en";
const cachePath = path.join(root, "oxford-cache.json");
const dictCachePath = path.join(root, "dict-cache.json");
const translateCachePath = path.join(root, "translate-cache.json");
const cmuPath = path.join(root, "cmudict.dict");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const memoryCache = loadCache(cachePath);
const dictCache = loadCache(dictCachePath);
const translateCache = loadCache(translateCachePath);
for (const key of Object.keys(dictCache)) {
  const item = dictCache[key];
  if (!item?.found || !item.ipa) delete dictCache[key];
}
const cmuDict = loadCmuDict();
const commonWordRanks = loadCommonWordRanks();
let dictionaryCodes = null;

function loadEnvFile() {
  try {
    const text = fs.readFileSync(path.join(root, ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match || process.env[match[1]]) continue;
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // Render provides environment variables directly.
  }
}

const DEFAULT_LEARNER_ID = "vanduc-main";
let mongoClient = null;
let mongoConnectPromise = null;

async function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (mongoClient) {
    return mongoClient.db(process.env.MONGODB_DB || "circuit_english");
  }
  if (!mongoConnectPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 12000,
      maxPoolSize: 10,
    });
    mongoConnectPromise = client
      .connect()
      .then(() => {
        mongoClient = client;
        client.on("close", () => {
          if (mongoClient === client) {
            mongoClient = null;
            mongoConnectPromise = null;
          }
        });
        return client;
      })
      .catch(async (error) => {
        mongoConnectPromise = null;
        await client.close().catch(() => {});
        throw error;
      });
  }
  const client = await mongoConnectPromise;
  return client.db(process.env.MONGODB_DB || "circuit_english");
}

async function learnersCollection() {
  const db = await getMongoDb();
  return db ? db.collection("learners") : null;
}

async function uploadsCollection() {
  const db = await getMongoDb();
  return db ? db.collection("uploads") : null;
}

function learnerIdFrom(req, url) {
  const raw = String(
    req.headers["x-learner-id"] || url?.searchParams?.get("learner") || DEFAULT_LEARNER_ID
  ).trim();
  return /^[a-zA-Z0-9_-]{3,80}$/.test(raw) ? raw : DEFAULT_LEARNER_ID;
}

async function ensureDefaultLearnerSeeded(collection, learnerId) {
  let saved = await collection.findOne({ learnerId }, { projection: { _id: 0 } });
  if (saved || learnerId !== DEFAULT_LEARNER_ID) return saved;

  // One-time non-destructive migration: copy richest existing learner doc into vanduc-main
  const candidates = await collection
    .find({}, { projection: { _id: 0 } })
    .toArray();
  const richest = candidates
    .filter((doc) => Array.isArray(doc.words) && doc.words.length > 0)
    .sort((a, b) => (b.words?.length || 0) - (a.words?.length || 0))[0];

  if (!richest) return null;

  const seeded = {
    learnerId: DEFAULT_LEARNER_ID,
    progress: richest.progress || {},
    words: richest.words || [],
    oldWordIds: richest.oldWordIds || [],
    hiddenTopics: richest.hiddenTopics || [],
    migratedFrom: richest.learnerId,
    updatedAt: new Date().toISOString(),
  };
  await collection.updateOne(
    { learnerId: DEFAULT_LEARNER_ID },
    { $setOnInsert: seeded },
    { upsert: true }
  );
  saved = await collection.findOne({ learnerId: DEFAULT_LEARNER_ID }, { projection: { _id: 0 } });
  return saved;
}

async function handleDbStatus(req, res, url) {
  const learnerId = learnerIdFrom(req, url);
  const db = await getMongoDb();
  if (!db) {
    sendJson(res, 503, { connected: false, message: "MONGODB_URI is not configured." });
    return;
  }
  await db.command({ ping: 1 });
  const learners = db.collection("learners");
  const uploads = db.collection("uploads");
  const doc = await ensureDefaultLearnerSeeded(learners, learnerId);
  const uploadsCount = await uploads.countDocuments({ learnerId });
  sendJson(res, 200, {
    connected: true,
    db: db.databaseName,
    learnerId,
    wordsCount: Array.isArray(doc?.words) ? doc.words.length : 0,
    uploadsCount,
    updatedAt: doc?.updatedAt || null,
  });
}

async function handleUploads(req, res, url) {
  const learnerId = learnerIdFrom(req, url);
  const uploads = await uploadsCollection();
  if (!uploads) {
    sendJson(res, 503, { ready: false, message: "MongoDB is not connected." });
    return;
  }
  if (req.method === "GET") {
    const items = await uploads
      .find({ learnerId }, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();
    sendJson(res, 200, { items });
    return;
  }
  if (req.method === "POST") {
    const payload = JSON.parse((await readBody(req)) || "{}");
    const record = {
      id: `upl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      learnerId,
      filename: String(payload.filename || "upload").slice(0, 200),
      kind: payload.kind === "pdf" ? "pdf" : "excel",
      folderTitle: String(payload.folderTitle || "").slice(0, 120),
      added: Number(payload.added || 0),
      skipped: Number(payload.skipped || 0),
      duplicates: Number(payload.duplicates || 0),
      totalWords: Number(payload.totalWords || 0),
      createdAt: new Date().toISOString(),
    };
    await uploads.insertOne(record);
    const { _id, ...clean } = record;
    sendJson(res, 201, { saved: true, upload: clean });
    return;
  }
  sendJson(res, 405, { message: "Use GET or POST for upload history." });
}

function normalizeWordKey(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function wordRichnessScore(word, progressWords) {
  let score = 0;
  if (word?.ipa) score += 2;
  if (word?.vi) score += 2;
  if (word?.meaning) score += 1;
  if (word?.example) score += 1;
  const prog = progressWords?.[word?.id];
  if (prog) score += (prog.mastery || 0) * 3 + Math.min(prog.seen || 0, 5);
  return score;
}

function deduplicateWords(words, progressWords = {}) {
  const seen = new Map();
  const order = [];
  let removed = 0;
  for (const raw of Array.isArray(words) ? words : []) {
    if (!raw || typeof raw !== "object") continue;
    const key = normalizeWordKey(raw.en);
    if (!key) continue;
    const cleaned = { ...raw, en: String(raw.en || "").trim().replace(/\s+/g, " ") };
    if (!seen.has(key)) {
      seen.set(key, cleaned);
      order.push(key);
    } else {
      removed += 1;
      const existing = seen.get(key);
      if (wordRichnessScore(cleaned, progressWords) > wordRichnessScore(existing, progressWords)) {
        seen.set(key, cleaned);
      }
    }
  }
  return { words: order.map((k) => seen.get(k)), removed };
}

async function handleState(req, res, url) {
  const learnerId = learnerIdFrom(req, url);
  const collection = await learnersCollection();
  if (!collection) {
    sendJson(res, 503, { ready: false, message: "MongoDB is not connected." });
    return;
  }
  if (req.method === "GET") {
    const saved = await ensureDefaultLearnerSeeded(collection, learnerId);
    if (saved && Array.isArray(saved.words)) {
      const { words: cleanWords, removed } = deduplicateWords(saved.words, saved.progress?.words);
      if (removed > 0) {
        saved.words = cleanWords;
        saved.updatedAt = new Date().toISOString();
        await collection.updateOne(
          { learnerId },
          { $set: { words: cleanWords, updatedAt: saved.updatedAt } }
        );
      }
    }
    const uploads = await uploadsCollection();
    const recentUploads = uploads
      ? await uploads
          .find({ learnerId }, { projection: { _id: 0 } })
          .sort({ createdAt: -1 })
          .limit(20)
          .toArray()
      : [];
    sendJson(
      res,
      200,
      saved
        ? { found: true, ...saved, uploads: recentUploads }
        : { found: false, learnerId, uploads: recentUploads }
    );
    return;
  }
  if (req.method === "PUT") {
    const raw = await readBodyBuffer(req, 15_000_000).then((b) => b.toString("utf8"));
    const payload = JSON.parse(raw || "{}");
    const progress = payload.progress && typeof payload.progress === "object" ? payload.progress : {};
    const { words: cleanWords, removed } = deduplicateWords(
      Array.isArray(payload.words) ? payload.words : [],
      progress.words
    );
    const validIds = new Set(cleanWords.map((w) => w.id));
    const oldWordIds = Array.isArray(payload.oldWordIds)
      ? [...new Set(payload.oldWordIds.filter((id) => validIds.has(id)))]
      : [];
    const doc = {
      learnerId,
      progress,
      words: cleanWords,
      oldWordIds,
      hiddenTopics: Array.isArray(payload.hiddenTopics) ? [...new Set(payload.hiddenTopics.filter(Boolean))] : [],
      updatedAt: new Date().toISOString(),
    };
    await collection.updateOne({ learnerId }, { $set: doc }, { upsert: true });
    sendJson(res, 200, {
      saved: true,
      learnerId,
      wordsCount: doc.words.length,
      duplicatesRemoved: removed,
      updatedAt: doc.updatedAt,
    });
    return;
  }
  sendJson(res, 405, { message: "Use GET or PUT to read or save learning data." });
}

function loadCache(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return {};
  }
}

function loadCommonWordRanks() {
  const ranks = new Map();
  try {
    fs.readFileSync(path.join(root, "common-words.txt"), "utf8").split(/\r?\n/).forEach((word, index) => {
      const key = word.trim().toLowerCase();
      if (key && !ranks.has(key)) ranks.set(key, index + 1);
    });
  } catch {
    return ranks;
  }
  return ranks;
}

function wordStems(word) {
  const stems = [word];
  if (word.endsWith("ies") && word.length > 4) stems.push(`${word.slice(0, -3)}y`);
  if (word.endsWith("es") && word.length > 4) stems.push(word.slice(0, -2));
  if (word.endsWith("s") && word.length > 3) stems.push(word.slice(0, -1));
  if (word.endsWith("ing") && word.length > 5) stems.push(word.slice(0, -3), `${word.slice(0, -3)}e`);
  if (word.endsWith("ed") && word.length > 4) stems.push(word.slice(0, -2), word.slice(0, -1));
  if (word.endsWith("ly") && word.length > 4) stems.push(word.slice(0, -2));
  return stems;
}

function commonRank(word) {
  return Math.min(...wordStems(word).map((stem) => commonWordRanks.get(stem) || 99999));
}

function isCommonWord(word) {
  return commonRank(word) <= 3000;
}

function loadCmuDict() {
  const map = new Map();
  try {
    const lines = fs.readFileSync(cmuPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      if (!line || line.startsWith(";;;")) continue;
      const parts = line.trim().split(/\s+/);
      const raw = parts.shift() || "";
      const word = raw.replace(/\(\d+\)$/, "").toLowerCase();
      if (word && parts.length && !map.has(word)) map.set(word, parts);
    }
  } catch {
    return map;
  }
  return map;
}

function saveCache() {
  try {
    fs.writeFileSync(cachePath, JSON.stringify(memoryCache, null, 2));
  } catch {
    // Vercel cannot persist cache files between requests.
  }
}

function saveDictCache() {
  try {
    fs.writeFileSync(dictCachePath, JSON.stringify(dictCache, null, 2));
  } catch {
    // Vercel cannot persist cache files between requests.
  }
}

function saveTranslateCache() {
  try {
    fs.writeFileSync(translateCachePath, JSON.stringify(translateCache, null, 2));
  } catch {
    // Vercel cannot persist cache files between requests.
  }
}

function readAccessKey() {
  const fromEnv = (process.env.OXFORD_API_KEY || "").trim();
  if (fromEnv) return fromEnv;
  try {
    return fs.readFileSync(path.join(root, "oxford-key.txt"), "utf8").trim();
  } catch {
    return "";
  }
}

function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return readBodyBuffer(req).then((buffer) => buffer.toString("utf8"));
}

function readBodyBuffer(req, limit = 3_000_000) {
  if (req.body !== undefined && req.body !== null) {
    let buf;
    if (Buffer.isBuffer(req.body)) buf = req.body;
    else if (typeof req.body === "string") buf = Buffer.from(req.body, "utf8");
    else if (req.body instanceof Uint8Array) buf = Buffer.from(req.body);
    else buf = Buffer.from(JSON.stringify(req.body), "utf8");
    if (buf.length > limit) {
      return Promise.reject(Object.assign(new Error("File is too large."), { status: 413 }));
    }
    return Promise.resolve(buf);
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error("File is too large."), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function cleanQuery(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9' /_-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeXml(value) {
  return String(value || "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&amp;/g, "&");
}

function unzipEntries(buffer) {
  const entries = new Map();
  let offset = buffer.length - 22;
  while (offset >= 0 && buffer.readUInt32LE(offset) !== 0x06054b50) offset -= 1;
  if (offset < 0) throw Object.assign(new Error("This Excel file could not be read."), { status: 400 });
  const count = buffer.readUInt16LE(offset + 10);
  let cursor = buffer.readUInt32LE(offset + 16);
  for (let i = 0; i < count; i += 1) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const nameLength = buffer.readUInt16LE(cursor + 28);
    const extraLength = buffer.readUInt16LE(cursor + 30);
    const commentLength = buffer.readUInt16LE(cursor + 32);
    const localOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer.slice(cursor + 46, cursor + 46 + nameLength).toString("utf8");
    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = buffer.slice(dataStart, dataStart + compressedSize);
    const data = method === 0 ? compressed : zlib.inflateRawSync(compressed);
    entries.set(name.replace(/\\/g, "/"), data.toString("utf8"));
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function columnIndex(cellRef) {
  const letters = String(cellRef || "").match(/[A-Z]+/i)?.[0] || "A";
  return [...letters.toUpperCase()].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

function sharedStrings(xml) {
  if (!xml) return [];
  return [...xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((match) =>
    decodeXml([...match[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((part) => part[1]).join("")),
  );
}

function sheetRows(xml, strings) {
  const rows = [];
  for (const rowMatch of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>|<c\b([^>]*)\/>/g)) {
      const attrs = cellMatch[1] || cellMatch[3] || "";
      const body = cellMatch[2] || "";
      const ref = attrs.match(/\br="([^"]+)"/)?.[1] || "";
      const type = attrs.match(/\bt="([^"]+)"/)?.[1] || "";
      const index = ref ? columnIndex(ref) : cells.length;
      let value = "";
      if (type === "s") value = strings[Number(body.match(/<v>([\s\S]*?)<\/v>/)?.[1] || 0)] || "";
      else if (type === "inlineStr") value = decodeXml([...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((part) => part[1]).join(""));
      else value = decodeXml(body.match(/<v>([\s\S]*?)<\/v>/)?.[1] || "");
      cells[index] = value.trim();
    }
    if (cells.some(Boolean)) rows.push(cells.map((cell) => cell || ""));
  }
  return rows;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n") {
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function parseXlsx(buffer) {
  const files = unzipEntries(buffer);
  const workbook = files.get("xl/workbook.xml") || "";
  const rels = files.get("xl/_rels/workbook.xml.rels") || "";
  const firstSheet = workbook.match(/<sheet\b[^>]*r:id="([^"]+)"/)?.[1];
  const target = firstSheet
    ? rels.match(new RegExp(`Id="${firstSheet}"[^>]*Target="([^"]+)"`))?.[1]
      || rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${firstSheet}"`))?.[1]
    : "";
  const sheetPath = target
    ? `xl/${target.replace(/^\//, "").replace(/^xl\//, "")}`
    : "xl/worksheets/sheet1.xml";
  const sheet = files.get(sheetPath) || files.get("xl/worksheets/sheet1.xml");
  if (!sheet) throw Object.assign(new Error("The workbook has no readable sheet."), { status: 400 });
  return sheetRows(sheet, sharedStrings(files.get("xl/sharedStrings.xml")));
}

function templateColumn(value) {
  const text = String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (["tên từ vựng", "từ vựng", "word", "english", "en", "term"].includes(text)) return "en";
  if (["nghĩa", "meaning", "definition"].includes(text)) return "meaning";
  return "";
}

function looksLikeIpa(value) {
  const text = String(value || "").trim();
  if (!text) return false;
  if (/^\/.+\/$/.test(text) || /^\[.+\]$/.test(text)) return true;
  return /[ˈˌəɪʊɑæɔɛθðʃʒŋ]/.test(text) && !/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
}

function rowsToWords(rows) {
  if (!rows.length) return { words: [], skipped: 0 };
  const mapped = rows[0].map(templateColumn);
  const hasHeader = mapped.includes("en") && mapped.includes("meaning");
  const enIndex = hasHeader ? mapped.indexOf("en") : 0;
  const meaningIndex = hasHeader ? mapped.indexOf("meaning") : 1;
  const body = hasHeader ? rows.slice(1) : rows;

  const words = [];
  let skipped = 0;
  body.forEach((row) => {
    const en = String(row[enIndex] || "").trim();
    const meaning = String(row[meaningIndex] || "").trim();
    if (!en && !meaning) return;
    if (!en || !meaning || looksLikeIpa(meaning) || meaning.toLowerCase() === en.toLowerCase()) {
      skipped += 1;
      return;
    }
    words.push({ en, meaning, example: "", topic: "", ipa: "" });
  });
  return { words, skipped };
}

const PDF_STOPWORDS = new Set(`
a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just keep me more most must my myself no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with within without would you your yours yourself yourselves
`.trim().split(/\s+/));

function hasVietnamese(value) {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(String(value || ""));
}

function cleanTerm(value) {
  return String(value || "")
    .replace(/^[\d.)\-\s]+/, "")
    .replace(/[-–—:=\s]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function glossaryPairs(text) {
  const pairs = [];
  String(text || "").split(/\r?\n/).forEach((line) => {
    const viIndex = line.search(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
    let match = null;
    if (viIndex > 0) {
      let start = viIndex;
      while (start > 0 && !/[\s\-–—:=]/.test(line[start - 1])) start -= 1;
      match = [line, line.slice(0, start), line.slice(start)];
    } else {
      match = line.match(/^\s*(?:\d+[.)]\s*)?([A-Za-z][A-Za-z0-9+'’./\-\s]{0,48}?)\s*(?:[-–—:=]|\t|\s{2,})\s*(.+?)\s*$/);
    }
    if (!match) return;
    const en = cleanTerm(match[1]);
    const meaning = cleanTerm(match[2]);
    if (!en || !meaning || !hasVietnamese(meaning) || looksLikeIpa(meaning)) return;
    if (!/^[A-Za-z]/.test(en) || en.split(" ").length > 5) return;
    pairs.push({ en, meaning });
  });
  return pairs;
}

function proseTerms(text) {
  const found = [];
  const seen = new Set();
  const matches = String(text || "").match(/[A-Za-z][A-Za-z'-]{2,}/g) || [];
  matches.forEach((raw) => {
    const word = raw.toLowerCase().replace(/'s$/i, "").replace(/^'+|'+$/g, "");
    if (!word || seen.has(word) || PDF_STOPWORDS.has(word) || isCommonWord(word)) return;
    if (word.length < 6 && !word.includes("-")) return;
    const known = cmuDict.has(word) || (word.includes("-") && word.split("-").every((part) => part.length > 1 && (cmuDict.has(part) || part.length > 3)));
    if (!known) return;
    seen.add(word);
    found.push(word);
  });
  return found.sort((left, right) => commonRank(right) - commonRank(left));
}

function exampleFromText(word, text) {
  const sentences = String(text || "").split(/(?<=[.!?])\s+|\n+/);
  const pattern = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  const hit = sentences.find((sentence) => pattern.test(sentence) && !hasVietnamese(sentence) && sentence.trim().length > word.length + 8 && sentence.trim().length < 180);
  return hit ? hit.trim() : "";
}

function dictionaryDefinition(entry) {
  for (const meaning of asArray(entry?.meanings)) {
    const definition = meaning?.definitions?.[0]?.definition || meaning?.definition;
    if (definition) return String(definition).trim();
  }
  for (const sense of asArray(entry?.senses || entry?.definitions)) {
    const definition = sense?.definition || sense?.gloss || sense;
    if (typeof definition === "string" && definition.trim()) return definition.trim();
  }
  return "";
}

function usableTranslation(source, translated) {
  const text = String(translated || "").trim();
  if (!text || text.toLowerCase() === String(source || "").trim().toLowerCase()) return "";
  if (/mymemory warning|query length/i.test(text)) return "";
  return hasVietnamese(text) ? text : "";
}

function googleBatchUrl(host, client, texts) {
  const query = texts.map((text) => `q=${encodeURIComponent(text)}`).join("&");
  return `https://${host}/translate_a/t?client=${client}&sl=en&tl=vi&${query}`;
}

function parseGoogleBatch(payload, count) {
  if (!Array.isArray(payload)) return [];
  if (payload.length === count && payload.every((item) => typeof item === "string" || Array.isArray(item))) {
    return payload.map((item) => Array.isArray(item) ? String(item[0] || "").trim() : String(item || "").trim());
  }
  if (count === 1 && typeof payload[0] === "string") return [payload[0].trim()];
  return [];
}

async function googleTranslateBatch(texts) {
  const attempts = [
    googleBatchUrl("translate.googleapis.com", "gtx", texts),
    googleBatchUrl("clients5.google.com", "dict-chrome-ex", texts),
  ];
  for (const url of attempts) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const parsed = parseGoogleBatch(await res.json(), texts.length);
      if (parsed.length === texts.length) return parsed;
    } catch {
      // Try the next translation endpoint.
    }
  }
  return [];
}

async function translateWithMyMemory(text) {
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|vi`, {
      headers: { Accept: "application/json", "User-Agent": "CircuitEnglish/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return "";
    const payload = await res.json();
    return usableTranslation(text, payload?.responseData?.translatedText);
  } catch {
    return "";
  }
}

async function translateTexts(texts) {
  const unique = [...new Set(texts.map((text) => String(text || "").trim()).filter(Boolean))];
  const found = {};
  const missing = [];
  unique.forEach((text) => {
    const cached = usableTranslation(text, translateCache[text.toLowerCase()]);
    if (cached) found[text] = cached;
    else missing.push(text);
  });
  for (let index = 0; index < missing.length; index += 20) {
    const batch = missing.slice(index, index + 20);
    const translated = await googleTranslateBatch(batch);
    batch.forEach((text, offset) => {
      const vi = usableTranslation(text, translated[offset]);
      if (!vi) return;
      found[text] = vi;
      translateCache[text.toLowerCase()] = vi;
    });
  }
  for (const text of missing) {
    if (found[text]) continue;
    const vi = await translateWithMyMemory(text);
    if (!vi) continue;
    found[text] = vi;
    translateCache[text.toLowerCase()] = vi;
  }
  if (missing.length) saveTranslateCache();
  return found;
}

async function translateToVietnamese(text) {
  const source = String(text || "").trim();
  if (!source) return "";
  const found = await translateTexts([source]);
  return found[source] || "";
}

async function meaningForTerm(term) {
  const translatedWord = await translateToVietnamese(term);
  if (translatedWord) return translatedWord;
  const entry = await fetchDictionaryEntry(dictBase, term) || await fetchDictionaryEntry(openDictBase, term);
  const definition = dictionaryDefinition(entry);
  if (!definition) return "";
  return translateToVietnamese(definition.slice(0, 180));
}

async function fillMissingMeanings(words) {
  const pending = words.filter((word) => !hasVietnamese(word.meaning));
  const translated = await translateTexts(pending.map((word) => word.en));
  for (const word of pending) {
    word.meaning = translated[word.en] || await meaningForTerm(word.en);
  }
  return words;
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

async function wordsFromPdfText(text, knownWords) {
  const known = new Set(asArray(knownWords).map((word) => String(word || "").trim().toLowerCase()).filter(Boolean));
  const pairs = glossaryPairs(text);
  const source = pairs.length >= 2
    ? pairs
    : proseTerms(text).map((en) => ({ en, meaning: "" }));
  const candidates = [];
  let skipped = 0;
  for (const item of source) {
    const en = cleanTerm(item.en);
    const key = en.toLowerCase();
    if (!en || known.has(key) || wordStems(key).some((stem) => known.has(stem))) {
      skipped += 1;
      continue;
    }
    if (!item.meaning && isCommonWord(key)) {
      skipped += 1;
      continue;
    }
    known.add(key);
    candidates.push({ en, meaning: item.meaning || "" });
  }
  const resolved = await fillMissingMeanings(candidates.map((item) => ({ en: item.en, meaning: item.meaning || "" })));
  const words = [];
  resolved.forEach((item) => {
    if (!hasVietnamese(item.meaning)) {
      skipped += 1;
      return;
    }
    words.push({
      en: item.en,
      meaning: item.meaning,
      example: "",
      topic: "",
      ipa: "",
    });
  });
  return { words, skipped, scanned: source.length };
}

function runPdfOcr(pdfPath) {
  return new Promise((resolve, reject) => {
    const script = path.join(root, "ocr-pdf.ps1");
    const child = spawn("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script, "-PdfPath", pdfPath], {
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr.trim() || "The scanned PDF could not be read."));
        return;
      }
      resolve(stdout.trim());
    });
  });
}

async function handlePdfOcr(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { message: "Use POST to read a scanned PDF." });
    return;
  }
  if (process.platform !== "win32") {
    sendJson(res, 400, { message: "Scanned PDFs can be read on the Windows app. Upload a PDF that already contains text." });
    return;
  }
  const tempPath = path.join(os.tmpdir(), `circuit-ocr-${Date.now()}.pdf`);
  try {
    const buffer = await readBodyBuffer(req, 40_000_000);
    if (buffer.length < 5 || buffer.subarray(0, 4).toString("utf8") !== "%PDF") {
      sendJson(res, 400, { message: "Choose a PDF file." });
      return;
    }
    fs.writeFileSync(tempPath, buffer);
    const text = await runPdfOcr(tempPath);
    if (!text) {
      sendJson(res, 400, { message: "No readable text was found in this PDF." });
      return;
    }
    sendJson(res, 200, { text });
  } catch (error) {
    sendJson(res, error.status || 400, { message: error.message || "The scanned PDF could not be read." });
  } finally {
    fs.rmSync(tempPath, { force: true });
  }
}

async function handleMeanings(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { message: "Use POST to translate vocabulary." });
    return;
  }
  try {
    const body = JSON.parse((await readBody(req)) || "{}");
    const words = asArray(body.words).map((word) => String(word || "").trim()).filter(Boolean).slice(0, 80);
    const translated = await translateTexts(words);
    const items = {};
    for (const word of words) {
      items[word.toLowerCase()] = translated[word] || await meaningForTerm(word);
    }
    sendJson(res, 200, { items });
  } catch (error) {
    sendJson(res, 400, { message: error.message || "Meanings could not be translated." });
  }
}

async function handlePdfScan(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { message: "Use POST to scan a PDF." });
    return;
  }
  try {
    const body = JSON.parse((await readBody(req)) || "{}");
    const text = String(body.text || "").trim();
    if (!text) {
      sendJson(res, 400, { message: "No readable text was found in this PDF." });
      return;
    }
    const result = await wordsFromPdfText(text.slice(0, 200000), body.known);
    sendJson(res, 200, result);
  } catch (error) {
    sendJson(res, error.status || 400, { message: error.message || "The PDF could not be scanned." });
  }
}

async function handleImport(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { message: "Use POST to import a spreadsheet." });
    return;
  }
  try {
    const filename = decodeURIComponent(req.headers["x-filename"] || "vocab.xlsx").toLowerCase();
    const buffer = await readBodyBuffer(req);
    if (!buffer.length) {
      sendJson(res, 400, { message: "Choose an Excel or CSV file." });
      return;
    }
    let rows = [];
    if (filename.endsWith(".csv") || (!filename.endsWith(".xlsx") && buffer[0] !== 0x50)) {
      if (filename.endsWith(".xls")) {
        sendJson(res, 400, { message: "Save the file as .xlsx or .csv, then import again." });
        return;
      }
      rows = parseCsv(buffer.toString("utf8"));
    } else {
      rows = parseXlsx(buffer);
    }
    const parsed = rowsToWords(rows);
    sendJson(res, 200, { words: parsed.words, skipped: parsed.skipped });
  } catch (error) {
    sendJson(res, error.status || 400, { message: error.message || "The spreadsheet could not be imported." });
  }
}

function asArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function findEntryId(payload) {
  const buckets = [payload?.results, payload?.result, payload?.entries, payload];
  for (const bucket of buckets) {
    for (const item of asArray(bucket)) {
      const id = item?.id || item?.entryId || item?.entry_id || item?.entry?.id;
      if (id) return String(id);
    }
  }
  return "";
}

function wrapIpa(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  return text.startsWith("/") ? text : `/${text.replace(/^\/|\/$/g, "")}/`;
}

function extractPronunciations(payload) {
  const found = [];
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    const ipa = node.ipa || node.phoneticSpelling || node.phonetic;
    if (ipa) {
      const files = asArray(node.audioFiles || node.audioFile || node.audio || node.soundFiles);
      const audio = files
        .map((file) => (typeof file === "string" ? file : file?.url || file?.audioUrl || file?.fileUrl))
        .find(Boolean) || node.audioUrl || node.url || "";
      found.push({
        ipa: wrapIpa(ipa),
        prefix: String(node.prefix || node.lang || node.language || node.geo || ""),
        audio: typeof audio === "string" ? audio : "",
      });
    }
    Object.values(node).forEach(walk);
  };
  walk(payload);
  return found;
}

function pickAccent(items, pattern) {
  return items.find((item) => pattern.test(item.prefix)) || null;
}

async function oxfordGet(pathname, accessKey) {
  const res = await fetch(`${oxfordBase}${pathname}`, {
    headers: {
      Accept: "application/json",
      accessKey,
      "User-Agent": "CircuitEnglish/1.0",
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const message = data?.errorMessage || data?.error || `Oxford API returned ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    error.code = data?.errorCode || "";
    throw error;
  }
  return data;
}

async function getDictionaryCodes(accessKey) {
  if (dictionaryCodes) return dictionaryCodes;
  const payload = await oxfordGet("/dictionaries", accessKey);
  const list = asArray(payload?.results || payload?.dictionaries || payload);
  const codes = list
    .map((item) => item?.code || item?.dictCode || item?.id || item?.name)
    .filter(Boolean)
    .map(String);
  dictionaryCodes = codes.length ? codes : ["english"];
  return dictionaryCodes;
}

function rankDictionary(code) {
  const value = code.toLowerCase();
  if (value === "english" || value.includes("learner")) return 0;
  if (value.includes("british") || value.includes("bre")) return 1;
  if (value.includes("american") || value.includes("name")) return 2;
  return 3;
}

async function searchEntry(dictCode, query, accessKey) {
  const encoded = encodeURIComponent(query);
  try {
    const first = await oxfordGet(`/dictionaries/${encodeURIComponent(dictCode)}/search/first?q=${encoded}`, accessKey);
    const id = findEntryId(first);
    if (id) return id;
  } catch (error) {
    if (error.status && error.status !== 404) throw error;
  }
  const page = await oxfordGet(
    `/dictionaries/${encodeURIComponent(dictCode)}/search?q=${encoded}&pagesize=5&pageindex=0`,
    accessKey,
  );
  return findEntryId(page);
}

async function lookupWord(query, accessKey) {
  const cached = memoryCache[query];
  if (cached) return cached;

  const codes = [...await getDictionaryCodes(accessKey)].sort((a, b) => rankDictionary(a) - rankDictionary(b));
  let entryId = "";
  let dictCode = "";
  for (const code of codes) {
    try {
      entryId = await searchEntry(code, query, accessKey);
    } catch (error) {
      if (error.status === 404) continue;
      throw error;
    }
    if (entryId) {
      dictCode = code;
      break;
    }
  }

  if (!entryId) {
    const missing = { query, found: false, source: "oxford", ipa: "", uk: "", us: "", audioUk: "", audioUs: "" };
    memoryCache[query] = missing;
    saveCache();
    return missing;
  }

  const payload = await oxfordGet(
    `/dictionaries/${encodeURIComponent(dictCode)}/entries/${encodeURIComponent(entryId)}/pronunciations?format=mp3`,
    accessKey,
  );
  const items = extractPronunciations(payload);
  const uk = pickAccent(items, /br|uk|gb|british/i) || items[0] || null;
  const us = pickAccent(items, /nam|us|ame|american/i) || items.find((item) => item !== uk) || uk;
  const result = {
    query,
    found: Boolean(uk || us),
    source: "oxford",
    entryId,
    dictCode,
    ipa: uk?.ipa || us?.ipa || "",
    uk: uk?.ipa || "",
    us: us?.ipa || "",
    audioUk: uk?.audio || "",
    audioUs: us?.audio || "",
  };
  memoryCache[query] = result;
  saveCache();
  return result;
}

async function lookupPhrase(query, accessKey) {
  const direct = await lookupWord(query, accessKey);
  if (direct.found || !query.includes(" ")) return direct;

  const parts = query.split(" ").filter(Boolean);
  const pieces = [];
  for (const part of parts) {
    pieces.push(await lookupWord(part, accessKey));
  }
  if (!pieces.some((piece) => piece.found)) return direct;

  const join = (key) => pieces.map((piece) => piece[key] || piece.ipa).filter(Boolean).join(" ");
  return {
    query,
    found: true,
    source: "oxford-parts",
    ipa: join("ipa"),
    uk: join("uk"),
    us: join("us"),
    audioUk: "",
    audioUs: "",
  };
}

async function handleOxford(req, res, url) {
  const accessKey = readAccessKey();
  if (url.pathname === "/api/oxford/status") {
    if (!accessKey) {
      sendJson(res, 200, {
        ready: false,
        message: "Oxford Learner's Dictionaries API needs an access key.",
      });
      return;
    }
    try {
      await getDictionaryCodes(accessKey);
      sendJson(res, 200, { ready: true, message: "Oxford pronunciations are available." });
    } catch (error) {
      sendJson(res, 200, { ready: false, message: error.message || "Oxford API request failed." });
    }
    return;
  }

  if (!accessKey) {
    sendJson(res, 403, { ready: false, message: "Oxford Learner's Dictionaries API needs an access key." });
    return;
  }

  try {
    if (url.pathname === "/api/oxford/pronunciation") {
      const query = cleanQuery(url.searchParams.get("q"));
      if (!query) {
        sendJson(res, 400, { message: "Missing word." });
        return;
      }
      sendJson(res, 200, await lookupPhrase(query, accessKey));
      return;
    }

    if (url.pathname === "/api/oxford/pronunciations" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const words = [...new Set(asArray(body.words).map(cleanQuery).filter(Boolean))].slice(0, 80);
      const items = {};
      for (const word of words) {
        items[word] = await lookupPhrase(word, accessKey);
      }
      sendJson(res, 200, { items });
      return;
    }

    sendJson(res, 404, { message: "Not found" });
  } catch (error) {
    sendJson(res, error.status || 502, { message: error.message || "Oxford API request failed." });
  }
}

function pickPhonetic(phonetics, pattern) {
  return phonetics.find((item) => pattern.test(item.audio || "") || pattern.test(item.text || "")) || null;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function missingPronunciation(query, source = "generated") {
  return { query, found: false, source, ipa: "", uk: "", us: "", audioUk: "", audioUs: "" };
}

function pronunciationResult(query, source, ipa, extra = {}) {
  const value = wrapIpa(ipa);
  return {
    query,
    found: Boolean(value),
    source,
    ipa: value,
    uk: wrapIpa(extra.uk) || value,
    us: wrapIpa(extra.us) || value,
    audioUk: extra.audioUk || "",
    audioUs: extra.audioUs || "",
  };
}

function rememberPronunciation(result) {
  if (result?.found && result.ipa) {
    dictCache[result.query] = result;
    saveDictCache();
  }
  return result;
}

function usableIpa(value) {
  const text = String(value || "").trim();
  if (!text || text.startsWith("[")) return "";
  return wrapIpa(text.replace(/^\[|\]$/g, ""));
}

function pickEntryPronunciation(entry, source) {
  const phonetics = asArray(entry?.phonetics).filter((item) => item && (item.text || item.audio));
  const texts = [...new Set(phonetics.map((item) => usableIpa(item.text)).filter(Boolean))];
  const ukHit = pickPhonetic(phonetics, /uk|gb|british/i);
  const usHit = pickPhonetic(phonetics, /us|american/i);
  const audioHit = phonetics.find((item) => item.audio);
  const usText = usableIpa(usHit?.text) || texts.find((item) => /ɚ|ɝ|oʊ|ɑr/.test(item)) || "";
  const ukText = usableIpa(ukHit?.text) || texts[0] || usableIpa(entry?.phonetic);
  const ipa = usText || ukText || texts[0] || "";
  if (!ipa && !audioHit) return null;
  return pronunciationResult(entry?.word || "", source, ipa || ukText, {
    uk: ukText || ipa,
    us: usText || ipa,
    audioUk: ukHit?.audio || "",
    audioUs: usHit?.audio || audioHit?.audio || "",
  });
}

async function fetchDictionaryEntry(base, query) {
  let res = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt) await wait(600 * attempt);
    else await wait(80);
    res = await fetch(`${base}/${encodeURIComponent(query)}`, {
      headers: { Accept: "application/json", "User-Agent": "CircuitEnglish/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status !== 429) break;
  }
  if (!res || res.status === 404) return null;
  if (!res.ok) return null;
  const payload = await res.json();
  return asArray(payload)[0] || null;
}

const ARPABET_IPA = {
  AA: "ɑ", AE: "æ", AH: "ʌ", AO: "ɔ", AW: "aʊ", AY: "aɪ",
  EH: "ɛ", ER: "ɝ", EY: "eɪ", IH: "ɪ", IY: "i", OW: "oʊ", OY: "ɔɪ",
  UH: "ʊ", UW: "u",
  B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "ɡ", HH: "h",
  JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ", P: "p",
  R: "r", S: "s", SH: "ʃ", T: "t", TH: "θ", V: "v", W: "w",
  Y: "j", Z: "z", ZH: "ʒ",
};

function arpabetToIpa(phones) {
  let ipa = "";
  for (const phone of phones) {
    const match = String(phone).toUpperCase().match(/^([A-Z]+)([0-2])?$/);
    if (!match) continue;
    const base = match[1];
    const stress = match[2] || "";
    let symbol = ARPABET_IPA[base] || "";
    if (base === "AH" && stress === "0") symbol = "ə";
    if (base === "ER" && stress === "0") symbol = "ɚ";
    if (!symbol) continue;
    if (stress === "1") ipa += "ˈ";
    if (stress === "2") ipa += "ˌ";
    ipa += symbol;
  }
  return ipa ? `/${ipa}/` : "";
}

function lookupCmu(query) {
  const phones = cmuDict.get(query);
  if (!phones) return null;
  const ipa = arpabetToIpa(phones);
  return ipa ? pronunciationResult(query, "cmudict", ipa) : null;
}

const LETTER_IPA = {
  a: "eɪ", b: "biː", c: "siː", d: "diː", e: "iː", f: "ɛf", g: "dʒiː",
  h: "eɪtʃ", i: "aɪ", j: "dʒeɪ", k: "keɪ", l: "ɛl", m: "ɛm", n: "ɛn",
  o: "oʊ", p: "piː", q: "kjuː", r: "ɑr", s: "ɛs", t: "tiː", u: "juː",
  v: "viː", w: "ˈdʌbəlju", x: "ɛks", y: "waɪ", z: "ziː",
};

function spellAcronym(query, original) {
  const letters = query.replace(/[^a-z]/g, "");
  const shouted = /^[A-Z]{2,5}$/.test(String(original || "").trim());
  if (letters.length < 2 || letters.length > 5) return null;
  if (!shouted && letters.length > 4) return null;
  if (!/^[a-z]+$/.test(letters)) return null;
  const parts = [...letters].map((letter, index) => {
    const sound = LETTER_IPA[letter];
    if (!sound) return "";
    if (index === letters.length - 1) return sound.startsWith("ˈ") ? sound : `ˈ${sound}`;
    if (index === 0 && letters.length > 2) return sound.startsWith("ˈ") ? sound : `ˌ${sound}`;
    return sound.replace(/^ˈ/, "");
  }).filter(Boolean);
  if (parts.length !== letters.length) return null;
  return pronunciationResult(query, "generated-acronym", `/${parts.join(" ")}/`);
}

function compoundCandidates(query) {
  if (query.length < 6 || /[\s/_-]/.test(query)) return [];
  const candidates = [];
  for (let index = 3; index <= query.length - 2; index += 1) {
    const left = query.slice(0, index);
    const right = query.slice(index);
    const known = Number(cmuDict.has(left)) + Number(cmuDict.has(right));
    if (!known) continue;
    candidates.push({ left, right, score: known * 10 + Math.min(left.length, right.length) });
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 4);
}

async function lookupToken(query, original = query, options = {}) {
  if (dictCache[query]?.found && dictCache[query].ipa) return dictCache[query];

  const freeEntry = await fetchDictionaryEntry(dictBase, query);
  const freeHit = freeEntry ? pickEntryPronunciation(freeEntry, "dictionary") : null;
  if (freeHit?.ipa) return rememberPronunciation({ ...freeHit, query });

  const openEntry = await fetchDictionaryEntry(openDictBase, query);
  const openHit = openEntry ? pickEntryPronunciation(openEntry, "opendictionary") : null;
  if (openHit?.ipa) {
    return rememberPronunciation({
      ...openHit,
      query,
      audioUk: openHit.audioUk || freeHit?.audioUk || "",
      audioUs: openHit.audioUs || freeHit?.audioUs || "",
    });
  }

  const cmuHit = lookupCmu(query);
  if (cmuHit) return rememberPronunciation(cmuHit);

  for (const compound of compoundCandidates(query)) {
    const left = await lookupToken(compound.left, compound.left, { acronym: false });
    const right = await lookupToken(compound.right, compound.right, { acronym: false });
    if (left.found && right.found && left.source !== "generated-acronym" && right.source !== "generated-acronym") {
      return rememberPronunciation(pronunciationResult(query, "generated-compound", `${left.ipa} ${right.ipa}`.replace(/\//g, "")));
    }
  }

  const acronym = options.acronym === false ? null : spellAcronym(query, original);
  if (acronym) return rememberPronunciation(acronym);

  return missingPronunciation(query);
}

async function lookupDictionaryPhrase(query, original = query) {
  const cleaned = cleanQuery(query);
  if (!cleaned) return missingPronunciation(query);

  const parts = cleaned.split(/[\s/_-]+/).filter(Boolean);
  if (parts.length === 1) return lookupToken(parts[0], original);

  if (dictCache[cleaned]?.found && dictCache[cleaned].ipa) return dictCache[cleaned];

  const direct = await lookupToken(cleaned, original);
  if (direct.found) return rememberPronunciation({ ...direct, query: cleaned });

  const pieces = [];
  for (const part of parts) pieces.push(await lookupToken(part, part));
  if (pieces.some((piece) => !piece.found)) return missingPronunciation(cleaned);

  const join = (key) => pieces.map((piece) => piece[key] || piece.ipa).filter(Boolean).join(" ");
  return rememberPronunciation({
    query: cleaned,
    found: true,
    source: "generated-parts",
    ipa: join("ipa"),
    uk: join("uk"),
    us: join("us"),
    audioUk: "",
    audioUs: "",
  });
}

async function handleDictionary(req, res, url) {
  if (url.pathname === "/api/dict/status") {
    sendJson(res, 200, { ready: true, message: "Pronunciations are generated automatically." });
    return;
  }

  try {
    if (url.pathname === "/api/dict/pronunciations" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const words = [...new Set(asArray(body.words).map((word) => String(word || "").trim()).filter(Boolean))].slice(0, 80);
      const items = {};
      for (const word of words) {
        const key = cleanQuery(word);
        if (!key) continue;
        const itemKey = word.toLowerCase();
        try {
          items[itemKey] = await lookupDictionaryPhrase(key, word);
        } catch (error) {
          items[itemKey] = { ...missingPronunciation(itemKey), error: error.message };
        }
      }
      sendJson(res, 200, { items });
      return;
    }
    sendJson(res, 404, { message: "Not found" });
  } catch (error) {
    sendJson(res, error.status || 502, { message: error.message || "Dictionary API request failed." });
  }
}

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

function zipStore(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text, "utf8");
    const compressed = zlib.deflateRawSync(data);
    const nameBuf = Buffer.from(name);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    const localFull = Buffer.concat([local, nameBuf, compressed]);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(localFull);
    centrals.push(Buffer.concat([central, nameBuf]));
    offset += localFull.length;
  }
  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(centrals.length, 8);
  end.writeUInt16LE(centrals.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralDir, end]);
}

function xmlText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildTemplateXlsx() {
  const rows = [
    ["tên từ vựng", "nghĩa"],
    ["thermal pad", "miếng đệm tản nhiệt"],
  ];
  const sheetRowsXml = rows.map((row, rowIndex) => {
    const cells = row.map((value, colIndex) => {
      const ref = `${String.fromCharCode(65 + colIndex)}${rowIndex + 1}`;
      return `<c r="${ref}" t="inlineStr"><is><t>${xmlText(value)}</t></is></c>`;
    }).join("");
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join("");
  return zipStore({
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Vocabulary" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    "xl/worksheets/sheet1.xml": `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRowsXml}</sheetData></worksheet>`,
  });
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const blockedFiles = new Set([
    "serve.mjs",
    "package.json",
    "package-lock.json",
    "cmudict.dict",
    "common-words.txt",
    "dict-cache.json",
    "oxford-cache.json",
    "translate-cache.json",
    "ocr-pdf.ps1",
    "render.yaml",
    "vercel.json",
    "start.bat",
  ]);
  const parts = safePath.split(/[/\\]/).filter(Boolean);
  if (
    parts.some((part) => part.startsWith(".") || part === "node_modules" || part === "api") ||
    (parts.length === 1 && blockedFiles.has(parts[0]))
  ) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  let filePath = path.join(root, safePath === path.sep ? "index.html" : safePath);

  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
      }

      const ext = path.extname(filePath);
      res.writeHead(200, {
        "Content-Type": types[ext] || "application/octet-stream",
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=300",
      });
      res.end(data);
    });
  });
}

function formatMongoError(error) {
  const msg = String(error?.message || error || "MongoDB connection failed");
  if (/alert number 80|tlsv1 alert internal error|IP that isn't whitelisted/i.test(msg)) {
    return "MongoDB Atlas đang chặn IP của Vercel (SSL alert 80). Vào MongoDB Atlas -> Security -> Network Access -> Add IP Address -> Allow Access From Anywhere (0.0.0.0/0).";
  }
  if (/bad auth|authentication failed/i.test(msg)) {
    return "Sai mật khẩu hoặc username MongoDB (MONGODB_URI trên Vercel).";
  }
  return msg;
}

export async function handleRequest(req, res) {
  const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);
  try {
    if (url.pathname.startsWith("/api/oxford/")) {
      await handleOxford(req, res, url);
      return;
    }
    if (url.pathname.startsWith("/api/dict/")) {
      await handleDictionary(req, res, url);
      return;
    }
    if (url.pathname === "/api/vocab/template") {
      const file = buildTemplateXlsx();
      res.writeHead(200, {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=\"vocabulary-template.xlsx\"",
        "Cache-Control": "no-store",
      });
      res.end(file);
      return;
    }
    if (url.pathname === "/api/vocab/import") {
      await handleImport(req, res);
      return;
    }
    if (url.pathname === "/api/vocab/meanings") {
      await handleMeanings(req, res);
      return;
    }
    if (url.pathname === "/api/vocab/pdf") {
      await handlePdfScan(req, res);
      return;
    }
    if (url.pathname === "/api/vocab/pdf-ocr") {
      await handlePdfOcr(req, res);
      return;
    }
    if (url.pathname === "/api/state") {
      await handleState(req, res, url);
      return;
    }
    if (url.pathname === "/api/uploads") {
      await handleUploads(req, res, url);
      return;
    }
    if (url.pathname === "/api/db/status") {
      await handleDbStatus(req, res, url);
      return;
    }
    serveStatic(req, res);
  } catch (error) {
    if (!res.headersSent) {
      sendJson(res, error?.status || 500, { message: formatMongoError(error) });
    }
  }
}

const startedDirectly = process.argv[1] && path.basename(process.argv[1]) === "serve.mjs";
if (startedDirectly) {
  http.createServer(handleRequest).listen(port, "0.0.0.0", () => {
    console.log(`Circuit English is running at http://127.0.0.1:${port}`);
    for (const addresses of Object.values(os.networkInterfaces())) {
      for (const address of addresses || []) {
        if (address.family === "IPv4" && !address.internal) {
          console.log(`Open from this network at http://${address.address}:${port}`);
        }
      }
    }
  });
}
