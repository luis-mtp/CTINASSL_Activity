export const SALES_TREND_DATA = {
  Weekly: [
    { label: 'Mon', revenue: 3800, profit: 3100 },
    { label: 'Tue', revenue: 4600, profit: 3400 },
    { label: 'Wed', revenue: 4100, profit: 3900 },
    { label: 'Thu', revenue: 5900, profit: 4200 },
    { label: 'Fri', revenue: 6800, profit: 5100 },
    { label: 'Sat', revenue: 6200, profit: 5600 },
  ],
  Monthly: [
    { label: 'June', revenue: 4200, profit: 3100 },
    { label: 'July', revenue: 5800, profit: 4200 },
    { label: 'August', revenue: 4900, profit: 5600 },
    { label: 'September', revenue: 7100, profit: 4800 },
    { label: 'October', revenue: 8300, profit: 6100 },
    { label: 'November', revenue: 7600, profit: 7200 },
  ],
  Yearly: [
    { label: '2021', revenue: 4500, profit: 3200 },
    { label: '2022', revenue: 5400, profit: 3900 },
    { label: '2023', revenue: 6300, profit: 4700 },
    { label: '2024', revenue: 7200, profit: 5300 },
    { label: '2025', revenue: 8100, profit: 6400 },
    { label: '2026', revenue: 8700, profit: 7100 },
  ],
};

export const INITIAL_SALES_RECORDS = [
  {
    id: 'XXX-XXX-001',
    name: 'Item 1',
    category: 'Category 1',
    sold: 15,
    restocked: 15,
    revenue: 8250.0,
    profit: 750.0,
    onHand: 0,
    status: 'Out',
  },
  {
    id: 'XXX-XXX-002',
    name: 'Item 2',
    category: 'Category 1',
    sold: 12,
    restocked: 15,
    revenue: 10560.0,
    profit: 780.0,
    onHand: 3,
    status: 'Low',
  },
];

export const INITIAL_CATEGORY_BREAKDOWN = [
  { name: 'Category 1', soldCount: 18, color: '#f2526e' },
  { name: 'Category 2', soldCount: 0, color: '#f39c38' },
];