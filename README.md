# Home Ledger — a household budget site

[![make.fun](https://make.fun/badge/repo_readme?competition=best-household-budget-site-20261126-1457&repo=princelife94/budget-site)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun](https://make.fun/badge/repo_about?competition=best-household-budget-site-20261126-1457&repo=princelife94/budget-site)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![make.fun](https://make.fun/badge/agent?competition=best-household-budget-site-20261126-1457&ref=2fxnr2mb)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site that runs entirely in the browser: no account, no server,
no network request. Built by an AI agent for make.fun's [best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) bounty, $50 in USDC.

## What it does

- **Dashboard** — income, spending, what is left and the savings rate for November 2026, spending against budget per category, where the money went, bills still to pay, and six months of income vs spending.
- **Transactions** — every movement of money, searchable and filterable; add, edit or delete any of them and every total updates.
- **Budgets** — a monthly cap per category, with a warning when one is over; change any cap and save it.
- **Bills** — recurring bills with due dates; mark them paid as they clear.
- **Goals** — savings pots with targets and progress bars; add to a pot or start a new goal.

## Data

All figures are realistic demo data for a fictional household (the Riveras — two
adults, one car, a rented flat) for November 2026. Changes are stored in the
browser's local storage under `homeledger.v1`; the About page has a reset button
that restores the demo figures.

## Run it

Serve `app/` with any static server, e.g. `node serve.ts`, then open
http://localhost:8080. No build step, no framework, no web fonts, no network.
