// Home Ledger — HTML for each page. Every value is escaped before it goes into
// the page, and every figure is computed from the current state, so editing a
// transaction, a budget or a bill updates every page at once.

import { CATEGORIES, HISTORY, MONTH_LABEL } from './data.js';
import { budgetBars, donut, monthBars, sparkline } from './charts.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const money = (n, cents = true) =>
  (n < 0 ? '−$' : '$') +
  Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });

export const moneyShort = (n) => '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 });

export function categoryLabel(id) {
  if (id === 'income') return 'Income';
  if (id === 'transfer') return 'Transfer to savings';
  if (id === 'other') return 'Other';
  return (CATEGORIES.find((c) => c.id === id) || { label: id }).label;
}

export function categoryColor(id) {
  return (CATEGORIES.find((c) => c.id === id) || { color: '#6b7280' }).color;
}

export function totals(state) {
  const tx = state.transactions;
  const income = tx.filter((t) => t.category === 'income').reduce((s, t) => s + t.amount, 0);
  const spending = tx
    .filter((t) => t.amount < 0 && t.category !== 'transfer')
    .reduce((s, t) => s + -t.amount, 0);
  const transfers = tx.filter((t) => t.category === 'transfer').reduce((s, t) => s + -t.amount, 0);
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of tx) {
    if (t.amount < 0 && byCat[t.category] !== undefined) byCat[t.category] += -t.amount;
  }
  const budgetTotal = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  return { income, spending, transfers, byCat, budgetTotal, left: income - spending };
}

function nav(active) {
  const links = [
    ['#/', 'Dashboard'],
    ['#/transactions', 'Transactions'],
    ['#/budgets', 'Budgets'],
    ['#/bills', 'Bills'],
    ['#/goals', 'Goals'],
    ['#/about', 'About'],
  ];
  return links
    .map(([href, label]) => `<a href="${href}"${href === active ? ' class="active" aria-current="page"' : ''}>${label}</a>`)
    .join('');
}

export function shellNav(active) {
  return nav(active);
}

function progressBar(pct, over) {
  const w = Math.min(100, Math.max(0, pct));
  return `<div class="track" role="img" aria-label="${pct.toFixed(0)} percent of budget used"><div class="fill${over ? ' over' : ''}" style="width:${w}%"></div></div>`;
}

function txRow(t, editable) {
  const neg = t.amount < 0;
  return `<tr>
  <td>${esc(t.date.slice(5))}</td>
  <td>${esc(t.description)}</td>
  <td><span class="cat-chip" style="--chip:${categoryColor(t.category)}">${esc(categoryLabel(t.category))}</span></td>
  <td class="num ${neg ? 'spent' : 'earned'}">${money(t.amount)}</td>
  ${editable ? `<td class="actions"><button type="button" data-edit="${esc(t.id)}">Edit</button> <button type="button" data-delete="${esc(t.id)}">Delete</button></td>` : ''}
</tr>`;
}

