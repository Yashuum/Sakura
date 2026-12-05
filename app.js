/* ================================================================
   SAKURA & SIKKA — Main Application
   ================================================================ */

'use strict';

// ─── DB ───────────────────────────────────────────────────────────
const DB = (() => {
  let db;
  const STORE_TX = 'transactions';
  const STORE_JOURNAL = 'journal';
  const STORE_GOALS = 'goals';
  const STORE_HABITS = 'habits';
  const STORE_REFLECTIONS = 'reflections';

  function open() {
    return new Promise((res, rej) => {
      if (db) return res(db);
      const req = indexedDB.open('sakura-sikka', 2);
      req.onupgradeneeded = e => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains(STORE_TX))
          d.createObjectStore(STORE_TX, { keyPath: 'id', autoIncrement: true });
        if (!d.objectStoreNames.contains(STORE_JOURNAL))
          d.createObjectStore(STORE_JOURNAL, { keyPath: 'id', autoIncrement: true });
        if (!d.objectStoreNames.contains(STORE_GOALS))
          d.createObjectStore(STORE_GOALS, { keyPath: 'id', autoIncrement: true });
        if (!d.objectStoreNames.contains(STORE_HABITS))
          d.createObjectStore(STORE_HABITS, { keyPath: 'id' });
        if (!d.objectStoreNames.contains(STORE_REFLECTIONS))
          d.createObjectStore(STORE_REFLECTIONS, { keyPath: 'id', autoIncrement: true });
      };
      req.onsuccess = e => { db = e.target.result; res(db); };
      req.onerror = e => rej(e.target.error);
    });
  }

  function tx(store, mode, fn) {
    return open().then(d => new Promise((res, rej) => {
      const t = d.transaction(store, mode);
      const s = t.objectStore(store);
      const req = fn(s);
      if (!req) return t.oncomplete ? t.oncomplete = () => res() : res();
      req.onsuccess = e => res(e.target.result);
      req.onerror = e => rej(e.target.error);
    }));
  }

  function getAll(store) {
    return open().then(d => new Promise((res, rej) => {
      const t = d.transaction(store, 'readonly');
      const s = t.objectStore(store);
      const req = s.getAll();
      req.onsuccess = e => res(e.target.result);
      req.onerror = e => rej(e.target.error);
    }));
  }

  return {
    add: (store, item) => tx(store, 'readwrite', s => s.add(item)),
    put: (store, item) => tx(store, 'readwrite', s => s.put(item)),
    del: (store, id) => tx(store, 'readwrite', s => s.delete(id)),
    get: (store, id) => tx(store, 'readonly', s => s.get(id)),
    getAll,
    clear: store => tx(store, 'readwrite', s => s.clear()),
    STORES: { TX: STORE_TX, JOURNAL: STORE_JOURNAL, GOALS: STORE_GOALS, HABITS: STORE_HABITS, REFLECTIONS: STORE_REFLECTIONS }
  };
})();

// ─── SETTINGS ─────────────────────────────────────────────────────
const Settings = {
  get: k => {
    try { const v = localStorage.getItem('ss_' + k); return v !== null ? JSON.parse(v) : null; } catch { return null; }
  },
  set: (k, v) => { try { localStorage.setItem('ss_' + k, JSON.stringify(v)); } catch {} },
  del: k => { try { localStorage.removeItem('ss_' + k); } catch {} }
};

