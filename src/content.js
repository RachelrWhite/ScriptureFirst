// Runs on every page. If the page's site is on the user's list and sites are
// currently locked, covers the page with the ScriptureFirst overlay.
// The overlay lives in a closed shadow root so the site's CSS can't touch it.

(() => {
  if (window.top !== window) return; // top frame only
  if (!globalThis.SF || !globalThis.SF_PASSAGES) return;

  const { escapeHtml: esc, BOOK_SVG } = SF;
  const siteLabel = location.hostname.replace(/^www\./, "");

  const CHECK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .backdrop {
      position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
      padding: 24px; overflow: auto;
      background:
        radial-gradient(ellipse at 30% 10%, rgba(255, 214, 170, .35), transparent 55%),
        linear-gradient(170deg, #b9a79a 0%, #6f7c72 38%, #3c5446 70%, #22352b 100%);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1f2a24; font-size: 16px; line-height: 1.5;
      animation: sf-fade .25s ease-out;
    }
    @keyframes sf-fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .backdrop { animation: none; } }

    .card {
      width: 100%; max-width: 680px; max-height: calc(100vh - 48px);
      display: flex; flex-direction: column;
      background: #fbfaf6; border-radius: 14px; overflow: hidden;
      box-shadow: 0 24px 60px rgba(0,0,0,.35), 0 2px 8px rgba(0,0,0,.15);
    }
    .card.sm { max-width: 440px; }

    button { font: inherit; cursor: pointer; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      border: 0; border-radius: 8px; padding: 12px 20px; font-size: 16px; font-weight: 600;
      transition: background .15s, opacity .15s;
    }
    .btn.primary { background: #2f5d46; color: #fff; }
    .btn.primary:hover:not(:disabled) { background: #264d3a; }
    .btn.primary:disabled { opacity: .45; cursor: not-allowed; }
    .btn.ghost { background: transparent; color: #2f5d46; padding-left: 8px; padding-right: 8px; }
    .btn.ghost:hover { background: #eef2ee; }
    .btn.block { width: 100%; }
    .btn:focus-visible, textarea:focus-visible, .icon:focus-visible { outline: 3px solid #9cc2ad; outline-offset: 2px; }

    .muted { color: #6b746e; font-size: 14px; }
    .logo { width: 56px; height: 56px; color: #2f5d46; margin: 0 auto; }
    .logo svg, .brand svg { width: 100%; height: 100%; display: block; }

    /* Step 1: intro */
    .intro { padding: 36px 32px 28px; text-align: center; }
    .intro h1 { font-size: 30px; margin: 10px 0 4px; font-weight: 700; color: #1f2a24; letter-spacing: -.01em; }
    .tagline { margin: 0 0 20px; color: #4b5650; }
    .lead { margin: 0 0 24px; color: #2c3630; font-size: 15px; }
    .intro .muted { margin: 16px 0 0; }

    /* Header bar for steps 2-3 */
    .bar {
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding: 16px 24px; border-bottom: 1px solid #e7e4dc; flex: none;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; color: #1f2a24; }
    .brand .mark { width: 28px; height: 28px; color: #2f5d46; }
    .today { text-align: right; font-size: 12px; color: #6b746e; line-height: 1.3; }
    .today strong { display: block; color: #1f2a24; font-size: 14px; }

    .scroll { overflow-y: auto; flex: 1 1 auto; min-height: 0; }
    .pad { padding: 24px; }

    /* Step 2: reading */
    .tools { display: flex; gap: 4px; padding: 10px 20px 0; flex: none; }
    .icon {
      border: 1px solid #e0ddd4; background: #fff; color: #3a4640; border-radius: 6px;
      padding: 4px 10px; font-size: 14px;
    }
    .icon:hover { background: #f2f0ea; }
    .scripture {
      font-family: Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif;
      padding: 8px 36px 24px; color: #1f2a24;
    }
    .scripture h2 { text-align: center; font-size: 1.6em; font-weight: 600; margin: 8px 0 2px; }
    .scripture .theme { text-align: center; font-style: italic; color: #6b746e; margin: 0 0 20px; font-size: .95em; }
    .verse { display: grid; grid-template-columns: 2em 1fr; gap: 6px; margin: 0 0 16px; font-size: 1.08em; line-height: 1.6; }
    .verse .num { color: #8a7f6a; font-size: .85em; padding-top: .15em; text-align: right; padding-right: 6px; }

    .actions {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 14px 24px; border-top: 1px solid #e7e4dc; background: #f6f4ee; flex: none;
    }

    /* Step 3: journal */
    .h2 { font-size: 24px; font-weight: 700; margin: 0 0 6px; color: #1f2a24; }
    .sub { margin: 0 0 16px; color: #4b5650; font-size: 15px; }
    .prompt {
      background: #eef3ef; border-left: 4px solid #2f5d46; border-radius: 6px;
      padding: 12px 16px; margin: 0 0 16px;
    }
    .prompt .label { display: block; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #2f5d46; font-weight: 700; margin-bottom: 4px; }
    .prompt p { margin: 0; font-family: Georgia, serif; font-size: 16px; color: #1f2a24; }
    textarea {
      width: 100%; min-height: 180px; resize: vertical; padding: 12px 14px;
      border: 1px solid #d8d5cc; border-radius: 8px; background: #fff; color: #1f2a24;
      font: 15px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    }
    textarea::placeholder { color: #9aa29d; }
    .count { text-align: right; font-size: 13px; color: #6b746e; margin-top: 6px; }
    .count.ok { color: #2f5d46; font-weight: 600; }
    .error { color: #a33; font-size: 14px; margin: 8px 0 0; }

    /* Step 4: done */
    .done { padding: 40px 32px 32px; text-align: center; }
    .check {
      width: 76px; height: 76px; border-radius: 50%; background: #d8e8dd; color: #2f5d46;
      display: flex; align-items: center; justify-content: center; margin: 0 auto 18px;
    }
    .check svg { width: 40px; height: 40px; }
    .done h2 { font-size: 26px; margin: 0 0 8px; color: #1f2a24; }
    .done p { margin: 0 0 22px; color: #3a4640; }
    .done .muted { margin: 16px 0 0; }

    @media (max-width: 520px) {
      .backdrop { padding: 8px; }
      .card { max-height: calc(100vh - 16px); }
      .scripture { padding: 8px 18px 20px; }
      .actions { flex-direction: column-reverse; align-items: stretch; }
      .today { display: none; }
    }
  `;

  let host = null;
  let card = null;
  let step = null;
  let passage = null;
  let prompt = "";
  let settings = null;
  let draft = "";
  let fontScale = 1;
  let mediaTimer = null;
  let relockTimer = null;
  let observer = null;
  let savedOverflow = null;

  // ---------- lock / unlock logic ----------

  async function evaluate() {
    let state;
    try {
      state = await SF.getState();
    } catch {
      return; // extension was reloaded/removed; this old script is orphaned
    }
    clearTimeout(relockTimer);

    if (!SF.siteMatches(location.hostname, state.sites)) {
      removeOverlay();
      return;
    }

    if (SF.isUnlocked(state)) {
      if (step !== "done") removeOverlay();
      const ms = state.unlockedUntil - Date.now();
      relockTimer = setTimeout(evaluate, Math.min(ms + 500, 2147483000));
      return;
    }

    if (!host) {
      passage = SF.currentPassage(state);
      prompt = SF.currentPrompt(state);
      settings = state.settings;
      draft = "";
      showOverlay();
    }
  }

  // ---------- overlay lifecycle ----------

  function showOverlay() {
    host = document.createElement("scripturefirst-overlay");
    host.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;display:block;";
    const shadow = host.attachShadow({ mode: "closed" });
    shadow.innerHTML = `<style>${CSS}</style><div class="backdrop"><div class="card" role="dialog" aria-modal="true" aria-label="ScriptureFirst"></div></div>`;
    card = shadow.querySelector(".card");

    // Keep the site's keyboard shortcuts from reacting while the user types.
    for (const type of ["keydown", "keyup", "keypress"]) {
      host.addEventListener(type, (e) => e.stopPropagation());
    }

    document.documentElement.appendChild(host);

    // Some sites rebuild the DOM; put the overlay back if it gets removed.
    observer = new MutationObserver(() => {
      if (host && !host.isConnected) document.documentElement.appendChild(host);
    });
    observer.observe(document.documentElement, { childList: true });

    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    // Pause autoplaying videos/audio underneath.
    mediaTimer = setInterval(() => {
      document.querySelectorAll("video, audio").forEach((m) => {
        if (!m.paused) m.pause();
      });
    }, 500);

    renderIntro();
  }

  function removeOverlay() {
    if (!host) return;
    observer?.disconnect();
    clearInterval(mediaTimer);
    host.remove();
    document.documentElement.style.overflow = savedOverflow || "";
    host = card = step = null;
  }

  function on(action, fn) {
    card.querySelector(`[data-act="${action}"]`)?.addEventListener("click", fn);
  }

  function header() {
    return `
      <header class="bar">
        <div class="brand"><span class="mark">${BOOK_SVG}</span><span>ScriptureFirst</span></div>
        <div class="today">Today's Passage<strong>${esc(passage.reference)}</strong></div>
      </header>`;
  }

  // ---------- steps ----------

  function renderIntro() {
    step = "intro";
    card.className = "card sm";
    card.innerHTML = `
      <div class="intro">
        <div class="logo">${BOOK_SVG}</div>
        <h1>ScriptureFirst</h1>
        <p class="tagline">Pause. Read. Reflect. Then continue.</p>
        <p class="lead">Before visiting <strong>${esc(siteLabel)}</strong>, take a few minutes to read today's
          Book of Mormon passage and write a short reflection.</p>
        <button class="btn primary block" data-act="start">Start Today's Reading <span aria-hidden="true">→</span></button>
        <p class="muted">Today's Passage: ${esc(passage.reference)}</p>
      </div>`;
    on("start", renderRead);
    card.querySelector("[data-act=start]").focus();
  }

  function renderRead() {
    step = "read";
    card.className = "card";
    const verses = passage.verses
      .map((v) => `<p class="verse"><span class="num">${v.n}</span><span>${esc(v.text)}</span></p>`)
      .join("");
    card.innerHTML = `
      ${header()}
      <div class="tools">
        <button class="icon" data-act="smaller" title="Smaller text" aria-label="Smaller text">A−</button>
        <button class="icon" data-act="bigger" title="Larger text" aria-label="Larger text">A+</button>
      </div>
      <div class="scroll">
        <article class="scripture" style="font-size:${fontScale}em">
          <h2>${esc(passage.reference)}</h2>
          <p class="theme">${esc(passage.theme)}</p>
          ${verses}
        </article>
      </div>
      <footer class="actions">
        <span class="muted">Read slowly. Notice what stands out to you.</span>
        <button class="btn primary" data-act="next">Continue to Reflection <span aria-hidden="true">→</span></button>
      </footer>`;
    const article = card.querySelector(".scripture");
    const setScale = (d) => {
      fontScale = Math.min(1.6, Math.max(0.8, +(fontScale + d).toFixed(2)));
      article.style.fontSize = fontScale + "em";
    };
    on("smaller", () => setScale(-0.1));
    on("bigger", () => setScale(0.1));
    on("next", renderJournal);
  }

  function renderJournal() {
    step = "journal";
    card.className = "card";
    const min = Math.max(SF.MIN_WORDS_FLOOR, settings.minWords | 0);
    card.innerHTML = `
      ${header()}
      <div class="scroll pad">
        <h2 class="h2">Journal Reflection</h2>
        <p class="sub">Write about what you learned, what stood out to you, or how you can apply it in your life.</p>
        <div class="prompt"><span class="label">Reflection question</span><p>${esc(prompt)}</p></div>
        <textarea placeholder="Take a few minutes to write here…" aria-label="Journal entry"></textarea>
        <div class="count"><span class="wc">0</span> / ${min} words minimum</div>
        <p class="error" hidden></p>
      </div>
      <footer class="actions">
        <button class="btn ghost" data-act="back"><span aria-hidden="true">←</span> Re-read passage</button>
        <button class="btn primary" data-act="submit" disabled>Submit Reflection</button>
      </footer>`;

    const ta = card.querySelector("textarea");
    const wc = card.querySelector(".wc");
    const count = card.querySelector(".count");
    const submit = card.querySelector("[data-act=submit]");
    const update = () => {
      draft = ta.value;
      const n = SF.countWords(draft);
      wc.textContent = n;
      const ok = n >= min;
      count.classList.toggle("ok", ok);
      submit.disabled = !ok;
    };
    ta.value = draft;
    ta.addEventListener("input", update);
    update();
    ta.focus();

    on("back", renderRead);
    on("submit", async () => {
      if (SF.countWords(ta.value) < min) return;
      submit.disabled = true;
      try {
        await saveEntry(ta.value.trim());
      } catch (err) {
        const e = card.querySelector(".error");
        e.hidden = false;
        e.textContent = "Couldn't save your entry. Try reloading the page. Copy your text first so you don't lose it.";
        submit.disabled = false;
      }
    });
  }

  async function saveEntry(text) {
    const state = await SF.getState();
    const unlockedUntil = SF.computeUnlockUntil(state.settings.unlockMinutes);
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      createdAt: Date.now(),
      passageId: passage.id,
      reference: passage.reference,
      prompt,
      text,
      site: siteLabel
    };
    // Switch to the "done" screen first so the storage change event doesn't
    // remove the overlay before the user sees the confirmation.
    renderDone(unlockedUntil, state.settings.unlockMinutes);
    await SF.setState({
      journal: [entry, ...state.journal],
      passageIndex: state.passageIndex + 1,
      unlockedUntil
    });
  }

  function renderDone(unlockedUntil, minutes) {
    step = "done";
    card.className = "card sm";
    card.innerHTML = `
      <div class="done">
        <div class="check">${CHECK_SVG}</div>
        <h2>Reflection Saved!</h2>
        <p>Great job! Your entry was saved to your journal, and your sites are unlocked
          ${esc(SF.describeUnlock(unlockedUntil, minutes))}.</p>
        <button class="btn primary block" data-act="continue">Continue to ${esc(siteLabel)} <span aria-hidden="true">→</span></button>
        <p class="muted">See all your past entries anytime by clicking the ScriptureFirst icon in your toolbar.</p>
      </div>`;
    on("continue", () => {
      removeOverlay();
      evaluate(); // schedules the re-lock timer
    });
    card.querySelector("[data-act=continue]").focus();
  }

  // ---------- wiring ----------

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.sites || changes.unlockedUntil) evaluate();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") evaluate();
  });

  evaluate();
})();