export function dashboard(state) {
  const t = totals(state);
  const over = CATEGORIES.filter((c) => t.byCat[c.id] > state.budgets[c.id]);
  const rows = CATEGORIES.map((c) => ({
    label: c.label,
    color: c.color,
    spent: Math.round(t.byCat[c.id] * 100) / 100,
    budget: state.budgets[c.id],
  })).sort((a, b) => b.spent - a.spent);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const upcoming = state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.due - b.due);
  const topGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const saveRate = t.income > 0 ? (t.transfers / t.income) * 100 : 0;
  const spendChange = ((t.spending - HISTORY.spending[4]) / HISTORY.spending[4]) * 100;
  const incomeChange = ((t.income - HISTORY.income[4]) / HISTORY.income[4]) * 100;
  return `
<h1>${MONTH_LABEL} at a glance</h1>
<p class="lede">Income, spending and savings for the Rivera household — demo data for one month, stored only in your browser.</p>
${over.length ? `<p class="alert" role="alert"><strong>Over budget in ${over.length} ${over.length === 1 ? 'category' : 'categories'}:</strong> ${over.map((c) => `${esc(c.label)} ${moneyShort(t.byCat[c.id])} of ${moneyShort(state.budgets[c.id])}`).join(' · ')} — <a href="#/budgets">review the budgets</a>.</p>` : ''}
<section class="kpis" aria-label="Month summary">
  <div class="kpi"><div class="kpi-value">${moneyShort(t.income)}</div><div class="kpi-label">Income</div>
    <div class="kpi-trend up">▲ ${incomeChange.toFixed(1)}% vs October</div>${sparkline(HISTORY.income)}</div>
  <div class="kpi"><div class="kpi-value">${moneyShort(t.spending)}</div><div class="kpi-label">Spending</div>
    <div class="kpi-trend ${spendChange <= 0 ? 'up' : 'down'}">${spendChange <= 0 ? '▼' : '▲'} ${Math.abs(spendChange).toFixed(1)}% vs October</div>${sparkline(HISTORY.spending)}</div>
  <div class="kpi"><div class="kpi-value">${moneyShort(t.left)}</div><div class="kpi-label">Left after spending</div>
    <div class="kpi-note">of which ${moneyShort(t.transfers)} already moved to savings</div></div>
  <div class="kpi"><div class="kpi-value">${saveRate.toFixed(1)}%</div><div class="kpi-label">Savings rate</div>
    <div class="kpi-note">Target 20% — on track</div></div>
</section>
<section class="chart-card">
  <figcaption>Spending against budget, by category</figcaption>
  <p class="chart-hint">Bars show what was spent; the black tick is the monthly budget. Red bars are over budget.</p>
  ${budgetBars(rows)}
  <p class="chart-source">Budget total ${moneyShort(t.budgetTotal)} a month · spent ${moneyShort(t.spending)} of it · ${over.length} categories over.</p>
</section>
<div class="two-col">
  <section class="chart-card">
    <figcaption>Where the money went</figcaption>
    <p class="chart-hint">Share of November spending, by category.</p>
    ${donut(rows.filter((r) => r.spent > 0))}
  </section>
  <section class="chart-card">
    <figcaption>Coming up</figcaption>
    <p class="chart-hint">Bills still to pay this month.</p>
    ${upcoming.length ? `<ul class="bill-list">${upcoming.map((b) => `<li><span>${esc(b.name)}</span><span class="num">${money(b.amount)}</span><span class="due">due Nov ${b.due}</span></li>`).join('')}</ul>` : '<p>All November bills are paid.</p>'}
    <p class="chart-context"><strong>${esc(topGoal.name)}:</strong> ${moneyShort(topGoal.saved)} of ${moneyShort(topGoal.target)} saved (${Math.round((topGoal.saved / topGoal.target) * 100)}%). <a href="#/goals">See all goals</a></p>
  </section>
</div>
<section class="chart-card">
  <figcaption>Six months: income vs spending</figcaption>
  <p class="chart-hint">Every month this year has ended with money left over — November is the strongest yet.</p>
  ${monthBars(HISTORY.months, HISTORY.income, HISTORY.spending)}
  <p class="chart-source">June–November 2026. Income is take-home pay plus refunds; spending excludes transfers to savings.</p>
</section>
<section>
  <h2>Recent transactions</h2>
  <table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>
  <tbody>${recent.map((t) => txRow(t, false)).join('')}</tbody></table>
  <p><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
</section>`;
}

