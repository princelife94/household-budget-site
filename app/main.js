// Home Ledger — state, routing and wiring. Plain ES modules, no framework.
//
//   #/                dashboard
//   #/transactions    list + add/edit/delete + filter
//   #/budgets         monthly caps, editable
//   #/bills           recurring bills, mark paid
//   #/goals           savings goals, add to a pot
//   #/about           method, demo-data note, reset
//
// State lives in localStorage under KEY; the first visit seeds it from data.js.
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { CATEGORIES, seedState } from './data.js';
import { aboutPage, budgetsPage, dashboard, goalsPage, shellNav, transactionsPage, billsPage } from './views.js';

const KEY = 'homeledger.v1';
const app = document.getElementById('app');
const nav = document.getElementById('topic-nav');
const menuButton = document.getElementById('menu-button');

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch {
    // A damaged store falls back to the demo data.
  }
  return seedState();
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode can refuse storage; the site still works for the visit.
  }
}

function nextId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

const titles = {
  '#/': 'Home Ledger — November 2026',
  '#/transactions': 'Transactions | Home Ledger',
  '#/budgets': 'Budgets | Home Ledger',
  '#/bills': 'Bills | Home Ledger',
  '#/goals': 'Savings goals | Home Ledger',
  '#/about': 'About | Home Ledger',
};

function route() {
  const hash = location.hash || '#/';
  const path = hash.split('?')[0];
  return titles[path] ? path : '#/';
}

function render() {
  window.__shotReady = false;
  const path = route();
  nav.innerHTML = shellNav(path);
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  document.title = titles[path];
  const filter = {
    category: document.getElementById('f-cat')?.value ?? '',
    type: document.getElementById('f-type')?.value ?? '',
    q: document.getElementById('f-q')?.value ?? '',
  };
  if (path === '#/') app.innerHTML = dashboard(state);
  else if (path === '#/transactions') app.innerHTML = transactionsPage(state, filter);
  else if (path === '#/budgets') app.innerHTML = budgetsPage(state);
  else if (path === '#/bills') app.innerHTML = billsPage(state);
  else if (path === '#/goals') app.innerHTML = goalsPage(state);
  else app.innerHTML = aboutPage(state);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

// One delegated handler for every button and form on the site.
app.addEventListener('click', (event) => {
  const payBtn = event.target.closest('[data-pay]');
  if (payBtn) {
    const bill = state.bills.find((b) => b.id === payBtn.dataset.pay);
    if (bill) {
      bill.paid = true;
      save();
      render();
    }
    return;
  }
  const delBtn = event.target.closest('[data-delete]');
  if (delBtn) {
    state.transactions = state.transactions.filter((t) => t.id !== delBtn.dataset.delete);
    save();
    render();
    return;
  }
  const editBtn = event.target.closest('[data-edit]');
  if (editBtn) {
    const t = state.transactions.find((x) => x.id === editBtn.dataset.edit);
    if (!t) return;
    document.getElementById('tx-id').value = t.id;
    document.getElementById('tx-date').value = t.date;
    document.getElementById('tx-desc').value = t.description;
    document.getElementById('tx-cat').value = t.category;
    document.getElementById('tx-amount').value = Math.abs(t.amount).toFixed(2);
    const dir = t.category === 'income' ? 'in' : 'out';
    document.querySelector(`input[name="tx-dir"][value="${dir}"]`).checked = true;
    document.getElementById('tx-form-title').textContent = 'Edit transaction';
    document.querySelector('#tx-form button[type="submit"]').textContent = 'Save changes';
    document.getElementById('tx-cancel').hidden = false;
    document.getElementById('tx-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (event.target.id === 'tx-cancel') {
    render();
    return;
  }
  if (event.target.id === 'f-clear') {
    render();
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.id === 'tx-form') {
    const id = document.getElementById('tx-id').value;
    const amount = Number(document.getElementById('tx-amount').value);
    const dir = document.querySelector('input[name="tx-dir"]:checked').value;
    const cat = document.getElementById('tx-cat').value;
    const msg = document.getElementById('tx-msg');
    if (!Number.isFinite(amount) || amount <= 0) {
      msg.textContent = 'Enter an amount above $0.';
      return;
    }
    if (!cat) {
      msg.textContent = 'Choose a category.';
      return;
    }
    const signed = cat === 'transfer' ? -amount : dir === 'in' ? amount : -amount;
    const record = {
      id: id || nextId('t'),
      date: document.getElementById('tx-date').value || '2026-11-27',
      description: document.getElementById('tx-desc').value.trim(),
      category: cat,
      amount: signed,
    };
    if (id) {
      const i = state.transactions.findIndex((t) => t.id === id);
      if (i >= 0) state.transactions[i] = record;
      msg.textContent = 'Saved.';
    } else {
      state.transactions.push(record);
      msg.textContent = 'Added.';
    }
    save();
    render();
    const after = document.getElementById('tx-msg');
    if (after) after.textContent = id ? 'Saved.' : 'Added.';
    return;
  }

  if (form.id === 'tx-filter') {
    render();
    return;
  }

  if (form.classList.contains('budget-form')) {
    const cat = form.dataset.cat;
    const value = Number(form.querySelector('input').value);
    const note = form.querySelector('.form-note');
    if (!Number.isFinite(value) || value < 0) {
      note.textContent = 'Enter $0 or more.';
      return;
    }
    state.budgets[cat] = Math.round(value);
    save();
    render();
    const again = document.querySelector(`.budget-form[data-cat="${cat}"] .form-note`);
    if (again) again.textContent = 'Saved.';
    return;
  }

  if (form.classList.contains('goal-form')) {
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    const value = Number(form.querySelector('input').value);
    const note = form.querySelector('.form-note');
    if (!goal) return;
    if (!Number.isFinite(value) || value <= 0) {
      note.textContent = 'Enter an amount above $0.';
      return;
    }
    goal.saved = Math.round((goal.saved + value) * 100) / 100;
    save();
    render();
    const again = document.querySelector(`.goal-form[data-goal="${goal.id}"] .form-note`);
    if (again) again.textContent = `Added $${value.toFixed(0)} — nice work.`;
    return;
  }

  if (form.id === 'goal-new') {
    const name = document.getElementById('ng-name').value.trim();
    const target = Number(document.getElementById('ng-target').value);
    const note = form.querySelector('.form-note');
    if (!name || !Number.isFinite(target) || target <= 0) {
      note.textContent = 'Give the goal a name and a target above $0.';
      return;
    }
    state.goals.push({ id: nextId('g'), name, saved: 0, target: Math.round(target), note: 'A new goal — add the first dollars when you are ready.' });
    save();
    render();
    return;
  }

  if (form.id === 'reset-form') {
    state = seedState();
    save();
    render();
    const note = document.querySelector('#reset-form .form-note');
    if (note) note.textContent = 'Demo data restored.';
  }
});

// Filter controls re-render as they change, so the list follows the filter.
app.addEventListener('input', (event) => {
  if (event.target.id === 'f-q' || event.target.id === 'f-cat' || event.target.id === 'f-type') {
    render();
    const focusId = event.target.id;
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      if (el.setSelectionRange && el.type === 'search') el.setSelectionRange(el.value.length, el.value.length);
    }
  }
});

window.addEventListener('hashchange', render);
render();
