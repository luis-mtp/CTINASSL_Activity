export const INITIAL_USER = {
  name: 'Sample User',
  email: 'sample.user@gmail.com',
};

export const INITIAL_STATS = {
  totalProducts: 0,
  orders: 0,
  lowStock: 1,
  outOfStock: 1,
};

export const INITIAL_CHART_DATA = {
  Weekly: [
    { label: 'Mon', sales: 42000, profit: 14000 },
    { label: 'Tue', sales: 58000, profit: 21000 },
    { label: 'Wed', sales: 49000, profit: 16000 },
    { label: 'Thu', sales: 72000, profit: 28000 },
    { label: 'Fri', sales: 85000, profit: 34000 },
    { label: 'Sat', sales: 64000, profit: 24000 },
  ],
  Monthly: [
    { label: 'June', sales: 110000, profit: 35000 },
    { label: 'July', sales: 125000, profit: 44000 },
    { label: 'August', sales: 95000, profit: 22000 },
    { label: 'September', sales: 140000, profit: 52000 },
    { label: 'October', sales: 165000, profit: 65000 },
    { label: 'November', sales: 145000, profit: 55000 },
  ],
  Yearly: [
    { label: '2021', sales: 95000, profit: 30000 },
    { label: '2022', sales: 120000, profit: 45000 },
    { label: '2023', sales: 138000, profit: 51000 },
    { label: '2024', sales: 155000, profit: 62000 },
    { label: '2025', sales: 170000, profit: 71000 },
    { label: '2026', sales: 178000, profit: 76000 },
  ],
};

export const INITIAL_LOW_STOCK_QUEUE = [

  {

    id: 1,

    name: 'Item 1',

    status: 'Out of Stock',

    description: 'Item Description',

    quantity: 0,

  },

  {

    id: 2,

    name: 'Item 2',

    status: 'Low Stock',

    description: 'Item Description',

    quantity: 3,

  },

];

export const INITIAL_TOP_PRODUCTS = [

  {

    id: 1,

    name: 'Item 1',

    description: 'Item Description',

    revenue: 2815.0,

    soldCount: 5,

    progressPercent: 78,

  },

  {

    id: 2,

    name: 'Item 2',

    description: 'Item Description',

    revenue: 1315.0,

    soldCount: 2,

    progressPercent: 34,

  },

];

export const INITIAL_CATEGORY_SALES = [

  {

    id: 1,

    category: 'Category 1',

    productsCount: 2,

    stockValue: 4130.0,

    sold: 7,

  },

];

// Quick Stock Logging Placeholder Data
export const INITIAL_PRODUCTS = [

  {

    id: 2,

    sku: 'IT001-002',

    category: 'Category 1',

    name: 'Item 2',

    description: 'Item Description',

    unitPrice: 657.5,

    quantity: 3,

  },

  {

    id: 1,

    sku: 'IT001-001',

    category: 'Category 1',

    name: 'Item 1',

    description: 'Item Description',

    unitPrice: 563.0,

    quantity: 0,

  },

];