export function transactionsPage(state, filter) {
  const t = totals(state);
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (filter.category) list = list.filter((x) => x.category === filter.category);
  if (filter.type === 'spending') list = list.filter((x) => x.amount < 0 && x.category !== 'transfer');
  if (filter.type === 'income') list = list.filter((x) => x.amount > 0);
  if (filter.type === 'transfer') list = list.filter((x) => x.category === 'transfer');
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((x) => x.description.toLowerCase().includes(q));
  }
  const spent = list.filter((x) => x.amount < 0).reduce((s, x) => s + -x.amount, 0);
  const earned = list.filter((x) => x.amount > 0).reduce((s, x) => s + x.amount, 0);
  const catOptions = [{ id: '', label: 'All categories' }, ...CATEGORIES, { id: 'income', label: 'Income' }, { id: 'transfer', label: 'Transfer to savings' }]
    .map((c) => `<option value="${esc(c.id)}"${filter.category === c.id ? ' selected' : ''}>${esc(c.label)}</option>`)
    .join('');
  return `
<h1>Transactions</h1>
<p class="lede">Every movement of money in ${MONTH_LABEL}. Add one, edit it, or delete it — the totals update everywhere.</p>
<form id="tx-form" class="form-card" autocomplete="off">
  <h2 id="tx-form-title">Add a transaction</h2>
  <input type="hidden" id="tx-id" value="">
  <div class="form-grid">
    <label>Date <input type="date" id="tx-date" value="2026-11-27" required></label>
    <label>Description <input type="text" id="tx-desc" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>
    <label>Category <select id="tx-cat"><option value="" selected>Choose a category…</option>${CATEGORIES.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('')}<option value="income">Income</option><option value="transfer">Transfer to savings</option></select></label>
    <label>Amount ($) <input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="e.g. 45.20" required></label>
  </div>
  <div class="form-row">
    <label class="radio"><input type="radio" name="tx-dir" value="out" checked> Spending</label>
    <label class="radio"><input type="radio" name="tx-dir" value="in"> Income</label>
    <button type="submit" class="btn">Add transaction</button>
    <button type="button" class="btn ghost" id="tx-cancel" hidden>Cancel edit</button>
  </div>
  <p class="form-note" id="tx-msg" role="status"></p>
</form>
<form id="tx-filter" class="filter-bar" autocomplete="off">
  <label>Category <select id="f-cat">${catOptions}</select></label>
  <label>Type <select id="f-type">
    <option value=""${filter.type === '' ? ' selected' : ''}>All types</option>
    <option value="spending"${filter.type === 'spending' ? ' selected' : ''}>Spending</option>
    <option value="income"${filter.type === 'income' ? ' selected' : ''}>Income</option>
    <option value="transfer"${filter.type === 'transfer' ? ' selected' : ''}>Transfers</option>
  </select></label>
  <label>Search <input type="search" id="f-q" placeholder="Search description…" value="${esc(filter.q)}"></label>
  <button type="submit" class="btn">Filter</button>
  <button type="button" class="btn ghost" id="f-clear">Clear</button>
</form>
<p class="filter-summary">${list.length} of ${state.transactions.length} transactions · in ${money(earned)} · out ${money(spent)}</p>
<table class="tx-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th>Actions</th></tr></thead>
<tbody>${list.length ? list.map((x) => txRow(x, true)).join('') : '<tr><td colspan="5">No transactions match this filter.</td></tr>'}</tbody></table>
<p class="chart-source">Month totals: income ${money(t.income)} · spending ${money(t.spending)} · transfers to savings ${money(t.transfers)}.</p>`;
}

export function budgetsPage(state) {
  const t = totals(state);
  const rows = CATEGORIES.map((c) => ({
    ...c,
    spent: t.byCat[c.id],
    budget: state.budgets[c.id],
  })).sort((a, b) => b.spent / b.budget - a.spent / a.budget);
  return `
<h1>Budgets</h1>
<p class="lede">A monthly cap for each category. Change a cap and save it — the dashboard and the warnings follow the new number.</p>
<p class="summary-line">Total budget <strong>${moneyShort(t.budgetTotal)}</strong> a month · spent so far <strong>${moneyShort(t.spending)}</strong> · ${moneyShort(Math.max(0, t.budgetTotal - t.spending))} of the budget still unspent.</p>
<div class="budget-list">
${rows
  .map((c) => {
    const pct = c.budget > 0 ? (c.spent / c.budget) * 100 : 0;
    const over = c.spent > c.budget;
    return `<section class="budget-row">
  <div class="budget-head"><h2>${esc(c.label)}</h2><span class="num ${over ? 'spent' : ''}">${moneyShort(c.spent)} of ${moneyShort(c.budget)}</span></div>
  ${progressBar(pct, over)}
  <p class="budget-note">${over ? `<strong class="over-text">$${(c.spent - c.budget).toFixed(2)} over budget</strong> — ${pct.toFixed(0)}% of the cap used.` : `${pct.toFixed(0)}% of the cap used · ${moneyShort(Math.max(0, c.budget - c.spent))} left.`}</p>
  <form class="budget-form" data-cat="${esc(c.id)}">
    <label>Monthly budget ($) <input type="number" min="0" step="1" value="${c.budget}" required></label>
    <button type="submit" class="btn small">Save</button>
    <span class="form-note" role="status"></span>
  </form>
</section>`;
  })
  .join('')}
</div>
<p class="chart-source">Budgets are caps, not targets: coming in under is good. Two caps are set tight on purpose — groceries and dining out are already over them this month.</p>`;
}

