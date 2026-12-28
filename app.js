const synth = window.speechSynthesis;
const supportsSpeech = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const shareApiUrl = document.querySelector('meta[name="voicy-share-api"]')?.content.replace(/\/$/, "") || "";
const maxInlineShareUrlLength = 8000;
const fishPrefetchAhead = 4;
const fishAudioCacheLimit = 7;
const fishPersistentCacheName = "voicy-fish-audio-v1";
const fishPersistentCacheLimit = 40;
const geminiPersistentCacheName = "voicy-gemini-audio-v1";
const geminiVoices = [
  ["Zephyr", "Bright"],
  ["Puck", "Upbeat"],
  ["Charon", "Informative"],
  ["Kore", "Firm"],
  ["Fenrir", "Excitable"],
  ["Leda", "Youthful"],
  ["Orus", "Firm"],
  ["Aoede", "Breezy"],
  ["Callirrhoe", "Easy-going"],
  ["Autonoe", "Bright"],
  ["Enceladus", "Breathy"],
  ["Iapetus", "Clear"],
  ["Umbriel", "Easy-going"],
  ["Algieba", "Smooth"],
  ["Despina", "Smooth"],
  ["Erinome", "Clear"],
  ["Algenib", "Gravelly"],
  ["Rasalgethi", "Informative"],
  ["Laomedeia", "Upbeat"],
  ["Achernar", "Soft"],
  ["Alnilam", "Firm"],
  ["Schedar", "Even"],
  ["Gacrux", "Mature"],
  ["Pulcherrima", "Forward"],
  ["Achird", "Friendly"],
  ["Zubenelgenubi", "Casual"],
  ["Vindemiatrix", "Gentle"],
  ["Sadachbia", "Lively"],
  ["Sadaltager", "Knowledgeable"],
  ["Sulafat", "Warm"],
];
const maxFullExportMinutes = 45;

const elements = {
  textInput: document.querySelector("#textInput"),
  textPreview: document.querySelector("#textPreview"),
  viewModeButton: document.querySelector("#viewModeButton"),
  viewModeIcon: document.querySelector("#viewModeIcon"),
  viewModeLabel: document.querySelector("#viewModeLabel"),
  voiceSelect: document.querySelector("#voiceSelect"),
  voicePickerButton: document.querySelector("#voicePickerButton"),
  voicePickerName: document.querySelector("#voicePickerName"),
  voicePickerMeta: document.querySelector("#voicePickerMeta"),
  voicePickerPanel: document.querySelector("#voicePickerPanel"),
  voiceSearch: document.querySelector("#voiceSearch"),
  voiceSearchClear: document.querySelector("#voiceSearchClear"),
  voiceGroups: document.querySelector("#voiceGroups"),
  voiceSystemGroup: document.querySelector("#voice-system-group"),
  voiceGeminiGroup: document.querySelector("#voice-gemini-group"),
  voiceFishGroup: document.querySelector("#voice-fish-group"),
  voiceSearchStatus: document.querySelector("#voiceSearchStatus"),
  voiceHint: document.querySelector("#voiceHint"),
  fontSelect: document.querySelector("#fontSelect"),
  pasteButton: document.querySelector("#pasteButton"),
  childLockButton: document.querySelector("#childLockButton"),
  childLockIcon: document.querySelector("#childLockIcon"),
  childLockLabel: document.querySelector("#childLockLabel"),
  childLockDialog: document.querySelector("#childLockDialog"),
  childLockBackdrop: document.querySelector("#childLockBackdrop"),
  childLockClose: document.querySelector("#childLockClose"),
  childLockForm: document.querySelector("#childLockForm"),
  childLockTitle: document.querySelector("#childLockTitle"),
  childLockPinLabel: document.querySelector("#childLockPinLabel"),
  childLockPin: document.querySelector("#childLockPin"),
  childLockConfirmField: document.querySelector("#childLockConfirmField"),
  childLockConfirm: document.querySelector("#childLockConfirm"),
  childLockSubmit: document.querySelector("#childLockSubmit"),
  childLockStatus: document.querySelector("#childLockStatus"),
  exportButton: document.querySelector("#exportButton"),
  exportDialog: document.querySelector("#exportDialog"),
  exportBackdrop: document.querySelector("#exportBackdrop"),
  exportClose: document.querySelector("#exportClose"),
  exportSectionButton: document.querySelector("#exportSectionButton"),
  exportSectionHint: document.querySelector("#exportSectionHint"),
  exportAllButton: document.querySelector("#exportAllButton"),
  exportStatus: document.querySelector("#exportStatus"),
  shareButton: document.querySelector("#shareButton"),
  shareDialog: document.querySelector("#shareDialog"),
  shareBackdrop: document.querySelector("#shareBackdrop"),
  shareClose: document.querySelector("#shareClose"),
  shareCloudButton: document.querySelector("#shareCloudButton"),
  shareInlineButton: document.querySelector("#shareInlineButton"),
  shareResult: document.querySelector("#shareResult"),
  shareUrl: document.querySelector("#shareUrl"),
  shareSendButton: document.querySelector("#shareSendButton"),
  shareCopyButton: document.querySelector("#shareCopyButton"),
  shareStatus: document.querySelector("#shareStatus"),
  clearButton: document.querySelector("#clearButton"),
  playButton: document.querySelector("#playButton"),
  playIcon: document.querySelector("#playIcon"),
  playLabel: document.querySelector("#playLabel"),
  stopButton: document.querySelector("#stopButton"),
  rewindButton: document.querySelector("#rewindButton"),
  forwardButton: document.querySelector("#forwardButton"),
  previousSectionButton: document.querySelector("#previousSectionButton"),
  nextSectionButton: document.querySelector("#nextSectionButton"),
  statusText: document.querySelector("#statusText"),
  sectionCount: document.querySelector("#sectionCount"),
  sectionsPanel: document.querySelector("#sectionsPanel"),
  sectionsBackdrop: document.querySelector("#sectionsBackdrop"),
  sectionsClose: document.querySelector("#sectionsClose"),
  sectionsList: document.querySelector("#sectionsList"),
  floatingSectionsButton: document.querySelector("#floatingSectionsButton"),
  floatingSectionCount: document.querySelector("#floatingSectionCount"),
  floatingSettingsButton: document.querySelector("#floatingSettingsButton"),
  floatingSettingsIcon: document.querySelector("#floatingSettingsIcon"),
  floatingSettingsLabel: document.querySelector("#floatingSettingsLabel"),
  settings: document.querySelector("#settings"),
  characterCount: document.querySelector("#characterCount"),
  durationEstimate: document.querySelector("#durationEstimate"),
  progressBar: document.querySelector("#progressBar"),
  player: document.querySelector(".player"),
  speedSlider: document.querySelector("#speedSlider"),
  speedValue: document.querySelector("#speedValue"),
};

const fontStacks = {
  literary: 'Georgia, "Times New Roman", serif',
  modern: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: '"DM Mono", "SFMono-Regular", Consolas, monospace',
  system: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const languageNames = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames([uiLang], { type: "language" })
  : null;

function languageLabel(code = "") {
  const language = code.split(/[-_]/)[0].toLowerCase();
  try {
    return languageNames?.of(language) || code;
  } catch {
    return code;
  }
}

const state = {
  roleMode: false,
  voicePickerRole: null,
  voicePickerTrigger: null,
  roleVoices: Object.create(null),
  roleNames: Object.create(null),
  voices: [],
  voiceChoices: [],
  selectedVoiceKey: "",
  selectedVoice: null,
  fishAvailable: false,
  geminiAvailable: false,
  fishAudio: null,
  cloudLoading: false,
  fishAudioCache: new Map(),
  fishControllers: new Set(),
  fishObjectUrl: "",
  rate: 1,
  queue: [],
  queueIndex: 0,
  currentWord: 0,
  totalWords: 0,
  seekWord: null,
  resumeWord: 0,
  lastSavedWord: -1,
  readMode: false,
  activeSection: -1,
  speaking: false,
  paused: false,
  exporting: false,
  childLocked: false,
  session: 0,
};

let preparedShare = null;
let voiceSearchTimer = null;
let lastHapticRate = null;
let lastWordScrollAt = 0;

const storage = {
  get(key, fallback = "") {
    try {
      return localStorage.getItem(`voicy:${key}`) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`voicy:${key}`, value);
    } catch {
      // The app still works when storage is disabled.
    }
    scheduleLibrarySave(key);
  },
  remove(key) {
    try {
      localStorage.removeItem(`voicy:${key}`);
    } catch {
      // The app still works when storage is disabled.
    }
    scheduleLibrarySave(key);
  },
};

function pluralize(number, forms) {
  if (uiLang === "en") return number === 1 ? forms[0] : forms[2];
  const mod10 = number % 10;
  const mod100 = number % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

function isCloudVoice(voice = state.selectedVoice) {
  return voice?.provider === "fish" || voice?.provider === "gemini";
}

function cloudProviderLabel(voice = state.selectedVoice) {
  return voice?.provider === "gemini" ? "Gemini" : "Fish Audio";
}

function getSections(text) {
  return getDisplaySections(text).map((section) => section.replace(/\s+/g, " "));
}

function getDisplaySections(text) {
  if (state.roleMode) return parseRoles(text).map((turn) => turn.text);
  return text
    .trim()
    .split(/\n\s*\n+/)
    .map((section) => section.trim())
    .filter((section) => hasSpeakableText(normalizeForSpeech(section)));
}

function hasSpeakableText(text) {
  return /[\p{L}\p{N}]/u.test(text);
}

function normalizeForSpeech(text) {
  return text
    .replace(/&(?:bsol|backslash);|&#0*92;|&#x0*5c;/giu, "")
    .replace(/[\\＼﹨⧵∖]/gu, "")
    .replace(/["'“”«»„‟‹›`]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function bytesToBase64Url(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function base64UrlToBytes(value) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function compressText(text) {
  if (!("CompressionStream" in window)) throw new Error(t("Этот браузер не поддерживает сжатие ссылок"));
  const stream = new Blob([new TextEncoder().encode(text)])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function decompressText(bytes) {
  if (!("DecompressionStream" in window)) throw new Error(t("Этот браузер не поддерживает распаковку ссылки"));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new TextDecoder().decode(await new Response(stream).arrayBuffer());
}

async function encryptBytes(bytes) {
  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["encrypt"]);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
  const packet = new Uint8Array(1 + iv.length + ciphertext.length);
  packet[0] = 1;
  packet.set(iv, 1);
  packet.set(ciphertext, 13);
  return { packet, rawKey };
}

async function decryptBytes(packet, rawKey) {
  if (packet.length < 30 || packet[0] !== 1) throw new Error(t("Неизвестный формат зашифрованной ссылки"));
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: packet.slice(1, 13) },
    key,
    packet.slice(13),
  );
  return new Uint8Array(plaintext);
}

function baseShareUrl() {
  const url = new URL(window.location.href);
  url.search = "";
  if (uiLang === "ru") url.searchParams.set("lang", "ru");
  url.hash = "";
  return url;
}

// Versioned payloads keep legacy text-only links readable.
function shareVoice(voice) {
  if (!voice || typeof voice.id !== "string" || voice.id.length > 512) return null;
  if (!["system", "fish", "gemini"].includes(voice.provider)) return null;
  if (voice.provider === "fish" && !/^[a-f0-9]{32}$/i.test(voice.id)) return null;
  if (voice.provider === "gemini" && !geminiVoices.some(([id]) => id === voice.id)) return null;
  return {
    provider: voice.provider, id: voice.id, key: `${voice.provider}:${voice.id}`,
    name: String(voice.name || voice.id).slice(0, 160),
    lang: String(voice.lang || "").slice(0, 40), meta: String(voice.meta || "").slice(0, 240),
  };
}

function buildSharePayload() {
  const settings = {};
  const included = (id) => document.querySelector(id).checked;
  const roles = [...new Set(parseRoles(elements.textInput.value).map((turn) => turn.role))];
  if (included("#shareRate")) settings.rate = state.rate;
  if (included("#shareFont")) settings.font = elements.fontSelect.value;
  if (included("#shareRoleMode")) {
    settings.roleMode = state.roleMode;
    if (state.roleMode) settings.roleNames = Object.fromEntries(roles.map((role) => [role, state.roleNames[role] || role]));
  }
  if (included("#shareVoices")) {
    settings.voice = shareVoice(state.selectedVoice);
    if (state.roleMode) settings.roleVoices = Object.fromEntries(roles.map((role) => [role, shareVoice(voiceForItem({ role }))]));
  }
  if (included("#sharePosition")) settings.startWord = Number(document.querySelector("#shareStart").value) || 0;
  const activeEntry = library.entries.find(entry => entry.id === library.activeId);
  const name = activeEntry ? libraryEntryTitle(activeEntry).slice(0, 120) : "";
  return JSON.stringify({ version: 2, name, text: elements.textInput.value, settings });
}

function decodeSharePayload(value, version) {
  if (version !== "2") return { text: value, settings: {} };
  const payload = JSON.parse(value);
  if (payload?.version !== 2 || typeof payload.text !== "string" || !payload.settings || typeof payload.settings !== "object") {
    throw new Error(t("Некорректный формат общей ссылки"));
  }
  return { ...payload, name: typeof payload.name === "string" ? payload.name.trim().slice(0, 120) : "" };
}

function applySharedSettings(settings, text) {
  if (typeof settings.roleMode === "boolean") storage.set("roleMode", String(settings.roleMode));
  if (Number.isFinite(settings.rate) && settings.rate >= 1 && settings.rate <= 4) storage.set("rate", String(settings.rate));
  if (typeof settings.font === "string" && Object.hasOwn(fontStacks, settings.font)) storage.set("font", settings.font);
  const voice = shareVoice(settings.voice);
  if (voice) {
    storage.set("voice", voice.key);
    storage.set("voiceChoice", JSON.stringify(voice));
  }
  const roles = [...new Set(parseRoles(text).map((turn) => turn.role))];
  for (const field of ["roleVoices", "roleNames"]) {
    if (!settings[field] || typeof settings[field] !== "object" || Array.isArray(settings[field])) continue;
    const values = Object.create(null);
    for (const role of roles) {
      if (!Object.hasOwn(settings[field], role)) continue;
      const value = field === "roleVoices" ? shareVoice(settings[field][role])
        : typeof settings[field][role] === "string" ? settings[field][role].slice(0, 80) : null;
      if (value) values[role] = value;
    }
    storage.set(field, JSON.stringify(values));
  }
}

function invalidatePreparedShare() {
  preparedShare = null;
  elements.shareUrl.value = "";
  elements.shareResult.hidden = true;
  document.querySelector("#shareStartField").hidden = !document.querySelector("#sharePosition").checked;
  setShareStatus();
}

function setShareStatus(message = "", type = "") {
  elements.shareStatus.textContent = message;
  elements.shareStatus.className = `share-status${type ? ` ${type}` : ""}`;
}

function setShareBusy(busy) {
  elements.shareCloudButton.disabled = busy || !shareApiUrl;
  elements.shareInlineButton.disabled = busy;
  elements.shareClose.disabled = busy;
  document.querySelector("#shareSettings").disabled = busy;
}

function openShareDialog() {
  if (state.childLocked) return;
  if (!elements.textInput.value.trim()) {
    updatePlayer("idle", t("Сначала вставь текст"));
    return;
  }
  const start = document.querySelector("#shareStart");
  const word = state.speaking ? state.currentWord : state.resumeWord;
  start.replaceChildren(new Option(t`Текущая позиция · ${timeForWord(word)}`, String(word)));
  for (const section of createQueue(elements.textInput.value).sections) {
    start.add(new Option(t`Раздел ${section.index + 1} · ${section.preview}`, String(section.startWord)));
  }
  preparedShare = null;
  elements.shareResult.hidden = true;
  elements.shareUrl.value = "";
  setShareStatus(shareApiUrl ? "" : t("Короткая ссылка станет доступна после подключения Cloudflare Worker."));
  elements.shareBackdrop.hidden = false;
  elements.shareDialog.hidden = false;
  elements.shareCloudButton.disabled = !shareApiUrl;
  elements.shareClose.focus();
}

function closeShareDialog() {
  if (elements.shareClose.disabled) return;
  elements.shareBackdrop.hidden = true;
  elements.shareDialog.hidden = true;
  setShareStatus();
}

function prepareShareUrl(url, title) {
  preparedShare = { url, title };
  elements.shareUrl.value = url;
  elements.shareResult.hidden = false;
}

async function copyPreparedShare() {
  if (!preparedShare) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(preparedShare.url);
    } else {
      elements.shareUrl.focus();
      elements.shareUrl.select();
      elements.shareUrl.setSelectionRange(0, preparedShare.url.length);
      if (!document.execCommand("copy")) throw new Error();
    }
    setShareStatus(t("Ссылка скопирована в буфер обмена."), "success");
  } catch {
    elements.shareUrl.focus();
    elements.shareUrl.select();
    setShareStatus(t("Выделил ссылку — нажми «Копировать» в меню браузера."));
  }
}

