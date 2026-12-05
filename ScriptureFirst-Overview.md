# ScriptureFirst: Project Overview & Scripture List

November 5, 2026

ScriptureFirst is a Chrome extension that asks you to read a Book of Mormon passage and write a short journal entry before you can open distracting websites like Instagram or TikTok. It works like an "Instagram delay" app, but instead of a timer, the pause is spent in the scriptures.

I'm collecting more passages and reflection questions for it. **If you have a favorite scripture, see the last section for how to suggest it.**

## What it is

- **Who it's for:** anyone who wants scrolling to start with a few minutes of scripture study.
- **What it does:** when you visit a site on your block list, a full-screen overlay covers the page. You read today's passage, answer a reflection question in at least 25 words, and then the site unlocks.
- **Where your writing goes:** every reflection is saved to a private journal inside the extension, which you can look back on, search, and download.
- **Content so far:** 15 Book of Mormon passages, each with two reflection questions.

## How it works

The extension has three parts: the overlay on blocked sites, the toolbar popup, and the journal page.

**The overlay.** It appears when you open a blocked site while your sites are locked:

1. **Intro:** "Pause. Read. Reflect. Then continue." with a Start button.
2. **Read:** the passage with verse numbers in a book-style font. You can make the text bigger or smaller.
3. **Reflect:** a reflection question about the passage and a writing box with a live word counter. Submit stays off until you reach 25 words.
4. **Done:** a confirmation screen and a button to continue to the site.

While it's up, the overlay pauses any video playing underneath and stops the site's keyboard shortcuts from firing as you type.

**The toolbar popup** (click the extension icon):

- Today's progress: passage read, reflection written, and when sites lock again.
- A day streak counter.
- The blocked-site list: add a site by typing it or with one click on "Add current site," and remove sites with the ×. Subdomains are included, so `facebook.com` also covers `m.facebook.com`.
- Settings: how long sites stay unlocked after a reflection (rest of the day by default, or 4 hours, 1 hour, 30 minutes or 15 minutes) and the minimum word count (25 or more).
- A "Lock sites now" button for when you want to read the next passage early.

**The journal page** lists every entry by day, with the passage reference, the question, and what you wrote. You can search entries, reopen the passage, copy, delete, or download everything as a .txt or .json file.

**Passage order.** Each finished reflection moves you to the next passage. After all 15, the list starts over with the second question for each passage, so repeat readings get a fresh question.

## Project review

Version 1 does everything in the original idea: a dashboard, a custom site list, a scripture overlay, a 25-word journal requirement, and saved journal history. It has been checked in a test browser and still needs a full run-through as an installed extension.

**What works well**

- The flow closely matches the original mockup: intro, read, reflect, done.
- Journal history was built in from the start, so there was no need for the "copy and paste your entry" workaround.
- Everything stays on your own computer. There are no accounts and nothing is sent to a server.
- Adding passages is easy: each one is a short block of text in a single file (`src/passages.js`).

**Current limitations**

- **Journal backups:** entries live only in that one Chrome browser. Uninstalling the extension deletes them, so download a backup first.
- **Permission warning:** Chrome says the extension can "read and change data on all websites." It needs that because you pick the blocked sites yourself.
- **Passage count:** 15 passages means repeats after about two weeks of daily use. That's why I'm asking for more.
- **Verse text:** the verse text was typed in by hand and should be checked against the official Book of Mormon text.
- **Determined users can skip it:** someone could turn the extension off. It's a speed bump, not a lock.

**Ideas for next steps**

- Add more passages from classmates.
- Let users add their own passages or questions from the popup.
- Sync the journal across devices, or export to Google Docs.
- A "study a whole chapter" mode for longer reading.

## Current scripture list

These are the 15 passages in the extension so far, in the order users see them. Check this list before suggesting one so we don't get duplicates.

