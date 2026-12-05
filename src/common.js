// Shared helpers used by the content script, popup, and journal page.
// Everything is stored in chrome.storage.local (stays on this computer).

globalThis.SF = (() => {
  const DEFAULTS = {
    sites: ["instagram.com", "facebook.com", "tiktok.com", "x.com"],
    settings: {
      unlockMinutes: 0, // 0 = rest of the day
      minWords: 25
    },
    passageIndex: 0,
    unlockedUntil: 0,
    journal: [] // newest first
  };

  const MIN_WORDS_FLOOR = 25;

  async function getState() {
    const data = await chrome.storage.local.get(Object.keys(DEFAULTS));
    const state = { ...structuredClone(DEFAULTS), ...data };
    state.settings = { ...DEFAULTS.settings, ...(data.settings || {}) };
    return state;
  }

  function setState(patch) {
    return chrome.storage.local.set(patch);
  }

  // "https://www.Instagram.com/reels/" -> "instagram.com"
  function normalizeSite(input) {
    let s = String(input || "").trim().toLowerCase();
    if (!s) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//.test(s)) s = "https://" + s;
    let host;
    try {
      host = new URL(s).hostname;
    } catch {
      return "";
    }
    host = host.replace(/^www\./, "").replace(/\.$/, "");
    if (!host.includes(".") && host !== "localhost") return "";
    return host;
  }

  // Matches the site itself and any subdomain (m.facebook.com matches facebook.com).
  function siteMatches(hostname, sites) {
    const h = String(hostname || "").toLowerCase().replace(/^www\./, "");
    return sites.some((s) => h === s || h.endsWith("." + s));
  }

  function countWords(text) {
    return (String(text || "").trim().match(/\S+/g) || []).length;
  }

  function computeUnlockUntil(minutes, now = Date.now()) {
    if (!minutes) {
      const d = new Date(now);
      d.setHours(24, 0, 0, 0); // next local midnight
      return d.getTime();
    }
    return now + minutes * 60 * 1000;
  }

  function isUnlocked(state, now = Date.now()) {
    return state.unlockedUntil > now;
  }

  function passageAt(index) {
    const list = globalThis.SF_PASSAGES;
    return list[((index % list.length) + list.length) % list.length];
  }

  function currentPassage(state) {
    return passageAt(state.passageIndex);
  }

  function currentPrompt(state) {
    const list = globalThis.SF_PASSAGES;
    const p = currentPassage(state);
    const round = Math.floor(state.passageIndex / list.length);
    return p.prompts[round % p.prompts.length];
  }

  function findPassage(id) {
    return globalThis.SF_PASSAGES.find((p) => p.id === id) || null;
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function formatDate(ts) {
    return new Date(ts).toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function describeUnlock(unlockedUntil, minutes) {
    if (!minutes) return "for the rest of today";
    return "until " + formatTime(unlockedUntil);
  }

  function dayKey(ts) {
    const d = new Date(ts);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  // Consecutive days (ending today, or yesterday if nothing yet today) with an entry.
  function streak(journal) {
    const days = new Set(journal.map((e) => dayKey(e.createdAt)));
    const d = new Date();
    if (!days.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
    let count = 0;
    while (days.has(dayKey(d.getTime()))) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  const BOOK_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M2 5.6c0-.8.7-1.4 1.5-1.3 2.8.3 5.5 1.1 7.75 2.6v13.1c-2.3-1.5-5-2.3-7.8-2.6C2.6 17.3 2 16.7 2 15.9z"/>' +
    '<path d="M22 5.6c0-.8-.7-1.4-1.5-1.3-2.8.3-5.5 1.1-7.75 2.6v13.1c2.3-1.5 5-2.3 7.8-2.6.8-.1 1.45-.7 1.45-1.5z"/>' +
    "</svg>";

  return {
    DEFAULTS, MIN_WORDS_FLOOR, BOOK_SVG,
    getState, setState, normalizeSite, siteMatches, countWords,
    computeUnlockUntil, isUnlocked, passageAt, currentPassage, currentPrompt,
    findPassage, formatTime, formatDate, describeUnlock, dayKey, streak, escapeHtml
  };
})();