async function sendPreparedShare() {
  if (!preparedShare) return;
  if (navigator.share) {
    try {
      await navigator.share(preparedShare);
      setShareStatus(t("Ссылка отправлена."), "success");
      return;
    } catch (error) {
      if (error?.name === "AbortError") {
        setShareStatus(t("Отправка отменена."));
        return;
      }
      setShareStatus(t("Меню отправки не открылось — ссылку можно скопировать ниже."));
      return;
    }
  }

  await copyPreparedShare();
}

async function presentShareUrl(url, title) {
  prepareShareUrl(url, title);
  setShareStatus(t("Ссылка готова. Можно отправить или скопировать."), "success");
  await sendPreparedShare();
}

async function createInlineShare() {
  setShareBusy(true);
  setShareStatus(t("Сжимаю текст…"));
  try {
    const compressed = await compressText(buildSharePayload());
    const url = baseShareUrl();
    url.hash = new URLSearchParams({ v: "2", text: bytesToBase64Url(compressed) }).toString();
    if (url.href.length > maxInlineShareUrlLength) {
      throw new Error(t`После сжатия ссылка занимает ${url.href.length.toLocaleString(uiLang)} символов. Используй короткую ссылку.`);
    }
    await presentShareUrl(url.href, t("Текст в Voicy"));
  } catch (error) {
    setShareStatus(error.message || t("Не удалось создать ссылку"), "error");
  } finally {
    setShareBusy(false);
  }
}

async function createCloudShare() {
  if (!shareApiUrl) return;
  setShareBusy(true);
  setShareStatus(t("Сжимаю и шифрую текст…"));
  try {
    const compressed = await compressText(buildSharePayload());
    const { packet, rawKey } = await encryptBytes(compressed);
    const response = await fetch(`${shareApiUrl}/shares`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: bytesToBase64Url(packet) }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.id) throw new Error(result.error || t("Cloudflare не сохранил текст"));

    const url = baseShareUrl();
    url.searchParams.set("share", result.id);
    url.hash = new URLSearchParams({ v: "2", key: bytesToBase64Url(rawKey) }).toString();
    await presentShareUrl(url.href, t("Зашифрованный текст в Voicy"));
  } catch (error) {
    setShareStatus(error.message || t("Не удалось создать короткую ссылку"), "error");
  } finally {
    setShareBusy(false);
  }
}

async function loadSharedTextFromUrl() {
  if (window.location.hash.startsWith("#text=")) {
    const encodedText = window.location.hash.slice("#text=".length);
    let text = encodedText;
    try {
      text = decodeURIComponent(encodedText);
    } catch {
      // Keep malformed percent sequences as literal text instead of rejecting the whole link.
    }
    return { text, name: "", settings: {} };
  }

  const hash = new URLSearchParams(window.location.hash.slice(1));
  const cloudId = new URLSearchParams(window.location.search).get("share");

  if (!hash.has("v") && hash.has("text")) {
    return {
      text: hash.get("text") || "",
      name: (hash.get("name") || "").trim().slice(0, 120),
      settings: {},
    };
  }

  if (cloudId) {
    if (!shareApiUrl) throw new Error(t("Cloudflare API ещё не подключён"));
    const keyValue = hash.get("key");
    if (!keyValue) throw new Error(t("В короткой ссылке отсутствует ключ расшифровки"));
    const response = await fetch(`${shareApiUrl}/shares/${encodeURIComponent(cloudId)}`);
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.data) throw new Error(result.error || t("Текст не найден или уже удалён"));
    const compressed = await decryptBytes(base64UrlToBytes(result.data), base64UrlToBytes(keyValue));
    return decodeSharePayload(await decompressText(compressed), hash.get("v"));
  }

  if (["1", "2"].includes(hash.get("v")) && hash.get("text")) {
    return decodeSharePayload(await decompressText(base64UrlToBytes(hash.get("text"))), hash.get("v"));
  }

  return null;
}