| # | Reference | Theme | Reflection question 1 | Reflection question 2 |
| --- | --- | --- | --- | --- |
| 1 | 1 Nephi 3:7 | I Will Go and Do | Is there something the Lord has asked of you that feels hard right now? What "way" might He be preparing for you to accomplish it? | Nephi said "I will go and do" before he knew how. When have you acted in faith before seeing the whole path? What happened? |
| 2 | 2 Nephi 2:25–27 | Free to Choose | What does it mean to you to "act for yourself and not be acted upon"? Where in your life (including on your phone) do you feel acted upon? | Lehi teaches that we exist "that we might have joy" and are "free to choose." Which choices this week brought you real joy, and which pulled you toward captivity? |
| 3 | 2 Nephi 31:19–20 | Press Forward | Which part of pressing forward (steadfastness in Christ, a brightness of hope, or love of God and all men) do you most need to strengthen right now? What is one small step you can take today? | Nephi asks "if all is done" after we enter the path. What does continuing to press forward look like in your ordinary daily routine? |
| 4 | 2 Nephi 32:3, 8–9 | Feast and Pray | What is the difference between snacking on the scriptures and feasting upon the words of Christ? What would feasting look like for you this week? | Nephi says to pray first so the Lord will "consecrate thy performance." What is something you are doing today that you could invite God into? |
| 5 | Mosiah 2:17, 41 | In the Service of Your Fellow Beings | Who around you could use some service right now? How would serving them also be a way of serving God? | King Benjamin invites us to "consider on the blessed and happy state" of those who keep the commandments. When have you felt that kind of happiness? |
| 6 | Mosiah 3:19 | Putting Off the Natural Man | King Benjamin lists the qualities of a child: submissive, meek, humble, patient, full of love. Which of these is hardest for you right now, and why? | What does "yielding to the enticings of the Holy Spirit" look like in a real moment of your day? |
| 7 | Alma 32:21, 27–28 | Plant the Seed | Alma says even a desire to believe is a place to start. What is something you desire to believe or understand more deeply? | When have you felt the word "enlarge your soul" or "enlighten your understanding"? Describe that experience. |
| 8 | Alma 7:11–12 | He Knows How to Succor His People | Christ took upon Himself not only sins but also pains, sicknesses, and infirmities. What burden are you carrying that you could bring to Him? | How does knowing that the Savior understands your struggles "according to the flesh" change the way you approach Him in prayer? |
| 9 | Alma 37:6–7 | Small and Simple Things | What small and simple habit has made a big difference in your life? What is one more you could start? | How might a few minutes of scripture before scrolling be one of the "small means" the Lord uses in your life? |
| 10 | Alma 37:36–37 | Counsel with the Lord | What would it look like to "counsel with the Lord in all thy doings" for a decision you are facing right now? | Alma describes a whole day lived unto the Lord: morning, doings, thoughts, and night. Which part of your day most needs that focus? |
| 11 | Helaman 5:12 | A Sure Foundation | What "mighty winds" or storms are beating on you right now? How is Christ a foundation for you in them? | What are some concrete, day-to-day ways you build your foundation on Christ? |
| 12 | Ether 12:6, 27 | Weak Things Become Strong | What weakness are you most aware of right now? How might God use it to make you humble, and eventually strong? | Moroni says we receive no witness until after the trial of our faith. When has a witness come to you only after you stepped forward in faith? |
| 13 | 3 Nephi 11:10–11 | The Light and the Life of the World | Imagine hearing the Savior introduce Himself with these words. What stands out to you, and how would you respond? | Christ "suffered the will of the Father in all things." Where are you finding it hard to accept God's will right now? |
| 14 | Moroni 7:45–48 | The Pure Love of Christ | Which description of charity in verse 45 do you most want to develop? Who could you practice it with this week? | Mormon says to "pray unto the Father with all the energy of heart" to be filled with charity. Have you ever prayed specifically for this? What might change if you did? |
| 15 | Moroni 10:3–5 | Ask with Real Intent | Moroni asks us to remember how merciful the Lord has been. Write about a time you have seen His mercy in your own life. | What question would you like to ask God "with real intent" right now? What would you do with the answer? |

## Suggest a scripture

Send me a passage you love and a question that would help someone think about it. A good passage is 1 to 4 verses that make sense on their own. A good question asks about your own life, not a quiz fact.

Any book of the Book of Mormon works. Passages from Jacob, Enos, Words of Mormon, and the book of Mormon are especially welcome, since the list has none from those books yet.

Please include:

| Your name | Reference | Why you like it | Reflection question |
| --- | --- | --- | --- |
| | | | |
| | | | |
| | | | |

Ideas for better questions on any passage above are welcome too.
