const $ = (id) => document.getElementById(id);
const esc = SF.escapeHtml;

$("logo").innerHTML = SF.BOOK_SVG;
$("quote").innerHTML = `“Feast upon the words of Christ…”<span>2 Nephi 32:3</span>`;

let currentTabSite = "";

async function render() {
  const state = await SF.getState();
  const unlocked = SF.isUnlocked(state);
  const today = SF.dayKey(Date.now());
  const todays = state.journal.filter((e) => SF.dayKey(e.createdAt) === today);
  const last = todays[0];

  // Progress
  const item = (on, text) =>
    `<li><span class="dot ${on ? "on" : ""}">${on ? "✓" : ""}</span><span>${text}</span></li>`;
  if (unlocked && last) {
    $("progress").innerHTML =
      item(true, `Read ${esc(last.reference)}`) +
      item(true, "Wrote reflection") +
      item(false, state.settings.unlockMinutes
        ? `Next passage: ${esc(SF.currentPassage(state).reference)}`
        : "Next passage unlocks tomorrow");
    $("status").textContent = `Sites unlocked ${SF.describeUnlock(state.unlockedUntil, state.settings.unlockMinutes)}.`;
  } else {
    const p = SF.currentPassage(state);
    $("progress").innerHTML = item(false, `Read ${esc(p.reference)}`) + item(false, "Write reflection");
    $("status").textContent = unlocked
      ? `Sites unlocked ${SF.describeUnlock(state.unlockedUntil, state.settings.unlockMinutes)}.`
      : `Sites are locked. Visit one of your blocked sites to start.${todays.length ? ` (${todays.length} reflection${todays.length > 1 ? "s" : ""} today)` : ""}`;
  }

  const s = SF.streak(state.journal);
  $("streak").hidden = s < 1;
  $("streak").textContent = `🔥 ${s}-day streak`;

  $("openJournal").textContent = `Open My Journal (${state.journal.length} ${state.journal.length === 1 ? "entry" : "entries"})`;

  // Sites
  $("sites").innerHTML = state.sites.length
    ? state.sites
        .map((site) => `<li><span>${esc(site)}</span><button class="x" data-site="${esc(site)}" title="Remove ${esc(site)}" aria-label="Remove ${esc(site)}">×</button></li>`)
        .join("")
    : `<li class="empty">No sites yet. Add one above.</li>`;

  const canAddCurrent = currentTabSite && !state.sites.includes(currentTabSite);
  $("addCurrent").hidden = !canAddCurrent;
  if (canAddCurrent) $("addCurrent").textContent = `+ Add current site (${currentTabSite})`;

  // Settings
  $("unlockMinutes").value = String(state.settings.unlockMinutes);
  $("minWords").value = state.settings.minWords;
}

async function addSite(raw) {
  const site = SF.normalizeSite(raw);
  const err = $("siteError");
  if (!site) {
    err.hidden = false;
    err.textContent = "That doesn't look like a website. Try something like youtube.com.";
    return;
  }
  err.hidden = true;
  const state = await SF.getState();
  if (!state.sites.includes(site)) {
    await SF.setState({ sites: [...state.sites, site].sort() });
  }
  $("siteInput").value = "";
  render();
}

$("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  addSite($("siteInput").value);
});

$("addCurrent").addEventListener("click", () => addSite(currentTabSite));

$("sites").addEventListener("click", async (e) => {
  const btn = e.target.closest("button.x");
  if (!btn) return;
  const state = await SF.getState();
  await SF.setState({ sites: state.sites.filter((s) => s !== btn.dataset.site) });
  render();
});

$("unlockMinutes").addEventListener("change", async () => {
  const state = await SF.getState();
  await SF.setState({ settings: { ...state.settings, unlockMinutes: Number($("unlockMinutes").value) } });
  render();
});

$("minWords").addEventListener("change", async () => {
  let n = parseInt($("minWords").value, 10);
  if (!Number.isFinite(n)) n = SF.MIN_WORDS_FLOOR;
  n = Math.min(500, Math.max(SF.MIN_WORDS_FLOOR, n));
  const state = await SF.getState();
  await SF.setState({ settings: { ...state.settings, minWords: n } });
  render();
});

$("lockNow").addEventListener("click", async () => {
  await SF.setState({ unlockedUntil: 0 });
  render();
});

$("openJournal").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("journal/journal.html") });
});

(async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url && /^https?:/.test(tab.url)) currentTabSite = SF.normalizeSite(tab.url);
  } catch {}
  render();
})();