function splitLongPart(part, maxLength) {
  if (part.length <= maxLength) return [part];

  const chunks = [];
  let rest = part;
  while (rest.length > maxLength) {
    const window = rest.slice(0, maxLength + 1);
    const splitAt = Math.max(window.lastIndexOf(", "), window.lastIndexOf(" "));
    const safeSplit = splitAt > maxLength * 0.55 ? splitAt + 1 : maxLength;
    chunks.push(rest.slice(0, safeSplit).trim());
    rest = rest.slice(safeSplit).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

function splitMixedLanguageParts(text) {
  const latinPhrasePattern = /[A-Za-z][A-Za-z0-9'’\-]*(?:\s+[A-Za-z][A-Za-z0-9'’\-]*)*/g;
  const parts = [];
  let cursor = 0;

  for (const match of text.matchAll(latinPhrasePattern)) {
    const latinWords = match[0].match(/[A-Za-z]+/g) || [];
    const needsEnglishContext = latinWords.some((word) => word.length >= 8);
    if (!needsEnglishContext) continue;

    if (match.index > cursor) {
      const precedingText = text.slice(cursor, match.index).trim();
      if (precedingText) parts.push({ text: precedingText, language: null });
    }
    parts.push({ text: match[0].trim(), language: "en" });
    cursor = match.index + match[0].length;
  }

  if (!parts.length) return [{ text: text.trim(), language: null }];
  const remainingText = text.slice(cursor).trim();
  if (remainingText) parts.push({ text: remainingText, language: null });
  return parts;
}

function createQueue(text) {
  const turns = state.roleMode ? parseRoles(text) : [];
  const sections = getSections(text);
  let wordCursor = 0;
  const sectionData = [];
  const queue = sections.flatMap((section, sectionIndex) => {
    const sectionStartWord = wordCursor;
    const spokenSection = normalizeForSpeech(section);
    const sentences = spokenSection.match(/[^.!?…]+(?:[.!?…]+[”»"']*|$)/gu) || [spokenSection];
    const parts = sentences.flatMap((sentence) => (
      splitMixedLanguageParts(sentence.trim()).flatMap((part) => (
        splitLongPart(part.text, 220).map((chunk) => ({ text: chunk, language: part.language }))
      ))
    )).filter((part) => hasSpeakableText(part.text));
    const items = parts.map((part) => {
      const wordCount = part.text.match(/\S+/g)?.length || 0;
      const item = {
        text: part.text,
        language: part.language,
        role: turns[sectionIndex]?.role || null,
        sectionIndex,
        sectionTotal: sections.length,
        startWord: wordCursor,
        endWord: wordCursor + wordCount,
      };
      wordCursor += wordCount;
      return item;
    });
    sectionData.push({
      index: sectionIndex,
      startWord: sectionStartWord,
      preview: section.slice(0, 90),
    });
    return items;
  });
  return { queue, sections: sectionData, totalWords: wordCursor };
}

function createCloudQueue(text) {
  const turns = state.roleMode ? parseRoles(text) : [];
  const sections = getSections(text);
  let wordCursor = 0;
  const queue = [];

  sections.forEach((section, sectionIndex) => {
    const spokenSection = normalizeForSpeech(section);
    const sentences = spokenSection.match(/[^.!?…]+(?:[.!?…]+|$)/gu) || [spokenSection];
    const chunks = [];
    let chunk = "";
    let chunkLanguage = null;

    const parts = sentences.flatMap((sentence) => (
      splitMixedLanguageParts(sentence.trim()).flatMap((part) => (
        splitLongPart(part.text, 1_800).map((textPart) => ({ text: textPart, language: part.language }))
      ))
    )).filter((part) => hasSpeakableText(part.text));

    parts.forEach((part) => {
      if (chunk && (chunkLanguage !== part.language || `${chunk} ${part.text}`.length > 1_800)) {
        chunks.push({ text: chunk, language: chunkLanguage });
        chunk = part.text;
        chunkLanguage = part.language;
      } else {
        chunk = chunk ? `${chunk} ${part.text}` : part.text;
        chunkLanguage = part.language;
      }
    });
    if (chunk) chunks.push({ text: chunk, language: chunkLanguage });

    chunks.forEach((part) => {
      const wordCount = part.text.match(/\S+/g)?.length || 0;
      queue.push({
        text: part.text,
        language: part.language,
        role: turns[sectionIndex]?.role || null,
        sectionIndex,
        sectionTotal: sections.length,
        startWord: wordCursor,
        endWord: wordCursor + wordCount,
      });
      wordCursor += wordCount;
    });
  });

  return { queue, totalWords: wordCursor };
}

function formatTime(seconds) {
  const rounded = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(rounded / 60);
  const remainder = rounded % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function fingerprint(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${text.length}:${hash >>> 0}`;
}

function timeForWord(word) {
  return formatTime(word / (2.5 * state.rate));
}

function loadSavedPosition(text, totalWords) {
  try {
    const saved = JSON.parse(storage.get("position", "null"));
    if (!saved || saved.fingerprint !== fingerprint(text)) return 0;
    return Math.max(0, Math.min(Number(saved.word) || 0, Math.max(0, totalWords - 1)));
  } catch {
    return 0;
  }
}

function savePosition(word, force = false) {
  const safeWord = Math.max(0, Math.min(Math.round(word), Math.max(0, state.totalWords - 1)));
  state.resumeWord = safeWord;
  if (!force && Math.abs(safeWord - state.lastSavedWord) < 5) return;
  storage.set("position", JSON.stringify({
    fingerprint: fingerprint(elements.textInput.value),
    word: safeWord,
  }));
  state.lastSavedWord = safeWord;
}

function resetSavedPosition() {
  state.resumeWord = 0;
  state.lastSavedWord = -1;
  state.currentWord = 0;
  storage.remove("position");
}

function closeSections() {
  elements.sectionsPanel.hidden = true;
  elements.sectionsBackdrop.hidden = true;
  elements.sectionCount.setAttribute("aria-expanded", "false");
  elements.floatingSectionsButton.setAttribute("aria-expanded", "false");
}

function renderTextPreview(text, plan = createQueue(text)) {
  const sections = getDisplaySections(text);
  const turns = state.roleMode ? parseRoles(text) : [];
  const commentKeys = sectionCommentKeys(sections, turns);
  const comments = activeLibraryEntry()?.sectionComments;
  elements.textPreview.innerHTML = "";

  if (!sections.length) {
    const empty = document.createElement("p");
    empty.className = "preview-empty";
    empty.textContent = t("Текст пока пуст. Нажми «Редактировать» или «Вставить текст».");
    elements.textPreview.append(empty);
    return;
  }

  sections.forEach((section, index) => {
    const paragraph = document.createElement("div");
    const copy = document.createElement("span");
    const actions = document.createElement("span");
    const copyButton = document.createElement("button");
    const contextButton = document.createElement("button");
    const playButton = document.createElement("button");
    const commentButton = document.createElement("button");
    const sectionData = plan.sections[index];
    paragraph.className = "preview-section";
    paragraph.dataset.sectionIndex = String(index);
    paragraph.dataset.sectionNumber = String(index + 1).padStart(2, "0");
    paragraph.dataset.startWord = String(sectionData?.startWord || 0);
    paragraph.dataset.commentKey = commentKeys[index];
    paragraph.tabIndex = 0;
    copy.className = "preview-copy";
    copy.textContent = section;
    actions.className = "preview-actions";
    copyButton.type = "button";
    copyButton.className = "preview-action-button preview-copy-button";
    copyButton.dataset.copyMode = "text";
    copyButton.setAttribute("aria-label", t`Копировать текст раздела ${index + 1}`);
    copyButton.textContent = t("⧉ Копировать");
    contextButton.type = "button";
    contextButton.className = "preview-action-button preview-copy-button";
    contextButton.dataset.copyMode = "context";
    contextButton.setAttribute("aria-label", t`Копировать раздел ${index + 1} с номером и контекстом`);
    contextButton.textContent = t("# С контекстом");
    playButton.type = "button";
    playButton.className = "preview-action-button preview-play-button";
    playButton.dataset.sectionIndex = String(index);
    playButton.dataset.startWord = String(sectionData?.startWord || 0);
    playButton.setAttribute("aria-label", t`Озвучить раздел ${index + 1} с начала`);
    playButton.textContent = t("▶ Озвучить раздел");
    commentButton.type = "button";
    commentButton.className = "preview-action-button preview-comment-toggle";
    commentButton.setAttribute("aria-expanded", "false");
    commentButton.textContent = commentButtonLabel(comments?.[commentKeys[index]]);
    if (state.roleMode) {
      const roleLabel = document.createElement("strong");
      roleLabel.className = "preview-role";
      roleLabel.textContent = state.roleNames[turns[index]?.role] || turns[index]?.role;
      paragraph.append(roleLabel);
    }
    actions.append(copyButton, contextButton, playButton, commentButton);
    paragraph.append(copy, actions);
    elements.textPreview.append(paragraph);
  });
}

function sectionCommentKeys(sections, turns) {
  const seen = new Map();
  return sections.map((section, index) => {
    const key = fingerprint(JSON.stringify([turns[index]?.role || "", section]));
    const occurrence = (seen.get(key) || 0) + 1;
    seen.set(key, occurrence);
    return `${key}:${occurrence}`;
  });
}

function commentButtonLabel(value) {
  return value?.trim() ? t("✎ Комментарий") : t("＋ Комментарий");
}

function closeSectionComment() {
  const panel = elements.textPreview.querySelector(".preview-comment");
  if (!panel) return;
  panel.closest(".preview-section").querySelector(".preview-comment-toggle")
    .setAttribute("aria-expanded", "false");
  panel.remove();
}

function textWithSectionComments(entry, commentsOnly = false) {
  const source = elements.textInput.value;
  const sections = getDisplaySections(source);
  const turns = state.roleMode ? parseRoles(source) : [];
  const notes = sectionCommentKeys(sections, turns).flatMap((key, index) => {
    const comment = entry.sectionComments?.[key]?.trim();
    if (!comment) return [];
    const words = sections[index].replace(/\s+/gu, " ");
    const excerpt = words.length > 100 ? `${words.slice(0, 100).trimEnd()}…` : words;
    return [`${t`Раздел ${index + 1}`} · «${excerpt}»\n${comment}`];
  });
  if (!notes.length) return commentsOnly ? "" : source;
  const appendix = [t("Комментарии к разделам"), ...notes].join("\n\n");
  return commentsOnly ? appendix : `${source}\n\n${appendix}`;
}

function updateWorkspaceCopy() {
  document.querySelector("#workspaceCopy").hidden = state.childLocked || !elements.textInput.value.trim();
  document.querySelector("#workspaceCopyStatus").textContent = "";
}

async function copyTextWithComments(status, { entry = activeLibraryEntry(), section, commentsOnly = false } = {}) {
  if (state.childLocked || !entry || entry !== activeLibraryEntry() || !elements.textInput.value.trim()) return;
  const comment = section && entry.sectionComments?.[section.dataset.commentKey]?.trim();
  const text = section
    ? (comment ? [section.querySelector(".preview-copy").textContent, `${t("Комментарий к разделу")}:\n${comment}`].join("\n\n") : "")
    : textWithSectionComments(entry, commentsOnly);
  if (!text) {
    status.textContent = t("Пока нет комментариев");
    return;
  }
  try {
    await writePreviewClipboard(text);
    if (entry === activeLibraryEntry()) status.textContent = t("✓ Скопировано");
  } catch {
    if (entry === activeLibraryEntry()) status.textContent = t("Не удалось скопировать текст с комментариями");
  }
}

function toggleSectionComment(section, button) {
  const wasOpen = button.getAttribute("aria-expanded") === "true";
  closeSectionComment();
  const entry = activeLibraryEntry();
  if (wasOpen || state.childLocked || !entry) return;

  const key = section.dataset.commentKey;
  const panel = document.createElement("div");
  panel.className = "preview-comment";
  const label = document.createElement("label");
  label.htmlFor = "sectionCommentInput";
  label.textContent = t("Комментарий к разделу");
  const input = document.createElement("textarea");
  input.id = label.htmlFor;
  input.rows = 3;
  input.value = entry.sectionComments?.[key] || "";
  const copySection = document.createElement("button");
  copySection.type = "button";
  copySection.className = "preview-action-button";
  copySection.textContent = t("Скопировать раздел с комментарием");
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  panel.append(label, input, copySection, status);
  section.append(panel);
  button.setAttribute("aria-expanded", "true");

  input.addEventListener("input", () => {
    if (state.childLocked || entry !== activeLibraryEntry()) return;
    entry.sectionComments ??= {};
    if (input.value.trim()) entry.sectionComments[key] = input.value;
    else delete entry.sectionComments[key];
    saveLibraryEntry();
    button.textContent = commentButtonLabel(input.value);
    status.textContent = "";
  });
  copySection.addEventListener("click", () => copyTextWithComments(status, { entry, section }));
  input.focus({ preventScroll: true });
}

async function writePreviewClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const fallback = document.createElement("textarea");
  fallback.value = text;
  fallback.setAttribute("readonly", "");
  fallback.style.position = "fixed";
  fallback.style.opacity = "0";
  document.body.append(fallback);
  fallback.select();
  const copied = document.execCommand("copy");
  fallback.remove();
  if (!copied) throw new Error("copy failed");
}

function voiceProviderName(voice) {
  if (voice?.provider === "fish") return "Fish";
  if (voice?.provider === "gemini") return "Gemini";
  return voice ? t("Системный") : "";
}

function closeVoiceIdPanels(except = null) {
  document.querySelectorAll(".voice-id-control").forEach((control) => {
    if (control === except) return;
    control.querySelector(".voice-id-panel").hidden = true;
    control.querySelector(".voice-id-trigger").setAttribute("aria-expanded", "false");
    control.querySelector(".voice-id-trigger small").textContent = t("Показать ID");
  });
}

function setupVoiceIdControl(control, getVoice) {
  const trigger = control.querySelector(".voice-id-trigger");
  const panel = control.querySelector(".voice-id-panel");
  const provider = control.querySelector(".voice-id-provider");
  const value = control.querySelector(".voice-id-value");
  const copy = control.querySelector(".voice-id-copy");
  const refresh = () => {
    const voice = getVoice();
    provider.textContent = voiceProviderName(voice);
    provider.hidden = !voice;
    value.textContent = voice?.id || t("Сначала выбери голос");
    copy.disabled = !voice?.id;
    copy.textContent = t("Копировать ID");
  };

  trigger.addEventListener("click", () => {
    const willOpen = panel.hidden;
    closeVoiceIdPanels(willOpen ? control : null);
    refresh();
    panel.hidden = !willOpen;
    trigger.setAttribute("aria-expanded", String(willOpen));
    trigger.setAttribute("aria-label", t(willOpen ? "Скрыть ID выбранного голоса" : "Показать ID выбранного голоса"));
    trigger.querySelector("small").textContent = t(willOpen ? "Скрыть ID" : "Показать ID");
  });
  copy.addEventListener("click", async () => {
    const id = getVoice()?.id;
    if (!id) return;
    try {
      await writePreviewClipboard(id);
      copy.textContent = t("ID скопирован");
      navigator.vibrate?.(8);
    } catch {
      copy.textContent = t("Не удалось скопировать ID");
    }
    window.setTimeout(() => {
      if (copy.isConnected) copy.textContent = t("Копировать ID");
    }, 1600);
  });
  refresh();
  return refresh;
}

let voiceIdControlSequence = 0;

function createVoiceIdControl(getVoice) {
  const control = document.createElement("div");
  const trigger = document.createElement("button");
  const label = document.createElement("span");
  const hint = document.createElement("small");
  const panel = document.createElement("div");
  const provider = document.createElement("span");
  const value = document.createElement("code");
  const copy = document.createElement("button");
  const panelId = `roleVoiceIdPanel-${++voiceIdControlSequence}`;

  control.className = "voice-id-control";
  trigger.type = "button";
  trigger.className = "voice-id-trigger";
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", panelId);
  trigger.setAttribute("aria-label", t("Показать ID выбранного голоса"));
  label.textContent = t("Голос");
  hint.textContent = t("Показать ID");
  trigger.append(label, hint);
  panel.className = "voice-id-panel";
  panel.id = panelId;
  panel.hidden = true;
  provider.className = "voice-id-provider";
  value.className = "voice-id-value";
  copy.type = "button";
  copy.className = "voice-id-copy";
  copy.textContent = t("Копировать ID");
  panel.append(provider, value, copy);
  control.append(trigger, panel);
  setupVoiceIdControl(control, getVoice);
  return control;
}

const refreshMainVoiceId = setupVoiceIdControl(
  document.querySelector("#voiceIdControl"),
  () => state.selectedVoice,
);

async function copyPreviewSection(section, button) {
  const text = section.querySelector(".preview-copy")?.textContent.trim() || "";
  if (!text) return;
  const sectionNumber = Number(section.dataset.sectionIndex) + 1;
  const sectionTotal = elements.textPreview.querySelectorAll(".preview-section").length;
  const role = section.querySelector(".preview-role")?.textContent.trim();
  const context = [t`Контекст из Voicy — раздел ${sectionNumber} из ${sectionTotal}${role ? `, ${role}` : ""}:`, "", text].join("\n");
  const originalLabel = button.textContent;
  try {
    await writePreviewClipboard(button.dataset.copyMode === "context" ? context : text);
    button.textContent = t("✓ Скопировано");
    navigator.vibrate?.(8);
  } catch {
    button.textContent = t("Не удалось");
  }
  window.setTimeout(() => {
    if (button.isConnected) button.textContent = originalLabel;
  }, 1600);
}

function resetTrackedWords(section) {
  const copy = section?.querySelector(".preview-copy");
  if (copy?.querySelector(".preview-word")) copy.textContent = copy.textContent;
}

function prepareTrackedWords(section) {
  const copy = section?.querySelector(".preview-copy");
  if (!copy || copy.querySelector(".preview-word")) return;
  const fragment = document.createDocumentFragment();
  let wordIndex = 0;
  (copy.textContent.match(/\s+|\S+/g) || []).forEach((token) => {
    if (/^\s+$/u.test(token)) {
      fragment.append(document.createTextNode(token));
      return;
    }
    const word = document.createElement("span");
    word.className = "preview-word";
    word.dataset.wordIndex = String(wordIndex);
    word.textContent = token;
    fragment.append(word);
    wordIndex += 1;
  });
  copy.replaceChildren(fragment);
}

function highlightCurrentWord(globalWord, shouldScroll = false) {
  const section = elements.textPreview.querySelector(".preview-section.active");
  if (!section) return;
  prepareTrackedWords(section);
  const offset = Math.max(0, Math.round(globalWord) - Number(section.dataset.startWord || 0));
  const words = section.querySelectorAll(".preview-word");
  const word = words[Math.min(offset, Math.max(0, words.length - 1))];
  const previous = section.querySelector(".preview-word.current-word");
  if (!word || previous === word) return;
  previous?.classList.remove("current-word");
  word.classList.add("current-word");

  if (!shouldScroll || !state.readMode) return;
  const rect = word.getBoundingClientRect();
  const now = Date.now();
  const outsideReadingZone = rect.top < window.innerHeight * 0.24 || rect.bottom > window.innerHeight * 0.68;
  if (outsideReadingZone && now - lastWordScrollAt > 450) {
    lastWordScrollAt = now;
    const targetTop = window.scrollY + rect.top - (window.innerHeight * 0.42);
    window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  }
}

function highlightSection(sectionIndex, shouldScroll = false, scrollBehavior = "smooth") {
  const previousSection = elements.textPreview.querySelector(".preview-section.active");
  const section = elements.textPreview.querySelector(`[data-section-index="${sectionIndex}"]`);
  if (previousSection && previousSection !== section) {
    previousSection.classList.remove("active");
    resetTrackedWords(previousSection);
  }
  state.activeSection = section ? sectionIndex : -1;
  markActiveSectionInList();
  updateSectionSkipButtons();
  if (!section) return;
  section.classList.add("active");
  prepareTrackedWords(section);
  if (shouldScroll) {
    window.requestAnimationFrame(() => {
      const targetTop = window.scrollY + section.getBoundingClientRect().top - (window.innerHeight * 0.32);
      window.scrollTo({ top: Math.max(0, targetTop), behavior: scrollBehavior });
    });
  }
}

function markActiveSectionInList(shouldScroll = false) {
  elements.sectionsList.querySelector(".section-jump.active")?.classList.remove("active");
  elements.sectionsList.querySelector('[aria-current="true"]')?.removeAttribute("aria-current");
  const activeButton = elements.sectionsList.querySelector(`[data-section-index="${state.activeSection}"]`);
  if (!activeButton) return;
  activeButton.classList.add("active");
  activeButton.setAttribute("aria-current", "true");
  if (shouldScroll) {
    window.requestAnimationFrame(() => {
      elements.sectionsList.scrollTop = Math.max(
        0,
        activeButton.offsetTop - ((elements.sectionsList.clientHeight - activeButton.offsetHeight) / 2),
      );
    });
  }
}

function setReadMode(enabled, shouldFocus = false) {
  if (state.childLocked && !enabled) return;
  state.readMode = Boolean(enabled);
  elements.textInput.hidden = state.readMode;
  elements.textPreview.hidden = !state.readMode;
  elements.viewModeButton.setAttribute("aria-pressed", String(state.readMode));
  elements.viewModeIcon.textContent = state.readMode ? "✎" : "Aa";
  elements.viewModeLabel.textContent = state.readMode ? t("Редактировать") : t("Читать");
  storage.set("readMode", String(state.readMode));
  if (!state.readMode && shouldFocus) elements.textInput.focus();
}

function openSections() {
  if (elements.sectionCount.disabled) return;
  elements.sectionsPanel.hidden = false;
  elements.sectionsBackdrop.hidden = false;
  elements.sectionCount.setAttribute("aria-expanded", "true");
  elements.floatingSectionsButton.setAttribute("aria-expanded", "true");
  markActiveSectionInList(true);
  elements.sectionsClose.focus();
}

function renderSections(plan) {
  elements.sectionsList.innerHTML = "";
  closeSections();
  elements.sectionCount.disabled = !plan.sections.length;
  elements.floatingSectionsButton.hidden = !plan.sections.length;
  elements.floatingSectionCount.textContent = String(plan.sections.length);

  plan.sections.forEach((section) => {
    const button = document.createElement("button");
    const seconds = section.startWord / (2.5 * state.rate);
    const time = document.createElement("span");
    const copy = document.createElement("span");
    button.type = "button";
    button.className = "section-jump";
    button.dataset.startWord = String(section.startWord);
    button.dataset.sectionIndex = String(section.index);
    time.className = "section-time";
    time.textContent = formatTime(seconds);
    copy.className = "section-copy";
    copy.textContent = section.preview;
    button.append(time, copy);
    button.setAttribute("aria-label", t`Раздел ${section.index + 1}, ${formatTime(seconds)}: ${section.preview}`);
    elements.sectionsList.append(button);
  });
  markActiveSectionInList();
  updateSectionSkipButtons(plan);
}

function getCurrentSectionIndex(plan) {
  if (!plan.sections.length) return -1;
  if (state.activeSection >= 0 && state.activeSection < plan.sections.length) return state.activeSection;

  const currentWord = state.speaking ? state.currentWord : state.resumeWord;
  let currentSection = 0;
  plan.sections.forEach((section) => {
    if (section.startWord <= currentWord) currentSection = section.index;
  });
  return currentSection;
}

function updateSectionSkipButtons(plan = createQueue(elements.textInput.value)) {
  const currentSection = getCurrentSectionIndex(plan);
  elements.previousSectionButton.disabled = currentSection <= 0;
  elements.nextSectionButton.disabled = currentSection < 0 || currentSection >= plan.sections.length - 1;
}

function jumpToAdjacentSection(direction) {
  const plan = createQueue(elements.textInput.value);
  const currentSection = getCurrentSectionIndex(plan);
  const targetSection = plan.sections[currentSection + direction];
  if (!targetSection) return;

  setReadMode(true);
  highlightSection(targetSection.index, true, "auto");
  startSpeech(targetSection.startWord);
}

function updateFloatingSettingsButton() {
  const settingsTop = elements.settings.getBoundingClientRect().top;
  const settingsBelow = settingsTop > window.innerHeight - 24;
  const showScrollTop = !settingsBelow && window.scrollY > 180;
  const showSettings = settingsBelow && !state.childLocked;
  elements.floatingSettingsButton.hidden = !showSettings && !showScrollTop;
  elements.floatingSettingsButton.dataset.action = showScrollTop ? "top" : "settings";
  elements.floatingSettingsIcon.textContent = showScrollTop ? "↑" : "↓";
  elements.floatingSettingsLabel.textContent = showScrollTop ? t("Наверх") : t("Настройки");
  elements.floatingSettingsButton.setAttribute(
    "aria-label",
    showScrollTop ? t("Вернуться наверх") : t("Перейти к настройкам"),
  );
}

const mobileVoicePicker = window.matchMedia("(max-width: 720px)");
let voicePageScroll = null;

function syncVoicePickerViewport() {
  if (elements.voicePickerPanel.hidden) return;
  const mobile = mobileVoicePicker.matches;
  if (mobile && voicePageScroll === null) {
    voicePageScroll = window.scrollY;
    document.body.style.setProperty("--voice-page-top", `-${voicePageScroll}px`);
    document.body.classList.add("voice-picker-open");
  } else if (!mobile) {
    unlockVoicePickerPage();
  }
  elements.voicePickerPanel.setAttribute("aria-modal", String(mobile));
  const viewport = window.visualViewport;
  elements.voicePickerPanel.style.setProperty("--voice-viewport-top", `${viewport?.offsetTop || 0}px`);
  elements.voicePickerPanel.style.setProperty("--voice-viewport-height", `${viewport?.height || window.innerHeight}px`);
}

function unlockVoicePickerPage() {
  if (voicePageScroll === null) return;
  document.body.classList.remove("voice-picker-open");
  document.body.style.removeProperty("--voice-page-top");
  window.scrollTo({ top: voicePageScroll, behavior: "instant" });
  voicePageScroll = null;
}

window.visualViewport?.addEventListener("resize", syncVoicePickerViewport);
window.visualViewport?.addEventListener("scroll", syncVoicePickerViewport);
window.addEventListener("resize", syncVoicePickerViewport);
document.querySelector("#voicePickerClose").addEventListener("click", closeVoicePicker);

function closeVoicePicker() {
  const hadFocus = elements.voicePickerPanel.contains(document.activeElement);
  if (hadFocus) document.activeElement.blur();
  elements.voicePickerPanel.hidden = true;
  elements.voicePickerButton.setAttribute("aria-expanded", "false");
  unlockVoicePickerPage();
  const trigger = state.voicePickerTrigger || elements.voicePickerButton;
  trigger.setAttribute("aria-expanded", "false");
  if (hadFocus) trigger.focus({ preventScroll: true });
  elements.voicePickerButton.closest(".voice-field").append(elements.voicePickerPanel);
  state.voicePickerRole = null;
  state.voicePickerTrigger = null;
}

function childLockDigest(pin, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${pin}`);
  return crypto.subtle.digest("SHA-256", bytes).then((digest) => bytesToBase64Url(new Uint8Array(digest)));
}

function closeChildLockDialog() {
  elements.childLockDialog.hidden = true;
  elements.childLockBackdrop.hidden = true;
  elements.childLockStatus.textContent = "";
  elements.childLockForm.reset();
}

function openChildLockDialog() {
  const unlocking = state.childLocked;
  elements.childLockTitle.textContent = unlocking ? t("Введи PIN") : t("Придумай PIN");
  elements.childLockPinLabel.textContent = unlocking ? t("PIN для разблокировки") : t("Четыре цифры");
  elements.childLockConfirmField.hidden = unlocking;
  elements.childLockConfirm.required = !unlocking;
  elements.childLockPin.autocomplete = unlocking ? "current-password" : "new-password";
  elements.childLockSubmit.textContent = unlocking ? t("Разблокировать") : t("Заблокировать");
  elements.childLockStatus.textContent = unlocking
    ? t("После разблокировки настройки снова можно будет менять.")
    : t("Запомни PIN: восстановление через аккаунт не предусмотрено.");
  elements.childLockForm.reset();
  elements.childLockDialog.hidden = false;
  elements.childLockBackdrop.hidden = false;
  elements.childLockPin.focus();
}

function applyChildLock(locked) {
  state.childLocked = Boolean(locked);
  updateWorkspaceCopy();
  document.body.classList.toggle("child-locked", state.childLocked);
  elements.childLockButton.classList.toggle("locked", state.childLocked);
  elements.childLockButton.setAttribute("aria-pressed", String(state.childLocked));
  elements.childLockIcon.textContent = state.childLocked ? "🔓" : "🔒";
  elements.childLockLabel.textContent = state.childLocked ? t("Разблокировать") : t("Для детей");

  if (state.childLocked) {
    setReadMode(true);
    closeSectionComment();
    closeVoicePicker();
    closeShareDialog();
    closeExportDialog();
  }

  document.querySelector("#rolesButton").disabled = state.childLocked;
  if (state.childLocked) document.querySelector("#rolesDialog").close();
  elements.textInput.readOnly = state.childLocked;
  elements.viewModeButton.disabled = state.childLocked;
  elements.pasteButton.disabled = state.childLocked;
  elements.clearButton.disabled = state.childLocked;
  elements.shareButton.disabled = state.childLocked;
  document.querySelector("#libraryButton").disabled = state.childLocked;
  if (state.childLocked) closeLibrary();
  elements.exportButton.disabled = state.childLocked;
  elements.voicePickerButton.disabled = state.childLocked;
  elements.fontSelect.disabled = state.childLocked;
  elements.speedSlider.disabled = state.childLocked;
  renderRoleChoices();
  elements.settings.setAttribute("aria-disabled", String(state.childLocked));
  updateFloatingSettingsButton();
}

async function submitChildLock(event) {
  event.preventDefault();
  const pin = elements.childLockPin.value.replace(/\D/g, "");
  const confirmation = elements.childLockConfirm.value.replace(/\D/g, "");
  if (!/^\d{4}$/.test(pin)) {
    elements.childLockStatus.textContent = t("PIN должен состоять ровно из четырёх цифр.");
    elements.childLockPin.focus();
    return;
  }

  if (!state.childLocked) {
    if (pin !== confirmation) {
      elements.childLockStatus.textContent = t("PIN-коды не совпадают. Попробуй ещё раз.");
      elements.childLockConfirm.focus();
      return;
    }
    const salt = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await childLockDigest(pin, salt);
    storage.set("childLockSalt", salt);
    storage.set("childLockHash", hash);
    storage.set("childLocked", "true");
    applyChildLock(true);
    closeChildLockDialog();
    updatePlayer(state.speaking ? (state.paused ? "paused" : "playing") : "idle", t("Детский режим включён"));
    return;
  }

  const salt = storage.get("childLockSalt");
  const savedHash = storage.get("childLockHash");
  const enteredHash = await childLockDigest(pin, salt);
  if (!salt || !savedHash || enteredHash !== savedHash) {
    elements.childLockStatus.textContent = t("Неверный PIN.");
    elements.childLockPin.select();
    return;
  }

  storage.remove("childLocked");
  storage.remove("childLockSalt");
  storage.remove("childLockHash");
  applyChildLock(false);
  closeChildLockDialog();
  updatePlayer(state.speaking ? (state.paused ? "paused" : "playing") : "idle", t("Детский режим выключен"));
}

function keepPinNumeric(event) {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 4);
}

function openVoicePicker(role = null, trigger = elements.voicePickerButton) {
  if (state.childLocked) return;
  closeVoiceIdPanels();
  closeVoicePicker();
  state.voicePickerRole = role;
  state.voicePickerTrigger = trigger;
  trigger.closest(".voice-field").append(elements.voicePickerPanel);
  document.querySelector("#voicePickerTitle").textContent = role ? t`Голос · ${state.roleNames[role] || role}` : t("Выбрать голос");
  const selectedProvider = (role ? voiceForItem({ role }) : state.selectedVoice)?.provider || "system";
  setVoiceGroupExpanded(selectedProvider, true);
  elements.voicePickerPanel.hidden = false;
  renderVoiceChoices();
  trigger.setAttribute("aria-expanded", "true");
  syncVoicePickerViewport();
  elements.voiceSearch.focus({ preventScroll: true });
}

function getVoiceGroupState() {
  try {
    return JSON.parse(storage.get("voiceGroups", "{}")) || {};
  } catch {
    return {};
  }
}

function setVoiceGroupExpanded(provider, expanded, persist = true) {
  const group = elements.voiceGroups.querySelector(`[data-provider="${provider}"]`);
  const toggle = group?.querySelector(".voice-group-toggle");
  const body = group?.querySelector(".voice-group-body");
  if (!toggle || !body) return;
  toggle.setAttribute("aria-expanded", String(expanded));
  body.hidden = !expanded;
  if (!persist) return;
  storage.set("voiceGroups", JSON.stringify({
    ...getVoiceGroupState(),
    [provider]: expanded,
  }));
}

function renderVoiceChoices(filter = elements.voiceSearch.value) {
  if (elements.voicePickerPanel.hidden) renderRoleChoices();
  const query = filter.trim().toLocaleLowerCase("ru");
  const choices = state.voiceChoices.filter((voice) => (
    !query || `${voice.name} ${voice.meta} ${voice.provider}`.toLocaleLowerCase("ru").includes(query)
  ));
  const savedGroups = getVoiceGroupState();
  const groupBodies = {
    system: elements.voiceSystemGroup,
    gemini: elements.voiceGeminiGroup,
    fish: elements.voiceFishGroup,
  };

  Object.entries(groupBodies).forEach(([provider, body]) => {
    const wrapper = body.closest(".voice-group");
    const providerChoices = choices.filter((voice) => voice.provider === provider);
    wrapper.hidden = providerChoices.length === 0;
    wrapper.querySelector(".voice-group-count").textContent = String(providerChoices.length);
    body.replaceChildren();

    if (query && providerChoices.length) {
      setVoiceGroupExpanded(provider, true, false);
    } else if (!query) {
      const expanded = savedGroups[provider] ?? provider === "system";
      setVoiceGroupExpanded(provider, expanded, false);
    }

    providerChoices.forEach((voice) => {
      const button = document.createElement("button");
      const copy = document.createElement("span");
      const name = document.createElement("strong");
      const meta = document.createElement("small");
      const badge = document.createElement("span");
      button.type = "button";
      button.className = "voice-option";
      button.dataset.voiceKey = voice.key;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", String(voice.key === (state.voicePickerRole ? voiceForItem({ role: state.voicePickerRole })?.key : state.selectedVoiceKey)));
      name.textContent = voice.name;
      meta.textContent = voice.meta;
      badge.className = "voice-badge";
      badge.textContent = provider === "fish" ? "Fish" : provider === "gemini" ? "Gemini" : (voice.lang || "Local");
      copy.append(name, meta);
      button.append(copy, badge);
      body.append(button);
    });
  });

  elements.voiceSearchClear.hidden = !filter;
  if (!choices.length) {
    elements.voiceSearchStatus.textContent = t("Ничего не найдено. Попробуй имя или язык.");
  } else if (elements.voiceSearchStatus.textContent.startsWith(t("Ничего"))) {
    elements.voiceSearchStatus.textContent = "";
  }
}

function selectVoiceChoice(voice, restart = true) {
  if (!voice) return;
  state.selectedVoice = voice;
  state.selectedVoiceKey = voice.key;
  storage.set("voice", voice.key);
  storage.set("voiceChoice", JSON.stringify({
    key: voice.key,
    id: voice.id,
    provider: voice.provider,
    name: voice.name,
    lang: voice.lang || "",
    meta: voice.meta || "",
  }));
  elements.voicePickerName.textContent = voice.name;
  elements.voicePickerMeta.textContent = voice.meta;
  refreshMainVoiceId();
  setVoiceGroupExpanded(voice.provider, true);
  renderVoiceChoices();
  closeVoicePicker();
  renderRoleChoices();
  if (restart && state.speaking) startSpeech(state.currentWord);
}

function restoreStoredCloudVoice() {
  try {
    const voice = JSON.parse(storage.get("voiceChoice", "null"));
    const isFish = voice?.provider === "fish" && /^[a-f0-9]{32}$/i.test(voice.id || "");
    const isGemini = voice?.provider === "gemini" && geminiVoices.some(([name]) => name === voice.id);
    if (!isFish && !isGemini) {
      storage.remove("voiceChoice");
      return;
    }
    state.voiceChoices.push(voice);
    selectVoiceChoice(voice, false);
  } catch {
    storage.remove("voiceChoice");
  }
}

function chooseInitialVoice() {
  if (state.selectedVoice) return;
  const saved = storage.get("voice");
  const preferred = state.voiceChoices.find((voice) => voice.key === saved)
    || state.voiceChoices.find((voice) => voice.provider === "system" && voice.lang?.toLowerCase().startsWith("ru") && voice.isDefault)
    || state.voiceChoices.find((voice) => voice.provider === "system" && voice.lang?.toLowerCase().startsWith("ru"))
    || state.voiceChoices[0];
  selectVoiceChoice(preferred, false);
}

async function loadFishVoices(query = "") {
  if (!state.fishAvailable || !shareApiUrl) return;
  elements.voiceSearchStatus.textContent = t("Ищу голоса Fish Audio…");
  try {
    const response = await fetch(`${shareApiUrl}/fish/voices?q=${encodeURIComponent(query)}`);
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || t("Каталог Fish Audio недоступен"));
    const fishChoices = (result.items || []).map((voice) => ({
      key: `fish:${voice.id}`,
      id: voice.id,
      provider: "fish",
      name: voice.title,
      lang: (voice.languages || []).map(languageLabel).join(", "),
      meta: t`${(voice.languages || []).map(languageLabel).join(", ") || t("мультиязычный")} · модель сообщества · ${voice.author}`,
    }));
    const preservedFish = [state.selectedVoice, ...Object.values(state.roleVoices)]
      .filter((voice, index, all) => voice?.provider === "fish"
        && !fishChoices.some((entry) => entry.key === voice.key)
        && all.findIndex((entry) => entry?.key === voice.key) === index);
    state.voiceChoices = [
      ...state.voiceChoices.filter((voice) => voice.provider !== "fish"),
      ...preservedFish,
      ...fishChoices,
    ];
    elements.voiceSearchStatus.textContent = t`${fishChoices.length} голосов Fish · бесплатная модель`;
    renderVoiceChoices(query);
    const savedFish = fishChoices.find((voice) => voice.key === storage.get("voice"));
    if (savedFish && state.selectedVoiceKey !== savedFish.key) selectVoiceChoice(savedFish, false);
    else chooseInitialVoice();
  } catch (error) {
    elements.voiceSearchStatus.textContent = error.message || t("Fish Audio временно недоступен");
  }
}

async function loadFishStatus() {
  if (!shareApiUrl) return;
  try {
    const response = await fetch(`${shareApiUrl}/fish/status`);
    const result = await response.json().catch(() => ({}));
    state.fishAvailable = response.ok && result.enabled && result.available;
    if (state.fishAvailable) await loadFishVoices();
  } catch {
    state.fishAvailable = false;
  } finally {
    updateVoiceHint();
  }
}

function updateVoiceHint() {
  const sources = [state.geminiAvailable && "Gemini", state.fishAvailable && "Fish Audio"].filter(Boolean);
  elements.voiceHint.textContent = sources.length
    ? t`Системные голоса и бесплатные облачные: ${sources.join(", ")}`
    : t("Голоса Gemini и Fish появляются при доступе к бесплатным моделям");
}

function loadGeminiVoices() {
  if (!state.geminiAvailable) return;
  const geminiChoices = geminiVoices.map(([name, style]) => ({
    key: `gemini:${name}`,
    id: name,
    provider: "gemini",
    name,
    lang: "",
    meta: t`${style} · мультиязычный · стиль через текст`
  }));
  state.voiceChoices = [
    ...state.voiceChoices.filter((voice) => voice.provider !== "gemini"),
    ...geminiChoices,
  ];
  renderVoiceChoices();
  chooseInitialVoice();
}

async function loadGeminiStatus() {
  if (!shareApiUrl) return;
  try {
    const response = await fetch(`${shareApiUrl}/gemini/status`);
    const result = await response.json().catch(() => ({}));
    state.geminiAvailable = response.ok && result.enabled && result.available;
    loadGeminiVoices();
  } catch {
    state.geminiAvailable = false;
  } finally {
    updateVoiceHint();
  }
}

function updateTextMeta() {
  const text = elements.textInput.value;
  updateWorkspaceCopy();
  renderRoleChoices();
  const plan = createQueue(text);
  const sections = plan.sections.length;
  const words = plan.totalWords;
  const minutes = words ? Math.max(1, Math.ceil(words / (150 * state.rate))) : 0;

  elements.sectionCount.textContent = `${sections} ${pluralize(sections, [t("раздел"), t("раздела"), t("разделов")])}`;
  elements.characterCount.textContent = `${text.length} ${pluralize(text.length, [t("символ"), t("символа"), t("символов")])}`;
  elements.durationEstimate.textContent = t`≈ ${minutes} мин`;
  if (!state.speaking) state.totalWords = plan.totalWords;
  renderTextPreview(text, plan);
  if (state.activeSection >= 0) highlightSection(state.activeSection);
  if (state.activeSection >= 0) highlightCurrentWord(state.currentWord || state.resumeWord);
  renderSections(plan);
  storage.set("text", text);
  window.requestAnimationFrame(updateFloatingSettingsButton);
}

function updatePlayer(mode, message) {
  const labels = {
    idle: ["▶", t("Слушать")],
    playing: ["❚❚", t("Пауза")],
    paused: ["▶", t("Продолжить")],
  };
  const [icon, label] = labels[mode];
  elements.playIcon.textContent = icon;
  elements.playLabel.textContent = label;
  elements.statusText.textContent = message;
  elements.stopButton.disabled = mode === "idle";
  elements.rewindButton.disabled = mode === "idle";
  elements.forwardButton.disabled = mode === "idle";
  elements.player.classList.toggle("playing", mode === "playing");
}

function setProgress(word = 0) {
  const percent = state.totalWords ? (word / state.totalWords) * 100 : 0;
  elements.progressBar.style.width = `${percent}%`;
}

function stopSpeech(message = t("Остановлено"), preservePosition = true) {
  if (preservePosition && state.speaking && state.currentWord > 0) savePosition(state.currentWord, true);
  if (!preservePosition) resetSavedPosition();
  state.session += 1;
  if (supportsSpeech) synth.cancel();
  state.fishControllers.forEach((controller) => controller.abort());
  state.fishControllers.clear();
  state.fishAudioCache.clear();
  if (state.fishAudio) {
    state.fishAudio.ontimeupdate = null;
    state.fishAudio.onended = null;
    state.fishAudio.onerror = null;
    state.fishAudio.pause();
    state.fishAudio.removeAttribute("src");
    state.fishAudio.load();
    state.fishAudio = null;
  }
  if (state.fishObjectUrl) URL.revokeObjectURL(state.fishObjectUrl);
  state.fishObjectUrl = "";
  state.speaking = false;
  state.paused = false;
  state.cloudLoading = false;
  state.queue = [];
  state.queueIndex = 0;
  state.currentWord = state.resumeWord;
  state.totalWords = createQueue(elements.textInput.value).totalWords;
  state.seekWord = null;
  setProgress(state.resumeWord);
  const resume = state.resumeWord > 0 ? t` · продолжить с ${timeForWord(state.resumeWord)}` : "";
  updatePlayer("idle", `${message}${resume}`);
}

function speakCurrent(session) {
  if (!state.speaking || session !== state.session) return;

  if (state.queueIndex >= state.queue.length) {
    state.speaking = false;
    state.paused = false;
    resetSavedPosition();
    elements.progressBar.style.width = "100%";
    updatePlayer("idle", t("Готово — весь текст прочитан"));
    return;
  }

  const item = state.queue[state.queueIndex];
  if (isCloudVoice(voiceForItem(item))) return speakCurrentCloud(session);
  const itemWords = item.text.match(/\S+/g) || [];
  const relativeStart = state.seekWord === null ? 0 : Math.max(0, state.seekWord - item.startWord);
  const spokenText = relativeStart ? itemWords.slice(relativeStart).join(" ") : item.text;
  const utterance = new SpeechSynthesisUtterance(spokenText);
  const selectedVoice = state.voices.find((voice) => voice.voiceURI === voiceForItem(item)?.id);
  const englishVoice = !state.roleMode && item.language === "en"
    ? state.voices.find((voice) => voice.lang?.toLowerCase().startsWith("en"))
    : null;
  const spokenVoice = englishVoice || selectedVoice;

  if (spokenVoice) {
    utterance.voice = spokenVoice;
    utterance.lang = spokenVoice.lang;
  } else if (item.language === "en") {
    utterance.lang = "en-US";
  }
  utterance.rate = state.rate;

  utterance.onstart = () => {
    if (session !== state.session) return;
    state.currentWord = item.startWord + relativeStart;
    state.seekWord = null;
    savePosition(state.currentWord, true);
    setProgress(state.currentWord);
    highlightSection(item.sectionIndex, false);
    highlightCurrentWord(state.currentWord, state.readMode);
    updatePlayer(
      "playing",
      t`Раздел ${item.sectionIndex + 1} из ${item.sectionTotal} · фрагмент ${state.queueIndex + 1} из ${state.queue.length}`,
    );
  };

  utterance.onboundary = (event) => {
    if (session !== state.session || event.name !== "word") return;
    const wordsBefore = spokenText.slice(0, event.charIndex).match(/\S+/g)?.length || 0;
    state.currentWord = Math.min(item.endWord, item.startWord + relativeStart + wordsBefore);
    savePosition(state.currentWord);
    setProgress(state.currentWord);
    highlightCurrentWord(state.currentWord, state.readMode);
  };

  utterance.onend = () => {
    if (session !== state.session || !state.speaking) return;
    state.currentWord = item.endWord;
    savePosition(state.currentWord, true);
    state.queueIndex += 1;
    setProgress(state.currentWord);
    speakCurrent(session);
  };

  utterance.onerror = (event) => {
    if (session !== state.session || event.error === "canceled" || event.error === "interrupted") return;
    stopSpeech(t("Не удалось воспроизвести этот голос"));
  };

  synth.speak(utterance);
}

function startSystemSpeech(startWord = 0) {
  if (!supportsSpeech) return;

  const text = elements.textInput.value.trim();
  if (!text) {
    elements.textInput.focus();
    updatePlayer("idle", t("Сначала вставь текст"));
    return;
  }

  state.session += 1;
  synth.cancel();
  const plan = createQueue(text);
  const safeWord = Math.max(0, Math.min(startWord, Math.max(0, plan.totalWords - 1)));
  state.queue = plan.queue;
  state.totalWords = plan.totalWords;
  state.currentWord = safeWord;
  state.queueIndex = Math.max(0, state.queue.findIndex((item) => safeWord < item.endWord));
  state.seekWord = safeWord;
  state.speaking = true;
  state.paused = false;
  savePosition(safeWord, true);
  setProgress(safeWord);
  updatePlayer("playing", t("Подготавливаю выбранный фрагмент…"));
  speakCurrent(state.session);
}

async function speakCurrentCloud(session) {
  if (!state.speaking || session !== state.session) return;
  if (state.queueIndex >= state.queue.length) {
    state.speaking = false;
    state.paused = false;
    resetSavedPosition();
    elements.progressBar.style.width = "100%";
    updatePlayer("idle", t`Готово — весь текст прочитан через ${cloudProviderLabel(voiceForItem(state.queue[state.queueIndex]))}`);
    return;
  }

  const item = state.queue[state.queueIndex];
  if (!isCloudVoice(voiceForItem(item))) return speakCurrent(session);
  const itemWords = item.text.match(/\S+/g) || [];
  const relativeStart = state.seekWord === null ? 0 : Math.max(0, state.seekWord - item.startWord);
  const spokenText = relativeStart ? itemWords.slice(relativeStart).join(" ") : item.text;
  const segmentStartWord = item.startWord + relativeStart;
  state.seekWord = null;
  state.currentWord = segmentStartWord;
  savePosition(state.currentWord, true);
  setProgress(state.currentWord);
  highlightSection(item.sectionIndex, false);
  highlightCurrentWord(state.currentWord, state.readMode);
  updatePlayer("playing", t`${cloudProviderLabel(voiceForItem(state.queue[state.queueIndex]))} готовит раздел ${item.sectionIndex + 1} из ${item.sectionTotal}…`);

  try {
    state.cloudLoading = true;
    const blob = await getCloudAudioBlob(spokenText, voiceForItem(item));
    if (session !== state.session) return;
    state.cloudLoading = false;
    if (state.fishObjectUrl) URL.revokeObjectURL(state.fishObjectUrl);
    state.fishObjectUrl = URL.createObjectURL(blob);
    const audio = state.fishAudio || new Audio();
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.src = state.fishObjectUrl;
    audio.load();
    state.fishAudio = audio;
    audio.playbackRate = state.rate;
    audio.preservesPitch = true;
    prefetchCloudChunks(state.queueIndex, session);

    audio.ontimeupdate = () => {
      if (session !== state.session || !Number.isFinite(audio.duration) || !audio.duration) return;
      const fraction = Math.min(1, audio.currentTime / audio.duration);
      state.currentWord = Math.min(item.endWord, Math.round(segmentStartWord + ((item.endWord - segmentStartWord) * fraction)));
      savePosition(state.currentWord);
      setProgress(state.currentWord);
      highlightCurrentWord(state.currentWord, state.readMode);
    };
    audio.onended = () => {
      if (session !== state.session || !state.speaking) return;
      state.currentWord = item.endWord;
      savePosition(state.currentWord, true);
      state.queueIndex += 1;
      setProgress(state.currentWord);
      speakCurrent(session);
    };
    audio.onerror = () => {
      if (session === state.session) stopSpeech(t("Не удалось воспроизвести аудио"));
    };

    updatePlayer(
      "playing",
      t`${cloudProviderLabel(voiceForItem(state.queue[state.queueIndex]))} · раздел ${item.sectionIndex + 1} из ${item.sectionTotal} · фрагмент ${state.queueIndex + 1} из ${state.queue.length}`,
    );
    if (state.paused) {
      updatePlayer("paused", t("Аудио готово — нажми «Продолжить»"));
      return;
    }
    try {
      await audio.play();
    } catch {
      state.paused = true;
      updatePlayer("paused", t("Аудио готово — нажми «Продолжить»"));
    }
  } catch (error) {
    if (error.name !== "AbortError" && session === state.session) {
      stopSpeech(error.message || t("Облачный TTS временно недоступен"));
    }
  }
}

function cloudPersistentCacheRequest(text, voice) {
  if (!("caches" in window) || !window.isSecureContext) return null;
  const provider = voice.provider === "gemini" ? "gemini" : "fish";
  const voiceKey = encodeURIComponent(provider === "gemini" ? `gemini:${voice.id}` : voice.id);
  const textKey = encodeURIComponent(fingerprint(text));
  return new Request(`${window.location.origin}/__voicy_${provider}_audio__/${voiceKey}/${textKey}`);
}

function cloudPersistentCacheName(voice) {
  return voice.provider === "gemini" ? geminiPersistentCacheName : fishPersistentCacheName;
}

async function readPersistentCloudAudio(text, voice) {
  const request = cloudPersistentCacheRequest(text, voice);
  if (!request) return null;
  try {
    const cache = await caches.open(cloudPersistentCacheName(voice));
    const response = await cache.match(request);
    if (!response) return null;
    const blob = await response.blob();
    return blob.size ? blob : null;
  } catch {
    return null;
  }
}

async function persistCloudAudio(text, voice, blob) {
  const request = cloudPersistentCacheRequest(text, voice);
  if (!request || !blob.size) return;
  try {
    const cache = await caches.open(cloudPersistentCacheName(voice));
    await cache.put(request, new Response(blob, {
      headers: { "Content-Type": blob.type || (voice.provider === "gemini" ? "audio/wav" : "audio/mpeg") },
    }));
    const keys = await cache.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - fishPersistentCacheLimit)).map((key) => cache.delete(key)));
  } catch {
    // Cloud playback still works when persistent browser storage is unavailable.
  }
}

