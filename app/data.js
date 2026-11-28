// Home Ledger — demo data for November 2026. A fictional household (the Riveras,
// two adults, one car, rented flat) so every figure on the site is real data you can
// click through. Nothing here is fetched: it lives in this file, and the site stores
// any change you make in your own browser (localStorage), never on a server.

// Spending categories, each with a colour used in charts and bars.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f5d8a' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d5b' },
  { id: 'transport', label: 'Transport', color: '#8a6d1f' },
  { id: 'utilities', label: 'Utilities', color: '#5b7fa6' },
  { id: 'dining', label: 'Dining out', color: '#a63a2e' },
  { id: 'entertainment', label: 'Entertainment', color: '#7a4a8a' },
  { id: 'health', label: 'Health', color: '#3d8a8a' },
  { id: 'clothing', label: 'Clothing', color: '#96684a' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#6b7280' },
  { id: 'home', label: 'Home & garden', color: '#5a7d2a' },
];

export const MONTH = '2026-11';
export const MONTH_LABEL = 'November 2026';

// Monthly budget per category, in dollars. Two categories are over budget on
// purpose: groceries and dining out, so the warnings on the site are real.
export const BUDGETS = {
  housing: 1500,
  groceries: 750,
  transport: 380,
  utilities: 400,
  dining: 200,
  entertainment: 120,
  health: 220,
  clothing: 150,
  subscriptions: 40,
  home: 100,
};

// One transaction: id, date, description, category (or 'income' / 'transfer'),
// amount in dollars. Spending is negative, income positive. A transfer moves money
// to savings and is neither income nor spending.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Rent — Maple Court flat', category: 'housing', amount: -1450.0 },
  { id: 't02', date: '2026-11-01', description: 'Gym membership', category: 'health', amount: -45.0 },
  { id: 't03', date: '2026-11-02', description: 'Paycheck — Marta Rivera', category: 'income', amount: 3450.0 },
  { id: 't04', date: '2026-11-02', description: 'Monthly bus pass', category: 'transport', amount: -62.0 },
  { id: 't05', date: '2026-11-03', description: 'GreenMart weekly shop', category: 'groceries', amount: -142.6 },
  { id: 't06', date: '2026-11-03', description: 'StreamBox subscription', category: 'subscriptions', amount: -15.99 },
  { id: 't07', date: '2026-11-04', description: 'Fuel — Shell, 38 L', category: 'transport', amount: -48.0 },
  { id: 't08', date: '2026-11-05', description: 'Internet — Fibre 500', category: 'utilities', amount: -79.0 },
  { id: 't09', date: '2026-11-06', description: 'Dinner at Osteria Verde', category: 'dining', amount: -38.5 },
  { id: 't10', date: '2026-11-07', description: 'GreenMart weekly shop', category: 'groceries', amount: -96.4 },
  { id: 't11', date: '2026-11-07', description: 'Cinema — two tickets', category: 'entertainment', amount: -32.0 },
  { id: 't12', date: '2026-11-08', description: 'Electricity bill', category: 'utilities', amount: -132.4 },
  { id: 't13', date: '2026-11-09', description: 'Water bill', category: 'utilities', amount: -58.2 },
  { id: 't14', date: '2026-11-10', description: 'Tax refund', category: 'income', amount: 200.0 },
  { id: 't15', date: '2026-11-11', description: 'Pharmacy — prescriptions', category: 'health', amount: -28.75 },
  { id: 't16', date: '2026-11-11', description: 'TuneWave music', category: 'subscriptions', amount: -10.99 },
  { id: 't17', date: '2026-11-12', description: 'GreenMart weekly shop', category: 'groceries', amount: -178.25 },
  { id: 't18', date: '2026-11-13', description: 'Lunch with friends — Café Luna', category: 'dining', amount: -64.2 },
  { id: 't19', date: '2026-11-14', description: 'Mobile phone — two lines', category: 'utilities', amount: -96.0 },
  { id: 't20', date: '2026-11-15', description: 'Fuel — Shell, 41 L', category: 'transport', amount: -52.5 },
  { id: 't21', date: '2026-11-16', description: 'Paycheck — Leo Rivera', category: 'income', amount: 3200.0 },
  { id: 't22', date: '2026-11-16', description: 'Winter coat — Leo', category: 'clothing', amount: -86.0 },
  { id: 't23', date: '2026-11-17', description: 'Bookshop — two paperbacks', category: 'entertainment', amount: -24.5 },
  { id: 't24', date: '2026-11-18', description: 'GreenMart weekly shop', category: 'groceries', amount: -121.8 },
  { id: 't25', date: '2026-11-19', description: 'Takeaway pizza night', category: 'dining', amount: -27.9 },
  { id: 't26', date: '2026-11-20', description: 'Car insurance — monthly', category: 'transport', amount: -118.0 },
  { id: 't27', date: '2026-11-21', description: 'Dentist check-up', category: 'health', amount: -120.0 },
  { id: 't28', date: '2026-11-22', description: 'Sunday brunch — The Pantry', category: 'dining', amount: -52.4 },
  { id: 't29', date: '2026-11-23', description: 'Hardware store — tap washers', category: 'home', amount: -43.2 },
  { id: 't30', date: '2026-11-24', description: 'GreenMart weekly shop', category: 'groceries', amount: -154.35 },
  { id: 't31', date: '2026-11-25', description: 'Transfer to emergency fund', category: 'transfer', amount: -1500.0 },
  { id: 't32', date: '2026-11-26', description: 'Fuel — Shell, 35 L', category: 'transport', amount: -44.75 },
  { id: 't33', date: '2026-11-27', description: 'Dinner — Sushi Bar Kaito', category: 'dining', amount: -41.0 },
  { id: 't34', date: '2026-11-28', description: 'GreenMart weekly shop', category: 'groceries', amount: -89.1 },
];

