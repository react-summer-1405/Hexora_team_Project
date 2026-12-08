import axios from "axios";
import { getItem } from "../localStorage/localStorage";

const apiUrl = import.meta.env.VITE_BASE_URL;
const Api_Client = axios.create({ baseURL: apiUrl, timeout: 200000 });

const translationStates = new Map(
  ["fa", "en"].map((language) => [language, {
    cache: new Map(),
    pending: new Set(),
    work: null,
    retryAt: 0,
  }]),
);
const listeners = new Set();
const batchSize = 12;
const maxTextLength = 640;
const textCacheSize = 4000;
const modelOrigin = "https://huggingface.co/midudev/firefox-translations/resolve/6f6acd72c26975a06a8e61b72d1fbacbd184c23f/";
const modelAssets = {
  model: (pair) => "model." + pair + ".intgemm.alphas.bin",
  lex: (pair) => "lex.50.50." + pair + ".s2t.bin",
  vocab: (pair) => "vocab." + pair + ".spm",
};

const latinLetter = /(?=\p{L})\p{Script=Latin}/gu;
const persianLetter = /(?=\p{L})\p{Script=Arabic}/gu;
const textField = /(?:title|name|describe|description|summary|caption|text|content|message|about|bio|biography|keywords?|status|department|departaman|category|technology|technologies|technologylist|tags?|level|subject|topic|problem|notes?|question|answer|author|auther|editor|teacher|errors|items)$/i;
const protectedField = /^(?:userName|loginName|accountName|fileName|role(?:s|Name)?|permissions|claims|statusCode|statusText|statusType|config|headers|request|metadata)$/i;
const technicalValue = /^(?:[+-]?[\d۰-۹٠-٩.,:/ _-]+|[#/\\][^\s]*|[a-f\d]{24,}|react|react native|next|node|vue|vite|gsap|json|html|css|scss|sql|git|github|api|rest|graphql)$/iu;
const protectedParts = /(\x60{3}[\s\S]*?\x60{3}|\x60[^\x60\r\n]+\x60|(?:https?:\/\/|\bwww\.)[^\s<>]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|<\/?[a-z][^>\r\n]*>|&(?:[a-z]+|#\d+|#x[\da-f]+);|@[a-z\d_]+|\b[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}\b|\b[a-z][a-z\d-]*\.(?:js|jsx|ts|tsx|css|html|json|pdf|zip)\b|\b[a-z][a-z\d]*(?:\+\+|#)(?!\w)|\r?\n)/giu;
const personField = /^(?:name|author(?:Name)?|auther|teacher(?:Name)?|teacheName|(?:user)?fullName|fName|lName|firstName|lastName)$/i;
const persianToLatin = {
  آ: "a", ا: "a", ب: "b", پ: "p", ت: "t", ث: "s", ج: "j", چ: "ch",
  ح: "h", خ: "kh", د: "d", ذ: "z", ر: "r", ز: "z", ژ: "zh", س: "s",
  ش: "sh", ص: "s", ض: "z", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f",
  ق: "q", ک: "k", ك: "k", گ: "g", ل: "l", م: "m", ن: "n", و: "v",
  ه: "h", ی: "i", ي: "i", ئ: "i", ؤ: "v", ء: "", "‌": "",
};
const latinToPersian = {
  sh: "ش", ch: "چ", zh: "ژ", kh: "خ", gh: "غ", ph: "ف", th: "ت",
  a: "ا", b: "ب", c: "ک", d: "د", e: "ِ", f: "ف", g: "گ", h: "ه",
  i: "ی", j: "ج", k: "ک", l: "ل", m: "م", n: "ن", o: "و", p: "پ",
  q: "ق", r: "ر", s: "س", t: "ت", u: "و", v: "و", w: "و", x: "کس",
  y: "ی", z: "ز",
};

let enginePromise;
let apiDataReader = localizeApiData;

export const getApiDataReader = () => apiDataReader;

export function subscribeToApiTranslations(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publishTranslations() {
  apiDataReader = localizeApiData.bind(null);
  listeners.forEach((listener) => listener());
}

export function needsApiTranslation(text, language) {
  if (typeof text !== "string") return false;
  const persian = text.match(persianLetter)?.length ?? 0;
  if (language === "en") return persian > 0;
  const latin = text.match(latinLetter)?.length ?? 0;
  return latin > persian * 1.6;
}

function splitText(text) {
  const segments = [];
  let remaining = text;

  while (remaining.length > maxTextLength) {
    const prefix = remaining.slice(0, maxTextLength + 1);
    const boundary = Math.max(prefix.lastIndexOf(" "), prefix.lastIndexOf("\t"));
    if (boundary < 1) return [...segments, remaining];
    segments.push(remaining.slice(0, boundary));
    remaining = remaining.slice(boundary);
  }

  return [...segments, remaining];
}

function transliterateName(text, language) {
  if (!/^[\p{L}\p{M}\s'’\u200c-]+$/u.test(text)) return text;
  const plain = text.normalize("NFKD").replace(/\p{M}/gu, "");
  if (language === "fa") {
    return plain.toLowerCase().replace(/sh|ch|zh|kh|gh|ph|th|[a-z]/g, (pair) => latinToPersian[pair]);
  }
  return [...plain].map((letter) => persianToLatin[letter] ?? letter).join("")
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

export function readApiText(value, language, pending, knownTranslation, forName = false) {
  const state = translationStates.get(language);
  if (!state || typeof value !== "string") return value;

  const text = value.trim();
  if (!text) return value;
  const known = knownTranslation?.(text);
  if (known && known !== text) return value.replace(text, () => known);

  if (text.startsWith("{") || text.startsWith("[")) {
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed?.blocks)) return value;
      const localized = localizeApiData(parsed, language, pending, knownTranslation);
      return localized === parsed ? value : value.replace(text, () => JSON.stringify(localized));
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }

  return value.split(protectedParts).map((part, index) => {
    if (index % 2) return part;

    return splitText(part).map((segment) => {
      const original = segment.trim();
      if (!original || original.length > maxTextLength) return segment;

      const label = knownTranslation?.(original);
      if (label && label !== original) return segment.replace(original, () => label);
      if (technicalValue.test(original) || !needsApiTranslation(original, language)) return segment;

      const translated = state.cache.get(original);
      if (translated !== undefined) {
        const output = forName && translated === original ? transliterateName(original, language) : translated;
        return segment.replace(original, () => output);
      }
      pending?.add(original);
      return segment;
    }).join("");
  }).join("");
}

export function localizeApiData(value, language, pending, knownTranslation, field = "") {
  if (typeof value === "string") {
    return textField.test(field) && !protectedField.test(field)
      ? readApiText(value, language, pending, knownTranslation, personField.test(field))
      : value;
  }

  if (Array.isArray(value)) {
    const entries = value.map((entry) => localizeApiData(entry, language, pending, knownTranslation, field));
    return entries.some((entry, index) => entry !== value[index]) ? entries : value;
  }

  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;

  let updated;
  for (const [key, entry] of Object.entries(value)) {
    if (protectedField.test(key)) continue;
    const localized = localizeApiData(entry, language, pending, knownTranslation, key);
    if (localized !== entry) {
      updated ??= { ...value };
      updated[key] = localized;
    }
  }

  return updated ?? value;
}

function withTimeout(promise, delay, fallback) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(fallback), delay);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function translationPair(to) {
  return { from: to === "en" ? "fa" : "en", to };
}

async function startEngine() {
  const [{ TranslatorBacking }, worker, script, wasm] = await Promise.all([
    import("@mkljczk/bergamot-translator/translator.js"),
    import("@mkljczk/bergamot-translator/worker/translator-worker.js?raw"),
    import("@mkljczk/bergamot-translator/worker/bergamot-translator-worker.js?url"),
    import("@mkljczk/bergamot-translator/worker/bergamot-translator-worker.wasm?url"),
  ]);
  const absoluteAsset = (path) => JSON.stringify(new URL(path, document.baseURI).href);
  const workerSource = worker.default
    .replace("new URL('./bergamot-translator-worker.wasm', self.location)", absoluteAsset(wasm.default))
    .replace("self.importScripts('bergamot-translator-worker.js')", "self.importScripts(" + absoluteAsset(script.default) + ")");
  const workerUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));

  class TranslationModels extends TranslatorBacking {
    async loadModelRegistry() {
      return [...translationStates.keys()].map((language) => {
        const { from, to } = translationPair(language);
        const folder = modelOrigin + from + "-" + to + "/";
        const files = Object.fromEntries(
          Object.entries(modelAssets).map(([type, name]) => [type, { name: folder + name(from + to) }]),
        );
        return { from, to, files };
      });
    }
  }

  const backing = new TranslationModels({ workerUrl, downloadTimeout: 25000 });
  const starting = backing.loadWorker();
  try {
    const connection = await withTimeout(starting, 15000, null);
    if (!connection) {
      void starting.then(({ worker }) => worker.terminate(), () => {});
      throw new Error("Translation worker did not start");
    }
    return { ...connection, backing, models: new Set() };
  } finally {
    URL.revokeObjectURL(workerUrl);
  }
}

async function translateBatch(texts, language) {
  const starting = enginePromise ??= startEngine().catch((error) => {
    enginePromise = undefined;
    throw error;
  });
  const engine = await starting;
  const pair = translationPair(language);

  const run = async () => {
    if (!engine.models.has(language)) {
      const buffers = await engine.backing.getTranslationModel(pair);
      await engine.exports.loadTranslationModel(pair, buffers);
      engine.models.add(language);
    }

    return engine.exports.translate({
      models: [pair],
      texts: texts.map((text) => ({
        text: language === "en"
          ? text.replace(/(?<!\p{L})(?:ریکت|ریاکت|ری‌اکت|ری اکت)(?!\p{L})/gu, "React")
          : text,
        html: false,
        qualityScores: false,
      })),
    });
  };

  const result = await withTimeout(run(), 60000, null);
  if (result) return result;
  engine.worker.terminate();
  if (enginePromise === starting) enginePromise = undefined;
  throw new Error("Translation timed out");
}

async function flushTranslations(state, language) {
  while (state.pending.size) {
    const batch = [...state.pending].slice(0, batchSize);
    const results = await translateBatch(batch, language);

    for (const [index, original] of batch.entries()) {
      const output = results[index]?.target?.text?.trim();
      const translated = output && !needsApiTranslation(output, language) ? output : original;
      state.pending.delete(original);
      state.cache.set(original, translated);
      if (state.cache.size > textCacheSize) state.cache.delete(state.cache.keys().next().value);
    }

    publishTranslations();
  }
}

export function queueApiTranslations(texts, language) {
  const state = translationStates.get(language);
  if (!state || !texts.size || Date.now() < state.retryAt) return Promise.resolve();

  for (const text of texts) {
    if (!state.cache.has(text)) state.pending.add(text);
  }

  if (state.pending.size && !state.work) {
    state.work = flushTranslations(state, language)
      .catch(() => {
        state.pending.clear();
        state.retryAt = Date.now() + 5000;
      })
      .finally(() => { state.work = null; });
  }

  return state.work ?? Promise.resolve();
}

function responseLanguage() {
  const language =
    document.documentElement.lang?.toLowerCase() || "fa";

  return language.startsWith("en") ? "en" : "fa";
}
function translateResponseMessages(data) {
  const language = responseLanguage();
  const pending = new Set();
  readApiText(typeof data === "string" ? data : data?.message, language, pending);
  localizeApiData(data?.errors, language, pending, undefined, "errors");
  return pending.size ? withTimeout(queueApiTranslations(pending, language), 800) : undefined;
}

function warmResponseTranslations(data) {
  const language = responseLanguage();
  const pending = new Set();
  localizeApiData(data, language, pending);
  void queueApiTranslations(new Set([...pending].slice(0, batchSize)), language);
}

const isSignRequest = (url = "") => /^\/?Sign\//i.test(url);

function reportError(error) {
  const { method = "get", baseURL = "", url = "" } = error.config ?? {};
  const status = error.response?.status;
  if (isSignRequest(url) || url.includes("errorHandeling/createError") || status === 401 || axios.isCancel(error)) {
    return;
  }

  const path = url.split(/[?#]/, 1)[0];
  axios.post(apiUrl + "/v2/errorHandeling/createError", {
    phoneNumber: "",
    curl: "curl -X " + method.toUpperCase() + " '" + baseURL + path + "'",
    description: status ? "HTTP " + status : (error.code || "Network error"),
  }).catch(() => {});
}

Api_Client.interceptors.request.use((config) => {
  const token = getItem("token");
  config.headers["Accept-Language"] = responseLanguage();
  if (token && !isSignRequest(config.url)) {
    config.headers.Authorization = "Bearer " + token;
  } else if (!isSignRequest(config.url)) {
    delete config.headers.Authorization;
  }
  return config;
});

Api_Client.interceptors.response.use(
  async (response) => {
    if (response.config.method === "get") {
      warmResponseTranslations(response.data);
    } else {
      await translateResponseMessages(response.data);
    }
    return response;
  },
  async (error) => {
    reportError(error);
    await translateResponseMessages(error.response?.data);
    throw error;
  },
);

export default Api_Client;
