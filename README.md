# 🌸 Sakura & Sikka

**Spend Mindfully. Save Happily. Grow Patiently.**

A beautiful Indo-Japanese personal finance and habit companion PWA. No accounts. No servers. No tracking. Everything stays on your device.

---

## Features

- **Home Dashboard** — Personalized greeting, daily quote, monthly summary, savings progress, recent transactions, today's philosophy
- **My Money** — Full expense tracker: add/edit/delete transactions, category budgets, monthly reports, savings goals
- **My Seven Principles** — Interactive Japanese philosophy habit tracker (Kakeibo, Kaizen, Mottainai, etc.)
- **Mind Check** — Randomized reflective questions with mindful responses
- **My Journal** — Private local journal with mood tracking, tags, and search
- **Settings** — Financial setup, PIN lock, JSON export/import, CSV export, data clear

---

## Folder Structure

```
sakura-sikka/
├── index.html          ← Main application
├── styles.css          ← All styles
├── app.js              ← All logic (IndexedDB, state, rendering)
├── service-worker.js   ← Offline caching
├── manifest.json       ← PWA manifest
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
└── README.md
```

---

## GitHub Repository Setup

1. Create a new repository on GitHub (e.g. `sakura-sikka`)
2. Upload all files maintaining the folder structure above
3. Commit and push

```bash
git init
git add .
git commit -m "Initial commit — Sakura & Sikka PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/sakura-sikka.git
git push -u origin main
```

---

## GitHub Pages Deployment

1. Go to your repository on GitHub
2. Click **Settings** → **Pages**
3. Under "Build and deployment", set Source to **Deploy from a branch**
4. Select **main** branch and **/ (root)** folder
5. Click **Save**
6. Your app will be live at: `https://YOUR_USERNAME.github.io/sakura-sikka/`

> The app uses relative paths (`./`) so it works correctly under a GitHub Pages subpath.

---

## Install on iPhone (iOS)

1. Open Safari and visit your GitHub Pages URL
2. Tap the **Share** button (box with arrow)
3. Tap **Add to Home Screen**
4. Name it "Sakura & Sikka" and tap **Add**
5. It will appear as an app icon on your home screen

---

## Install on Android

1. Open Chrome and visit your GitHub Pages URL
2. Tap the **three-dot menu** (top right)
3. Tap **Add to Home screen** or **Install app**
4. Confirm installation

---

## Testing Checklist

- [ ] First-time onboarding shows (name input)
- [ ] Name saved after browser refresh
- [ ] Name saved after closing and reopening browser
- [ ] Greeting uses saved name correctly
- [ ] Add income transaction — appears in overview
- [ ] Add expense transaction — deducts from balance
- [ ] Edit transaction — values update correctly
- [ ] Delete transaction — removed from list
- [ ] Monthly budgets save and display progress
- [ ] Category budget overage shows gentle message (not shaming)
- [ ] Savings goal shows progress bar
- [ ] Goal completion triggers celebration animation
- [ ] All 7 principles mark-as-done works
- [ ] 7/7 completion triggers celebration
- [ ] Streak dots show last 7 days correctly
- [ ] Mind Check shows random questions
- [ ] Same question does not repeat immediately
- [ ] Mind Check response saves to journal
- [ ] Journal entry saves and shows in list
- [ ] Journal search filters correctly
- [ ] Journal edit and delete work
- [ ] JSON export downloads valid file
- [ ] JSON import restores data correctly
- [ ] CSV export downloads valid file
- [ ] PIN set → app locks after configured inactivity
- [ ] PIN unlock works with correct PIN
- [ ] Wrong PIN shows error, does not unlock
- [ ] PIN disable works from settings
- [ ] Clear all data wipes everything and reloads
- [ ] App works offline after first load
- [ ] All buttons functional — no dead UI
- [ ] Responsive on 375px mobile screen
- [ ] No duplicate transactions on save

---

## Privacy

All data is stored locally using **IndexedDB** (transactions, journal, goals, habits) and **localStorage** (settings, preferences). No data is transmitted to any server. Google Fonts loads from Google's CDN for typography only — no personal data is included.

> **Important:** Clearing browser site data or uninstalling the browser may remove your data. Export a backup (JSON) regularly from Settings.

---

## Data Persistence Note

This app uses browser storage, not cloud storage. Your data lives on **this device in this browser**. For safety:
- Export a JSON backup regularly from **Settings → Export Backup**
- If you reinstall the browser or clear site data, your data will be lost
- The app recommends regular backups prominently