// ─── HELPERS ──────────────────────────────────────────────────────
const currency = (n, cur) => {
  const sym = cur || Settings.get('currency') || '₹';
  return sym + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

const fmt = n => Number(n || 0).toLocaleString('en-IN');

const fmtDate = d => {
  const dt = new Date(d);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

const qs = s => document.querySelector(s);
const qsa = s => document.querySelectorAll(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

function showToast(msg, duration = 2500) {
  const t = qs('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function celebrate() {
  const c = el('div', 'confetti-container');
  document.body.appendChild(c);
  const colors = ['#E8B7BD', '#C9A96E', '#A8B59A', '#455B49', '#B87560'];
  for (let i = 0; i < 40; i++) {
    const p = el('div', 'confetti-piece');
    p.style.cssText = `left:${Math.random()*100}%;top:-10px;background:${colors[Math.floor(Math.random()*colors.length)]};animation-delay:${Math.random()*0.5}s;animation-duration:${1.5+Math.random()}s;width:${6+Math.random()*6}px;height:${6+Math.random()*6}px;border-radius:${Math.random()>0.5?'50%':'2px'}`;
    c.appendChild(p);
  }
  setTimeout(() => c.remove(), 3000);
}

// ─── QUOTES & PHILOSOPHY ──────────────────────────────────────────
const DAILY_QUOTES = [
  "Small savings create big freedom.",
  "Do not buy a new life with borrowed money.",
  "Your financial journey is yours alone.",
  "Spend money on what matters, not on what impresses.",
  "Consistency is more powerful than motivation.",
  "Be patient with your money and yourself.",
  "Every rupee saved is a step toward freedom.",
  "Wealth is built in the quiet moments of discipline.",
  "One better decision today is enough.",
  "Your future self will thank you for today's choice.",
  "Mindful spending is a form of self-respect.",
  "Financial peace comes from clarity, not more money.",
  "Save first, spend what remains.",
  "A calm mind makes better financial decisions.",
  "Progress, not perfection, is the goal.",
];

const PHILOSOPHIES = [
  { word: 'KAKEIBO', jp: '家計簿', meaning: 'Mindful budgeting', text: 'Record every expense with intention. Understanding where money goes is the first step to freedom.' },
  { word: 'KAIZEN', jp: '改善', meaning: 'Continuous improvement', text: 'One small improvement each day compounds into remarkable change over time.' },
  { word: 'MOTTAINAI', jp: 'もったいない', meaning: 'Avoid waste', text: 'Before replacing, ask if repairing or reusing serves you just as well.' },
  { word: 'GAMAN', jp: '我慢', meaning: 'Patient resilience', text: 'Financial growth rewards patience. Avoid emotional decisions; stay true to your long-term goals.' },
  { word: 'SHOSHIN', jp: '初心', meaning: "Beginner's mind", text: 'Approach every financial question with fresh curiosity. There is always more to learn.' },
  { word: 'SHOKUNIN', jp: '職人', meaning: 'Mastery of craft', text: 'Time spent developing your skills is time invested in your earning potential.' },
  { word: 'HARA HACHI BU', jp: '腹八分目', meaning: 'The 80% rule', text: 'Spend within 80% of your income. The 20% you save today funds the life you want tomorrow.' },
];

const CATEGORIES = [
  { label: '🍜 Food & Dining', value: 'food' },
  { label: '🛒 Groceries', value: 'groceries' },
  { label: '🚌 Transport', value: 'transport' },
  { label: '🛍️ Shopping', value: 'shopping' },
  { label: '🎬 Entertainment', value: 'entertainment' },
  { label: '⚡ Bills & Utilities', value: 'bills' },
  { label: '🏠 Rent', value: 'rent' },
  { label: '💊 Health', value: 'health' },
  { label: '📚 Education', value: 'education' },
  { label: '✈️ Travel', value: 'travel' },
  { label: '👨‍👩‍👧 Family', value: 'family' },
  { label: '🪥 Personal Care', value: 'personal' },
  { label: '📱 Subscriptions', value: 'subscriptions' },
  { label: '💳 EMI & Loans', value: 'emi' },
  { label: '📦 Other', value: 'other' },
];

function getCategoryLabel(val) {
  const c = CATEGORIES.find(c => c.value === val);
  return c ? c.label : val;
}

// ─── MIND CHECK QUESTIONS ──────────────────────────────────────────
const MC_QUESTIONS = [
  {
    id: 'mc1', category: 'Mood Check',
    q: 'How are you feeling financially today?',
    options: ['😌 Calm and in control', '😊 Positive and motivated', '😐 Neutral, just getting by', '😟 A little stressed'],
    responses: [
      'Calm is the foundation of good financial decisions. Keep this energy.',
      'Motivation is a gift — use it to build one good habit today.',
      'That is completely fine. Consistency matters more than excitement.',
      'Financial growth is not a race. Your goal is consistency, not perfection. Take one small step today.'
    ]
  },
  {
    id: 'mc2', category: 'Spending Check',
    q: 'Are you planning to buy something you do not actually need?',
    options: ['No, I am good', 'Maybe — still thinking', 'Yes, feeling the urge', 'Already did — feeling guilty'],
    responses: [
      'Wonderful. Mottainai lives in this moment.',
      'Wait 48 hours. The urge often fades naturally.',
      'Remember Mottainai. Before replacing something, consider whether it can still serve you.',
      'One purchase does not define your journey. Reflect on what drove it, then move forward gently.'
    ]
  },
  {
    id: 'mc3', category: 'Reflection',
    q: 'What was your best financial decision this week?',
    options: ['I cooked at home instead of ordering', 'I skipped an impulse purchase', 'I saved before spending', 'I learned something about money'],
    responses: [
      'Cooking at home is Mottainai in action — resourceful and nourishing.',
      'Pausing before spending is a superpower. Kaizen celebrated.',
      'Saving first is the oldest wealth-building secret. Shokunin of personal finance.',
      'Shoshin — the beginner\'s mind — is what keeps you growing. Keep learning.'
    ]
  },
  {
    id: 'mc4', category: 'Growth Check',
    q: 'Did you spend time learning something useful today?',
    options: ['Yes, something financial', 'Yes, a professional skill', 'No, but I want to', 'Not today'],
    responses: [
      'Shokunin. Every hour of learning is an investment that compounds forever.',
      'Skills are the most reliable path to increased earning. Well done.',
      'Even ten minutes counts. Kaizen does not demand perfection — just progress.',
      'Tomorrow is a fresh page. Even five minutes of learning tomorrow is enough.'
    ]
  },
  {
    id: 'mc5', category: 'Mindset Check',
    q: 'Are you comparing your financial journey with someone else\'s?',
    options: ['Honestly, yes', 'Sometimes I catch myself', 'I try not to', 'No, I focus on my own path'],
    responses: [
      'Your journey has roots others cannot see. Comparison is a thief of financial peace.',
      'The moment you notice it is the moment you can choose differently.',
      'Gaman. Patience with yourself includes not measuring your chapter against someone else\'s.',
      'That is the wisest financial mindset of all. Stay on your own path.'
    ]
  },
  {
    id: 'mc6', category: 'Spending Check',
    q: 'Would you still want a recent purchase after 48 hours of waiting?',
    options: ['Definitely yes', 'Probably yes', 'Not sure', 'Actually, probably not'],
    responses: [
      'Intentional purchases bring lasting satisfaction. No guilt here.',
      'Good — it passed the time test. Enjoy it without regret.',
      'The uncertainty itself is information. Next time, give it the 48-hour pause.',
      'This awareness is exactly what Kakeibo builds. The pause saved you money and space.'
    ]
  },
  {
    id: 'mc7', category: 'Progress Check',
    q: 'Are you happy with your financial progress this month?',
    options: ['Very happy', 'Mostly yes, small wins', 'So-so, could be better', 'Not really'],
    responses: [
      'Celebrate this. Financial discipline should bring happiness, not just bigger numbers.',
      'Small wins compound. Kaizen approves of this answer.',
      'Honest self-assessment is the first step to improvement. What one thing can you adjust?',
      'Gaman reminds us: resilience is built in the difficult months, not the easy ones.'
    ]
  },
  {
    id: 'mc8', category: 'Reflection',
    q: 'Which expense surprised you most this month?',
    options: ['Food and dining', 'Subscriptions I forgot about', 'Impulse shopping', 'Utilities or bills'],
    responses: [
      'Food is life — but Kakeibo helps us see where it can be more mindful.',
      'Subscription audits are powerful. Even cancelling one unused service adds up.',
      'Impulse purchases are human. Awareness is what changes the pattern over time.',
      'Fixed costs are worth reviewing once a year. Small renegotiations add up.'
    ]
  },
];

// ─── PIN UTILS ────────────────────────────────────────────────────
async function hashPin(pin) {
  const enc = new TextEncoder().encode(pin + 'sakura-salt-2024');
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ─── APP STATE ────────────────────────────────────────────────────
let currentPage = 'home';
let currentMoneyTab = 'overview';
let viewMonth = new Date();
let editingTxId = null;
let editingJournalId = null;
let editingGoalId = null;
let selectedTxType = 'expense';
let selectedTxCategory = 'food';
let selectedJournalMood = '';
let currentMCIndex = null;
let pinBuffer = '';

// ─── INIT ─────────────────────────────────────────────────────────
async function init() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }

  const name = Settings.get('name');
  if (!name) {
    showScreen('onboarding');
    return;
  }

  const pinEnabled = Settings.get('pinEnabled');
  if (pinEnabled) {
    const lastActive = Settings.get('lastActive');
    const timeout = (Settings.get('pinTimeout') || 5) * 60 * 1000;
    if (!lastActive || Date.now() - lastActive > timeout) {
      showScreen('pin');
      renderPinScreen('unlock');
      return;
    }
  }

  launchApp();
}

function showScreen(id) {
  qsa('.screen').forEach(s => s.classList.remove('active'));
  qs('#' + id + '-screen').classList.add('active');
}

function launchApp() {
  showScreen('main');
  Settings.set('lastActive', Date.now());
  navigateTo('home');
  setInterval(() => Settings.set('lastActive', Date.now()), 30000);
  startMindCheckScheduler();
}

// ─── ONBOARDING ───────────────────────────────────────────────────
qs('#onboard-continue').addEventListener('click', () => {
  const name = qs('#onboard-name').value.trim();
  if (!name) { showToast('Please enter your name 🌸'); return; }
  Settings.set('name', name);
  Settings.set('currency', '₹');
  launchApp();
});

qs('#onboard-name').addEventListener('keydown', e => {
  if (e.key === 'Enter') qs('#onboard-continue').click();
});

// ─── PIN SCREEN ───────────────────────────────────────────────────
let pinMode = 'unlock';
let newPinTemp = '';

function renderPinScreen(mode) {
  pinMode = mode;
  pinBuffer = '';
  newPinTemp = '';
  const isModal = mode === 'set' || mode === 'confirm';
  const titleEl = isModal ? qs('#pm-pin-title') : qs('#pin-title');
  const subEl = isModal ? qs('#pm-pin-subtitle') : qs('#pin-subtitle');
  if (titleEl) titleEl.textContent = mode === 'unlock' ? 'Welcome back 🌸' : mode === 'set' ? 'Set your PIN' : 'Confirm PIN';
  if (subEl) subEl.textContent = mode === 'unlock' ? 'Enter your PIN to continue' : mode === 'set' ? 'Choose a 4-digit PIN' : 'Enter it once more';
  renderPinDots();
}

function renderPinDots() {
  const inModal = pinMode === 'set' || pinMode === 'confirm';
  const dots = inModal
    ? qs('#pm-pin-dots')?.querySelectorAll('.pin-dot')
    : qs('#pin-screen')?.querySelectorAll('.pin-dot');
  if (dots) dots.forEach((d, i) => d.classList.toggle('filled', i < pinBuffer.length));
}

qs('#pin-screen').addEventListener('click', e => {
  if (pinMode === 'set' || pinMode === 'confirm') return; // modal handles these
  const btn = e.target.closest('.pin-btn');
  if (!btn) return;
  const val = btn.dataset.val;
  if (val === 'del') {
    pinBuffer = pinBuffer.slice(0, -1);
  } else if (pinBuffer.length < 4) {
    pinBuffer += val;
  }
  renderPinDots();
  if (pinBuffer.length === 4) handlePinComplete();
});

qs('#pin-modal').addEventListener('click', e => {
  const btn = e.target.closest('.pin-btn');
  if (!btn || btn.closest('.modal-close')) return;
  const val = btn.dataset.val;
  if (val === 'del') {
    pinBuffer = pinBuffer.slice(0, -1);
  } else if (pinBuffer.length < 4 && val !== '') {
    pinBuffer += val;
  }
  renderPinDots();
  if (pinBuffer.length === 4) handlePinComplete();
});

async function handlePinComplete() {
  const hash = await hashPin(pinBuffer);
  if (pinMode === 'unlock') {
    if (hash === Settings.get('pinHash')) {
      launchApp();
    } else {
      showToast('Wrong PIN. Try again.');
      pinBuffer = '';
      renderPinDots();
    }
  } else if (pinMode === 'set') {
    newPinTemp = pinBuffer;
    pinBuffer = '';
    renderPinScreen('confirm');
  } else if (pinMode === 'confirm') {
    if (pinBuffer === newPinTemp) {
      Settings.set('pinHash', await hashPin(pinBuffer));
      Settings.set('pinEnabled', true);
      showToast('PIN set successfully ✓');
      closeModal('pin-modal');
      renderSettings();
    } else {
      showToast('PINs did not match. Try again.');
      pinBuffer = '';
      newPinTemp = '';
      renderPinScreen('set');
    }
  }
}

// ─── NAVIGATION ───────────────────────────────────────────────────
function navigateTo(page) {
  currentPage = page;
  qsa('.page').forEach(p => p.classList.remove('active'));
  qs('#page-' + page).classList.add('active');
  qsa('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  qs('#fab').classList.toggle('hidden', page !== 'money');

  if (page === 'home') renderHome();
  else if (page === 'money') renderMoney();
  else if (page === 'habits') renderHabits();
  else if (page === 'mindcheck') renderMindCheck();
  else if (page === 'journal') renderJournal();
  else if (page === 'settings') renderSettings();
}

qsa('.nav-item').forEach(n => n.addEventListener('click', () => navigateTo(n.dataset.page)));

// ─── HOME ─────────────────────────────────────────────────────────
async function renderHome() {
  const name = Settings.get('name') || 'Friend';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  qs('#home-greeting').textContent = `${greeting}, ${name}! 🌸`;
  qs('#home-date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const quoteIdx = Math.floor(Date.now() / 86400000) % DAILY_QUOTES.length;
  qs('#home-quote').textContent = DAILY_QUOTES[quoteIdx];

  const phIdx = Math.floor(Date.now() / 86400000) % PHILOSOPHIES.length;
  const ph = PHILOSOPHIES[phIdx];
  qs('#home-ph-word').textContent = ph.word + ' ' + ph.jp;
  qs('#home-ph-meaning').textContent = ph.meaning;
  qs('#home-ph-text').textContent = ph.text;

  const txs = await DB.getAll(DB.STORES.TX);
  const mk = monthKey();
  const monthTxs = txs.filter(t => t.month === mk);

  const income = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const remaining = income - expenses;

  const monthlyIncome = Settings.get('monthlyIncome') || income;
  const savingsTarget = monthlyIncome * ((Settings.get('savingsPct') || 20) / 100);
  const actualSavings = Math.max(0, remaining);
  const savingsPct = monthlyIncome > 0 ? Math.min(100, Math.round((actualSavings / monthlyIncome) * 100)) : 0;

  qs('#home-income').textContent = currency(income);
  qs('#home-expenses').textContent = currency(expenses);
  qs('#home-remaining').textContent = currency(remaining);
  qs('#home-savings').textContent = currency(actualSavings);

  const barPct = savingsTarget > 0 ? Math.min(100, Math.round((actualSavings / savingsTarget) * 100)) : 0;
  qs('#home-savings-bar').style.width = barPct + '%';
  qs('#home-savings-label-left').textContent = `Saved ${currency(actualSavings)} of ${currency(savingsTarget)} target`;
  qs('#home-savings-label-right').textContent = savingsPct + '%';

  const recent = txs.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  renderTxList(qs('#home-recent-txs'), recent, true);

  const habits = Settings.get('todayHabits') || {};
  const todayKey = new Date().toDateString();
  const todayHabits = habits[todayKey] || [];
  const habitCount = todayHabits.length;
  qs('#home-habit-count').textContent = `${habitCount}/7 principles today`;
}

function renderTxList(container, txs, compact = false) {
  container.innerHTML = '';
  if (!txs.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🌸</div><div class="empty-state-title">No transactions yet</div><div class="empty-state-text">Add your first transaction to begin your Kakeibo journey.</div></div>`;
    return;
  }
  txs.forEach(t => {
    const item = el('div', 'tx-item');
    item.dataset.id = t.id;
    const catEmoji = (CATEGORIES.find(c => c.value === t.category) || {}).label || '📦';
    const emojiOnly = catEmoji.match(/^\S+/)?.[0] || '📦';
    item.innerHTML = `
      <div class="tx-icon ${t.type}"><span>${emojiOnly}</span></div>
      <div class="tx-info">
        <div class="tx-desc">${t.description || getCategoryLabel(t.category)}</div>
        <div class="tx-meta">${getCategoryLabel(t.category)} · ${fmtDate(t.date)}</div>
      </div>
      <div class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${currency(t.amount)}</div>
    `;
    if (!compact) {
      item.addEventListener('click', () => openEditTx(t));
    }
    container.appendChild(item);
  });
}

// ─── MONEY ────────────────────────────────────────────────────────
async function renderMoney() {
  renderMoneyTabs();
  updateMonthLabel();
  if (currentMoneyTab === 'overview') await renderMoneyOverview();
  else if (currentMoneyTab === 'transactions') await renderTransactions();
  else if (currentMoneyTab === 'budget') await renderBudget();
  else if (currentMoneyTab === 'reports') await renderReports();
  else if (currentMoneyTab === 'goals') await renderGoals();
}

function renderMoneyTabs() {
  qsa('.money-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === currentMoneyTab));
  qsa('.money-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === currentMoneyTab));
}

function updateMonthLabel() {
  const label = viewMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  qsa('.month-label').forEach(l => l.textContent = label);
}

qs('#month-prev').addEventListener('click', () => {
  viewMonth.setMonth(viewMonth.getMonth() - 1);
  updateMonthLabel();
  renderMoney();
});
qs('#month-next').addEventListener('click', () => {
  viewMonth.setMonth(viewMonth.getMonth() + 1);
  updateMonthLabel();
  renderMoney();
});

qsa('.money-tab').forEach(t => t.addEventListener('click', () => {
  currentMoneyTab = t.dataset.tab;
  renderMoneyTabs();
  renderMoney();
}));

async function renderMoneyOverview() {
  const txs = await DB.getAll(DB.STORES.TX);
  const mk = monthKey(viewMonth);
  const mTxs = txs.filter(t => t.month === mk);

  const income = mTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = mTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const net = income - expenses;
  const monthlyIncome = Settings.get('monthlyIncome') || income;
  const savingsPct = Settings.get('savingsPct') || 20;
  const savingsTarget = monthlyIncome * (savingsPct / 100);
  const actualSavings = Math.max(0, net);
  const rate = income > 0 ? ((actualSavings / income) * 100).toFixed(1) : 0;

  const ov = qs('#money-overview-content');
  ov.innerHTML = `
    <div class="summary-row" style="margin-top:14px">
      <div class="summary-card"><div class="summary-label">Income</div><div class="summary-value green">${currency(income)}</div></div>
      <div class="summary-card"><div class="summary-label">Expenses</div><div class="summary-value red">${currency(expenses)}</div></div>
      <div class="summary-card"><div class="summary-label">Net Cash Flow</div><div class="summary-value ${net >= 0 ? 'green' : 'red'}">${currency(net)}</div></div>
      <div class="summary-card"><div class="summary-label">Savings Rate</div><div class="summary-value gold">${rate}%</div></div>
    </div>
    <div style="padding:14px 16px 0">
      <div class="savings-bar-wrap" style="margin:0">
        <div class="savings-bar-label">
          <span>${currency(actualSavings)} saved of ${currency(savingsTarget)} target</span>
          <span>${savingsPct}% goal</span>
        </div>
        <div class="savings-bar-bg"><div class="savings-bar-fill" style="width:${savingsTarget>0?Math.min(100,(actualSavings/savingsTarget)*100):0}%"></div></div>
      </div>
    </div>
    <div class="section-header"><span class="section-title">Recent Transactions</span></div>
    <div id="money-overview-txs" class="tx-list"></div>
  `;
  const recent = mTxs.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);
  renderTxList(qs('#money-overview-txs'), recent);
}

async function renderTransactions() {
  const txs = await DB.getAll(DB.STORES.TX);
  const mk = monthKey(viewMonth);
  let mTxs = txs.filter(t => t.month === mk);

  const searchVal = qs('#tx-search')?.value?.toLowerCase() || '';
  if (searchVal) mTxs = mTxs.filter(t => (t.description || '').toLowerCase().includes(searchVal) || getCategoryLabel(t.category).toLowerCase().includes(searchVal));

  mTxs.sort((a, b) => new Date(b.date) - new Date(a.date));

  const container = qs('#transactions-list');
  container.innerHTML = '';
  renderTxList(container, mTxs);
}

async function renderBudget() {
  const budgets = Settings.get('budgets') || {};
  const txs = await DB.getAll(DB.STORES.TX);
  const mk = monthKey(viewMonth);
  const mTxs = txs.filter(t => t.month === mk && t.type === 'expense');

  const container = qs('#budget-list');
  container.innerHTML = '';

  if (!Object.keys(budgets).length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📊</div><div class="empty-state-title">No budgets set</div><div class="empty-state-text">Set category budgets to track spending mindfully.</div></div>`;
    return;
  }

  for (const [cat, limit] of Object.entries(budgets)) {
    const spent = mTxs.filter(t => t.category === cat).reduce((s, t) => s + t.amount, 0);
    const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
    const cls = pct >= 100 ? 'over' : pct >= 80 ? 'warn' : 'ok';
    const catLabel = getCategoryLabel(cat);

    const item = el('div', 'budget-item');
    item.innerHTML = `
      <div class="budget-item-header">
        <span class="budget-cat">${catLabel}</span>
        <span class="budget-amt">${currency(spent)} / ${currency(limit)}</span>
      </div>
      <div class="budget-bar-bg"><div class="budget-bar-fill ${cls}" style="width:${pct}%"></div></div>
      ${pct >= 100 ? `<div style="font-size:0.75rem;color:#b04040;margin-top:6px">Looks like this category needed a little more attention this month. Let's understand why.</div>` : ''}
    `;
    container.appendChild(item);
  }
}

async function renderReports() {
  const txs = await DB.getAll(DB.STORES.TX);
  const mk = monthKey(viewMonth);
  const mTxs = txs.filter(t => t.month === mk);
  const expenses = mTxs.filter(t => t.type === 'expense');

  const catTotals = {};
  expenses.forEach(t => {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  });

  const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] || 1;
  const total = sorted.reduce((s, [, v]) => s + v, 0);

  const container = qs('#reports-content');
  container.innerHTML = '';

  const chart = el('div', 'bar-chart-container');
  chart.innerHTML = `<div class="bar-chart-title">Spending by Category</div>`;
  if (!sorted.length) {
    chart.innerHTML += `<div class="empty-state-text" style="text-align:center;padding:20px">No expenses this month</div>`;
  } else {
    sorted.forEach(([cat, amt]) => {
      const pct = (amt / max) * 100;
      const row = el('div', 'bar-chart-row');
      row.innerHTML = `
        <div class="bar-chart-label">${getCategoryLabel(cat).replace(/^\S+\s*/, '').slice(0, 12)}</div>
        <div class="bar-chart-bar-bg"><div class="bar-chart-bar-fill" style="width:${pct}%"></div></div>
        <div class="bar-chart-val">${currency(amt)}</div>
      `;
      chart.appendChild(row);
    });
    const summary = el('div', '', `<div style="padding:12px 0 0;font-size:0.82rem;color:var(--ink-light)">Total expenses: <strong>${currency(total)}</strong></div>`);
    chart.appendChild(summary);
  }
  container.appendChild(chart);

  // Month-over-month simple view
  const prevMonth = new Date(viewMonth);
  prevMonth.setMonth(prevMonth.getMonth() - 1);
  const pmk = monthKey(prevMonth);
  const prevExpenses = txs.filter(t => t.month === pmk && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const curExpenses = expenses.reduce((s, t) => s + t.amount, 0);
  const diff = curExpenses - prevExpenses;

  const momCard = el('div', 'card', '');
  momCard.style.marginTop = '12px';
  momCard.innerHTML = `<div class="card-inner">
    <div class="card-title">vs Last Month</div>
    <div class="card-value ${diff <= 0 ? 'green' : 'red'}">${diff <= 0 ? '↓' : '↑'} ${currency(Math.abs(diff))}</div>
    <div style="font-size:0.8rem;color:var(--ink-light);margin-top:4px">${diff <= 0 ? 'You spent less than last month. 🌸' : 'Spending increased from last month.'}</div>
  </div>`;
  container.appendChild(momCard);
}

async function renderGoals() {
  const goals = await DB.getAll(DB.STORES.GOALS);
  const container = qs('#goals-list');
  container.innerHTML = '';

  if (!goals.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🎯</div><div class="empty-state-title">No goals yet</div><div class="empty-state-text">Set a savings goal and watch your progress grow patiently.</div></div>`;
    return;
  }

  goals.forEach(g => {
    const pct = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
    const card = el('div', 'goal-card');
    card.innerHTML = `
      <div class="goal-header">
        <div>
          <div class="goal-name">${g.name}</div>
          <div class="goal-amounts">${currency(g.current)} of ${currency(g.target)}</div>
        </div>
        <div class="goal-pct">${pct}%</div>
      </div>
      <div class="goal-bar-bg"><div class="goal-bar-fill" style="width:${pct}%"></div></div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="goal-date">${g.targetDate ? 'By ' + fmtDate(g.targetDate) : ''}</div>
        <div style="display:flex;gap:8px">
          <button class="btn-secondary" style="padding:5px 12px;font-size:0.78rem" onclick="openEditGoal(${g.id})">Edit</button>
          <button class="btn-danger" style="padding:5px 12px;font-size:0.78rem" onclick="deleteGoal(${g.id})">Delete</button>
        </div>
      </div>
      ${g.notes ? `<div style="font-size:0.78rem;color:var(--ink-light);margin-top:8px">${g.notes}</div>` : ''}
    `;
    container.appendChild(card);
  });
}

// ─── TRANSACTION MODAL ────────────────────────────────────────────
qs('#fab').addEventListener('click', () => openAddTx());

function openAddTx() {
  editingTxId = null;
  selectedTxType = 'expense';
  selectedTxCategory = 'food';
  qs('#tx-modal-title').textContent = 'Add Transaction';
  qs('#tx-amount').value = '';
  qs('#tx-description').value = '';
  qs('#tx-date').value = new Date().toISOString().split('T')[0];
  qs('#tx-payment').value = 'cash';
  qs('#tx-notes').value = '';
  qs('#delete-tx').style.display = 'none';
  updateTxTypeUI();
  renderCategoryChips();
  openModal('tx-modal');
}

async function openEditTx(t) {
  editingTxId = t.id;
  selectedTxType = t.type;
  selectedTxCategory = t.category;
  qs('#tx-modal-title').textContent = 'Edit Transaction';
  qs('#tx-amount').value = t.amount;
  qs('#tx-description').value = t.description || '';
  qs('#tx-date').value = t.date;
  qs('#tx-payment').value = t.paymentMethod || 'cash';
  qs('#tx-notes').value = t.notes || '';
  qs('#delete-tx').style.display = 'inline-flex';
  updateTxTypeUI();
  renderCategoryChips();
  openModal('tx-modal');
}

function updateTxTypeUI() {
  qs('#tx-type-income').classList.toggle('active', selectedTxType === 'income');
  qs('#tx-type-income').classList.toggle('income', selectedTxType === 'income');
  qs('#tx-type-expense').classList.toggle('active', selectedTxType === 'expense');
  qs('#tx-type-expense').classList.toggle('expense', selectedTxType === 'expense');
}

qs('#tx-type-income').addEventListener('click', () => { selectedTxType = 'income'; updateTxTypeUI(); });
qs('#tx-type-expense').addEventListener('click', () => { selectedTxType = 'expense'; updateTxTypeUI(); });

function renderCategoryChips() {
  const container = qs('#tx-categories');
  container.innerHTML = '';
  CATEGORIES.forEach(c => {
    const chip = el('button', 'chip' + (c.value === selectedTxCategory ? ' selected' : ''));
    chip.textContent = c.label;
    chip.addEventListener('click', () => {
      selectedTxCategory = c.value;
      renderCategoryChips();
    });
    container.appendChild(chip);
  });
  const custom = Settings.get('customCategories') || [];
  custom.forEach(c => {
    const chip = el('button', 'chip' + (c.value === selectedTxCategory ? ' selected' : ''));
    chip.textContent = c.label;
    chip.addEventListener('click', () => { selectedTxCategory = c.value; renderCategoryChips(); });
    container.appendChild(chip);
  });
}

qs('#save-tx').addEventListener('click', async () => {
  const amount = parseFloat(qs('#tx-amount').value);
  if (!amount || amount <= 0) { showToast('Please enter a valid amount'); return; }
  const date = qs('#tx-date').value;
  if (!date) { showToast('Please select a date'); return; }

  const record = {
    type: selectedTxType,
    amount,
    category: selectedTxCategory,
    description: qs('#tx-description').value.trim(),
    date,
    month: date.slice(0, 7),
    paymentMethod: qs('#tx-payment').value,
    notes: qs('#tx-notes').value.trim(),
    createdAt: new Date().toISOString()
  };

  if (editingTxId) {
    record.id = editingTxId;
    await DB.put(DB.STORES.TX, record);
    showToast('Transaction updated ✓');
  } else {
    await DB.add(DB.STORES.TX, record);
    showToast('Transaction added 🌸');
  }

  closeModal('tx-modal');
  renderMoney();
  if (currentPage === 'home') renderHome();
});

qs('#delete-tx').addEventListener('click', async () => {
  if (!editingTxId) return;
  if (!confirm('Delete this transaction?')) return;
  await DB.del(DB.STORES.TX, editingTxId);
  showToast('Transaction deleted');
  closeModal('tx-modal');
  renderMoney();
  if (currentPage === 'home') renderHome();
});

qs('#tx-search')?.addEventListener('input', renderTransactions);

// ─── BUDGET MODAL ─────────────────────────────────────────────────
qs('#open-budget-setup').addEventListener('click', () => openBudgetModal());

function openBudgetModal() {
  const budgets = Settings.get('budgets') || {};
  const container = qs('#budget-inputs');
  container.innerHTML = '';
  CATEGORIES.forEach(c => {
    const row = el('div', 'form-group');
    row.innerHTML = `
      <label class="form-label">${c.label}</label>
      <input class="form-input" type="number" data-cat="${c.value}" placeholder="0" value="${budgets[c.value] || ''}" min="0">
    `;
    container.appendChild(row);
  });
  openModal('budget-modal');
}

qs('#save-budgets').addEventListener('click', () => {
  const budgets = {};
  qsa('#budget-inputs input').forEach(inp => {
    const val = parseFloat(inp.value);
    if (val > 0) budgets[inp.dataset.cat] = val;
  });
  Settings.set('budgets', budgets);
  showToast('Budgets saved ✓');
  closeModal('budget-modal');
  renderBudget();
});

// ─── GOALS MODAL ──────────────────────────────────────────────────
qs('#add-goal-btn').addEventListener('click', () => openGoalModal());

function openGoalModal(goal = null) {
  editingGoalId = goal ? goal.id : null;
  qs('#goal-modal-title').textContent = goal ? 'Edit Goal' : 'New Goal';
  qs('#goal-name').value = goal?.name || '';
  qs('#goal-target').value = goal?.target || '';
  qs('#goal-current').value = goal?.current || '';
  qs('#goal-target-date').value = goal?.targetDate || '';
  qs('#goal-notes').value = goal?.notes || '';
  openModal('goal-modal');
}

window.openEditGoal = async id => {
  const goal = await DB.get(DB.STORES.GOALS, id);
  openGoalModal(goal);
};

window.deleteGoal = async id => {
  if (!confirm('Delete this goal?')) return;
  await DB.del(DB.STORES.GOALS, id);
  showToast('Goal removed');
  renderGoals();
};

qs('#save-goal').addEventListener('click', async () => {
  const name = qs('#goal-name').value.trim();
  const target = parseFloat(qs('#goal-target').value);
  if (!name || !target) { showToast('Please fill in name and target amount'); return; }

  const record = {
    name,
    target,
    current: parseFloat(qs('#goal-current').value) || 0,
    targetDate: qs('#goal-target-date').value || '',
    notes: qs('#goal-notes').value.trim(),
    createdAt: new Date().toISOString()
  };

  const prevCurrent = editingGoalId ? (await DB.get(DB.STORES.GOALS, editingGoalId))?.current || 0 : 0;

  if (editingGoalId) {
    record.id = editingGoalId;
    await DB.put(DB.STORES.GOALS, record);
    showToast('Goal updated ✓');
  } else {
    await DB.add(DB.STORES.GOALS, record);
    showToast('Goal added 🎯');
  }

  if (record.current >= record.target && (record.current !== prevCurrent)) {
    celebrate();
    showToast('Goal achieved! 🎉🌸', 4000);
  }

  closeModal('goal-modal');
  renderGoals();
});

// ─── HABITS ───────────────────────────────────────────────────────
const PRINCIPLE_DETAILS = [
  {
    id: 'kakeibo', jp: 'KAKEIBO', jpChar: '家計簿', en: 'Mindful Budgeting',
    desc: 'The Japanese practice of mindful household accounting. Write down what you spend, reflect on why, and plan with intention.',
    action: 'Record every expense today and ask: was this necessary, comfortable, or a want?',
    reflection: 'What did I spend money on today that truly added value to my life?'
  },
  {
    id: 'hara', jp: 'HARA HACHI BU', jpChar: '腹八分目', en: 'The 80% Rule',
    desc: 'Eat until 80% full. Applied to money: spend within your means and save the difference before anything else.',
    action: 'Set a realistic savings target and automate it. Even 5% is a start.',
    reflection: 'Am I living within 80% of my income, or am I spending everything I earn?'
  },
  {
    id: 'kaizen', jp: 'KAIZEN', jpChar: '改善', en: 'Continuous Improvement',
    desc: 'Small, consistent improvements compound into remarkable results. One better decision today is enough.',
    action: 'Identify one small financial habit to improve this week. Just one.',
    reflection: 'What is one small improvement I made in my financial life recently?'
  },
  {
    id: 'mottainai', jp: 'MOTTAINAI', jpChar: 'もったいない', en: 'Avoid Waste',
    desc: 'A deep respect for things and their full potential. Before discarding or buying, ask if what you have can serve you better.',
    action: 'Before any new purchase today, ask: can I repair, reuse, or do without?',
    reflection: 'What do I own that I am not using fully? What could I let go of?'
  },
  {
    id: 'shoshin', jp: 'SHOSHIN', jpChar: '初心', en: "Beginner's Mind",
    desc: "Approach money with fresh curiosity. Experts close their minds; beginners stay open to learning.",
    action: "Spend 10 minutes today learning something about personal finance or investing.",
    reflection: 'What is one financial concept I want to understand better?'
  },
  {
    id: 'gaman', jp: 'GAMAN', jpChar: '我慢', en: 'Patient Resilience',
    desc: 'Endure the present with dignity while working toward a better future. Financial growth rewards patience above all else.',
    action: 'Review your long-term financial goal. Remind yourself why it matters.',
    reflection: 'Am I making financial decisions from a place of patience or anxiety?'
  },
  {
    id: 'shokunin', jp: 'SHOKUNIN', jpChar: '職人', en: 'Mastery of Craft',
    desc: 'Dedicate yourself to mastering your craft. Time spent improving your skills is an investment in your earning potential.',
    action: 'Spend one focused hour today improving a skill that serves your career or business.',
    reflection: 'What skill, if I mastered it, would most improve my earning potential?'
  }
];

async function renderHabits() {
  const todayKey = new Date().toDateString();
  const allHabits = Settings.get('todayHabits') || {};
  const todayHabits = allHabits[todayKey] || [];

  const container = qs('#principles-list');
  container.innerHTML = '';

  PRINCIPLE_DETAILS.forEach((p, i) => {
    const done = todayHabits.includes(p.id);
    const card = el('div', 'principle-card');
    card.innerHTML = `
      <div class="principle-header">
        <div>
          <div class="principle-jp">${p.jp} <span style="font-size:0.9rem;color:var(--ink-light)">${p.jpChar}</span></div>
          <div class="principle-en">${p.en}</div>
        </div>
        <div class="principle-check ${done ? 'done' : ''}" data-id="${p.id}">✓</div>
      </div>
      <div class="principle-desc">${p.desc}</div>
      <div class="principle-action">Today: ${p.action}</div>
    `;
    card.querySelector('.principle-check').addEventListener('click', e => {
      e.stopPropagation();
      toggleHabit(p.id);
    });
    card.addEventListener('click', () => openPrincipleDetail(p));
    container.appendChild(card);
  });

  renderStreakDots();
}

function toggleHabit(id) {
  const todayKey = new Date().toDateString();
  const allHabits = Settings.get('todayHabits') || {};
  const todayHabits = allHabits[todayKey] || [];
  const idx = todayHabits.indexOf(id);
  if (idx === -1) todayHabits.push(id);
  else todayHabits.splice(idx, 1);
  allHabits[todayKey] = todayHabits;
  Settings.set('todayHabits', allHabits);
  renderHabits();
  if (todayHabits.length === 7) {
    celebrate();
    showToast('All 7 principles completed today! 🌸🎉', 4000);
  }
}

function renderStreakDots() {
  const container = qs('#streak-container');
  container.innerHTML = '';
  const allHabits = Settings.get('todayHabits') || {};
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toDateString();
    const habits = allHabits[key] || [];
    const done = habits.length >= 7;
    const isToday = i === 0;
    const wrap = el('div', 'streak-day');
    wrap.innerHTML = `
      <div class="streak-dot ${done ? 'done' : ''} ${isToday ? 'today' : ''}"></div>
      <div class="streak-label">${d.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2)}</div>
    `;
    container.appendChild(wrap);
  }
}

function openPrincipleDetail(p) {
  const todayKey = new Date().toDateString();
  const allHabits = Settings.get('todayHabits') || {};
  const todayHabits = allHabits[todayKey] || [];
  const done = todayHabits.includes(p.id);

  qs('#principle-modal-jp').textContent = p.jp + ' ' + p.jpChar;
  qs('#principle-modal-en').textContent = p.en;
  qs('#principle-modal-desc').textContent = p.desc;
  qs('#principle-modal-action').textContent = p.action;
  qs('#principle-modal-reflection').textContent = p.reflection;

  const checkBtn = qs('#principle-modal-check');
  checkBtn.textContent = done ? '✓ Done today' : 'Mark as done today';
  checkBtn.style.background = done ? 'var(--sage)' : 'var(--forest)';
  checkBtn.onclick = () => { toggleHabit(p.id); closeModal('principle-modal'); };

  qs('#principle-modal-save').onclick = async () => {
    const ans = qs('#principle-reflection-answer').value.trim();
    if (!ans) { showToast('Write a reflection first'); return; }
    await DB.add(DB.STORES.REFLECTIONS, { principle: p.id, answer: ans, date: new Date().toISOString() });
    showToast('Reflection saved 🌸');
    qs('#principle-reflection-answer').value = '';
    closeModal('principle-modal');
  };

  qs('#principle-reflection-answer').value = '';
  openModal('principle-modal');
}

// ─── MIND CHECK ───────────────────────────────────────────────────
let shownMCIds = [];

function renderMindCheck() {
  const shownIds = Settings.get('shownMCIds') || [];
  const available = MC_QUESTIONS.filter(q => !shownIds.includes(q.id));
  const pool = available.length ? available : MC_QUESTIONS;

  const idx = Math.floor(Math.random() * pool.length);
  currentMCIndex = pool[idx];

  const q = currentMCIndex;
  qs('#mc-category').textContent = q.category;
  qs('#mc-question').textContent = q.q;

  const optContainer = qs('#mc-options');
  optContainer.innerHTML = '';
  q.options.forEach((opt, i) => {
    const btn = el('button', 'mc-option');
    btn.textContent = opt;
    btn.addEventListener('click', () => selectMCOption(i));
    optContainer.appendChild(btn);
  });

  qs('#mc-response').classList.remove('visible');
}

function selectMCOption(idx) {
  qsa('.mc-option').forEach((o, i) => o.classList.toggle('selected', i === idx));
  const response = currentMCIndex.responses[idx];
  qs('#mc-response-text').textContent = response;
  qs('#mc-response').classList.add('visible');

  const shownIds = Settings.get('shownMCIds') || [];
  if (!shownIds.includes(currentMCIndex.id)) shownIds.push(currentMCIndex.id);
  if (shownIds.length >= MC_QUESTIONS.length) shownIds.length = 0;
  Settings.set('shownMCIds', shownIds);
}

qs('#mc-next').addEventListener('click', renderMindCheck);
qs('#mc-skip').addEventListener('click', renderMindCheck);

qs('#mc-save-journal').addEventListener('click', async () => {
  const q = currentMCIndex;
  const selectedOpt = qs('.mc-option.selected');
  if (!q || !selectedOpt) return;
  const response = q.responses[Array.from(qsa('.mc-option')).indexOf(selectedOpt)];
  await DB.add(DB.STORES.JOURNAL, {
    title: 'Mind Check Reflection',
    content: `Question: ${q.q}\n\nMy answer: ${selectedOpt.textContent}\n\nReflection: ${response}`,
    mood: '🤔',
    tags: ['mind-check'],
    date: new Date().toISOString()
  });
  showToast('Saved to journal 📖');
});

function startMindCheckScheduler() {
  const lastMC = Settings.get('lastMCDate');
  const today = new Date().toDateString();
  if (lastMC !== today) {
    Settings.set('lastMCDate', today);
  }
}

// ─── JOURNAL ──────────────────────────────────────────────────────
const JOURNAL_PROMPTS = [
  'What did I do well with my money today?',
  'What unnecessary expense can I avoid tomorrow?',
  'Am I becoming the person I want to be financially?',
  'What am I grateful for today?',
  'What is one promise to my future self?',
];

async function renderJournal() {
  const entries = await DB.getAll(DB.STORES.JOURNAL);
  entries.sort((a, b) => new Date(b.date) - new Date(a.date));

  const searchVal = qs('#journal-search')?.value?.toLowerCase() || '';
  const filtered = searchVal
    ? entries.filter(e => (e.title + e.content + (e.tags || []).join(' ')).toLowerCase().includes(searchVal))
    : entries;

  const container = qs('#journal-entries');
  container.innerHTML = '';

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📖</div><div class="empty-state-title">Your journal is empty</div><div class="empty-state-text">Write your first entry. Your thoughts deserve a home.</div></div>`;
    return;
  }

  filtered.forEach(e => {
    const card = el('div', 'journal-entry-card');
    card.innerHTML = `
      <div class="je-header">
        <div class="je-date">${fmtDate(e.date)}</div>
        <div class="je-mood">${e.mood || ''}</div>
      </div>
      <div class="je-title">${e.title || 'Journal Entry'}</div>
      <div class="je-preview">${e.content || ''}</div>
      ${e.tags?.length ? `<div class="je-tags">${(e.tags||[]).map(t => `<span class="je-tag">${t}</span>`).join('')}</div>` : ''}
    `;
    card.addEventListener('click', () => openJournalEntry(e));
    container.appendChild(card);
  });
}

function openAddJournal() {
  editingJournalId = null;
  selectedJournalMood = '';
  qs('#journal-modal-title').textContent = 'New Entry';
  qs('#journal-entry-title').value = '';
  qs('#journal-entry-content').value = '';
  qs('#journal-tags').value = '';
  qsa('.mood-btn').forEach(b => b.classList.remove('selected'));

  const promptIdx = Math.floor(Math.random() * JOURNAL_PROMPTS.length);
  qs('#journal-prompt').textContent = JOURNAL_PROMPTS[promptIdx];

  openModal('journal-modal');
}

async function openJournalEntry(e) {
  editingJournalId = e.id;
  qs('#journal-modal-title').textContent = 'Edit Entry';
  qs('#journal-entry-title').value = e.title || '';
  qs('#journal-entry-content').value = e.content || '';
  qs('#journal-tags').value = (e.tags || []).join(', ');
  selectedJournalMood = e.mood || '';
  qs('#journal-prompt').textContent = '';

  qsa('.mood-btn').forEach(b => {
    b.classList.toggle('selected', b.dataset.mood === selectedJournalMood);
  });

  openModal('journal-modal');
  qs('#delete-journal').classList.remove('hidden');
}

qs('#add-journal-btn').addEventListener('click', openAddJournal);

qsa('.mood-btn').forEach(b => {
  b.addEventListener('click', () => {
    selectedJournalMood = b.dataset.mood;
    qsa('.mood-btn').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
  });
});

qs('#save-journal').addEventListener('click', async () => {
  const title = qs('#journal-entry-title').value.trim() || 'Journal Entry';
  const content = qs('#journal-entry-content').value.trim();
  if (!content) { showToast('Write something first 🖊️'); return; }

  const tags = qs('#journal-tags').value.split(',').map(t => t.trim()).filter(Boolean);
  const record = {
    title,
    content,
    mood: selectedJournalMood,
    tags,
    date: new Date().toISOString()
  };

  if (editingJournalId) {
    record.id = editingJournalId;
    await DB.put(DB.STORES.JOURNAL, record);
    showToast('Entry updated ✓');
  } else {
    await DB.add(DB.STORES.JOURNAL, record);
    showToast('Entry saved 📖');
  }

  closeModal('journal-modal');
  renderJournal();
});

qs('#delete-journal').addEventListener('click', async () => {
  if (!editingJournalId) return;
  if (!confirm('Delete this journal entry?')) return;
  await DB.del(DB.STORES.JOURNAL, editingJournalId);
  showToast('Entry deleted');
  closeModal('journal-modal');
  renderJournal();
});

qs('#journal-search')?.addEventListener('input', renderJournal);

// ─── SETTINGS ─────────────────────────────────────────────────────
function renderSettings() {
  qs('#settings-name-val').textContent = Settings.get('name') || '-';
  qs('#settings-currency-val').textContent = Settings.get('currency') || '₹';
  qs('#settings-income-val').textContent = currency(Settings.get('monthlyIncome') || 0);
  qs('#settings-savings-val').textContent = (Settings.get('savingsPct') || 20) + '%';
  qs('#settings-pin-val').textContent = Settings.get('pinEnabled') ? 'Enabled' : 'Off';
}

qs('#settings-name-btn').addEventListener('click', () => {
  const name = prompt('Your name:', Settings.get('name') || '');
  if (name && name.trim()) { Settings.set('name', name.trim()); showToast('Name updated'); renderSettings(); }
});

qs('#settings-currency-btn').addEventListener('click', () => {
  const cur = prompt('Currency symbol:', Settings.get('currency') || '₹');
  if (cur) { Settings.set('currency', cur.trim()); showToast('Currency updated'); renderSettings(); }
});

qs('#settings-income-btn').addEventListener('click', () => {
  const income = parseFloat(prompt('Monthly income:', Settings.get('monthlyIncome') || ''));
  if (!isNaN(income) && income >= 0) { Settings.set('monthlyIncome', income); showToast('Income updated'); renderSettings(); }
});

qs('#settings-savings-btn').addEventListener('click', () => {
  const pct = parseFloat(prompt('Savings target (%)', Settings.get('savingsPct') || 20));
  if (!isNaN(pct) && pct >= 0 && pct <= 100) { Settings.set('savingsPct', pct); showToast('Savings target updated'); renderSettings(); }
});

qs('#settings-pin-btn').addEventListener('click', () => {
  if (Settings.get('pinEnabled')) {
    if (confirm('Disable PIN lock?')) {
      Settings.del('pinEnabled');
      Settings.del('pinHash');
      showToast('PIN disabled');
      renderSettings();
    }
  } else {
    openModal('pin-modal');
    renderPinScreen('set');
  }
});

qs('#settings-export-btn').addEventListener('click', async () => {
  const txs = await DB.getAll(DB.STORES.TX);
  const journal = await DB.getAll(DB.STORES.JOURNAL);
  const goals = await DB.getAll(DB.STORES.GOALS);
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: {
      name: Settings.get('name'),
      currency: Settings.get('currency'),
      monthlyIncome: Settings.get('monthlyIncome'),
      savingsPct: Settings.get('savingsPct'),
      budgets: Settings.get('budgets'),
    },
    transactions: txs,
    journal,
    goals
  };
  downloadFile(JSON.stringify(data, null, 2), 'sakura-sikka-backup.json', 'application/json');
  showToast('Backup downloaded 📦');
});

qs('#settings-import-btn').addEventListener('click', () => {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.json';
  inp.onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data.version) throw new Error('Invalid format');
      if (!confirm('This will merge imported data with existing data. Continue?')) return;
      if (data.settings) {
        if (data.settings.name) Settings.set('name', data.settings.name);
        if (data.settings.currency) Settings.set('currency', data.settings.currency);
        if (data.settings.monthlyIncome) Settings.set('monthlyIncome', data.settings.monthlyIncome);
        if (data.settings.savingsPct) Settings.set('savingsPct', data.settings.savingsPct);
        if (data.settings.budgets) Settings.set('budgets', data.settings.budgets);
      }
      for (const tx of (data.transactions || [])) { const { id, ...rest } = tx; await DB.add(DB.STORES.TX, rest); }
      for (const j of (data.journal || [])) { const { id, ...rest } = j; await DB.add(DB.STORES.JOURNAL, rest); }
      for (const g of (data.goals || [])) { const { id, ...rest } = g; await DB.add(DB.STORES.GOALS, rest); }
      showToast('Data imported successfully 🌸');
      renderSettings();
    } catch {
      showToast('Import failed — invalid file');
    }
  };
  inp.click();
});

qs('#settings-csv-btn').addEventListener('click', async () => {
  const txs = await DB.getAll(DB.STORES.TX);
  const headers = 'Date,Type,Category,Description,Amount,Payment Method,Notes';
  const rows = txs.map(t => [
    t.date, t.type, getCategoryLabel(t.category), `"${(t.description || '').replace(/"/g, '""')}"`,
    t.amount, t.paymentMethod, `"${(t.notes || '').replace(/"/g, '""')}"`
  ].join(','));
  downloadFile([headers, ...rows].join('\n'), 'sakura-sikka-transactions.csv', 'text/csv');
  showToast('CSV exported 📊');
});