function trimFishAudioCache() {
  while (state.fishAudioCache.size > fishAudioCacheLimit) {
    const oldestKey = state.fishAudioCache.keys().next().value;
    state.fishAudioCache.delete(oldestKey);
  }
}

function getCloudAudioBlob(text, voice = state.selectedVoice) {
  const key = `${voice.key}:${text}`;
  if (state.fishAudioCache.has(key)) return state.fishAudioCache.get(key);

  let controller = null;
  const request = (async () => {
    const cachedBlob = await readPersistentCloudAudio(text, voice);
    if (cachedBlob) return cachedBlob;

    controller = new AbortController();
    state.fishControllers.add(controller);
    const endpoint = voice.provider === "gemini" ? "gemini/tts" : "fish/tts";
    const payload = voice.provider === "gemini"
      ? { text, voice: voice.id }
      : { text, referenceId: voice.id };
    const response = await fetch(`${shareApiUrl}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || t`${cloudProviderLabel(voice)} не сгенерировал аудио`);
    }
    const blob = await response.blob();
    persistCloudAudio(text, voice, blob);
    return blob;
  })().catch((error) => {
    state.fishAudioCache.delete(key);
    throw error;
  }).finally(() => {
    if (controller) state.fishControllers.delete(controller);
  });

  state.fishAudioCache.set(key, request);
  trimFishAudioCache();
  return request;
}

function closeExportDialog() {
  if (state.exporting) return;
  elements.exportDialog.hidden = true;
  elements.exportBackdrop.hidden = true;
}

function openExportDialog() {
  if (state.childLocked) return;
  const text = elements.textInput.value.trim();
  const plan = createQueue(text);
  const sectionIndex = getCurrentSectionIndex(plan);
  const estimatedMinutes = plan.totalWords / 150;
  const cloudSelected = state.roleMode
    ? createQueue(text).queue.every((item) => isCloudVoice(voiceForItem(item))) && rolesReady()
    : isCloudVoice();

  elements.exportSectionHint.textContent = sectionIndex >= 0
    ? t`Раздел ${sectionIndex + 1} · ${cloudSelected && state.selectedVoice.provider === "gemini" ? "WAV" : t("MP3 или WAV")}`
    : t("Нет выбранного раздела");
  elements.exportSectionButton.disabled = !text || !cloudSelected || sectionIndex < 0;
  elements.exportAllButton.disabled = !text || !cloudSelected || estimatedMinutes > maxFullExportMinutes;
  elements.exportStatus.textContent = !cloudSelected
    ? t("Экспорт доступен для облачных голосов Gemini и Fish: Web Speech API не отдаёт готовый аудиофайл.")
    : estimatedMinutes > maxFullExportMinutes
      ? t`Весь текст длиннее ${maxFullExportMinutes} минут — экспортируй его по разделам, чтобы браузеру хватило памяти.`
      : t("Готовые фрагменты будут взяты из локального кэша.");
  elements.exportDialog.hidden = false;
  elements.exportBackdrop.hidden = false;
  elements.exportClose.focus();
}

function pcmBytesFromAudioBuffer(buffer, targetSampleRate) {
  const frameCount = Math.max(1, Math.round(buffer.duration * targetSampleRate));
  const bytes = new Uint8Array(frameCount * 2);
  const view = new DataView(bytes.buffer);
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) => buffer.getChannelData(index));
  const sourceStep = buffer.sampleRate / targetSampleRate;

  for (let frame = 0; frame < frameCount; frame += 1) {
    const sourcePosition = Math.min(buffer.length - 1, frame * sourceStep);
    const left = Math.floor(sourcePosition);
    const right = Math.min(buffer.length - 1, left + 1);
    const fraction = sourcePosition - left;
    let sample = 0;
    channels.forEach((channel) => {
      sample += channel[left] + ((channel[right] - channel[left]) * fraction);
    });
    sample = Math.max(-1, Math.min(1, sample / channels.length));
    view.setInt16(frame * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return bytes;
}

function createWavHeader(dataSize, sampleRate) {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);
  const writeText = (offset, text) => [...text].forEach((character, index) => view.setUint8(offset + index, character.charCodeAt(0)));
  writeText(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeText(36, "data");
  view.setUint32(40, dataSize, true);
  return buffer;
}

function downloadAudioBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function exportFishItems(items, filenameBase) {
  if (!items.length || state.exporting) return;
  state.exporting = true;
  elements.exportClose.disabled = true;
  elements.exportSectionButton.disabled = true;
  elements.exportAllButton.disabled = true;
  let audioContext = null;

  try {
    if (items.length === 1) {
      elements.exportStatus.textContent = t("Готовлю аудиофайл…");
      const blob = await getCloudAudioBlob(items[0].text, voiceForItem(items[0]));
      const extension = voiceForItem(items[0]).provider === "gemini" ? "wav" : "mp3";
      downloadAudioBlob(blob, `${filenameBase}.${extension}`);
    } else {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error(t("Этот браузер не умеет собирать WAV-файлы"));
      audioContext = new AudioContextClass();
      const sampleRate = 44_100;
      const pcmParts = [];
      const silence = new Uint8Array(Math.round(sampleRate * 0.08) * 2);
      let dataSize = 0;

      for (let index = 0; index < items.length; index += 1) {
        elements.exportStatus.textContent = t`Готовлю фрагмент ${index + 1} из ${items.length}…`;
        const blob = await getCloudAudioBlob(items[index].text, voiceForItem(items[index]));
        const decoded = await audioContext.decodeAudioData(await blob.arrayBuffer());
        const pcm = pcmBytesFromAudioBuffer(decoded, sampleRate);
        pcmParts.push(pcm);
        dataSize += pcm.byteLength;
        if (index < items.length - 1) {
          pcmParts.push(silence);
          dataSize += silence.byteLength;
        }
      }

      const wav = new Blob([createWavHeader(dataSize, sampleRate), ...pcmParts], { type: "audio/wav" });
      downloadAudioBlob(wav, `${filenameBase}.wav`);
    }
    elements.exportStatus.textContent = t("Аудиофайл готов и скачан.");
  } catch (error) {
    elements.exportStatus.textContent = error.name === "AbortError"
      ? t("Экспорт остановлен. Попробуй ещё раз.")
      : error.message || t("Не удалось подготовить аудиофайл");
  } finally {
    await audioContext?.close().catch(() => {});
    state.exporting = false;
    elements.exportClose.disabled = false;
    const text = elements.textInput.value.trim();
    const plan = createQueue(text);
    const cloudSelected = state.roleMode
    ? createQueue(text).queue.every((item) => isCloudVoice(voiceForItem(item))) && rolesReady()
    : isCloudVoice();
    elements.exportSectionButton.disabled = !text || !cloudSelected || getCurrentSectionIndex(plan) < 0;
    elements.exportAllButton.disabled = !text || !cloudSelected || (plan.totalWords / 150) > maxFullExportMinutes;
  }
}

function exportCurrentSection() {
  const text = elements.textInput.value.trim();
  const sectionIndex = getCurrentSectionIndex(createQueue(text));
  const items = createCloudQueue(text).queue.filter((item) => item.sectionIndex === sectionIndex);
  return exportFishItems(items, `voicy-section-${sectionIndex + 1}`);
}

function exportAllSections() {
  const items = createCloudQueue(elements.textInput.value.trim()).queue;
  return exportFishItems(items, "voicy-full-text");
}

function prefetchCloudChunks(currentIndex, session) {
  if (session !== state.session) return;
  for (let offset = 1; offset <= fishPrefetchAhead; offset += 1) {
    const nextItem = state.queue[currentIndex + offset];
    if (!nextItem) break;
    if (!isCloudVoice(voiceForItem(nextItem))) continue;
    getCloudAudioBlob(nextItem.text, voiceForItem(nextItem)).catch(() => {
      // The regular playback path will retry and show a useful error if needed.
    });
  }
}

function startCloudSpeech(startWord = 0) {
  const text = elements.textInput.value.trim();
  if (!text) {
    elements.textInput.focus();
    updatePlayer("idle", t("Сначала вставь текст"));
    return;
  }

  state.session += 1;
  if (supportsSpeech) synth.cancel();
  state.fishControllers.forEach((controller) => controller.abort());
  state.fishControllers.clear();
  if (state.fishAudio) {
    state.fishAudio.ontimeupdate = null;
    state.fishAudio.onended = null;
    state.fishAudio.onerror = null;
    state.fishAudio.pause();
  } else {
    state.fishAudio = new Audio();
  }
  if (state.fishObjectUrl) URL.revokeObjectURL(state.fishObjectUrl);
  state.fishObjectUrl = "";
  const plan = state.roleMode ? createQueue(text) : createCloudQueue(text);
  const safeWord = Math.max(0, Math.min(startWord, Math.max(0, plan.totalWords - 1)));
  state.queue = plan.queue;
  state.totalWords = plan.totalWords;
  state.currentWord = safeWord;
  state.queueIndex = Math.max(0, state.queue.findIndex((item) => safeWord < item.endWord));
  state.seekWord = safeWord;
  state.speaking = true;
  state.paused = false;
  savePosition(safeWord, true);
  setProgress(safeWord);
  speakCurrent(state.session);
}

function startSpeech(startWord = 0) {
  const text = elements.textInput.value;
  if (text.trim() && !getSections(text).length) {
    updatePlayer("idle", t("Нет текста для озвучивания"));
    return;
  }
  if (state.roleMode && !rolesReady()) {
    updatePlayer("idle", t("Выбери доступный голос для каждой роли"));
    if (!state.childLocked) {
      document.querySelector("#rolesSettings").scrollIntoView({ behavior: "smooth", block: "center" });
      const missing = [...document.querySelectorAll(".role-voice-button")].find((button) => !roleVoiceAvailable(voiceForItem({ role: button.dataset.role })));
      if (missing) openVoicePicker(missing.dataset.role, missing);
    }
    return;
  }
  if (state.roleMode || isCloudVoice()) startCloudSpeech(startWord);
  else startSystemSpeech(startWord);
}

function seekBy(seconds) {
  if (!state.speaking) return;
  const wordDelta = Math.round(seconds * 2.5 * state.rate);
  startSpeech(state.currentWord + wordDelta);
}

async function pasteText() {
  try {
    const clipboardText = await navigator.clipboard.readText();
    if (!clipboardText) {
      updatePlayer("idle", t("В буфере обмена нет текста"));
      return;
    }
    const start = elements.textInput.selectionStart;
    const end = elements.textInput.selectionEnd;
    elements.textInput.setRangeText(clipboardText, start, end, "end");
    elements.textInput.dispatchEvent(new Event("input", { bubbles: true }));
    setReadMode(true);
    updatePlayer("idle", t("Текст вставлен и сохранён"));
  } catch {
    elements.textInput.focus();
    updatePlayer("idle", t("Доступ к буферу закрыт — нажми ⌘V или Ctrl+V"));
  }
}

async function handlePlay() {
  if (!state.speaking) {
    startSpeech(state.resumeWord);
  } else if (state.paused) {
    if (state.cloudLoading) {
      state.paused = false;
      updatePlayer("playing", t("Подготавливаю выбранный фрагмент…"));
      return;
    }
    if (isCloudVoice(voiceForItem(state.queue[state.queueIndex])) && state.fishAudio) {
      try {
        await state.fishAudio.play();
      } catch {
        updatePlayer("paused", t("Браузер не разрешил запуск аудио"));
        return;
      }
    } else {
      synth.resume();
    }
    state.paused = false;
    updatePlayer("playing", elements.statusText.textContent);
  } else {
    if (isCloudVoice(voiceForItem(state.queue[state.queueIndex]))) state.fishAudio?.pause();
    else synth.pause();
    state.paused = true;
    updatePlayer("paused", t("Воспроизведение на паузе"));
  }
}

function loadVoices() {
  if (!supportsSpeech) return;

  const voices = synth.getVoices().sort((a, b) => {
    const russianA = a.lang.toLowerCase().startsWith("ru") ? 0 : 1;
    const russianB = b.lang.toLowerCase().startsWith("ru") ? 0 : 1;
    return russianA - russianB || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name);
  });

  if (!voices.length) return;

  state.voices = voices;
  const systemChoices = voices.map((voice) => ({
    key: `system:${voice.voiceURI}`,
    id: voice.voiceURI,
    provider: "system",
    name: voice.name,
    lang: voice.lang,
    isDefault: voice.default,
    meta: `${languageLabel(voice.lang)} · ${voice.lang}${voice.localService ? t(" · на устройстве") : t(" · системный онлайн")}`,
  }));
  state.voiceChoices = [
    ...systemChoices,
    ...state.voiceChoices.filter((voice) => voice.provider === "gemini" || voice.provider === "fish"),
  ];
  chooseInitialVoice();
  renderVoiceChoices();
}

function selectRate(rate, refresh = true, restartSystem = true) {
  const normalizedRate = Math.max(1, Math.min(4, Math.round(Number(rate) * 10) / 10));
  state.rate = normalizedRate;
  elements.speedSlider.value = String(normalizedRate);
  elements.speedSlider.setAttribute("aria-valuetext", `${normalizedRate.toFixed(1)}×`);
  elements.speedValue.value = `${normalizedRate.toFixed(1)}×`;
  elements.speedValue.textContent = `${normalizedRate.toFixed(1)}×`;
  storage.set("rate", String(normalizedRate));
  if (refresh) updateTextMeta();
  if (state.speaking) {
    if (isCloudVoice(voiceForItem(state.queue[state.queueIndex])) && state.fishAudio) state.fishAudio.playbackRate = normalizedRate;
    else if (restartSystem) startSpeech(state.currentWord);
  }
}

function handleSpeedInput(event) {
  const rate = Number(event.target.value);
  if (rate !== lastHapticRate) {
    lastHapticRate = rate;
    navigator.vibrate?.(Number.isInteger(rate) ? 14 : 5);
  }
  selectRate(rate, false, false);
}

function commitSpeedChange() {
  updateTextMeta();
  if (state.speaking && !isCloudVoice(voiceForItem(state.queue[state.queueIndex]))) startSpeech(state.currentWord);
}

function selectFont(font) {
  const selected = fontStacks[font] ? font : "literary";
  elements.fontSelect.value = selected;
  document.documentElement.style.setProperty("--font-editor", fontStacks[selected]);
  storage.set("font", selected);
}

async function initialize() {
  const savedLockHash = storage.get("childLockHash");
  const savedLockSalt = storage.get("childLockSalt");
  state.childLocked = storage.get("childLocked") === "true" && Boolean(savedLockHash && savedLockSalt);
  initializeLibrary();
  let sharedText = null;
  let shareLoadError = "";
  if (!state.childLocked) {
    try {
      sharedText = await loadSharedTextFromUrl();
    } catch (error) {
      shareLoadError = error.message || t("Не удалось открыть общую ссылку");
    }
  }

  if (sharedText !== null) {
    const existing = library.entries.find((entry) => entry.text === sharedText.text);
    if (existing) {
      if (sharedText.name) {
        existing.title = sharedText.name;
        existing.updatedAt = Date.now();
      }
      activateLibraryEntry(existing);
      sharedText = null; // Reopening a link must not rewind a saved recording.
    } else {
      saveLibraryEntry();
      activateLibraryEntry(makeLibraryEntry(sharedText.text, sharedText.name));
      applySharedSettings(sharedText.settings, sharedText.text);
    }
  }
  state.roleMode = storage.get("roleMode") === "true";
  try { state.roleVoices = Object.assign(Object.create(null), JSON.parse(storage.get("roleVoices", "{}"))); } catch {}
  try { state.roleNames = Object.assign(Object.create(null), JSON.parse(storage.get("roleNames", "{}"))); } catch {}
  syncRolesButton();
  restoreStoredCloudVoice();
  elements.textInput.value = sharedText?.text ?? storage.get("text");
  if (sharedText !== null) {
    resetSavedPosition();
    storage.set("readMode", "true");
  }
  selectFont(storage.get("font", "literary"));
  selectRate(Number(storage.get("rate", "1")) || 1, false, false);
  updateTextMeta();
  const initialPlan = createQueue(elements.textInput.value);
  state.totalWords = initialPlan.totalWords;
  state.resumeWord = loadSavedPosition(elements.textInput.value, initialPlan.totalWords);
  if (sharedText && Number.isSafeInteger(sharedText.settings.startWord) && sharedText.settings.startWord >= 0) {
    savePosition(sharedText.settings.startWord, true);
  }
  state.currentWord = state.resumeWord;
  state.lastSavedWord = state.resumeWord;
  const savedMode = storage.get("readMode");
  setReadMode(state.childLocked || (savedMode ? savedMode === "true" : Boolean(elements.textInput.value.trim())));
  applyChildLock(state.childLocked);
  libraryReady = true;
  saveLibraryEntry();
  const resumeItem = initialPlan.queue.find((item) => state.resumeWord < item.endWord);
  if (resumeItem) {
    highlightSection(resumeItem.sectionIndex);
    highlightCurrentWord(state.resumeWord);
  }
  if (state.resumeWord > 0) {
    setProgress(state.resumeWord);
    updatePlayer("idle", t`Продолжить с ${timeForWord(state.resumeWord)}`);
  } else if (sharedText !== null) {
    updatePlayer("idle", t("Общий текст загружен — можно слушать"));
  } else if (shareLoadError) {
    updatePlayer("idle", shareLoadError);
  }

  if (supportsSpeech) {
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
  }
  await Promise.all([loadFishStatus(), loadGeminiStatus()]);

  if (!supportsSpeech && !state.fishAvailable && !state.geminiAvailable) {
    elements.voicePickerName.textContent = t("Голоса недоступны");
    elements.playButton.disabled = true;
    updatePlayer("idle", t("Открой Voicy в Chrome, Edge или Safari"));
    return;
  }
}

elements.textInput.addEventListener("input", () => {
  if (state.speaking) stopSpeech(t("Текст изменён — можно слушать заново"), false);
  else resetSavedPosition();
  updateTextMeta();
});

elements.pasteButton.addEventListener("click", pasteText);
elements.childLockButton.addEventListener("click", openChildLockDialog);
elements.childLockClose.addEventListener("click", closeChildLockDialog);
elements.childLockBackdrop.addEventListener("click", closeChildLockDialog);
elements.childLockForm.addEventListener("submit", submitChildLock);
elements.childLockPin.addEventListener("input", keepPinNumeric);
elements.childLockConfirm.addEventListener("input", keepPinNumeric);
elements.exportButton.addEventListener("click", openExportDialog);
elements.exportClose.addEventListener("click", closeExportDialog);
elements.exportBackdrop.addEventListener("click", closeExportDialog);
elements.exportSectionButton.addEventListener("click", exportCurrentSection);
elements.exportAllButton.addEventListener("click", exportAllSections);
document.querySelector("#shareSettings").addEventListener("change", invalidatePreparedShare);
elements.shareButton.addEventListener("click", openShareDialog);
elements.shareClose.addEventListener("click", closeShareDialog);
elements.shareBackdrop.addEventListener("click", closeShareDialog);
elements.shareInlineButton.addEventListener("click", createInlineShare);
elements.shareCloudButton.addEventListener("click", createCloudShare);
elements.shareSendButton.addEventListener("click", sendPreparedShare);
elements.shareCopyButton.addEventListener("click", copyPreparedShare);
elements.voicePickerButton.addEventListener("click", () => {
  if (elements.voicePickerPanel.hidden) openVoicePicker();
  else closeVoicePicker();
});
elements.voiceGroups.addEventListener("click", (event) => {
  const toggle = event.target.closest(".voice-group-toggle");
  if (toggle) {
    const provider = toggle.closest(".voice-group").dataset.provider;
    setVoiceGroupExpanded(provider, toggle.getAttribute("aria-expanded") !== "true");
    return;
  }
  const button = event.target.closest(".voice-option");
  if (!button) return;
  const voice = state.voiceChoices.find((voice) => voice.key === button.dataset.voiceKey);
  if (state.voicePickerRole && voice) {
    state.roleVoices[state.voicePickerRole] = voice;
    storage.set("roleVoices", JSON.stringify(state.roleVoices));
    const resumeAt = state.currentWord;
    const wasSpeaking = state.speaking;
    closeVoicePicker();
    renderRoleChoices();
    if (wasSpeaking) startSpeech(resumeAt);
  } else {
    selectVoiceChoice(voice);
  }
});
elements.voiceSearch.addEventListener("input", () => {
  renderVoiceChoices();
  window.clearTimeout(voiceSearchTimer);
  voiceSearchTimer = window.setTimeout(() => loadFishVoices(elements.voiceSearch.value), 350);
});
elements.voiceSearchClear.addEventListener("click", () => {
  elements.voiceSearch.value = "";
  renderVoiceChoices("");
  syncVoicePickerViewport();
  elements.voiceSearch.focus({ preventScroll: true });
  window.clearTimeout(voiceSearchTimer);
  voiceSearchTimer = window.setTimeout(() => loadFishVoices(""), 350);
});
elements.viewModeButton.addEventListener("click", () => {
  setReadMode(!state.readMode, state.readMode);
});
document.querySelector("#copyTextWithComments").addEventListener("click", () => {
  copyTextWithComments(document.querySelector("#workspaceCopyStatus"));
});
document.querySelector("#copyCommentsOnly").addEventListener("click", () => {
  copyTextWithComments(document.querySelector("#workspaceCopyStatus"), { commentsOnly: true });
});

elements.textPreview.addEventListener("click", async (event) => {
  const section = event.target.closest(".preview-section");
  if (!section) return;

  elements.textPreview.querySelector(".preview-section.action-visible")?.classList.remove("action-visible");
  section.classList.add("action-visible");
  const commentButton = event.target.closest(".preview-comment-toggle");
  if (commentButton) {
    toggleSectionComment(section, commentButton);
    return;
  }
  const copyButton = event.target.closest(".preview-copy-button");
  if (copyButton) {
    await copyPreviewSection(section, copyButton);
    return;
  }
  if (!event.target.closest(".preview-play-button")) return;

  highlightSection(Number(section.dataset.sectionIndex), true, "auto");
  startSpeech(Number(event.target.closest(".preview-play-button").dataset.startWord));
});

elements.textPreview.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const section = event.target.closest(".preview-section");
  if (!section || event.target !== section) return;
  event.preventDefault();
  section.classList.add("action-visible");
  section.querySelector(".preview-play-button")?.focus();
});

elements.clearButton.addEventListener("click", () => {
  stopSpeech(t("Текст очищен"), false);
  elements.textInput.value = "";
  updateTextMeta();
  setReadMode(false, true);
});

elements.playButton.addEventListener("click", handlePlay);
elements.stopButton.addEventListener("click", () => stopSpeech());
elements.rewindButton.addEventListener("click", () => seekBy(-10));
elements.forwardButton.addEventListener("click", () => seekBy(10));
elements.previousSectionButton.addEventListener("click", () => jumpToAdjacentSection(-1));
elements.nextSectionButton.addEventListener("click", () => jumpToAdjacentSection(1));
elements.sectionCount.addEventListener("click", () => {
  if (elements.sectionsPanel.hidden) openSections();
  else closeSections();
});
elements.floatingSectionsButton.addEventListener("click", () => {
  if (elements.sectionsPanel.hidden) openSections();
  else closeSections();
});
elements.floatingSettingsButton.addEventListener("click", () => {
  if (elements.floatingSettingsButton.dataset.action === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    elements.settings.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
elements.sectionsClose.addEventListener("click", closeSections);
elements.sectionsBackdrop.addEventListener("click", closeSections);
elements.sectionsList.addEventListener("click", (event) => {
  const button = event.target.closest(".section-jump");
  if (!button) return;
  closeSections();
  setReadMode(true);
  highlightSection(Number(button.dataset.sectionIndex), true, "auto");
  startSpeech(Number(button.dataset.startWord));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Tab" && mobileVoicePicker.matches && !elements.voicePickerPanel.hidden) {
    const controls = [...elements.voicePickerPanel.querySelectorAll("button, input, [tabindex='0']")]
      .filter((element) => !element.disabled && element.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus({ preventScroll: true });
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus({ preventScroll: true });
    }
  }
  if (event.key === "Escape" && !elements.sectionsPanel.hidden) closeSections();
  if (event.key === "Escape" && !elements.childLockDialog.hidden) closeChildLockDialog();
  if (event.key === "Escape" && !elements.exportDialog.hidden) closeExportDialog();
  if (event.key === "Escape" && !elements.shareDialog.hidden) closeShareDialog();
  if (event.key === "Escape" && !elements.voicePickerPanel.hidden) closeVoicePicker();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".voice-id-control")) closeVoiceIdPanels();
  if (!elements.voicePickerPanel.hidden && !event.target.closest(".voice-field")
    && !(state.voicePickerRole && event.target.closest("#playButton"))) closeVoicePicker();
});
elements.fontSelect.addEventListener("change", () => selectFont(elements.fontSelect.value));
elements.speedSlider.addEventListener("input", handleSpeedInput);
elements.speedSlider.addEventListener("change", commitSpeedChange);

window.addEventListener("beforeunload", () => {
  flushLibrary();
  if (supportsSpeech) synth.cancel();
  state.fishAudio?.pause();
  if (state.fishObjectUrl) URL.revokeObjectURL(state.fishObjectUrl);
});
window.addEventListener("scroll", updateFloatingSettingsButton, { passive: true });
window.addEventListener("resize", updateFloatingSettingsButton);

// Accept common AI dialogue formats, but only when role mode is explicitly enabled.
function matchRoleLine(line) {
  const clean = line.trim().replace(/^\*\*([^*]+)\*\*/u, "$1").trim();
  return clean.match(/^\(([^()\n]+)\)\s*[:：—–-]?[ \t]*(.*)$/u)
    || clean.match(/^\[([^\]\n]+)\]\s*[:：—–-]?[ \t]*(.*)$/u)
    || clean.match(/^([\p{L}][\p{L}\p{N} _.'’\-]{0,59})[:：][ \t]*(.*)$/u)
    || clean.match(/^((?:Человек|Участник|Голос|Speaker|Person)\s*\d+)\s*[—–-]\s*(.*)$/iu);
}

function parseRoles(text) {
  const turns = [];
  let role = "Рассказчик";
  let lines = [];
  const flush = () => {
    const text = lines.join("\n").trim();
    if (hasSpeakableText(normalizeForSpeech(text))) turns.push({ role, text });
    lines = [];
  };
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const match = matchRoleLine(line);
    if (match && match[1].trim()) {
      flush();
      role = match[1].trim().replace(/\s+/g, " ");
      lines.push(match[2]);
    } else {
      lines.push(line);
    }
  }
  flush();
  return turns;
}

function defaultRoleVoice() {
  return state.voiceChoices.find((voice) => voice.provider === "system" && voice.lang?.toLowerCase().startsWith("ru") && roleVoiceAvailable(voice))
    || state.voiceChoices.find(roleVoiceAvailable);
}

function voiceForItem(item) {
  return item?.role ? state.roleVoices[item.role] || defaultRoleVoice() : state.selectedVoice;
}

function roleVoiceAvailable(voice) {
  if (!voice) return false;
  if (voice.provider === "fish") return state.fishAvailable;
  if (voice.provider === "gemini") return state.geminiAvailable;
  return state.voices.some((entry) => entry.voiceURI === voice.id);
}

function rolesReady(text = elements.textInput.value, voices = state.roleVoices) {
  const turns = parseRoles(text);
  return turns.length > 0 && turns.every((turn) => roleVoiceAvailable(voices[turn.role] || defaultRoleVoice()));
}

const rolesDialog = document.querySelector("#rolesDialog");
const rolesPrompt = document.querySelector("#rolesPrompt");
rolesPrompt.value = t`Подготовь следующий текст для озвучивания по ролям. Сохрани исходные реплики, их порядок и язык. Каждую реплику начинай с новой строки с меткой (Человек 1), (Человек 2) и так далее; если имена известны, используй (Анна), (Иван). Для одного участника всегда используй одну и ту же метку. Авторский текст помечай (Рассказчик). Не добавляй Markdown, пояснения или список участников. Пример:
(Человек 1) Привет!
(Человек 2) Привет, как дела?
(Человек 1) Хорошо!

Текст для подготовки:
[Вставь исходный текст]`;

function syncRolesButton() {
  document.querySelector("#rolesToggle").checked = state.roleMode;
  document.querySelector("#rolesSettingsToggle").checked = state.roleMode;
  const button = document.querySelector("#rolesButton");
  button.setAttribute("aria-pressed", String(state.roleMode));
  button.textContent = state.roleMode ? t("По ролям · включено") : t("Читать по ролям");
}

function renderRoleChoices() {
  if (!elements.voicePickerPanel.hidden) return;
  const container = document.querySelector("#rolesVoices");
  document.querySelector("#rolesSettings").hidden = !state.roleMode;
  document.querySelector("#rolesDisable").disabled = state.childLocked;
  document.querySelector("#rolesSettingsToggle").disabled = state.childLocked;
  document.querySelector("#rolesToggle").disabled = state.childLocked;
  elements.voicePickerButton.closest(".voice-field").hidden = state.roleMode;
  container.replaceChildren();
  if (!state.roleMode) return;
  const names = [...new Set(parseRoles(elements.textInput.value).map((turn) => turn.role))];
  document.querySelector("#rolesCount").textContent = `${names.length} ${pluralize(names.length, [t("роль"), t("роли"), t("ролей")])}`;
  const hasMarkers = elements.textInput.value.split(/\r?\n/).some((line) => matchRoleLine(line));
  document.querySelector("#rolesExplanation").textContent = !names.length
    ? t("Вставь текст с метками (Анна) и (Иван) — здесь появится выбор голоса для каждого участника.")
    : !hasMarkers
      ? t("Метки участников не найдены: пока весь текст читает Рассказчик. Добавь перед репликами (Анна), (Иван) или подготовь текст с помощью запроса в попапе.")
      : t("Для каждого участника — своё имя и голос с поиском. Имена и метки не произносятся. Запуск — кнопкой «Слушать».");
  for (const name of names) {
    const voice = voiceForItem({ role: name });
    const field = document.createElement("div");
    field.className = "field voice-field";
    const label = document.createElement("span");
    label.textContent = name;
    const nameInput = document.createElement("input");
    nameInput.className = "role-name-input";
    nameInput.type = "text";
    nameInput.value = state.roleNames[name] || (name === "Рассказчик" ? t("Рассказчик") : name);
    nameInput.maxLength = 80;
    nameInput.disabled = state.childLocked;
    nameInput.setAttribute("aria-label", t`Имя участника: ${name}`);
    nameInput.addEventListener("change", () => {
      state.roleNames[name] = nameInput.value.trim() || name;
      nameInput.value = state.roleNames[name];
      storage.set("roleNames", JSON.stringify(state.roleNames));
      button.setAttribute("aria-label", t`Выбрать голос: ${state.roleNames[name]}`);
      renderTextPreview(elements.textInput.value);
    });
    const button = document.createElement("button");
    button.type = "button";
    button.className = "voice-picker-button role-voice-button";
    button.dataset.role = name;
    button.disabled = state.childLocked;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "voicePickerPanel");
    button.setAttribute("aria-label", t`Выбрать голос: ${state.roleNames[name] || name}`);
    const copy = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = state.roleVoices[name] ? voice.name : t("Голос по умолчанию");
    const meta = document.createElement("small");
    meta.textContent = voice && !roleVoiceAvailable(voice) ? t("Голос недоступен — выбери другой") : (voice?.meta || t("Поиск по имени и языку"));
    copy.append(title, meta);
    const arrow = document.createElement("span");
    arrow.textContent = "↓";
    arrow.setAttribute("aria-hidden", "true");
    button.append(copy, arrow);
    button.addEventListener("click", () => {
      if (!elements.voicePickerPanel.hidden && state.voicePickerRole === name) closeVoicePicker();
      else openVoicePicker(name, button);
    });
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "text-button";
    reset.textContent = t("Вернуть голос по умолчанию");
    reset.hidden = !state.roleVoices[name];
    reset.disabled = state.childLocked;
    reset.addEventListener("click", () => {
      delete state.roleVoices[name];
      storage.set("roleVoices", JSON.stringify(state.roleVoices));
      renderRoleChoices();
      if (state.speaking) startSpeech(state.currentWord);
    });
    const voiceIdControl = createVoiceIdControl(() => voiceForItem({ role: name }));
    field.append(label, nameInput, voiceIdControl, button, reset);
    container.append(field);
  }

}

function openRolesDialog() {
  if (state.childLocked) return;
  closeVoicePicker();
  document.querySelector("#rolesStatus").textContent = "";
  if (!rolesDialog.open) rolesDialog.showModal();
}

document.querySelector("#rolesButton").addEventListener("click", openRolesDialog);
document.querySelector("#rolesClose").addEventListener("click", () => rolesDialog.close());
document.querySelector("#rolesCopy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(rolesPrompt.value);
    document.querySelector("#rolesStatus").textContent = t("Запрос скопирован — вставь его в свой ИИ-чат вместе с исходным текстом.");
  } catch {
    rolesPrompt.select();
    document.querySelector("#rolesStatus").textContent = t("Скопируй выделенный запрос: Ctrl+C или ⌘C.");
  }
});
function setRoleMode(enabled) {
  if (state.childLocked) return;
  closeVoicePicker();
  stopSpeech(enabled ? t("Чтение по ролям включено") : t("Обычное чтение"), false);
  state.roleMode = enabled;
  storage.set("roleMode", String(enabled));
  resetSavedPosition();
  syncRolesButton();
  updateTextMeta();
  document.querySelector("#rolesStatus").textContent = enabled
    ? t("Режим включён. Закрой окно — голоса участников находятся в настройках на странице.")
    : t("Включено обычное чтение.");
}

document.querySelector("#rolesToggle").addEventListener("change", (event) => setRoleMode(event.target.checked));
document.querySelector("#rolesSettingsToggle").addEventListener("change", (event) => setRoleMode(event.target.checked));
document.querySelector("#rolesDisable").addEventListener("click", () => setRoleMode(false));

initialize()
  .then(updateFloatingSettingsButton)
  .catch(() => updatePlayer("idle", t("Не удалось запустить Voicy")));
