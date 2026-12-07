import axios from "axios";
import { store } from "../../app/store/store";
import { logout } from "../../Components/features/auth/authSlice";
import { getItem } from "../localStorage/localStorage";

const languages = ["fa", "en"];
const cacheLimit = 2000;
const batchSize = 12;
const maxTextLength = 620;
const messageWait = 750;
const retryDelay = 5000;
const workerWait = 12000;
const batchWait = 70000;
const modelOrigin = "https://huggingface.co/midudev/firefox-translations/resolve/6f6acd72c26975a06a8e61b72d1fbacbd184c23f/";

const uuid = "\\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\\b";
const protectedFragments = new RegExp("(" + [
  "\\x60{3}[\\s\\S]*?\\x60{3}",
  "\\x60[^\\x60\\r\\n]+\\x60",
  "(?:https?://|\\bwww\\.)[^\\s<>]+",
  "[\\w.+-]+@[\\w.-]+\\.[a-z]{2,}",
  "</?[a-z][^>\\r\\n]*>",
  "&(?:[a-z]+|#\\d+|#x[\\da-f]+);",
  "@[a-z\\d_]+",
  uuid,
  "\\b[a-z][a-z\\d-]*\\.(?:js|jsx|ts|tsx|css|html|json|pdf|zip)\\b",
  "\\b[a-z][a-z\\d]*(?:\\+\\+|#)(?!\\w)",
  "\\r?\\n",
].join("|") + ")", "giu");
const technicalValue = /^(?:[+-]?[\d۰-۹٠-٩.,:/ _-]+|[#/\\][^\s]*|[0-9a-f]{24,})$/i;
const technologyName = /^(?:react|react native|next|node|express|nest|nuxt|vue|vite|gsap|json|html|css|scss|sql|git|github|api|rest|graphql|c\+\+|c#)$/i;

const displayFields = new Set([
  "title", "name", "targettitle", "coursetitle", "coursename", "newstitle", "blogtitle",
  "sessiontitle", "exercisetitle", "homeworktitle", "level", "levelname",
  "courselevelname", "statusname", "statustitle", "courselevel", "category",
  "categoryname", "newscatregoryname", "newscategoryname", "technology", "technologylist",
  "technologies", "technologyname", "techname", "technologynames", "techtitle",
  "coursestatusname", "department", "departaman", "description", "describe",
  "minidescribe", "shortdescription", "fulldescribe", "fulldescription",
  "summary", "subtitle", "biography", "bio", "about", "userabout", "headline", "caption",
  "content", "text", "message", "subject", "problem", "answermessage", "commenttitle",
  "commentdescribe", "commenttext", "replytext", "notes", "note", "tagname",
  "tags", "keyword", "keywords", "answer", "question", "alerttext", "alerttitle",
]);
const originalFields = new Set([
  "config", "headers", "request", "roles", "role", "permissions", "metadata",
]);

const translationStates = new Map(languages.map((language) => [language, {
  cache: new Map(),
  pending: new Map(),
  running: false,
  retryAfter: 0,
}]));
const listeners = new Set();
let translationReader = readApiText;
let enginePromise;

export const getApiTranslationReader = () => translationReader;

export function subscribeToApiTranslations(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publishTranslations() {
  translationReader = readApiText.bind(null);
  listeners.forEach((listener) => listener());
}

export function detectApiTextLanguage(text) {
  const latin = text.match(/(?=\p{L})\p{Script=Latin}/gu)?.length ?? 0;
  const persian = text.match(/(?=\p{L})\p{Script=Arabic}/gu)?.length ?? 0;
  if (!latin && !persian) return null;
  return persian && persian >= latin * 0.6 ? "fa" : "en";
}

function isJsonText(text) {
  if (text[0] !== "{" && text[0] !== "[") return false;

  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

function splitText(text) {
  const parts = [];
  let remaining = text;

  while (remaining.length > maxTextLength) {
    const prefix = remaining.slice(0, maxTextLength + 1);
    const boundary = Math.max(prefix.lastIndexOf(" "), prefix.lastIndexOf("\t"));
    if (boundary < 1) return [text];
    parts.push(remaining.slice(0, boundary));
    remaining = remaining.slice(boundary);
  }

  return [...parts, remaining];
}

export function readApiText(value, language, pending, knownTranslation) {
  const state = translationStates.get(language);
  if (!state || typeof value !== "string") return value;

  const text = value.trim();
  if (!text || technicalValue.test(text) || technologyName.test(text) || isJsonText(text)) {
    return value;
  }

  function localize(segment) {
    const original = segment.trim();
    const source = detectApiTextLanguage(original);
    if (!source || source === language || original.length > maxTextLength) return segment;

    const known = knownTranslation?.(original);
    if (known && known !== original) return segment.replace(original, () => known);

    const translated = state.cache.get(original);
    if (translated !== undefined) return segment.replace(original, () => translated);

    pending?.add(original);
    return segment;
  }

  const known = knownTranslation?.(text);
  if (known && known !== text) return value.replace(text, () => known);

  return value.split(protectedFragments)
    .map((part, index) => index % 2 ? part : splitText(part).map(localize).join(""))
    .join("");
}

export function projectApiData(value, localize, field = "") {
  if (typeof value === "string") {
    return displayFields.has(field) ? localize(value, field) : value;
  }

  if (Array.isArray(value)) {
    const entries = value.map((entry) => projectApiData(entry, localize, field));
    return entries.some((entry, index) => entry !== value[index]) ? entries : value;
  }

  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;

  let updated;
  for (const [key, entry] of Object.entries(value)) {
    const name = key.toLowerCase();
    if (originalFields.has(name)) continue;

    const localized = projectApiData(entry, localize, name);
    if (localized !== entry) {
      updated ??= { ...value };
      updated[key] = localized;
    }
  }

  return updated ?? value;
}

function waitAtMost(promise, delay, fallback) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(fallback), delay);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function translationPair(to) {
  return { from: to === "en" ? "fa" : "en", to };
}

function modelRegistry() {
  return languages.map((language) => {
    const { from, to } = translationPair(language);
    const folder = modelOrigin + from + "-" + to + "/";
    const pair = from + to;

    return {
      from,
      to,
      files: {
        model: { name: folder + "model." + pair + ".intgemm.alphas.bin" },
        lex: { name: folder + "lex.50.50." + pair + ".s2t.bin" },
        vocab: { name: folder + "vocab." + pair + ".spm" },
      },
    };
  });
}

async function startTranslationEngine() {
  const [{ TranslatorBacking }, worker, script, wasm] = await Promise.all([
    import("@mkljczk/bergamot-translator/translator.js"),
    import("@mkljczk/bergamot-translator/worker/translator-worker.js?raw"),
    import("@mkljczk/bergamot-translator/worker/bergamot-translator-worker.js?url"),
    import("@mkljczk/bergamot-translator/worker/bergamot-translator-worker.wasm?url"),
  ]);
  const absoluteAsset = (path) => JSON.stringify(new URL(path, document.baseURI).href);
  const source = worker.default
    .replace("new URL('./bergamot-translator-worker.wasm', self.location)", absoluteAsset(wasm.default))
    .replace("self.importScripts('bergamot-translator-worker.js')", "self.importScripts(" + absoluteAsset(script.default) + ")");
  const workerUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));

  class TranslationModels extends TranslatorBacking {
    async loadModelRegistry() {
      return modelRegistry();
    }
  }

  const backing = new TranslationModels({ workerUrl });
  const starting = backing.loadWorker();
  try {
    const connection = await waitAtMost(starting, workerWait, null);
    if (!connection) {
      void starting.then(({ worker }) => worker.terminate(), () => {});
      throw new Error("The translation worker did not start");
    }

    return { ...connection, backing, loadedModels: new Set() };
  } finally {
    URL.revokeObjectURL(workerUrl);
  }
}

function getTranslationEngine() {
  enginePromise ??= startTranslationEngine().catch((error) => {
    enginePromise = undefined;
    throw error;
  });
  return enginePromise;
}

async function runTranslation(engine, texts, language) {
  const model = translationPair(language);
  if (!engine.loadedModels.has(language)) {
    const buffers = await engine.backing.getTranslationModel(model);
    await engine.exports.loadTranslationModel(model, buffers);
    engine.loadedModels.add(language);
  }

  const input = texts.map((value) => ({
    text: language === "en"
      ? value.replace(/(?<!\p{L})(?:ریکت|ریاکت|ری‌اکت|ری اکت)(?!\p{L})/gu, "React")
      : value,
    html: false,
    qualityScores: false,
  }));
  const results = await engine.exports.translate({ models: [model], texts: input });
  return results.map((response) => response?.target?.text);
}

async function translateBatch(texts, language) {
  const starting = getTranslationEngine();
  const engine = await starting;
  const translated = await waitAtMost(runTranslation(engine, texts, language), batchWait, null);
  if (translated) return translated;

  engine.worker.terminate();
  if (enginePromise === starting) enginePromise = undefined;
  throw new Error("The translation batch timed out");
}

function finishTranslations(state, jobs) {
  for (const [text, job] of jobs) {
    state.pending.delete(text);
    job.resolve();
  }
}

async function flushTranslations(language, state) {
  try {
    while (state.pending.size) {
      const jobs = [...state.pending.entries()].slice(0, batchSize);
      const texts = jobs.map(([text]) => text);
      const translations = await translateBatch(texts, language);
      let changed = false;

      for (const [index, original] of texts.entries()) {
        const output = typeof translations[index] === "string" ? translations[index].trim() : "";
        const translated = detectApiTextLanguage(output) === language ? output : original;
        state.cache.set(original, translated);
        if (state.cache.size > cacheLimit) state.cache.delete(state.cache.keys().next().value);
        changed ||= translated !== original;
      }

      if (changed) publishTranslations();
      finishTranslations(state, jobs);
    }
  } catch {
    state.retryAfter = Date.now() + retryDelay;
    finishTranslations(state, state.pending);
  } finally {
    state.running = false;
  }
}

export function queueApiTranslations(texts, language) {
  const state = translationStates.get(language);
  if (!state || Date.now() < state.retryAfter || !texts.size) return Promise.resolve();

  const jobs = [];
  for (const text of texts) {
    if (state.cache.has(text)) continue;

    if (!state.pending.has(text)) {
      let resolve;
      const promise = new Promise((done) => { resolve = done; });
      state.pending.set(text, { promise, resolve });
    }
    jobs.push(state.pending.get(text).promise);
  }

  if (jobs.length && !state.running) {
    state.running = true;
    queueMicrotask(() => { void flushTranslations(language, state); });
  }

  return Promise.all(jobs);
}

function translateApiMessages(data, language) {
  const pending = new Set();
  const addMessage = (message) => readApiText(message, language, pending);

  addMessage(typeof data === "string" ? data : data?.message);
  if (Array.isArray(data?.errors)) {
    for (const error of data.errors) {
      addMessage(typeof error === "string" ? error : error?.message);
    }
  }

  return pending.size
    ? waitAtMost(queueApiTranslations(pending, language), messageWait)
    : Promise.resolve();
}

function prefetchResponseTitles(data, language) {
  const pending = new Set();
  projectApiData(data, (value, field) => {
    if (field.endsWith("title") && pending.size < batchSize) {
      readApiText(value, language, pending);
    }
    return value;
  });
  void queueApiTranslations(pending, language);
}

const baseURL = import.meta.env.VITE_BASE_URL;
const currentLanguage = () => document.documentElement.lang === "en" ? "en" : "fa";
const isSignRequest = (url = "") => /^\/?Sign\//i.test(url);
const apiClient = axios.create({ baseURL, timeout: 200000 });

function buildCurl(error) {
  const { method = "get", baseURL = "", url = "" } = error.config ?? {};
  const path = url.split(/[?#]/, 1)[0];
  return "curl -X " + method.toUpperCase() + " '" + baseURL + path + "'";
}

function reportError(error) {
  const url = error.config?.url ?? "";
  const status = error.response?.status;
  if (isSignRequest(url) || url.includes("errorHandeling/createError") || status === 401 || axios.isCancel(error)) {
    return;
  }

  axios.post(baseURL + "/v2/errorHandeling/createError", {
    phoneNumber: "",
    curl: buildCurl(error),
    description: status ? "HTTP " + status : (error.code || "Network error"),
  }).catch(() => {});
}

apiClient.interceptors.request.use((config) => {
  const token = getItem("token");
  if (token && !isSignRequest(config.url)) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

apiClient.interceptors.response.use(
  async (response) => {
    await translateApiMessages(response.data, currentLanguage());
    prefetchResponseTitles(response.data, currentLanguage());
    return response;
  },

  async (error) => {
    const token = getItem("token");
    const isCurrentSession = token && error.config?.headers?.Authorization === "Bearer " + token;
    if (error.response?.status === 401 && isCurrentSession) store.dispatch(logout());

    reportError(error);
    await translateApiMessages(error.response?.data, currentLanguage());
    throw error;
  },
);

export default apiClient;
