# ScriptureFirst

*Pause. Read. Reflect. Then continue.*

A Chrome extension that puts a Book of Mormon passage and a short journal entry in front of the sites you choose (Instagram, TikTok, and so on). Once you've read the passage and written at least 25 words, the site unlocks.

## Install (developer mode)

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select this folder.
4. Pin the ScriptureFirst icon to your toolbar.

After you edit any file, click the reload ↻ button on the extension card, then refresh the tabs you're testing in.

## How it works

- **Blocked sites:** manage them from the toolbar popup. Subdomains count too: `facebook.com` also covers `m.facebook.com`.
- **Flow:** intro screen → read the passage → answer the reflection question (25+ words) → sites unlock.
- **Unlock length:** the rest of the day by default. You can change it in the popup to 4h, 1h, 30m, or 15m.
- **Passages:** 15 passages in `src/passages.js`. Each reflection moves you to the next one. On the second pass through the list you get a different question for each passage.
- **Journal:** every entry is saved in `chrome.storage.local`, so it stays on this computer. Open it from the popup to search, copy, delete, or download everything as `.txt` or `.json`.

> Uninstalling the extension deletes the journal. Download a backup first.

## Files

```
manifest.json         Extension config (Manifest V3)
src/passages.js       Scripture passages + reflection questions
src/common.js         Shared storage/helpers
src/content.js        The full-screen overlay injected into blocked sites
popup/                Toolbar popup (progress, sites, settings)
journal/              Journal history page
icons/                Toolbar icons
```