qs('#settings-clear-btn').addEventListener('click', async () => {
  if (!confirm('This will permanently delete ALL your data. This cannot be undone. Continue?')) return;
  if (!confirm('Last chance: Are you absolutely sure?')) return;
  await DB.clear(DB.STORES.TX);
  await DB.clear(DB.STORES.JOURNAL);
  await DB.clear(DB.STORES.GOALS);
  await DB.clear(DB.STORES.HABITS);
  await DB.clear(DB.STORES.REFLECTIONS);
  localStorage.clear();
  showToast('All data cleared');
  setTimeout(() => location.reload(), 1500);
});

function downloadFile(content, filename, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ─── FINANCIAL SETUP MODAL ────────────────────────────────────────
qs('#open-finance-setup').addEventListener('click', () => {
  qs('#setup-income').value = Settings.get('monthlyIncome') || '';
  qs('#setup-extra').value = Settings.get('extraIncome') || '';
  qs('#setup-savings-pct').value = Settings.get('savingsPct') || 20;
  qs('#setup-currency').value = Settings.get('currency') || '₹';
  openModal('finance-setup-modal');
});

qs('#save-finance-setup').addEventListener('click', () => {
  const income = parseFloat(qs('#setup-income').value);
  if (isNaN(income) || income < 0) { showToast('Enter a valid income'); return; }
  Settings.set('monthlyIncome', income);
  Settings.set('extraIncome', parseFloat(qs('#setup-extra').value) || 0);
  Settings.set('savingsPct', parseFloat(qs('#setup-savings-pct').value) || 20);
  Settings.set('currency', qs('#setup-currency').value.trim() || '₹');
  showToast('Financial settings saved ✓');
  closeModal('finance-setup-modal');
  renderMoney();
  if (currentPage === 'home') renderHome();
});

// ─── MODALS ───────────────────────────────────────────────────────
function openModal(id) {
  qs('#' + id).classList.add('active');
}

function closeModal(id) {
  qs('#' + id).classList.remove('active');
}

qsa('.modal-backdrop').forEach(m => {
  m.addEventListener('click', e => {
    if (e.target === m) closeModal(m.id);
  });
});

qsa('.modal-close').forEach(b => {
  b.addEventListener('click', () => {
    const modal = b.closest('.modal-backdrop');
    if (modal) closeModal(modal.id);
  });
});

// PIN modal close (back button when setting)
qs('#pin-modal .modal-close')?.addEventListener('click', () => closeModal('pin-modal'));

// ─── BOOT ─────────────────────────────────────────────────────────
init();
