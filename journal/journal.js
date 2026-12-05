const $ = (id) => document.getElementById(id);
const esc = SF.escapeHtml;

$("logo").innerHTML = SF.BOOK_SVG;

let journal = [];
const openPassages = new Set();

function matches(entry, q) {
  if (!q) return true;
  q = q.toLowerCase();
  return [entry.text, entry.reference, entry.prompt].some((f) => (f || "").toLowerCase().includes(q));
}

function render() {
  const q = $("search").value.trim();
  const passagesRead = new Set(journal.map((e) => e.passageId)).size;

  $("stats").innerHTML = `
    <div class="stat"><b>${journal.length}</b><span>${journal.length === 1 ? "entry" : "entries"}</span></div>
    <div class="stat"><b>${SF.streak(journal)}</b><span>day streak</span></div>
    <div class="stat"><b>${passagesRead}/${SF_PASSAGES.length}</b><span>passages studied</span></div>`;

  $("exportTxt").disabled = $("exportJson").disabled = journal.length === 0;

  if (!journal.length) {
    $("list").innerHTML = `
      <div class="empty">
        <span class="mark">${SF.BOOK_SVG}</span>
        <p>No journal entries yet.<br/>Visit one of your blocked sites to read your first passage and write a reflection.</p>
      </div>`;
    return;
  }

  const shown = journal.filter((e) => matches(e, q));
  if (!shown.length) {
    $("list").innerHTML = `<div class="empty"><p>No entries match “${esc(q)}”.</p></div>`;
    return;
  }

  let html = "";
  let lastDay = "";
  for (const e of shown) {
    const day = SF.formatDate(e.createdAt);
    if (day !== lastDay) {
      html += `<h3 class="day">${esc(day)}</h3>`;
      lastDay = day;
    }
    const p = SF.findPassage(e.passageId);
    const open = openPassages.has(e.id);
    html += `
      <article class="entry" data-id="${esc(e.id)}">
        <div class="meta">
          <span class="ref">${esc(e.reference)}</span>
          <span class="when">${esc(SF.formatTime(e.createdAt))}${e.site ? ` · before ${esc(e.site)}` : ""}</span>
        </div>
        ${e.prompt ? `<div class="prompt">${esc(e.prompt)}</div>` : ""}
        <p class="text">${esc(e.text)}</p>
        ${open && p ? `<div class="passage">${p.verses.map((v) => `<p><sup>${v.n}</sup>${esc(v.text)}</p>`).join("")}</div>` : ""}
        <div class="actions">
          ${p ? `<button class="btn" data-act="passage">${open ? "Hide passage" : "Show passage"}</button>` : ""}
          <button class="btn" data-act="copy">Copy</button>
          <button class="btn danger" data-act="delete">Delete</button>
        </div>
      </article>`;
  }
  $("list").innerHTML = html;
}

function entryToText(e) {
  const lines = [`${SF.formatDate(e.createdAt)} ${SF.formatTime(e.createdAt)} — ${e.reference}`];
  if (e.prompt) lines.push(`Q: ${e.prompt}`);
  lines.push("", e.text);
  return lines.join("\n");
}

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const stamp = () => new Date().toISOString().slice(0, 10);

$("exportTxt").addEventListener("click", () => {
  const body = journal.map(entryToText).join("\n\n----------------------------------------\n\n");
  download(`scripturefirst-journal-${stamp()}.txt`, `ScriptureFirst Journal\n\n${body}\n`, "text/plain");
});

$("exportJson").addEventListener("click", () => {
  download(`scripturefirst-journal-${stamp()}.json`, JSON.stringify(journal, null, 2), "application/json");
});

$("search").addEventListener("input", render);

$("list").addEventListener("click", async (ev) => {
  const btn = ev.target.closest("button[data-act]");
  if (!btn) return;
  const id = btn.closest(".entry").dataset.id;
  const entry = journal.find((e) => e.id === id);
  if (!entry) return;

  if (btn.dataset.act === "passage") {
    openPassages.has(id) ? openPassages.delete(id) : openPassages.add(id);
    render();
  } else if (btn.dataset.act === "copy") {
    await navigator.clipboard.writeText(entryToText(entry));
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = "Copy"), 1200);
  } else if (btn.dataset.act === "delete") {
    if (!confirm(`Delete your entry on ${entry.reference}? This can't be undone.`)) return;
    const state = await SF.getState();
    await SF.setState({ journal: state.journal.filter((e) => e.id !== id) });
  }
});

async function load() {
  journal = (await SF.getState()).journal;
  render();
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.journal) load();
});

load();