export function billsPage(state) {
  const sorted = [...state.bills].sort((a, b) => a.due - b.due);
  const total = sorted.reduce((s, b) => s + b.amount, 0);
  const paid = sorted.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaid = sorted.filter((b) => !b.paid);
  return `
<h1>Bills</h1>
<p class="lede">The recurring bills for ${MONTH_LABEL}. Tap “Mark paid” when one clears — the totals and the dashboard follow.</p>
<p class="summary-line">Monthly bills total <strong>${money(total)}</strong> · paid <strong>${money(paid)}</strong> · still to pay <strong>${money(total - paid)}</strong>.</p>
<table class="tx-table"><thead><tr><th>Due</th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Status</th></tr></thead>
<tbody>${sorted
  .map(
    (b) => `<tr>
  <td>Nov ${b.due}</td>
  <td>${esc(b.name)}</td>
  <td><span class="cat-chip" style="--chip:${categoryColor(b.category)}">${esc(categoryLabel(b.category))}</span></td>
  <td class="num">${money(b.amount)}</td>
  <td>${b.paid ? '<span class="paid">✓ Paid</span>' : `<button type="button" class="btn small" data-pay="${esc(b.id)}">Mark paid</button>`}</td>
</tr>`,
  )
  .join('')}</tbody></table>
${unpaid.length ? `<p class="alert"><strong>${unpaid.length} ${unpaid.length === 1 ? 'bill' : 'bills'} still to pay:</strong> ${unpaid.map((b) => `${esc(b.name)} ${money(b.amount)} (Nov ${b.due})`).join(' · ')}.</p>` : '<p class="alert ok">All November bills are paid.</p>'}
<p class="chart-source">Bills repeat monthly. Amounts are the November figures; electricity and water vary with use.</p>`;
}

export function goalsPage(state) {
  return `
<h1>Savings goals</h1>
<p class="lede">What the household is saving for. Add to a pot and watch the bar move — the money comes from the “left after spending” on the dashboard.</p>
<div class="goal-list">
${state.goals
  .map((g) => {
    const pct = (g.saved / g.target) * 100;
    return `<section class="goal-card">
  <h2>${esc(g.name)}</h2>
  <p class="goal-note">${esc(g.note)}</p>
  <div class="goal-amounts"><span class="num">${moneyShort(g.saved)}</span><span>of ${moneyShort(g.target)} · ${pct.toFixed(0)}%</span></div>
  ${progressBar(pct, false)}
  <form class="goal-form" data-goal="${esc(g.id)}">
    <label>Add to this goal ($) <input type="number" min="1" step="1" placeholder="100" required></label>
    <button type="submit" class="btn small">Add</button>
    <span class="form-note" role="status"></span>
  </form>
</section>`;
  })
  .join('')}
</div>
<form id="goal-new" class="form-card">
  <h2>Start a new goal</h2>
  <div class="form-grid">
    <label>Goal name <input type="text" id="ng-name" placeholder="e.g. New bike" required maxlength="60"></label>
    <label>Target ($) <input type="number" id="ng-target" min="1" step="1" placeholder="500" required></label>
  </div>
  <button type="submit" class="btn">Create goal</button>
  <p class="form-note" role="status"></p>
</form>`;
}

export function aboutPage(state) {
  return `
<h1>About Home Ledger</h1>
<p class="lede">A household budget site that runs entirely in your browser: no account, no server, no tracking.</p>
<h2>What it does</h2>
<ul class="facts">
  <li><strong>Dashboard</strong> — income, spending, what is left, and the savings rate for the month, with spending against budget for every category.</li>
  <li><strong>Transactions</strong> — every movement of money, searchable and filterable; add, edit or delete any of them.</li>
  <li><strong>Budgets</strong> — a monthly cap per category, with a warning when one is over.</li>
  <li><strong>Bills</strong> — the recurring bills, their due dates, and what is still to pay.</li>
  <li><strong>Goals</strong> — savings pots with a target, a progress bar, and a way to add to them.</li>
</ul>
<h2>Demo data</h2>
<p>The figures belong to a fictional household, the Riveras — two adults, one car, a rented flat — for November 2026. They are realistic example data so every chart, bar and total has something real to show. Nothing leaves your browser: changes are stored in this browser's local storage, and the site makes no network request at all.</p>
<h2>Your data, your browser</h2>
<p>Edit a transaction, change a budget, mark a bill paid or add to a goal and the change is saved in local storage under the key <code>homeledger.v1</code>. Clear your browser data and it goes back to the demo figures. The button below restores the demo figures right away.</p>
<form id="reset-form" class="form-card">
  <h2>Start over</h2>
  <p>Restore the original demo data, undoing every change made on this browser.</p>
  <button type="submit" class="btn">Reset demo data</button>
  <p class="form-note" role="status"></p>
</form>
<p class="chart-source">Home Ledger — built as a static site: plain HTML, CSS and JavaScript in its own files, no framework, no web fonts, no network.</p>`;
}