// Recurring monthly bills. paid means paid this month; due is the day of the month.
export const BILLS = [
  { id: 'b01', name: 'Rent — Maple Court flat', amount: 1450.0, due: 1, paid: true, category: 'housing' },
  { id: 'b02', name: 'Gym membership', amount: 45.0, due: 1, paid: true, category: 'health' },
  { id: 'b03', name: 'StreamBox', amount: 15.99, due: 3, paid: true, category: 'subscriptions' },
  { id: 'b04', name: 'Internet — Fibre 500', amount: 79.0, due: 5, paid: true, category: 'utilities' },
  { id: 'b05', name: 'Electricity', amount: 132.4, due: 8, paid: true, category: 'utilities' },
  { id: 'b06', name: 'Water', amount: 58.2, due: 9, paid: true, category: 'utilities' },
  { id: 'b07', name: 'TuneWave music', amount: 10.99, due: 11, paid: true, category: 'subscriptions' },
  { id: 'b08', name: 'Mobile phone — two lines', amount: 96.0, due: 14, paid: true, category: 'utilities' },
  { id: 'b09', name: 'Car insurance', amount: 118.0, due: 20, paid: true, category: 'transport' },
  { id: 'b10', name: 'Cloud storage 200 GB', amount: 6.99, due: 21, paid: true, category: 'subscriptions' },
  { id: 'b11', name: 'Credit card payment', amount: 210.0, due: 28, paid: false, category: 'other' },
  { id: 'b12', name: 'Home insurance', amount: 86.0, due: 30, paid: false, category: 'home' },
];

// Savings goals. saved is what is in the pot now; target is the goal.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', saved: 6400, target: 10000, note: 'Six months of essentials, for the unexpected.' },
  { id: 'g2', name: 'Family holiday', saved: 1150, target: 2500, note: 'A week by the sea next summer.' },
  { id: 'g3', name: 'New car', saved: 2300, target: 8000, note: 'Replace the 2014 hatchback when it gives up.' },
];

// Six months of totals, for the trend sparklines (June–November 2026).
export const HISTORY = {
  months: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
  income: [6400, 6550, 6480, 6620, 6710, 6850],
  spending: [3420, 3680, 3510, 3790, 3610, 3560],
};

export function seedState() {
  return {
    month: MONTH,
    budgets: { ...BUDGETS },
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}
